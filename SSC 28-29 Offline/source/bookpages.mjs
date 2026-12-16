// Renders a book for the flip-book slide into work/book_<id>/:
//   node bookpages.mjs chem "path/to/রসায়ন.pdf"
//   node bookpages.mjs bio ch01.pdf ch02.pdf … ch15.pdf      (the chapter PDFs, in book order)
// Writes p001.webp … (one per page), the cover faces it has, and book.json (title, page count, chapters).
import sharp from 'sharp';
import { createCanvas } from '@napi-rs/canvas';
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs';
import fs from 'fs';

const [id, ...pdfs] = process.argv.slice(2);
const OUT = `work/book_${id}`, H = 720, Q = 50, W = Math.round(H * 523.4 / 684);
fs.mkdirSync(OUT, { recursive: true });
const page = buf => sharp(buf).resize(W, H, { fit: 'fill' }).webp({ quality: Q });
const fix = s => s.replace(/\s+([া-ৌৗ])/g, '$1').replace(/\s+/g, ' ').trim();

const BOOKS = {
  chem: {
    title: 'রসায়ন',
    async covers() {
      // the printed wrap (work/chem1.png) holds back | spine | front on top, the inside covers below
      const wrap = (left, top, width, height) => sharp('work/chem1.png').extract({ left, top, width, height }).toBuffer();
      await page(await sharp('work/c_front.png').toBuffer()).toFile(`${OUT}/cover_front.webp`);
      await page(await wrap(0, 1864, 1405, 1814)).toFile(`${OUT}/cover_inside_front.webp`);
      await page(await wrap(1806, 1864, 1394, 1814)).toFile(`${OUT}/cover_inside_back.webp`);
      await page(await wrap(0, 0, 1405, 1818)).toFile(`${OUT}/cover_back.webp`);
    },
  },
  bio: {
    title: 'জীববিজ্ঞান',
    // one per chapter PDF; the PDFs' own headers have broken Bangla text, so the titles are written out here
    chapters: ['জীবন পাঠ', 'জীবকোষ ও টিস্যু', 'কোষ বিভাজন', 'জীবনীশক্তি', 'খাদ্য, পুষ্টি ও পরিপাক', 'জীবে পরিবহন',
      'গ্যাসীয় বিনিময়', 'মানব রেচন', 'দৃঢ়তা প্রদান ও চলন', 'সমন্বয়', 'জীবের প্রজনন', 'জীবের বংশগতি ও বিবর্তন',
      'জীবের পরিবেশ', 'জীবপ্রযুক্তি', 'ব্যবহারিক'],
    async covers() {
      // only the front cover exists; the back is plain book green with the FT logo, the inside covers stay blank
      await page(await sharp('work/c_bio.png').toBuffer()).toFile(`${OUT}/cover_front.webp`);
      const logo = await sharp('work/mnemonic.png').resize(190, 190, { fit: 'contain', background: '#0000' }).toBuffer();
      const bg = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d8a45"/><stop offset="1" stop-color="#05391c"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#g)"/><circle cx="${W / 2}" cy="${H / 2}" r="112" fill="#fff"/></svg>`);
      await sharp(bg).composite([{ input: logo, left: Math.round(W / 2 - 95), top: Math.round(H / 2 - 95) }]).webp({ quality: 80 }).toFile(`${OUT}/cover_back.webp`);
    },
  },
};
const book = BOOKS[id];
if (!book || !pdfs.length) throw new Error('usage: node bookpages.mjs chem|bio file.pdf [more.pdf …]');
await book.covers();

// pages, numbered straight through the PDFs; chapters are the given titles (one per PDF) or the running headers
let n = 0;
const chapters = [];
for (const [k, file] of pdfs.entries()) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(fs.readFileSync(file)), verbosity: 0 }).promise;
  if (book.chapters) chapters.push({ page: n + 1, title: book.chapters[k] });
  for (let i = 1; i <= doc.numPages; i++) {
    const p = await doc.getPage(i), v = p.getViewport({ scale: 2 * H / p.getViewport({ scale: 1 }).height });
    const c = createCanvas(Math.round(v.width), Math.round(v.height)), g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    await p.render({ canvasContext: g, viewport: v, canvas: c }).promise;
    await page(c.toBuffer('image/png')).toFile(`${OUT}/p${String(++n).padStart(3, '0')}.webp`);
    if (!book.chapters) {
      const items = (await p.getTextContent()).items.slice(0, 5).map(t => fix(t.str)).filter(s => /[ঀ-৿]/.test(s) && !/^[\d০-৯]+$/.test(s));
      if (items[0] && items[0] !== chapters.at(-1)?.title) chapters.push({ page: n, title: items[0] });
    }
    p.cleanup();
    if (n % 50 === 0) console.log(n);
  }
  await doc.cleanup();
}
// a running header that lasts under 3 pages is not a chapter (the রসায়ন PDF ends with a contents page)
const real = book.chapters ? chapters : chapters.filter((c, i) => (chapters[i + 1]?.page ?? n + 1) - c.page >= 3);
fs.writeFileSync(`${OUT}/book.json`, JSON.stringify({ title: book.title, pages: n, chapters: real }, null, 1));
console.log('done', n, 'pages,', real.length, 'chapters');
