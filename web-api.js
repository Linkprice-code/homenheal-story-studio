// 홈페이지 버전의 저장·생성·내보내기. 내 PC 버전의 server.mjs 와 같은 요청을 브라우저 안에서 처리한다.
import * as E from './engine.js';
import { SYSTEM, FORMAT, IMAGE_ASK, briefData, finishConcepts } from './brief.js';
import { shootStory, shootBanner, toBlob, zip } from './export.js';

const use = (n, ms = 9000) => Promise.race([Promise.resolve(window.claude?.use?.(n)).catch(() => null), new Promise(r => setTimeout(r, ms, null))]).then(x => x || null);
const caps = Promise.all(['db', 'assets', 'sample', 'downloads'].map(n => use(n))).then(([db, assets, sample, downloads]) => ({ db, assets, sample, downloads }));
const NAMES = ['history', 'products', 'competitors', 'drafts'], mem = {};
const clone = v => JSON.parse(JSON.stringify(v)), bad = m => { throw new Error(m); }, uid = p => p + crypto.randomUUID().slice(0, 12);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const errText = e => ({ not_granted: 'Claude 사용을 허용해야 AI를 쓸 수 있습니다.', rate_limited: 'Claude 사용량 한도에 걸렸습니다. 조금 뒤 다시 시도하세요.', declined: '저장을 취소했습니다.' }[e?.code] || e?.message || '알 수 없는 오류');

