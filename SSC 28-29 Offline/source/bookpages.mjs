// Renders the রসায়ন book for the flip-book slide:
//   node bookpages.mjs "path/to/রসায়ন.pdf"
// Writes work/book_chem/: p001.webp … (one per PDF page), the four cover faces and chapters.json.
import sharp from 'sharp';
import { createCanvas } from '@napi-rs/canvas';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import fs from 'fs';

const OUT = 'work/book_chem', H = 720, Q = 50;
fs.mkdirSync(OUT, { recursive: true });
const doc = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(process.argv[2])), verbosity: 0 }).promise;
const W = Math.round(H * 523.4 / 684);
const page = buf => sharp(buf).resize(W, H, { fit: 'fill' }).webp({ quality: Q });

// covers: the printed wrap (work/chem1.png) holds back | spine | front on top, the inside covers below
const wrap = (left, top, width, height) => sharp('work/chem1.png').extract({ left, top, width, height }).toBuffer();
await page(await sharp('work/c_front.png').toBuffer()).toFile(`${OUT}/cover_front.webp`);
await page(await wrap(0, 1864, 1405, 1814)).toFile(`${OUT}/cover_inside_front.webp`);
await page(await wrap(1806, 1864, 1394, 1814)).toFile(`${OUT}/cover_inside_back.webp`);
await page(await wrap(0, 0, 1405, 1818)).toFile(`${OUT}/cover_back.webp`);

// pages, plus the chapter each page belongs to (its running header)
const fix = s => s.replace(/\s+([া-ৌৗ])/g, '$1').replace(/\s+/g, ' ').trim();
const chapters = [];
for (let n = 1; n <= doc.numPages; n++) {
  const p = await doc.getPage(n), v = p.getViewport({ scale: 2 * H / p.getViewport({ scale: 1 }).height });
  const c = createCanvas(Math.round(v.width), Math.round(v.height)), g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  await p.render({ canvasContext: g, viewport: v, canvas: c }).promise;
  await page(c.toBuffer('image/png')).toFile(`${OUT}/p${String(n).padStart(3, '0')}.webp`);
  const items = (await p.getTextContent()).items.slice(0, 5).map(i => fix(i.str)).filter(s => /[ঀ-৿]/.test(s) && !/^[\d০-৯]+$/.test(s));
  const head = items[0] || '';
  if (head && head !== chapters.at(-1)?.title) chapters.push({ page: n, title: head });
  p.cleanup();
  if (n % 50 === 0) console.log(n, '/', doc.numPages);
}
// a header that lasts under 3 pages is not a chapter (the last page is the contents table)
const real = chapters.filter((c, i) => (chapters[i + 1]?.page ?? doc.numPages + 1) - c.page >= 3);
fs.writeFileSync(`${OUT}/chapters.json`, JSON.stringify({ pages: doc.numPages, chapters: real }, null, 1));
console.log('done', doc.numPages, 'pages,', chapters.length, 'header runs');
