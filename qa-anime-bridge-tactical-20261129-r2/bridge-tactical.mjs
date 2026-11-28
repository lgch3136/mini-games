// The tactical view only consumes the engine's observed battle. It does not advance
// time, change collision, or know the location of enemies hidden by the fog.
export function tacticalProjection(cx,cz,s,w,h){
  return {
    point:(x,z)=>({x:w/2+(x-cx)*s,y:h*.51+(z-cz)*s}),
    ground:(x,y)=>({x:cx+(x-w/2)/s,z:cz+(y-h*.51)/s})
  };
}
export function tacticalRenderer(canvas,{map,observe,select,area,pins,visibility}){
  const g=canvas.getContext('2d',{alpha:false}); if(!g)throw Error('Canvas 2D unavailable');
  const overlay=document.getElementById('bridge-pins');
  const {routes,streams,bridgePlan,bridgeX,bridgeZ,rushes,extent}=map;
  const W=document.createElement('canvas'); W.width=W.height=1200;
  const land=W.getContext('2d'), S=W.width/(extent*2);
  land.setTransform(S,0,0,S,W.width/2,W.height/2);
  const route=(path,color,width,ctx=land)=>{
    ctx.beginPath();path.points.forEach(({x,z},i)=>i?ctx.lineTo(x,z):ctx.moveTo(x,z));
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();
  };
  land.fillStyle='#243b37';land.fillRect(-extent,-extent,extent*2,extent*2);
  let seed=842024;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
  for(let i=0;i<3500;i++){
    land.fillStyle=i%3===0?'#abc8990d':'#040f1510';
    const x=(rand()*2-1)*extent,z=(rand()*2-1)*extent;
    land.beginPath();land.ellipse(x,z,.12+rand()*.77,.04+rand()*.31,rand()*6.28,0,6.29);land.fill();
  }
  for(const line of routes){route(line,'#101e20',4.5);route(line,'#857b60',3.9);route(line,'#52584b',3.55);}
  route(streams,'#425652',5.05);route(streams,'#122e40',4.65);route(streams,'#285568',3.96);
  land.setLineDash([.22,.47]);route(streams,'#81c1bd48',.1);land.setLineDash([]);
  const tile=(s0,s1,t0,t1,color)=>{
    land.fillStyle=color;land.beginPath();
    [[s0,t0],[s1,t0],[s1,t1],[s0,t1]].forEach(([s,t],i)=>land[i?'lineTo':'moveTo'](bridgeX(s,t),bridgeZ(s,t)));
    land.closePath();land.fill();
  };
  const {end,railT}=bridgePlan;
  tile(-end,end,-railT-.13,railT+.13,'#212d30');
  tile(-end,end,-railT,railT,'#999070');
  for(let i=-4.85;i<4.9;i+=.34)tile(i,i+.29,-railT+.14,railT-.14,'#625e52');
  tile(-4.7,4.7,-railT,-railT+.14,'#d8bf82');tile(-4.7,4.7,railT-.14,railT,'#d8bf82');
  for(const r of rushes){
    land.fillStyle='#182d27';land.beginPath();land.ellipse(r.x,r.z,r.rx,r.rz,0,0,6.29);land.fill();
    for(let i=0;i<24;i++){const u=rand()*6.29,v=Math.sqrt(rand());const x=r.x+Math.cos(u)*r.rx*v,z=r.z+Math.sin(u)*r.rz*v;
      land.fillStyle=i%3?'#446a4a':'#678058';land.fillRect(x,z-.17,.055,.29);}
  }
  const veil=document.createElement('canvas'),mask=veil.getContext('2d');
  let lastField=null,lastVersion=-1,ink=null;
  let w=0,h=0,dpr=1,tier=0,scout=null,wide=false,centre=null,projection=null,scale=1,last=[],mark=null,aiming=null,after=null,calls=0,t=0;
  const resize=()=>{
    const box=canvas.getBoundingClientRect();
    w=box.width||innerWidth;h=box.height||innerHeight;
    dpr=Math.min(tier===0?1:tier===1?1.5:2,window.devicePixelRatio||1);
    const pw=Math.round(w*dpr),ph=Math.round(h*dpr);
    if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}
  };
  resize();
  const team=u=>u.team===0?'#67e3f4':u.team===1?'#ff916d':'#e5d67d';
  function ellipse(x,y,r,ratio,color,line){g.beginPath();g.ellipse(x,y,r,r*ratio,0,0,6.29);if(color){g.fillStyle=color;g.fill();}if(line){g.strokeStyle=line;g.stroke();}}
  function stroke(a,b,color,width){g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.lineWidth=width;g.strokeStyle=color;g.stroke();}
  function draw(battle){
    const d=observe(battle); const me=d.units.find(u=>u.id===d.playerId);t=d.time;
    if(!me)return;
    const target=select(d,me);
    centre=wide?{x:0,z:0}:scout||me;
    scale=wide?Math.min(w,h)/78:Math.max(12,Math.min(25,Math.min(w,h)/29));
    projection=tacticalProjection(centre.x,centre.z,scale,w,h);
    const p=projection.point, root=p(-extent,-extent);
    g.setTransform(dpr,0,0,dpr,0,0);g.fillStyle='#101d23';g.fillRect(0,0,w,h);
    g.drawImage(W,root.x,root.y,extent*2*scale,extent*2*scale);
    const field=visibility?.(battle);
    if(field){
      if(veil.width!==field.size||!ink){veil.width=veil.height=field.size;ink=mask.createImageData(field.size,field.size);}
      if(field!==lastField||field.version!==lastVersion){
        for(let i=0;i<field.values.length;i++)ink.data[i*4+3]=Math.round((255-field.values[i])*.44);
        mask.putImageData(ink,0,0);lastField=field;lastVersion=field.version;
      }
      const pad=scale*.5;g.drawImage(veil,root.x-pad,root.y-pad,(extent*2+1)*scale,(extent*2+1)*scale);
    }
    const label=(s,z,txt)=>{const v=p(s,z);g.font='700 12px system-ui';g.textAlign='center';g.strokeStyle='#122429';g.lineWidth=4;g.strokeText(txt,v.x,v.y);g.fillStyle='#d4e6dc';g.fillText(txt,v.x,v.y);};
    if(!wide){label(-4.3,3.2,'中路石桥');label(-5.9,-3.8,'河岸芦苇');label(5.9,3.85,'河岸芦苇');}
    const dots=d.units.filter(u=>!u.dead&&u.hp>0).map(u=>({u,...p(u.x,u.z)})).filter(a=>a.x>-65&&a.y>-65&&a.x<w+65&&a.y<h+65);
    dots.sort((a,b)=>a.y-b.y);
    last=dots; calls=1+dots.length;
    for(const {u,x,y} of dots){
      const areaData=area(u);if(areaData){const c=p(areaData.x,areaData.z);g.lineWidth=2;
        ellipse(c.x,c.y,scale*areaData.radius,1,areaData.hostile?'#ff73562e':'#65f2fb24',areaData.hostile?'#fa765a':'#6be8e4');}
      if(u.kind==='tower'&&u.lockedTargetId===me.id){const v=p(me.x,me.z);stroke({x,y},v,'#ff8c68',2);
        g.lineWidth=1;ellipse(x,y,scale*u.range,1,null,'#ff8b6682');}
    }
    for(const j of d.projectiles){
      if(!Number.isFinite(j.x)||!Number.isFinite(j.z))continue;
      const v=p(j.x,j.z);ellipse(v.x,v.y,3.4,1,j.team===0?'#aaffff':'#ffad64');
    }
    if(mark&&t-mark.time<.57){const v=p(mark.x,mark.z);g.lineWidth=2;ellipse(v.x,v.y,Math.max(3,11-(t-mark.time)*12),1,null,mark.enemy?'#ffab76':'#95f5e6');}
    const aim=aiming||(after?.until>t?after.view:null);
    if(aim?.target&&aim.player){const a=p(aim.player.x,aim.player.z),b=p(aim.target.x,aim.target.z);
      g.lineWidth=2;stroke(a,b,'#fff5bb',2);ellipse(b.x,b.y,Math.max(8,Number(aim.shape?.radius||0)*scale),1,null,'#fff5bb');}
    const place=[];
    for(const {u,x,y} of dots){
      const isMe=u===me, isTarget=u===target?.unit, hero=u.kind==='hero', building=['tower','core'].includes(u.kind), color=team(u);
      const r=Math.max(5,Math.min(24,scale*(building?u.radius*.66:hero?.58:.24)));
      ellipse(x,y+3,r+3,.76,'#070f13aa');
      if(isMe||isTarget){g.lineWidth=2.5;g.setLineDash(isTarget&&target.kind==='pursuit'?[4,3]:[]);ellipse(x,y,r+5,1,null,isMe?'#9dffef':'#ffd280');g.setLineDash([]);}
      g.fillStyle=u.sceneryOnly?'#524745':color;
      g.strokeStyle='#07151d';g.lineWidth=2;g.beginPath();
      if(building){g.rect(x-r,y-r,r*2,r*2);}
      else if(hero){const a=u.face||0;const v=Math.atan2(Math.cos(a),Math.sin(a));for(let i=0;i<4;i++){const angle=v+i*Math.PI/2,d=r*(i===0?1.2:.92);g[i?'lineTo':'moveTo'](x+Math.cos(angle)*d,y+Math.sin(angle)*d);}g.closePath();}
      else g.arc(x,y,r,0,6.29);
      g.fill();g.stroke();
      if(hero){g.font='800 '+Math.max(9,Math.floor(r*.84))+'px system-ui';g.textAlign='center';g.fillStyle='#102828';g.fillText(String((u.hero??0)+1),x,y+3);}
      if((hero||building)&&!u.sceneryOnly&&!wide){
        const width=hero?30:40,left=x-width/2,top=y-r-9;
        if(place.some(b=>left<b.right+2&&left+width>b.left-2&&top<b.bottom+2&&top+5>b.top-2))continue;
        g.fillStyle='#0b171e';g.fillRect(left-1,top-1,width+2,7);g.fillStyle=color;g.fillRect(left,top,width*Math.max(0,Math.min(1,u.hp/u.maxHp)),5);
        place.push({left:left-2,right:left+width+2,top:top-2,bottom:top+8});
      }
    }
    if(!wide)pins(me,target,w,h,place,p);else overlay.hidden=true;
  }
  return {
    renderer:{getContext:()=>({isContextLost:()=>false,getExtension:()=>null})},
    prepareGround:()=>Promise.resolve(),resize,render:draw,
    groundAt(x,y){const b=canvas.getBoundingClientRect();return projection?.ground(x-b.left,y-b.top)||null;},
    pickUnit(x,y,_units,_team,eligible){const b=canvas.getBoundingClientRect();return last.filter(a=>eligible(a.u)).map(a=>({...a,d:Math.hypot(a.x+b.left-x,a.y+b.top-y)})).filter(a=>a.d<=Math.max(10,Math.min(26,a.u.radius*scale))).sort((a,b)=>a.d-b.d)[0]?.u||null;},
    viewCentre:()=>centre?{x:centre.x,z:centre.z}:null,
    footprint:()=>projection?[projection.ground(0,0),projection.ground(w,0),projection.ground(w,h),projection.ground(0,h)]:null,
    survey(point){scout=point;if(point)wide=false;},toggleView(){wide=!wide;return wide;},
    markPoint(x,z,enemy,time){mark={x,z,enemy,time};},showAim(v){aiming=v;},trackAim(view,until){after={view,until};},clearAim(){aiming=after=null;},
    reset(){last=[];aiming=after=mark=scout=centre=projection=null;wide=false;overlay.hidden=true;},
    setQuality(next){tier=next;resize();return ['战术简绘','战术均衡','战术清晰'][next];},
    stats:()=>({calls,triangles:0,effects:0,width:canvas.width,height:canvas.height,ratio:dpr,samples:0}),
    dispose(){last=[];W.width=W.height=veil.width=veil.height=1;overlay.hidden=true;}
  };
}
