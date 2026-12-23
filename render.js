// 기획안(plan) JSON → 750px 쇼핑스토리 HTML. 화면 미리보기와 이미지 저장이 같은 코드를 쓴다.
import { themeById, decor } from './themes.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const rich = s => esc(s).replace(/\*([^*\n]+)\*/g, '<em>$1</em>').replace(/\n/g, '<br>');
const T = (path, s, tag = 'span', cls = '') => `<${tag} class="${cls}" data-p="${path}">${rich(s)}</${tag}>`;
export const won = n => Number(n || 0).toLocaleString('ko-KR') + '원';
export const finalPrice = c => Math.max(0, (c.sale || 0) - (c.coupon || 0));
// 할인율은 과장되지 않도록 소수점을 버린다
export const rate = c => c.base > 0 && finalPrice(c) > 0 && finalPrice(c) < c.base ? Math.floor((1 - finalPrice(c) / c.base) * 100) : 0;
export const saving = c => c.base > 0 && finalPrice(c) > 0 ? Math.max(0, c.base - finalPrice(c)) : 0;
const em = s => [...String(s).replace(/\*/g, '')].reduce((a, ch) => a + (/[가-힣]/.test(ch) ? .9 : /\s/.test(ch) ? .26 : /[A-Z0-9%]/.test(ch) ? .68 : .55), 0);
const fit = (lines, max, width) => Math.min(max, Math.floor(width / Math.max(1, ...lines.map(em))));
const img = (src, cls, path) => src ? `<img class="${cls}" src="${esc(src)}" data-img="${path}" alt="">` : `<div class="${cls} noimg" data-img="${path}">이미지</div>`;

const ICON = {
  bell: '<path d="M60 14c-22 0-34 16-34 38v22L14 92h92L94 74V52c0-22-12-38-34-38z" fill="url(#ig)"/><circle cx="60" cy="12" r="8" fill="url(#ig)"/><path d="M46 96a14 14 0 0 0 28 0z" fill="#e08a00"/><path d="M40 50c0-14 7-22 16-24" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7" fill="none"/>',
  cart: '<path d="M8 20h16l14 58h56l12-42H32" fill="none" stroke="#9aa3b5" stroke-width="8" stroke-linejoin="round" stroke-linecap="round"/><path d="M34 40h70l-9 32H42z" fill="url(#ig)"/><circle cx="48" cy="98" r="9" fill="#59627a"/><circle cx="88" cy="98" r="9" fill="#59627a"/>',
  card: '<g transform="rotate(-10 60 60)"><rect x="8" y="26" width="104" height="68" rx="10" fill="#6a4be8"/><rect x="8" y="40" width="104" height="13" fill="#3d2a9c"/><rect x="20" y="66" width="22" height="16" rx="3" fill="#ffd35c"/><circle cx="88" cy="76" r="9" fill="#ff6a4d"/><circle cx="98" cy="76" r="9" fill="#ffc04d" opacity=".9"/></g>',
  gift: '<rect x="16" y="50" width="88" height="56" rx="6" fill="#ff7a8a"/><rect x="10" y="34" width="100" height="22" rx="5" fill="#ff96a3"/><rect x="52" y="34" width="16" height="72" fill="#fff3c4"/><path d="M60 34C40 4 18 16 30 28c6 6 20 6 30 6 10 0 24 0 30-6 12-12-10-24-30 6z" fill="none" stroke="#ffd35c" stroke-width="7"/>',
  truck: '<rect x="6" y="34" width="66" height="50" rx="6" fill="url(#ig)"/><path d="M72 48h22l18 20v16H72z" fill="#5f8df5"/><path d="M80 54h12l10 13H80z" fill="#dce9ff"/><circle cx="30" cy="88" r="11" fill="#3b4256"/><circle cx="90" cy="88" r="11" fill="#3b4256"/>',
  ticket: '<g transform="rotate(-12 60 60)"><path d="M8 34h104v16a10 10 0 0 0 0 20v16H8V70a10 10 0 0 0 0-20z" fill="url(#ig)"/><path d="M78 38v44" stroke="#fff" stroke-width="4" stroke-dasharray="6 6"/><text x="42" y="70" font-size="28" font-weight="900" text-anchor="middle" fill="#fff">%</text></g>'
};
const icon = k => `<svg class="ico" viewBox="0 0 120 112"><defs><linearGradient id="ig" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd95e"/><stop offset="1" stop-color="#f7a417"/></linearGradient></defs>${ICON[k] || ICON.ticket}</svg>`;

