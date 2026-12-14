// Journey only: scenery, rig scale and spell art. No changes to simulation,
// input, reader timing, or events; combat actions use the stage's own anchors.
import { CloseJourneyStage as Previous } from "../../qa-typebound-parry-stable-20261128-r61/game/journey-stage.mjs?v=qa-typebound-parry-stable-20261128-r61";
import { CHAPTER_ART, flightPoint } from "../../qa-typebound-word-window-dock-20261116-r1/game/presentation.mjs?v=20260918-play-r1";

const TAU=2*Math.PI;
const paint={
  ember:["#ffb268","#ff5c33","#fff2ad"],
  frost:["#73e4ff","#359eea","#e9fffe"],
  bloom:["#99ffc9","#22aa94","#fdffbb"]
};
const shade=(g,stops)=>{for(const [n,v] of stops)g.addColorStop(n,v);return g};
const cap=v=>Math.min(1,Math.max(0,v));

// A brass-inlaid woodcut seal. Elliptical projection is applied by its caller.
function rose(c,r,theta,hue){
  c.save(); c.rotate(theta);
  c.lineWidth=1.15; c.strokeStyle=hue;
  c.beginPath(); c.arc(0,0,r,0,TAU); c.stroke();
  c.beginPath(); c.arc(0,0,r*.90,0,TAU); c.stroke();
  c.beginPath();
  for(let j=0;j<12;j++){
    c.rotate(TAU/12);
    c.moveTo(0,-r); c.lineTo(-.052*r,-.87*r); c.lineTo(0,-.74*r); c.lineTo(.052*r,-.87*r); c.closePath();
    c.moveTo(0,-.74*r); c.quadraticCurveTo(.28*r,-.55*r,.64*r,-.37*r);
    c.moveTo(.13*r,-.98*r); c.lineTo(.125*r,-.9*r);
    c.moveTo(.37*r,-.92*r); c.lineTo(.34*r,-.85*r);
  }
  c.stroke(); c.restore();
}

