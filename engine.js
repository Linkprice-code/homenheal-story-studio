// 기획안명 + 프롬프트 → 시안 3개. AI 키가 없어도 동작하는 규칙 기반 생성기와, AI 결과를 화면용 plan 으로 조립하는 부분.
import { THEMES, themeById } from './themes.js';
import { finalPrice, rate, saving } from './render.js';

const DAY = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const pad = n => String(n).padStart(2, '0');
export const fmtPeriod = (s, e) => { const g = v => { const d = new Date(v + 'T00:00:00'); return isNaN(d) ? '' : `${d.getMonth() + 1}.${pad(d.getDate())} ${DAY[d.getDay()]}`; }; return s && e ? `${g(s)} ~ ${g(e)}` : s ? `${g(s)} ~` : ''; };

export function parseRequest({ name = '', prompt = '', start = '', end = '' }, products, today = new Date()) {
  const text = `${name} ${prompt}`, low = text.toLowerCase();
  let period = fmtPeriod(start, end), days = start && end ? Math.round((new Date(end) - new Date(start)) / 864e5) + 1 : 0;
  let promptNoDate = prompt;
  if (!period) {
    const m = text.match(/(\d{1,2})\s*[./월]\s*(\d{1,2})일?\s*(?:\([^)]*\))?\s*(?:~|-|–|부터)\s*(?:(\d{1,2})\s*[./월]\s*)?(\d{1,2})일?/);
    if (m && +m[1] <= 12 && +m[2] <= 31 && +(m[3] || 1) <= 12 && +m[4] <= 31) {
      let y = today.getFullYear(); const m2 = +(m[3] || m[1]);
      // 이미 지난 달이면 내년 행사로 본다
      if (new Date(y, +m[1] - 1, +m[2]) < new Date(today.getFullYear(), today.getMonth() - 1, today.getDate())) y++;
      const s = `${y}-${pad(m[1])}-${pad(m[2])}`, e = `${m2 < +m[1] ? y + 1 : y}-${pad(m2)}-${pad(m[4])}`;
      period = fmtPeriod(s, e); days = Math.round((new Date(e) - new Date(s)) / 864e5) + 1; promptNoDate = prompt.replace(m[0], ' ');
    }
  }
  // 혜택: 이름 뒤에 오는 첫 숫자를 읽는다
  const num = '([~최대\\s]*\\d[\\d,.]*\\s*(?:%|만\\s*원|천\\s*원|원))';
  const grab = re => { const m = promptNoDate.match(new RegExp(`(?:${re})[^\\d%,\\n]{0,12}${num}`)) ; return m ? m[1].replace(/\s+/g, '').replace('최대', '~') : ''; };
  const benefits = [];
  const add = (icon, nm, re, desc) => { const v = grab(re); if (v) benefits.push({ big: v, name: nm, desc, icon, confirmed: true }); };
  add('bell', '홈앤힐 알림받기 쿠폰', '알림받기|알림 받기|알림', '상세페이지에서 [쿠폰 받기]를 눌러 주세요');
  add('cart', '장바구니 쿠폰', '장바구니', '');
  add('ticket', '선착순 쿠폰', '선착순', '');
  add('card', '카드 할인', '카드', '');
  if (/무료\s*배송/.test(prompt)) benefits.push({ big: '무료', name: '배송 혜택', desc: '', icon: 'truck', confirmed: true });
  const g = prompt.match(/([가-힣A-Za-z0-9+·]+(?:\s[가-힣A-Za-z0-9+·]+)?)\s*(?:증정|사은품)/);
  if (g) benefits.push({ big: '증정', name: g[1].replace(/^(포토리뷰|구매\s*시|시)\s*/, '') || '사은품', desc: /포토리뷰/.test(prompt) ? '구매 후 포토리뷰 작성 시' : '', icon: 'gift', confirmed: true });
  // 혜택 이름에 붙지 않은 최대 할인율
  let maxRate = 0; const mr = promptNoDate.match(/(?:최대|~|up\s*to)\s*(\d{1,2})\s*%/i); if (mr) maxRate = +mr[1];
  else { const pcts = [...promptNoDate.matchAll(/(\d{1,2})\s*%/g)].map(x => +x[1]); if (pcts.length) maxRate = Math.max(...pcts); }
  const named = products.filter(p => low.includes(p.short.toLowerCase()) || p.short.split(' ').filter(w => w.length > 1 && !/^(led|식탁|책상|세트|패밀리|트윈|플러스)$/i.test(w)).some(w => low.includes(w.toLowerCase())));
  const tagged = products.filter(p => p.tags.some(t => t.length > 1 && low.includes(t.toLowerCase())) || low.includes(p.cat));
  const tone = /(밝|화사|깨끗|라이트|산뜻|파스텔)/.test(text) ? 'light' : /(어둡|다크|블랙|고급|강렬|진하)/.test(text) ? 'dark' : '';
  const themes = THEMES.map(t => ({ t, s: t.keywords.reduce((a, k) => a + (low.includes(k.toLowerCase()) ? t.weight + (name.toLowerCase().includes(k.toLowerCase()) ? 3 : 0) : 0), 0) })).filter(x => x.s > 0).sort((a, b) => b.s - a.s).map(x => x.t);
  return { text, low, period, days, benefits, maxRate, named, tagged, tone, themes };
}

