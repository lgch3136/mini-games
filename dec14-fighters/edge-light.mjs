// Light the *inside* of each cel, never the space beyond it. The alpha and the
// destination rectangle stay unchanged, including split poses at the belt.
// A bounded cache keeps walking/neutral loops off the image readback path.
const pool=new Map(), ids=new WeakMap(), denied=new WeakSet();
let uid=0, pixels=0;
const tones={
  west:[255,195,101, 99,211,255],
  east:[255,224,140, 123,204,255],
  ivory:[168,242,255, 255,173,105],
  amber:[255,193,93, 144,220,245],
};
export function lightFrame(src,box,tone='west',sun=1) {
  if(denied.has(src))return null;
  if(!ids.has(src))ids.set(src,++uid);
  const key=ids.get(src)+':'+box.join(',')+':'+tone+':'+sun;
  const old=pool.get(key);
  if(old){pool.delete(key);pool.set(key,old);return old;}
  const W=Math.max(1,Math.round(box[2])),H=Math.max(1,Math.round(box[3]));
  if(W>900 || H>900)return null;
  const sheet=document.createElement('canvas');
  sheet.width=W;sheet.height=H;
  const c=sheet.getContext('2d',{willReadFrequently:true});
  let raw;
  try {
    c.drawImage(src,...box,0,0,W,H);
    raw=c.getImageData(0,0,W,H);
  } catch {denied.add(src);return null;}
  const d=raw.data, p=new Uint8ClampedArray(d), lamp=tones[tone];
  const R=Math.max(1,Math.round(H*.012)), P=4*W;
  const nearSky=(tone==='ivory'||tone==='amber');
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const i=y*P+x*4;
    if(!p[i+3]) continue;
    const a=p[i+3], lx=x+sun*R, rx=x-sun*R;
    const side=lx<0||lx>=W?1:1-p[i+4*sun*R+3]/255;
    const sky=y<R?1:1-p[i-P*R+3]/255;
    const high=lx<0||lx>=W||y<R?1:1-p[i+4*sun*R-P*R+3]/255;
    const reverse=rx<0||rx>=W?1:1-p[i-4*sun*R+3]/255;
    const rim=Math.min(.84,(.38*side+.37*sky+.43*high))*(.45+.55*a/255);
    const bounce=(1-rim)*reverse*.41;
    const value=(p[i]+p[i+1]*2+p[i+2])*.25;
    const keyLight=nearSky?.89:1;
    for(let k=0;k<3;k++){
      const j=i+k,v=p[j];
      const err=(x>0&&x+1<W&&y>0&&y+1<H)?
        v-(p[j-4]+p[j+4]+p[j-P]+p[j+P])*.25:0;
      const crisp=v+Math.max(-15,Math.min(err*.65,17))+(v-value)*.135;
      const c=(crisp-56)*1.095+60+(k===2?2:0);
      d[j]=c+(lamp[k]-c)*rim*keyLight+(lamp[k+3]-c)*bounce;
    }
  }
  c.putImageData(raw,0,0);
  pool.set(key,sheet);pixels+=W*H;
  while(pixels>4200000 && pool.size>1) {
    const first=pool.keys().next().value, drop=pool.get(first);
    pixels-=drop.width*drop.height;
    pool.delete(first);
  }
  return sheet;
}
export function spot(c,x,y,w,h,stops,blend='source-over'){
  c.save();c.translate(x,y);c.scale(w,h);c.globalCompositeOperation=blend;
  const g=c.createRadialGradient(0,0,0,0,0,1);
  for(const [i,col] of stops) g.addColorStop(i,col);
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
export function rng(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