export class CloseJourneyStage extends Previous {
  resize(...args){
    super.resize(...args);
    // Keep a common origin for hand, book, shield, hostile and damage pips.
    // The lower bound for small boards remains the proven legacy rig size.
    if(!this.w||!this.h)return;
    const wide=this.w>=465 && this.h>=365;
    const available=Math.min(this.w/351,(this.h*.72-(wide?62:28))/130,2.65);
    this.scale=Math.max(this.scale,available);
    if(wide)this.heroInset=.023*this.w;
    this.folioKey='';
  }
  environment(run){
    if(run.mode!=='journey')return super.environment(run);
    const page=Math.floor(run.depth/3)%3;
    const art=this.art=CHAPTER_ART[page];
    // Reuse the existing three painted chapter spreads. Asset failure or a
    // slow connection always leaves the older playable procedural environment.
    if(!this.images.has(art.file)){
      const sheet=new Image();
      this.images.set(art.file,sheet);
      sheet.onload=()=>{this.folioKey='';if(!this.destroyed&&this.lastGame)this.draw(this.lastGame)};
      sheet.src='./assets/'+art.file;
    }
    const sheet=this.images.get(art.file);
    if(!sheet.complete||!sheet.naturalWidth)return super.environment(run);
    const c=this.ctx,w=this.w,h=this.h,s=this.scale,t=this.reduced?0:this.motion.time;
    const key=[page,w,h,this.ratio].join(':');
    if(key!==this.folioKey){
      const bg=this.folio ||= document.createElement('canvas');
      bg.width=this.canvas.width;bg.height=this.canvas.height;
      const b=bg.getContext('2d'); b.setTransform(this.ratio,0,0,this.ratio,0,0);
      // Each illustration shares its bridge at y=.72, the foot anchor.
      const iw=sheet.naturalWidth,ih=sheet.naturalHeight;
      const sw=Math.min(iw,ih*w/h),sh=Math.min(ih,iw*h/w);
      // Cover rather than stretch on a thin phone or a squarer laptop.
      // Crop relative to the stone bridge, never to the image centerline.
      b.drawImage(sheet,(iw-sw)*.5,(ih-sh)*.72,sw,sh,0,0,w,h);
      b.fillStyle=shade(b.createLinearGradient(0,0,0,h),[
        [0,'#081722e8'],[.13,'#0a202771'],[.31,'#17353d09'],[.58,'#10192b16'],[.72,'#251f270c'],[.84,'#131b2b7b'],[1,'#061623df']
      ]);
      b.fillRect(0,0,w,h);
      b.fillStyle=shade(b.createLinearGradient(0,0,w,0),[
        [0,'#05223072'],[.2,'#18313b08'],[.5,'#ffa64603'],[.84,'#13132931'],[1,'#0d202ccb']
      ]);
      b.fillRect(0,0,w,h);
      for(let i=0;i<2;i++){
        const x=w*(i?.77:.254),y=h*.72-(i?74:56)*s,r=Math.min(w*.23,h*.37);
        b.fillStyle=shade(b.createRadialGradient(x,y,0,x,y,r),[
          [0,i?'#271537cc':'#103336ad'],[.53,i?'#21193694':'#1d35384d'],[1,'#0b1c2c00']
        ]);b.fillRect(x-r,y-r,2*r,2*r);
      }
      // Painted canopy shafts confined to the sky.
      b.save();b.globalCompositeOperation='screen';
      for(const [start,dx,alpha] of [[.36,.03,.14],[.41,.01,.11],[.59,.12,.18],[.72,.02,.08]]){
        b.globalAlpha=alpha;
        b.fillStyle=shade(b.createLinearGradient(w*start,h*.1,w*(start-.2),h*.72),[[0,'#ffefa4'],[1,'#ffd69300']]);
        b.beginPath();b.moveTo(w*start,0);b.lineTo((start+dx)*w,0);
        b.lineTo((start+dx-.14)*w,h*.76);b.lineTo((start-.28)*w,h*.76);b.fill();
      }
      b.restore(); this.folioKey=key;
    }
    c.drawImage(this.folio,0,0,w,h);
    // Airborne leaves in the forest, glints of sea spray, and paper in the observatory.
    const count=this.reduced?6:(this.ratio===1&&window.devicePixelRatio>1?11:23);
    for(let i=0;i<count;i++){
      const f=(i*.618+t*(.03+(i%5)*.007))%1;
      const x=(((i*.346+t*.015+Math.sin(i+t*.75)*.026)%1)*1.1-.05)*w;
      const y=h*(.10+.74*(page===1?1-f:f));
      if(i%3){
        this.star(x,y,s*(1+Math.sin(t*1.4+i)*.6),'#fffae9ac',i);
      }else{
        c.save();c.translate(x,y);c.rotate(Math.sin(t+i)+.38);c.scale(s*.96,s*(.55+.55*Math.cos(i+t*2)));
        if(page===0)this.shape('M-4 1 Q-1 -3 4 0 Q0 3 -4 1Z',i%2?'#e6a652e6':'#ffe08de6','#c5804c9a',.45);
        else if(page===1)this.oval(0,0,2.8,2.8,'#b8ffff75','#e2fffcba',.6);
        else this.shape('M-3 -3 L1 -4 Q4 -2 4 2 L-1 3Z','#fff6d9d7','#bc733b7d',.65);
        c.restore();
      }
    }
    const hand=this.point('hero'),foe=this.anchors().enemy;
    const pose=this.motion.pose(this.reduced), x=hand.x+pose.heroX*s,y=hand.y;
    // A grounded contact shadow, the spell's illuminated ring, and a
    // progress arc directly under the caster, lit by the word cursor.
    const [bright,,core]=paint[run.spell]||paint.ember;
    const n=run.word?.en?.length||0,f=n?cap(run.cursor/n):0;
    c.save();c.translate(x,y);c.scale(1,.235);
    const r=Math.min(w*.18,s*56);
    c.fillStyle=shade(c.createRadialGradient(0,0,0,0,0,1.29*r),[[0,'#131122d9'],[.62,'#28202caa'],[1,'#18233700']]);
    c.fillRect(-r*1.3,-r*1.3,r*2.6,r*2.6);
    rose(c,r,.09*t,bright+'c5');
    if(f>0){
      c.strokeStyle=core;c.lineWidth=s*2.2;c.beginPath();c.arc(0,0,r,-Math.PI*.5,TAU*f-Math.PI*.5);c.stroke();
    }
    c.restore();
    if(pose.death<1){
      const ey=hand.y+1*s;
      c.save();c.translate(foe.x,ey);c.scale(1,.18);c.globalAlpha=1-pose.death;
      c.fillStyle=shade(c.createRadialGradient(0,0,0,0,0,r),[[0,'#352048ad'],[.5,'#44295459'],[1,'#35224400']]);
      c.fillRect(-r,-r,2*r,2*r);c.restore();
    }
  }

