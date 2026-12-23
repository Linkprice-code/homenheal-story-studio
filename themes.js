// 시즌·행사 테마. keywords 로 기획안명/프롬프트에서 자동 선택된다.
// 새 테마는 아래 배열에 같은 형식으로 추가하면 화면과 AI 양쪽에 바로 반영된다.
export const THEMES = [
  { id: 'seollal', name: '설날', keywords: ['설날', '설 ', '구정', '새해', '세뱃', '명절', '떡국', '신년'], weight: 3, decor: 'moon', font: 'serif',
    dark: { heroBg: 'linear-gradient(180deg,#5c0f1c 0%,#9c1f2a 52%,#c93d33 100%)', fg: '#fff6e6', acc: '#ffd98a', d1: '#f6c667', d2: '#ffe9bd', d3: '#4a0b16', body: '#4a0b16', card: '#a3262f' },
    light: { heroBg: 'linear-gradient(180deg,#fdf3e3 0%,#fbe3c6 100%)', fg: '#5c0f1c', acc: '#b8272f', d1: '#e0483e', d2: '#f3b562', d3: '#f1cfa4', body: '#fff8ee', card: '#a3262f' },
    en: ['NEW YEAR', 'SALE'], eyebrow: ['새해 첫 집단장, 홈앤힐과 함께', '온 가족이 모이는 설날'], titles: [['홈앤힐', '설날 큰 세일'], ['새해 복 많이', '받아가세요'], ['온 가족 모이는', '설날 집단장']],
    lead: '새해 첫 집단장,', strong: '홈앤힐이 세뱃돈 드려요', kicker: 'NEW YEAR', scene: 'a grand full moon over traditional Korean hanok rooftops, soft clouds, gold accents on deep red' },
  { id: 'nepdagreen', name: '넾다세일', keywords: ['넾다', '넵다', '네이버플러스', '넾플', '티징', '사전공개'], weight: 4, decor: 'ribbon', font: 'black', burst: true,
    dark: { heroBg: 'linear-gradient(180deg,#e2fff0 0%,#a8f5cd 48%,#e9fff4 100%)', fg: '#101010', acc: '#00a34a', d1: '#00e660', d2: '#ffffff', d3: '#5fe6a4', body: '#07140d', bodyAcc: '#00e660', card: '#078a3e' },
    light: { heroBg: 'linear-gradient(180deg,#f6fffa 0%,#d3fbe5 100%)', fg: '#101010', acc: '#078a3e', d1: '#00e660', d2: '#ffffff', d3: '#8fefc0', body: '#f4fff9', card: '#078a3e' },
    en: ['NEPDA', 'SALE'], eyebrow: ['거대한 혜택을 가장 빨리 만날 수 있는 기회!', '가장 먼저 알게 될 *최대 규모* 혜택'], titles: [['홈앤힐', '넾다세일'], ['넾다세일', '혜택 총정리'], ['기다린 그 세일', '넾다세일']],
    lead: '일 년에 몇 번 없는 기회,', strong: '넾다세일 혜택 한눈에 보기', kicker: 'NEPDA SALE', scene: 'fresh mint green studio with flowing glossy green ribbons and small confetti' },
  { id: 'nepda', name: '넾다 앵콜', keywords: ['넾다', '앵콜', '앙코르'], weight: 4, decor: 'grid', font: 'black',
    dark: { heroBg: '#050505', fg: '#ffffff', acc: '#ff5a00', d1: '#ff5a00', d2: '#ffffff', d3: '#2a2a2a', body: '#050505', card: '#ff5a00' },
    light: { heroBg: 'linear-gradient(180deg,#fff3ea 0%,#ffd9c0 100%)', fg: '#151515', acc: '#f04e00', d1: '#ff5a00', d2: '#ffb48a', d3: '#ffd0b0', body: '#fff7f1', card: '#f04e00' },
    en: ['ENCORE', 'SALE'], eyebrow: ['단 *일주일*, 마지막 혜택 찬스', '바쁘셔서 놓치신 분들께'], titles: [['홈앤힐', '넾다 앵콜'], ['이번 주 지나면', '진짜 끝입니다']],
    lead: '혜택을 놓치신 분들을 위한', strong: '진짜 마지막 기회', kicker: 'ENCORE SALE', scene: 'glossy orange inflated 3D balloon shapes on a pure black grid background' },
  { id: 'winter', name: '연말·겨울', keywords: ['연말', '겨울', '크리스마스', '성탄', '위클리', '윈터', '결산', '눈'], weight: 2, decor: 'snow', font: 'black',
    dark: { heroBg: 'linear-gradient(180deg,#0b1033 0%,#2b3877 55%,#8f9ddd 100%)', fg: '#ffffff', acc: '#fff0a6', d1: '#ffffff', d2: '#b9c4f5', d3: '#1b2456', body: '#050a26', card: '#4c5ba8' },
    light: { heroBg: 'linear-gradient(180deg,#eaf0ff 0%,#cdd9fb 100%)', fg: '#1b2456', acc: '#4c5ba8', d1: '#ffffff', d2: '#9fb0ea', d3: '#b5c3f2', body: '#f4f8ff', card: '#4c5ba8' },
    en: ['WINTER', 'FESTA'], eyebrow: ['따뜻한 겨울을 위한 단 한 번의 혜택'], titles: [['홈앤힐', '윈터 페스타'], ['올겨울 마지막', '홈앤힐 세일']],
    lead: '추울수록 집이 좋아지는,', strong: '겨울 집꾸미기 혜택', kicker: 'WINTER FESTA', scene: 'a snow globe on dark navy snow with softly lit gift boxes' },
  { id: 'school', name: '신학기', keywords: ['신학기', '새학기', '입학', '개학', '책상', '학생'], weight: 3, decor: 'stars', font: 'serif',
    dark: { heroBg: 'linear-gradient(180deg,#7f88ee 0%,#b1b4fb 60%,#dcdcff 100%)', fg: '#fff8b8', acc: '#fff8b8', d1: '#ffffff', d2: '#fff8b8', d3: '#6a73de', body: '#3a469f', bodyAcc: '#fff8b8', card: '#4a5ad0' },
    light: { heroBg: 'linear-gradient(180deg,#f3f3ff 0%,#dfe1ff 100%)', fg: '#343f97', acc: '#4a5ad0', d1: '#ffffff', d2: '#a6aef6', d3: '#c3c8fb', body: '#f7f7ff', card: '#4a5ad0' },
    en: ['BACK TO', 'SCHOOL'], eyebrow: ['미리 준비하는 설레는 마음'], titles: [['홈앤힐', '신학기 페스타'], ['새 학기 새 방', '미리 준비해요']],
    lead: '새 학기가 기다려지는,', strong: '우리 아이 방 만들기', kicker: 'BENEFIT', scene: 'dreamy periwinkle room, round table with desk lamp and stationery' },
  { id: 'earlybird', name: '얼리버드 신학기', keywords: ['얼리버드', '신학기', '새학기', '입학'], weight: 2.5, decor: 'meadow', font: 'black', outline: true,
    dark: { heroBg: 'linear-gradient(180deg,#b5e1ff 0%,#e3f4ff 62%,#f4fbff 100%)', fg: '#1d46b8', acc: '#ee5f00', d1: '#ffd95a', d2: '#ffffff', d3: '#72bb52', body: '#1c3c9c', bodyAcc: '#ffe27a', card: '#2f6df0' },
    light: { heroBg: 'linear-gradient(180deg,#fff0d6 0%,#fff8ea 100%)', fg: '#f26a0a', acc: '#d95500', d1: '#ffd95a', d2: '#ffffff', d3: '#ffcf4a', body: '#fffaf0', card: '#d95500' },
    en: ['EARLY', 'BIRD'], eyebrow: ['새 학기를 가장 먼저, 홈앤힐과 함께!', '우리 아이 방 준비템 특가'], titles: [['홈앤힐', '얼리버드 신학기'], ['얼리버드 신학기', '먼저 챙기세요']],
    lead: '새 학기를 가장 먼저,', strong: '얼리버드 혜택, 한 번에 챙기세요', kicker: 'EARLY BIRD', scene: 'bright blue sky with soft clouds, rounded green hill and a big yellow sun, picture book style' },
  { id: 'spring', name: '봄·이사', keywords: ['봄', '벚꽃', '이사', '혼수', '신혼', '웨딩', '스프링', '입주'], weight: 2, decor: 'petals', font: 'serif',
    dark: { heroBg: 'linear-gradient(180deg,#f7a9bd 0%,#fbd0d6 60%,#fdeee9 100%)', fg: '#6d1f3a', acc: '#d9335f', d1: '#ffffff', d2: '#f27a99', d3: '#f594ad', body: '#8c2f4d', bodyAcc: '#ffd3de', card: '#d9456c' },
    light: { heroBg: 'linear-gradient(180deg,#fff5f5 0%,#fde1e4 100%)', fg: '#6d1f3a', acc: '#d9335f', d1: '#f9b6c4', d2: '#f27a99', d3: '#fad0d8', body: '#fff9f8', card: '#d9456c' },
    en: ['SPRING', 'SALE'], eyebrow: ['새로운 시작, 새로운 우리 집'], titles: [['홈앤힐', '봄맞이 세일'], ['이사 전에', '꼭 보고 가세요']],
    lead: '새 계절, 새 집.', strong: '봄맞이 집단장 혜택', kicker: 'SPRING SALE', scene: 'cherry blossom petals drifting in soft pink morning light' },
  { id: 'family', name: '가정의달', keywords: ['가정의달', '가정의 달', '어린이날', '어버이날', '5월', '카네이션', '발렌타인', '화이트데이'], weight: 3, decor: 'hearts', font: 'black',
    dark: { heroBg: 'linear-gradient(180deg,#ff7f9f 0%,#ffb3c3 100%)', fg: '#ffffff', acc: '#c9133f', d1: '#ffffff', d2: '#e8264f', d3: '#ff94ae', body: '#b3163c', bodyAcc: '#ffdce4', card: '#e32d56' },
    light: { heroBg: 'linear-gradient(180deg,#fff8e6 0%,#ffeec4 100%)', fg: '#3a2b1f', acc: '#e32d56', d1: '#ffc3cf', d2: '#ff7f9f', d3: '#ffe09a', body: '#fffaf0', card: '#e32d56' },
    en: ['THANK YOU', 'SALE'], eyebrow: ['홈앤힐로 마음을 전하세요'], titles: [['홈앤힐', '가정의달 감사제'], ['고마운 우리 가족', '더 편안하게']],
    lead: '고마운 마음을 담아,', strong: '가정의달 감사 혜택', kicker: 'FAMILY MONTH', scene: 'soft pink set with carnations and ribbon gift boxes' },
  { id: 'kids', name: '키즈 페스타', keywords: ['키즈', '아이', '아기', '베이비', '육아', '유아', '홈키페'], weight: 1, decor: 'confetti', font: 'black',
    dark: { heroBg: 'linear-gradient(180deg,#ffd84d 0%,#ffe98f 100%)', fg: '#2b2b2b', acc: '#e2412e', d1: '#2f6fe0', d2: '#ef5a49', d3: '#35a860', body: '#2456b8', bodyAcc: '#ffe27a', card: '#2f6fe0' },
    light: { heroBg: 'linear-gradient(180deg,#fffdf2 0%,#fff3bf 100%)', fg: '#2b2b2b', acc: '#2f6fe0', d1: '#2f6fe0', d2: '#ef5a49', d3: '#35a860', body: '#fffdf4', card: '#2f6fe0' },
    en: ['KIDS', 'FESTA'], eyebrow: ['우리 아이 침대 걱정 끝!'], titles: [['홈앤힐', '키즈 페스타'], ['우리 아이 방', '몽땅 세일']],
    lead: '아이는 신나고 엄마는 편한,', strong: '키즈 페스타 혜택', kicker: 'KIDS FESTA', scene: 'cheerful pastel yellow set with paper confetti, crowns and toy blocks' },
  { id: 'summer', name: '여름', keywords: ['여름', '휴가', '바캉스', '썸머', '시원', '장마', '쿨'], weight: 2, decor: 'waves', font: 'black',
    dark: { heroBg: 'linear-gradient(180deg,#1597d8 0%,#6fd0ee 60%,#d3f4fb 100%)', fg: '#ffffff', acc: '#fff27a', d1: '#fff27a', d2: '#ffffff', d3: '#49bfe6', body: '#0b5f97', card: '#1484c4' },
    light: { heroBg: 'linear-gradient(180deg,#f1fcff 0%,#c9eff9 100%)', fg: '#0b4f7d', acc: '#0f86c9', d1: '#ffe25c', d2: '#7fd3ee', d3: '#a9e3f4', body: '#f4fcff', card: '#1484c4' },
    en: ['SUMMER', 'SALE'], eyebrow: ['더위는 식히고 혜택은 뜨겁게'], titles: [['홈앤힐', '썸머 세일'], ['집에서 보내는', '시원한 여름']],
    lead: '집콕이 제일 시원한,', strong: '여름 집꾸미기 혜택', kicker: 'SUMMER SALE', scene: 'bright aqua pool light with soft waves and sunshine' },
  { id: 'autumn', name: '가을 스페셜', keywords: ['가을', '단풍', '어텀', 'autumn', '10월'], weight: 3, decor: 'orbs', font: 'serif',
    dark: { heroBg: 'linear-gradient(180deg,#faf5e0 0%,#fbeec9 55%,#fbb765 100%)', fg: '#3d1015', acc: '#a51d12', d1: '#f9a72b', d2: '#fbe2a0', d3: '#3d1015', body: '#7e1a10', bodyAcc: '#ffd08a', card: '#a51d12' },
    light: { heroBg: 'linear-gradient(180deg,#fffdf4 0%,#fdf1d2 100%)', fg: '#3d1015', acc: '#a51d12', d1: '#fbbd57', d2: '#fdecc0', d3: '#7a4a3a', body: '#fffcf5', card: '#a51d12' },
    en: ['AUTUMN', 'SPECIAL'], eyebrow: ['홈앤힐에서 만나는 특별한 *가을특가!*', '지금이 우리 아이 가구 바꾸기에 딱!'], titles: [['홈앤힐', '가을 스페셜'], ['가을 특가', '지금이 딱!']],
    lead: '홈앤힐에서 만나는', strong: '특별한 가을 특가', kicker: 'AUTUMN SPECIAL', scene: 'two soft amber gradient spheres on cream to orange backdrop, fine sparkle lines, blurred maple leaves' },
  { id: 'chuseok', name: '추석', keywords: ['추석', '한가위', '보름달'], weight: 3, decor: 'moon', font: 'serif',
    dark: { heroBg: 'linear-gradient(180deg,#1f1b3a 0%,#54385c 55%,#c0714b 100%)', fg: '#fff3da', acc: '#ffce73', d1: '#ffd47e', d2: '#ffeec9', d3: '#2a2140', body: '#1f1b3a', card: '#a85a35' },
    light: { heroBg: 'linear-gradient(180deg,#fff6e4 0%,#fbdcae 100%)', fg: '#4a2b1a', acc: '#b9571f', d1: '#f7b64f', d2: '#e88b3d', d3: '#f5cf98', body: '#fffaf1', card: '#b9571f' },
    en: ['THANKS', 'SALE'], eyebrow: ['풍성한 한가위, 넉넉한 혜택'], titles: [['홈앤힐', '한가위 대잔치'], ['보름달만큼', '꽉 찬 혜택']],
    lead: '온 가족이 모이기 전에,', strong: '한가위 집단장 혜택', kicker: 'CHUSEOK', scene: 'harvest full moon over reeds in warm dusk light' },
  { id: 'blackfriday', name: '블랙프라이데이·타임딜', keywords: ['블랙', '블프', '타임딜', '타임', '특가', '시크릿', '핫딜', '마감', '파격'], weight: 2, decor: 'beams', font: 'black',
    dark: { heroBg: 'radial-gradient(120% 70% at 50% 60%,#7d0b0b 0%,#200404 55%,#080303 100%)', fg: '#ffffff', acc: '#ff4a2e', d1: '#ff4a2e', d2: '#ffd9c9', d3: '#4a0a0a', body: '#0a0404', card: '#e23a22' },
    light: { heroBg: 'linear-gradient(180deg,#f7f5f3 0%,#e7e2dd 100%)', fg: '#140909', acc: '#d92f18', d1: '#d92f18', d2: '#b3aaa2', d3: '#d5cdc5', body: '#f8f6f4', card: '#d92f18' },
    en: ['BLACK', 'DEAL'], eyebrow: ['지금 지나면 없는 가격'], titles: [['홈앤힐', '타임딜'], ['딱 지금만', '열리는 특가']],
    lead: '망설이면 끝나는,', strong: '홈앤힐 한정 특가', kicker: 'TIME DEAL', scene: 'dramatic red spotlight on black stage' },
  { id: 'launch', name: '신상 런칭', keywords: ['신상', '런칭', '론칭', '출시', '단독', '오픈', 'new'], weight: 2, decor: 'fireworks', font: 'black',
    dark: { heroBg: 'linear-gradient(180deg,#070829 0%,#15185a 100%)', fg: '#ffffff', acc: '#19e3a0', d1: '#19e3a0', d2: '#e9dfae', d3: '#2a2f86', body: '#12144e', card: '#2f6fe0' },
    light: { heroBg: 'linear-gradient(180deg,#eefcf8 0%,#cdeef2 100%)', fg: '#12144e', acc: '#0b9c86', d1: '#19c99a', d2: '#2f8fe0', d3: '#a5e2dc', body: '#f5fdfb', card: '#2f6fe0' },
    en: ['NEW', 'ARRIVAL'], eyebrow: ['홈앤힐에서만 먼저 만나는'], titles: [['홈앤힐', '신상위크'], ['단독 런칭', '신상품 혜택']],
    lead: '가장 먼저 만나는,', strong: '단독 런칭 신상품 혜택', kicker: 'NEW ARRIVAL', scene: 'navy night sky with fine gold fireworks and mint glow' },
  { id: 'house', name: '브랜드 페스타', keywords: ['브랜드', '페스타', '브랜드데이', '감사제', '창립', '기념'], weight: 1, decor: 'house', font: 'black',
    dark: { heroBg: '#1b1a1a', fg: '#151515', acc: '#1f7fe0', d1: '#2a8ae6', d2: '#ffef9c', d3: '#f4f4f4', body: '#1b1a1a', card: '#1f7fe0' },
    light: { heroBg: '#d8ebff', fg: '#151515', acc: '#1f7fe0', d1: '#2a8ae6', d2: '#ffffff', d3: '#ffffff', body: '#f4f4f4', card: '#1f7fe0' },
    en: ['BRAND', 'FESTA'], eyebrow: ['홈앤힐 가구 브랜드 페스타!'], titles: [['홈앤힐', '브랜드 페스타'], ['우리 집을 바꾸는', '브랜드 페스타']],
    lead: '홈앤힐이 통째로 준비한,', strong: '브랜드 페스타 최대 혜택', kicker: 'FESTA BENEFITS', scene: 'minimal white house interior with blue roof line and confetti' },
  { id: 'cozy', name: '기본·감성', keywords: ['감성', '상시', '따뜻', '아늑', '내추럴', '차분'], weight: 0.5, decor: 'arch', font: 'serif',
    dark: { heroBg: 'linear-gradient(180deg,#5b4a39 0%,#9b8468 100%)', fg: '#fffaf0', acc: '#ffe2a6', d1: '#e9d6b6', d2: '#fff4dd', d3: '#7a654d', body: '#43362a', card: '#8a6a45' },
    light: { heroBg: 'linear-gradient(180deg,#fbf7f0 0%,#eee3d2 100%)', fg: '#43362a', acc: '#a0672b', d1: '#e2d1b7', d2: '#c9b08a', d3: '#e6d8c1', body: '#fcfaf6', card: '#8a6a45' },
    en: ['HOME', 'SALE'], eyebrow: ['머무는 시간이 좋아지는 집'], titles: [['홈앤힐', '홈스타일 세일'], ['오래 머물고 싶은', '우리 집']],
    lead: '매일 쓰는 가구라서,', strong: '더 좋은 가격으로 준비했어요', kicker: 'BENEFIT', scene: 'warm cream interior with an arch niche and soft window light' }
];
export const themeById = id => THEMES.find(t => t.id === id) || THEMES[THEMES.length - 1];