export function pickReferences(req, parsed, history) {
  const ids = parsed.themes.slice(0, 2).map(t => t.id);
  return history.map(h => {
    let s = 0; const why = [];
    if (ids[0] === h.theme) { s += 5; why.push('같은 시즌·테마'); } else if (ids.includes(h.theme)) { s += 2; why.push('비슷한 테마'); }
    const hit = (h.tags || []).filter(t => parsed.low.includes(t.toLowerCase())); if (hit.length) { s += hit.length * 2; why.push('키워드 ' + hit.join('·')); }
    if (h.kind === 'story') s += 4; // 광고 배너보다 쇼핑스토리 우선
    if (h.adopted) { s += 2; why.push('채택한 시안'); }
    if (Number(h.score) > 0) { s += Number(h.score); why.push(`성과 ${h.score}점`); }
    return { ...h, _s: s, why: why.join(', ') || '최근 쇼핑스토리' };
  }).sort((a, b) => b._s - a._s || String(b.date).localeCompare(String(a.date))).slice(0, 6);
}

// 경쟁사 광고 문구에서 지금 많이 쓰는 소구점을 센다
const ANGLES = { '쿠폰': /쿠폰/, '연말·새해': /연말|새해|라스트|결산|12월/, '최저가·특가': /최저|특가|할인/, '신상·런칭': /신상|런칭|론칭|프리오더|NEW/i, '신학기·키즈': /신학기|키즈|책상|아이|유아|베이비/, '안심·신뢰': /믿고|1등|안심|국민/, '쇼룸·체험': /쇼룸|체험/ };
export function competitorAngles(comp) {
  return Object.entries(ANGLES).map(([k, re]) => { const l = comp.filter(c => re.test(c.copy)); return { angle: k, count: l.length, brands: [...new Set(l.map(c => c.brandName))], sample: l[0]?.copy || '' }; }).filter(x => x.count).sort((a, b) => b.count - a.count);
}

function toCard(p, extra = {}) {
  return { productId: p.id, name: p.name, accent: p.accent, img: p.img, img2: p.img2 || '', imgTag: p.imgTag || '', baseLabel: p.baseLabel, base: p.base, saleLabel: p.saleLabel, sale: p.sale, coupon: p.coupon, couponLabel: '알림받기', lowres: !!p.lowres, priceFrom: p.priceFrom, priceNote: p.priceNote || '', confirmed: false, ...extra };
}
const CUTS = { '패밀리침대': 'assets/cutouts/romi-family.png', '데이베드': 'assets/cutouts/lunari-plus.png' };
export const CUTOUTS = [['romi-family', '로미 패밀리'], ['lunari-family', '루나리 패밀리'], ['aru-family', '아루 패밀리'], ['lunari-plus', '루나리 플러스'], ['romi-k', '로미 K'], ['romi-ss', '로미 SS']].map(([i, n]) => ({ id: i, name: n, url: `assets/cutouts/${i}.png` }));
export const PHOTOS = [['hugo-led-day', '휴고 LED 낮'], ['hugo-led-night', '휴고 LED 밤'], ['hugo-led-room', '휴고 LED 방'], ['hugo-led-night2', '휴고 LED 무드등'], ['hugo-plus', '휴고 플러스'], ['hugo-plus-leg', '휴고 플러스 다리형']].map(([i, n]) => ({ id: i, name: n, url: `assets/products/${i}.jpg` }));

