import sharp from 'sharp';
import { createCanvas, loadImage, GlobalFonts } from '@napi-rs/canvas';
import fs from 'fs';

// horizontal logo: round mark | wordmark (as printed on the notebook)
const mark = await loadImage(fs.readFileSync('work/mnemonic.png')), word = await loadImage(fs.readFileSync('work/word.png'));
const hl = createCanvas(1500, 360), h = hl.getContext('2d');
h.drawImage(mark, 10, 10, 340, 340);
h.fillStyle = '#2e8fd6'; h.fillRect(395, 30, 10, 300);
h.drawImage(word, 450, 40, 280 * word.width / word.height, 280);
await sharp(hl.toBuffer('image/png')).trim().png().toFile('work/hlogo.png');
const logo = await loadImage(fs.readFileSync('work/hlogo.png'));

// notebook: straighten the cover from the photo, then add the coil
const src = await sharp('work/nb_src.jpg').rotate().ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: W0, height: H0 } = src.info; console.log('nb', W0, H0);
const k = W0 / 1500;
const quad = [[205, 161], [1325, 190], [1352, 1821], [186, 1852]].map(([x, y]) => [x * k, y * k]);
const W = 1000, H = 1450, out = Buffer.alloc(W * H * 4);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const u = (x + .5) / W, v = (y + .5) / H;
  const sx = (quad[0][0] * (1 - u) + quad[1][0] * u) * (1 - v) + (quad[3][0] * (1 - u) + quad[2][0] * u) * v;
  const sy = (quad[0][1] * (1 - u) + quad[1][1] * u) * (1 - v) + (quad[3][1] * (1 - u) + quad[2][1] * u) * v;
  const i = ((sy | 0) * W0 + (sx | 0)) * 4, o = (y * W + x) * 4;
  out[o] = src.data[i]; out[o + 1] = src.data[i + 1]; out[o + 2] = src.data[i + 2]; out[o + 3] = 255;
}
const cover = await loadImage(await sharp(out, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer());
const n = createCanvas(1110, 1490), g = n.getContext('2d');
g.fillStyle = '#e9e6dc'; g.fillRect(100, 34, 1000, 1450);
g.drawImage(cover, 90, 10);
g.lineCap = 'round';
for (let y = 60; y < 1440; y += 56) {
  g.fillStyle = '#10123a'; g.beginPath(); g.arc(128, y + 8, 15, 0, 7); g.fill();
  g.strokeStyle = '#aab0b6'; g.lineWidth = 18; g.beginPath(); g.moveTo(128, y + 8); g.bezierCurveTo(60, y - 26, 20, y + 6, 70, y + 30); g.stroke();
  g.strokeStyle = '#fbfcfd'; g.lineWidth = 9; g.beginPath(); g.moveTo(128, y + 6); g.bezierCurveTo(62, y - 28, 24, y + 2, 68, y + 26); g.stroke();
}
fs.writeFileSync('work/gift_notebook.png', n.toBuffer('image/png'));

// generic click pen carrying the horizontal logo
const pc = createCanvas(1800, 220), p = pc.getContext('2d');
const cyl = stops => { const s = p.createLinearGradient(0, 60, 0, 170); stops.forEach(([o, c]) => s.addColorStop(o, c)); return s; };
const white = cyl([[0, '#c9d0d6'], [.28, '#ffffff'], [.7, '#eef1f3'], [1, '#9aa3ab']]);
const blue = cyl([[0, '#123a6b'], [.3, '#3d86d0'], [1, '#0d2a4f']]);
const metal = cyl([[0, '#8d949b'], [.3, '#f4f6f8'], [1, '#666d73']]);
const rr = (x, y, w, hh, r, f) => { p.fillStyle = f; p.beginPath(); p.roundRect(x, y, w, hh, r); p.fill(); };
p.fillStyle = metal; p.beginPath(); p.moveTo(30, 115); p.lineTo(150, 82); p.lineTo(150, 148); p.fill();
rr(10, 109, 40, 12, 6, '#1d2733');
rr(148, 68, 90, 94, 8, metal);
rr(232, 62, 340, 106, 16, blue);
for (let x = 262; x < 545; x += 24) rr(x, 66, 7, 98, 3, 'rgba(255,255,255,.16)');
rr(566, 62, 1050, 106, 10, white);
rr(1610, 62, 100, 106, 14, blue);
rr(1705, 82, 80, 66, 16, metal);
rr(1240, 30, 420, 28, 14, blue); rr(1620, 36, 50, 44, 10, blue); rr(1240, 30, 40, 42, 14, blue);
const lh = 74, lw = lh * logo.width / logo.height;
p.drawImage(logo, 640 + (520 - lw) / 2, 78, lw, lh);
fs.writeFileSync('work/gift_pen.png', pc.toBuffer('image/png'));

await sharp({ create: { width: 1500, height: 900, channels: 3, background: '#1f5f47' } }).composite([
  { input: await sharp('work/gift_notebook.png').resize({ height: 640 }).toBuffer(), left: 30, top: 20 },
  { input: await sharp('work/gift_pen.png').resize({ width: 960 }).toBuffer(), left: 520, top: 80 },
  { input: await sharp('work/hlogo.png').resize({ width: 600 }).flatten({ background: '#fff' }).toBuffer(), left: 560, top: 300 },
  { input: await sharp('work/m_image4.svg', { density: 200 }).resize({ width: 500 }).png().toBuffer(), left: 520, top: 500 },
  { input: await sharp('work/m_image5.svg', { density: 200 }).resize({ width: 500 }).png().toBuffer(), left: 520, top: 690 },
]).png().toFile('work/new_prev.png');