const seal = (lines, path, c1, c2) => { let p = ''; for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 2, r = 66 + Math.sin(a * 18) * 3.4; p += (i ? 'L' : 'M') + (72 + Math.cos(a) * r).toFixed(1) + ' ' + (72 + Math.sin(a) * r).toFixed(1); } return `<div class="seal"><svg viewBox="0 0 144 144"><defs><linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><path d="${p}Z" fill="url(#sg)"/></svg><b data-p="${path}">${rich(lines)}</b></div>`; };

const arc = (txt, path) => `<div class="arch"><svg viewBox="0 0 390 60"><path d="M0 60C70-18 320-18 390 60z" fill="#fff"/></svg><i data-p="${path}">${rich(txt)}</i></div>`;

// 큰 숫자가 할인율·금액이면 '최대'를 붙인다 (전 상품이 그 할인율로 오해되지 않도록)
const upto = h => h.bigLabel ?? (/\d+\s*(%|만\s*원|원)/.test(h.big || '') ? '최대' : '');
function hero(plan, t, c) {
  const h = plan.hero, L = h.layout, house = t.decor === 'house';
  const top = house ? 396 : 118;
  const lines = String(h.title || '').split('\n');
  const size = fit(lines, L === 'number' ? 74 : 112, 640);
  const titleH = lines.length * size * 1.16 + (t.burst && L !== 'number' ? size * .95 : 0);
  const eyebrow = h.eyebrow ? T('hero.eyebrow', h.eyebrow, 'p', 'eyebrow') : '';
  const title = `<h1 class="title ${t.font}" style="font-size:${size}px" data-p="hero.title">${rich(h.title)}</h1>`.replace('class="title', `class="title${t.outline ? ' outline' : ''}${t.burst && L !== 'number' ? ' burst' : ''}`);
  const period = `<p class="period ${h.period ? '' : 'todo'}" data-p="hero.period">${rich(h.period || '행사 기간을 입력하세요')}</p>`;
  const sub = h.sub ? T('hero.sub', h.sub, 'p', 'hsub') : '';
  let H, body, cy;
  if (L === 'number') {
    const big = String(h.big || '').trim() || 'SALE', fs = Math.min(330, Math.floor(560 / Math.max(1, em(big) * .92)));
    const [w1, w2] = [h.word1 || t.en[0], h.word2 || t.en[1]], ws = Math.min(140, Math.floor(600 / em(w1))), ws2 = Math.min(140, Math.floor(600 / em(w2)));
    const nH = ws * .8 + fs * .74 + ws2 * .8;
    H = Math.round(top + 60 + titleH + nH + 270); cy = H - 380;
    const y1 = ws * .78, y2 = y1 + fs * .70, y3 = y2 + ws2 * .66;
    body = `${eyebrow}${title}<svg class="bignum" viewBox="0 0 750 ${Math.round(y3 + 30)}" width="750"><defs><filter id="puff" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur in="SourceAlpha" stdDeviation="10" result="b"/><feSpecularLighting in="b" surfaceScale="9" specularConstant="1" specularExponent="26" lighting-color="#fff" result="s"><fePointLight x="180" y="-260" z="420"/></feSpecularLighting><feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/><feDiffuseLighting in="b" surfaceScale="8" diffuseConstant="1.05" lighting-color="#fff" result="d"><feDistantLight azimuth="250" elevation="52"/></feDiffuseLighting><feComposite in="d" in2="SourceGraphic" operator="arithmetic" k1="1" k2="0" k3=".22" k4="0" result="l"/><feComposite in="l" in2="SourceAlpha" operator="in" result="l2"/><feMerge><feMergeNode in="l2"/><feMergeNode in="s2"/></feMerge></filter></defs>
      <text x="375" y="${y1}" font-size="${ws}" class="wd" fill="${c.fg === c.acc ? '#fff' : c.fg}">${esc(w1)}</text><text x="375" y="${y3}" font-size="${ws2}" class="wd" fill="${c.fg === c.acc ? '#fff' : c.fg}">${esc(w2)}</text>
      <text x="375" y="${y2}" font-size="${fs}" class="bn" fill="${c.acc}" stroke="${c.acc}" stroke-width="${fs * .05}" stroke-linejoin="round" filter="url(#puff)">${esc(big)}</text>${upto(h) ? `<g transform="translate(92 ${Math.round(y2 - fs * .72)}) rotate(-12)"><rect x="-52" y="-31" width="104" height="62" rx="12" fill="#fff" stroke="#141414" stroke-width="3"/><text y="13" font-size="38" fill="#141414">${esc(upto(h))}</text></g>` : ''}</svg>${sub}${period}`;
  } else if (L === 'photo') {
    H = Math.round(top + titleH + 860); cy = H - 400;
    body = `${eyebrow}${title}${period}${sub}<div class="archphoto" style="border-color:${c.acc}">${img(h.image, 'hp', 'hero.image')}</div>`;
  } else {
    H = Math.round(top + titleH + (house ? 700 : 860)); cy = H - (house ? 300 : 400);
    body = `${eyebrow}${title}${period}${sub}<div class="stage" style="top:${cy + (t.decor === 'snow' ? 105 : 190)}px"><i class="shadow"></i>${img(h.image, 'cut' + (t.decor === 'snow' ? ' small' : ''), 'hero.image')}</div>`;
  }
  const deco = h.bgImage ? `<img class="bgimg" src="${esc(h.bgImage)}" alt=""><i class="bgveil" style="background:${c.heroBg}"></i>` : decor(t.decor === 'house' || L !== 'photo' || t.decor !== 'arch' ? t.decor : 'none', c, H, cy, L === 'product');
  const tag = h.tag ? `<div class="tag" style="${house ? 'top:330px' : 'top:' + (top + titleH + 172) + 'px'}"><b data-p="hero.tag">${rich(h.tag)}</b></div>` : '';
  const white = plan.tone === 'dark' && !house && !['school'].includes(t.id) && !/^#[0-5]/.test(c.fg);
  return `<section class="sec hero L-${L}" data-sec="hero" style="height:${H}px;background:${c.heroBg};color:${c.fg};--acc:${c.acc};--card:${c.card}">${deco}${tag}<div class="hin" style="padding-top:${top}px"><img class="logo" style="top:${house ? 40 : 46}px" src="assets/logo-${(house ? plan.tone === 'dark' : white) ? 'white' : 'black'}.png" alt="Home&amp;Heal">${body}</div></section>`;
}

