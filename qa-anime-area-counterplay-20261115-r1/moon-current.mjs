// A transparent foreground for the built environment. Sky, orbit and floor share a light direction.
const hues=[32,192,263,42,12,211,195],tau=2*Math.PI;
const smooth=x=>x*x*(3-2*x);
export function moonCurrent(ctx){
  let colour=hues[0],from=colour,to=colour,change=1,hero=0,cast="",flash=0,charge=0,impact=0;
  const wave=(x,t,i)=>.28+.065*Math.sin(4.4*x+t*.29+i*.38)+.042*Math.sin(9*x-t*.21+i*.22)+i*.016;
  function select(id){
    if(id===hero)return;hero=id;from=colour;to=from+(((hues[id]??38)-from+540)%360-180);change=0;flash=1;
  }
  function paint(w,h,pivot,time,delta,phase,still=false){
    const narrow=pivot===.5,cx=w*pivot,cy=h*(narrow?.41:.43),r=Math.min(h*.505,w*(narrow?.53:.37));
    const dt=still?0:Math.min(.12,Math.max(0,delta)),t=still?2.7:time;
    change=still?1:Math.min(1,change+dt*1.7);colour=from+(to-from)*smooth(change);
    if(phase!==cast){cast=phase;if(phase==="release"||phase==="contact"||phase==="block")impact=1;}
    flash*=Math.exp(-dt*2.4);impact*=Math.exp(-dt*3.6);
    charge+=((phase==="windup"||phase==="charge"?1:0)-charge)*(1-Math.exp(-dt*6));
    const energy=still?0:.34*flash+.38*impact+.18*charge;
    const c=ctx,ink=(hue,alpha,l=75)=>"hsla("+hue+",72%,"+l+"%,"+alpha+")";
    c.clearRect(0,0,w,h);c.save();c.globalCompositeOperation="screen";
    // Twisted luminous silk across the upper gallery; no per-pixel blur pass.
    for(let j=0;j<5;j++){
      const hue=j&1?(colour+24):191+j*9,low=.058+j*.008+energy*.08;
      const g=c.createLinearGradient(cx-r*.98,0,cx+r*1.17,0);
      g.addColorStop(0,ink(hue,0));g.addColorStop(.22,ink(hue,low*.70));g.addColorStop(.46,ink(hue,low*2.05));g.addColorStop(.70,ink(hue,low));g.addColorStop(1,ink(hue,0));
      c.fillStyle=g;c.beginPath();
      const at=(u,upper)=>{const x=cx+r*(-1.25+2.62*u),width=h*(.018+.078*Math.sin(Math.PI*u)**2)*(.67+.33*Math.cos(7*u+t*.35+j));return [x,h*wave(u,t,j)-(upper?width:0)];};
      for(let i=0;i<=38;i++){let p=at(i/38,false);if(i===0)c.moveTo(...p);else c.lineTo(...p);}
      for(let i=38;i>=0;i--)c.lineTo(...at(i/38,true));c.closePath();c.fill();
      c.beginPath();for(let i=0;i<=38;i++){const p=at(i/38,false);if(!i)c.moveTo(...p);else c.lineTo(...p);}
      c.strokeStyle=g;c.lineWidth=.9+j*.22;c.stroke();
    }
    // Moving caustic on the stone and narrow cross-light from the same source.
    const sweep=.5+.5*Math.sin(t*.42),source=cx+r*(-.98+1.62*sweep),foot=h*.852;
    const beam=c.createLinearGradient(source,h*.05,cx,foot);
    beam.addColorStop(0,ink(colour,.010));beam.addColorStop(.38,ink(colour,.079+energy*.08));beam.addColorStop(1,ink(192,.012));
    c.fillStyle=beam;c.beginPath();c.moveTo(source-r*.07,0);c.lineTo(source+r*.075,0);c.lineTo(cx+r*.57,foot);c.lineTo(cx-r*.35,foot);c.fill();
    c.save();c.translate(cx+(source-cx)*.24,foot+h*.025);c.scale(1,.13);
    const pool=c.createRadialGradient(0,0,0,0,0,r*.98);
    pool.addColorStop(0,ink(colour,.28+energy*.32,80));pool.addColorStop(.35,ink(182,.14));pool.addColorStop(1,ink(202,0));c.fillStyle=pool;c.fillRect(-r,-r,2*r,2*r);c.restore();
    for(let i=0;i<3;i++){
      const a=t*(i===1?-.14:.105)+i*2.15,rad=r*(.89+i*.057);
      c.strokeStyle=ink(i===1?colour:184,.33+energy*.45);c.lineWidth=i===1?1.7:1;
      c.beginPath();c.arc(cx,cy,rad,a,a+.42+i*.12);c.stroke();
      const px=cx+Math.cos(a)*rad,py=cy+Math.sin(a)*rad;
      c.fillStyle=ink(colour,.94,88);c.beginPath();c.moveTo(px,py-3.4);c.lineTo(px+2.3,py);c.lineTo(px,py+3.4);c.lineTo(px-2.3,py);c.closePath();c.fill();
    }
    for(let i=0;i<22;i++){
      const a=i*2.39996+t*(i%2?.038:-.018),rr=r*(.46+((i*37)%71)/91),x=cx+rr*Math.cos(a),y=cy+rr*.89*Math.sin(a);
      const k=(.5+.5*Math.sin(t*1.12+i*1.7))**2;
      c.fillStyle=ink(i%3?colour:186,.18+k*.68,88);c.fillRect(x-1.7*k,y-.55,1+3.4*k,1.1);
      if(i%4===0)c.fillRect(x-.53,y-2.4*k,1.05,1+4*k);
    }
    c.restore();
  }
  return {select,paint};
}
