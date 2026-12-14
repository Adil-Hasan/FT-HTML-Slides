import sharp from 'sharp';
import {createCanvas, loadImage, GlobalFonts} from '@napi-rs/canvas';
import fs from 'fs';

const F = process.env.LOCALAPPDATA + '/Microsoft/Windows/Fonts/';
GlobalFonts.registerFromPath(F + 'Li Ador Noirrit Bold.ttf', 'Ador');

// spines for physics / biology, in the style of the chemistry spine
const chemSpine = await loadImage(fs.readFileSync('work/c_spine.png'));
const SW = chemSpine.width, SH = chemSpine.height;
for (const [n, title, dark, main] of [['phy','পদার্থবিজ্ঞান','#173a73','#1d6fc4'], ['bio','জীববিজ্ঞান','#063b2c','#0a9447']]) {
  const c = createCanvas(SW, SH), g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0,0,SW,SH);
  g.fillStyle = dark; g.fillRect(0,0,SW,SH*.03);
  g.fillStyle = main; g.fillRect(0,SH*.04,SW,SH*.009);
  const y = SH*.8;
  g.fillStyle = dark; g.beginPath(); g.moveTo(0,y); g.lineTo(SW/2,y+SH*.04); g.lineTo(SW,y); g.lineTo(SW,SH); g.lineTo(0,SH); g.fill();
  g.strokeStyle = main; g.lineWidth = SH*.009; g.beginPath(); g.moveTo(0,y-SH*.012); g.lineTo(SW/2,y+SH*.028); g.lineTo(SW,y-SH*.012); g.stroke();
  // publisher badge copied from the chemistry spine
  g.drawImage(chemSpine, SW*.1, SH*.855, SW*.8, SH*.11, SW*.1, SH*.855, SW*.8, SH*.11);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.save(); g.translate(SW/2, SH*.25); g.rotate(Math.PI/2);
  g.fillStyle = main; g.font = `${SW*.4}px Ador`; g.fillText('নবম-দশম শ্রেণি   ' + title, 0, 0); g.restore();
  g.fillStyle = dark; g.fillRect(SW*.29, SH*.47, SW*.42, SH*.25);
  g.save(); g.translate(SW/2, SH*.595); g.rotate(Math.PI/2);
  g.fillStyle = '#fff'; g.font = `${SW*.28}px Ador`; g.fillText('ফাহাদ স্যার', 0, 0); g.restore();
  fs.writeFileSync(`work/s_${n}.png`, c.toBuffer('image/png'));
}
fs.copyFileSync('work/c_spine.png', 'work/s_front.png');

// perspective warp
function solve(A, b) {
  const n = b.length;
  for (let i=0;i<n;i++) {
    let p=i; for (let r=i+1;r<n;r++) if (Math.abs(A[r][i])>Math.abs(A[p][i])) p=r;
    [A[i],A[p]]=[A[p],A[i]]; [b[i],b[p]]=[b[p],b[i]];
    for (let r=i+1;r<n;r++) { const f=A[r][i]/A[i][i]; for (let k=i;k<n;k++) A[r][k]-=f*A[i][k]; b[r]-=f*b[i]; }
  }
  const x=Array(n);
  for (let i=n-1;i>=0;i--) { let s=b[i]; for (let k=i+1;k<n;k++) s-=A[i][k]*x[k]; x[i]=s/A[i][i]; }
  return x;
}
function homography(quad, w, h) { // destination quad -> source rect
  const src=[[0,0],[w,0],[w,h],[0,h]], A=[], b=[];
  quad.forEach(([x,y],i)=>{ const [u,v]=src[i];
    A.push([x,y,1,0,0,0,-u*x,-u*y]); b.push(u);
    A.push([0,0,0,x,y,1,-v*x,-v*y]); b.push(v); });
  return solve(A,b);
}
function warp(out, W, src, quad, shade) {
  const {data, info:{width:w, height:h}} = src;
  const m = homography(quad, w, h);
  const xs=quad.map(p=>p[0]), ys=quad.map(p=>p[1]);
  for (let y=Math.min(...ys); y<Math.max(...ys); y++) for (let x=Math.min(...xs); x<Math.max(...xs); x++) {
    const d = m[6]*(x+.5)+m[7]*(y+.5)+1;
    const u = (m[0]*(x+.5)+m[1]*(y+.5)+m[2])/d, v = (m[3]*(x+.5)+m[4]*(y+.5)+m[5])/d;
    if (u<0||v<0||u>=w||v>=h) continue;
    const s=((v|0)*w+(u|0))*4, o=(y*W+x)*4, k=shade(u/w, v/h);
    for (let c=0;c<3;c++) out[o+c]=Math.min(255, data[s+c]*k[0]+k[1]);
    out[o+3]=255;
  }
}
const W=2040, H=2560;
for (const n of ['front','phy','bio']) {
  let f = sharp(`work/c_${n}.png`);
  if (n !== 'front') f = f.extract({left:22, top:22, width:1356, height:1800-44}); // drop the thumbnail's rounded border
  const front = await f.resize(1700, 2200, {fit:'fill'}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const spine = await sharp(`work/s_${n}.png`).resize(230, 2200, {fit:'fill'}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const out = Buffer.alloc(W*H*4);
  warp(out, W, spine, [[40,190],[260,80],[260,2480],[40,2370]], (u)=>[.62+.12*u, 0]);
  warp(out, W, front, [[260,80],[2000,200],[2000,2360],[260,2480]], (u)=>{
    if (u>.028 && u<.036) return [.86,0];       // hinge groove
    if (u>=.036 && u<.044) return [1,18];
    return [1.0-.09*u, u<.006?60:0];            // edge highlight, falloff
  });
  await sharp(out, {raw:{width:W, height:H, channels:4}}).resize(765, 960).png().toFile(`work/book_${n}.png`);
}

await sharp('work/teacher.png').trim({background:{r:0,g:0,b:0,alpha:0}, threshold:5}).resize({height:1500}).png().toFile('work/teacher_t.png');
console.log(await sharp('work/teacher_t.png').metadata().then(m=>[m.width,m.height]));