function intro(s, p) {
  return `<div class="intro ${s.combo?.length ? '' : 'solo'}">${T(p + '.lead', s.lead, 'p', 'lead')}${T(p + '.strong', s.strong, 'h2', 'strong')}${T(p + '.sub', s.sub, 'p', 'isub')}${s.combo?.length ? `<div class="combo">${s.combo.map((x, i) => `${i ? '<b class="plus">+</b>' : ''}<figure>${img(x.img, 'ci', `${p}.combo.${i}.img`)}${T(`${p}.combo.${i}.label`, x.label, 'figcaption')}</figure>`).join('')}</div>` : ''}</div>`;
}
function head(s, p) { return `<header class="shead">${s.kicker ? T(p + '.kicker', s.kicker, 'p', 'kick') : ''}${T(p + '.title', s.title, 'h2', 'stitle')}${s.sub ? T(p + '.sub', s.sub, 'p', 'ssub') : ''}</header>`; }
function benefits(s, p) {
  const st = s.style || 'ticket';
  return head(s, p) + `<div class="bens ${st}">${s.items.map((b, i) => { const q = `${p}.items.${i}`; return `<div class="ben ${b.confirmed === false ? 'unconf' : ''}">${st === 'stamp' ? `<p class="bk">BENEFIT ${String(i + 1).padStart(2, '0')}.</p>` : ''}<div class="bt">${st === 'number' ? `<strong data-p="${q}.big">${rich(b.big)}</strong><h3 data-p="${q}.name">${rich(b.name)}</h3>` : `<h3><span data-p="${q}.name">${rich(b.name)}</span> <strong data-p="${q}.big">${rich(b.big)}</strong></h3>`}<p data-p="${q}.desc">${rich(b.desc)}</p></div>${st === 'stamp' ? '' : icon(b.icon)}</div>`; }).join('')}</div>`;
}
// 따로 사면 vs 함께 사면. 값은 아래 패키지 카드의 가격을 그대로 읽어 항상 일치한다
function compare(s, p, plan) {
  const l = plan.sections.flatMap(x => x.type === 'packages' ? x.cards : []).filter(c => c.img2 && saving(c) > 0).sort((a, b) => saving(b) - saving(a)).slice(0, 3); if (!l.length) return '';
  return head(s, p) + `<div class="cmp"><div class="cmph"><span></span><b data-p="${p}.a">${rich(s.a)}</b><b class="on" data-p="${p}.b">${rich(s.b)}</b></div>${l.map(c => `<div class="cmpr"><div>${img(c.img, 'cmpi', '').replace(' data-img=""', '')}<span>${rich(c.name)}</span></div><p><s>${won(c.base)}</s></p><p class="on"><b>${won(finalPrice(c))}</b><small>${won(saving(c))} 절약</small></p></div>`).join('')}</div>`;
}
function card(c, q, sec, i, col) {
  const r = rate(c), sv = saving(c), two = !!c.img2;
  const price = c.sale > 0 ? `<dl class="rows">${c.base > 0 ? `<div class="mut"><dt data-p="${q}.baseLabel">${rich(c.baseLabel)}</dt><dd>${won(c.base)}</dd></div>` : ''}<div><dt data-p="${q}.saleLabel">${rich(c.saleLabel)}</dt><dd>${won(c.sale)}</dd></div>${c.coupon > 0 ? `<div><dt><mark>쿠폰</mark><span data-p="${q}.couponLabel">${rich(c.couponLabel || '알림받기')}</span></dt><dd>-${won(c.coupon)}</dd></div>` : ''}</dl><div class="final"><span>최종 혜택가</span><p>${r ? `<em>${r}%</em> ` : ''}<b>${won(finalPrice(c))}</b></p></div>` : `<div class="noprice">가격을 입력하세요</div>`;
  return `<article class="card" data-card="${q}">${arc(c.setLabel || `${sec.setName || 'Set'} ${String(i + 1).padStart(2, '0')}`, q + '.setLabel')}<div class="cin"><h3 data-p="${q}.name">${rich(c.name)}</h3><h4 data-p="${q}.accent">${rich(c.accent)}</h4><div class="pics ${two ? '' : 'one'}">${img(c.img, 'pi', q + '.img')}${two ? `<b class="plus">+</b><div class="pbox">${img(c.img2, 'pi2', q + '.img2')}${c.imgTag ? `<span class="ptag" data-p="${q}.imgTag">${rich(c.imgTag)}</span>` : ''}</div>` : ''}${c.badge ? seal(c.badge, q + '.badge', col.d1 === '#ffffff' ? col.card : col.card, '#8a3fc8') : ''}</div>${price}<a class="cta"><span data-p="${q}.cta">${rich(c.cta ?? (sv ? `지금 ${won(sv)} 절약하기` : '혜택 받고 구매하기'))}</span><i></i></a></div></article>`;
}
function rowcard(s, p, col) {
  return `<article class="card rowcard">${arc(s.setName || 'BENEFIT', p + '.setName')}<div class="cin">${(s.perks || []).map((k, i) => `<div class="perk"><small>혜택 ${i + 1}.</small><p data-p="${p}.perks.${i}">${rich(k)}</p></div>`).join('')}${s.cards.map((c, i) => { const q = `${p}.cards.${i}`, r = rate(c); return `<div class="row" data-card="${q}">${img(c.img, 'ri', q + '.img')}${c.badge ? seal(c.badge, q + '.badge', col.card, '#8a3fc8') : ''}<div class="rt"><h3 data-p="${q}.name">${rich(c.name)}</h3><h4 data-p="${q}.accent">${rich(c.accent)}</h4>${c.sale > 0 ? `<dl class="rows">${c.base > 0 ? `<div class="mut"><dt>${rich(c.baseLabel)}</dt><dd>${won(c.base)}</dd></div>` : ''}<div class="mut"><dt>${rich(c.saleLabel)}</dt><dd>${won(c.sale)}</dd></div></dl><div class="final"><p>${r ? `<em>${r}%</em>` : ''}<b>${won(finalPrice(c))}</b></p></div>` : '<div class="noprice">가격을 입력하세요</div>'}</div></div>`; }).join('')}</div></article>`;
}

