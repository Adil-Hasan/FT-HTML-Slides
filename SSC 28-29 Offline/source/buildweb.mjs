import sharp from 'sharp';import fs from 'fs';
const uri=(b,m)=>`data:${m};base64,${b.toString('base64')}`;
const webp=async(p,o={},q=88)=>{let s=sharp(p);if(o.extract)s=s.extract(o.extract);if(o.resize)s=s.resize(o.resize);return uri(await s.webp({quality:q}).toBuffer(),'image/webp')};
const A={
 teacher:await webp('work/teacher_t.png',{resize:{height:1200}}),
 logo:await webp('work/mnemonic.png',{resize:{height:800}}),
 bag:await webp('work/gift_bag.png'),tee:await webp('work/gift_tee.png'),
 notebook:await webp('work/gift_notebook.png',{resize:{height:900}}),
 pen:await webp('work/gift_pen.png',{resize:{width:1400}}),
 class1:await webp('work/class1.png',{resize:{height:1600}},82),class2:await webp('work/class2.png',{resize:{height:1600}},82),class3:await webp('work/class3.png',{},82),
 cta_call:uri(fs.readFileSync('work/cta_call.svg'),'image/svg+xml'),cta_web:uri(fs.readFileSync('work/m_image4.svg'),'image/svg+xml'),
};
// horizontal logo for dark backgrounds is the same artwork (the mark carries its own white disc)
const disc=Buffer.from('<svg width="360" height="360"><circle cx="180" cy="180" r="170" fill="#fff"/></svg>');
const hm=await sharp('work/hlogo.png').metadata(), d=hm.height;
A.hlogo_w=uri(await sharp('work/hlogo.png').composite([{input:await sharp(disc).resize(d,d).png().toBuffer(),left:0,top:0,blend:'dest-over'}]).webp({quality:92}).toBuffer(),'image/webp');
const inset={left:22,top:22,width:1356,height:1756};
for(const n of ['front','phy','bio']){
 A['cover_'+n]=await webp(`work/c_${n}.png`,{extract:n==='front'?undefined:inset,resize:{height:800}});
 A['spine_'+n]=await webp(`work/s_${n}.png`,{resize:{height:800}});
}
// flip book (rendered by bookpages.mjs): covers, the pages, a blank page if needed so the back cover is a leaf's back
// flip books (rendered by bookpages.mjs); a cover face that wasn't rendered stays a blank page
const BOOKS=['chem','bio'].map(id=>{
  const BK=`work/book_${id}/`,info=JSON.parse(fs.readFileSync(BK+'book.json','utf8'));
  const face=f=>fs.existsSync(BK+f)?uri(fs.readFileSync(BK+f),'image/webp'):null;
  const faces=[face('cover_front.webp'),face('cover_inside_front.webp')];
  for(let n=1;n<=info.pages;n++)faces.push(face(`p${String(n).padStart(3,'0')}.webp`));
  if(info.pages%2)faces.push(null);
  faces.push(face('cover_inside_back.webp'),face('cover_back.webp'));
  return{...info,faces};
});
const F=process.env.LOCALAPPDATA+'/Microsoft/Windows/Fonts/';
const font=n=>uri(fs.readFileSync(F+n),'font/ttf');
const html=fs.readFileSync('web.html','utf8')
 .replace('__FONT_BI__',()=>font('Li Ador Noirrit Bold Italic.ttf')).replace('__FONT_B__',()=>font('Li Ador Noirrit Bold.ttf'))
 .replace('__BOARD__',()=>uri(fs.readFileSync('work/board.jpg'),'image/jpeg')).replace('__ASSETS__',()=>JSON.stringify(A)).replace('__BOOKS__',()=>JSON.stringify(BOOKS));
fs.writeFileSync(process.argv[2],html);
console.log((html.length/1e6).toFixed(1)+' MB');
