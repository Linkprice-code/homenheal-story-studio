// 내보내기 전 자동 점검. level: error(고쳐야 함) / warn(확인 필요) / ok
import { rate, finalPrice, saving, won } from './render.js';
const TYPO = [[/BENTFIT|BENFIT|BENIFIT/i, 'BENEFIT'], [/알람\s?받기/, '알림받기'], [/몇일/, '며칠'], [/되요/, '돼요'], [/할인률/, '할인율'], [/OPNE/i, 'OPEN'], [/구매시(?=\s)/, '구매 시'], [/페스터/, '페스타']];
const CLAIM = /최저가|업계\s?1위|판매\s?1위|국내\s?1위|NO\.?\s?1|역대급|최고의|유일|100%\s?(?:안전|무해)|무독성|완벽/gi;
const DAY = ['일', '월', '화', '수', '목', '금', '토'], EN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export function walk(o, fn, path = '') { if (typeof o === 'string') fn(o, path); else if (o && typeof o === 'object') for (const k of Object.keys(o)) walk(o[k], fn, path ? `${path}.${k}` : k); }

export function lint(plan) {
  const out = [], add = (level, msg, path = '') => out.push({ level, msg, path });
  const per = plan.hero.period || '';
  if (!per) add('error', '행사 기간이 비어 있습니다.', 'hero.period');
  const year = +(plan.year || new Date().getFullYear()), now = new Date();
  for (const m of per.matchAll(/(\d{1,2})[./월]\s?(\d{1,2})일?\s*\(?\s*(SUN|MON|TUE|WED|THU|FRI|SAT|[일월화수목금토](?=\)))/gi)) {
    let d = new Date(year, m[1] - 1, +m[2]); if (!plan.year && now - d > 45 * 864e5) d = new Date(year + 1, m[1] - 1, +m[2]);
    const w = d.getDay(), got = m[3].toUpperCase(); if (got !== EN[w] && got !== DAY[w]) add('error', `${m[1]}월 ${m[2]}일(${d.getFullYear()}년)은 ${DAY[w]}요일입니다. '${m[3]}'로 적혀 있습니다.`, 'hero.period');
  }
  let maxR = 0, maxS = 0;
  plan.sections.forEach((s, i) => {
    s.items?.forEach?.((b, k) => { if (b && b.confirmed === false) add('warn', `혜택 '${b.name} ${b.big}'은 과거 기획안${b.from ? `(${b.from})` : ''}에서 가져온 값입니다.`, `sections.${i}.items.${k}.big`); if (b?.big) maxR = Math.max(maxR, +(String(b.big).match(/(\d+)\s*%/)?.[1] || 0)); });
    s.cards?.forEach((c, k) => {
      const q = `sections.${i}.cards.${k}`; maxR = Math.max(maxR, rate(c)); maxS = Math.max(maxS, saving(c));
      if (!c.sale) add('error', `${c.name}: 가격이 없습니다.`, q);
      else { if (!c.confirmed) add('warn', `${c.name}: ${won(finalPrice(c))}은 ${c.priceFrom || '이전'} 가격입니다.${c.priceNote ? ' ' + c.priceNote : ''}`, q); if (c.base && finalPrice(c) >= c.base) add('error', `${c.name}: 최종 혜택가가 원래 가격보다 낮지 않습니다.`, q); }
      if (c.lowres) add('warn', `${c.name}: 이미지 해상도가 낮습니다. 원본으로 바꿔 주세요.`, q + '.img');
      const m = String(c.cta || '').match(/([\d,]{4,})원/); if (m && +m[1].replace(/,/g, '') !== saving(c)) add('error', `${c.name}: 버튼의 ${m[1]}원과 계산된 절약 금액 ${won(saving(c))}이 다릅니다.`, q + '.cta');
    });
  });
  const claimed = Math.max(0, ...[plan.hero.layout === 'number' ? plan.hero.big : '', plan.hero.tag].map(x => +(String(x || '').match(/(\d+)\s*%/)?.[1] || 0)));
  if (claimed > maxR) add('warn', `첫 화면은 ${claimed}% 할인을 말하지만, 이 시안의 혜택과 상품 중 최대는 ${maxR}%입니다.`, plan.hero.tag ? 'hero.tag' : 'hero.title');
  walk({ hero: plan.hero, sections: plan.sections }, (t, p) => {
    if (/\.(img2?|icon|type|style|tone|priceFrom|priceNote|productId|from)$|image|bgImage/i.test(p)) return;
    for (const [re, x] of TYPO) { const m = t.match(re); if (m) add('error', `오타: '${m[0]}' → '${x}'`, p); }
    const man = t.replace(/\*/g, '').match(/(\d+)만원\s*(?:절약|할인)/); if (man && +man[1] * 10000 > maxS && maxS) add('error', `'${man[0]}'이 실제 최대 절약 금액 ${won(maxS)}보다 큽니다.`, p);
    const cl = t.match(CLAIM); if (cl) add('warn', `'${cl[0]}' 표현은 근거 자료가 필요합니다.`, p);
  });
  return out.sort((a, b) => (a.level === 'error' ? 0 : 1) - (b.level === 'error' ? 0 : 1));
}
