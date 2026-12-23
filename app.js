import { renderStory, finalPrice, rate, saving, won } from './render.js';
import { THEMES, themeById } from './themes.js';
import { lint } from './lint.js';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
// 홈페이지 버전은 web-api.js 가 서버 역할을 한다
const api = window.studioApi || (async (u, b) => { const r = await fetch('/api/' + u, b === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }).catch(() => { throw new Error('프로그램이 꺼져 있습니다. 시작하기.bat 을 다시 실행하세요.'); }); const j = await r.json(); if (!r.ok) throw new Error(j.error); return j; });
const ask = (m, yes = '삭제') => new Promise(ok => { const d = $('#dlg'); d.onclick = null; d.innerHTML = `<h2>${esc(m)}</h2><div class="b"><button data-n>취소</button><button class="pri" data-y>${yes}</button></div>`; const end = v => { d.onclose = null; if (d.open) d.close(); ok(v); }; $('[data-n]', d).onclick = () => end(false); $('[data-y]', d).onclick = () => end(true); d.onclose = () => ok(false); d.showModal(); });
let tt; const toast = (m, ms = 3500) => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), ms); };
const busy = async (btn, txt, fn) => { const o = btn.textContent; btn.disabled = true; btn.textContent = txt; try { return await fn(); } catch (e) { toast(e.message, 7000); } finally { btn.disabled = false; btn.textContent = o; } };
const get = (o, p) => p.split('.').reduce((a, k) => a?.[k], o), set = (o, p, v) => { const k = p.split('.'), l = k.pop(); get(o, k.join('.'))[l] = v; };
let S = {}, res = null, plans = [], cur = 0, rtab = 'check', zoom = 0, undo = [], ids = [];
const plan = () => plans[cur];

async function load() {
  S = await api('state');
  $('#ai').textContent = S.web && !S.saves ? '보기 전용: 바꾼 내용이 저장되지 않습니다' : S.local ? '저장한 내용은 이 브라우저에만 남습니다' : S.ai ? 'AI 사용 가능' : '기본 생성기 사용 중';
  $('#aiwrap').hidden = !S.ai; if (S.web && !load.done) { $('#useAi').checked = false; $('#aiwrap').title = '내 Claude 사용량을 씁니다'; }
  $('#theme').innerHTML = '<option value="">자동 선택</option>' + THEMES.map(t => `<option value="${t.id}">${t.name}</option>`).join('');
  $('#plist').innerHTML = S.products.map(p => `<label><input type="checkbox" value="${esc(p.id)}"><img src="${esc(p.img)}" alt="">${esc(p.short)}</label>`).join('');
}
const QUICK = [['설날 세일', '아이 침대 위주, 최대 30%\n알림받기 20%, 장바구니 10%, 카드 7%\n방수커버 증정'], ['넾다세일', '전 상품 최대 60%\n알림받기 60%, 장바구니 10%, 카드 7%'], ['신학기 페스타', '책상과 데이베드\n선착순 5%, 알림받기 20%, 카드 7%'], ['봄 이사 세일', '식탁과 침대, 화사하게\n알림받기 15%, 장바구니 10%']];
$('#quick').innerHTML = QUICK.map((q, i) => `<button type="button" data-q="${i}">${q[0]}</button>`).join('');
$('#quick').onclick = e => { const q = QUICK[e.target.dataset?.q]; if (q) { $('#name').value = q[0]; $('#prompt').value = q[1]; } };
$('#plist').onchange = () => { const n = $$('#plist :checked').length; $('#pcount').textContent = n ? `${n}개` : '자동'; };

$('#form').onsubmit = async e => {
  e.preventDefault();
  if (undo.length && !await ask('수정한 시안이 있습니다. 새로 만들면 사라집니다.', '새로 만들기')) return;
  busy($('#go'), $('#useAi').checked && S.ai ? 'AI가 기획하는 중' : '만드는 중', async () => {
    const r = await api('generate', { name: $('#name').value, prompt: $('#prompt').value, start: $('#start').value, end: $('#end').value, themeId: $('#theme').value, productIds: $$('#plist :checked').map(x => x.value), useAi: $('#useAi').checked });
    res = r; plans = r.plans; ids = []; cur = 0; undo = []; draw(true); if (r.notice) toast(r.notice, 9000);
  });
};

