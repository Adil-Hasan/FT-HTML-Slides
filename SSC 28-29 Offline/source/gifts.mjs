import sharp from 'sharp';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import fs from 'fs';

// ── product cut-outs (local, colour based)
async function cut(src, out, isSubject, isSky) {
  const { data, info: { width: W, height: H } } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const m = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4, r = data[i], g = data[i + 1], b = data[i + 2];
    m[y * W + x] = isSubject(x, y, r, g, b, .3 * r + .59 * g + .11 * b) ? 1 : 0;
  }
  const regions = val => {
    const seen = new Uint8Array(W * H), list = [];
    for (let s = 0; s < W * H; s++) {
      if (seen[s] || m[s] !== val) continue;
      const px = [s]; seen[s] = 1; let border = false;
      for (let k = 0; k < px.length; k++) {
        const p = px[k], x = p % W, y = (p / W) | 0;
        if (!x || !y || x === W - 1 || y === H - 1) border = true;
        for (const q of [x && p - 1, x < W - 1 && p + 1, y && p - W, y < H - 1 && p + W])
          if (q !== false && q !== 0 && !seen[q] && m[q] === val) { seen[q] = 1; px.push(q); }
      }
      list.push({ px, border });
    }
    return list;
  };
  // keep the big shapes, then fill enclosed gaps (logos) unless the gap shows the backdrop
  for (const r of regions(1)) if (r.px.length < 1500) for (const p of r.px) m[p] = 0;
  for (const r of regions(0)) {
    if (r.border) continue;
    const sky = r.px.filter(p => isSky(data[p * 4], data[p * 4 + 1], data[p * 4 + 2])).length / r.px.length;
    if (sky < .5) for (const p of r.px) m[p] = 1;
  }
  // 1px inward, soft edge
  const e = Buffer.alloc(W * H);
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const p = y * W + x;
    e[p] = m[p] && m[p - 1] && m[p + 1] && m[p - W] && m[p + W] ? 255 : 0;
  }
  const soft = await sharp(e, { raw: { width: W, height: H, channels: 1 } }).blur(.7).extractChannel(0).raw().toBuffer();
  for (let p = 0; p < W * H; p++) data[p * 4 + 3] = soft[p];
  const whole = await sharp(data, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
  await sharp(whole).trim({ threshold: 5 }).png().toFile(out);
}

await cut('work/bag_src.png', 'work/gift_bag.png',
  (x, y, r, g, b, l) => x > 104 && x < 990 && y > 225 && y < 900 && (y > 700 || x > 120) && l < 112,
  (r, g, b) => r > 100 && b > 200 && b - r > 25);

await cut('work/tee_src.png', 'work/gift_tee.png',
  (x, y, r, g, b, l) =>
    (y >= 208 && ((b > r + 4 && l < 135) || (l < 45 && y > 230))) ||
    (x > 450 && x < 632 && y > 146 && y < 236 && r > b + 12 && l < 180) ||
    Math.hypot(x - 542, y - 121) < 11 || (x >= 539 && x <= 545 && y > 128 && y < 156),
  (r, g, b) => r > 200 && r - b > 30);

// ── mug mock-up with the logo wrapped round the body
const W = 1100, H = 1000, c = createCanvas(W, H), g = c.getContext('2d');
const cx = 440, R = 330, top = 130, bot = 850, ry = 58;
const shade = g.createLinearGradient(cx - R, 0, cx + R, 0);
[[0, '#b9c0c4'], [.12, '#e4e8ea'], [.36, '#ffffff'], [.62, '#f3f5f6'], [.88, '#d5dadd'], [1, '#aeb6ba']].forEach(([o, col]) => shade.addColorStop(o, col));
// handle
g.lineCap = 'round';
const handle = () => { g.beginPath(); g.moveTo(cx + R - 20, 285); g.bezierCurveTo(cx + R + 255, 215, cx + R + 265, 690, cx + R - 25, 690); g.stroke(); };
g.strokeStyle = '#c3cacd'; g.lineWidth = 86; handle();
g.strokeStyle = '#e9edef'; g.lineWidth = 58; handle();
g.strokeStyle = '#ffffff'; g.lineWidth = 16; handle();
// body
g.beginPath(); g.moveTo(cx - R, top); g.lineTo(cx - R, bot - 30);
g.bezierCurveTo(cx - R, bot + 50, cx + R, bot + 50, cx + R, bot - 30);
g.lineTo(cx + R, top); g.closePath(); g.fillStyle = shade; g.fill();
// rim and inside
g.beginPath(); g.ellipse(cx, top, R, ry, 0, 0, Math.PI * 2); g.fillStyle = '#f7f9fa'; g.fill();
const inner = g.createLinearGradient(cx - R, 0, cx + R, 0);
inner.addColorStop(0, '#e8ebed'); inner.addColorStop(.5, '#b4bcc0'); inner.addColorStop(1, '#8f989d');
g.beginPath(); g.ellipse(cx, top + 4, R - 18, ry - 13, 0, 0, Math.PI * 2); g.fillStyle = inner; g.fill();

const logo = await sharp('work/mnemonic.svg', { density: 600 }).resize(1000, 1000, { fit: 'inside' }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const img = g.getImageData(0, 0, W, H), D = 420, ly = 300;
const lw = logo.info.width, lh = logo.info.height;
for (let y = ly - 5; y < ly + D + ry + 5; y++) for (let x = cx - R; x < cx + R; x++) {
  let acc = [0, 0, 0], a = 0;
  for (const sx of [.25, .75]) for (const sy of [.25, .75]) {        // 2x2 supersample
    const th = Math.asin((x + sx - cx) / R);
    const u = (th * R + D / 2) / D, v = (y + sy - ry * Math.cos(th) - ly + 20) / D;
    if (u < 0 || u >= 1 || v < 0 || v >= 1) continue;
    const s = (((v * lh) | 0) * lw + ((u * lw) | 0)) * 4, al = logo.data[s + 3] / 255;
    for (let k = 0; k < 3; k++) acc[k] += logo.data[s + k] * al;
    a += al;
  }
  if (!a) continue;
  const o = (y * W + x) * 4, cov = a / 4;
  for (let k = 0; k < 3; k++) img.data[o + k] = img.data[o + k] * (1 - cov) + (acc[k] / a) * (img.data[o + k] / 255) * cov;
}
g.putImageData(img, 0, 0);
await sharp(c.toBuffer('image/png')).trim({ threshold: 5 }).png().toFile('work/gift_mug.png');
await sharp({ create: { width: 1500, height: 520, channels: 3, background: '#f4f7f5' } }).composite(
  await Promise.all(['bag', 'tee', 'mug'].map(async (n, i) => ({ input: await sharp(`work/gift_${n}.png`).resize(480, 500, { fit: 'inside' }).png().toBuffer(), left: i * 500 + 10, top: 10 })))
).png().toFile('work/gifts_prev.png');


