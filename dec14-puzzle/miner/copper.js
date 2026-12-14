/* 铜峡晶井. Only paint from the current state; this layer never owns aim,
   item radius, the first-contact ray, the hatch clock or the grab result. */
const Copper=(()=>{
  const background=new Image(), plate=document.createElement('canvas');
  background.src='coppermine.webp';
  const circle=Math.PI*2;
  let token='';
  function rect(c,k,x,y,w,h){c.fillStyle=k;c.fillRect(x,y,w,h)}
  function ellipse(c,k,x,y,a,b=a){c.beginPath();c.fillStyle=k;c.ellipse(x,y,a,b,0,0,circle);c.fill()}
  function halo(c,x,y,size,k){let g=c.createRadialGradient(x,y,0,x,y,size);g.addColorStop(0,k+'aa');g.addColorStop(1,k+'00');ellipse(c,g,x,y,size)}
  function quad(c,k,pts,stroke=false,w=1){
    c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let j=2;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1]);
    if(stroke){c.strokeStyle=k;c.lineWidth=w;c.stroke()}
    else {c.closePath();c.fillStyle=k;c.fill()}
  }
  function glint(c,x,y,r){
    c.save();c.translate(x,y);
    quad(c,'#e1ffff',[-.15*r,-.15*r,0,-r,.15*r,-.15*r,r,0,.15*r,.15*r,0,r,-.15*r,.15*r,-r,0]);
    c.restore()
  }
  function paint(c,w,h,t){
    if(!background.naturalWidth)return false;
    let key=[c.canvas.width,c.canvas.height,w,h].join(',');
    if(token!==key){
      token=key;
      // Two slices keep the trestle pinned under the miner even if W/H changes.
      plate.width=c.canvas.width;plate.height=c.canvas.height;
      let u=plate.getContext('2d');u.scale(plate.width/w,plate.height/h);
      let top=Math.min(96,h*.18);
      let srcY=background.naturalHeight*.118;
      u.drawImage(background,0,0,background.naturalWidth,srcY,0,0,w,top+.5);
      u.drawImage(background,0,srcY,background.naturalWidth,background.naturalHeight-srcY,0,top,w,h-top);
      let g=u.createLinearGradient(0,0,w*.5,0);
      g.addColorStop(0,'#0f0912c9');g.addColorStop(.66,'#1f1218c1');g.addColorStop(1,'#2b170f07');rect(u,g,0,0,w*.5,top+5);
      g=u.createLinearGradient(0,top,0,h);g.addColorStop(0,'#100c1620');g.addColorStop(.51,'#02101720');g.addColorStop(.8,'#032c3d24');g.addColorStop(1,'#0424359e');rect(u,g,0,top,w,h-top);
      // Bolted lower rail and braided lift support: part of the scenery, above the field of play.
      const x=w/2;
      rect(u,'#210e18',x-53,86,106,8);rect(u,'#ed9c4c',x-54,85,108,2.7);
      for(let j=0;j<5;j++){
        const a=x-52+j*21;
        rect(u,'#8d4531',a,88,20,6);rect(u,'#623022',a,92,20,2);
        ellipse(u,'#efcf8b',a+4,90,1.5)
      }
      halo(u,x,49,42,'#ffd57f');
    }
    c.drawImage(plate,0,0,w,h);
    c.save();c.globalCompositeOperation='screen';
    for(let j=0;j<32;j++){
      const x=(j*271+110)%(w-46)+23+Math.sin(t*.73+j)*7;
      const y=h-((j*143+t*(j%4+4))%(h-110));
      c.globalAlpha=.38+Math.sin(j+t*1.4)*.24;
      if(j%3===0)halo(c,x,y,6,y>h*.62?'#48f7ff':'#ff9216');
      ellipse(c,y>h*.62?'#86f1f7':'#ffe6a2',x,y,j%3===0?1.3:.8)
    }
    c.globalAlpha=.42+.18*Math.cos(t*2);halo(c,w*.14,86+.223*(h-86),32,'#fa8b20');
    c.restore();return true
  }
  function claw(c,closed,t){
    c.save();
    halo(c,0,10,29,closed?'#89ffeb':'#fac856');
    rect(c,'#471e12',-5,-5,10,13);
    for(let n=-5;n<=6;n+=4){rect(c,'#eba847',-4,n,8,2);rect(c,'#ffedb3',-3,n,4,1)}
    c.restore()
  }
  function light(c,closed){
    c.save();
    ellipse(c,'#182334',0,5,4.2);ellipse(c,closed?'#57ffe1':'#ffc859',0,5,3.2);ellipse(c,'#fffad0',-.9,4.3,1.3);
    c.restore()
  }
  function arch(c,x,y,phase,t){
    // The steel shutter and bulbs bracket, but never cover, the actual gem.
    c.save();c.translate(x,y);
    const open=phase==='open',closed=phase==='closed';
    let lamp=closed?'#c37d51':open?'#88ffee':phase==='secured'?'#aeff8c':'#56bcff';
    if(!closed){c.globalAlpha=open?.75+Math.sin(t*11)*.2:.57;halo(c,0,0,70,lamp);c.globalAlpha=1}
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      const edge=[31,22,31,-15,20,-28,6,-31,0,-31];
      quad(c,'#0c1c2c',edge,true,8);quad(c,'#4a667e',edge,true,5);quad(c,lamp,edge,true,1.4);
      for(let j of [0,16]){
        rect(c,'#0a2230',27,j-3,9,6);rect(c,lamp,28,j-2,7,3);rect(c,'#e8ffff',29,j-2,3,1)
      }
      rect(c,'#0e1b27',25,18,12,6);
      rect(c,'#8397a2',26,18,10,3);
      c.restore()
    }
    for(let j=-1;j<=1;j++)ellipse(c,lamp,j*9,-31,2);
    c.restore()
  }
  function ore(c,e,t){
    if(e.kind==='letter')return;
    c.save();
    const r=e.r;
    if(e.kind==='diamond'){
      c.globalAlpha=.65+.12*Math.sin(t*3);
      halo(c,0,0,41,'#30d8ff');
    }else if(e.kind==='gold'){
      halo(c,0,0,r*1.7,'#feb02c');ellipse(c,'#080713a8',0,r*.77,r,.24*r)
    }else if(e.kind==='rock'){
      ellipse(c,'#060b1294',0,r*.83,r*.99,.25*r);
      if(e.layer==='barrier')halo(c,0,0,r*1.85,'#ff7133')
    }
    c.restore()
  }
  function mount(c,e,t){
    if(e.kind==='diamond'){
      const r=.5+.5*Math.sin(t*4.4);
      glint(c,11,-11,3+6*r);glint(c,-15,2,3.5-2*r)
    }
    if(e.layer!=='barrier')return;
    // Mechanical cheek plates and wear marks distinguish the barrier rock from cash ores.
    const r=e.r; c.save();c.scale(r/24,r/24);
    for(let j of [-1,1]){
      c.save();c.scale(j,1);
      const face=[10,16,18,4,20,-3,25,3,20,15,14,21];
      quad(c,'#1b1924',face);quad(c,'#e67d27',[11,16,19,4,20,1,23,4,18,14,14,19]);
      quad(c,'#ffe982',[12,15,19,4,20,1],true,1.5);
      for(const v of [0,5])quad(c,'#4f2926',[13+v*.55,12-v,18+v*.55,14-v,19+v*.55,12-v,14+v*.55,10-v]);
      ellipse(c,'#f8ce85',14,16.3,1.6);
      c.restore()
    }
    quad(c,'#34151e',[-9,3,0,-11,9,3,0,13]);quad(c,'#f5ae43',[-7,3,0,-8,7,3,0,11]);
    rect(c,'#542e28',-1.4,-3,2.8,6);ellipse(c,'#542e28',0,6,1.45);c.restore()
  }
  function floor(c,w,y){
    c.save();c.translate(0,y);
    for(const face of [0,1]){
      const x=face?w-105:106,k=face?'#93f7fb':'#ffcf81',yc=face?17:-18;
      let a=face?w/2+65:32,b=face?w-32:w/2-65;
      c.globalAlpha=.45;quad(c,k,[a,0,b,0],true,1.3);c.globalAlpha=1;
      quad(c,k,[a,0,a+5,-3,a+5,3]);quad(c,k,[b,0,b-5,-3,b-5,3]);
      const l=face?25:38;
      quad(c,'#0c1b28e5',[x-l,yc-11,x+l,yc-11,x+l+6,yc,x+l,yc+11,x-l,yc+11,x-l-6,yc]);
      rect(c,k,x-l+1,face?yc-11:yc+10,2*l-2,1);
      c.fillStyle=k;c.textAlign='center';c.textBaseline='middle';c.fillText(face?'深井':'浅层侧脉',x,yc-.5)
    }
    c.restore()
  }
  return {paint,claw,light,arch,ore,mount,floor}
})();
