// 브라우저 안에서 시안을 이미지로 바꾼다: 구간 HTML → SVG(foreignObject) → canvas
import { renderStory, renderBanner } from './render.js';

const cache = new Map();
const toData = blob => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); });
const inline = url => { if (url.startsWith('data:')) return url; if (!cache.has(url)) cache.set(url, fetch(url).then(r => { if (!r.ok) throw new Error('이미지를 불러오지 못했습니다: ' + url); return r.blob(); }).then(toData).catch(e => { cache.delete(url); throw e; })); return cache.get(url); };
let css; const styles = () => css ||= (async () => { let t = await (await fetch('story.css')).text(); for (const m of new Set([...t.matchAll(/url\((assets\/[^)]+)\)/g)].map(x => x[1]))) t = t.replaceAll(`url(${m})`, `url(${await inline(m)})`); return t; })().catch(e => { css = null; throw e; });
const load = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('이미지로 바꾸지 못했습니다. 크롬이나 엣지에서 다시 시도하세요.')); i.src = src; });
const canvas = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
export const toBlob = (c, type = 'image/jpeg', q = .92) => new Promise((ok, no) => c.toBlob(b => b ? ok(b) : no(new Error('이미지를 저장하지 못했습니다.')), type, q));

async function raster(node, cls, w, h, scale) {
  const box = document.createElement('div'); box.className = cls; box.append(node.cloneNode(true));
  for (const i of box.querySelectorAll('img')) i.setAttribute('src', await inline(i.getAttribute('src')));
  const st = document.createElement('style'); st.textContent = await styles() + 'body,html{margin:0}';
  const wrap = document.createElement('div'); wrap.append(st, box);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * scale}" height="${h * scale}" viewBox="0 0 ${w} ${h}"><foreignObject width="${w}" height="${h}">${new XMLSerializer().serializeToString(wrap)}</foreignObject></svg>`;
  const img = await load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)); await img.decode().catch(() => {});
  const c = canvas(w * scale, h * scale), x = c.getContext('2d');
  // 첫 그리기에서 안쪽 이미지·글꼴이 빠지는 브라우저가 있어 한 번 더 그린다
  x.drawImage(img, 0, 0); await new Promise(r => setTimeout(r, 120)); x.clearRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0);
  return c;
}
async function mount(html) { const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:-9999px;top:0'; d.innerHTML = html; document.body.append(d); await document.fonts.load('700 20px Pret', '가'); await document.fonts.load('900 20px "Noto Serif KR"', '가'); await document.fonts.ready; await Promise.all([...d.querySelectorAll('img')].map(i => i.decode().catch(() => {}))); return d; }

export async function shootStory(plan, step = () => {}) {
  const d = await mount(renderStory(plan));
  try {
    const secs = [...d.querySelectorAll('.sec')], hs = secs.map(s => s.offsetHeight), full = canvas(750, hs.reduce((a, b) => a + b, 0)), x = full.getContext('2d'), parts = []; let y = 0;
    x.imageSmoothingQuality = 'high';
    for (let i = 0; i < secs.length; i++) { step(i + 1, secs.length); const c = await raster(secs[i], 'story', 750, hs[i], hs[i] > 8000 ? 1 : 2); parts.push(await toBlob(c)); x.drawImage(c, 0, y, 750, hs[i]); y += hs[i]; }
    return { full, parts };
  } finally { d.remove(); }
}
export async function shootBanner(plan) { const d = await mount(renderBanner(plan)); try { return await raster(d.firstElementChild, '', 1200, 1200, 1); } finally { d.remove(); } }

// 압축하지 않는 ZIP (이미지는 이미 압축되어 있다)
const CRC = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
export async function zip(files) {
  const out = [], dir = []; let at = 0, size = 0;
  for (const [name, blob] of files) {
    const b = new Uint8Array(await new Blob([blob]).arrayBuffer()), n = new TextEncoder().encode(name); let c = ~0; for (const v of b) c = CRC[(c ^ v) & 255] ^ (c >>> 8); c = ~c >>> 0;
    const head = (sig, central) => { const h = new DataView(new ArrayBuffer(central ? 46 : 30)); let p = 0; const u2 = v => { h.setUint16(p, v, true); p += 2; }, u4 = v => { h.setUint32(p, v, true); p += 4; }; u4(sig); if (central) u2(20); u2(20); u2(0x800); u2(0); u2(0); u2(0x5c21); u4(c); u4(b.length); u4(b.length); u2(n.length); u2(0); if (central) { u2(0); u2(0); u2(0); u4(0); u4(at); } return h.buffer; };
    dir.push(head(0x02014b50, true), n); size += 46 + n.length; out.push(head(0x04034b50), n, b); at += 30 + n.length + b.length;
  }
  const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
  return new Blob([...out, ...dir, e.buffer], { type: 'application/zip' });
}