// spec(규칙 또는 AI가 만든 기획) → plan. 가격은 항상 products.json 에서만 온다.
export function assemble(spec, { req, parsed, products }) {
  const t = themeById(spec.themeId), tone = spec.tone === 'light' ? 'light' : 'dark', by = id => products.find(p => p.id === id);
  const sections = [];
  const make = {
    intro: () => sections.push({ type: 'intro', tone, lead: spec.introLead, strong: spec.introStrong, sub: spec.introSub || '', combo: spec.combo ? [{ label: '프레임', img: 'assets/products/combo-frame.jpg' }, { label: '매트리스', img: 'assets/products/combo-mattress.jpg' }, { label: '방수커버', img: 'assets/products/combo-cover.jpg' }] : [] }),
    benefits: () => spec.benefits?.length && sections.push({ type: 'benefits', tone, kicker: t.kicker, title: spec.benefitTitle, style: spec.benefitStyle || 'ticket', items: spec.benefits }),
    compare: () => spec.compare && sections.push({ type: 'compare', tone, kicker: 'PACKAGE', title: '따로 구매 vs *풀패키지*', sub: '함께 사면 얼마나 아끼는지 비교해 보세요', a: '따로 사면', b: '풀패키지' }),
    groups: () => (spec.groups || []).forEach((g, i) => {
      const cards = g.productIds.map(by).filter(Boolean); if (!cards.length) return;
      sections.push({ type: g.style === 'row' ? 'products' : 'packages', tone: i % 2 ? 'light' : tone, kicker: g.kicker, title: g.title, sub: g.sub || '', setName: g.setName || 'Set', perks: g.perks || [], cards: cards.map((p, k) => toCard(p, k === 0 && g.badge ? { badge: g.badge } : {})) });
    })
  };
  (spec.order || ['intro', 'benefits', 'groups']).forEach(k => make[k]?.());
  const last = sections.at(-1)?.tone || tone;
  sections.push({ type: 'cta', tone: last, text: spec.ctaText || '행사 상품 전체보기' });
  sections.push({ type: 'notice', tone: last, title: '꼭 확인해 주세요', items: ['쿠폰은 발급 기간과 수량에 따라 조기 마감될 수 있습니다.', '최종 혜택가는 쿠폰 적용 기준이며, 옵션에 따라 달라질 수 있습니다.', '행사 내용은 당사 사정에 따라 변경될 수 있습니다.'] });
  return {
    title: req.name || '새 기획안', prompt: req.prompt || '', label: spec.label, strategy: spec.strategy, engine: spec.engine || 'rule', themeId: t.id, tone,
    hero: { layout: spec.heroLayout, eyebrow: spec.eyebrow, title: spec.title, sub: spec.heroSub || '', period: parsed.period, big: spec.big || '', word1: spec.word1 || '', word2: spec.word2 || '', tag: spec.tag || '', image: spec.heroImage || '' },
    sections,
    imagePrompt: spec.imagePrompt || `Vertical 3:5 promotional hero background, ${t.scene}, empty center stage for a beige fabric bed product, soft studio lighting, no text, no logo, no people`
  };
}

