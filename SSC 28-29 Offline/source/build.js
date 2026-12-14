const pptxgen = require('pptxgenjs');
const sharp = require('sharp');
const JSZip = require('jszip');
const fs = require('fs');

const OUT = process.argv[2];
const FONT = 'Li Ador Noirrit';
const Y = 'FFE81A', W = 'FFFFFF', DIM = '5A5A5A';

(async () => {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5 (16:9)
  pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
  pres.title = 'SSC-28 & SSC-29 কোর্স ফি ও গিফট প্ল্যান';

  const dim = async p => { const m = await sharp(p).metadata(); return m.width / m.height; };
  const wordR = await dim('work/word.png'), teachR = await dim('work/teacher_t.png'), bookR = 765 / 960;

  const base = (extra = {}) => Object.assign({ fontFace: FONT, bold: true, italic: true, color: W, align: 'center', valign: 'middle', margin: 0, lang: 'bn-BD' }, extra);
  const text = (s, t, x, y, w, h, o = {}) => s.addText(t, base(Object.assign({ x, y, w, h, isTextBox: true }, o)));
  const word = (x, y, w) => ({ path: 'work/word.png', x, y, w, h: w / wordR });

  // header used on every content slide: course lock-up left, FT wordmark right
  const header = () => [
    { text: { text: "SSC'28 & SSC'29", options: base({ x: 0.45, y: 0.3, w: 2.6, h: 0.42, fontSize: 22, color: Y, align: 'left' }) } },
    { text: { text: 'কোর্স ফি ও গিফট প্ল্যান', options: base({ x: 0.45, y: 0.72, w: 2.6, h: 0.3, fontSize: 13, align: 'left' }) } },
    { image: word(11.25, 0.32, 1.65) },
  ];
  const titlePh = { placeholder: { options: base({ name: 'title', type: 'title', x: 3.1, y: 0.42, w: 7.133, h: 0.9, fontSize: 40 }), text: '' } };
  pres.defineSlideMaster({ title: 'COVER', background: { color: '000000' }, objects: [] });
  pres.defineSlideMaster({ title: 'HEADER', background: { color: '000000' }, objects: header() });
  pres.defineSlideMaster({ title: 'TITLED', background: { color: '000000' }, objects: [...header(), titlePh] });

  let section;
  const sec = t => { section = t; pres.addSection({ title: t }); };
  const slide = m => pres.addSlide({ masterName: m, sectionTitle: section });
  const title = (s, t) => s.addText(t, { placeholder: 'title', lang: 'bn-BD' });

  const teacher = (s, h, x) => s.addImage({ path: 'work/teacher_t.png', x, y: 7.5 - h, w: h * teachR, h, altText: 'উপস্থাপক শিক্ষক' });
  const book = (s, n, x, y, h) => s.addImage({ path: `work/book_${n}.png`, x, y, w: h * bookR, h, altText: { front: 'রসায়ন বই', phy: 'পদার্থবিজ্ঞান বই', bio: 'জীববিজ্ঞান বই' }[n] });
  // chemistry in front, the other two tucked behind; each stays a separate picture
  const books = (s, cx, y, h) => {
    const w = h * bookR, sm = h * 0.86, sw = sm * bookR;
    book(s, 'phy', cx - w / 2 - sw * 0.86, y + h * 0.1, sm);
    book(s, 'bio', cx + w / 2 - sw * 0.14, y + h * 0.1, sm);
    book(s, 'front', cx - w / 2, y, h);
  };
  const pill = (s, t, x, y, w, h, size) => s.addText(t, base({ shape: pres.ShapeType.roundRect, rectRadius: 0.1, x, y, w, h, fontSize: size, color: '000000', fill: { color: Y } }));

  // 1 ── cover
  sec('শুরু');
  let s = slide('COVER');
  teacher(s, 6.5, 13.333 - 6.5 * teachR - 0.15);
  text(s, "SSC'28", 0.5, 0.95, 6.9, 1.45, { fontSize: 100, color: Y });
  text(s, "& SSC'29", 0.5, 2.3, 6.9, 1.45, { fontSize: 100 });
  pill(s, 'কোর্স ফি ও গিফট প্ল্যান', 1.05, 4.05, 5.8, 0.85, 34);
  text(s, 'উপস্থাপনায়', 0.5, 5.4, 6.9, 0.4, { fontSize: 18 });
  s.addImage(word(2.65, 5.9, 2.6));

  // 2 ── admission fee
  sec('ভর্তি ফি');
  s = slide('HEADER');
  teacher(s, 5.7, 7.55);
  text(s, 'ভর্তি ফি', 0.6, 1.55, 7.4, 1.1, { fontSize: 66 });
  text(s, '৩০০০/-', 0.6, 2.7, 7.4, 2.7, { fontSize: 160, color: Y });
  text(s, 'ভর্তি হতে প্রাথমিক ফি', 0.6, 5.5, 7.4, 0.6, { fontSize: 30 });

  const plans = {
    A: { fees: ['১৫০০', '৩৫০০', '২০০০', '২৫০০'], combo: '৯৫০০' },
    B: { fees: ['৩০০০', '৫০০০', '৩৫০০', '৪০০০'], combo: '১১,০০০' },
  };
  const subjects = ['ইংরেজি', 'পদার্থ, রসায়ন, জীববিজ্ঞান', 'গণিত', 'বাংলা ও বিজিএস'];
  const gifts = ['১টি টি-শার্ট', '১টি ব্যাগ + ১টি টি-শার্ট', '১টি টি-শার্ট', '১টি টি-শার্ট + ১টি নোটবুক'];
  const comboGifts = ['FT ব্যাগ', 'FT টি-শার্ট', 'FT নোটবুক', 'FT পেন', 'FT মগ'];

  const feeSlide = (p, heading) => {
    const s = slide('TITLED');
    title(s, heading);
    const cell = (i, x, y) => {
      text(s, plans[p].fees[i], x, y, 4.2, 1.35, { fontSize: 88, color: Y });
      text(s, subjects[i], x, y + 1.35, 4.2, 0.45, { fontSize: 24 });
    };
    cell(0, 2.1, 1.75); cell(1, 7.03, 1.75); cell(2, 2.1, 4.1); cell(3, 7.03, 4.1);
    text(s, 'কোর্স ফি (টাকা)', 0.6, 6.5, 12.133, 0.5, { fontSize: 22 });
  };

  const giftTable = (p, heading) => {
    const s = slide('TITLED');
    title(s, heading);
    const withBooks = p === 'B';
    const none = { type: 'none' }, line = { type: 'solid', color: DIM, pt: 1 };
    const cell = (t, o = {}) => ({ text: t, options: Object.assign({ fontFace: FONT, bold: true, italic: true, color: W, lang: 'bn-BD', valign: 'middle', align: 'left', border: [none, none, line, none] }, o) });
    const head = ['বিষয়', 'কোর্স ফি', 'কোর্স কেনার গিফট'].concat(withBooks ? ['বই কেনার গিফট'] : []);
    const rows = [head.map(h => cell(h, { color: Y, fontSize: 24 }))];
    subjects.forEach((sub, i) => rows.push([cell(sub), cell(plans[p].fees[i] + '/-', { color: Y, fontSize: 26 }), cell(gifts[i])].concat(withBooks ? [cell('১টি ফ্রি পেন')] : [])));
    rows.push([cell('ফুল কম্বো', { color: Y }), cell(plans[p].combo + '/-', { color: Y, fontSize: 26 }),
      cell('FT ব্যাগ + FT টি-শার্ট + FT নোটবুক + FT পেন + FT মগ')].concat(withBooks ? [cell('২টি ফ্রি পেন', { strike: 'sngStrike', color: '9A9A9A' })] : []));
    s.addTable(rows, { x: 0.6, y: 1.75, w: 12.133, colW: withBooks ? [3.1, 1.7, 4.983, 2.35] : [3.8, 2.3, 6.033], rowH: [0.7, 0.8, 0.8, 0.8, 0.8, 1.15], fontSize: 20, margin: [4, 8, 4, 8] });
  };

  // ── Plan A
  sec('প্ল্যান A: বই ছাড়া');
  s = slide('HEADER');
  text(s, 'প্ল্যান A', 0.6, 1.45, 12.133, 1.1, { fontSize: 66 });
  text(s, 'বই ছাড়া', 0.6, 2.65, 12.133, 2.3, { fontSize: 150, color: Y });
  text(s, [{ text: 'কোর্সের সাথে থাকছে ' }, { text: 'আকর্ষণীয় গিফট!', options: { color: Y } }].map(r => ({ text: r.text, options: base(r.options) })), 0.6, 5.35, 12.133, 0.8, { fontSize: 36 });

  feeSlide('A', 'প্ল্যান A: বই ছাড়া কোর্স ফি');
  giftTable('A', 'কোর্সের সাথে যে গিফট পাবে');

  const comboChips = (s, y) => {
    const w = 2.2, g = 0.18, x0 = (13.333 - (5 * w + 4 * g)) / 2;
    comboGifts.forEach((t, i) => s.addText(t, base({ shape: pres.ShapeType.roundRect, rectRadius: 0.1, x: x0 + i * (w + g), y, w, h: 0.8, fontSize: 24, line: { color: Y, width: 2 } })));
  };
  s = slide('TITLED');
  title(s, 'ফুল কম্বো (বই ছাড়া)');
  text(s, '৯৫০০/-', 0.6, 1.55, 12.133, 2.7, { fontSize: 160, color: Y });
  text(s, 'সব বিষয় একসাথে, সাথে ৫টি গিফট', 0.6, 4.45, 12.133, 0.7, { fontSize: 32 });
  comboChips(s, 5.55);

  // ── Plan B
  sec('প্ল্যান B: বই সহ');
  s = slide('HEADER');
  text(s, 'প্ল্যান B', 0.6, 1.7, 5.6, 1.0, { fontSize: 60 });
  text(s, 'বই সহ', 0.6, 2.8, 5.6, 1.9, { fontSize: 120, color: Y });
  text(s, 'কোর্স গিফট', 0.6, 4.95, 5.6, 0.6, { fontSize: 34 });
  text(s, '+ বই গিফট!', 0.6, 5.6, 5.6, 0.6, { fontSize: 34, color: Y });
  books(s, 9.4, 2.15, 3.8);

  feeSlide('B', 'প্ল্যান B: বই সহ কোর্স ফি');
  giftTable('B', 'কোর্স গিফট + বই গিফট');

  s = slide('TITLED');
  title(s, 'ফুল কম্বো (বই সহ)');
  text(s, '১১,০০০/-', 0.45, 1.75, 6.7, 2.3, { fontSize: 105, color: Y });
  text(s, 'সব বিষয় ও বই একসাথে', 0.45, 4.3, 6.7, 0.7, { fontSize: 32 });
  books(s, 10.25, 1.85, 3.0);
  comboChips(s, 5.6);
  text(s, [{ text: '২টি ফ্রি পেন', options: base({ strike: 'sngStrike', color: '9A9A9A' }) }], 0.6, 6.65, 12.133, 0.45, { fontSize: 22 });

  // ── closing
  sec('ভর্তি');
  s = slide('COVER');
  teacher(s, 6.2, 13.333 - 6.2 * teachR - 0.15);
  s.addImage(word(2.75, 0.55, 2.4));
  text(s, "SSC'28 & SSC'29", 0.5, 1.75, 6.9, 0.9, { fontSize: 54, color: Y });
  text(s, 'আজই ভর্তি হও!', 0.5, 2.75, 6.9, 1.3, { fontSize: 76 });
  text(s, 'ভর্তি ও বিস্তারিত জানতে কল করো', 0.5, 4.5, 6.9, 0.6, { fontSize: 28 });
  text(s, '০১৬০১৯২৯২৪৪', 0.5, 5.2, 6.9, 1.2, { fontSize: 70, color: Y });

  await pres.writeFile({ fileName: OUT });

  // One black background on the slide master (change it once there), and set the
  // Bengali (complex script) theme font so newly typed text uses Li Ador Noirrit.
  const zip = await JSZip.loadAsync(fs.readFileSync(OUT));
  const edit = async (f, fn) => zip.file(f, fn(await zip.file(f).async('string')));
  const bg = '<p:bg><p:bgPr><a:solidFill><a:srgbClr val="000000"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>';
  await edit('ppt/slideMasters/slideMaster1.xml', x => x.replace(/<p:bg>[\s\S]*?<\/p:bg>/, '').replace(/<p:cSld([^>]*)>/, `<p:cSld$1>${bg}`));
  for (const f of Object.keys(zip.files).filter(f => /ppt\/(slideLayouts\/slideLayout|slides\/slide)\d+\.xml$/.test(f)))
    await edit(f, x => x.replace(/<p:bg>[\s\S]*?<\/p:bg>/, ''));
  await edit('ppt/theme/theme1.xml', x => x.replace(/<a:cs typeface="[^"]*"\/>/g, `<a:cs typeface="${FONT}"/>`));
  const seen = new Map(), remap = new Map();
  for (const f of Object.keys(zip.files).filter(f => /^ppt\/media\/[^/]+$/.test(f))) {
    const key = require('crypto').createHash('sha1').update(await zip.file(f).async('nodebuffer')).digest('hex');
    if (!seen.has(key)) seen.set(key, f.split('/').pop());
    else { remap.set(f.split('/').pop(), seen.get(key)); zip.remove(f); }
  }
  for (const f of Object.keys(zip.files).filter(f => f.endsWith('.rels')))
    await edit(f, x => x.replace(/media\/([^"]+)"/g, (m, n) => `media/${remap.get(n) || n}"`));
  fs.writeFileSync(OUT, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
})();


