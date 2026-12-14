import sharp from 'sharp';import fs from 'fs';
const uri=(b,m)=>`data:${m};base64,${b.toString('base64')}`;
const webp=async(p,o={},q=88)=>{let s=sharp(p);if(o.extract)s=s.extract(o.extract);if(o.resize)s=s.resize(o.resize);return uri(await s.webp({quality:q}).toBuffer(),'image/webp')};
const A={
 teacher:await webp('work/teacher_t.png',{resize:{height:1200}}),
 logo:await webp('work/mnemonic.png',{resize:{height:800}}),
 bag:await webp('work/gift_bag.png'),tee:await webp('work/gift_tee.png'),
 notebook:await webp('work/gift_notebook.png',{resize:{height:900}}),
 pen:await webp('work/gift_pen.png',{resize:{width:1400}}),
 class1:await webp('work/class1.png',{resize:{height:1600}},82),class2:await webp('work/class2.png',{resize:{height:1600}},82),
 cta_wa:uri(fs.readFileSync('work/m_image5.svg'),'image/svg+xml'),cta_web:uri(fs.readFileSync('work/m_image4.svg'),'image/svg+xml'),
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
const F=process.env.LOCALAPPDATA+'/Microsoft/Windows/Fonts/';
const font=n=>uri(fs.readFileSync(F+n),'font/ttf');
const html=fs.readFileSync('web.html','utf8')
 .replace('__FONT_BI__',()=>font('Li Ador Noirrit Bold Italic.ttf')).replace('__FONT_B__',()=>font('Li Ador Noirrit Bold.ttf'))
 .replace('__BOARD__',()=>uri(fs.readFileSync('work/board.jpg'),'image/jpeg')).replace('__ASSETS__',()=>JSON.stringify(A));
fs.writeFileSync(process.argv[2],html);
console.log((html.length/1e6).toFixed(1)+' MB');