const heroTitle = (req, t, k) => {
  const n = (req.name || '').trim();
  if (!n) return t.titles[k % t.titles.length].join('\n');
  // 기획안명 자체를 제목으로. "홈앤힐" 은 첫 줄로 올린다
  const rest = n.replace(/^홈앤힐\s*/, '').replace(/\s*\+\s*/g, ' ').replace(/\s*(기획안|기획전|시안)$/, '');
  if (k === 0) return `홈앤힐\n${rest}`;
  if (k === 1) return rest;
  return t.titles[1].join('\n');
};

export function ruleSpecs(req, parsed, products, refs, comp) {
  const main = parsed.themes[0] || themeById('cozy');
  let pool = parsed.named.length ? parsed.named : parsed.tagged.length ? parsed.tagged : products;
  pool = pool.filter(p => parsed.named.includes(p) || (p.sale > 0 && !p.stale)); // 오래된 가격의 상품은 직접 지정할 때만
  if (!pool.length) pool = products.filter(p => p.sale > 0 && !p.stale);
  const limit = parsed.named.length ? 12 : 6;
  // 선명한 이미지와 할인 폭이 큰 상품을 앞에 둔다
  const sorted = [...pool].sort((a, b) => (a.lowres ? 1 : 0) - (b.lowres ? 1 : 0) || saving(b) - saving(a)).slice(0, limit);
  const sure = sorted.filter(p => !p.priceNote), pk = sure.filter(p => p.img2); // 확실한 가격만 '최대 절약' 문구에 쓴다
  const maxSave = Math.max(0, ...sure.map(saving)), pkgSave = Math.max(0, ...pk.map(saving)), maxR = Math.max(0, ...sorted.map(rate));
  const man = n => n >= 10000 ? `${Math.floor(n / 10000)}만원` : '', saveTxt = man(maxSave), pkgTxt = man(pkgSave);
  let benefits = parsed.benefits;
  if (!benefits.length) {
    const src = refs.find(r => r.owner === 'own' && r.kind === 'story' && r.benefits?.length) || refs.find(r => r.benefits?.length);
    benefits = (src?.benefits || [{ big: '~20%', name: '홈앤힐 알림받기 쿠폰', desc: '상품별 상이', icon: 'bell' }, { big: '10%', name: '장바구니 쿠폰', desc: '최대 1만원', icon: 'cart' }, { big: '7%', name: '카드 할인', desc: '카드사별 상이', icon: 'card' }]).slice(0, 4).map(b => ({ ...b, name: b.name.replace(/^(미리메리|넾다세일|얼리버드)\s*/, ''), confirmed: false, from: src?.name || '기본값' }));
  }
  const big = parsed.maxRate ? `${parsed.maxRate}%` : saveTxt || (maxR ? `${maxR}%` : 'SALE');
  const cats = {}; sorted.forEach(p => { const k = p.img2 && /매트리스/.test(p.accent) ? 'pkg' : p.cat; (cats[k] ||= []).push(p); });
  const label = { pkg: ['침대 + 매트리스 풀패키지', '프레임 + 매트리스 + 방수커버를 한 번에'], '식탁': ['다이닝 세트 특가', '식탁과 의자를 한 번에'], '데이베드': ['우리 아이 첫 데이베드', '처음 혼자 자는 날을 위해'], '패밀리침대': ['온 가족 패밀리침대', '다 같이 넓게, 더 편안하게'], '책상': ['공부가 되는 책상', '새 학기 준비를 미리'] };
  const groups = Object.entries(cats).sort((a, b) => b[1].length - a[1].length).map(([k, l], i) => ({ kicker: `${k === 'pkg' ? 'PACKAGE' : 'SPECIAL'} ${pad(i + 1)}`, title: label[k]?.[0] || k, sub: label[k]?.[1] || '', setName: k === 'pkg' ? 'Package Set' : 'Special Set', style: l.every(p => p.img2) ? 'package' : 'row', productIds: l.map(p => p.id) }));
  const flat = [{ kicker: 'BEST PICK', title: saveTxt ? `지금 사면 최대 *${saveTxt}* 절약` : '행사 상품 모아보기', sub: '', setName: 'BENEFIT', style: 'row', productIds: sorted.map(p => p.id) }];
  const hasPkg = !!cats.pkg, cuts = [...new Set(sorted.map(p => p.cutout || CUTS[p.cat]).filter(Boolean))];
  // 상품을 지정하지 않은 기획안은 테마마다 다른 대표 제품을 쓴다
  const cut = cuts[pool === products || !(parsed.named.length || parsed.tagged.length) ? THEMES.indexOf(main) % Math.max(1, cuts.length) : 0] || 'assets/cutouts/romi-family.png';
  const photo = parsed.low.includes('led') || main.id === 'winter' ? PHOTOS[1].url : (sorted.find(p => /hugo/.test(p.img) && !p.lowres)?.img || PHOTOS[0].url);
  const day = parsed.days ? (parsed.days % 7 ? `단 ${parsed.days}일` : parsed.days === 7 ? '단 일주일' : `단 ${parsed.days / 7}주`) : '';
  const crowded = competitorAngles(comp)[0];
  const tone = parsed.tone || 'dark', other = parsed.tone ? parsed.tone : 'light';
  const common = { themeId: main.id, benefits, introSub: '', benefitTitle: `${(req.name || main.name).replace(/^홈앤힐\s*/, '')} *혜택* 한눈에 보기`, ctaText: `${(req.name || main.name).replace(/^홈앤힐\s*/, '')} 상품 전체보기` };
  return [
    { ...common, label: 'A. 대표 제품형', strategy: `제품을 시즌 장면 한가운데 두고 ${hasPkg ? '세트로 사는 이유' : '행사 분위기'}를 먼저 보여줍니다. ${refs[0] ? `'${refs[0].name}' 구성을 기준으로 잡았습니다.` : ''}`, tone, heroLayout: 'product', eyebrow: main.eyebrow[0], title: heroTitle(req, main, 0), heroImage: cut, tag: parsed.maxRate ? `UP TO ${parsed.maxRate}%` : '', introLead: main.lead, introStrong: pkgTxt ? `같이 사면 최대 *${pkgTxt}* 절약!` : main.strong, introSub: hasPkg ? '프레임에 딱 맞는 사이즈라, 따로 재고 고를 필요 없이' : '', combo: hasPkg, compare: hasPkg, benefitStyle: 'ticket', groups, order: ['intro', 'benefits', 'compare', 'groups'] },
    { ...common, label: 'B. 숫자 강조형', strategy: `${big} 하나로 시선을 잡고 바로 혜택 표로 이어집니다. 광고에서 넘어온 고객에게 맞는 구성입니다.`, tone, heroLayout: 'number', eyebrow: day ? `*${day}*, 놓치면 끝나는 혜택` : main.eyebrow.at(-1), title: heroTitle(req, main, 1), big, heroImage: cut, benefitStyle: 'number', groups: flat, order: ['benefits', 'groups'] },
    { ...common, label: 'C. 감성 사진형', strategy: `공간 사진과 문장으로 시작해 할인 느낌을 낮춥니다. ${crowded ? `경쟁사가 지금 '${crowded.angle}' 문구를 많이 써서(${crowded.count}건) 차별화하기 좋은 방향입니다.` : ''}`, tone: other, heroLayout: 'photo', eyebrow: main.eyebrow.at(-1), title: heroTitle(req, main, 2), heroImage: photo, introLead: main.lead, introStrong: main.strong, combo: false, benefitStyle: 'stamp', groups, order: ['intro', 'groups', 'benefits'] }
  ];
}
export { finalPrice, rate };

