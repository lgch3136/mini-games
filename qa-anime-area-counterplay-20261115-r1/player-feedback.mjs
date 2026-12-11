import {battleChrome} from "./battle-chrome.mjs?v=motionforge1";
// Local combat marks are driven by actual simulation events. All strokes share one draw call.
const accents=["#ffc779","#80dbff","#bb9cfa","#ffe49b","#ff9276"];
const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
const labelPriority={ "hero-hit":3, taken:2, coin:2, missed:1, dealt:1, "minion-hit":0 };
const labelRows=[0,-1,1,-2,2,-3,3,-4,4];
// Stop a screen-space leader at the near silhouette edge when its target is hidden behind the player.
export function leaderFraction(x,y,dx,dy,body){
  if(!body)return 1;
  let enter=0,exit=1;
  function clip(origin,direction,lo,hi){
    if(Math.abs(direction)<1e-6)return origin>=lo&&origin<=hi;
    let a=(lo-origin)/direction,b=(hi-origin)/direction;
    if(a>b)[a,b]=[b,a];
    enter=Math.max(enter,a);exit=Math.min(exit,b);return enter<=exit;
  }
  if(!clip(x,dx,body.left,body.right)||!clip(y,dy,body.top,body.bottom))return 1;
  return Math.max(0,enter-3/Math.max(1,Math.hypot(dx,dy)));
}
export function playerFeedback(T,scene,ground,roster=[],showNamedHit=null,markGround=ground){
  const chrome=battleChrome(document);
  const point=new T.Vector3(),cache=new Map(),effects=[],labels=[],onScreen=[];
  const measurements=new Map();let measurementWidth=0;
  const maxVertices=2760,positions=new Float32Array(maxVertices*3),colors=new Float32Array(maxVertices*4);
  const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(positions,3),rgb=new T.BufferAttribute(colors,4);
  pos.setUsage(T.DynamicDrawUsage);rgb.setUsage(T.DynamicDrawUsage);geo.setAttribute("position",pos);geo.setAttribute("color",rgb);
  const mat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
  const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;mesh.renderOrder=8;mesh.visible=false;scene.add(mesh);
  const layer=document.createElement("div");layer.className="field-floats";layer.setAttribute("aria-hidden","true");document.body.appendChild(layer);
  for(let i=0;i<8;i++){
    const node=document.createElement("span"),leader=document.createElement("i");
    leader.className="damage-leader";leader.hidden=node.hidden=true;layer.append(leader,node);labels.push({node,leader,until:-1});
  }
  const panels=["top","objective","routeHint"].map(id=>document.getElementById?.(id)).filter(Boolean);
  let reserved=[],layoutDirty=true,lastWidth=0,lastHeight=0;
  function invalidateLayout(){layoutDirty=true;}
  const sizeWatcher=typeof ResizeObserver==="function"?new ResizeObserver(invalidateLayout):null;
  const stateWatcher=typeof MutationObserver==="function"?new MutationObserver(invalidateLayout):null;
  for(const panel of panels){
    sizeWatcher?.observe(panel);
    stateWatcher?.observe(panel,{attributes:true,attributeFilter:["class","hidden"]});
  }
  function hudBoxes(width,height){
    if(layoutDirty||width!==lastWidth||height!==lastHeight){
      lastWidth=width;lastHeight=height;layoutDirty=false;
      reserved=panels.filter(p=>!p.hidden).map(p=>p.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0);
    }
    return reserved;
  }
  let last=0,index=0;
  function push(kind,x,z,angle,t,life,hue,reach=1){
    if(!Number.isFinite(x)||!Number.isFinite(z))return;
    if(effects.length>=14)effects.shift();const f={kind,x,z,angle,t,life,hue,reach};effects.push(f);return f;
  }
  function caption(x,z,now,word,kind,y,who=null,heroName=""){
    const priority=labelPriority[kind];
    let f=labels.find(label=>label.until<=now);
    if(!f){
      f=labels.reduce((a,b)=>b.priority<a.priority||(b.priority===a.priority&&b.until<a.until)?b:a);
      if(f.priority>priority)return;
    }
    const start=now+(kind==="coin" ? .29 : 0);
    const life=heroName ? .68 : kind==="coin" ? .92 : .53;
    Object.assign(f,{x,z,start,until:start+life,y,kind,who,heroName,word,priority,measuredAt:0});
    f.node.className="field-float "+kind;f.node.textContent=word;f.node.dataset.hero=heroName;
    f.leader.className=heroName?"damage-leader hero-leader":"damage-leader";
    f.node.hidden=start>now;
  }
  function consume(match){
    const player=match.units.find(u=>u.id===match.playerId);if(!player)return;
    chrome.step(match,player);
    for(const e of match.events){
      if(e.id<=last)continue;last=e.id;chrome.event(e,player,match);
      const own=e.source===player.id,t=match.time,hue=accents[player.hero]||accents[0];
      if(e.type==="lastCoin"&&e.source===player.id){
        const coin=push("coin",e.x,e.z,0,t,.55,"#f3c15b");
        if(coin){coin.toX=player.x;coin.toZ=player.z;}
        caption(player.x,player.z,t,"补刀 +"+e.coins,"coin",1.74);continue;
      }
      if(e.type==="dash"&&e.hero===4&&!e.unknownOrigin){
        const dx=e.targetX-e.fromX,dz=e.targetZ-e.fromZ;
        push("rocket",e.fromX,e.fromZ,Math.atan2(dx,dz),t,.22,"#eddfb3",Math.hypot(dx,dz));
      }
      if(!own&&e.target!==player.id)continue;
      if(e.type==="hit"&&e.damage>0){
        const shade=own?hue:"#ff8a7d";
        const contact=Number.isInteger(e.punchIndex)&&!e.unknownOrigin;
        const burst=push("impact",contact?e.contactX:e.targetX,contact?e.contactZ:e.targetZ,
          e.face||0,t,.19,shade,e.targetKind==="tower"?1.35:1);
        if(contact&&burst)burst.lift=e.contactHeight;
        const heroName=own&&e.targetKind==="hero"?(roster[e.targetHero]?.name||"敌将"):"";
        const kind=heroName?"hero-hit":!own?"taken":e.targetKind==="minion"?"minion-hit":"dealt";
        const lift=heroName?2.16:e.targetKind==="tower"?2.8:kind==="minion-hit"?1.04:1.56;
        caption(e.targetX,e.targetZ,t,String(e.damage),kind,lift,e.target,heroName);
      }else if(own&&e.type==="miss"&&e.gadget==="air"){
        push("emptyAir",e.targetX,e.targetZ,e.face||0,t,.37,"#a6d7da");
        const dx=e.targetX-e.fromX,dz=e.targetZ-e.fromZ,length=Math.hypot(dx,dz)||1;
        const near=Math.min(3.3,length)/length;
        caption(e.fromX+dx*near,e.fromZ+dz*near,t,"落空","missed",1.12);
      }else if(own&&e.type==="miss"&&(e.shotKind==="ki"||e.shotKind==="fist")){
        caption(e.x,e.z,t,"落空","missed",1.24);
      }else if(own&&e.type==="windup"&&e.actionKind==="attack"){
        push("ready",e.x,e.z,e.face||0,t,e.windup,hue,player.radius);
      }else if(own&&player.hero!==1&&(e.type==="attack"||e.type==="miss")){
        const ranged=player.hero===2||player.hero===3,miss=e.type==="miss";
        push(ranged?"launch":"jab",e.fromX??e.x,e.fromZ??e.z,e.face||0,t,miss?.16:.22,miss?"#aabac1":hue,Math.min(2.3,player.range*.75));
      }
    }
  }
  function coordinates(x,y,z,c,alpha){
    const k=index++;positions[k*3]=x;positions[k*3+1]=y;positions[k*3+2]=z;
    colors[k*4]=c.r;colors[k*4+1]=c.g;colors[k*4+2]=c.b;colors[k*4+3]=alpha;
  }
  function vertex(p,c,alpha){coordinates(p[0],p[1],p[2],c,alpha);}
  function line(a,b,width,hue,alpha){
    if(index+6>maxVertices)return;
    if(!cache.has(hue))cache.set(hue,new T.Color(hue));const c=cache.get(hue);
    const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz)||1,nx=-dz*width/len,nz=dx*width/len;
    const p=[a[0]+nx,a[1],a[2]+nz],q=[a[0]-nx,a[1],a[2]-nz],r=[b[0]-nx*.50,b[1],b[2]-nz*.50],s=[b[0]+nx*.50,b[1],b[2]+nz*.50];
    vertex(p,c,alpha);vertex(q,c,alpha);vertex(r,c,alpha);vertex(r,c,alpha);vertex(s,c,alpha);vertex(p,c,alpha);
  }
  function paint(f,u){
    const y=ground(f.x,f.z),sin=Math.sin(f.angle),cos=Math.cos(f.angle);
    const loc=(forward,side,height)=>[f.x+sin*forward+cos*side,y+height,f.z+cos*forward-sin*side];
    const fade=1-u;
    if(f.kind==="coin"){
      const smooth=u*u*(3-2*u),lift=Math.sin(Math.PI*u);
      const x=f.x+(f.toX-f.x)*smooth,z=f.z+(f.toZ-f.z)*smooth;
      const h=ground(x,z)+.32+lift*.96+u*.61;
      const rx=.19*(.67+.33*Math.cos(u*9)),rise=.17;
      for(let j=0;j<8;j++){
        const a=j*Math.PI/4,b=a+Math.PI/4;
        const pt=k=>[x+rx*Math.cos(k),h+rise*Math.sin(k),z-.065*Math.sin(k)];
        line(pt(a),pt(b),.043,j<4?"#fff3a8":"#d49132",.95);
      }
      if(u<.4){
        const pulse=.25+.65*u;
        for(let j=0;j<4;j++){
          const a=j*Math.PI/2;line([f.x+pulse*Math.cos(a),y+.15,f.z+pulse*Math.sin(a)],
            [f.x+(pulse+.14)*Math.cos(a),y+.15,f.z+(pulse+.14)*Math.sin(a)],.035,"#ffe58e",1-u*2);
        }
      }
    }else if(f.kind==="walk"||f.kind==="pick"||f.kind==="ready"){
      const isReady=f.kind==="ready",r=isReady?f.reach*(1.55-.30*u):.32+.52*u;
      for(let j=0;j<4;j++){
        const a=j*Math.PI*.5+.16;
        if(isReady&&j>1)break;
        const lift=isReady?.19:.13;
        for(let k=0;k<4;k++){
          const l=a+k*.23,h=l+.23;
          line(loc(Math.sin(l)*r,Math.cos(l)*r,lift),loc(Math.sin(h)*r,Math.cos(h)*r,lift),isReady?.035:.052,f.hue,isReady?.4+.57*u:fade);
        }
      }
    }else if(f.kind==="emptyAir"){
      for(const side of [-1,1]){
        const spread=side*(.13+.43*u),front=.10+.36*u;
        line(loc(front-.42,spread*.62,.80),loc(front,spread,1.03+.07*u),.071*fade+.014,f.hue,fade);
        line(loc(front,spread,1.03+.07*u),loc(front+.17,spread*1.67,1.10+.17*u),.050*fade+.010,f.hue,fade*.82);
      }
    }else if(f.kind==="rocket"){
      const end=f.reach*(.7+.28*u),tail=f.reach*(.18+.71*u);
      for(const side of [-1,1])line(loc(tail,side*(.25+.24*u),.84),loc(end,side*.20,.97),
        .048*fade+.009,f.hue,.61*fade);
    }else if(f.kind==="impact"){
      for(let j=0;j<6;j++){
        const a=j*1.047+.20,l=(.25+.54*u)*(j%2?.82:1.18)*f.reach;
        const h=(f.lift??.89)+(j%3)*.11;
        line(loc(Math.cos(a)*l*.35,Math.sin(a)*l*.35,h),loc(Math.cos(a)*l,Math.sin(a)*l,h+.16+u*.13),.067*fade+.012,j%2?f.hue:"#fff4ce",fade);
      }
    }else{
      const thrust=f.kind==="launch"?.72:f.reach,front=.36+thrust*(.58+.42*u);
      for(let j=-1;j<=1;j++)line(loc(front-.55*fade,j*.065,.89+j*.13),loc(front,j*.10,1.02+j*.13),j===0?.059:.025,j===0?"#fff0cd":f.hue,fade);
    }
  }
  // Annular segments share the existing ground stroke batch. Each endpoint samples the walkable surface.
  const dialStrips=48,fullTurn=2*Math.PI;
  const segments=Array.from({length:dialStrips},(_,i)=>{
    const a=i*fullTurn/dialStrips,b=(i+.90)*fullTurn/dialStrips;
    return {ux:Math.sin(a),uz:Math.cos(a),vx:Math.sin(b),vz:Math.cos(b),major:i%6===0,y:0,Y:0};
  });
  const rimInk=new T.Color("#b5fff2"),keyInk=new T.Color("#fff1b9"),socketInk=new T.Color("#164352");
  let sampledX=NaN,sampledZ=NaN,sampledR=0;
  function band(hero,s,r0,r1,ink,inside,outside){
    if(index+6>maxVertices)return;
    const x0=hero.x+s.ux*r0,z0=hero.z+s.uz*r0,x1=hero.x+s.ux*r1,z1=hero.z+s.uz*r1;
    const X0=hero.x+s.vx*r0,Z0=hero.z+s.vz*r0,X1=hero.x+s.vx*r1,Z1=hero.z+s.vz*r1;
    coordinates(x0,s.y,z0,ink,inside);coordinates(x1,s.y,z1,ink,outside);coordinates(X1,s.Y,Z1,ink,outside);
    coordinates(X1,s.Y,Z1,ink,outside);coordinates(X0,s.Y,Z0,ink,inside);coordinates(x0,s.y,z0,ink,inside);
  }
  function attackEnvelope(match,hero){
    const visibleUntil=match.reachShownUntil??-1;
    if(visibleUntil<=match.time||hero.recall||hero.dead||match.result)return;
    const alpha=Math.min(1,(visibleUntil-match.time)/.22),r=hero.range;
    const target=match.units.find(u=>u.id===match.playerBasicTargetId&&!u.dead);
    const facing=target?Math.atan2(target.x-hero.x,target.z-hero.z):hero.face,dx=Math.sin(facing),dz=Math.cos(facing);
    const resample=sampledX!==hero.x||sampledZ!==hero.z||sampledR!==r;
    if(resample){sampledX=hero.x;sampledZ=hero.z;sampledR=r;}
    const wind=hero.action?.kind==="attack"&&hero.action.phase==="windup"?Math.min(1,hero.action.elapsed/hero.action.windup):0;
    for(const segment of segments){
      if(resample){
        segment.y=markGround(hero.x+segment.ux*r,hero.z+segment.uz*r)+.055;
        segment.Y=markGround(hero.x+segment.vx*r,hero.z+segment.vz*r)+.055;
      }
      const front=segment.ux*dx+segment.uz*dz>.84+.10*wind;
      const ink=front&&target?keyInk:rimInk;
      const width=front?.077:.047;
      // Feather inward so the outer edge stays on the game rule, even against bright paving.
      band(hero,segment,r-(front?.31:.23),r-.035,ink,0,alpha*(front?.45:.31));
      band(hero,segment,r-width-.025,r+.021,socketInk,alpha*.98,alpha*.94);
      band(hero,segment,r-width,r,ink,alpha*(front?1:.88),alpha);
      if(segment.major){
        const x=hero.x+segment.ux*r,z=hero.z+segment.uz*r;
        const X=hero.x+segment.ux*(r-.22),Z=hero.z+segment.uz*(r-.22);
        line([x,segment.y,z],[X,segment.y,Z],.039,front&&target?"#fff0a6":"#b6f7e9",alpha);
      }
    }
    if(!target)return;
    const gap=Math.hypot(target.x-hero.x,target.z-hero.z);
    const d=Math.max(.02,gap-target.radius),x=hero.x+dx*d,z=hero.z+dz*d;
    const point=(along,side)=>{
      const X=x+dx*along+dz*side,Z=z+dz*along-dx*side;
      return [X,markGround(X,Z)+.052,Z];
    };
    const tip=point(.008,0);
    line(point(-.31,-.18),tip,.047,"#ffe7a4",alpha);
    line(tip,point(-.31,.18),.047,"#ffe7a4",alpha);
  }
  function draw(match,camera,width,height,bars=[],playerBody=null,faces=[]){
    consume(match);const t=match.time;index=0;
    if(measurementWidth!==width){measurements.clear();measurementWidth=width;}
    const hero=match.units.find(u=>u.id===match.playerId);
    // These marks reuse the combat stroke batch and stay on the tower side of the player's feet.
    if(hero && !hero.dead) {
      attackEnvelope(match,hero);
      for(const tower of match.units){
        if(tower.kind!=="tower"||tower.team===hero.team||tower.dead||tower.sceneryOnly||
           tower.lockedTargetId==null||Math.hypot(tower.x-hero.x,tower.z-hero.z)>tower.range+2.8)continue;
        const own=tower.lockedTargetId===hero.id;
        const target=own?hero:match.units.find(u=>u.id===tower.lockedTargetId);
        if(!target||target.dead||target.team!==hero.team)continue;
        const primed=tower.action?.phase==="windup"&&tower.action.target===target.id;
        const dx=tower.x-target.x,dz=tower.z-target.z,len=Math.hypot(dx,dz)||1;
        const ux=dx/len,uz=dz/len;
        const mark=(forward,side)=>{
          const scale=target.kind==="minion"?.62:1;
          const x=target.x+(ux*forward+uz*side)*scale,z=target.z+(uz*forward-ux*side)*scale;
          return [x,markGround(x,z)+.042,z];
        };
        const tip=mark(.79,0),left=mark(1.27,-.34),right=mark(1.27,.34);
        const dark=own?"#792b2a":"#255c4e",light=own?"#ffe3a1":"#a1efc9";
        line(left,tip,.105,dark,.93);line(right,tip,.105,dark,.93);
        line(left,tip,.058,light,1);line(right,tip,.058,light,1);
        if(primed&&own)line(mark(1.54,0),mark(1.31,0),.072,"#ff695c",1);
      }
    }
    if(hero?.recall){
      const progress=clamp((t-hero.recall.start)/5),yy=ground(hero.x,hero.z)+.13;
      for(let j=0;j<36*progress;j++){const a=j*Math.PI/18,b=Math.min(j+1,36*progress)*Math.PI/18;
        line([hero.x+1.22*Math.cos(a),yy,hero.z+1.22*Math.sin(a)],[hero.x+1.22*Math.cos(b),yy,hero.z+1.22*Math.sin(b)],.054,"#c2ffef",.93);}
    }
    for(let i=effects.length-1;i>=0;i--){const f=effects[i],u=(t-f.t)/f.life;if(u>=1){effects.splice(i,1);continue;}paint(f,clamp(u));}
    mesh.visible=index>0;if(index){geo.setDrawRange(0,index);pos.needsUpdate=true;rgb.needsUpdate=true;}
    onScreen.length=0;
    for(const f of labels){
      if(f.until<=t||t<f.start){
        if(!f.node.hidden)f.node.hidden=true;
        if(!f.leader.hidden)f.leader.hidden=true;
        continue;
      }
      const u=clamp((t-f.start)/(f.until-f.start));
      if(f.who!=null){const target=match.units.find(a=>a.id===f.who);if(target){f.x=target.x;f.z=target.z;}}
      const floor=ground(f.x,f.z);point.set(f.x,floor+f.y+u*.87,f.z).project(camera);
      const inShot=point.z>=-1&&point.z<=1&&Math.abs(point.x)<=.98&&Math.abs(point.y)<=.96;
      if(f.node.hidden===inShot)f.node.hidden=!inShot;
      if(!inShot){if(!f.leader.hidden)f.leader.hidden=true;continue;}
      f.px=(point.x*.5+.5)*width;f.py=(.5-point.y*.5)*height;f.u=u;
      const pop=1+.20*Math.sin(Math.PI*Math.min(1,u*3));
      if(f.measuredAt!==width){
        const key=f.kind+"|"+f.heroName+"|"+f.word;
        let extent=measurements.get(key);
        if(!extent){
          extent={width:f.node.offsetWidth+5,height:f.node.offsetHeight+4};
          if(measurements.size>=128)measurements.clear();
          measurements.set(key,extent);
        }
        f.measuredAt=width;f.textWidth=extent.width;f.textHeight=extent.height;
      }
      f.halfWidth=f.textWidth*pop*.5;f.boxHeight=f.textHeight*pop;f.pop=pop;
      point.set(f.x,floor+f.y*.65,f.z).project(camera);
      f.contactX=(point.x*.5+.5)*width;f.contactY=(.5-point.y*.5)*height;onScreen.push(f);
    }
    for(const f of onScreen){
      f.hasBar=Boolean(f.heroName&&showNamedHit&&showNamedHit(f.who,camera,width,height,f));
    }
    onScreen.sort((a,b)=>b.priority-a.priority||a.start-b.start||(a.who??0)-(b.who??0));
    const fixed=onScreen.length?hudBoxes(width,height).concat(bars):[];
    for(let j=0;j<onScreen.length;j++){
      const f=onScreen[j],margin=f.halfWidth+3;
      const homeX=clamp(f.px,margin,width-margin);
      const home=f.hasBar?Math.min(f.py,f.barTop-6):f.py;
      let best=Infinity;
      const xs=[homeX];
      if(playerBody&&homeX+margin>playerBody.left&&homeX-margin<playerBody.right){
        xs.push(clamp(playerBody.left-margin-3,margin,width-margin),clamp(playerBody.right+margin+3,margin,width-margin));
      }
      for(const face of faces){
        if(home>face.top&&home-f.boxHeight<face.bottom&&homeX+margin>face.left&&homeX-margin<face.right)
          xs.push(clamp(face.left-margin-3,margin,width-margin),clamp(face.right+margin+3,margin,width-margin));
      }
      for(const x of xs)for(const row of labelRows){
        const y=clamp(home+row*(f.boxHeight+3),f.boxHeight+3,height-3);
        let overlap=0;
        for(const box of fixed){
          const across=Math.min(x+f.halfWidth,box.right+3)-Math.max(x-f.halfWidth,box.left-3);
          const down=Math.min(y,box.bottom+3)-Math.max(y-f.boxHeight,box.top-3);
          if(across>0&&down>0)overlap+=9*across*down;
        }
        for(let k=0;k<j;k++){
          const other=onScreen[k];if(other.node.hidden)continue;
          const across=f.halfWidth+other.halfWidth+3-Math.abs(other.drawX-x);
          const down=Math.min(y,other.drawY)-Math.max(y-f.boxHeight,other.drawY-other.boxHeight)+3;
          if(across>0&&down>0)overlap+=across*down;
        }
        const score=overlap*30+Math.abs(y-home)+Math.abs(x-homeX)*1.18;
        if(score<best){f.drawX=x;f.drawY=y;best=score;}
        if(!overlap)break;
      }
      const opacity=Math.min(1,(1-f.u)*3);
      f.node.style.transform="translate("+f.drawX.toFixed(1)+"px,"+f.drawY.toFixed(1)+"px) translate(-50%,-100%) scale("+f.pop.toFixed(2)+")";f.node.style.opacity=String(opacity);
      const ink=f.bounds||(f.bounds={});
      ink.left=f.drawX-f.halfWidth;ink.right=f.drawX+f.halfWidth;
      ink.top=f.drawY-f.boxHeight;ink.bottom=f.drawY;
    }
    for(const f of onScreen){
      const showLeader=Boolean(f.heroName)||Math.abs(f.drawY-f.py)>=2||Math.abs(f.drawX-f.px)>=2;
      if(f.leader.hidden===showLeader)f.leader.hidden=!showLeader;
      if(!showLeader)continue;
      const centreY=f.drawY-f.boxHeight*.5,vx=f.contactX-f.drawX,vy=f.contactY-centreY;
      const reach=Math.hypot(vx,vy);
      const edge=Math.min(f.halfWidth/Math.max(.001,Math.abs(vx)),f.boxHeight*.5/Math.max(.001,Math.abs(vy)))+3/Math.max(1,reach);
      if(edge>=1){f.leader.hidden=true;continue;}
      let sx=f.drawX+vx*edge,sy=centreY+vy*edge;
      if(f.hasBar && sy<=f.barBottom+3 && f.contactY>f.barBottom+3){
        const cut=f.barBottom+3,dxAtBar=(f.contactX-sx)*(cut-sy)/(f.contactY-sy);
        if(sx+dxAtBar>=f.barLeft-3&&sx+dxAtBar<=f.barRight+3){sx+=dxAtBar;sy=cut;}
      }
      const dx=f.contactX-sx,dy=f.contactY-sy;
      let fraction=1;
      for(const obstacle of bars)fraction=Math.min(fraction,leaderFraction(sx,sy,dx,dy,obstacle));
      for(const other of onScreen)if(other!==f)fraction=Math.min(fraction,leaderFraction(sx,sy,dx,dy,other.bounds));
      const length=Math.hypot(dx,dy)*fraction;
      if(length<3){f.leader.hidden=true;continue;}
      const opacity=Math.min(1,(1-f.u)*3);
      f.leader.style.width=length.toFixed(1)+"px";f.leader.style.opacity=String(opacity*.87);
      f.leader.style.transform="translate("+sx.toFixed(1)+"px,"+sy.toFixed(1)+"px) rotate("+Math.atan2(dy,dx)+"rad)";
    }
  }
  function reset(){chrome.reset();sampledX=NaN;last=0;effects.length=0;mesh.visible=false;for(const f of labels){f.until=-1;f.node.hidden=f.leader.hidden=true;}}
  return {draw,reset,point(x,z,hostile,t){push(hostile?"pick":"walk",x,z,0,t,.43,hostile?"#ff947e":"#b9ffdf");},
    dispose(){chrome.dispose();sizeWatcher?.disconnect();stateWatcher?.disconnect();layer.remove();scene.remove(mesh);geo.dispose();mat.dispose();}};
}

