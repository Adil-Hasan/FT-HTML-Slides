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

// the real FT pen, cut out of its photo
await import('./pen.mjs');

await sharp({ create: { width: 1500, height: 900, channels: 3, background: '#1f5f47' } }).composite([
  { input: await sharp('work/gift_notebook.png').resize({ height: 640 }).toBuffer(), left: 30, top: 20 },
  { input: await sharp('work/gift_pen.png').resize({ width: 960 }).toBuffer(), left: 520, top: 80 },
  { input: await sharp('work/hlogo.png').resize({ width: 600 }).flatten({ background: '#fff' }).toBuffer(), left: 560, top: 300 },
  { input: await sharp('work/m_image4.svg', { density: 200 }).resize({ width: 500 }).png().toBuffer(), left: 520, top: 500 },
  { input: await sharp('work/m_image5.svg', { density: 200 }).resize({ width: 500 }).png().toBuffer(), left: 520, top: 690 },
]).png().toFile('work/new_prev.png');