// 날짜를 나중에 넣거나 바꾸면 만들어 둔 시안에도 반영
const fmt = v => { const d = new Date(v + 'T00:00:00'); return `${d.getMonth() + 1}.${String(d.getDate()).padStart(2, '0')} ${['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'][d.getDay()]}`; };
$('#start').onchange = $('#end').onchange = () => { const a = $('#start').value, b = $('#end').value; $('#end').min = a; if (!plans.length || !a || !b || b < a) return; plans.forEach(p => p.hero.period = `${fmt(a)} ~ ${fmt(b)}`); draw(); };

function draw(top) {
  $('#tabs').innerHTML = plans.map((p, i) => `<button data-i="${i}" class="${i === cur ? 'on' : ''}">${esc(p.label)}</button>`).join('') + `<button class="sp" data-u title="마지막 수정 취소" ${undo.length ? '' : 'disabled'}>되돌리기</button><button data-z="-1" aria-label="축소">−</button><button data-z="1" aria-label="확대">+</button>`;
  const c = $('#canvas'), y = c.scrollTop;
  c.innerHTML = `<div class="zw"><div class="zoom">${renderStory(plan())}</div></div>`;
  $$('.zoom [data-p]').forEach(e => { e.contentEditable = 'true'; e.spellcheck = false; });
  $('#right').hidden = false; side(); fitZoom(); c.scrollTop = top ? 0 : y;
}
function fitZoom() { const z = $('.zoom'); if (!z) return; const w = $('#canvas').clientWidth - 36, k = zoom || Math.min(1, w / 750); z.style.width = '750px'; z.style.transform = `scale(${k})`; const b = $('.zw'); b.style.width = 750 * k + 'px'; b.style.height = z.offsetHeight * k + 'px'; }
addEventListener('resize', fitZoom);
const mark = () => { undo.push([cur, JSON.stringify(plan())]); if (undo.length > 40) undo.shift(); };
$('#tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i) { cur = +b.dataset.i; draw(true); } else if (b.dataset.z) { zoom = Math.max(.25, Math.min(1.4, (zoom || $('.zw').offsetWidth / 750) + b.dataset.z * .12)); fitZoom(); } else if (undo.length) { const [i, j] = undo.pop(); cur = i; plans[i] = JSON.parse(j); draw(); } };

// 시안 위에서 바로 글자 수정
const toText = el => { let s = ''; const go = n => { for (const c of n.childNodes) { if (c.nodeType === 3) s += c.data; else if (c.tagName === 'BR') s += '\n'; else if (c.tagName === 'EM') { const a = s; s = ''; go(c); const t = s; s = a + (t.trim() ? `*${t}*` : t); } else { if (/^(DIV|P)$/.test(c.tagName) && s && !s.endsWith('\n')) s += '\n'; go(c); } } }; go(el); return s.replace(/\u00a0/g, ' ').replace(/\n+$/, ''); };
$('#canvas').addEventListener('focusin', e => { const el = e.target.closest?.('[data-p]'); if (el) { el._o = toText(el); el.classList.remove('hl'); } });
$('#canvas').addEventListener('focusout', e => { const el = e.target.closest?.('[data-p]'); if (!el) return; const v = toText(el); if (v === el._o) return; mark(); const p = el.dataset.p; set(plan(), p, v); const m = p.match(/^(sections\.\d+\.items\.\d+)\.(big|name)$/); if (m) get(plan(), m[1]).confirmed = true; setTimeout(() => { if (!document.activeElement?.closest?.('#canvas [data-p]')) draw(); else side(); }); });
$('#canvas').addEventListener('paste', e => { if (e.target.closest?.('[data-p]')) { e.preventDefault(); document.execCommand('insertText', false, e.clipboardData.getData('text/plain')); } });
$('#canvas').addEventListener('keydown', e => { if (e.key === 'Escape') e.target.blur(); if (e.key === 'Enter' && e.target.closest?.('[data-p]')) { e.preventDefault(); document.execCommand('insertLineBreak'); } });
$('#canvas').addEventListener('click', e => { if (e.target.closest('a')) e.preventDefault(); const im = e.target.closest('[data-img]'); if (im) pickImage(im.dataset.img); });

const readFile = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f); });
const askFile = () => new Promise(ok => { const f = $('#file'); f.value = ''; f.onchange = () => ok(f.files[0]); f.click(); });
function pickImage(path) {
  const hero = path.startsWith('hero'), list = hero ? [...S.cutouts, ...S.photos] : S.products.map(p => ({ name: p.short, url: p.img })).concat(S.photos);
  const d = $('#dlg'); d.innerHTML = `<h2>${path === 'hero.bgImage' ? '첫 화면 배경' : '이미지 바꾸기'}</h2><div class="pick">${path === 'hero.bgImage' ? '' : list.map(x => `<button data-url="${esc(x.url)}"><img src="${esc(x.url)}" alt="">${esc(x.name)}</button>`).join('')}</div><div class="b"><button data-c>닫기</button><button class="pri" data-up>내 PC에서 올리기</button></div>`; d.showModal();
  const put = url => { mark(); set(plan(), path, url); if (/cards\.\d+\.img$/.test(path)) get(plan(), path.replace(/\.img$/, '')).lowres = false; d.close(); draw(); };
  d.onclick = async e => { const b = e.target.closest('button'); if (!b) return; if ('c' in b.dataset) d.close(); else if (b.dataset.url) put(b.dataset.url); else { const f = await askFile(); if (f) busy(b, '올리는 중', async () => put((await api('upload', { data: await readFile(f) })).url)); } };
}

