// One slide description, two outputs: static PPTX and animated single-file HTML.
// usage: node deck.js out.pptx out.html
const pptxgen = require('pptxgenjs');
const sharp = require('sharp');
const JSZip = require('jszip');
const fs = require('fs');

const [, , PPTX, HTML] = process.argv;
const FONT = 'Li Ador Noirrit';
const Y = 'FFE81A', W = 'FFFFFF', INK = '0F3A2A', FADE = 'B4CBC0';

(async () => {
  const dim = async p => { const m = await sharp(p).metadata(); return m.width / m.height; };
  const wordR = await dim('work/word.png'), teachR = await dim('work/teacher_t.png'), bookR = 765 / 960;

  const giftR = { bag: await dim('work/gift_bag.png'), tee: await dim('work/gift_tee.png'), mug: await dim('work/gift_mug.png') };

  // ── slide description (inches on a 13.333 x 7.5 canvas, sizes in points)
  const slides = [];
  let section, cur;
  const slide = () => slides.push(cur = { section, els: [] });
  const add = e => cur.els.push(e);
  // anim: [effect, delay in seconds]
  const text = (t, x, y, w, h, size, anim, o = {}) => add({ type: 'text', runs: Array.isArray(t) ? t : [{ t }], x, y, w, h, size, anim, color: W, ...o });
  const title = t => text(t, 0.6, 0.45, 12.133, 0.95, 42, ['write', 0.05], { title: true });
  const img = (src, x, y, w, h, alt, anim) => add({ type: 'img', src, x, y, w, h, alt, anim });
  const teacher = (h, x, d = 0.25) => img('teacher', x, 7.5 - h, h * teachR, h, 'উপস্থাপক শিক্ষক', ['right', d]);
  const word = (x, y, w, d) => img('word', x, y, w, w / wordR, "Fahad's Tutorial", ['rise', d]);
  const ALT = { front: 'রসায়ন বই', phy: 'পদার্থবিজ্ঞান বই', bio: 'জীববিজ্ঞান বই' };
  const book = (n, x, y, h, d) => img(n, x, y, h * bookR, h, ALT[n], ['book', d]);
  const books = (cx, y, h, d) => {
    const w = h * bookR, sm = h * 0.86, sw = sm * bookR;
    book('phy', cx - w / 2 - sw * 0.86, y + h * 0.1, sm, d + 0.3);
    book('bio', cx + w / 2 - sw * 0.14, y + h * 0.1, sm, d + 0.45);
    book('front', cx - w / 2, y, h, d);
  };

  // 1 ── cover
  section = 'শুরু'; slide();
  teacher(6.5, 13.333 - 6.5 * teachR - 0.15);
  text("SSC'28", 0.5, 0.95, 6.9, 1.45, 100, ['write', 0.2], { color: Y });
  text("& SSC'29", 0.5, 2.3, 6.9, 1.45, 100, ['write', 0.55]);
  text('অফলাইন কোর্স ফি ও গিফট প্ল্যান', 0.85, 4.0, 6.2, 0.85, 30, ['pop', 1.0], { fill: Y, color: INK });
  text('মিরপুর-১০, ঢাকা', 0.5, 4.98, 6.9, 0.4, 22, ['rise', 1.2], { color: Y });
  text('উপস্থাপনায়', 0.5, 5.4, 6.9, 0.4, 18, ['rise', 1.3]);
  word(2.65, 5.9, 2.6, 1.45);

  // 2 ── admission fee
  section = 'ভর্তি ফি'; slide();
  teacher(5.9, 7.45);
  text('ভর্তি ফি', 0.6, 1.2, 7.4, 1.1, 66, ['write', 0.1]);
  text('৩০০০/-', 0.6, 2.4, 7.4, 2.7, 160, ['pop', 0.45], { color: Y, count: true });
  text('ভর্তি হতে প্রাথমিক ফি', 0.6, 5.4, 7.4, 0.6, 30, ['rise', 1.3]);

  const plans = {
    A: { fees: ['১৫০০', '৩৫০০', '২০০০', '২৫০০'], combo: '৯৫০০' },
    B: { fees: ['৩০০০', '৫০০০', '৩৫০০', '৪০০০'], combo: '১১,০০০' },
  };
  const subjects = ['ইংরেজি', 'পদার্থ, রসায়ন, জীববিজ্ঞান', 'গণিত', 'বাংলা ও বিজিএস'];
  const gifts = ['১টি টি-শার্ট', '১টি ব্যাগ + ১টি টি-শার্ট', '১টি টি-শার্ট', '১টি টি-শার্ট + ১টি নোটবুক'];
  const comboGifts = ['FT ব্যাগ', 'FT টি-শার্ট', 'FT নোটবুক', 'FT পেন', 'FT মগ'];

  // three products on cards; the picture is fitted inside its card
  const showcase = heading => {
    slide(); title(heading);
    [['bag', 'FT ব্যাগ'], ['tee', 'FT টি-শার্ট'], ['mug', 'FT মগ']].forEach(([n, label], i) => {
      const card = { x: 0.85 + i * 3.97, y: 1.7, w: 3.7, h: 4.45 };
      let w = card.w - 0.3, h = w / giftR[n];
      if (h > card.h - 0.4) { h = card.h - 0.4; w = h * giftR[n]; }
      add({ type: 'img', src: n, x: card.x + (card.w - w) / 2, y: card.y + (card.h - h) / 2, w, h, alt: label, anim: ['card', 0.35 + i * 0.25], card });
      text(label, card.x, 6.35, card.w, 0.65, 34, ['rise', 0.8 + i * 0.25], { color: Y });
    });
  };

  const feeSlide = (p, heading) => {
    slide(); title(heading);
    [[2.1, 1.7], [7.03, 1.7], [2.1, 4.1], [7.03, 4.1]].forEach(([x, y], i) => {
      text(plans[p].fees[i], x, y, 4.2, 1.35, 88, ['pop', 0.4 + i * 0.3], { color: Y, count: true });
      text(subjects[i], x, y + 1.35, 4.2, 0.45, 24, ['rise', 0.55 + i * 0.3]);
    });
    text('কোর্স ফি (টাকা)', 0.6, 6.5, 12.133, 0.5, 22, ['rise', 1.8]);
  };

  const giftTable = (p, heading) => {
    slide(); title(heading);
    const B = p === 'B';
    const c = (t, o = {}) => ({ t, color: W, size: 20, ...o });
    const rows = [['বিষয়', 'কোর্স ফি', 'কোর্স কেনার গিফট', 'বই কেনার গিফট'].slice(0, B ? 4 : 3).map(t => c(t, { color: Y, size: 24 }))];
    subjects.forEach((s, i) => rows.push([c(s), c(plans[p].fees[i] + '/-', { color: Y, size: 26 }), c(gifts[i]), c('১টি ফ্রি পেন')].slice(0, B ? 4 : 3)));
    rows.push([c('ফুল কম্বো', { color: Y }), c(plans[p].combo + '/-', { color: Y, size: 26 }), c(comboGifts.join(' + '), { size: B ? 18 : 20 }), c('')].slice(0, B ? 4 : 3));
    add({ type: 'table', x: 0.6, y: 1.75, w: 12.133, colW: B ? [3.0, 1.65, 5.283, 2.2] : [3.8, 2.3, 6.033], rowH: [0.7, 0.8, 0.8, 0.8, 0.8, 1.15], rows });
  };

  const chips = (y, d) => {
    const w = 2.2, g = 0.18, x0 = (13.333 - (5 * w + 4 * g)) / 2;
    comboGifts.forEach((t, i) => text(t, x0 + i * (w + g), y, w, 0.8, 24, ['pop', d + i * 0.14], { line: Y }));
  };

  // ── Plan A
  section = 'প্ল্যান A: শুধুমাত্র কোর্স'; slide();
  text('প্ল্যান A', 0.6, 1.2, 12.133, 1.1, 66, ['rise', 0.1]);
  text('শুধুমাত্র কোর্স', 0.6, 2.45, 12.133, 2.3, 120, ['write', 0.4], { color: Y });
  text([{ t: 'কোর্সের সাথে থাকছে ' }, { t: 'আকর্ষণীয় গিফট!', color: Y }], 0.6, 5.25, 12.133, 0.8, 36, ['rise', 1.3]);
  feeSlide('A', 'প্ল্যান A: শুধুমাত্র কোর্স ফি');
  giftTable('A', 'কোর্সের সাথে যে গিফট পাবে');
  showcase('গিফটে যা থাকছে');
  slide(); title('ফুল কম্বো (শুধুমাত্র কোর্স)');
  text('৯৫০০/-', 0.6, 1.55, 12.133, 2.7, 160, ['pop', 0.4], { color: Y, count: true });
  text('সব বিষয় একসাথে, সাথে ৫টি গিফট', 0.6, 4.45, 12.133, 0.7, 32, ['rise', 1.3]);
  chips(5.55, 1.6);

  // ── Plan B (books are part of the plan, not a gift)
  section = 'প্ল্যান B: বই সহ'; slide();
  text('প্ল্যান B', 0.6, 1.45, 5.6, 1.0, 60, ['rise', 0.1]);
  text('বই সহ', 0.6, 2.55, 5.6, 1.9, 120, ['write', 0.35], { color: Y });
  text('কোর্স ফির মধ্যেই', 0.6, 4.75, 5.6, 0.6, 34, ['rise', 1.2]);
  text('বই অন্তর্ভুক্ত', 0.6, 5.45, 5.6, 0.7, 40, ['rise', 1.4], { color: Y });
  books(9.4, 1.85, 3.9, 0.6);
  feeSlide('B', 'প্ল্যান B: বই সহ কোর্স ফি');
  giftTable('B', 'বই সহ প্ল্যানের গিফট');
  slide(); title('ফুল কম্বো (বই সহ)');
  text('১১,০০০/-', 0.45, 1.75, 6.7, 2.3, 105, ['pop', 0.4], { color: Y, count: true });
  text('সব বিষয় ও বই একসাথে', 0.45, 4.3, 6.7, 0.7, 32, ['rise', 1.3]);
  books(10.25, 1.85, 3.0, 0.5);
  chips(5.6, 1.5);

  // ── offline routines
  section = 'রুটিন';
  const routine = (heading, colW, rowH, head, body) => {
    slide(); title(heading);
    const c = (t, o = {}) => ({ t, color: W, size: 22, ...o });
    const rows = [head.map(t => c(t, { color: Y, size: 24 })), ...body.map(r => r.map((t, i) => c(t, i === 0 ? { color: Y, size: 20 } : t.startsWith('পিসিবি') ? { color: Y } : {})))];
    const w = colW.reduce((a, b) => a + b, 0);
    add({ type: 'table', align: 'center', x: (13.333 - w) / 2, y: 1.75, w, colW, rowH, rows });
  };
  routine("SSC'28 (দশম শ্রেণি) অফলাইন রুটিন", [2.5, 1.62, 1.62, 1.62, 1.62, 1.62, 1.62], [0.75, 1.3, 1.3, 1.3],
    ['ব্যাচ ও সময়', 'শনি', 'রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহস্পতি'],
    [['সকালের ব্যাচ\n৯:৩০ - ১১:০০', 'পিসিবি', 'গণিত', 'পিসিবি', 'গণিত', 'পিসিবি', 'গণিত'],
     ['দিনের ব্যাচ\n৩:৩০ - ৫:০০', 'বাংলা ও\nবিজিএস', 'পিসিবি', 'ইংরেজি', 'পিসিবি', 'ইংরেজি', 'পিসিবি'],
     ['দিনের ব্যাচ\n৫:০০ - ৬:৩০', '-', 'গণিত', 'বাংলা ও\nবিজিএস', 'গণিত', 'বাংলা ও\nবিজিএস', 'গণিত']]);
  routine("SSC'29 (নবম শ্রেণি) অফলাইন রুটিন", [4.6, 3.6, 3.6], [0.75, 1.7, 1.7],
    ['ব্যাচ ও দিন', 'প্রথম ক্লাস', 'দ্বিতীয় ক্লাস'],
    [['সকালের ব্যাচ\nরবি, মঙ্গল, বৃহস্পতি', 'গণিত\nসকাল ৮:০০ - ৯:৩০', 'পিসিবি\nসকাল ৯:৩০ - ১১:০০'],
     ['দিনের ব্যাচ\nশনি, সোম, বুধ', 'পিসিবি\nবিকাল ৩:৩০ - ৫:০০', 'গণিত\nবিকাল ৫:০০ - ৬:৩০']]);

  // ── closing
  section = 'ভর্তি'; slide();
  teacher(6.2, 13.333 - 6.2 * teachR - 0.15);
  word(2.75, 0.3, 2.4, 0.1);
  text("SSC'28 & SSC'29", 0.5, 1.3, 6.9, 0.75, 46, ['write', 0.35], { color: Y });
  text('আজই ভর্তি হও!', 0.5, 2.05, 6.9, 1.15, 66, ['pop', 0.9]);
  text('ভর্তি ও বিস্তারিত জানতে কল করো', 0.5, 3.3, 6.9, 0.5, 24, ['rise', 1.3]);
  text('০১৬০১৯২৯২৪৪', 0.5, 3.85, 6.9, 1.05, 62, ['pulse', 1.55], { color: Y });
  text('অফলাইন ক্লাসের ঠিকানা', 0.5, 5.15, 6.9, 0.45, 22, ['rise', 1.8], { color: Y });
  text('বাড়ি ৭, রোড ৮, ব্লক সি, মিরপুর-১০, ঢাকা-১২১৬', 0.5, 5.65, 6.9, 0.55, 24, ['rise', 1.95]);
  text('www.ft.education', 0.5, 6.35, 6.9, 0.45, 22, ['rise', 2.1]);

  const SRC = { teacher: 'work/teacher_t.png', word: 'work/word.png', front: 'work/book_front.png', phy: 'work/book_phy.png', bio: 'work/book_bio.png', bag: 'work/gift_bag.png', tee: 'work/gift_tee.png', mug: 'work/gift_mug.png' };
  await writePptx(slides, SRC);
  await writeHtml(slides, SRC);
})();

