// classroom chalkboard background: green gradient, eraser smudges, grain, faint chalk doodles
const { createCanvas, GlobalFonts } = require('@napi-rs/canvas');
const fs = require('fs');
GlobalFonts.registerFromPath(process.env.LOCALAPPDATA + '/Microsoft/Windows/Fonts/Li Ador Noirrit Regular.ttf', 'Ador');

let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const W = 1920, H = 1080, c = createCanvas(W, H), g = c.getContext('2d');

const grad = g.createRadialGradient(W * .5, H * .44, 80, W * .5, H * .5, W * .66);
grad.addColorStop(0, '#286f52'); grad.addColorStop(.5, '#1b5440'); grad.addColorStop(1, '#0b2b21');
g.fillStyle = grad; g.fillRect(0, 0, W, H);

// soft eraser smudges
for (let i = 0; i < 90; i++) {
  const x = rnd() * W, y = rnd() * H, rx = 120 + rnd() * 320, ry = 18 + rnd() * 70;
  g.save(); g.translate(x, y); g.rotate((rnd() - .5) * .5); g.scale(1, ry / rx);
  const s = g.createRadialGradient(0, 0, 0, 0, 0, rx);
  s.addColorStop(0, `rgba(225,240,232,${.012 + rnd() * .022})`); s.addColorStop(1, 'rgba(225,240,232,0)');
  g.fillStyle = s; g.beginPath(); g.arc(0, 0, rx, 0, 7); g.fill(); g.restore();
}

// chalk doodles, kept to the corners so they never sit behind the content
g.strokeStyle = g.fillStyle = 'rgba(235,245,238,.13)'; g.lineWidth = 3; g.lineCap = 'round';
const line = (...p) => { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
const txt = (t, x, y, size, rot) => { g.save(); g.translate(x, y); g.rotate(rot); g.font = `${size}px Ador`; g.fillText(t, 0, 0); g.restore(); };
// atom
for (const a of [0, 1.05, 2.1]) { g.beginPath(); g.ellipse(130, 125, 78, 27, a, 0, 7); g.stroke(); }
g.beginPath(); g.arc(130, 125, 9, 0, 7); g.fill();
txt('E = mc²', 235, 80, 38, -.08);
// benzene ring
const hex = (x, y, r) => { const p = []; for (let i = 0; i <= 6; i++) p.push(x + r * Math.cos(i * Math.PI / 3 + .52), y + r * Math.sin(i * Math.PI / 3 + .52)); line(...p); };
hex(1795, 130, 68); g.beginPath(); g.arc(1795, 130, 38, 0, 7); g.stroke(); line(1795, 62, 1795, 28); line(1854, 164, 1886, 182);
txt('H₂O', 1610, 95, 42, .07);
// right triangle
line(60, 1020, 250, 1020, 60, 880, 60, 1020); line(60, 996, 84, 996, 84, 1020);
txt('a² + b² = c²', 270, 1030, 36, -.05);
// DNA
for (const ph of [0, Math.PI]) { const p = []; for (let x = 0; x <= 300; x += 6) p.push(1580 + x, 1000 + 34 * Math.sin(x / 38 + ph)); line(...p); }
for (let x = 8; x < 300; x += 24) line(1580 + x, 1000 + 34 * Math.sin(x / 38), 1580 + x, 1000 - 34 * Math.sin(x / 38));

// chalk grain
const d = g.getImageData(0, 0, W, H);
for (let i = 0; i < d.data.length; i += 4) {
  let n = (rnd() - .5) * 7;
  if (rnd() > .9985) n += 30 * rnd();
  d.data[i] += n; d.data[i + 1] += n; d.data[i + 2] += n;
}
g.putImageData(d, 0, 0);
fs.writeFileSync('work/board.jpg', c.toBuffer('image/jpeg', 90));
