"use strict";
// The concert is a renderer, not a parallel chart or game timer. Positions
// come from the same lane, audio clock, scroll, hold and judgment records as
// the normal public game. All distances below are in its 640-high space.
const Nocturne = (() => {
  const colors = Object.freeze({
    KeyS:"#88a6ff", KeyD:"#5fe7f4", KeyF:"#98f0bf", Space:"#fff1a0",
    KeyJ:"#deb2ff", KeyK:"#ffa980", KeyL:"#ff8cbc"
  });
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const portrait = matchMedia("(max-aspect-ratio: 4/5)");
  const scene = () => portrait.matches ? "nocturne-tall.webp" : "nocturne.webp";
  portrait.addEventListener?.("change",()=>{StageBackground.src=scene()});
  const rear = document.createElement("canvas");
  const lights = document.getElementById("duet-light");
  const played = new WeakSet();
  // One ephemeral light per successful strike. Move from the matching
  // piano key toward the lake orrery; avoid work outside the wide layout.
  function starlight(pulse){
    if(played.has(pulse))return;
    played.add(pulse);
    if(!lights || !Element.prototype.animate || still.matches ||
       innerWidth < 1040 || innerWidth/innerHeight < 1.5 || lights.childElementCount>=12)return;
    const scale=Math.max(innerWidth/1672,innerHeight/941);
    const factor=(pulse.lane+.5)/LANES;
    const x=innerWidth/2 + ((.08+.117*factor)-.5)*1672*scale;
    const y=innerHeight/2 + (.64-.015*factor-.5)*941*scale;
    if(x<=0 || y<20 || x>(innerWidth-wrap.clientWidth)*.5-18)return;
    const light=document.createElement("i");
    light.style.left=(x-23)+"px";light.style.top=(y-13)+"px";
    light.style.setProperty("--tone",pulse.color);
    lights.append(light);
    const path=light.animate([
      {transform:"translate(0,0) scale(.1)",opacity:.4},
      {transform:"translate(0,-2px) scale(1.2)",opacity:.95,offset:.09},
      {transform:"translate(-8px,-23px) scale(.54)",opacity:.66,offset:.42},
      {transform:"translate("+(factor*37-18)+"px,-89px) scale(.16)",opacity:0}
    ],{duration:770,easing:"ease-out"});
    path.onfinish=path.oncancel=()=>light.remove();
  }
  document.getElementById("phrase-select")?.addEventListener("change",event=>{
    if(event.currentTarget.value)document.getElementById("arrangement").open=true;
  });
  let sceneKey = "";
  const ease = (v) => Math.max(0, Math.min(1,v));
  function gradient(g,...stops){
    for(let i=0;i<stops.length;i+=2)g.addColorStop(stops[i],stops[i+1]);
    return g;
  }
  function line(c,x1,y1,x2,y2,color,weight=1){
    c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2);
    c.lineWidth=weight; c.strokeStyle=color; c.stroke();
  }
  function jewel(c,x,y,r,fill,kind=0){
    c.beginPath();
    if(kind===0)c.arc(x,y,r,0,2*Math.PI);
    else {
      const n=kind===1?4:kind===2?8:kind===3?3:6;
      for(let j=0;j<n;j++){
        const a=j*2*Math.PI/n-Math.PI*.5;
        const length=(kind===2&&j%2) ? .38*r : r;
        const px=x+Math.cos(a)*length,py=y+Math.sin(a)*length;
        if(!j)c.moveTo(px,py);else c.lineTo(px,py);
      }
      c.closePath();
    }
    c.fillStyle=fill;c.fill();
  }
  // A rounded stone with two clipped tips. The bottom facet, not the label
  // center, lands on the judgement line.
  function stone(c,x,y,w,h,cut){
    const k=Math.min(cut,Math.abs(w)*.24,h*.42);
    c.beginPath();c.moveTo(x+k,y);c.lineTo(x+w-k,y);
    c.lineTo(x+w,y+k);c.lineTo(x+w,y+h-k);c.lineTo(x+w-k,y+h);
    c.lineTo(x+k,y+h);c.lineTo(x,y+h-k);c.lineTo(x,y+k);c.closePath();
  }
  function title(c,value,x,y,size,color,maxWidth,bold=800){
    c.fillStyle=color;c.textAlign="center";c.textBaseline="middle";
    c.font=bold+" "+size+"px system-ui, sans-serif";
    c.fillText(value,x,y,maxWidth);
  }
  function background(){
    const img=StageBackground;
    const w=canvas.width,h=canvas.height;
    const key=[w,h,W,LANES,img.naturalWidth,innerWidth,innerHeight].join("/");
    if(key!==sceneKey){
      rear.width=w;rear.height=h;
      const b=rear.getContext("2d");
      b.setTransform(w/W,0,0,h/H,0,0);
      b.fillStyle="#061630";b.fillRect(0,0,W,H);
      if(img.complete&&img.naturalWidth){
        const r=wrap.getBoundingClientRect();
        const iw=img.naturalWidth,ih=img.naturalHeight;
        const k=Math.min(iw/innerWidth,ih/innerHeight);
        // CSS cover and this crop refer to the exact same lake. A second
        // portrait composition keeps the rim of the piano and moon circular.
        const offsetX=(iw-innerWidth*k)/2,offsetY=(ih-innerHeight*k)/2;
        b.drawImage(img,offsetX+r.left*k,offsetY+r.top*k,r.width*k,r.height*k,0,0,W,H);
      }
      const wash=gradient(b.createLinearGradient(0,0,0,H),
        0,"#04132efc",.08,"#07152eae",.29,"#0817306a",
        .56,"#051b37ae",.71,"#04142ce8",.82,"#040e22f3",1,"#040e22");
      b.fillStyle=wash;b.fillRect(0,0,W,H);
      for(let lane=0;lane<LANES;lane++){
        const x=laneX(lane),width=laneW(),color=LANE_COLORS()[lane];
        b.fillStyle=gradient(b.createLinearGradient(x,0,x+width,0),
          0,color+"16",.11,color+"04",.5,color+"0b",.89,color+"04",1,color+"16");
        b.fillRect(x,44,width,HIT_Y-44);
        line(b,x,44,x,HIT_Y,"#e2f3ff46",.8);
        if((lane===LANES/2)||(LANES%2&&[Math.floor(LANES/2),Math.ceil(LANES/2)].includes(lane)))
          line(b,x,44,x,HIT_Y,"#ffe1a369",1.5);
      }
      for(const sign of [-1,1]){
        const outer=sign===-1?20:W-20;
        const rail=gradient(b.createLinearGradient(0,42,0,HIT_Y),
          0,"#bb9b6a",.23,"#fff4d3",.5,"#705453",.83,"#d9ad6f",1,"#ffe9ac");
        line(b,outer,43,outer,HIT_Y,rail,1.4);
        line(b,outer+sign*4,43,outer+sign*4,HIT_Y,"#fff1b860",.75);
        for(let j=0;j<4;j++){
          const d=9+13*j;
          line(b,outer+sign*4,45+d*1.28,outer-sign*d,45,"#f5d39559",.8);
        }
      }
      b.fillStyle=gradient(b.createLinearGradient(0,HIT_Y,0,H),0,"#163046",.22,"#0b2036",.56,"#071627",1,"#05101d");
      b.fillRect(0,HIT_Y,W,H-HIT_Y);
      sceneKey=key;
    }
    ctx.drawImage(rear,0,0,W,H);
  }
  function field(time,speed){
    const beat=60/(Game.bpm||100);
    const phase=Game.phraseStartAt||0;
    const beatIndex=(time-phase)/beat;
    const strength=still.matches ? .22 : Math.pow(1-(beatIndex-Math.floor(beatIndex)),3);
    const start=Math.ceil(beatIndex-1e-6);
    // Tick marks are tied to the real musical clock and the existing scroll
    // multiplier. A bar has a gold notch; every beat has shorter side marks.
    for(let i=start;i<start+22;i++){
      const y=HIT_Y-(phase+i*beat-time)*speed;
      if(y<44)break;
      if(y>HIT_Y)continue;
      const down=i%4===0;
      line(ctx,20,y,W-20,y,down?"#ffe1a664":"#bfecff35",down?1.3:.85);
      for(const edge of [12,W-12]){
        jewel(ctx,edge,y,down?4:2,down?"#ffe7ad":"#bed8dfaa",1);
      }
    }
    ctx.save();
    ctx.beginPath();ctx.rect(20,44,W-40,HIT_Y-44);ctx.clip();
    for(let i=0;i<LANES;i++){
      const x=laneX(i),width=laneW(),center=x+width/2;
      const hue=LANE_COLORS()[i],u=Math.max(Game.flashLane[i]||0,Game.heldLane[i]||0);
      const beam=gradient(ctx.createLinearGradient(0,HIT_Y-178,0,HIT_Y),
        0,hue+"00",.6,hexA(hue,.035+u*.16),1,hexA(hue,.14+.13*strength+u*.5));
      ctx.fillStyle=beam;ctx.fillRect(x+1,HIT_Y-178,width-2,178);
      // Inward ticks distinguish the landing position even without color.
      for(let j=0;j<3;j++){
        const y=HIT_Y-8-j*10;
        line(ctx,x+2,y,x+width*(.14-.032*j),y,hue+"a2",1.6);
        line(ctx,x+width-2,y,x+width*(.86+.032*j),y,hue+"a2",1.6);
      }
      if(u&&!still.matches){
        line(ctx,center,HIT_Y,center,HIT_Y-98,u>.3?hue+"3b":hue+"14",1);
      }
    }
    ctx.restore();
    const elapsed=ease((time-Game.phraseStartAt)/Math.max(.001,Game.songEndAt-Game.phraseStartAt));
    ctx.fillStyle="#fffbe51f";ctx.fillRect(20,43,W-40,2);
    ctx.fillStyle="#ffe3a4";ctx.fillRect(20,43,(W-40)*elapsed,2);
    jewel(ctx,20+(W-40)*elapsed,44,3.5,"#fff0c5",1);
    return strength;
  }
  function ribbon(note,x,y,w,color,time,speed){
    const tail=HIT_Y-(note.endAt-time)*speed;
    // Tail edges are never advanced to make a minimum-size bar: even
    // through the last 35 ms, the closing pin follows the true end time.
    const left=x+w*.23,right=x+w*.77,center=x+w/2;
    const start=Math.max(43,tail),end=Math.min(HIT_Y,y);
    if(end<=start)return;
    const glow=note.holding;
    ctx.fillStyle=gradient(ctx.createLinearGradient(left,0,right,0),
      0,color+"da",.10,color+"72",.49,glow?color+"de":color+"67",.9,color+"75",1,color+"df");
    ctx.fillRect(left,start,right-left,end-start);
    const edge=glow?"#fff7db":color;
    line(ctx,left,start,left,end,edge,1.3);line(ctx,right,start,right,end,edge,1.3);
    line(ctx,center,start,center,end,glow?"#ffffffaf":color+"9c",1);
    for(let py=end-42;py>start+28;py-=27){
      const q=Math.min(6.5,(right-left)*.28);
      line(ctx,center-q,py-3,center,py+1,"#ffffffbd",1.65);
      line(ctx,center,py+1,center+q,py-3,"#ffffffbd",1.65);
    }
    if(tail>=43&&tail<=HIT_Y){
      line(ctx,left-2,tail,right+2,tail,"#ffe6af",3);
      jewel(ctx,center,tail,6.2,"#fff4cd",1);
      jewel(ctx,center,tail,3.5,"#4d2b55",1);
      if(end-start>64 && right-left>14) {
        stone(ctx,center-9,tail+7,18,16,3);ctx.fillStyle="#191d38";ctx.fill();
        title(ctx,"松",center,tail+15,11,"#fffbea",right-left);
      }
    }
  }
  function noteHead(note,x,y,w,color){
    const letter=note.isLetter&&note.index===Game.word.progress;
    const held=note.holding;
    const height=held?9:letter?32:note.harmony?18:27;
    const top=y-height,mid=top+height*.5,center=x+w/2;
    const width=Math.max(5,w),pinched=width<53;
    if(note.missed)return;
    ctx.save();
    if(held){
      line(ctx,x,y-4,x+width,y-4,"#fff3c3",5);
      jewel(ctx,center,y-5,6.3,color,1);ctx.restore();return;
    }
    stone(ctx,x,top,width,height,note.harmony?4:7);
    ctx.lineWidth=2.5;ctx.strokeStyle="#031427";ctx.stroke();
    ctx.fillStyle=gradient(ctx.createLinearGradient(0,top,0,y),
      0,"#fffefa",.18,color,.79,color,1,shade(color,.31));
    ctx.fill();ctx.strokeStyle=letter?"#ffe58b":"#ffffffce";ctx.lineWidth=letter?2.2:1;ctx.stroke();
    if(width>23)line(ctx,x+5,y-1,x+width-5,y-1,"#ffffffcd",1.4);
    const shape=note.lane%5;
    const key=laneKeyLabel(note.lane);
    const label=letter?note.letter||"?":key;
    const heightLabel=letter?21:note.harmony?11:16;
    const maxText=width*.82;
    if(!pinched&&!note.harmony){
      jewel(ctx,x+11,mid,4.6,"#0c2038b3",shape);
      jewel(ctx,x+11,mid,1.8,"#f4fffa",shape);
      if(note.endAt) {
        line(ctx,x+width-14,mid-4,x+width-14,mid+4,"#183451",2);
        line(ctx,x+width-10,mid-4,x+width-10,mid+4,"#183451",2);
      } else if(width>75){
        const pitch=note.pitches?.length>1||note.voicing?.length?"CH":midiName(note.pitches?.at(-1)??degreeMidi(note.degree));
        title(ctx,pitch,x+width-16,mid,9,"#14273e",23,750);
      }
    }
    title(ctx,label,center,mid-.5,heightLabel,"#071833",pinched?maxText:width*.5,920);
    ctx.restore();
  }
  function keys(strength){
    for(let lane=0;lane<LANES;lane++){
      const x=laneX(lane),width=laneW(),center=x+width/2;
      const color=LANE_COLORS()[lane];
      const active=Math.max(Game.flashLane[lane]||0,Game.heldLane[lane]||0);
      const down=Game.activeHolds[lane]?.holding;
      const y=HIT_Y+7+active*3;
      const capHeight=38-active*3;
      stone(ctx,x+2.8,y,width-5.6,capHeight,5);
      ctx.fillStyle=gradient(ctx.createLinearGradient(0,y,0,y+capHeight),
        0,active?color:"#34506a",.15,active?"#fffbe9":"#122942",.83,active?color:"#0b2037",1,active?shade(color,.14):"#061d33");
      ctx.fill();ctx.strokeStyle=active?"#fff5d7":color+"98";ctx.lineWidth=active?1.8:1.1;ctx.stroke();
      line(ctx,x+7,y+3,x+width-7,y+3,color+"b4",1.25);
      const notation=down?"按住":laneKeyLabel(lane);
      title(ctx,notation,center,y+capHeight/2+1,down?14:20,active?"#081b36":color,width-11);
      jewel(ctx,center,HIT_Y,5.8,"#fff4c8",lane%5);
      jewel(ctx,center,HIT_Y,3.1,color,lane%5);
    }
    for(let i=Game.pulses.length-1;i>=0;i--){
      const p=Game.pulses[i],u=(Game.time-p.t)/.35;
      if(u>1){Game.pulses.splice(i,1);continue}
      if(still.matches||u<0)continue;
      starlight(p);
      const x=laneX(p.lane)+laneW()/2;
      const r=6+u*Math.min(laneW()*.65,44);
      ctx.save();ctx.globalAlpha=1-u;
      ctx.strokeStyle=p.color;ctx.lineWidth=2*(1-u)+.5;
      ctx.beginPath();ctx.ellipse(x,HIT_Y,r,r*.46,0,0,Math.PI*2);ctx.stroke();
      jewel(ctx,x,HIT_Y,14*(1-u),"#fffae6",2);
      ctx.restore();
    }
    // Gold strike plane with fixed end ornaments. It never jumps on hit.
    line(ctx,12,HIT_Y,W-12,HIT_Y,"#e5875080",5.8+strength*1.1);
    line(ctx,12,HIT_Y,W-12,HIT_Y,"#ffefba",2.35);
    for(const x of [12,W-12]){
      jewel(ctx,x,HIT_Y,7,"#fbd288",1);jewel(ctx,x,HIT_Y,4,"#fffbea",2);
    }
  }
  function dash(time){
    const live=Game.judgement&&Game.judgement.until>Game.time;
    const first=firstPendingNote();
    if(first&&time<Game.phraseStartAt&&time<first.hitAt-(HIT_Y-44)/scrollSpeed()){
      const count=Math.ceil(Math.max(.01,Game.phraseStartAt-time)/(Game.phraseStartAt/COUNT_IN_BEATS));
      const radius=Math.min(W*.16,66);
      ctx.save();ctx.translate(W/2,H*.393);
      ctx.fillStyle="#061627cf";ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill();
      ctx.lineWidth=1;ctx.strokeStyle="#f3ce83";ctx.stroke();
      for(let i=0;i<24;i++){
        const angle=i*2*Math.PI/24;
        jewel(ctx,(radius+6)*Math.cos(angle),(radius+6)*Math.sin(angle),i%6?1.3:5,i%6?"#e5ba70":"#fff3ad",1);
      }
      title(ctx,Math.min(COUNT_IN_BEATS,count),0,-7,radius*.84,"#ffe5a6",radius);
      title(ctx,"跟 住 强 拍",0,radius*.44,11,"#e4f9ff",radius*1.45);
      ctx.restore();
    }
    // Dedicated line below the keys for timing/combos. Keep the road clear.
    const mid=HIT_Y+66;
    if(live){
      const j=Game.judgement;
      ctx.save();ctx.globalAlpha=ease((j.until-Game.time)*6);
      title(ctx,j.text,W*.27,mid,W<330?15:19,j.color,W*.4,900);
      if(j.timing)title(ctx,j.timing,W*.59,mid+.5,11,"#e3ecf3",W*.31,650);
      ctx.restore();
    }else{
      const until=Game.phraseStartAt-time;
      if(until>0){
        const n=Math.ceil(until/(Game.phraseStartAt/COUNT_IN_BEATS));
        for(let i=0;i<4;i++)jewel(ctx,W*.37+(i-1.5)*18,mid,i===4-n?6.5:4.5,i<=4-n?"#ffe3a1":"#627881",1);
      }else{
        const keyHint=LANE_KEYS().map((k,i)=>laneKeyLabel(i)).join("  ");
        title(ctx,keyHint,W*.34,mid,12,"#b8cadb",W*.52,620);
      }
    }
    title(ctx,(Game.combo||0)+" 连击",W*.84,mid,13,Game.combo>=2?"#ffe3a4":"#8ca9bf",W*.23,770);
  }
  function draw(){
    ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);
    ctx.save();ctx.globalAlpha=1;ctx.lineJoin="round";
    background();
    if(Game.state==="menu"){ctx.restore();return}
    const time=now(),speed=scrollSpeed(),strength=field(time,speed);
    ctx.save();ctx.beginPath();ctx.rect(0,44,W,HIT_Y-42);ctx.clip();
    // Draw hit particles behind, not over the next note or its lane label.
    drawParticles();
    for(const n of visibleNotes(time,speed)){
      if(n.judged&&!n.holding&&!n.missed)continue;
      const dist=n.hitAt-time;
      if(dist<-.2&&!n.holding)continue;
      const bottom=n.holding?HIT_Y:HIT_Y-dist*speed;
      if(bottom<15||bottom>H+30)continue;
      const pad=n.harmony?Math.min(8,laneW()*.13):3;
      const x=laneX(n.lane)+pad,w=laneW()-pad*2,hue=LANE_COLORS()[n.lane];
      if(n.endAt&&!n.missed&&!n.holdBroken)ribbon(n,x,bottom,w,hue,time,speed);
      noteHead(n,x,bottom,w,hue);
    }
    ctx.restore();
    keys(strength);dash(time);
    WordBeatPhaseHud.draw(ctx,Game.phraseRun,time,Game.state==="playing",W,LANES,(wrap.clientHeight||H)/H);
    ctx.restore();
  }
  return Object.freeze({draw,colors,scene});
})();