async function writePptx(slides, SRC) {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE';
  pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
  pres.title = 'SSC-28 & SSC-29 কোর্স ফি ও গিফট প্ল্যান';
  const base = (o = {}) => ({ fontFace: FONT, bold: true, italic: true, color: W, align: 'center', valign: 'middle', margin: 0, lang: 'bn-BD', ...o });
  pres.defineSlideMaster({ title: 'PLAIN', objects: [] });
  pres.defineSlideMaster({ title: 'TITLED', objects: [{ placeholder: { options: base({ name: 'title', type: 'title', x: 0.6, y: 0.45, w: 12.133, h: 0.95, fontSize: 42 }), text: '' } }] });

  let last;
  for (const sl of slides) {
    if (sl.section !== last) pres.addSection({ title: last = sl.section });
    const s = pres.addSlide({ masterName: sl.els.some(e => e.title) ? 'TITLED' : 'PLAIN', sectionTitle: sl.section });
    for (const e of sl.els) {
      if (e.card) s.addShape(pres.ShapeType.roundRect, { ...e.card, rectRadius: 0.18, fill: { color: 'F4F7F5' }, line: { type: 'none' } });
      if (e.type === 'img') s.addImage({ path: SRC[e.src], x: e.x, y: e.y, w: e.w, h: e.h, altText: e.alt });
      else if (e.type === 'table') {
        const none = { type: 'none' }, rule = { type: 'solid', color: '6F9683', pt: 1 };
        s.addTable(e.rows.map(r => r.map(c => ({ text: c.t, options: base({ color: c.color, fontSize: c.size, align: e.align || 'left', border: [none, none, rule, none], ...(c.strike && { strike: 'sngStrike' }) }) }))),
          { x: e.x, y: e.y, w: e.w, colW: e.colW, rowH: e.rowH, margin: [4, 8, 4, 8] });
      } else if (e.title) s.addText(e.runs[0].t, { placeholder: 'title', lang: 'bn-BD' });
      else {
        const o = base({ x: e.x, y: e.y, w: e.w, h: e.h, fontSize: e.size, color: e.color });
        if (e.fill || e.line) Object.assign(o, { shape: pres.ShapeType.roundRect, rectRadius: 0.1, ...(e.fill && { fill: { color: e.fill } }), ...(e.line && { line: { color: e.line, width: 2 } }) });
        else o.isTextBox = true;
        const runs = e.runs.map(r => ({ text: r.t, options: base({ fontSize: e.size, color: r.color || e.color, ...(r.strike && { strike: 'sngStrike' }) }) }));
        s.addText(runs.length === 1 && !e.runs[0].strike ? runs[0].text : runs, o);
      }
    }
  }
  await pres.writeFile({ fileName: PPTX });

  // board picture on the slide master (change it once there), Bengali theme font, one copy of each picture
  const zip = await JSZip.loadAsync(fs.readFileSync(PPTX));
  const edit = async (f, fn) => zip.file(f, fn(await zip.file(f).async('string')));
  zip.file('ppt/media/board.jpg', fs.readFileSync('work/board.jpg'));
  const bg = '<p:bg><p:bgPr><a:blipFill dpi="0" rotWithShape="1"><a:blip r:embed="rIdBoard"/><a:stretch><a:fillRect/></a:stretch></a:blipFill><a:effectLst/></p:bgPr></p:bg>';
  await edit('ppt/slideMasters/slideMaster1.xml', x => x.replace(/<p:bg>[\s\S]*?<\/p:bg>/, '').replace(/<p:cSld([^>]*)>/, `<p:cSld$1>${bg}`));
  await edit('ppt/slideMasters/_rels/slideMaster1.xml.rels', x => x.replace('</Relationships>', '<Relationship Id="rIdBoard" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/board.jpg"/></Relationships>'));
  await edit('[Content_Types].xml', x => /Extension="jpg"/.test(x) ? x : x.replace('<Default ', '<Default Extension="jpg" ContentType="image/jpeg"/><Default '));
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
  fs.writeFileSync(PPTX, await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' }));
}

async function writeHtml(slides, SRC) {
  const uri = (buf, mime) => `data:${mime};base64,${buf.toString('base64')}`;
  const assets = {};
  for (const [k, p] of Object.entries(SRC)) {
    let s = sharp(p);
    if (k === 'teacher') s = s.resize({ height: 1200 });
    assets[k] = uri(await s.webp({ quality: 90 }).toBuffer(), 'image/webp');
  }
  const tex = async (p, h, crop) => { let s = sharp(p); if (crop) s = s.extract(crop); return uri(await s.resize({ height: h }).webp({ quality: 90 }).toBuffer(), 'image/webp'); };
  const inset = { left: 22, top: 22, width: 1356, height: 1756 };
  for (const n of ['front', 'phy', 'bio']) {
    delete assets[n];
    assets['cover_' + n] = await tex(`work/c_${n}.png`, 1100, n === 'front' ? null : inset);
    assets['spine_' + n] = await tex(`work/s_${n}.png`, 1100);
  }
  delete assets.mug;
  assets.logo = await tex('work/mnemonic.png', 800);
  const board = uri(fs.readFileSync('work/board.jpg'), 'image/jpeg');
  const font = uri(fs.readFileSync(process.env.LOCALAPPDATA + '/Microsoft/Windows/Fonts/Li Ador Noirrit Bold Italic.ttf'), 'font/ttf');

  const px = v => +(v * 120).toFixed(1) + 'px', pt = v => +(v * 5 / 3).toFixed(1) + 'px';
  const box = e => `left:${px(e.x)};top:${px(e.y)};width:${px(e.w)};height:${px(e.h)}`;
  const run = (r, d) => `<span${r.strike ? ` class="strike" style="--sd:${d}s;color:#${r.color}"` : r.color ? ` style="color:#${r.color}"` : ''}>${r.t}</span>`;
  const el = e => {
    if (e.type === 'table') {
      let y = e.y;
      return e.rows.map((r, i) => {
        const html = `<div class="row a rise" style="left:${px(e.x)};top:${px(y)};width:${px(e.w)};height:${px(e.rowH[i])};grid-template-columns:${e.colW.map(px).join(' ')};--d:${(0.35 + i * 0.18).toFixed(2)}s">` +
          r.map(c => `<div style="color:#${c.color};font-size:${pt(c.size)};text-align:${e.align || 'left'}">${run(c, 1.9)}</div>`).join('') + '</div>';
        y += e.rowH[i];
        return html;
      }).join('');
    }
    const [fx, d] = e.anim;
    if (fx === 'book') {
      const h = e.h * 0.93, w = h * 0.772, t = h * 0.108;
      return `<div class="el book3d a fade" style="${box(e)};--d:${d}s" role="img" aria-label="${e.alt}"><div class="tilt"><div class="cube" style="--w:${px(w)};--h:${px(h)};--t:${px(t)};--d:${d}s">` +
        `<img class="f front" data-a="cover_${e.src}" alt=""><img class="f spine" data-a="spine_${e.src}" alt=""><i class="f back" style="background:${{ front: '#8a1457', phy: '#1b4a93', bio: '#0a6534' }[e.src]}"></i><i class="f pages"></i><i class="f top"></i><i class="f bottom"></i></div></div></div>`;
    }
    if (e.card) {
      const c = e.card, in_ = `left:${px(e.x - c.x)};top:${px(e.y - c.y)};width:${px(e.w)};height:${px(e.h)}`;
      const art = e.src === 'mug'
        ? `<canvas class="mug" width="1100" height="1000" style="${in_}" aria-label="${e.alt}"></canvas>`
        : `<img data-a="${e.src}" alt="${e.alt}" style="${in_}">`;
      return `<div class="el gift a card" style="${box(c)};--d:${d}s"><div class="tilt"><div class="sway" style="--d:${d}s"><div class="plate"></div><div class="lift">${art}</div></div></div></div>`;
    }
    if (e.type === 'img') return `<div class="el a ${fx}" style="${box(e)};--d:${d}s"><img data-a="${e.src}" alt="${e.alt}"></div>`;
    const style = `${box(e)};--d:${d}s;font-size:${pt(e.size)};color:#${e.color}` + (e.fill ? `;background:#${e.fill}` : '') + (e.line ? `;border:3px solid #${e.line}` : '');
    const inner = e.count ? `<span data-count="${e.runs[0].t}" data-delay="${d}">${e.runs[0].t}</span>` : e.runs.map(r => run(r, d + 0.6)).join('');
    return `<div class="el t a ${fx}${e.fill || e.line ? ' chip' : ''}" style="${style}"><div>${inner}</div></div>`;
  };

  fs.writeFileSync(HTML, `<!doctype html>
<html lang="bn">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>SSC-28 &amp; SSC-29 কোর্স ফি ও গিফট প্ল্যান</title>
<style>
@font-face{font-family:Ador;src:url(${font});font-weight:700;font-style:italic}
*{margin:0;padding:0;box-sizing:border-box}
html,body{height:100%;overflow:hidden;background:#081f18;font-family:Ador,sans-serif;font-weight:700;font-style:italic;user-select:none}
#stage{position:absolute;left:50%;top:50%;width:1600px;height:900px;transform-origin:0 0;overflow:hidden;background:url(${board}) center/cover;cursor:pointer}
.slide{position:absolute;inset:0;visibility:hidden;opacity:0;transition:opacity .35s,visibility .35s}
.slide.on{visibility:visible;opacity:1}
.el,.row{position:absolute}
.el img{width:100%;height:100%;display:block}
.t{display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.25;white-space:nowrap}
.chip{border-radius:12px}
.row{display:grid;align-items:center;border-bottom:1.5px solid rgba(255,255,255,.3)}
.row>div{padding:0 14px;line-height:1.3;white-space:pre}
.strike{position:relative;display:inline-block}
.strike::after{content:"";position:absolute;left:-4px;top:52%;height:4px;width:0;background:currentColor;border-radius:2px}
.on .strike::after{width:calc(100% + 8px);transition:width .5s ease-out var(--sd)}
.on .a{animation:var(--fx) var(--dur,.7s) cubic-bezier(.2,.8,.25,1) var(--d) both}
.rise{--fx:rise}.card{--fx:card;--dur:1s}.fade{--fx:fade}.pop{--fx:pop;--dur:.75s}.write{--fx:write;--dur:.9s}.right{--fx:right;--dur:.9s}.book{--fx:book;--dur:1s}
.on .pulse{animation:pop .75s cubic-bezier(.2,.8,.25,1) var(--d) both,pulse 2s ease-in-out calc(var(--d) + 1s) infinite}
@keyframes rise{from{opacity:0;transform:translateY(34px)}to{opacity:1;transform:none}}
@keyframes pop{0%{opacity:0;transform:scale(.55)}65%{opacity:1;transform:scale(1.07)}100%{opacity:1;transform:scale(1)}}
@keyframes write{from{clip-path:inset(-20% 100% -20% 0);opacity:.4}to{clip-path:inset(-20% -5% -20% 0);opacity:1}}
@keyframes right{from{opacity:0;transform:translateX(220px)}to{opacity:1;transform:none}}
@keyframes book{from{opacity:0;transform:translateY(120px) rotate(7deg) scale(.85)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0;translate:0 90px}to{opacity:1;translate:0 0}}
@keyframes spin{from{transform:rotateY(-300deg) scale(.7)}to{transform:rotateY(36deg) scale(1)}}
@keyframes sway{0%,100%{transform:rotateY(36deg)}50%{transform:rotateY(-14deg)}}
@keyframes card{from{opacity:0;transform:translateY(90px) rotateY(-80deg)}to{opacity:1;transform:none}}
@keyframes cardsway{0%,100%{transform:rotateY(0) translateY(0)}25%{transform:rotateY(11deg) translateY(-8px)}75%{transform:rotateY(-11deg) translateY(-8px)}}
@keyframes pulse{50%{transform:scale(1.045)}}
.book3d{perspective:1500px;--fx:fade}
.tilt,.cube,.sway{position:absolute;inset:0;transform-style:preserve-3d}
.tilt{transform:rotateX(calc(var(--my,0)*-7deg)) rotateY(calc(var(--mx,0)*14deg));transition:transform .25s ease-out}
.cube{left:calc(50% - var(--w)/2);top:calc(50% - var(--h)/2);right:auto;bottom:auto;width:var(--w);height:var(--h);transform:rotateY(36deg)}
.on .cube{animation:spin 1.6s cubic-bezier(.2,.8,.25,1) var(--d) both,sway 6s ease-in-out calc(var(--d) + 1.6s) infinite}
.f{position:absolute;display:block;backface-visibility:hidden;left:50%;top:50%}
.f.front,.f.back{width:var(--w);height:var(--h);margin:calc(var(--h)/-2) 0 0 calc(var(--w)/-2)}
.f.front{transform:translateZ(calc(var(--t)/2))}
.f.back{transform:rotateY(180deg) translateZ(calc(var(--t)/2))}
.f.spine,.f.pages{width:var(--t);height:var(--h);margin:calc(var(--h)/-2) 0 0 calc(var(--t)/-2)}
.f.spine{transform:rotateY(-90deg) translateZ(calc(var(--w)/2));filter:brightness(.8)}
.f.pages{transform:rotateY(90deg) translateZ(calc(var(--w)/2 - 2px));background:repeating-linear-gradient(90deg,#f6f2e8 0 2px,#cfc8b8 2px 3px)}
.f.top,.f.bottom{width:var(--w);height:var(--t);margin:calc(var(--t)/-2) 0 0 calc(var(--w)/-2);background:repeating-linear-gradient(0deg,#f6f2e8 0 2px,#cfc8b8 2px 3px)}
.f.top{transform:rotateX(90deg) translateZ(calc(var(--h)/2 - 2px))}
.f.bottom{transform:rotateX(-90deg) translateZ(calc(var(--h)/2 - 2px))}
.gift{perspective:1400px}
.on .sway{animation:cardsway 7s ease-in-out calc(var(--d) + .9s) infinite}
.plate{position:absolute;inset:0;border-radius:24px;background:linear-gradient(155deg,#fff,#e3ebe7);box-shadow:0 30px 50px rgba(0,0,0,.4)}
.lift{position:absolute;inset:0;transform:translateZ(55px);transform-style:preserve-3d}
.lift img,.lift canvas{position:absolute;display:block;filter:drop-shadow(0 18px 14px rgba(0,0,0,.28))}
.mug{cursor:grab;touch-action:none}
.still .cube,.still .sway{animation:none!important}
#bar{position:absolute;left:0;bottom:0;height:5px;background:#ffe81a;transition:width .35s}
.still .a{animation:none!important}
.still *,.still *::after{transition:none!important}
@media (prefers-reduced-motion:reduce){.on .a,.on .cube,.on .sway{animation:none}}
</style>
</head>
<body>
<main id="stage">
${slides.map((s, i) => `<section class="slide" aria-label="স্লাইড ${i + 1}">${s.els.map(el).join('')}</section>`).join('\n')}
<div id="bar"></div>
</main>
<script>
const A=${JSON.stringify(assets)};
document.querySelectorAll('img[data-a]').forEach(i=>i.src=A[i.dataset.a]);
const stage=document.getElementById('stage'),S=[...document.querySelectorAll('.slide')],bar=document.getElementById('bar');
const q=new URLSearchParams(location.search),still=q.has('still');
if(still)document.body.classList.add('still');
let n=0,run=0;
const fit=()=>{const k=Math.min(innerWidth/1600,innerHeight/900);stage.style.transform='scale('+k+') translate(-50%,-50%)'};
addEventListener('resize',fit);fit();
const BN='০১২৩৪৫৬৭৮৯';
function count(el,token){
  const target=el.dataset.count,num=+[...target].map(c=>BN.indexOf(c)).filter(d=>d>=0).join('');
  const fmt=v=>String(Math.round(v)).replace(target.includes(',')?/\\B(?=(\\d{3})+$)/g:/$^/,',').replace(/\\d/g,d=>BN[d])+(target.endsWith('/-')?'/-':'');
  if(still||matchMedia('(prefers-reduced-motion:reduce)').matches){el.textContent=target;return}
  el.textContent=fmt(0);
  const start=performance.now()+el.dataset.delay*1000;
  (function tick(now){
    if(token!==run)return;
    const p=Math.min(1,Math.max(0,(now-start)/900));
    el.textContent=p<1?fmt(num*(1-Math.pow(1-p,3))):target;
    if(p<1)requestAnimationFrame(tick);
  })(performance.now());
}
function show(i){
  n=Math.max(0,Math.min(S.length-1,i));run++;
  S.forEach(s=>s.classList.remove('on'));
  void stage.offsetWidth;
  S[n].classList.add('on');
  S[n].querySelectorAll('[data-count]').forEach(e=>count(e,run));
  bar.style.width=(n+1)/S.length*100+'%';
  history.replaceState(null,'','#'+(n+1));
}
const full=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
addEventListener('keydown',e=>{
  if(['ArrowRight','ArrowDown','PageDown',' ','Enter'].includes(e.key)){e.preventDefault();if(n<S.length-1)show(n+1)}
  else if(['ArrowLeft','ArrowUp','PageUp','Backspace'].includes(e.key)){e.preventDefault();if(n>0)show(n-1)}
  else if(e.key==='Home')show(0);
  else if(e.key==='End')show(S.length-1);
  else if(e.key.toLowerCase()==='r')show(n);
  else if(e.key.toLowerCase()==='f')full();
});
let x0=null,swiped=false;
stage.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;swiped=false},{passive:true});
stage.addEventListener('touchend',e=>{const d=e.changedTouches[0].clientX-x0;if(Math.abs(d)>50){swiped=true;show(n+(d<0?1:-1))}});
stage.addEventListener('click',e=>{if(swiped){swiped=false;return}const r=stage.getBoundingClientRect();show(e.clientX<r.left+r.width*.25?n-1:n+1)});
// pointer tilts the 3D pieces
addEventListener('pointermove',e=>{
  stage.style.setProperty('--mx',(e.clientX/innerWidth-.5).toFixed(3));
  stage.style.setProperty('--my',(e.clientY/innerHeight-.5).toFixed(3));
});
// mug: a lit cylinder with the logo wrapped on both sides, swaying by itself and draggable
const logo=new Image();logo.src=A.logo;
const mug=document.querySelector('.mug');
if(mug){
  const g=mug.getContext('2d'),cx=440,R=330,top=130,bot=850,ry=58,D=420,TAU=Math.PI*2;
  const shade=(list)=>{const s=g.createLinearGradient(cx-R,0,cx+R,0);list.forEach(([o,c])=>s.addColorStop(o,c));return s};
  const body=shade([[0,'#b9c0c4'],[.12,'#e4e8ea'],[.36,'#fff'],[.62,'#f3f5f6'],[.88,'#d5dadd'],[1,'#aeb6ba']]);
  const light=shade([[0,'#b4bbc0'],[.12,'#e2e6e8'],[.36,'#fff'],[.62,'#f4f6f7'],[.88,'#d2d7da'],[1,'#a9b1b5']]);
  const inner=shade([[0,'#e8ebed'],[.5,'#b4bcc0'],[1,'#8f989d']]);
  const outline=()=>{g.beginPath();g.moveTo(cx-R,top);g.lineTo(cx-R,bot-30);g.bezierCurveTo(cx-R,bot+50,cx+R,bot+50,cx+R,bot-30);g.lineTo(cx+R,top);g.closePath()};
  const handle=a=>{
    const k=Math.sin(a),X=r=>cx+r*k;
    g.lineCap='round';
    for(const [w,c] of [[86,'#c3cacd'],[58,'#e9edef'],[16,'#fff']]){
      g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(X(R-20),285);g.bezierCurveTo(X(R+255),215,X(R+265),690,X(R-25),690);g.stroke();
    }
  };
  let spin=0,drag=null,t0=performance.now();
  const draw=phi=>{
    const a=Math.PI/2+phi,front=Math.cos(a)>0;
    g.clearRect(0,0,1100,1000);
    if(!front)handle(a);
    outline();g.fillStyle=body;g.fill();
    if(logo.complete&&logo.width){
      g.save();outline();g.clip();
      for(let x=cx-R;x<cx+R;x+=2){
        const t1=Math.asin((x-cx)/R),t2=Math.asin(Math.min(1,(x+2-cx)/R));
        for(const at of [phi,phi+Math.PI]){
          const off=Math.atan2(Math.sin((t1+t2)/2-at),Math.cos((t1+t2)/2-at)),u=(off*R+D/2)/D,du=(t2-t1)*R/D;
          if(u>=0&&u<1)g.drawImage(logo,u*logo.width,0,Math.min(du,1-u)*logo.width,logo.height,x,280+ry*Math.cos((t1+t2)/2),2.6,D);
        }
      }
      g.globalCompositeOperation='multiply';g.fillStyle=light;g.fillRect(cx-R,top,R*2,bot-top+90);
      g.restore();
    }
    g.beginPath();g.ellipse(cx,top,R,ry,0,0,TAU);g.fillStyle='#f7f9fa';g.fill();
    g.beginPath();g.ellipse(cx,top+4,R-18,ry-13,0,0,TAU);g.fillStyle=inner;g.fill();
    if(front)handle(a);
  };
  const loop=now=>{
    if(mug.closest('.slide').classList.contains('on'))draw(drag?spin:spin+(still?0:Math.sin((now-t0)/1500)*.85));
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  mug.addEventListener('pointerdown',e=>{drag={x:e.clientX,s:spin};mug.setPointerCapture(e.pointerId);t0=performance.now()});
  mug.addEventListener('pointermove',e=>{if(drag)spin=drag.s+(e.clientX-drag.x)/90});
  mug.addEventListener('pointerup',()=>{drag=null;t0=performance.now()});
  mug.addEventListener('click',e=>e.stopPropagation());
  mug.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
  mug.addEventListener('touchend',e=>e.stopPropagation());
}
document.fonts.ready.then(()=>show((+location.hash.slice(1)||1)-1));
</script>
</body>
</html>
`);
}