export function renderStory(plan) {
  const t = themeById(plan.themeId), base = t[plan.tone] || t.dark, c = { ...base, ...(plan.colors || {}) };
  const secs = plan.sections.map((s, i) => {
    const p = `sections.${i}`, light = s.tone === 'light';
    const bg = light ? (plan.tone === 'dark' ? t.light.body : c.body) : c.body;
    const dark = !light && plan.tone === 'dark';
    const acc = dark ? (base.bodyAcc || base.acc) : t.light.acc;
    let inner = '';
    if (s.type === 'intro') inner = intro(s, p);
    else if (s.type === 'benefits') inner = benefits(s, p);
    else if (s.type === 'compare') { inner = compare(s, p, plan); if (!inner) return ''; }
    else if (s.type === 'packages') inner = head(s, p) + s.cards.map((x, k) => card(x, `${p}.cards.${k}`, s, k, c)).join('');
    else if (s.type === 'products') inner = head(s, p) + rowcard(s, p, c);
    else if (s.type === 'cta') inner = `<a class="bigcta"><span data-p="${p}.text">${rich(s.text)}</span><i></i></a>`;
    else if (s.type === 'notice') inner = `<h5 data-p="${p}.title">${rich(s.title)}</h5><ul>${s.items.map((x, k) => `<li data-p="${p}.items.${k}">${rich(x)}</li>`).join('')}</ul>`;
    return `<section class="sec S-${s.type} ${dark ? 'dk' : 'lt'}" data-sec="${i}" style="background:${s.bg || bg};--acc:${acc};--card:${c.card}">${inner}</section>`;
  }).join('');
  return `<div class="story">${hero(plan, t, c)}${secs}</div>`;
}