  hero(x,y,s,run,pose){
    super.hero(x,y,s,run,pose);
    if(run.mode!=='journey')return;
    const a=this.anchors().book,c=this.ctx,t=this.reduced?0:this.motion.time;
    const [bright,deep,core]=paint[run.spell]||paint.ember;
    const count=run.word?.en?.length||0,f=count?cap(run.cursor/count):0;
    // A different physical rune for each school; full word opens its seal.
    const r=(5+f*8)*s;
    c.save();c.translate(a.x,a.y);
    const field=c.createRadialGradient(0,0,0,0,0,2.3*r);
    c.fillStyle=shade(field,[[0,core],[.25,bright+'c0'],[.55,deep+'89'],[1,deep+'00']]);
    c.fillRect(-2.4*r,-2.4*r,4.8*r,4.8*r);
    if(f>=1)rose(c,r*1.55,.45*t,core);
    c.rotate(.14*Math.sin(t*3));
    c.scale(r/10,r/10);
    if(run.spell==='frost'){
      c.strokeStyle=core;c.lineWidth=1.6;
      for(let k=0;k<6;k++){c.rotate(TAU/6);this.shape('M0 0V-10 M-3 -7L0 -4 L3 -7',null,core,1.4)}
    }else if(run.spell==='bloom'){
      for(let k=0;k<5;k++){c.rotate(TAU/5);this.shape('M0 0 Q-6 -5 0 -11 Q6 -5 0 0Z',bright,core,.85)}
      this.star(0,0,6,'#fffff3');
    }else{
      this.shape('M1 -13 C9 -6 11 0 6 6 C2 11 -9 8 -8 -2 Q-3 2 1 -13Z',bright,core,1);
      this.shape('M1 -6Q9 6 0 7Q-6 4 1 -6Z','#fffceb',null);
    }
    c.restore();
  }
  enemy(x,y,s,run,pose){
    if(run.mode!=='journey')return super.enemy(x,y,s,run,pose);
    const c=this.ctx,a=this.anchors().enemy,t=this.reduced?0:this.motion.time;
    // The wisp's original art has a wide transparent border. Grow only this
    // sprite inside the existing anchor, never its hit or parry window.
    const isWisp=run.enemy?.kind==='wisp';
    const rx=Math.min(s*(isWisp?56:64),this.w-a.x-5),ry=Math.min(rx*1.07,a.y-22);
    const power=run.phase==='combat'&&run.roomStarted?cap(run.enemy?.charge||0):0;
    const ready=power>=.78 && run.energy>=1;
    if(pose.death<1&&rx>8&&ry>8){
      c.save();c.translate(a.x,a.y);c.globalAlpha=(1-pose.death)*.9;
      const glow=shade(c.createRadialGradient(0,0,0,0,0,rx*1.42),[
        [0,'#381c52f0'],[.45,'#45215489'],[.69,ready?'#ffbf608f':'#905aa850'],[1,'#d8a1ff00']]);
      c.fillStyle=glow;c.fillRect(-1.5*rx,-1.5*rx,3*rx,3*rx);
      // Satellites stay behind the opponent and out of its face. Each is
      // painted as a folded leaf of paper with tiny inked lines, not UI text.
      if(isWisp)for(let i=0;i<6;i++){
        const angle=i*TAU/6+t*.21;
        const px=Math.cos(angle)*rx,py=Math.sin(angle)*ry*.79;
        if(py+a.y<45)continue;
        c.save();c.translate(px,py);c.rotate(angle+.54);
        c.scale(s*(.62+.16*Math.cos(angle)),s*.75);
        this.shape('M-5 -9 Q0 -7 5 -9 L6 4 L3 8 L-5 9 Q-3 -2 -5 -9Z',ready?'#fff39c':'#ffeacf','#763f60',.5);
        this.shape('M6 4L2 4L3 8Z','#a4555a',null);
        this.shape('M-2 -4H3 M-2 -1H2 M-2 2H1',null,'#975b61',.65);
        c.restore();
      }
      if(ready){
        c.strokeStyle='#ffdb71';c.lineWidth=Math.max(1.2,s);
        c.beginPath();c.ellipse(0,0,rx,ry*.93,0,0,TAU);c.stroke();
        for(const sign of [-1,1])this.star(rx*sign,0,6*s,'#fff8b3');
      }
      c.restore();
    }
    super.enemy(x,y,isWisp?s*1.18:s,run,pose);
  }

  spells(run){
    if(run.mode==='journey'&&!this.reduced){
      const c=this.ctx,s=this.scale;
      for(const flight of this.tokens){
        if(flight.kind!=='word')continue;
        const dest=this.anchors().enemy;
        flight.x1=dest.x;flight.y1=dest.y;
        const [edge,deep,core]=paint[flight.spell]||paint.ember;
        c.save();c.lineCap='round';
        for(let i=0;i<3;i++){
          c.strokeStyle=[deep+'61',edge+'e5',core][i];c.lineWidth=[14,2,1][i]*s;
          c.beginPath();
          for(let j=0;j<=14;j++){
            const u=Math.max(0,flight.age-j*.012),a=flightPoint(flight,u);
            const d=i===0?0:Math.sin(u*42)*(i===1?1:-1)*5*s*j/14;
            if(!j)c.moveTo(a.x,a.y);else c.lineTo(a.x,a.y+d);
          }
          c.stroke();
        }
        c.restore();
      }
    }
    super.spells(run);
  }
}
