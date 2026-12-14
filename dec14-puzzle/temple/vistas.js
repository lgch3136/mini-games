/* Canvas2D fallback. Match the 3D game’s stone masks, warm hurdles, blue
   lintels and amber lamps. Canvas coordinates refer to the original projection. */
const art=new Image();art.src="sunpalace.webp";
export function vista(ctx,w,h,phase) {
  if(!art.naturalWidth)return;
  const scale=Math.max(w/art.naturalWidth,h/art.naturalHeight),dw=art.naturalWidth*scale;
  ctx.drawImage(art,(w-dw)*.5,0,dw,art.naturalHeight*scale);
  const haze=ctx.createLinearGradient(0,0,0,h);
  haze.addColorStop(0,["#13273510","#0a353864","#102633ec"][phase]);
  haze.addColorStop(.4,["#05213044","#113b4980","#092134aa"][phase]);
  haze.addColorStop(1,"#0518227d");ctx.fillStyle=haze;ctx.fillRect(0,0,w,h);
}
function r(c,k,x,y,w,h){c.fillStyle=k;c.fillRect(x,y,w,h)}
function disk(c,k,x,y,a,b=a){ c.beginPath();c.fillStyle=k;c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill()}
function stroke(c,color,width,...pts){
  c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.lineCap='round';c.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.stroke()
}
function poly(c,k,...pts){
  c.beginPath();c.fillStyle=k;c.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fill()
}
export function lamps(c,x,y,u,n,t,side){
  c.save();c.translate(x,y);c.scale(u*side,u);
  const edge='#183b40',sand='#d5a66c',gold='#f8c364',tall=n%3===0;
  if(tall){
    r(c,edge,-.18,-1.25,.36,1.25);r(c,'#876441',-.13,-1.24,.24,1.14);
    r(c,sand,-.13,-1.2,.085,1.18);r(c,edge,-.27,-1.34,.56,.15);
    r(c,gold,-.27,-1.34,.56,.045);
    r(c,'#a52724',.025,-1.15,.25,.55);poly(c,'#a52724',.025,-.6,.275,-.6,.15,-.5);
    poly(c,gold,.15,-1.02,.225,-.9,.15,-.78,.075,-.9);
    disk(c,edge,0,-1.43,.19);disk(c,gold,0,-1.43,.15);disk(c,'#f28437',0,-1.43,.09);
    for(let j=0;j<8;j++){
      c.save();c.translate(0,-1.43);c.rotate(j*Math.PI/4);
      poly(c,gold,-.04,-.18,.04,-.18,0,-.27);c.restore()
    }
  }else{
    r(c,edge,-.095,-.51,.19,.6);r(c,sand,-.07,-.43,.045,.47);
    r(c,edge,-.15,-.56,.30,.13);r(c,gold,-.13,-.55,.26,.041);
    const s=Math.sin(t*6+n)*.07;
    poly(c,'#ee5519',-.12,-.55,-.11,-.69,s,-.89,.12,-.61,.10,-.55);
    disk(c,'#ffdd59',0,-.63,.067,.1)
  }
  c.restore()
}
export function stone(c,x,y,u){
  c.save();c.translate(x,y);c.scale(u,u);
  const edge='#0e333b',gold='#efb960';
  disk(c,'#23190e55',.12,.015,1.04,.17);
  r(c,edge,-1,-1.31,2,1.31);
  r(c,'#306668',-.92,-1.18,1.84,1.04);r(c,'#204451',-.65,-1.12,1.3,.94);
  r(c,'#175757',-1.04,-1.34,2.08,.19);r(c,gold,-1.01,-1.33,2.02,.045);
  for(let s of [-1,1]){
    c.save();c.scale(s,1);r(c,'#45807a',.72,-1.11,.13,.94);
    r(c,gold,.72,-.91,.13,.19);r(c,'#0d222e',.06,-.79,.49,.17);
    stroke(c,'#ff804a',.072,.14,-.68,.47,-.74);
    stroke(c,'#73a590',.116,.05,-.82,.54,-.94);
    r(c,'#346369',.43,-.56,.12,.27);c.restore()
  }
  poly(c,gold,0,-1.26,.14,-1.13,0,-.99,-.14,-1.13);
  r(c,gold,-.08,-.745,.16,.28);
  for(let k=-1;k<=1;k++)r(c,'#93aa87',k*.19-.058,-.41,.115,.12);
  c.restore()
}
export function ranger(c,x,body,u,slide,gait){
  c.save();c.translate(x,body);c.scale(u,u);c.rotate(slide*-.47);
  const dark='#1f2c3b',clay='#b96128',copper='#ffc061';
  disk(c,dark,0,-.05,.39,.55);disk(c,'#13877e',0,-.096,.35,.45);
  for(let s of [-1,1]){
    let y=.16+s*Math.sin(gait)*.22;
    stroke(c,dark,.24,.24*s,-.2,.5*s,y);
    stroke(c,'#29a78d',.17,.24*s,-.2,.45*s,y-.014);
    disk(c,'#eeba7a',s*.49,y+.015,.098)
  }
  r(c,dark,-.299,-.30,.598,.61);r(c,clay,-.25,-.265,.5,.53);
  r(c,copper,-.247,-.26,.49,.19);r(c,'#ffe399',-.05,-.13,.1,.16);
  disk(c,dark,0,-.63,.39,.37);disk(c,'#265159',0,-.67,.34,.30);
  disk(c,'#426470',0,-.77,.27,.14);r(c,'#ffc251',-.36,-.52,.72,.08);
  const s=Math.sin(gait*1.5)*.1;
  poly(c,'#e9882e',.17,-.47,.38,-.42,.60+s,-.14,.69+s,.24,.47+s,.02,.39,-.17);
  c.restore()
}