// 같은 기획안에서 뽑는 1200x1200 광고 배너
export function renderBanner(plan) {
  const t = themeById(plan.themeId), c = { ...(t[plan.tone] || t.dark), ...(plan.colors || {}) }, h = plan.hero;
  const lines = String(h.title || '').split('\n'), house = t.decor === 'house', number = h.layout === 'number';
  const ben = plan.sections.find(s => s.type === 'benefits')?.items.slice(0, 3) || [];
  const dk = plan.tone === 'dark', fg = house && dk ? '#fff' : c.fg, white = plan.tone === 'dark' && !/^#[0-5]/.test(fg);
  const big = number && h.big ? `<p class="bbig" style="color:${c.acc}">${upto(h) ? `<small>${esc(upto(h))}</small>` : ''}${esc(h.big)}</p>` : '';
  return `<div class="banner" style="background:${c.heroBg};color:${fg};--acc:${house && dk ? '#7cc0ff' : c.acc};--card:${c.card}">${decor(house ? 'fireworks' : t.decor, c, 750, number ? 560 : 470, false).replace('class="decor"', 'class="bdecor"')}
    <img class="blogo" src="assets/logo-${white ? 'white' : 'black'}.png" alt=""><p class="bper">${rich(h.period)}</p>
    <p class="beye">${rich(h.eyebrow)}</p><h1 class="${t.font}" style="font-size:${fit(lines, number ? 96 : 128, 1020)}px">${rich(h.title)}</h1>${big}
    ${h.image ? `<img class="${h.layout === 'photo' ? 'bphoto' : 'bcut'}" src="${esc(h.image)}" alt="">` : ''}
    <div class="bbens">${ben.map(b => `<div><strong>${rich(b.big)}</strong><span>${rich(b.name)}</span></div>`).join('')}</div></div>`;
}