// 로그인 없는 공개 홈페이지: 바꾼 것만 이 브라우저(IndexedDB)에 저장한다. 기본 자료는 항상 최신 data/*.json 에서 온다
let local = null; const opened = window.claude ? null : new Promise(ok => { try { const r = indexedDB.open('story-studio', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch { ok(null); } });
const kv = (mode, fn) => new Promise((ok, no) => { const t = local.transaction('kv', mode), r = fn(t.objectStore('kv')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(new Error(t.error?.name === 'QuotaExceededError' ? '이 브라우저의 저장 공간이 부족합니다. 저장한 시안을 지운 뒤 다시 시도하세요.' : '이 브라우저에 저장하지 못했습니다.')); });
const mine = {};
const keep = async (n, id, v) => { if (!local) return; const next = { set: { ...mine[n].set }, del: mine[n].del.filter(x => x !== id) }; if (v) next.set[id] = v; else { delete next.set[id]; next.del.push(id); } await kv('readwrite', s => s.put(next, n)); mine[n] = next; };
function saveFile(name, blob) { const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }

const first = caps.then(async ({ db }) => {
  local = await opened;
  await Promise.all(NAMES.map(async n => {
    if (db) { const s = await Promise.race([db.collection(n).limit(500).get(), new Promise((_, no) => setTimeout(no, 15000, new Error('저장된 자료를 불러오지 못했습니다. 페이지를 새로고침하세요.')))]); mem[n] = s.docs.map(d => ({ ...clone(d.data()), id: d.id })); }
    else mem[n] = n === 'drafts' ? [] : await (await fetch(`data/${n}.json`)).json();
    if (local) { const o = mine[n] = await kv('readonly', s => s.get(n)).catch(() => null) || { set: {}, del: [] }; mem[n] = [...Object.values(clone(o.set)), ...mem[n].filter(x => !o.set[x.id] && !o.del.includes(x.id))]; }
    mem[n].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }));
});
async function put(n, item) { const { db } = await caps; const v = clone(item); if (db) await db.doc(`${n}/${item.id}`).set(v).catch(e => bad('저장하지 못했습니다. ' + errText(e))); await keep(n, item.id, v); const i = mem[n].findIndex(x => x.id === item.id); if (i < 0) mem[n].unshift(v); else mem[n][i] = v; }
async function del(n, id) { const { db } = await caps; if (db) await db.doc(`${n}/${id}`).delete().catch(e => bad('삭제하지 못했습니다. ' + errText(e))); await keep(n, id); mem[n] = mem[n].filter(x => x.id !== id); }
const topOrder = n => Math.min(0, ...mem[n].map(x => x.order ?? 0)) - 1;

const bitmap = async src => { const blob = typeof src === 'string' ? new Blob([Uint8Array.from(atob(src.split(',')[1]), c => c.charCodeAt(0))], { type: src.slice(5, src.indexOf(';')) }) : src; return createImageBitmap(blob).catch(() => bad('열 수 없는 이미지입니다.')); };
const draw = (b, w, y = 0, hMax = 0) => { const k = Math.min(1, w / b.width), sh = hMax ? Math.min(b.height - y, hMax / k) : b.height, c = Object.assign(document.createElement('canvas'), { width: Math.round(b.width * k), height: Math.max(1, Math.round(sh * k)) }); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, y, b.width, sh, 0, 0, c.width, c.height); return c; };
const clear = c => { const x = document.createElement('canvas'); x.width = x.height = 60; const g = x.getContext('2d'); g.drawImage(c, 0, 0, 60, 60); const d = g.getImageData(0, 0, 60, 60).data; for (let i = 3; i < d.length; i += 4) if (d[i] < 250) return true; return false; };
async function store(c) { const { assets } = await caps, png = clear(c); if (!assets) return c.toDataURL(png ? 'image/png' : 'image/jpeg', .85); const r = await assets.upload(await toBlob(c, png ? 'image/png' : 'image/jpeg', .9)).catch(e => bad('이미지를 올리지 못했습니다. ' + errText(e))); return '/_blob/' + r.id; }
const safe = s => String(s || '기획안').replace(/[\\/:*?"<>|\x00-\x1f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 50) || '기획안';

async function aiSpecs(q, parsed, products, refs, comp) {
  const { sample } = await caps, r = await sample.json(`${SYSTEM}\n\n${FORMAT}\n\n<자료>\n${JSON.stringify(briefData(q, parsed, products, refs, comp))}\n</자료>`, { cache: false });
  return finishConcepts(r?.concepts, q, parsed);
}
const R = {
  state: async () => { const c = await caps; return { web: true, saves: !!c.db || !!local, local: !!local, ai: !!c.sample, history: clone(mem.history), products: clone(mem.products), competitors: clone(mem.competitors), monitor: true, angles: E.competitorAngles(mem.competitors), cutouts: E.CUTOUTS, photos: E.PHOTOS }; },
  generate: async q => E.generate(q, { products: mem.products, history: mem.history, comp: mem.competitors, ai: (await caps).sample && aiSpecs, errText }),
  upload: async q => ({ url: await store(draw(await bitmap(q.data), 1600)) }),
  export: async (q, step) => {
    const { downloads } = await caps; if (!downloads && window.claude) bad('이 화면에서는 파일을 저장할 수 없습니다. claude.ai에 로그인한 브라우저에서 열어 주세요.');
    const p = q.plan, { full, parts } = await shootStory(p, step), nm = `${safe(p.title)}_${safe(p.label).slice(0, 1)}`;
    const files = [['쇼핑스토리_750.png', await toBlob(full, 'image/png')], ['쇼핑스토리_750.jpg', await toBlob(full)], ['광고배너_1200x1200.png', await toBlob(await shootBanner(p), 'image/png')], ...parts.map((b, i) => [`구간별/${String(i + 1).padStart(2, '0')}.jpg`, b])];
    const data = await zip(files); if (downloads) await downloads.save({ filename: nm + '.zip', data }).catch(e => bad(errText(e))); else saveFile(nm + '.zip', data);
    return { dir: nm + '.zip', height: full.height, sections: parts.length };
  },
  drafts: async () => mem.drafts.map(d => ({ id: d.id, title: d.plan.title, label: d.plan.label, savedAt: d.savedAt, themeId: d.plan.themeId })).sort((a, b) => b.savedAt.localeCompare(a.savedAt)),
  'drafts/get': async q => clone(mem.drafts.find(d => d.id === q.id) || bad('시안을 찾지 못했습니다.')),
  'drafts/save': async q => { const id = q.id || uid('d-'); await put('drafts', { id, savedAt: new Date().toISOString(), plan: q.plan }); return { id }; },
  'drafts/delete': async q => { await del('drafts', q.id); return {}; },
  adopt: async q => { const { full } = await shootStory(q.plan), item = { ...E.adoptItem(q.plan, uid('adopt-'), await store(draw(full, 480)), today()), order: topOrder('history') }; await put('history', item); return { item }; },
  'history/add': async q => {
    const b = await bitmap(q.data), { sample } = await caps; let info = {}, notice = '';
    if (sample && q.analyze) try {
      if (!(await sample.limits()).images) throw new Error('이 화면에서는 이미지 분석을 쓸 수 없습니다.');
      const images = []; for (let y = 0; y < b.height && images.length < 6; y += 1400 * Math.max(1, b.width / 800)) images.push(await toBlob(draw(b, 800, y, 1400), 'image/jpeg', .82));
      info = await sample.json(`${IMAGE_ASK}\nJSON 하나만 답하세요: {"name":"","period":"","theme":"${E.THEME_IDS.join('|')}","layout":"product|number|photo","tags":[""],"copies":[""],"benefits":[{"big":"","name":"","desc":"","icon":"bell|cart|card|gift|truck|ticket"}],"note":"레이아웃과 색감 1~2문장"}`, { images, cache: false }) || {};
    } catch (e) { notice = '이미지 자동 분석에 실패해 입력한 내용만 저장했습니다. ' + errText(e); }
    const item = E.newHistory(q, info, { id: uid('up-'), img: await store(draw(b, 480)), tall: b.height > b.width * 2, today: today() }), n = q.owner === 'comp' ? 'competitors' : 'history';
    await put(n, { ...item, order: topOrder(n) }); return { item, notice };
  },
  'history/update': async q => { const i = mem.history.find(x => x.id === q.id) || bad('소재를 찾지 못했습니다.'); await put('history', { ...i, score: Math.max(0, Math.min(5, +q.score || 0)), result: String(q.result || '').slice(0, 300) }); return {}; },
  'history/delete': async q => { await del(q.owner === 'comp' ? 'competitors' : 'history', q.id); return {}; },
  'products/save': async q => {
    const next = E.cleanProducts(q.products).map((p, order) => ({ ...p, order }));
    for (const p of next) if (JSON.stringify(p) !== JSON.stringify(mem.products.find(x => x.id === p.id))) await put('products', p);
    for (const p of [...mem.products]) if (!next.some(x => x.id === p.id)) await del('products', p.id);
    mem.products.sort((a, b) => a.order - b.order); return {};
  }
};
window.studioApi = async (u, b, step) => { await first; return clone(await R[u](b, step)); };