export const THEME_IDS = THEMES.map(t => t.id);
export async function generate(q, { products, history, comp, ai, errText = e => e.message }) {
  const bad = m => { throw Object.assign(new Error(m), { status: 400 }); };
  if (!String(q.name || '').trim() && !String(q.prompt || '').trim()) bad('기획안명이나 프롬프트를 입력하세요.');
  if (q.start && q.end && q.end < q.start) bad('종료일이 시작일보다 빠릅니다.');
  const parsed = parseRequest(q, products);
  if (Array.isArray(q.productIds) && q.productIds.length) { const l = products.filter(p => q.productIds.includes(p.id)); if (l.length) parsed.named = l; }
  if (q.themeId && THEME_IDS.includes(q.themeId)) parsed.themes = [themeById(q.themeId), ...parsed.themes.filter(t => t.id !== q.themeId)];
  const refs = pickReferences(q, parsed, history); let specs, notice = '';
  if (q.useAi && ai) try { specs = await ai(q, parsed, q.productIds?.length ? parsed.named : products, refs, comp); if (!specs?.length) throw new Error('빈 결과'); } catch (e) { console.error(e); specs = null; notice = `AI 생성에 실패해 기본 생성기로 만들었습니다. ${errText(e)}`; }
  specs ||= ruleSpecs(q, parsed, products, refs, comp);
  return { plans: specs.map(s => assemble(s, { req: q, parsed, products })), refs: refs.map(({ _s, ...r }) => r), angles: competitorAngles(comp), notice, read: { theme: parsed.themes[0]?.name || '기본·감성', period: parsed.period, benefits: parsed.benefits.map(b => `${b.name} ${b.big}`), products: parsed.named.map(p => p.short), maxRate: parsed.maxRate } };
}
// 채택한 시안 → 히스토리 항목
export function adoptItem(p, id, img, today) {
  const strip = s => String(s || '').replace(/\*/g, '').replace(/\n/g, ' '), intro = p.sections.find(s => s.type === 'intro'), ben = p.sections.find(s => s.type === 'benefits');
  return { id, owner: 'own', kind: 'story', adopted: true, name: strip(p.title), date: today, period: p.hero.period, channel: '네이버 브랜드스토어', theme: p.themeId, layout: p.hero.layout, img, tags: String(p.title + ' ' + p.prompt).split(/[\s,+·/]+/).filter(w => /^[가-힣A-Za-z]{2,8}$/.test(w)).slice(0, 8), copies: [p.hero.eyebrow, p.hero.title, intro?.lead, intro?.strong, ...p.sections.filter(s => s.cards).map(s => s.title)].filter(Boolean).map(strip), benefits: (ben?.items || []).map(({ big, name, desc, icon }) => ({ big, name, desc, icon })), note: strip(p.strategy) };
}
// 직접 추가한 소재 → 히스토리·경쟁사 항목
export function newHistory(q, info, { id, img, tall, today }) {
  const text = `${q.name} ${q.copies}`, guess = parseRequest({ name: q.name, prompt: q.copies || '' }, []), arr = v => Array.isArray(v) ? v : [], copies = String(q.copies || '').split('\n').map(s => s.trim()).filter(Boolean), seen = copies.length ? copies : arr(info.copies).map(String);
  if (q.owner === 'comp') return { id, brandName: q.brand || '경쟁사', copy: seen.join(' / ') || q.name || '문구 없음', date: today, media: '직접 등록', img, note: info.note || '' };
  return { id, owner: 'own', kind: tall ? 'story' : 'ad', name: q.name || info.name || '이름 없음', date: q.date || today, period: q.period || info.period || '', channel: '네이버 브랜드스토어', theme: THEME_IDS.includes(info.theme) ? info.theme : guess.themes[0]?.id || 'cozy', layout: info.layout || 'product', img, tags: info.tags ? arr(info.tags).map(String) : [...new Set(guess.themes.flatMap(t => t.keywords.filter(k => text.includes(k))))], copies: seen, benefits: arr(info.benefits), note: info.note || '' };
}
export function cleanProducts(l) {
  if (!Array.isArray(l) || !l.every(p => p.id && p.name)) throw Object.assign(new Error('상품명은 비워 둘 수 없습니다.'), { status: 400 });
  return l.map(p => ({ ...p, short: p.short || p.name.split(' ').slice(0, 2).join(' '), tags: Array.isArray(p.tags) ? p.tags : [], base: +p.base || 0, sale: +p.sale || 0, coupon: +p.coupon || 0 }));
}