export function defeatScreen(panel,heroes,onFall,onReturn){
  const dial=panel.querySelector(".respawn-dial"),number=panel.querySelector("[data-seconds]");
  const title=panel.querySelector("[data-title]"),reason=panel.querySelector("[data-reason]"),clock=panel.querySelector("[data-clock]");
  let fallen=false,end=-1,second=-1;
  function reset(){
    fallen=false;end=-1;second=-1;panel.hidden=true;panel.classList.remove("returned");
    document.body.classList.remove("player-fallen");
  }
  function sourceName(k){
    if(!k)return "战场伤害";
    if(k.kind==="hero")return heroes[k.hero]?.name||"敌方英雄";
    if(k.kind==="tower")return (["上路","中路","下路"][(k.lane??0)+1]||"")+([ "外塔","二塔","高地塔"][k.tier]||"防御塔");
    if(k.kind==="minion")return "敌方小兵";
    if(k.kind==="core")return "敌方核心";
    return k.name||"野区守卫";
  }
  function paint(match,hero){
    if(match.result){if(fallen||!panel.hidden)reset();return;}
    if(hero.dead){
      if(!fallen){
        fallen=true;second=-1;end=-1;onFall();
        document.body.classList.add("player-fallen");panel.classList.remove("returned");panel.hidden=false;
        title.textContent="你已阵亡";reason.textContent="击败者 · "+sourceName(match.lastDefeat?.source);
      }
      const remaining=Math.max(1,Math.ceil(hero.respawn));
      if(second!==remaining){
        second=remaining;number.textContent=String(second);
        clock.textContent=second+" 秒后在泉水复活";dial.style.setProperty("--turn",(360*Math.min(1,second/7))+"deg");
      }
    }else if(fallen){
      fallen=false;end=match.time+1.5;onReturn();document.body.classList.remove("player-fallen");
      panel.classList.add("returned");title.textContent="已在泉水复活";reason.textContent="移动或施法可重新参战";
    }else if(end>=0&&match.time>=end){panel.hidden=true;end=-1;}
  }
  return {paint,reset};
}
