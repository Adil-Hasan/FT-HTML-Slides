import sharp from 'sharp';
import { createCanvas, loadImage } from '@napi-rs/canvas';
import fs from 'fs';

// FT pen: cut out of the photo (work/pen_src.jpg, 2000x1500, pen lying on a dark cloth).
// The pen rises ~6px over its length, so level it with a shear, then keep only its outline.
const photo = await loadImage(fs.readFileSync('work/pen_src.jpg'));
const slope = 6 / 1270, X = 180, Y = 650, W = 1570, H = 185;
const c = createCanvas(W, H), g = c.getContext('2d');
g.setTransform(1, slope, 0, 1, -X, -Y - slope * 230);
g.drawImage(photo, 0, 0);
g.setTransform(1, 0, 0, 1, -X, -Y);
g.globalCompositeOperation = 'destination-in';
g.filter = 'blur(0.8px)';
g.fillStyle = '#000';
g.beginPath();
g.roundRect(190, 668, 606, 132, [42, 5, 5, 42]);   // cap
g.rect(789, 670, 44, 129);                          // ring
g.roundRect(829, 667, 751, 132, [8, 12, 12, 8]);    // barrel
g.roundRect(1580, 680, 157, 103, [0, 16, 16, 0]);   // black end
g.moveTo(237, 799); g.lineTo(761, 799); g.lineTo(761, 811); g.lineTo(751, 821); g.lineTo(245, 820); g.lineTo(237, 812); g.closePath(); // clip
g.fill();

await sharp(c.toBuffer('image/png')).modulate({ brightness: 1.07, saturation: 1.12 }).trim().png().toFile('work/gift_pen.png');