const NAME = { intro: '소개 문구', benefits: '혜택', packages: '패키지 상품', compare: '가격 비교', products: '상품 목록', cta: '버튼', notice: '유의사항' };
function side() {
  const p = plan(), L = lint(p), err = L.filter(x => x.level === 'error').length, r = $('#right');
  let h = `<div class="rtabs">${[['check', '점검' + (err ? `<i>${err}</i>` : '')], ['edit', '구성'], ['price', '가격'], ['ref', '참고 소재']].map(([k, n]) => `<button data-t="${k}" class="${rtab === k ? 'on' : ''}">${n}</button>`).join('')}</div>`;
  if (rtab === 'check') h += `<p class="strategy">${esc(p.strategy)}</p><h3 class="h">내보내기 전에 확인할 것 ${L.length}건</h3><div class="list">${L.map((x, i) => `<button class="chkitem ${x.level}" data-l="${i}"><b>${x.level === 'error' ? '수정' : '확인'}</b><span>${esc(x.msg)}</span></button>`).join('') || '<p class="muted">문제가 없습니다.</p>'}</div>`;
  else if (rtab === 'edit') h += `<label>테마<select data-e="theme">${THEMES.map(t => `<option value="${t.id}" ${t.id === p.themeId ? 'selected' : ''}>${t.name}</option>`).join('')}</select></label><div class="two"><label>분위기<select data-e="tone"><option value="dark" ${p.tone === 'dark' ? 'selected' : ''}>진하게</option><option value="light" ${p.tone === 'light' ? 'selected' : ''}>밝게</option></select></label><label>첫 화면<select data-e="layout">${[['product', '제품'], ['number', '숫자'], ['photo', '사진']].map(([v, n]) => `<option value="${v}" ${v === p.hero.layout ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
    ${p.hero.layout === 'number' ? `<div class="two"><label>큰 숫자<input data-e="big" value="${esc(p.hero.big)}"></label><label>앞말<input data-e="bigLabel" value="${esc(p.hero.bigLabel ?? '최대')}"></label></div><div class="two"><label>위 영문<input data-e="word1" value="${esc(p.hero.word1 || themeById(p.themeId).en[0])}"></label><label>아래 영문<input data-e="word2" value="${esc(p.hero.word2 || themeById(p.themeId).en[1])}"></label></div>` : ''}
    <label>가격표 태그<input data-e="tag" value="${esc(p.hero.tag)}" placeholder="예: UP TO 30% (비우면 숨김)"></label>
    <label>포인트 색<input type="color" data-e="card" value="${esc(p.colors?.card || (themeById(p.themeId)[p.tone]).card)}" style="height:38px;padding:3px"></label>
    <h3 class="h">구간 순서</h3><div class="list">${p.sections.map((s, i) => `<div class="secrow"><span data-g="${i}">${NAME[s.type]}${s.title && s.type !== 'notice' ? ' · ' + esc(s.title.replace(/[*\n]/g, ' ')) : ''}</span><button data-m="${i},-1" aria-label="위로">↑</button><button data-m="${i},1" aria-label="아래로">↓</button><button data-d="${i}" aria-label="삭제">✕</button></div>`).join('')}</div>
    ${p.sections.some(s => s.type === 'benefits') ? `<label>혜택 모양<select data-e="bstyle">${[['ticket', '티켓'], ['number', '큰 숫자'], ['stamp', '우표']].map(([v, n]) => `<option value="${v}" ${v === p.sections.find(s => s.type === 'benefits').style ? 'selected' : ''}>${n}</option>`).join('')}</select></label>` : ''}
    <h3 class="h">첫 화면 배경</h3><button data-a="bg">배경 이미지 올리기</button>${p.hero.bgImage ? '<button data-a="nobg">배경 이미지 빼기</button>' : ''}<label>이미지 생성 AI용 프롬프트<textarea rows="4" data-e="imagePrompt">${esc(p.imagePrompt)}</textarea></label><button data-a="copy">프롬프트 복사</button>`;
  else if (rtab === 'price') h += `<p class="muted">확인한 상품은 체크하세요. 할인율과 절약 금액은 자동으로 계산합니다.</p>` + p.sections.map((s, i) => (s.cards || []).map((c, k) => `<div class="pr" data-c="sections.${i}.cards.${k}"><b>${esc(c.name)}</b><div class="g"><label>${esc(c.baseLabel)}<input inputmode="numeric" data-k="base" value="${c.base || ''}"></label><label>${esc(c.saleLabel)}<input inputmode="numeric" data-k="sale" value="${c.sale || ''}"></label><label>쿠폰<input inputmode="numeric" data-k="coupon" value="${c.coupon || ''}"></label></div><span>${c.sale ? `최종 <b>${won(finalPrice(c))}</b> · ${rate(c)}% · ${won(saving(c))} 절약` : '가격을 입력하세요'}</span><label class="chk"><input type="checkbox" data-k="confirmed" ${c.confirmed ? 'checked' : ''}>가격 확인함</label><label>원형 배지<input data-k="badge" value="${esc(c.badge || '')}" placeholder="비우면 숨김"></label><button data-rm>이 상품 빼기</button></div>`).join('')).join('');
  else h += (res ? `<h3 class="h">참고한 자사 기획안</h3><div class="list">${res.refs.slice(0, 5).map(x => `<div class="ref"><img src="${esc(x.img)}" alt=""><div><b>${esc(x.name)}</b><span class="muted">${esc(x.period)}<br>${esc(x.why)}</span></div></div>`).join('')}</div><h3 class="h">경쟁사가 지금 쓰는 소구</h3><div>${res.angles.map(a => `<div class="angle"><span>${esc(a.angle)}<br><small class="muted">${esc(a.brands.join(', '))}</small></span><b>${a.count}건</b></div>`).join('') || '<p class="muted">경쟁사 자료가 없습니다.</p>'}</div>` : '<p class="muted">저장한 시안을 열면 참고 소재는 표시되지 않습니다.</p>');
  h += `<div class="acts" style="margin-top:auto;padding-top:10px"><button class="pri" data-a="export">이미지로 내보내기</button><div class="two"><button data-a="save">시안 저장</button><button data-a="adopt" title="히스토리에 넣어 다음 시안에 우선 참고합니다">채택하고 학습</button></div></div>`;
  const y = r.scrollTop; r.innerHTML = h; r.scrollTop = y;
}
const jump = path => { const el = $(`.zoom [data-p="${path}"]`) || $(`.zoom [data-card="${path}"]`) || $(`.zoom [data-img="${path}"]`) || $(`.zoom [data-card="${path.replace(/\.\w+$/, '')}"]`); if (!el) return; $$('.zoom .hl').forEach(x => x.classList.remove('hl')); el.classList.add('hl'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); };
$('#right').onclick = e => {
  const b = e.target.closest('button,[data-g]'); if (!b) return; const d = b.dataset, p = plan();
  if (d.t) { rtab = d.t; side(); $('#right').scrollTop = 0; }
  else if (d.l) jump(lint(p)[d.l].path);
  else if (d.g) $(`.zoom [data-sec="${d.g}"]`)?.scrollIntoView({ behavior: 'smooth' });
  else if (d.m) { const [i, k] = d.m.split(',').map(Number); if (!p.sections[i + k]) return; mark(); [p.sections[i], p.sections[i + k]] = [p.sections[i + k], p.sections[i]]; draw(); }
  else if (d.d) { mark(); p.sections.splice(+d.d, 1); draw(); }
  else if ('rm' in d) { const q = b.closest('.pr').dataset.c.split('.'); mark(); p.sections[q[1]].cards.splice(+q[3], 1); if (!p.sections[q[1]].cards.length) p.sections.splice(+q[1], 1); draw(); }
  else if (d.a === 'bg') pickImage('hero.bgImage');
  else if (d.a === 'nobg') { mark(); p.hero.bgImage = ''; draw(); }
  else if (d.a === 'copy') navigator.clipboard.writeText(p.imagePrompt).then(() => toast('복사했습니다.'));
  else if (d.a === 'save') busy(b, '저장 중', async () => { ids[cur] = (await api('drafts/save', { plan: p, id: ids[cur] })).id; toast('저장했습니다.'); });
  else if (d.a === 'export') busy(b, '이미지 만드는 중', async () => { const n = lint(p).filter(x => x.level === 'error').length, x = await api('export', { plan: p }, (i, n) => b.textContent = `이미지 만드는 중 ${i}/${n}`); toast(`저장했습니다${n ? ` (고칠 항목 ${n}건 남음)` : ''}\n${x.dir}`, 9000); });
  else if (d.a === 'adopt') busy(b, '저장 중', async () => { const n = lint(p).filter(x => x.level === 'error').length; if (n) { rtab = 'check'; side(); throw new Error(`고칠 항목 ${n}건을 먼저 해결하세요. 잘못된 내용이 다음 시안에 반영됩니다.`); } await api('adopt', { plan: p }); S = await api('state'); toast('히스토리에 넣었습니다. 다음 시안부터 우선 참고합니다.'); });
};
$('#right').onchange = e => {
  const d = e.target.dataset, p = plan(), v = e.target.value;
  if (d.e) { mark(); if (d.e === 'theme') { p.themeId = v; delete p.colors; p.hero.word1 = p.hero.word2 = ''; } else if (d.e === 'tone') { const o = p.tone; p.tone = v; delete p.colors; p.sections.forEach(s => { if (s.tone === o || v === 'light') s.tone = v; }); } else if (d.e === 'layout') { p.hero.layout = v; const im = p.hero.image, up = /uploads\/|_blob\/|^data:/.test(im); if (!up && v === 'photo' && im.includes('cutouts')) p.hero.image = S.photos[0].url; if (!up && v === 'product' && !im.includes('cutouts')) p.hero.image = S.cutouts[0].url; if (v === 'number' && !p.hero.big) p.hero.big = 'SALE'; } else if (d.e === 'card') p.colors = { ...p.colors, card: v }; else if (d.e === 'bstyle') p.sections.filter(s => s.type === 'benefits').forEach(s => s.style = v); else if (d.e === 'imagePrompt') p.imagePrompt = v; else p.hero[d.e] = v; draw(); }
  else if (d.k) { mark(); const c = get(p, e.target.closest('.pr').dataset.c); if (d.k === 'confirmed') c.confirmed = e.target.checked; else if (d.k === 'badge') c.badge = v; else { c[d.k] = +v.replace(/\D/g, '') || 0; c.confirmed = true; } draw(); }
};

$('#nav').onclick = e => { const v = e.target.dataset?.v; if (v) go(v); };
async function go(v) { $$('#nav button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); ['make', 'history', 'products', 'drafts'].forEach(k => $('#v-' + k).hidden = k !== v); try { if (v !== 'make') { S = await api('state'); await ({ history, products, drafts })[v](); } else fitZoom(); } catch (e) { toast(e.message); } }

let hf = 'own', hq = '';
function history() {
  const el = $('#v-history'), own = hf === 'own', q = hq.toLowerCase(), l = (own ? S.history : S.competitors).filter(x => !q || JSON.stringify(own ? [x.name, x.copies, x.tags] : [x.brandName, x.copy]).toLowerCase().includes(q));
  el.innerHTML = `<div class="ph"><div><h1>소재 히스토리</h1><p class="muted">여기 있는 소재를 시안 만들 때 참고합니다. 경쟁사 메타 광고 문구는 ${S.web ? '경쟁사 모니터에서 옮겨 온 것입니다.' : S.monitor ? '경쟁사 모니터에서 자동으로 가져옵니다.' : '경쟁사 모니터 폴더를 찾지 못해 가져오지 못했습니다.'}</p></div><button class="pri" data-add>소재 추가</button></div>
  <div class="filters"><button data-f="own" class="${own ? 'on' : ''}">자사 ${S.history.length}</button><button data-f="comp" class="${own ? '' : 'on'}">경쟁사 ${S.competitors.length}</button><input type="search" placeholder="이름, 문구 검색" value="${esc(hq)}" aria-label="소재 검색"></div>
  <div class="grid">${l.map(x => own ? `<article class="hc"><img src="${esc(x.img)}" alt="" loading="lazy"><div>${x.adopted ? '<span class="badge">채택한 시안</span>' : ''}<b>${esc(x.name)}</b><p>${esc([x.date?.slice(0, 7), x.period, themeById(x.theme).name].filter(Boolean).join(' · '))}</p><q>${esc(x.copies?.[0] || '')}</q>${x.score ? `<p>성과 ${x.score}점 ${esc(x.result)}</p>` : ''}<div class="f"><button data-use="${esc(x.id)}">이걸로 시작</button><button data-score="${esc(x.id)}">성과 입력</button><button data-del="${esc(x.id)}" aria-label="삭제">✕</button></div></div></article>` : `<article class="hc">${x.img ? `<img src="${esc(x.img)}" alt="" loading="lazy">` : ''}<div><b>${esc(x.brandName)}</b><p>${esc([x.media, x.date].filter(Boolean).join(' · '))}</p><q>${esc(x.copy)}</q>${x.sourceUrl ? `<a href="${esc(x.sourceUrl)}" target="_blank" rel="noopener">광고 원본 보기</a>` : ''}${x.auto ? '' : `<div class="f"><button data-del="${esc(x.id)}">삭제</button></div>`}</div></article>`).join('') || '<p class="muted">맞는 소재가 없습니다.</p>'}</div>`;
  const s = $('input[type=search]', el); s.oninput = () => { hq = s.value; history(); const n = $('input[type=search]', el); n.focus(); n.setSelectionRange(hq.length, hq.length); };
  el.onclick = async e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.f) { hf = d.f; history(); } else if ('add' in d) addDlg();
    else if (d.use) { const x = S.history.find(h => h.id === d.use); go('make'); $('#name').value = x.name; $('#theme').value = x.theme; $('#prompt').value = (x.benefits || []).map(b => `${b.name.replace('홈앤힐 ', '')} ${b.big}`).join(', '); $('#name').focus(); $('#name').select(); }
    else if (d.score) scoreDlg(S.history.find(h => h.id === d.score));
    else if (d.del && await ask('이 소재를 히스토리에서 삭제할까요?')) { try { await api('history/delete', { id: d.del, owner: hf }); S = await api('state'); history(); } catch (x) { toast(x.message); } } };
}
function scoreDlg(x) { const d = $('#dlg'); d.onclick = null; d.innerHTML = `<h2>${esc(x.name)} 성과</h2><form><label>점수<select name="score">${[0, 1, 2, 3, 4, 5].map(n => `<option value="${n}" ${n === (x.score || 0) ? 'selected' : ''}>${n ? n + '점' : '없음'}</option>`).join('')}</select></label><label>메모<input name="result" maxlength="300" value="${esc(x.result || '')}" placeholder="예: 클릭률 3.2%, 매출 1,200만원"></label><p class="muted">점수가 높은 기획안을 다음 시안에서 먼저 참고합니다.</p><div class="b"><button type="button" data-c>닫기</button><button class="pri">저장</button></div></form>`; d.showModal(); $('[data-c]', d).onclick = () => d.close(); $('form', d).onsubmit = async e => { e.preventDefault(); const f = new FormData(e.target); try { await api('history/update', { id: x.id, score: f.get('score'), result: f.get('result') }); d.close(); S = await api('state'); history(); } catch (y) { toast(y.message); } }; }
function addDlg() {
  const d = $('#dlg'); d.onclick = null; d.innerHTML = `<h2>소재 추가</h2><form><label>구분<select name="owner"><option value="own">자사</option><option value="comp" ${hf === 'comp' ? 'selected' : ''}>경쟁사</option></select></label><label>이미지<input type="file" name="img" accept="image/*" required></label><label data-o>기획안명<input name="name"></label><label data-o>행사 기간<input name="period" placeholder="예: 1.25 ~ 2.8"></label><label data-m>경쟁사 이름<input name="brand" list="bl"><datalist id="bl"><option>레이디가구<option>아이엔지홈<option>하로월드<option>퍼니코<option>보니애가구<option>휴도</datalist></label><label>주요 문구 (한 줄에 하나)<textarea name="copies" rows="4"></textarea></label>${S.ai ? '<label class="chk"><input type="checkbox" name="an" checked> 비워 둔 항목은 AI가 이미지에서 읽기</label>' : ''}<div class="b"><button type="button" data-c>닫기</button><button class="pri">추가</button></div></form>`; d.showModal();
  const sync = () => { const c = $('[name=owner]', d).value === 'comp'; $$('[data-o]', d).forEach(x => x.hidden = c); $('[data-m]', d).hidden = !c; }; sync(); $('[name=owner]', d).onchange = sync; $('[data-c]', d).onclick = () => d.close();
  $('form', d).onsubmit = e => { e.preventDefault(); const f = new FormData(e.target); busy($('.pri', d), '추가하는 중', async () => { const r = await api('history/add', { owner: f.get('owner'), name: f.get('name'), period: f.get('period'), brand: f.get('brand'), copies: f.get('copies'), analyze: !!f.get('an'), data: await readFile(f.get('img')) }); hf = f.get('owner'); d.close(); S = await api('state'); history(); toast(r.notice || '추가했습니다.', r.notice ? 8000 : 3000); }); };
}
function products() {
  const el = $('#v-products');
  el.innerHTML = `<div class="ph"><div><h1>상품·가격</h1><p class="muted">시안의 가격은 모두 이 표에서 가져옵니다. 행사 전에 최신 가격으로 바꿔 주세요.</p></div><button data-new>상품 추가</button><button class="pri" style="margin-left:0" data-save>저장</button></div><table><thead><tr><th>이미지</th><th>상품명</th><th>구성·옵션</th><th>원래 가격</th><th>판매가</th><th>쿠폰</th><th>최종가</th><th>가격 출처</th><th></th></tr></thead><tbody>${S.products.map((p, i) => `<tr data-i="${i}"><td>${p.img ? `<img src="${esc(p.img)}" alt="" data-pi>` : '<button data-pi>올리기</button>'}</td><td><input data-k="name" value="${esc(p.name)}"></td><td><input data-k="accent" value="${esc(p.accent)}"></td>${['base', 'sale', 'coupon'].map(k => `<td><input class="n" inputmode="numeric" data-k="${k}" value="${p[k] ? p[k].toLocaleString() : ''}"></td>`).join('')}<td class="r">${p.sale ? `<b>${won(finalPrice(p))}</b><br>${rate(p)}%` : '가격 없음'}</td><td><input data-k="priceFrom" value="${esc(p.priceFrom)}" title="${esc(p.priceNote || '')}"></td><td><button data-del aria-label="삭제">✕</button></td></tr>`).join('')}</tbody></table>`;
  el.onchange = e => { const k = e.target.dataset.k; if (!k) return; const p = S.products[e.target.closest('tr').dataset.i]; if (['base', 'sale', 'coupon'].includes(k)) { p[k] = +e.target.value.replace(/\D/g, '') || 0; p.priceNote = ''; p.priceFrom = `직접 입력 (${new Date().toLocaleDateString('ko-KR')})`; products(); } else { p[k] = e.target.value; if (k === 'name') p.short = ''; } };
  el.onclick = async e => { const t = e.target, i = t.closest('tr')?.dataset.i; if ('new' in t.dataset) { S.products.push({ id: 'p' + Date.now(), name: '새 상품', accent: '', short: '', cat: '기타', tags: [], img: '', baseLabel: '정상가', base: 0, saleLabel: '할인가', sale: 0, coupon: 0, priceFrom: '' }); products(); el.scrollTop = 1e6; } else if ('del' in t.dataset) { if (await ask('이 상품을 표에서 뺄까요? 저장을 눌러야 반영됩니다.', '빼기')) { S.products.splice(i, 1); products(); } } else if ('pi' in t.dataset) { const f = await askFile(); if (f) try { S.products[i].img = (await api('upload', { data: await readFile(f) })).url; S.products[i].lowres = false; products(); } catch (x) { toast(x.message); } } else if ('save' in t.dataset) busy(t, '저장 중', async () => { await api('products/save', { products: S.products }); await load(); products(); toast('저장했습니다. 새로 만드는 시안부터 적용됩니다.'); }); };
}
async function drafts() {
  const l = await api('drafts'), el = $('#v-drafts');
  el.innerHTML = `<div class="ph"><h1>저장한 시안</h1></div>${l.length ? `<table><thead><tr><th>기획안</th><th>시안</th><th>테마</th><th>저장</th><th></th></tr></thead><tbody>${l.map(d => `<tr><td><b>${esc(d.title)}</b></td><td>${esc(d.label)}</td><td>${themeById(d.themeId).name}</td><td>${new Date(d.savedAt).toLocaleString('ko-KR')}</td><td><button data-o="${d.id}">열기</button> <button data-x="${d.id}">삭제</button></td></tr>`).join('')}</tbody></table>` : '<p class="muted">저장한 시안이 없습니다. 시안을 만든 뒤 오른쪽 아래의 시안 저장을 누르세요.</p>'}`;
  el.onclick = async e => { const d = e.target.dataset; try { if (d.o) { const x = await api('drafts/get', { id: d.o }); plans = [x.plan]; ids = [x.id]; cur = 0; res = null; undo = []; $('#name').value = x.plan.title; $('#prompt').value = x.plan.prompt; await go('make'); draw(true); } else if (d.x && await ask('이 시안을 삭제할까요?')) { await api('drafts/delete', { id: d.x }); drafts(); } } catch (x) { toast(x.message); } };
}
// 첫 화면: 바로 눌러 볼 수 있는 예시 4개
async function gallery() {
  const l = await Promise.all(QUICK.map(q => api('generate', { name: q[0], prompt: q[1] }))); if (plans.length) return;
  $('#canvas').innerHTML = `<div class="gal"><h2>기획안명을 넣거나, 예시를 눌러 시작하세요</h2><div>${l.map((r, i) => `<button data-gq="${i}" aria-label="${QUICK[i][0]} 시안 만들기"><span inert>${renderStory({ ...r.plans[i % 2], hero: { ...r.plans[i % 2].hero, period: '1.25 MON ~ 2.08 MON' }, sections: [] })}</span><b>${QUICK[i][0]}</b></button>`).join('')}</div></div>`;
  const g = $('.gal'), fitGal = () => { const w = $('button', g)?.clientWidth; if (w) g.style.setProperty('--k', w / 750); }, gro = new ResizeObserver(fitGal); gro.observe(g);
}
$('#canvas').addEventListener('click', e => { const b = e.target.closest('[data-gq]'); if (b) { const q = QUICK[b.dataset.gq]; $('#name').value = q[0]; $('#prompt').value = q[1]; $('#form').requestSubmit(); } });
// 홈페이지가 새 버전으로 바뀌어도 만들던 시안을 잃지 않는다
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ f: ['name', 'prompt', 'start', 'end', 'theme'].map(k => $('#' + k).value), plans, ids, cur, res }));
const start = async d => { await load(); load.done = true; if (d?.f) ['name', 'prompt', 'start', 'end', 'theme'].forEach((k, i) => $('#' + k).value = d.f[i]); if (d?.plans?.length) { ({ plans, ids, cur, res } = d); draw(true); } else await gallery(); };
const boot = d => start(d).catch(e => toast(e.message, 9000));
hot?.ready ? hot.ready(boot) : boot(hot?.data);