// 항상 같은 모양이 나오도록 고정 난수 사용
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const f = n => n.toFixed(1);
const cloud = (x, y, s, c, o = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}" opacity="${o}"><rect x="0" y="22" width="190" height="24" rx="12"/><rect x="36" y="0" width="120" height="26" rx="13"/><rect x="-44" y="44" width="170" height="22" rx="11"/><circle cx="66" cy="8" r="20"/><circle cx="110" cy="2" r="26"/></g>`;
const burst = (x, y, r, c, n = 18) => { let o = ''; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = i % 2 ? .62 : 1; o += `<path d="M${f(x + Math.cos(a) * r * .38)} ${f(y + Math.sin(a) * r * .38)}L${f(x + Math.cos(a) * r * k)} ${f(y + Math.sin(a) * r * k)}"/>`; } return `<g stroke="${c}" stroke-width="3.4" stroke-linecap="round">${o}</g>`; };
const spark = (x, y, r, c, o = 1) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="${c}" opacity="${o}"/>`;
const heart = (x, y, s, c, r = 0, o = 1) => `<path transform="translate(${x} ${y}) rotate(${r}) scale(${s})" d="M0 30C-46 0-34-34-12-32C-4-31 0-24 0-19C0-24 4-31 12-32C34-34 46 0 0 30Z" fill="${c}" opacity="${o}"/>`;

const roofs = (H, c, line) => {
  const tile = (x, y, w) => { const e = `M${x - w} ${y - 26}Q${x - w * .62} ${y + 14} ${x} ${y + 14}Q${x + w * .62} ${y + 14} ${x + w} ${y - 26}`; let r = ''; for (let i = -4; i <= 4; i++) r += `M${x + i * w * .13} ${y - 74}L${x + i * w * .19} ${y + 8}`; const win = [-.42, 0, .42].map(k => `<rect x="${x + k * w - 24}" y="${y + 34}" width="48" height="60" fill="${line}" opacity=".75"/><path d="M${x + k * w} ${y + 34}v60M${x + k * w - 24} ${y + 64}h48" stroke="${c}" stroke-width="4"/>`).join(''); return `<rect x="${x - w * .7}" y="${y}" width="${w * 1.4}" height="240" fill="${c}"/>${win}<path d="${e}Q${x + w * .7} ${y - 34} ${x + w * .56} ${y - 80}H${x - w * .56}Q${x - w * .7} ${y - 34} ${x - w} ${y - 26}Z" fill="${c}"/><path d="${r}" stroke="${line}" stroke-width="2" opacity=".35"/><path d="${e}M${x - w * .58} ${y - 80}H${x + w * .58}" fill="none" stroke="${line}" stroke-width="5" stroke-linecap="round"/>`; };
  return tile(40, H - 96, 200) + tile(712, H - 96, 200) + tile(376, H - 66, 190);
};

// 히어로 배경 장식. H=히어로 높이, cy=제품 중심 y
export function decor(kind, c, H, cy, hasProduct) {
  const W = 750, r = rng(77); let o = '';
  // 글자가 있는 가운데 영역에는 반짝임을 두지 않는다
  const inText = (x, y) => x > 60 && x < 690 && y < (hasProduct ? cy - 170 : H - 130), sp = (x, y, ...a) => inText(x, y) ? '' : spark(x, y, ...a);
  if (kind === 'moon') {
    o += `<defs><radialGradient id="mo"><stop offset="0" stop-color="${c.d2}"/><stop offset=".78" stop-color="${c.d1}"/><stop offset="1" stop-color="${c.d1}"/></radialGradient><radialGradient id="mg"><stop offset=".55" stop-color="${c.d1}" stop-opacity=".5"/><stop offset="1" stop-color="${c.d1}" stop-opacity="0"/></radialGradient></defs>`;
    o += `<g opacity="${hasProduct ? 1 : .2}"><circle cx="375" cy="${cy - 42}" r="400" fill="url(#mg)"/><circle cx="375" cy="${cy - 42}" r="262" fill="url(#mo)"/></g>`;
    o += roofs(H, c.d3, c.d1);
    o += cloud(20, cy - 230, 1, c.d2, .85) + cloud(560, cy - 130, .95, c.d2, .85) + cloud(-60, cy + 190, 1.15, c.d2, .5) + cloud(600, cy + 210, 1.1, c.d2, .5);
    for (let i = 0; i < 60; i++) o += sp(Math.round(r() * W), Math.round(r() * (H - 300) + 30), 4 + r() * 8, c.d1, .35 + r() * .5);
  } else if (kind === 'orbs') {
    o += `<defs><radialGradient id="ob" cx=".28" cy=".62"><stop offset="0" stop-color="${c.d1}"/><stop offset="1" stop-color="${c.d2}"/></radialGradient></defs><g opacity="${hasProduct ? 1 : .6}"><circle cx="246" cy="${cy - 90}" r="196" fill="url(#ob)"/><circle cx="470" cy="${cy + 60}" r="226" fill="url(#ob)" stroke="#fff" stroke-opacity=".5" stroke-width="2"/></g>`;
    const ray = (x, y, s) => `<path d="M${x} ${y - s}V${y + s}M${x - s} ${y}H${x + s}M${x - s * .55} ${y - s * .55}L${x + s * .55} ${y + s * .55}M${x + s * .55} ${y - s * .55}L${x - s * .55} ${y + s * .55}" stroke="${c.d3}" stroke-width="1.4" opacity=".6"/>`;
    o += ray(78, 74, 30) + ray(676, cy - 210, 24) + ray(70, cy + 190, 32) + ray(692, cy + 250, 20);
  } else if (kind === 'ribbon') {
    o += `<defs><linearGradient id="rb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.d2}" stop-opacity=".9"/><stop offset=".5" stop-color="${c.d3}"/><stop offset="1" stop-color="${c.d2}" stop-opacity=".5"/></linearGradient></defs><ellipse cx="375" cy="${cy + 200}" rx="470" ry="110" fill="#fff" opacity=".6"/>`;
    o += `<g fill="url(#rb)" opacity=".85"><path d="M-20 150Q120 210 70 20L10 -10H-20Z"/><path d="M770 60Q640 190 690 330T770 520V420Q720 330 730 260T770 160Z"/><path d="M-20 ${cy - 120}Q110 ${cy - 20} 60 ${cy + 120}T210 ${cy + 330}H120Q-10 ${cy + 210} 10 ${cy + 90}T-20 ${cy - 20}Z"/><path d="M770 ${cy + 60}Q640 ${cy + 150} 560 ${H + 10}H680Q710 ${cy + 260} 770 ${cy + 200}Z"/></g>`;
    for (let i = 0; i < 46; i++) { const x = r() * W, y = r() * H; if (!inText(x, y)) o += `<path d="M0 0l14 3-3 12-13-4z" transform="translate(${f(x)} ${f(y)}) rotate(${f(r() * 180)})" fill="${c.d1}" opacity="${f(.4 + r() * .5)}"/>`; }
  } else if (kind === 'meadow') {
    o += `<circle cx="375" cy="${cy + 60}" r="330" fill="${c.d1}" opacity=".55"/><circle cx="375" cy="${cy + 90}" r="250" fill="${c.d1}"/>`;
    const puff = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="#fff"><circle cx="40" cy="40" r="36"/><circle cx="90" cy="24" r="46"/><circle cx="142" cy="42" r="34"/><rect x="10" y="38" width="160" height="38" rx="19"/></g>`;
    o += puff(-50, 190, 1) + puff(620, 60, 1.15) + puff(-30, cy - 170, .8) + puff(640, cy - 110, .7);
    o += `<path d="M-20 ${cy + 170}Q180 ${cy + 60} 400 ${cy + 130}T770 ${cy + 120}V${H}H-20Z" fill="${c.d3}"/><path d="M-20 ${cy + 260}Q260 ${cy + 150} 770 ${cy + 260}V${H}H-20Z" fill="#fff" opacity=".18"/>`;
  } else if (kind === 'grid') {
    if (hasProduct) o += `<defs><radialGradient id="gg"><stop offset="0" stop-color="${c.d1}" stop-opacity=".6"/><stop offset="1" stop-color="${c.d1}" stop-opacity="0"/></radialGradient></defs><ellipse cx="375" cy="${cy + 40}" rx="430" ry="300" fill="url(#gg)"/>`;
    for (let x = 65; x < W; x += 70) o += `<path d="M${x} 0V${H}" stroke="${c.d3}" stroke-width="1"/>`;
    for (let y = 20; y < H; y += 70) o += `<path d="M0 ${y}H${W}" stroke="${c.d3}" stroke-width="1"/>`;
    for (const [x, y] of [[82, .33], [604, .16], [655, .56], [120, .72], [690, .3]]) { const Y = H * y; o += `<g stroke="${c.d2}" stroke-width="2.4" opacity=".8"><path d="M${x} ${Y - 13}V${Y - 4}M${x} ${Y + 4}V${Y + 13}M${x - 13} ${Y}H${x - 4}M${x + 4} ${Y}H${x + 13}"/></g>`; }
  } else if (kind === 'snow') {
    o += `<ellipse cx="375" cy="${H + 30}" rx="620" ry="${H - cy - 40}" fill="${c.d1}" opacity=".42"/>`;
    const gift = (x, y, s, w) => `<g transform="translate(${x} ${y}) scale(${s})" opacity=".55"><rect width="${w}" height="120" fill="${c.d3}"/><rect x="${w / 2 - 11}" width="22" height="120" fill="${c.d2}" opacity=".5"/><rect x="-8" y="-24" width="${w + 16}" height="34" fill="${c.d3}"/><rect x="${w / 2 - 11}" y="-24" width="22" height="34" fill="${c.d2}" opacity=".6"/><path d="M${w / 2} -24q-50 -44 -56 -8q0 14 56 8q50 -44 56 -8q0 14 -56 8" fill="none" stroke="${c.d2}" stroke-width="7"/></g>`;
    o += gift(-40, cy - 60, 1.3, 150) + gift(600, cy - 90, 1.35, 160) + gift(560, cy + 240, 1.1, 170) + gift(-20, cy + 230, 1, 150);
    if (hasProduct) o += `<defs><radialGradient id="gl" cx=".38" cy=".3"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".6" stop-color="#fff" stop-opacity=".07"/><stop offset="1" stop-color="#fff" stop-opacity=".38"/></radialGradient><clipPath id="gc"><circle cx="375" cy="${cy - 30}" r="288"/></clipPath></defs>
      <path d="M150 ${cy + 180}h450l36 100q-120 54-261 54t-261-54z" fill="${c.d3}"/><ellipse cx="375" cy="${cy + 184}" rx="226" ry="42" fill="${c.d3}"/><circle cx="375" cy="${cy - 30}" r="288" fill="${c.d3}" opacity=".5"/><g clip-path="url(#gc)"><ellipse cx="375" cy="${cy + 228}" rx="340" ry="150" fill="#f3f6ff"/><ellipse cx="230" cy="${cy + 110}" rx="180" ry="60" fill="#dfe6ff"/></g><circle cx="375" cy="${cy - 30}" r="288" fill="url(#gl)" stroke="#fff" stroke-opacity=".5" stroke-width="3"/>`;
    for (let i = 0; i < 170; i++) { const x = r() * W, y = r() * H, q = f(1 + r() * 3.4), a = f(.25 + r() * .7); if (!inText(x, y)) o += `<circle cx="${f(x)}" cy="${f(y)}" r="${q}" fill="#fff" opacity="${a}"/>`; }
  } else if (kind === 'stars') {
    o += `<ellipse cx="375" cy="${cy + 205}" rx="430" ry="120" fill="#fff" opacity=".55"/><path d="M-55 ${cy + 205}q430 190 860 0V${H}H-55z" fill="#fff" opacity=".3"/>`;
    o += `<path d="M-10 ${cy - 210}q140 90 90 220t60 210" fill="none" stroke="${c.d3}" stroke-width="16" opacity=".5"/><path d="M760 ${cy - 250}q-130 120 -70 240t-50 220" fill="none" stroke="${c.d3}" stroke-width="16" opacity=".5"/>`;
    for (let i = 0; i < 60; i++) o += sp(Math.round(r() * W), Math.round(r() * (cy - 40)), 6 + r() * 14, c.d1, .5 + r() * .5);
  } else if (kind === 'petals') {
    o += `<circle cx="375" cy="${cy - 20}" r="300" fill="#fff" opacity=".5"/><ellipse cx="375" cy="${cy + 210}" rx="460" ry="90" fill="#fff" opacity=".55"/>`;
    o += `<path d="M-20 40Q90 34 190 76M60 40q-6 60 -30 110" stroke="${c.d3}" stroke-width="7" fill="none"/>`;
    const fl = (x, y, s) => { let p = ''; for (let k = 0; k < 5; k++) p += `<ellipse cx="0" cy="-15" rx="11" ry="16" transform="rotate(${k * 72})" fill="${c.d1}"/>`; return `<g transform="translate(${x} ${y}) scale(${s})">${p}<circle r="6" fill="${c.d2}"/></g>`; };
    for (const [x, y, s] of [[62, 44, 1.5], [128, 48, 1.2], [188, 74, 1.1], [40, 118, 1.2], [24, 158, .9], [100, 82, .8], [690, cy + 190, 1.6], [636, cy + 226, 1.1]]) o += fl(x, y, s);
    for (let i = 0; i < 60; i++) { const x = r() * W, y = r() * H; if (!inText(x, y)) o += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(5 + r() * 7)}" ry="${f(8 + r() * 9)}" fill="${r() > .5 ? c.d1 : c.d2}" opacity=".6"/>`; }
  } else if (kind === 'hearts') {
    o += `<circle cx="375" cy="${cy - 20}" r="292" fill="#fff" opacity=".34"/><ellipse cx="375" cy="${cy + 215}" rx="420" ry="80" fill="#fff" opacity=".5"/>`;
    for (const [x, y, s, a] of [[52, .08, 1.4, -18], [712, .1, 1.6, 16], [48, .47, 1.2, -10], [706, .52, 1.4, 20], [120, .9, 1.7, -14], [650, .9, 1.3, 12]]) o += heart(x, H * y, s, c.d2, a, .9);
    for (let i = 0; i < 44; i++) { const x = r() * W, y = r() * H; if (!inText(x, y)) o += heart(f(x), f(y), f(.2 + r() * .4), c.d1, f(r() * 60 - 30), .75); }
  } else if (kind === 'confetti') {
    o += `<ellipse cx="375" cy="${cy + 200}" rx="440" ry="110" fill="#fff" opacity=".7"/>`;
    const cs = [c.d1, c.d2, c.d3, '#ffffff', '#f9a11b'];
    for (let i = 0; i < 60; i++) { const x = r() * W, y = r() * H, k = cs[i % 5], a = r() * 180; if (x > 120 && x < 630 && y > 24 && y < H - 60) continue; o += i % 3 ? `<rect x="${f(x)}" y="${f(y)}" width="${f(9 + r() * 12)}" height="${f(6 + r() * 7)}" rx="2" transform="rotate(${f(a)} ${f(x)} ${f(y)})" fill="${k}"/>` : `<path d="M${f(x)} ${f(y)}q12 -18 24 0t24 0" stroke="${k}" stroke-width="5" fill="none" stroke-linecap="round" transform="rotate(${f(a)} ${f(x)} ${f(y)})"/>`; }
  } else if (kind === 'waves') {
    o += `<circle cx="716" cy="40" r="66" fill="${c.d1}"/>${burst(716, 40, 118, c.d1, 16)}`;
    for (let i = 0; i < 3; i++) { const y = cy + 90 + i * 80; o += `<path d="M-40 ${y}q65 -44 130 0t130 0t130 0t130 0t130 0t130 0t130 0V${H}H-40z" fill="${i === 2 ? '#fff' : c.d3}" opacity="${[.35, .55, .8][i]}"/>`; }
    o += cloud(-30, 60, .7, '#fff', .8) + cloud(600, cy - 190, .6, '#fff', .6);
  } else if (kind === 'beams') {
    for (let i = 0; i < 9; i++) { const a = -62 + i * 15.5; o += `<path d="M375 ${cy}L${f(375 + Math.sin((a - 3) * Math.PI / 180) * 1300)} ${f(cy - Math.cos((a - 3) * Math.PI / 180) * 1300)}L${f(375 + Math.sin((a + 3) * Math.PI / 180) * 1300)} ${f(cy - Math.cos((a + 3) * Math.PI / 180) * 1300)}Z" fill="${c.d1}" opacity=".13"/>`; }
    o += `<ellipse cx="375" cy="${cy + 170}" rx="350" ry="70" fill="${c.d3}"/><ellipse cx="375" cy="${cy + 158}" rx="350" ry="70" fill="none" stroke="${c.d1}" stroke-width="4"/>`;
    for (let i = 0; i < 26; i++) { const x = r() * W, y = r() * H; o += `<rect x="${f(x)}" y="${f(y)}" width="14" height="7" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})" fill="${c.d1}" opacity="${f(.3 + r() * .5)}"/>`; }
  } else if (kind === 'fireworks') {
    o += `<g opacity=".6">${burst(712, 96, 84, c.d2, 24) + burst(26, 250, 62, c.d2, 20) + burst(60, 96, 46, c.d2, 20)}</g>` + burst(690, cy + 30, 50, c.d1, 16) + burst(60, cy + 120, 44, c.d1, 16);
    o += `<defs><radialGradient id="fg"><stop offset="0" stop-color="${c.d1}" stop-opacity=".55"/><stop offset="1" stop-color="${c.d1}" stop-opacity="0"/></radialGradient></defs><ellipse cx="375" cy="${cy + 60}" rx="430" ry="260" fill="url(#fg)"/>`;
    for (let i = 0; i < 40; i++) o += sp(Math.round(r() * W), Math.round(r() * H), 4 + r() * 6, c.d2, .6);
  } else if (kind === 'house') {
    o += burst(150, 62, 74, c.d2, 24) + burst(52, 190, 34, '#d9b66a', 16) + burst(664, 176, 58, c.d2, 20);
    o += `<rect x="598" y="210" width="34" height="90" fill="${c.d1}"/><path d="M-20 318L375 200L770 318V${H}H-20Z" fill="${c.d3}"/><path d="M-20 334L375 214L770 334" fill="none" stroke="${c.d1}" stroke-width="36"/><path d="M344 352v-44a31 31 0 0 1 62 0v44z" fill="#2c2b2b"/>`;
    const cs = ['#8fd3f5', '#ffc9d6', '#ffd98a', '#a9e0d2'];
    for (let i = 0; i < 60; i++) { const x = r() * W, y = 400 + r() * (H - 440); if (!inText(x, y)) o += `<rect x="${f(x)}" y="${f(y)}" width="12" height="8" rx="2" transform="rotate(${f(r() * 180)} ${f(x)} ${f(y)})" fill="${cs[i % 4]}" opacity=".85"/>`; }
  } else {
    o += `<path d="M95 ${cy + 230}V${cy - 60}a280 280 0 0 1 560 0V${cy + 230}z" fill="${c.d1}" opacity=".55"/><path d="M0 ${cy + 180}H${W}V${H}H0z" fill="${c.d3}" opacity=".6"/>`;
  }
  return `<svg class="decor" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">${o}</svg>`;
}
