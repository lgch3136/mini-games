// Presentation only: leave circular and boss warnings untouched, and keep every ray visible.
function fogWarningAlpha(enemy,player,angle){
  if(enemy.kind==="boss") return 1;
  const dx=player.x-enemy.x,dy=player.y-enemy.y;
  const c=Math.cos(angle),s=Math.sin(angle);
  const along=dx*c+dy*s;
  const across=Math.abs(dx*s-dy*c);
  const charger=enemy.kind==="charger";
  return along>=0&&along<=(charger?260:500)&&across<=(charger?enemy.r+18:28)?1:.58;
}
var C=Object.freeze({first:180,interval:90,maxRank:5,damagePerRank:.08,hpPerRank:5,xpStep:18});function Pt(i,e){return e<=8?Math.round(i*1.3+3):i+C.xpStep}function ce(i){return Math.max(0,Math.min(C.maxRank,1+Math.floor((i-C.first+1e-8)/C.interval)))}function At(i){let e=i.mastery||0,s=ce(i.time);if(s<=e)return;let t=i.player,n=(s-e)*C.hpPerRank;t.damage*=(1+s*C.damagePerRank)/(1+e*C.damagePerRank),t.maxHp+=n;let a=Math.min(n,t.maxHp-t.hp);t.hp=Math.min(t.maxHp,t.hp+n),i.mastery=s,i.message(`\u5B88\u706F\u5386\u7EC3 ${s}/5 \xB7 \u94DC\u706F\u4F24\u5BB3\u7D2F\u8BA1+${s*8}% \xB7 \u751F\u547D\u4E0A\u9650+${n} \xB7 \u56DE\u590D${a}`)}function Ct(i){let e=i.mastery||0,s=e>=C.maxRank?"\u5DF2\u6EE1\u9636":`\u4E0B\u9636 ${Math.max(0,Math.ceil(C.first+e*C.interval-i.time))}\u79D2`;return`\u5B88\u706F\u5386\u7EC3 ${e}/5 \xB7 \u94DC\u706F\u4F24\u5BB3+${e*8}% \xB7 \u751F\u547D\u4E0A\u9650+${e*5} \xB7 ${s}`}var Q=class{constructor(){this.ctx=null,this.muted=!1,this.last=-1}unlock(){try{let e=globalThis.AudioContext||globalThis.webkitAudioContext;e&&!this.ctx&&(this.ctx=new e),this.ctx?.resume()?.catch(()=>{})}catch{}}play(e){try{let s=this.ctx;if(!s||this.muted||s.state!=="running"||s.currentTime-this.last<.08)return;this.last=s.currentTime;let t=s.createOscillator(),n=s.createGain(),a=e==="bomb"?100:e==="blast"?145:e==="lamp"?660:e==="beacon"?430:e==="upgrade"?520:e==="dash"?210:e==="hurt"?95:330;t.type=e==="hurt"||e==="bomb"||e==="blast"?"triangle":"sine",t.frequency.setValueAtTime(a,s.currentTime),t.frequency.exponentialRampToValueAtTime(a*(e==="bomb"||e==="blast"?.35:e==="hurt"?.5:1.4),s.currentTime+.12),n.gain.setValueAtTime(.035,s.currentTime),n.gain.exponentialRampToValueAtTime(.001,s.currentTime+.18),t.connect(n),n.connect(s.destination),t.start(),t.stop(s.currentTime+.2),t.onended=()=>{t.disconnect(),n.disconnect()}}catch{}}};var It=256,Ee=Object.freeze({explore:128,siege:128,boss:128}),fe=24,de=32,pe=32,O=["drums","bass","arp","lead","counter","padL","padR","drive"],z=Object.freeze({explore:Object.freeze([1,1,.72,.32,0,.55,.55,0]),siege:Object.freeze([1,1,1,1,0,.76,.76,.7]),boss:Object.freeze([1,1,.92,.94,.8,.9,.9,1])}),me=[[45,57,60,64],[41,57,60,65],[48,55,60,64],[43,55,59,62],[45,57,60,64],[41,57,60,65],[38,57,62,65],[40,56,59,64],[41,57,60,65],[43,55,59,62],[45,57,60,64],[48,55,60,64],[38,57,62,65],[41,57,60,65],[40,56,59,64],[40,56,59,64]],ue=[[69,72,76,74,72,69],[72,77,76,72,69,65],[67,72,76,79,76,72],[71,74,79,78,74,67],[69,76,81,79,76,72],[77,76,72,69,72,77],[74,77,81,77,74,69],[71,76,80,83,80,76],[81,79,77,76,72,69],[79,78,74,71,74,79],[81,84,83,81,76,72],[79,76,72,67,72,76],[77,81,86,84,81,77],[81,77,76,72,69,72],[80,83,88,86,83,80],[76,80,83,80,71,68]],xe=[0,3,6,8,10,14],_t=Object.freeze([]),V=(i,e,s)=>Math.max(e,Math.min(s,i));function ge(i,e=!1,s=void 0){return s??(i>=140&&!e)?"boss":i>=60?"siege":"explore"}function ye(i){if(!i?.player)return 0;let e=i.player,s=0,t=0;for(let a of i.enemies?.items||_t){if(!a.active)continue;let r=a.x-e.x,l=a.y-e.y;r*r+l*l<340*340&&(s+=a.kind==="boss"?8:a.phase==="windup"||a.phase==="charge"?2:1)}for(let a of i.hostiles?.items||_t){if(!a.active)continue;let r=a.x-e.x,l=a.y-e.y;r*r+l*l<57600&&t++}let n=s/16+t/30;return V(n+(n>0&&e.hp/e.maxHp<.3?.16:0),0,1)}function be(i,e="explore",s=!1){if(s)return"boss";let t=Number.isFinite(i)?V(i,0,1):0;return t>=.85||e==="boss"&&t>=.65?"boss":t>=.5||e!=="explore"&&t>=.34?"siege":"explore"}function ve(i){let e=Math.floor(i/16),s=i%16,t=me[e],n=[],a=(o,c,f,h,d,m)=>n.push(Object.freeze({midi:o,beats:c,gain:f,type:h,voice:d,lane:m}));s%2===0&&a(t[0]-12+(s===6||s===14?12:0),.33,.1,"triangle","bass","bass"),s%4===0&&a(50,.3,.105,"sine","kick","drums"),(s===4||s===12)&&a(60,.23,.072,"noise","snare","drums"),s%2===1&&a(84,.055,s===7||s===15?.019:.012,"noise","hat","drums");let r=t[1+s%3]+(s%8>=4?12:0);a(r,.16,.021,"custom","arp","arp");let l=xe.indexOf(s);return l>=0&&!(e%4===3&&l===5)&&a(ue[e][l],l===5?.4:.32,.063,"custom","lead","lead"),s===0&&(a(t[1],3.8,.014,"custom","pad","padL"),a(t[3],3.8,.014,"custom","pad","padR")),(s===2||s===6||s===10||s===14)&&a([t[3],t[2]+12,t[1]+12,t[2]+12][Math.floor(s/4)]+(e>=8?12:0),.36,.035,"triangle","counter","counter"),s%4===3&&a(t[0]+12,.16,.026,"custom","drive","drive"),(e%4===3&&s>=13||s===2||s===10)&&a(60,.1,.026,"noise","fill","drive"),Object.freeze(n)}var Wt=Object.freeze(Array.from({length:It},(i,e)=>ve(e))),$e=Object.freeze(Object.fromEntries(Object.entries(z).map(([i,e])=>[i,Object.freeze(Wt.map(s=>Object.freeze(s.filter(t=>e[O.indexOf(t.lane)]>0))))])));function Rt(i,e,s){i.cancelAndHoldAtTime?i.cancelAndHoldAtTime(e):(i.cancelScheduledValues(e),i.setValueAtTime(s,e))}var J=class{constructor({bpm:e=128}={}){this.bpm=Number.isFinite(e)?V(e,90,180):128,this.tick=60/this.bpm/4,this.ctx=null,this.bus=null,this.enabled=!0,this.volume=.6,this.active=!1,this.step=0,this.next=0,this.phase="explore",this.requested="explore",this.pending="explore",this.pendingSince=0,this.lastChangeStep=-64,this.sampleAt=0,this.intensity=0,this.voices=new Set,this.failed=!1,this.nodes=[],this.lanes={},this.mixFrom=[...z.explore],this.mixTo=[...z.explore],this.mixStart=0,this.mixEnd=0,this.maxVoices=0,this.droppedVoices=0,this.skippedSteps=0,this.transitions=[]}attach(e){if(!(!e||this.ctx===e||this.failed)){this.ctx&&this.dispose();try{this.ctx=e,this.bus=e.createGain(),this.nodes.push(this.bus),this.bus.gain.value=0,this.bus.connect(e.destination),this.duck=e.createGain(),this.nodes.push(this.duck),this.duck.gain.value=1,this.duck.connect(this.bus);for(let a of O){let r=e.createGain();this.nodes.push(r),this.lanes[a]=r,r.gain.value=z[this.phase][O.indexOf(a)];let l=a==="padL"||a==="padR"||a==="bass"?this.duck:this.bus;if((a==="padL"||a==="padR")&&e.createStereoPanner){let o=e.createStereoPanner();this.nodes.push(o),o.pan.value=a==="padL"?-.62:.62,r.connect(o),o.connect(l)}else r.connect(l)}let s=a=>{let r=new Float32Array(25),l=new Float32Array(25);for(let o=1;o<25;o++)r[o]=2*Math.sin(2*Math.PI*o*a)/(Math.PI*o),l[o]=2*(1-Math.cos(2*Math.PI*o*a))/(Math.PI*o);return e.createPeriodicWave(r,l)};this.pulse=s(.25),this.narrowPulse=s(.125),this.padWave=e.createPeriodicWave(new Float32Array(9),new Float32Array([0,1,.3,.15,.08,.035,.015,.005,.002])),this.noise=e.createBuffer(1,Math.ceil(e.sampleRate*.2),e.sampleRate);let t=this.noise.getChannelData(0),n=817;for(let a=0;a<t.length;a++)n=Math.imul(n,1664525)+1013904223|0,t[a]=(n>>>0)/2147483648-1}catch{this.dispose(),this.failed=!0}}}setEnabled(e){this.enabled=!!e,this.enabled||this.stop()}setVolume(e){let s=Number(e);Number.isFinite(s)&&(this.volume=V(s,0,1),this.active&&this.fade(this.volume*.6))}fade(e){if(!this.bus)return;let s=this.ctx.currentTime,t=this.bus.gain;Rt(t,s,t.value),t.linearRampToValueAtTime(e,s+.055)}mixAt(e,s){let t=this.mixEnd>this.mixStart?V((s-this.mixStart)/(this.mixEnd-this.mixStart),0,1):1;return this.mixFrom[e]+(this.mixTo[e]-this.mixFrom[e])*t}setMix(e,s,t=!1){let n=z[e]||z.explore,a=O.map((r,l)=>this.mixAt(l,s));this.mixFrom=a,this.mixTo=[...n],this.mixStart=s,this.mixEnd=t?s:s+de*this.tick;for(let r=0;r<O.length;r++){let l=this.lanes[O[r]]?.gain;l&&(l.cancelScheduledValues(s),l.setValueAtTime(t?n[r]:a[r],s),t||l.linearRampToValueAtTime(n[r],this.mixEnd))}this.phase=e}reset(){this.stop(),this.step=0,this.next=0,this.phase=this.pending=this.requested="explore",this.lastChangeStep=-64,this.pendingSince=0,this.sampleAt=0,this.intensity=0,this.setMix("explore",this.ctx?.currentTime||0,!0),this.transitions.length=0}stop(){if(this.active=!1,!this.ctx)return;this.fade(0);let e=this.ctx.currentTime;for(let s of this.voices)try{Rt(s.gain.gain,e,s.gain.gain.value),s.gain.gain.linearRampToValueAtTime(0,e+.055),s.osc.stop(e+.06)}catch{}}dispose(){this.stop();for(let e of[...this.voices]){try{e.osc.stop()}catch{}e.cleanup()}for(let e of this.nodes)try{e.disconnect()}catch{}this.nodes.length=0,this.lanes={},this.bus=null,this.duck=null,this.noise=null,this.ctx=null}update({playing:e,time:s=0,bossKilled:t=!1,bossActive:n=void 0,world:a=void 0,intensity:r=void 0}){if(!this.failed)try{if(!e||!this.enabled||!this.ctx||this.ctx.state!=="running"){this.active&&this.stop();return}let l=this.ctx.currentTime;l>=this.sampleAt&&(this.intensity=a?ye(a):r,this.sampleAt=l+.25);let o=Number.isFinite(this.intensity)?be(this.intensity,this.requested,!!n):ge(s,t,n);o!==this.pending&&(this.pending=o,this.pendingSince=l);let c=f=>f==="boss"?2:f==="siege"?1:0;if((n||l-this.pendingSince>=(c(o)>c(this.requested)?.65:3))&&(this.requested=o),this.active||(this.active=!0,this.next=l+.025,this.setMix(this.phase,l,!0),this.fade(this.volume*.6)),this.next<l-.04){let f=Math.ceil((l+.025-this.next)/this.tick);this.next+=f*this.tick,this.step+=f,this.skippedSteps+=f}for(;this.next<l+.16;)this.scheduleStep(this.next),this.next+=this.tick,this.step++}catch{this.failed=!0,this.stop()}}scheduleStep(e){if(this.step%pe===0&&this.requested!==this.phase&&this.step-this.lastChangeStep>=(this.requested==="boss"?32:64)&&(this.setMix(this.requested,e),this.lastChangeStep=this.step,this.transitions.length===16&&this.transitions.shift(),this.transitions.push({step:this.step,phase:this.phase,at:e})),this.step%4===0&&this.duck){let s=this.duck.gain;s.setValueAtTime(1,e),s.linearRampToValueAtTime(.55,e+.012),s.exponentialRampToValueAtTime(1,e+this.tick*1.6)}for(let s of Wt[this.step%It])this.note(s,e)}note(e,s){let t=O.indexOf(e.lane);if(t>=0&&this.mixAt(t,s)<.001&&this.mixTo[t]<.001)return;if(this.voices.size>=fe){this.droppedVoices++;return}let n=this.ctx,a=e.type==="noise",r=a?n.createBufferSource():n.createOscillator(),l=n.createGain(),o=e.beats*60/this.bpm,c=e.voice==="pad"?.045:.009,f=s+o+c,h=null;if(a)r.buffer=this.noise,h=n.createBiquadFilter(),h.type=e.voice==="hat"?"highpass":"bandpass",h.frequency.value=e.voice==="hat"?5200:1800,h.Q.value=.65;else{e.type==="custom"?r.setPeriodicWave(e.voice==="pad"?this.padWave:e.voice==="arp"||e.voice==="drive"?this.narrowPulse:this.pulse):r.type=e.type;let b=440*2**((e.midi-69)/12);r.frequency.setValueAtTime(b,s),e.voice==="kick"&&r.frequency.exponentialRampToValueAtTime(45,s+o)}let d=e.voice==="pad"?.055:a?.002:.004;l.gain.setValueAtTime(0,s),l.gain.linearRampToValueAtTime(e.gain,s+d),e.voice==="pad"?l.gain.setValueAtTime(e.gain*.8,s+o*.8):a||l.gain.exponentialRampToValueAtTime(e.gain*.6,s+o*.6),l.gain.exponentialRampToValueAtTime(1e-4,s+o),l.gain.linearRampToValueAtTime(0,f),h?(r.connect(h),h.connect(l)):r.connect(l),l.connect(this.lanes[e.lane]||this.bus);let m=!1,u={osc:r,gain:l,cleanup:()=>{m||(m=!0,r.disconnect(),h?.disconnect(),l.disconnect(),this.voices.delete(u))}};this.voices.add(u),this.maxVoices=Math.max(this.maxVoices,this.voices.size),r.onended=u.cleanup,r.start(s),r.stop(f)}};var Me=Math.PI*2,ke=(i,e,s)=>Math.max(e,Math.min(s,i));function Et(i,e){return Math.abs(i)>Math.abs(e)?i<0?"west":"east":e<0?"north":"south"}var Z=class{constructor(){this.reset(0,0,0,0,1)}reset(e,s,t,n,a){this.x=e,this.y=s,this.time=t,this.phase=0,this.walk=0,this.dash=0,this.face=this.previous=Et(n,a),this.turn=1,this.lean=0,this.step=0,this.next=1,this.mix=0,this.lightX=0,this.lightY=-30}update(e,s,t,n,a=!1){let r=ke(n-this.time,0,.1);if(r<=0)return this;let l=Math.hypot(s-this.x,t-this.y),o=l>.02&&e.dash<=0;this.x=s,this.y=t,this.time=n;let c=this.face==="east"||this.face==="west",f=Math.abs(Math.abs(e.dx)-Math.abs(e.dy))<.12,h=Math.abs(e.dx)+Math.abs(e.dy)<.01?this.face:f?c?e.dx<0?"west":"east":e.dy<0?"north":"south":Et(e.dx,e.dy);h!==this.face&&(this.previous=this.face,this.face=h,this.turn=0),this.turn=Math.min(1,this.turn+r/.1),this.walk+=((o?1:0)-this.walk)*(1-Math.exp(-r*20)),this.dash+=((e.dash>0?1:0)-this.dash)*(1-Math.exp(-r*28)),o&&(this.phase=(this.phase+Math.min(l,40)/24)%4),this.step=Math.floor(this.phase),this.next=(this.step+1)%4;let d=this.phase-this.step;this.mix=d*d*(3-2*d);let m=e.dash>0?e.dx*.12:0;this.lean+=(m-this.lean)*(1-Math.exp(-r*20));let u=a?0:Math.sin(this.phase*Me/4)*2*this.walk;return this.lightX=(this.face==="west"?12:this.face==="east"?20:this.face==="north"?-22:22)+u,this.lightY=this.face==="east"?-34:this.face==="north"?-26:-22,this}};var $t={west:{sheet:"walkLeft",scale:.175,idle:5,cycle:[0,1,4,6],frames:[{rect:[51,22,350,409],anchor:[181,404],lantern:[261,294]},{rect:[491,25,340,405],anchor:[183,401],lantern:[254,292]},{rect:[929,22,334,405],anchor:[185,400],lantern:[245,295]},{rect:[1381,23,340,401],anchor:[171,397],lantern:[249,296]},{rect:[51,456,366,408],anchor:[181,404],lantern:[275,291]},{rect:[494,453,356,412],anchor:[180,407],lantern:[262,294]},{rect:[933,453,342,414],anchor:[182,409],lantern:[249,293]},{rect:[1376,453,348,414],anchor:[176,409],lantern:[254,294]}]},east:{sheet:"walkRight",scale:.17073170731707318,idle:1,cycle:[0,1,4,6],frames:[{rect:[93,17,330,418],anchor:[166,413],lantern:[272,211]},{rect:[501,17,306,420],anchor:[174,415],lantern:[268,211]},{rect:[932,17,309,420],anchor:[174,415],lantern:[270,211]},{rect:[1370,16,335,421],anchor:[171,416],lantern:[268,213]},{rect:[81,450,342,421],anchor:[173,416],lantern:[278,209]},{rect:[503,450,314,423],anchor:[173,418],lantern:[277,210]},{rect:[936,450,313,424],anchor:[174,419],lantern:[274,210]},{rect:[1367,451,338,422],anchor:[173,417],lantern:[272,210]}]}},Ot=[{name:"front_upper",source_rect:[80,81,528,535],alpha_bbox:[82,83,606,614],hip_attach_in_source:[[231,349],[303,349]],lantern_center_in_source:[469,396]},{name:"front_screen_left_leg",source_rect:[663,239,177,377],alpha_bbox:[665,241,838,614],hip_pivot_in_source:[107,19]},{name:"front_screen_right_leg",source_rect:[1023,239,175,377],alpha_bbox:[1025,241,1196,614],hip_pivot_in_source:[59,19]},{name:"back_upper",source_rect:[52,656,569,508],alpha_bbox:[54,658,619,1162],hip_attach_in_source:[[248,310],[323,310]],lantern_center_in_source:[57,369]},{name:"back_screen_left_leg",source_rect:[665,780,163,381],alpha_bbox:[667,782,826,1159],hip_pivot_in_source:[88,18]},{name:"back_screen_right_leg",source_rect:[1024,780,164,382],alpha_bbox:[1026,782,1186,1160],hip_pivot_in_source:[56,18]}];var H=.56;function K(i,e={x:0,y:0}){let s,t,n=i.lean||0,a=i.face==="north"||i.face==="south";if(a){let r=Ot.find(o=>o.name===(i.face==="north"?"back_upper":"front_upper")),l=r.hip_attach_in_source.reduce((o,c)=>o+c[0],0)/2;s=(r.lantern_center_in_source[0]-l)*.1,t=(r.lantern_center_in_source[1]-700)*.1,n+=Math.sin(i.phase*Math.PI/2)*.018*i.walk*(1-i.dash)}else{let r=$t[i.face],l=i.dash>.5?r.cycle[Math.floor(r.cycle.length/4)]:i.walk>.15?r.cycle[Math.floor(i.phase/4*r.cycle.length)%r.cycle.length]:r.idle,o=r.frames[l];s=(o.lantern[0]-o.anchor[0])*r.scale,t=(o.lantern[1]-o.anchor[1])*r.scale}return e.x=(s*Math.cos(n)-t*Math.sin(n))*H,e.y=(s*Math.sin(n)+t*Math.cos(n)+(a?i.dash*2:0))*H,e}var j=Object.freeze({range:275,interval:1.6,linkedInterval:1,beamLife:.2});function nearestGuardLamp(world){
  if(world.status!=="playing"||!world.lit)return null;
  const px=world.player.x,py=world.player.y;
  let lamp=null,best=(j.range+70)*(j.range+70);
  for(const t of world.lamps){
    if(!t.lit)continue;
    const dx=px-t.x,dy=py-t.y,d=dx*dx+dy*dy;
    if(d<=best&&(!lamp||d<best)){lamp=t;best=d;}
  }
  return lamp&&best>=(j.range-90)*(j.range-90)?lamp:null;
}
function drawGuardRange(ctx,world) {
  const t=nearestGuardLamp(world);
  if(!t)return;
  const angle=Math.atan2(world.player.y-t.y,world.player.x-t.x);
  ctx.save();
  ctx.setLineDash([8,9]);
  ctx.lineWidth=2;
  ctx.strokeStyle="#e3d2978c";
  ctx.beginPath();
  ctx.arc(t.x,t.y,j.range,angle-.61,angle+.61);
  ctx.stroke();
  ctx.restore();
}
const EAST_PIER={
  startsAt:25,closesAt:105,windup:2.2,cash:[[1438,608],[1462,598],[1486,613],[1451,634],[1479,642],[1496,637]],
  // A front and staggered rear rank on concentric arcs. Same wave, normal chase.
  pack:[[1532,559],[1517,586],[1535,618],[1499,613],[1480,637],[1557,581],[1509,652]]
};
/** One optional same-wave opportunity. No change to regular spawns or boss clock. */
function advanceEastPier(world){
 let s=world.eastPier;
 if(!s){
  if(world.time<EAST_PIER.startsAt||world.time>EAST_PIER.closesAt||world.lit!==3)return;
  // Keep the cue out of unrelated early rooms, and leave a fair tell before bodies appear.
  if(Math.hypot(world.player.x-1180,world.player.y-380)>325)return;
  s=world.eastPier={phase:"tell",at:world.time,ids:new Set(),cache:new Set(),cacheXP:0,edgeShots:0,edgeHits:0,focusShots:0};
  world.message("东栈桥 · 红浪是来敌，绿菱才是余烬");
  world.burst(1466,620,"#ffe7a0",12);
  return;
 }
 if(s.phase!=="tell"||world.time<s.at+EAST_PIER.windup)return;
 if(world.time>EAST_PIER.closesAt){s.phase="skipped";return;}
 if(world.enemies.count+EAST_PIER.pack.length>L.enemy-1||world.gems.count+EAST_PIER.cash.length>L.xp)return;
 // Never spawn in immediate contact. The watch cluster is from the same authored wave.
 if(EAST_PIER.pack.some(([x,y])=>Math.hypot(world.player.x-x,world.player.y-y)<65))return;
 s.phase="live";s.liveAt=world.time;
 for(const [index,[x,y]] of EAST_PIER.pack.entries()){
   const o=world.enemy(index===2?"charger":"chaser",x,y);
   if(o)s.ids.add(o.id);
 }
 for(const [index,[x,y]] of EAST_PIER.cash.entries()){
  const g=world.gems.spawn({x,y,value:index<2?3:2});
  if(g)s.cache.add(g);
 }
}
// Reuse the actual nearest-target rule (including equal-distance last selection).
function beaconTarget(world,lamp){
 let target=null,best=j.range;
 world.enemies.each(o=>{const d=Math.hypot(o.x-lamp.x,o.y-lamp.y);if(d<=best){best=d;target=o;}});
 return target;
}
function eastSplashEligible(s,lamp,target){
 if(s?.phase!=="live"||s.edgeShots>=4||!target||!s.ids.has(target.id))return false;
 const r=Math.hypot(target.x-lamp.x,target.y-lamp.y);
 return r>=j.range-74&&r<=j.range;
}
function eastSplashSibling(s,lamp,target,o){
 return o!==target&&o.kind==="chaser"&&s.ids.has(o.id)&&
  Math.hypot(o.x-target.x,o.y-target.y)<=74&&Math.hypot(o.x-lamp.x,o.y-lamp.y)<=j.range;
}
// East-pier priority only while the keeper is working inside the seaward lane.
function eastCannonTarget(world,lamp,nearest){
 const state=world.eastPier, p=world.player;
 if(lamp!==world.lamps[1]||state?.phase!=="live"||state.edgeShots>=4)return nearest;
 const x=p.x-lamp.x,y=p.y-lamp.y,r=Math.hypot(x,y);
 if(x<0||y<0||r<j.range-125||r>j.range)return nearest;
 // Do not divert a normal shot while the keeper is surrounded at arm's length.
 const wave=[];let contact=false;
 world.enemies.each(o=>{
   if(Math.hypot(o.x-p.x,o.y-p.y)<49)contact=true;
   if(state.ids.has(o.id))wave.push(o);
 });
 if(contact)return nearest;
 let candidate=null,best=Infinity;
 for(const o of wave){
   if(!eastSplashEligible(state,lamp,o)||!wave.some(peer=>eastSplashSibling(state,lamp,o,peer)))continue;
   const d=Math.hypot(o.x-lamp.x,o.y-lamp.y);
   if(d<best||(d===best&&o.id<candidate.id)){candidate=o;best=d;}
 }
 return candidate||nearest;
}
function eastMoment(world,lamp,e){
 if(e.phase!=="live"||e.edgeShots>=4||(lamp.gunCD||0)>.28||!e.ids.size||Math.hypot(world.player.x-lamp.x,world.player.y-lamp.y)>360)return null;
 const nearest=eastCannonTarget(world,lamp,beaconTarget(world,lamp));let target=null;
 if(eastSplashEligible(e,lamp,nearest)){
  world.enemies.each(o=>{if(!target&&eastSplashSibling(e,lamp,nearest,o))target=nearest;});
 }
 return target;
}
function drawEastChoiceMarks(ctx,world,lamp,state){
 const target=eastMoment(world,lamp,state),p=world.player;
 // Two short ground chevrons converge on the local lane while its current
 // splash opportunity is real. No shield ring, projectile repaint or safety claim.
 if(target&&Math.hypot(target.x-p.x,target.y-p.y)<245){
  const a=Math.atan2(target.y-lamp.y,target.x-lamp.x),u=Math.cos(a),v=Math.sin(a);
  const x=lamp.x+(j.range-30)*u,y=lamp.y+(j.range-30)*v;
  ctx.save();ctx.strokeStyle="#ffd78bdc";ctx.lineWidth=2.4;ctx.setLineDash([]);
  for(const k of [-1,1]){
   ctx.beginPath();ctx.moveTo(x+(11*v-8*u)*k,y+(-11*u-8*v)*k);
   ctx.lineTo(x+4*v*k,y-4*u*k);ctx.lineTo(x+(11*v+8*u)*k,y+(-11*u+8*v)*k);ctx.stroke();
  }
  ctx.restore();
 }
 // Only real, unclaimed east-pier pickups are outlined. Ordinary gems remain unmarked.
 const cluster=liveEmbers(state); if(!cluster)return;
 const {x:cx,y:cy}=cluster;
 if(Math.hypot(cx-p.x,cy-p.y)>540)return;
 ctx.save();ctx.lineJoin="round";ctx.setLineDash([]);
 const pulse=1.5*Math.sin(world.time*4);
 ctx.beginPath();
 for(const gem of state.cache){
   if(!gem.active)continue;
   const r=11+pulse, x=gem.x,y=gem.y;
   ctx.moveTo(x,y-r);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r,y);ctx.closePath();
 }
 ctx.strokeStyle="#082533";ctx.lineWidth=4.4;ctx.stroke();
 ctx.strokeStyle="#6effc5";ctx.lineWidth=2;ctx.stroke();
 ctx.restore();
}
function liveEmbers(s){
 let x=0,y=0,n=0,total=0,extent=0;
 for(const g of s.cache)if(g.active){x+=g.x;y+=g.y;total+=g.value;n++}
 if(!n)return null;x/=n;y/=n;
 for(const g of s.cache)if(g.active)extent=Math.max(extent,Math.abs(g.y-y));
 return {x,y,total,extent};
}
// Red serrated wakes move toward the defenders. No countdown promise: the
// original safe-spawn gate can hold this phase while someone stands on the pier.
function drawEastApproachWake(ctx,world,lamp,state){
 if(state.phase!=="tell"||world.time<state.at)return;
 ctx.save();ctx.lineJoin=ctx.lineCap="round";ctx.setLineDash([]);
 const elapsed=world.time-state.at;
 for(const [k,[x,y]] of EAST_PIER.pack.entries()){
   if(k===3||k===4||k===5)continue;
   const a=Math.atan2(lamp.y-y,lamp.x-x);
   ctx.save();ctx.translate(x,y);ctx.rotate(a);
   const f=(elapsed*1.6+k*.1)%1;
   ctx.beginPath();
   for(const tip of [10*f,10*f-9]){
    ctx.moveTo(tip-7,-7);ctx.lineTo(tip,0);ctx.lineTo(tip-7,7);
   }
   ctx.lineWidth=5;ctx.strokeStyle="#301b28";ctx.stroke();
   ctx.lineWidth=2.5;ctx.strokeStyle="#ff826b";ctx.stroke();ctx.restore();
 }
 ctx.restore();
}
// Keep the cue within view even if the actual stack is below a narrow screen.
// Dot rows are labels, not targets. Never place a label over the keeper.
function drawPierSignal(ctx,world,cx,cy,scale,w,h){
 const state=world.eastPier;
 if(!state||world.status!=="playing"||w<225||h<260)return;
 // Once the crowd swallows the keeper, a tiny two-tone bracket follows
 // the real player's head. It is deliberately not a health or invincibility ring.
 if(state.phase==="live"&&Math.hypot(world.player.x-1450,world.player.y-600)<265){
   let close=0;
   world.enemies.each(foe=>{if(Math.hypot(foe.x-world.player.x,foe.y-world.player.y)<46)close++});
   if(close>0){
     const ax=w/2+(world.player.x-cx)*scale,ay=h/2+(world.player.y-cy-40)*scale;
     ctx.save();ctx.translate(ax,ay);ctx.beginPath();ctx.moveTo(-7,-4);ctx.lineTo(0,1);ctx.lineTo(7,-4);
     ctx.strokeStyle="#112032";ctx.lineWidth=5;ctx.stroke();
     ctx.strokeStyle="#ffed9b";ctx.lineWidth=2.4;ctx.stroke();ctx.restore();
   }
 }
 const incoming=state.phase==="tell"&&world.time<=EAST_PIER.closesAt;
 const p=incoming?{x:1520,y:601,extent:51}:state.phase==="live"?liveEmbers(state):null;
 if(!p)return;
 const dx=(p.x-cx)*scale,dy=(p.y-cy)*scale;
 if(Math.hypot(dx,dy)>550*scale)return;
 const name=incoming?"来敌":"余烬 "+p.total, color=incoming?"#ff907a":"#82ffcb";
 ctx.save();ctx.font='bold 13px "Noto Sans CJK SC","PingFang SC",sans-serif';
 const hw=Math.ceil(ctx.measureText(name).width/2)+19;
 const safeY=Math.min(121,h*.26),bottom=h-Math.min(143,h*.28);
 const x0=w/2+dx,y0=h/2+dy-(p.extent+28)*scale;
 let x=Math.max(hw+10,Math.min(w-hw-10,x0)),y=Math.max(safeY,Math.min(bottom,y0));
 const nearPlayer=(x,y)=>Math.abs(x-w/2)<hw+42&&y>h/2-80&&y<h/2+43;
 // While the credit card is on screen, place the value beside the cluster.
 // In tight portrait space keep the individual diamonds rather than covering
 // the hero or showing two overlapping readings.
 if(nearPlayer(x,y)||Math.abs(x-w/2)<165+hw&&y>=112&&y<201){
   x=w/2+(dx<0?-1:1)*(hw+79);
   y=Math.max(safeY,Math.min(bottom,Math.max(210,h/2-16)));
   if(x<hw+12||x>w-hw-12||y<195){ctx.restore();return}
 }
 if(y<safeY||nearPlayer(x,y)){ctx.restore();return}
 ctx.translate(x,y);ctx.strokeStyle=color;ctx.fillStyle="#091b29ee";ctx.lineWidth=1.25;
 ctx.beginPath();ctx.roundRect(-hw,-11,hw*2,22,7);ctx.fill();ctx.stroke();
 ctx.fillStyle=color;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(name,8,.5);
 ctx.save();ctx.translate(-hw+12,0);ctx.beginPath();ctx.lineWidth=2;
 if(incoming){
  for(const q of [-3,2]){ctx.moveTo(q+3,-4);ctx.lineTo(q-1,0);ctx.lineTo(q+3,4)}
  ctx.stroke();
 }else{
  ctx.moveTo(0,-6);ctx.lineTo(5,0);ctx.lineTo(0,6);ctx.lineTo(-5,0);ctx.closePath();ctx.fill();
 }
 ctx.restore();
 const a=Math.atan2(h/2+dy-y,w/2+dx-x);
 ctx.rotate(a);const t=Math.min((hw+1)/Math.abs(Math.cos(a)),12/Math.abs(Math.sin(a)));
 ctx.beginPath();ctx.moveTo(t+6,0);ctx.lineTo(t,-3);ctx.lineTo(t,3);ctx.closePath();ctx.fill();
 ctx.restore();
 return [x-hw-5,y-15,x+hw+5,y+15];
}
// First seaward trip only. Report observed HP snapshots, not attributed
// damage: pickups, level-ups and ordinary enemies may also change health.
function samplePierTrip(world){
 const s=world.eastPier;if(!s||s.phase==="skipped"||s.trip?.back!=null)return;
 const p=world.player,lamp=world.lamps[1],x=p.x-lamp.x,y=p.y-lamp.y;
 const r=Math.hypot(x,y),angle=Math.atan2(y,x),hp=Math.max(0,Math.ceil(p.hp));
 if(r<=j.range)s.wasInside=true;
 if(!s.trip){
  if(s.wasInside&&r>j.range&&angle>=.24&&angle<=.91&&world.time<=s.at+18){
    s.trip={out:hp,far:hp,r,at:world.time};
  }
  return;
 }
 const t=s.trip;
 if(r>t.r){t.r=r;t.far=hp}
 if(r<j.range-14)t.back=hp;
}
function pierTripLine(world){
 const t=world.eastPier?.trip;
 if(!t)return "";
 return " ｜ 首次出线 "+t.out+" → 最远 "+t.far+" → "+(t.back==null?"未回灯圈":"回灯 "+t.back)+"（生命）";
}
function drawEastLureBoundary(ctx,world){
 const e=world.eastPier,lamp=world.lamps[1];
 if(world.status!=="playing"||!lamp?.lit||!e||(e.phase!=="live"&&world.time>EAST_PIER.closesAt))return;
 if(e.phase==="live")drawEastChoiceMarks(ctx,world,lamp,e);
  else if(e.phase==="tell"&&Math.hypot(world.player.x-lamp.x,world.player.y-lamp.y)<360)drawEastApproachWake(ctx,world,lamp,e);
 if(e.phase==="live"){
  if(e.edgeShots>=4)return;
  let bodies=0;
  world.enemies.each(o=>{if(e.ids.has(o.id))bodies++;});
  if(bodies<2)return;
 }else if(e.phase!=="tell")return;
 // Keep this out of unrelated views and on the actual pier approach only.
 if(Math.hypot(world.player.x-lamp.x,world.player.y-lamp.y)>360)return;
 const start=.24,end=.91;
 ctx.save();
 ctx.lineCap="butt";
 ctx.lineWidth=1.85;
 ctx.strokeStyle="rgba(204,164,97,0.57)";
 ctx.setLineDash([8,7]);
 ctx.beginPath();ctx.arc(lamp.x,lamp.y,j.range,start,end);ctx.stroke();
 ctx.lineWidth=1.4;
 ctx.strokeStyle="rgba(204,164,97,0.40)";
 ctx.setLineDash([4,9]);
 ctx.beginPath();ctx.arc(lamp.x,lamp.y,j.range-74,start,end);ctx.stroke();
 ctx.restore();
}
// Same-world counters only; this never books an ordinary gem or regular cannon shot.
function eastLedger(world){
 const s=world.eastPier;
 return Number.isFinite(s?.liveAt)
  ? `东栈桥 · 灯炮扩散 ${s.edgeHits} 次命中 · 专属余烬 +${s.cacheXP}/14${s.focusShots?` · 东灯优先 ${s.focusShots} 炮`:""}` : "";
}
function eastRibbon(world){
 const s=world.eastPier;
 return Number.isFinite(s?.creditAt)&&world.time>=s.creditAt&&world.time-s.creditAt<4
  ? eastLedger(world) : "";
}
const eastReceipts=new WeakMap(),eastBlastVisuals=new WeakSet();
function creditEastReceipt(world,kind,x,y,amount){
 world.eastPier.creditAt=world.time;
 let pair=eastReceipts.get(world);
 if(!pair)eastReceipts.set(world,pair={});
 const old=pair[kind],time=world.time;
 pair[kind]=old&&time-old.last<=.34&&time-old.first<=.57?
  {x,y,total:old.total+amount,first:old.first,last:time}:{x,y,total:amount,first:time,last:time};
}
function drawEastReceipts(ctx,world,cx,cy,scale,width,height){
 const labelArea=drawPierSignal(ctx,world,cx,cy,scale,width,height);
 const pair=eastReceipts.get(world);
 if(!pair||world.status!=="playing"||width<160||height<140)return;
 const centerX=width/2,centerY=height/2;
 const safe=[centerX-42*scale,centerY-69*scale,centerX+42*scale,centerY+27*scale];
 const occupied=labelArea?[safe,labelArea]:[safe];
 const intersects=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
 for(const kind of ["splash","cache"]){
  const row=pair[kind];if(!row)continue;
  const age=world.time-row.last;if(age<0||age>=.88||world.time-row.first>1.12)continue;
  const sx=(row.x-cx)*scale+centerX,sy=(row.y-cy)*scale+centerY;
  if(sx<7||sx>width-7||sy<7||sy>height-7)continue;
  const splash=kind==="splash",label=splash?"东灯扩散 · "+row.total+" 命中":"东栈桥余烬 · +"+row.total+" 经验";
  ctx.save();ctx.font='bold 13px "Noto Sans CJK SC", "PingFang SC", "Microsoft YaHei", system-ui';ctx.textAlign="center";ctx.textBaseline="middle";
  const w=Math.ceil(ctx.measureText(label).width)+16,h=22;
  const dir=sx>=centerX?1:-1;
  const spots=[[sx+dir*(w/2+19),sy-17],[sx-dir*(w/2+19),sy-17],[sx,sy-31],[sx,sy+31]];
  let chosen;
  for(const [x,y] of spots){
   const ax=Math.max(w/2+9,Math.min(width-w/2-9,x)),ay=Math.max(h/2+9,Math.min(height-h/2-9,y));
   const a=[ax-w/2,ay-h/2,ax+w/2,ay+h/2];
   if(!occupied.some(b=>intersects(a,b))){chosen=a;break;}
  }
  if(chosen){
   const [x,y]=chosen;occupied.push(chosen);
   const tone=splash?"#ffe2a0":"#acf5df";
   ctx.globalAlpha=Math.min(1,(.88-age)*5);ctx.fillStyle="#13212bf2";
   ctx.fillRect(x,y,w,h);ctx.strokeStyle=tone;ctx.lineWidth=1;ctx.strokeRect(x+.5,y+.5,w-1,h-1);
   ctx.fillStyle=tone;ctx.fillText(label,x+w/2,y+h/2+.5);
   if(!intersects([sx-7,sy-7,sx+7,sy+7],safe)){
    ctx.beginPath();ctx.arc(sx,sy,splash?5:4,0,Math.PI*2);ctx.stroke();
   }
  }
  ctx.restore();
 }
}

function eastPierSplash(world,lamp,target,damage){
 const s=world.eastPier;if(lamp!==world.lamps[1]||!eastSplashEligible(s,lamp,target))return;
 const crowd=[];world.enemies.each(e=>{
    if(eastSplashSibling(s,lamp,target,e))crowd.push([Math.hypot(e.x-target.x,e.y-target.y),e]);
 });
 const picks=crowd.sort((a,b)=>a[0]-b[0]||a[1].id-b[1].id).slice(0,2);
 if(!picks.length)return;
 s.edgeShots++;s.edgeHits+=picks.length;
 for(const [,e] of picks)world.hit(e,Math.max(1,Math.round(damage*.48)));
 const blast=world.blasts.spawn({x:target.x,y:target.y,r:74,life:.22,total:.22,team:"player",hits:picks.length});
 if(blast)eastBlastVisuals.add(blast);
 creditEastReceipt(world,"splash",target.x,target.y,picks.length);
}
function eastPierCollection(world,gem){
 const s=world.eastPier;if(s?.cache.delete(gem)){s.cacheXP+=gem.value;creditEastReceipt(world,"cache",gem.x,gem.y,gem.value);}
}

function Se(i){return Math.min(80,Math.round(20+i.player.damage*.6))}function Lt(i,e){if(i.status!=="playing")return;let s=i.lit===3?j.linkedInterval:j.interval;for(let t of i.lamps){if(t.shot&&(t.shot.life=Math.max(0,t.shot.life-e),t.shot.life||(t.shot=null)),!t.lit||(t.gunCD=Math.max(0,(t.gunCD||0)-e),t.gunCD>1e-9))continue;let nearest=beaconTarget(i,t),n=eastCannonTarget(i,t,nearest);if(!n)continue;if(n!==nearest)i.eastPier.focusShots++;let r=Se(i);t.shot={x:n.x,y:n.y-5,life:j.beamLife,damage:r},t.gunCD=s,t.shots=(t.shots||0)+1,i.beaconShots++,i.hit(n,r),eastPierSplash(i,t,n,r)}}function tt(i,e){i.save();for(let s of e.lamps){if(!s.shot)continue;let t=s.shot,n=Math.max(0,t.life/j.beamLife);i.globalAlpha=n,i.lineCap="round",i.strokeStyle="#81552f",i.lineWidth=5,i.beginPath(),i.moveTo(s.x,s.y-23),i.lineTo(t.x,t.y),i.stroke(),i.strokeStyle=e.lit===3?"#fff1ad":"#ffd184",i.lineWidth=2,i.stroke(),i.fillStyle="#fff4cc",i.fillRect(s.x-3,s.y-26,6,6);let a=3+5*(1-n);i.strokeStyle="#fff1ad",i.lineWidth=1.5,i.beginPath(),i.moveTo(t.x,t.y-a),i.lineTo(t.x+a,t.y),i.lineTo(t.x,t.y+a),i.lineTo(t.x-a,t.y),i.closePath(),i.stroke(),i.font="bold 11px system-ui",i.textAlign="center",i.fillStyle="#ffe4a0",i.fillText("\u706F\u70AE "+t.damage,s.x+(Math.abs(e.player.x-s.x)<44?57:0),s.y-38-5*(1-n))}i.restore()}var mt=Math.PI*2;function et(i,e,s,t,n,a=!1){let r=Math.max(0,Math.min(1,n));if(r>=1)return;let l=(1-r)*(1-r),o=1-Math.pow(1-r,3),c=t*(.12+.88*o),f=a?"#dcfff2":"#fff0c4",h=a?"#8ae5da":"#efb065";if(i.save(),i.translate(e,s),i.lineCap="round",r<.24){let d=1-r/.24;i.globalAlpha=d*.8,i.fillStyle=f,i.beginPath(),i.moveTo(-t*.13*d,0),i.quadraticCurveTo(-3,-3,0,-t*.18*d),i.quadraticCurveTo(3,-3,t*.13*d,0),i.quadraticCurveTo(3,3,0,t*.18*d),i.quadraticCurveTo(-3,3,-t*.13*d,0),i.fill()}i.strokeStyle=h,i.globalAlpha=l*.72,i.lineWidth=1.2+2.2*(1-r),i.beginPath();for(let d=0;d<5;d++){let m=d*mt/5+.21;i.moveTo(Math.cos(m)*c,Math.sin(m)*c),i.arc(0,0,c,m,m+.68)}i.stroke(),i.strokeStyle=f,i.globalAlpha=l*.62,i.lineWidth=1,i.beginPath();for(let d=0;d<3;d++){let m=d*mt/3+.8,u=c*.83;i.moveTo(Math.cos(m)*u,Math.sin(m)*u),i.arc(0,0,u,m,m+.35)}i.stroke(),i.strokeStyle=h,i.globalAlpha=Math.min(1,r*16)*l,i.lineWidth=1.6,i.beginPath();for(let d=0;d<8;d++){let m=d*mt/8+d%3*.12,u=c*(.64+d%3*.11),b=(3+d%3*2)*(1-r);i.moveTo(Math.cos(m)*u,Math.sin(m)*u),i.lineTo(Math.cos(m+.035)*(u+b),Math.sin(m+.035)*(u+b))}i.stroke(),i.restore()}var _=Object.freeze({cooldown:12,fuse:.22,radius:160,baseDamage:65,effect:.42});function Dt(){return{cooldown:0,pending:null,effect:null,held:!1,detonations:0,cleared:0,feedbackAt:-10}}// One defensive parry, confined to a real armed red circle and a Q detonation.
function tryCounterCircle(world,charge){
 let earliest=null;
 const p=world.player;
 world.blasts.each(b=>{
  if(b.team!=="enemy"||b.life<=0||b.life>.35+1e-9 ||
      Math.hypot(b.x-charge.x,b.y-charge.y)>_.radius ||
      Math.hypot(b.x-p.x,b.y-p.y)>b.r+13) return;
  if(!earliest||b.life<earliest.life) earliest=b;
 });
 if(!earliest)return 0;
 earliest.active=false;
 world.burst(earliest.x,earliest.y,"#b9f6e0",8);
 return 1;
}
function Ft(i,e,s){if(i.status!=="playing")return;let t=i.bomb;if(t.cooldown=Math.max(0,t.cooldown-s),t.effect&&(t.effect.life-=s,t.effect.life<=0&&(t.effect=null)),t.pending&&(t.pending.fuse-=s,t.pending.fuse<=1e-9)){let r=t.pending;t.pending=null;let l=0,o=0,kingSeen=false,kingLoss=0,kingDefeated=false;i.enemies.each(c=>{
  if(c.kind==="boss")kingSeen=true;
  if(Math.hypot(c.x-r.x,c.y-r.y)>_.radius+c.r)return;
  o++;
  const before=c.hp;
  i.hit(c,r.damage);
  if(c.kind==="boss"){kingLoss+=Math.max(0,before-Math.max(0,c.hp));kingDefeated ||= !c.active;}
});if(kingSeen)t.kingReceipt={loss:kingLoss,defeated:kingDefeated,until:i.time+3};i.hostiles.each(c=>{Math.hypot(c.x-r.x,c.y-r.y)<=_.radius+(c.r||0)&&(c.active=!1,l++)});let stopped=tryCounterCircle(i,r);t.cleared+=l,t.detonations++,t.effect={x:r.x,y:r.y,life:_.effect,hits:o,cleared:l},i.burst(r.x,r.y,"#b9f6e0",16),i.message(`\u9707\u6F6E\u5F39 \xB7 \u547D\u4E2D ${o} \u654C \xB7 \u6E05\u9664 ${l} \u5F39${stopped?" · 拆解 1 爆圈":""}${!o&&!l&&!stopped?" \xB7 \u8303\u56F4\u5185\u65E0\u76EE\u6807":""}`)}let n=!!e&&!t.held;if(t.held=!!e,!n)return;if(t.cooldown>1e-9||t.pending){i.time-t.feedbackAt>=1&&(i.message(`\u9707\u6F6E\u5F39\u51B7\u5374 ${Math.ceil(t.cooldown)} \u79D2`),t.feedbackAt=i.time);return}let a=i.player;t.pending={x:a.x,y:a.y,fuse:_.fuse,damage:_.baseDamage+a.damage},t.cooldown=_.cooldown}function Bt(i,e){let s=e.bomb;if(!s)return;let t=s.pending||s.effect;if(!t)return;if(s.effect&&!s.pending){let a=1-t.life/_.effect;et(i,t.x,t.y,_.radius,a,!0),i.save(),i.globalAlpha=Math.max(0,1-a),i.fillStyle="#fff1c8",i.font="bold 12px system-ui",i.textAlign="center",i.fillText(`\u547D\u4E2D ${t.hits} \xB7 \u6E05\u5F39 ${t.cleared}`,t.x,t.y-34-a*12),i.restore();return}let n=Math.max(0,Math.min(1,1-t.fuse/_.fuse));i.save(),i.translate(t.x,t.y),i.strokeStyle="#b9f6e0",i.globalAlpha=.3,i.lineWidth=1,i.beginPath(),i.arc(0,0,_.radius,0,Math.PI*2),i.stroke(),i.globalAlpha=.8,i.lineWidth=1.5,i.beginPath(),i.arc(0,0,16*(1-n)+4,0,Math.PI*2),i.stroke(),i.beginPath(),i.arc(0,0,22,-Math.PI/2,-Math.PI/2+Math.PI*2*n),i.stroke(),i.restore()}const harborDamageKinds=Object.freeze({
  contact:{label:"潮怪贴身",tip:"别沿岸贴边退，尽早从开阔一侧绕回灯炮边缘。"},
  charge:{label:"冲锋撞击",tip:"看到细长橙色预警线后，往线的侧面闪，不沿线后退。"},
  shot:{label:"飞行敌弹",tip:"弹道逼近时横穿扇形的侧缘；多路来弹时可留震潮弹清弹。"},
  blast:{label:"地面爆圈",tip:"粉色实线圈已经落地，优先冲出圈；震潮弹只拆一个符合时机的爆圈。"},
  king:{label:"潮王撞击",tip:"和潮王留出身位，借灯炮射程输出，不贴着本体绕。"},
});
function harborDamageLog(world, kind, loss){
  if(!Object.hasOwn(harborDamageKinds,kind)||!(loss>0))return;
  const trail=world.damageTrail??(world.damageTrail=[]);
  trail.push({at:world.time,kind,loss});
  if(trail.length>12)trail.shift();
}
function harborDamageSummary(world){
  if(world.status!=="lost")return null;
  const list=(world.damageTrail??[]).filter(x=>x.at>=world.time-6-1e-8);
  const final=list.at(-1);
  if(!final)return null;
  const groups=new Map();
  for(const x of list){const g=groups.get(x.kind)??{kind:x.kind,loss:0,hits:0};g.loss+=x.loss;g.hits++;groups.set(x.kind,g);}
  const ranked=[...groups.values()].sort((a,b)=>b.loss-a.loss||b.hits-a.hits||Number(b.kind===final.kind)-Number(a.kind===final.kind));
  const rounded=n=>Math.round(n*10)/10;
  return {
    sources:ranked.map(x=>harborDamageKinds[x.kind].label+" −"+rounded(x.loss)+(x.hits>1?"（"+x.hits+" 次）":"")).join(" · "),
    final:harborDamageKinds[final.kind].label,
    tip:harborDamageKinds[ranked[0].kind].tip,
  };
}
// Visual-only cue. The simulation continues to use its own original timing,
// collision, and recorded aim. The cue never feeds back into the world.
function harborChargeCue(enemy, player) {
  if (enemy.kind !== "charger" || enemy.phase !== "windup" ||
      !(enemy.timer > 0) || ![enemy.x,enemy.y,enemy.tx,enemy.ty,enemy.r,player.x,player.y].every(Number.isFinite)) return null;
  const dx = enemy.tx - enemy.x, dy = enemy.ty - enemy.y;
  const mag = Math.hypot(dx, dy);
  if (mag < 1e-6) return null;
  const ux = dx/mag, uy = dy/mag, vx = ux*400, vy = uy*400;
  // The world clamps both axes independently during a charge, so the path can
  // turn to run along an edge. Score each subsegment, not an extension through water.
  const duration=.55, radius=enemy.r+13, inv=1e-8;
  const tX=Math.abs(vx)>inv?Math.max(0,((vx>0?1588:12)-enemy.x)/vx):Infinity;
  const tY=Math.abs(vy)>inv?Math.max(0,((vy>0?1188:12)-enemy.y)/vy):Infinity;
  const cuts=[0,...[tX,tY].filter(t=>t>0&&t<duration).sort((a,b)=>a-b),duration];
  const track=t=>({x:enemy.x+vx*Math.min(t,tX),y:enemy.y+vy*Math.min(t,tY)});
  const path=cuts.map(track);
  let eta=Infinity;
  for(let i=1;i<path.length;i++){
    const a=path[i-1], b=path[i], len=Math.hypot(b.x-a.x,b.y-a.y);
    const px=player.x-a.x, py=player.y-a.y;
    if(Math.hypot(px,py)<radius){eta=enemy.timer+cuts[i-1];break;}
    if(len<inv)continue;
    const du=(b.x-a.x)/len,dv=(b.y-a.y)/len, along=px*du+py*dv, side=py*du-px*dv;
    if(Math.abs(side)>=radius)continue;
    const chord=Math.sqrt(radius*radius-side*side);
    if(along+chord<=0||along-chord>=len)continue;
    eta=enemy.timer+cuts[i-1]+Math.max(0,along-chord)/len*(cuts[i]-cuts[i-1]);break;
  }
  return {enemy, eta, path};
}
function harborUrgentCharge(world) {
  const cues=new Map(); let first=null;
  world.enemies.each(enemy=>{
    const c=harborChargeCue(enemy,world.player);
    if(!c)return;
    cues.set(enemy,c);
    if(!Number.isFinite(c.eta))return;
    if(!first||c.eta<first.eta-1e-6||
       Math.abs(c.eta-first.eta)<=1e-6 && enemy.id<first.enemy.id)first=c;
  });
  return {cues,first};
}
function drawHarborChargeCue(ctx,c,urgent,scale) {
  if(!c)return;
  const p=c.path;
  const curve=()=>{ctx.beginPath();ctx.moveTo(p[0].x,p[0].y);for(let i=1;i<p.length;i++)ctx.lineTo(p[i].x,p[i].y);};
  ctx.save();
  ctx.lineCap="round";ctx.lineJoin="round";
  if(!urgent){
    ctx.strokeStyle="#f09e6b78";ctx.lineWidth=1.6;
    ctx.setLineDash([4,7]);curve();ctx.stroke();ctx.restore();return;
  }
  const width=Math.max(3.5,2.6/Math.max(.35,scale));
  ctx.lineWidth=width+3.5;ctx.strokeStyle="#211520";curve();ctx.stroke();
  ctx.lineWidth=width;ctx.strokeStyle="#ff9559";curve();ctx.stroke();
  // A short series of chevrons show direction, not safety zones.
  ctx.strokeStyle="#fff2cb";ctx.lineWidth=Math.max(2,1.6/Math.max(.35,scale));
  const legs=[];let walked=0;
  for(let j=1;j<p.length;j++){
    const a=p[j-1],b=p[j],len=Math.hypot(b.x-a.x,b.y-a.y);
    if(len>1e-8){legs.push({a,b,len,start:walked});walked+=len;}
  }
  for(const distance of [34,67,100]){
    const leg=legs.find(g=>distance-g.start>=8&&g.start+g.len-distance>=7);
    if(!leg)continue;
    const {a,b,len,start}=leg,d=distance-start;
    const u=(b.x-a.x)/len,v=(b.y-a.y)/len,x=a.x+u*d,y=a.y+v*d;
    ctx.beginPath();ctx.moveTo(x-u*8-v*5,y-v*8+u*5);
    ctx.lineTo(x,y);ctx.lineTo(x-u*8+v*5,y-v*8-u*5);ctx.stroke();
  }
  ctx.restore();
}

var U=1/60,L={enemy:160,bullet:180,hostile:120,xp:180,particle:160,blast:48},st=[{id:"blast",name:"\u88C2\u6F6E\u7206\u7834\u5F39",note:"\u6BCF\u7B2C3\u8F6E\u81EA\u52A8\u9644\u52A0\u7206\u7834\u5F39\uFF0C\u547D\u4E2D\u6216\u5230\u65F6\u70B8\u4F24\u9644\u8FD1\u654C\u4EBA\uFF1B\u4E0D\u6E05\u654C\u5F39",tag:"\u81EA\u52A8 \xB7 \u6BCF3\u8F6E"},{id:"power",name:"\u805A\u7130\u955C",note:"\u94DC\u706F\u5F39\u4F24\u5BB3 +25%",tag:"\u4E3B\u6B66\u5668"},{id:"haste",name:"\u53CC\u68D8\u53D1\u6761",note:"\u5C04\u51FB\u95F4\u9694 \xD70.85",tag:"\u4E3B\u6B66\u5668"},{id:"split",name:"\u5206\u5149\u68F1\u955C",note:"\u6BCF\u8F6E +1 \u5F39\uFF08\u6700\u591A5\uFF09\uFF0C\u6563\u5C04\u8986\u76D6",tag:"\u6E05\u7FA4"},{id:"pierce",name:"\u7A7F\u96FE\u82AF",note:"\u5F39\u4E38\u989D\u5916\u8D2F\u7A7F 1 \u4E2A\u654C\u4EBA",tag:"\u7A7F\u900F"},{id:"orbit",name:"\u62A4\u8EAB\u5251\u9635",note:"\u589E\u52A0\u4E00\u67C4\u73AF\u7ED5\u5149\u5251\uFF08\u6700\u591A4\uFF09\uFF0C\u65A9\u654C\u5E76\u6D88\u9664\u63A5\u89E6\u7684\u654C\u5F39",tag:"\u8FD1\u8EAB\u4FDD\u62A4"},{id:"stride",name:"\u8F7B\u94DC\u8DB3\u5177",note:"\u79FB\u901F +10%\uFF0C\u51B2\u523A\u51B7\u5374 -0.25\u79D2",tag:"\u673A\u52A8"},{id:"magnet",name:"\u5F15\u70EC\u98CE\u7BB1",note:"\u62FE\u53D6\u8303\u56F4 +45\uFF0C\u7ACB\u5373\u56DE\u590D15\u751F\u547D",tag:"\u7EED\u822A"},{id:"hull",name:"\u94C6\u63A5\u62A4\u7532",note:"\u6700\u5927\u751F\u547D +20\uFF0C\u56DE\u590D30\u751F\u547D",tag:"\u751F\u5B58"}],I=(i,e,s)=>Math.max(e,Math.min(s,i)),W=class{constructor(e){this.items=Array.from({length:e},()=>({active:!1})),this.cursor=0}spawn(e){for(let s=0;s<this.items.length;s++){let t=(this.cursor+s)%this.items.length,n=this.items[t];if(!n.active){for(let a of Object.keys(n))delete n[a];return Object.assign(n,e,{active:!0}),this.cursor=(t+1)%this.items.length,n}}return null}each(e){for(let s of this.items)s.active&&e(s)}get count(){return this.items.reduce((e,s)=>e+!!s.active,0)}},N=class{constructor(e=817){this.seed=e>>>0,this.rng=this.seed||1,this.time=0,this.status="playing",this.reason="",this.kills=0,this.level=1,this.xp=0,this.need=6,this.choices=[],this.nextId=1,this.wave=0,this.spawnAt=0,this.bossSpawned=!1,this.bossKilled=!1,this.bossWave=0,this.bossesDefeated=0,this.nextBossAt=140,this.bossWarned=!1,this.harborSecured=!1,this.deflected=0,this.upgrades={},this.surge=0,this.beaconShots=0,this.mastery=0,this.player={x:800,y:600,px:800,py:600,hp:100,maxHp:100,speed:190,damage:19,interval:.56,shots:1,pierce:0,orbit:0,magnet:65,fire:0,dashCD:0,dash:0,dx:1,dy:0,inv:0},this.keeperPose=new Z,this.keeperPose.reset(800,600,0,1,0),this.lampAnchor={x:0,y:0},this.lamps=[{x:420,y:380,progress:0,lit:!1},{x:1180,y:380,progress:0,lit:!1},{x:800,y:940,progress:0,lit:!1}],this.enemies=new W(L.enemy),this.bullets=new W(L.bullet),this.hostiles=new W(L.hostile),this.gems=new W(L.xp),this.particles=new W(L.particle),this.blasts=new W(L.blast),this.bomb=Dt(),this.round=0,this.blastDetonations=0,this.orbitHit=new Map,this.flash=0,this.messages=[],this.message("\u5DE1\u4EAE\u4E09\u5EA7\u6E2F\u706F\uFF0C\u51C6\u5907\u8FCE\u51FB\u6F6E\u738B")}random(){return this.rng=Math.imul(1664525,this.rng)+1013904223>>>0,this.rng/4294967296}message(e){this.messages.push({text:e,until:this.time+4}),this.messages.length>4&&this.messages.shift()}get lit(){return this.lamps.filter(e=>e.lit).length}get bossActive(){return this.enemies.items.some(e=>e.active&&e.kind==="boss")}get bossLabel(){return this.bossActive?`\u6F6E\u738B ${this.bossWave||1} \u6765\u88AD`:`\u6F6E\u738B ${this.bossWave+1} \xB7 ${Math.max(0,Math.ceil(this.nextBossAt-this.time))}\u79D2`}get dps(){return Math.round(this.player.damage*this.player.shots/(this.player.interval*(this.surge>0?.6:1)))}hurt(e,kind){let s=this.player, before=s.hp;if(s.inv>0||s.dash>0||before<=0)return;s.hp=Math.max(0,before-e),harborDamageLog(this,kind,before-s.hp),s.inv=.65,this.flash=.18,s.hp<=0&&(this.status="lost",this.reason="\u706F\u706B\u7184\u706D")}burst(e,s,t,n=8){for(let a=0;a<n;a++){let r=a*Math.PI*2/n+this.time;this.particles.spawn({x:e,y:s,vx:Math.cos(r)*55,vy:Math.sin(r)*55,life:.45,color:t})}}enemy(e,s,t){let n=1+Math.min(this.time,140)/150;return this.enemies.spawn({id:this.nextId++,kind:e,x:s,y:t,px:s,py:t,r:e==="boss"?44:e==="charger"?19:e==="ranged"?17:13,hp:e==="boss"?900+this.lamps.filter(a=>!a.lit).length*180:(e==="charger"?85:e==="ranged"?45:32)*n,maxHp:e==="boss"?900+this.lamps.filter(a=>!a.lit).length*180:0,speed:e==="boss"?42:e==="charger"?65:e==="ranged"?58:74+Math.min(this.time,140)*.18,phase:"move",timer:e==="boss"?2:1.5+this.random()*1.5,tx:s,ty:t,hit:0})}spawnEnemy(){if(this.enemies.count>=L.enemy-1)return;let e=this.player,s=this.random()*Math.PI*2,t=500+this.random()*100,n=I(e.x+Math.cos(s)*t,30,1570),a=I(e.y+Math.sin(s)*t,30,1170),r=this.random();this.enemy(this.time>28&&r>.76?"charger":this.time>14&&r>.52?"ranged":"chaser",n,a)}gem(e,s,t){if(!this.gems.spawn({x:e,y:s,value:t})){let n=this.gems.items.find(a=>a.active);n&&(n.value+=t)}}hit(e,s){e.hp-=s,e.hit=.12,e.hp<=0&&e.active&&(e.active=!1,this.kills++,this.gem(e.x,e.y,e.kind==="boss"?30:e.kind==="chaser"?2:4),this.burst(e.x,e.y,"#efbb67"),this.orbitHit.delete(e.id),e.kind==="boss"&&(this.bossKilled=!0,this.bossesDefeated++,this.nextBossAt=this.time+75,this.bossWarned=!1,this.message(`\u6F6E\u738B\u5DF2\u9000 \xB7 75\u79D2\u540E\u518D\u4E34 \xB7 \u5DF2\u51FB\u9000 ${this.bossesDefeated}`)))}explodeFriendly(e){if(e.exploded)return;e.exploded=!0;let s=0;this.enemies.each(t=>{Math.hypot(t.x-e.x,t.y-e.y)<=58+t.r&&(s++,this.hit(t,e.damage))}),this.blastDetonations++,this.blasts.spawn({x:e.x,y:e.y,r:58,life:.38,total:.38,team:"player",hits:s}),this.burst(e.x,e.y,"#ffc779",12)}offer(){if(this.level===2){this.choices=["split","orbit","pierce"].map(s=>st.find(t=>t.id===s)),this.status="upgrade";return}let e=st.filter(s=>s.id!=="split"||this.player.shots<5).filter(s=>s.id!=="orbit"||this.player.orbit<4);this.choices=[];for(let s=0;s<3;s++){let t=Math.floor(this.random()*e.length);this.choices.push(e.splice(t,1)[0])}this.status="upgrade"}choose(e){if(this.status!=="upgrade"||!this.choices.some(t=>t.id===e))return!1;let s=this.player;return this.upgrades[e]=(this.upgrades[e]||0)+1,e==="power"&&(s.damage*=1.25),e==="haste"&&(s.interval=Math.max(.12,s.interval*.85)),e==="split"&&s.shots++,e==="pierce"&&s.pierce++,e==="orbit"&&s.orbit++,e==="stride"&&(s.speed*=1.1),e==="magnet"&&(s.magnet+=45,s.hp=Math.min(s.maxHp,s.hp+15)),e==="hull"&&(s.maxHp+=20,s.hp=Math.min(s.maxHp,s.hp+30)),this.choices=[],this.status="playing",this.xp>=this.need&&this.levelUp(),!0}levelUp(){this.xp-=this.need,this.level++,this.need=Pt(this.need,this.level),this.offer()}pause(){this.status==="playing"&&(this.status="paused")}resume(){this.status==="paused"&&(this.status="playing")}step(e={}){if(this.status!=="playing")return;let s=U,t=this.player;this.time+=s,At(this),this.surge=Math.max(0,this.surge-s),t.px=t.x,t.py=t.y,t.inv=Math.max(0,t.inv-s),t.dashCD=Math.max(0,t.dashCD-s),t.dash=Math.max(0,t.dash-s),this.flash=Math.max(0,this.flash-s);let n=Number(e.x)||0,a=Number(e.y)||0,r=Math.hypot(n,a);r>1&&(n/=r,a/=r),r>.1&&(t.dx=n/(Math.hypot(n,a)||1),t.dy=a/(Math.hypot(n,a)||1)),e.dash&&t.dashCD===0&&(t.dash=.19,t.dashCD=Math.max(1.2,3-(this.upgrades.stride||0)*.25),this.burst(t.x,t.y,"#7fd9d2")),t.dash>0&&(n=t.dx,a=t.dy);let l=t.speed*(t.dash>0?3.8:1);t.x=I(t.x+n*l*s,28,1572),t.y=I(t.y+a*l*s,28,1172),this.keeperPose.update(t,t.x,t.y,this.time,!1),K(this.keeperPose,this.lampAnchor),Ft(this,e.bomb,s);for(let o of this.lamps)if(!o.lit&&(o.progress=I(o.progress+(Math.hypot(t.x-o.x,t.y-o.y)<75?s:-s*.2),0,3),o.progress>=3)){o.lit=!0,this.surge=6,t.fire=0;let c=Math.min(20,t.maxHp-t.hp);t.hp=Math.min(t.maxHp,t.hp+20),this.gem(o.x,o.y,10),this.message(this.lit===3?`\u4E09\u706F\u8054\u52A8\uFF01\u6BCF1\u79D2\u5F00\u70AE \xB7 \u751F\u547D+${c} \xB7 10\u7ECF\u9A8C\u4F59\u70EC \xB7 \u8FF8\u53D16\u79D2`:`\u6E2F\u706F ${this.lit}/3 \xB7 \u5B88\u706F\u70AE\u542F\u52A8 \xB7 \u751F\u547D+${c} \xB7 10\u7ECF\u9A8C\u4F59\u70EC \xB7 \u8FF8\u53D16\u79D2`),this.burst(o.x,o.y,"#ffe7a0",16)}if(!this.bossActive&&(!this.bossWarned&&this.time>=this.nextBossAt-10&&(this.bossWarned=!0,this.message(`\u6F6E\u738B ${this.bossWave+1} \u5373\u5C06\u62B5\u6E2F \xB7 10\u79D2\u9884\u8B66`)),this.time>=this.nextBossAt)){let o=[[800,100],[1500,600],[800,1100],[100,600]],c=o.reduce((h,d)=>Math.hypot(d[0]-t.x,d[1]-t.y)>Math.hypot(h[0]-t.x,h[1]-t.y)?d:h,o[0]),f=this.enemy("boss",...c);if(f){this.bossSpawned=!0,this.bossWave++,f.wave=this.bossWave;let h=1+Math.min(5,this.bossWave-1)*.2;f.hp*=h,f.maxHp=f.hp,this.message(`\u6F6E\u738B ${this.bossWave} \u62B5\u6E2F\uFF01\u907F\u5F00\u84C4\u529B\u5F39\u5E55`)}}advanceEastPier(this);samplePierTrip(this);if(this.spawnAt-=s,this.spawnAt<=0){this.spawnAt=Math.max(.23,1.15-Math.min(this.time,140)*.0048);for(let o=0;o<(this.time>80?2:1);o++)this.spawnEnemy()}if(this.enemies.each(o=>{o.px=o.x,o.py=o.y,o.hit=Math.max(0,o.hit-s);let c=t.x-o.x,f=t.y-o.y,h=Math.hypot(c,f)||1;if(o.timer-=s,o.kind==="chaser")o.x+=c/h*o.speed*s,o.y+=f/h*o.speed*s;else if(o.phase==="windup"){if(o.timer<=0)if(o.kind==="charger"){o.phase="charge",o.timer=.55;let d=Math.hypot(o.tx-o.x,o.ty-o.y)||1;o.vx=(o.tx-o.x)/d*400,o.vy=(o.ty-o.y)/d*400}else if(o.attack==="blast")this.blasts.spawn({x:o.tx,y:o.ty,r:58,life:1.2,total:1.2,damage:18,team:"enemy"}),o.phase="move",o.timer=2.7;else{let d=Math.atan2(o.ty-o.y,o.tx-o.x),m=o.kind==="boss"?16:3;for(let u=0;u<m;u++){let b=o.kind==="boss"?u*Math.PI*2/m:d+(u-1)*.13;this.hostiles.spawn({x:o.x,y:o.y,vx:Math.cos(b)*(o.kind==="boss"?155:210),vy:Math.sin(b)*(o.kind==="boss"?155:210),life:4,r:6})}o.phase="move",o.timer=o.kind==="boss"?2.1:2.7}}else o.phase==="charge"?(o.x+=o.vx*s,o.y+=o.vy*s,o.timer<=0&&(o.phase="move",o.timer=2)):(o.kind!=="ranged"||h>280?(o.x+=c/h*o.speed*s,o.y+=f/h*o.speed*s):h<170&&(o.x-=c/h*o.speed*s,o.y-=f/h*o.speed*s),o.timer<=0&&(o.phase="windup",o.salvos=(o.salvos||0)+1,o.attack=o.kind==="ranged"&&o.salvos%2===0?"blast":"shot",o.timer=o.attack==="blast"?1.05:o.kind==="boss"?1.1:.85,o.windupTotal=o.timer,o.tx=t.x,o.ty=t.y));if(o.x=I(o.x,12,1588),o.y=I(o.y,12,1188),Math.hypot(t.x-o.x,t.y-o.y)<o.r+13&&this.hurt(o.kind==="boss"?25:12,o.kind==="boss"?"king":o.kind==="charger"&&o.phase==="charge"?"charge":"contact"),t.orbit&&this.time>=(this.orbitHit.get(o.id)||0))for(let d=0;d<t.orbit;d++){let m=this.time*2.8+d*Math.PI*2/t.orbit;if(Math.hypot(o.x-t.x-Math.cos(m)*68,o.y-t.y-Math.sin(m)*68)<o.r+13){this.hit(o,25),o.active&&this.orbitHit.set(o.id,this.time+.5);break}}}),Lt(this,s),t.fire-=s,t.fire<=0){let o=null,c=460;if(this.enemies.each(f=>{let h=Math.hypot(f.x-t.x,f.y-t.y);h<c&&(c=h,o=f)}),o){t.fire=t.interval*(this.surge>0?.6:1),this.round++;let f=t.x+this.lampAnchor.x,h=t.y+this.lampAnchor.y,d=Math.atan2(o.y-h,o.x-f);for(let m=0;m<t.shots;m++){let u=d+(m-(t.shots-1)/2)*.16;this.bullets.spawn({x:f,y:h,vx:Math.cos(u)*490,vy:Math.sin(u)*490,life:1.1,damage:t.damage,left:t.pierce+1,hits:[],ox:f,oy:h})}this.upgrades.blast&&this.round%3===0&&this.bullets.spawn({x:f,y:h,ox:f,oy:h,vx:Math.cos(d)*380,vy:Math.sin(d)*380,life:1.2,damage:t.damage*(1+.25*(this.upgrades.blast-1)),left:1,hits:[],explosive:!0})}}this.bullets.each(o=>{if(o.x+=o.vx*s,o.y+=o.vy*s,o.life-=s,o.life<=0){o.explosive&&this.explodeFriendly(o),o.active=!1;return}for(let c of this.enemies.items){if(!o.active)break;if(c.active&&Math.abs(c.x-o.x)<c.r+5&&Math.abs(c.y-o.y)<c.r+5&&!o.hits.includes(c.id)&&Math.hypot(c.x-o.x,c.y-o.y)<c.r+5){if(o.hits.push(c.id),o.explosive){this.explodeFriendly(o),o.active=!1;break}this.hit(c,o.damage),--o.left<=0&&(o.active=!1)}}}),this.hostiles.each(o=>{let c=o.x,f=o.y;if(o.x+=o.vx*s,o.y+=o.vy*s,o.life-=s,o.life<=0){o.active=!1;return}for(let h=0;h<t.orbit;h++){let d=this.time*2.8+h*Math.PI*2/t.orbit,m=d-s*2.8,u=c-(t.px+Math.cos(m)*68),b=f-(t.py+Math.sin(m)*68),S=o.x-(t.x+Math.cos(d)*68),p=o.y-(t.y+Math.sin(d)*68),g=S-u,M=p-b,T=I(-(u*g+b*M)/(g*g+M*M||1),0,1);if(Math.hypot(u+g*T,b+M*T)<=13+(o.r||6)){o.active=!1,this.deflected++,this.burst(c+(o.x-c)*T,f+(o.y-f)*T,"#b7fff0",5);return}}Math.hypot(o.x-t.x,o.y-t.y)<18&&(this.hurt(13,"shot"),o.active=!1)}),this.blasts.each(o=>{o.life-=s,o.life<=0&&(o.active=!1,o.team==="enemy"&&(Math.hypot(t.x-o.x,t.y-o.y)<=o.r+13&&this.hurt(o.damage,"blast"),this.burst(o.x,o.y,"#ff6e96",12)))}),this.gems.each(o=>{let c=t.x-o.x,f=t.y-o.y,h=Math.hypot(c,f);h<t.magnet&&(o.x+=c*7*s,o.y+=f*7*s),h<23&&(this.xp+=o.value,eastPierCollection(this,o),o.active=!1)}),this.particles.each(o=>{o.x+=o.vx*s,o.y+=o.vy*s,o.life-=s,o.life<=0&&(o.active=!1)}),this.status!=="lost"&&(this.bossKilled&&this.lit===3&&!this.harborSecured&&(this.harborSecured=!0,this.message("\u4E09\u706F\u957F\u660E \xB7 \u5B88\u6E2F\u8FBE\u6210\uFF0C\u751F\u5B58\u7EE7\u7EED\uFF01")),this.xp>=this.need&&this.levelUp())}};var Ye=Object.freeze({width:18,height:18,anchor:9});function zt(i){let e=i(18,18),s=e.getContext("2d");function t(n,a){s.fillStyle=a,s.beginPath(),s.moveTo(...n[0]);for(let r=1;r<n.length;r++)s.lineTo(...n[r]);s.closePath(),s.fill()}return t([[9,1],[16,7],[16,10],[9,17],[2,10],[2,7]],"#342e27"),t([[9,2],[15,8],[9,15],[3,8]],"#ce9d50"),t([[9,2],[9,8],[3,8]],"#ffe6a4"),t([[9,2],[15,8],[9,8]],"#edbd6e"),t([[3,8],[9,8],[9,15]],"#d0a052"),t([[9,8],[15,8],[9,15]],"#946c38"),s.strokeStyle="#fff1c1",s.lineWidth=1,s.beginPath(),s.moveTo(5,7),s.lineTo(9,3),s.lineTo(11,5),s.stroke(),e}var E=Math.PI*2;function it(i,e,scale){const focus=harborUrgentCharge(e);Bt(i,e),i.save(),e.blasts.each(s=>{s.team==="player"&&ut(i,s,!1)}),e.enemies.each(s=>{if(s.phase!=="windup")return;let t=Math.max(0,Math.min(1,1-s.timer/(s.windupTotal||1.1)));if(i.strokeStyle=s.attack==="blast"?"#ff83b3":"#ffb181",i.lineWidth=2,i.beginPath(),i.arc(s.x,s.y,s.r+8,-Math.PI/2,-Math.PI/2+E*t),i.stroke(),s.attack==="blast"){ut(i,{x:s.tx,y:s.ty,r:58,life:s.timer,total:s.windupTotal},!0);return}if(s.kind==="charger"){const c=focus.cues.get(s);if(c!==focus.first)drawHarborChargeCue(i,c,false,scale);return;}let n=s.kind==="boss"?Array.from({length:16},(a,r)=>r*E/16):[-.13,0,.13].map(a=>Math.atan2(s.ty-s.y,s.tx-s.x)+a);for(let a of n){let fogAlpha=fogWarningAlpha(s,e.player,a);i.save(),i.globalAlpha=fogAlpha,i.translate(s.x,s.y),i.rotate(a);let r=s.kind==="boss"?155:310,l=s.r+8,o=.35+.65*t,c=i.createLinearGradient(l,0,r,0);c.addColorStop(0,"#ff7a4200"),c.addColorStop(.3,`rgba(255,126,70,${.12*o})`),c.addColorStop(1,`rgba(255,186,110,${.38*o})`),i.strokeStyle=c,i.lineWidth=7,i.lineCap="round",i.beginPath(),i.moveTo(l,0),i.lineTo(r-4,0),i.stroke(),i.strokeStyle=`rgba(255,196,139,${.4+.5*t})`,i.lineWidth=1,i.stroke();let f=i.createLinearGradient(r-18,0,r+2,0);f.addColorStop(0,"#f2915300"),f.addColorStop(1,"#fff2cf"),i.strokeStyle=f,i.lineWidth=1.6,i.beginPath(),i.moveTo(r-13,-5),i.lineTo(r,0),i.lineTo(r-13,5),i.stroke();for(let h=0;h<3;h++){let d=l+(t+h/3)%1*(r-l-18);i.globalAlpha=fogAlpha*(.2+.45*t),i.fillStyle="#ffe6b5",i.beginPath(),i.ellipse(d,0,3,1.2,0,0,E),i.fill()}i.globalAlpha=1,i.restore()}}),drawHarborChargeCue(i,focus.first,true,scale),e.blasts.each(s=>{s.team!=="player"&&s.life>.35&&ut(i,s,!1)}),e.blasts.each(s=>{s.team!=="player"&&s.life<=.35&&ut(i,s,!1)}),i.restore()}function ut(i,e,s){if(e.team==="player"){let a=Math.max(0,Math.min(1,1-e.life/e.total));et(i,e.x,e.y,e.r,a);if(e.r===74&&e.total===.22&&eastBlastVisuals.has(e))return;i.save(),i.globalAlpha=1-a,i.font="bold 11px system-ui",i.textAlign="center",i.fillStyle="#fff1ce",i.fillText(`\u7206\u7834 \xB7 ${e.hits??0} \u547D\u4E2D`,e.x,e.y-e.r-9-a*10),i.restore();return}let remaining=Math.max(0,e.life/e.total),imminent=!s&&e.life<=.35;
i.save();
if(s){
  i.lineWidth=2;i.strokeStyle="#ffc7ece0";i.setLineDash([5,6]);
  i.beginPath();i.arc(e.x,e.y,e.r,0,E);i.stroke();
  i.setLineDash([]);
}else{
  i.beginPath();i.arc(e.x,e.y,e.r,0,E);
  i.fillStyle=imminent?"#ff377342":"#ff3f8b26";i.fill();
  i.lineWidth=imminent?6:4.5;i.strokeStyle="#270c25";i.stroke();
  i.lineWidth=imminent?2.5:1.6;i.strokeStyle=imminent?"#ffbad4":"#ff83b3";i.stroke();
  if(imminent){
    for(let k=0;k<8;k++){
      i.save();i.translate(e.x,e.y);i.rotate(E*k/8);
      i.beginPath();i.moveTo(e.r-2,-4);i.lineTo(e.r-10,0);i.lineTo(e.r-2,4);
      i.strokeStyle="#3d0d28";i.lineWidth=4;i.stroke();i.strokeStyle="#ffbfdb";i.lineWidth=2;i.stroke();i.restore();
    }
  }
  i.lineWidth=imminent?3.5:2.6;
  i.beginPath();i.arc(e.x,e.y,e.r+4,-Math.PI/2,-Math.PI/2+E*(1-remaining));i.stroke();
}
i.strokeStyle=s?"#e28bc2c7":imminent?"#ffbad4":"#ff83b3";i.lineWidth=1.2;
i.beginPath();i.moveTo(e.x-5,e.y);i.lineTo(e.x+5,e.y);i.moveTo(e.x,e.y-5);i.lineTo(e.x,e.y+5);i.stroke();
i.restore()}function at(i,e,s=e.player.x,t=e.player.y,n=0,a=!1){let r=e.player;if(r.orbit){i.save();for(let l=0;l<r.orbit;l++){let o=e.time*2.8+l*E/r.orbit,c=Math.sin(o)>=0;if(n<0&&c||n>0&&!c)continue;if(!a)for(let u=5;u>=1;u--)i.strokeStyle=`rgba(88,222,204,${.025*(6-u)})`,i.lineWidth=2+u*1.4,i.beginPath(),i.arc(s,t,68,o-.52,o-.02),i.stroke();i.strokeStyle="#8af4dd65",i.lineWidth=1,i.beginPath(),i.arc(s,t,68,o-.38,o),i.stroke();let f=s+Math.cos(o)*68,h=t+Math.sin(o)*68;i.save(),i.translate(f,h),i.rotate(o);let d=i.createRadialGradient(0,-2,1,0,-2,23);d.addColorStop(0,"#d4fff03d"),d.addColorStop(.4,"#5debd526"),d.addColorStop(1,"#5debd500"),i.fillStyle=d,i.fillRect(-24,-26,48,48);let m=i.createLinearGradient(-4,0,4,0);m.addColorStop(0,"#319c9b"),m.addColorStop(.4,"#c8fff0"),m.addColorStop(.52,"#ffffff"),m.addColorStop(1,"#65cbbd"),i.fillStyle=m,i.strokeStyle="#c1ffed",i.lineWidth=.7,i.beginPath(),i.moveTo(0,-16),i.lineTo(4,-7),i.lineTo(2.7,7),i.lineTo(0,10),i.lineTo(-2.7,7),i.lineTo(-4,-7),i.closePath(),i.fill(),i.stroke(),i.strokeStyle="#f4db9b",i.lineWidth=1.8,i.beginPath(),i.moveTo(-7,7),i.quadraticCurveTo(0,10,7,7),i.stroke(),i.strokeStyle="#95724c",i.lineWidth=3,i.beginPath(),i.moveTo(0,9),i.lineTo(0,15),i.stroke(),i.fillStyle="#ffe3a0",i.beginPath(),i.arc(0,15,1.9,0,E),i.fill(),i.strokeStyle="#ffffffb0",i.lineWidth=.8,i.beginPath(),i.moveTo(0,-12),i.lineTo(0,4),i.stroke(),i.restore()}i.restore()}}var Ht=Object.freeze({life:1.1,maxTail:32,maskSize:96,maskLeft:48,maskTop:64});function xt(i){let e=Math.hypot(i.vx,i.vy);return Number.isFinite(i.life)&&Number.isFinite(e)?Math.max(0,Math.min(Ht.life,Ht.life-i.life))*e:0}function gt(i,e){if(e.explosive){let c=Math.atan2(e.vy,e.vx);i.save(),i.translate(e.x,e.y),i.rotate(c),i.strokeStyle="#ffb65c",i.lineWidth=3,i.beginPath(),i.moveTo(-12,0),i.lineTo(-5,0),i.stroke(),i.fillStyle="#ffc879",i.strokeStyle="#452e26",i.lineWidth=2,i.beginPath(),i.ellipse(0,0,7,5,0,0,Math.PI*2),i.fill(),i.stroke(),i.fillStyle="#fff5d1",i.fillRect(-2,-2,4,4),i.restore();return}let s=Math.hypot(e.vx,e.vy)||1,t=e.vx/s,n=e.vy/s,a=xt(e),r=e.left>1,l=Math.min(a,r?32:15);if(a<=0)return;i.save(),i.beginPath(),i.moveTo(e.x-t*a-n*8,e.y-n*a+t*8),i.lineTo(e.x-n*8,e.y+t*8),i.lineTo(e.x+n*8,e.y-t*8),i.lineTo(e.x-t*a+n*8,e.y-n*a-t*8),i.closePath(),i.clip(),i.lineCap="butt",i.strokeStyle="#172f35",i.lineWidth=r?8:6,i.beginPath(),i.moveTo(e.x-t*l,e.y-n*l),i.lineTo(e.x,e.y),i.stroke(),i.strokeStyle=r?"#7ce7d4":"#ffcf49",i.lineWidth=r?4:3,i.stroke();let o=Math.min(a,9);if(i.strokeStyle="#fff3b7",i.lineWidth=1.5,i.beginPath(),i.moveTo(e.x-t*o,e.y-n*o),i.lineTo(e.x,e.y),i.stroke(),r&&a>=15){let c=Math.min(a,15),f=Math.min(a,23),h=Math.min(4,(a-15)*.5);i.strokeStyle="#bff8e2",i.lineWidth=1,i.beginPath(),i.moveTo(e.x-t*c-n*h,e.y-n*c+t*h),i.lineTo(e.x-t*f,e.y-n*f),i.lineTo(e.x-t*c+n*h,e.y-n*c-t*h),i.stroke()}i.restore()}var ss=Object.freeze({width:1600,height:1200,canvases:1,scuffs:24,repairFields:3}),D=Object.freeze([[0,810],[460,810],[610,680],[1040,680],[1160,560],[1600,560]].map(Object.freeze)),ot=i=>(i=Math.imul(i^2654435769,2246822507),i=Math.imul(i^i>>>13,3266489909),((i^i>>>16)>>>0)/4294967296);function yt(i,e){i.beginPath(),i.moveTo(...e[0]);for(let s=1;s<e.length;s++)i.lineTo(...e[s]);i.closePath()}function jt(i,e,s){i.save(),i.globalAlpha=s,i.imageSmoothingEnabled=!0,i.imageSmoothingQuality="high";for(let n=0;n<1200;n+=256)for(let a=0;a<1600;a+=256)i.drawImage(e,a,n,256,256);i.restore()}/* One full, uncropped map surface per texture; native 1600 × 1200 coordinates. */
const HARBOR_FLOOR_SHADE=.38;
const HARBOR_FLOOR_SIZE=Object.freeze({floorPreview:[640,480],floorDetail:[1448,1086]});
function composeHarborFloor(make,image,key,shade=HARBOR_FLOOR_SHADE){
  const [w,h]=HARBOR_FLOOR_SIZE[key],iw=image.naturalWidth??image.width,ih=image.naturalHeight??image.height;
  if(iw!==w||ih!==h)throw Error("地面整图尺寸不符");
  const floor=make(1600,1200),ctx=floor.getContext("2d");
  ctx.fillStyle="#263a43";
  ctx.fillRect(0,0,1600,1200);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
  ctx.drawImage(image,0,0,1600,1200);
  if(shade>0){
    // Only grade the very bright NW puddle. Everywhere outside this small
    // gradient, including the three anchors, retains the supplied pixels.
    const grade=ctx.createRadialGradient(75,75,0,75,75,298);
    for(const [at,weight] of [[0,1],[.41,.82],[.72,.34],[1,0]])
      grade.addColorStop(at,`rgba(6,21,29,${shade*weight})`);
    ctx.fillStyle=grade;ctx.fillRect(0,0,373,373);
  }
  return floor;
}
/* Scenery outside the collision boundary: mooring platform underneath the right warehouse. */
const HARBOR_PIER_RECT=Object.freeze({x:1604,y:363,w:267,h:126});
function makeHarborPier(make){
  const p=make(HARBOR_PIER_RECT.w,HARBOR_PIER_RECT.h),ctx=p.getContext("2d");
  const deck=[[43,27],[238,26],[248,72],[55,81],[38,70]];
  function polygon(points){ctx.beginPath();for(let k=0;k<points.length;k++)k?ctx.lineTo(...points[k]):ctx.moveTo(...points[k]);ctx.closePath();}
  // Sparse dark pilings extend below the deck and end in water, not in midair.
  ctx.fillStyle="#0a202e9c";ctx.beginPath();ctx.ellipse(147,90,112,26,-.025,0,Math.PI*2);ctx.fill();
  for(const [x,y,drop] of [[53,72,30],[83,78,29],[125,77,32],[171,75,28],[224,71,32],[246,69,25]]){
    ctx.fillStyle="#182830";ctx.fillRect(x-5,y,11,drop);
    ctx.fillStyle="#6f5a48";ctx.fillRect(x-3,y,3,drop-2);
    ctx.strokeStyle="#83a1a466";ctx.lineWidth=1;
    ctx.beginPath();ctx.ellipse(x,y+drop,9,3,0,0,Math.PI*2);ctx.stroke();
  }
  polygon([[42,38],[246,41],[253,77],[54,87],[37,76]]);
  ctx.fillStyle="#4d423a";ctx.fill();ctx.strokeStyle="#222b2d";ctx.lineWidth=2;ctx.stroke();
  // Off-map shore-facing landing; a water seam keeps it visually separate from playable ground.
  polygon([[0,51],[47,47],[54,70],[2,74]]);
  ctx.fillStyle="#655448";ctx.fill();ctx.strokeStyle="#373f40";ctx.stroke();
  for(let x=5;x<43;x+=8){ctx.strokeStyle="#b096735d";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,52);ctx.lineTo(x+3,70);ctx.stroke();}
  polygon(deck);
  const grd=ctx.createLinearGradient(0,24,0,79);
  grd.addColorStop(0,"#8c755c");grd.addColorStop(1,"#5a4c42");ctx.fillStyle=grd;ctx.fill();
  ctx.save();ctx.clip();
  for(let y=33;y<85;y+=7){
    ctx.strokeStyle="#322a2a92";ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(33,y+1);ctx.lineTo(256,y-4);ctx.stroke();
    ctx.strokeStyle="#a58c6c66";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(33,y+2.5);ctx.lineTo(256,y-2.5);ctx.stroke();
  }
  ctx.restore();polygon(deck);ctx.strokeStyle="#333647";ctx.lineWidth=2;ctx.stroke();
  // A compact shadow/joist is aligned to the existing warehouse foot x=1740, y=420.
  ctx.fillStyle="#382d2da6";ctx.beginPath();ctx.ellipse(136,56,76,9,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle="#b5a17c66";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(63,71);ctx.lineTo(231,65);ctx.stroke();
  for(const [x,y] of [[39,64],[66,74],[217,69],[241,65]]){
    ctx.fillStyle="#2a3130";ctx.fillRect(x-3,y-11,7,14);
    ctx.fillStyle="#987b59";ctx.fillRect(x-2,y-11,3,2);
  }
  return p;
}
// Tideglass: render in world coordinates below the actual keeper/creature pass.
// A single reusable night glaze, a Fresnel sweep and brass inlays. No sprites
// or HTTP dependencies here: the procedural floor can still play on its own.
const Tideglass=(()=>{
  const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const turn=Math.PI*2,top=-Math.PI/2;
  let glaze,beam;
  function pool(c,x,y,w,h,color){
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color+'a8');g.addColorStop(.33,color+'5c');g.addColorStop(1,color+'00');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function arc(c,x,y,r,color,width,from=0,to=turn){
    c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.arc(x,y,r,from,to);c.stroke();
  }
  function path(c,color,width,...points){
    c.beginPath();c.moveTo(points[0],points[1]);
    for(let k=2;k<points.length;k+=2)c.lineTo(points[k],points[k+1]);
    c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function post(c,x,y){
    c.save();c.translate(x,y);
    pool(c,0,0,65,72,'#177884');
    c.fillStyle='#06141f';c.fillRect(-9,-6,18,16);c.fillRect(-5,-17,10,16);
    c.fillStyle='#926344';c.fillRect(-7,-6,14,3);c.fillRect(-7,-18,14,3);
    c.fillStyle='#b9fcdb';c.fillRect(-3,-14,6,7);
    pool(c,0,-10,28,28,'#77e2cc');c.restore();
  }
  function still(){
    glaze=P(800,600);
    const c=glaze.getContext('2d');c.scale(.5,.5);
    c.fillStyle='#05192e50';c.fillRect(0,0,1600,1200);
    for(const [x,y,a,b] of [[120,160,402,443],[1540,220,440,480],[794,648,460,215],[132,1115,370,436],[1450,1190,330,420]]){
      c.save();c.globalAlpha=.52;pool(c,x,y,a,b,'#0b3448');c.restore();
    }
    // Thin rails and tied bollards sit on the physical map perimeter, not on a new obstacle.
    for(const end of [0,1]){
      c.save();if(end){c.translate(1600,1200);c.rotate(Math.PI);}
      c.fillStyle='#0e2330';c.fillRect(0,0,1600,11);c.fillRect(0,0,11,1200);
      path(c,'#9f885d',2,1599,11,11,11,11,1200);
      for(let x=80;x<1600;x+=160){
        if(x<1440){
          c.beginPath();c.moveTo(x,4);c.quadraticCurveTo(x+80,28,x+160,4);
          c.strokeStyle='#0a1a2988';c.lineWidth=5;c.stroke();c.strokeStyle='#b58d60a8';c.lineWidth=2;c.stroke();
        }
        post(c,x,13);
      }
      for(let y=80;y<1200;y+=144)post(c,12,y);
      c.restore();
    }
    c.save();c.translate(800,600);
    c.globalAlpha=.46;arc(c,0,0,45,'#b59d69',2);arc(c,0,0,52,'#a5895e',1.6);
    for(let i=0;i<32;i++){
      c.rotate(turn/32);
      if(i%4===3){
        c.beginPath();c.moveTo(-9,-10);c.lineTo(0,i%8===7?-65:-43);c.lineTo(0,-13);c.fillStyle='#c5a578';c.fill();
        c.beginPath();c.moveTo(9,-10);c.lineTo(0,i%8===7?-65:-43);c.lineTo(0,-13);c.fillStyle='#5d5944';c.fill();
      }else path(c,'#96835f',2,0,46,0,52);
    }
    c.restore();
    beam=P(336,152);
    const l=beam.getContext('2d');
    const g=l.createLinearGradient(0,0,336,0);
    g.addColorStop(0,'#f9cf7140');g.addColorStop(.6,'#f9cf7114');g.addColorStop(1,'#f8cd7300');
    l.fillStyle=g;l.beginPath();l.moveTo(0,73);l.lineTo(336,0);l.lineTo(336,152);l.lineTo(0,79);l.fill();
    path(l,g,2,0,73,336,0);path(l,g,2,0,79,336,152);
  }
  function lamp(c,world,t,k,scale){
    c.save();c.translate(t.x,t.y);
    const progress=t.lit?1:Math.max(0,Math.min(1,t.progress/3));
    if(t.lit){
      c.save();c.translate(0,-26);c.rotate(top+k*turn/3+(reduced?0:world.time*.42));
      c.drawImage(beam,0,-76);c.rotate(Math.PI);c.globalAlpha=.52;c.drawImage(beam,0,-76);c.restore();
      pool(c,0,-13,221,208,'#dd8924');
      // Broken ripples cross the grain rather than drawing over the keeper.
      c.save();c.globalAlpha=.38;
      for(let j=0;j<18;j++){
        const w=(1-j/22)*(12+14*Math.sin(j*9.32)**2);
        const x=Math.sin(j*4.1+(reduced?0:world.time*.69))*8;
        path(c,'#ffde8c',1.1+(j%3)*.3,x-w,23+j*6,x+w,24+j*6);
      }
      c.restore();
    }else{
      c.save();c.globalAlpha=.48;pool(c,0,-10,146,150,'#1c818b');c.restore();
      if(progress){c.save();c.globalAlpha=progress;pool(c,0,0,140,160,'#f2a844');c.restore();}
    }
    arc(c,0,0,75,'#091e29c9',6);
    arc(c,0,0,70,t.lit?'#fec46494':'#9ec2bab0',1);
    for(let j=0;j<48;j++){
      const a=top+j*turn/48,major=j%4===0;
      const co=j/48<progress?'#ffce72':major?'#a6ece1':'#78c9c1b9';
      c.save();c.rotate(a);path(c,co,major?2:1,73,0,major?82:77,0);c.restore();
    }
    // Exact 75-unit radius and live three-second charge.
    if(progress>0)arc(c,0,0,75,t.lit?'#daae60':'#ffe297',t.lit?2:4,top,top+turn*progress);
    if(!t.lit&&progress>0){
      c.save();c.rotate(top+turn*progress);c.translate(75,0);
      pool(c,0,0,18,18,'#ffc051');
      c.rotate(Math.PI*.25);c.fillStyle='#fff8c6';c.fillRect(-4,-4,8,8);c.restore();
    }
    const inside=Math.hypot(world.player.x-t.x,world.player.y-t.y)<75;
    const title=t.lit?(world.lit===3?'三灯联动 · 每 1 秒开炮':'守灯炮 · 每 1.6 秒开炮'):
      inside?'点亮还需 '+(Math.ceil(Math.max(0,3-t.progress)*10)/10).toFixed(1)+' 秒':progress?'暂离 · 蓄光回退':'停留 3 秒 · 激活守灯炮';
    const detail=t.lit?'已射 '+(t.shots||0)+' 炮 · '+((t.gunCD||0)>0?t.gunCD.toFixed(1)+' 秒装填':'等待 275 内目标'):'';
    const typeScale=Math.min(1.46,Math.max(1,1/scale));
    c.textAlign='center';c.font='bold '+11*typeScale+'px system-ui,sans-serif';c.textBaseline='middle';
    const width=Math.ceil(Math.max(c.measureText(title).width,c.measureText(detail).width))+38*typeScale;
    const h=(t.lit?40:22)*typeScale;
    const py=world.player.y>t.y+85&&world.player.y<t.y+168&&Math.abs(world.player.x-t.x)<111?-94-h/2:87+h/2;
    c.fillStyle='#051d27d7';c.strokeStyle=t.lit?'#f5bd61ba':'#79cfcbaf';c.lineWidth=1;
    c.beginPath();c.roundRect(-width/2,py-h/2,width,h,6);c.fill();c.stroke();
    c.fillStyle=t.lit?'#ffe599':'#b7ffed';
    c.fillText('0'+(k+1),-width/2+14*typeScale,py);c.fillStyle='#fff1ce';c.fillText(title,11*typeScale,py-(t.lit?8*typeScale:0));
    if(t.lit){
      c.fillStyle='#d4ddd2';c.font=10*typeScale+'px system-ui,sans-serif';c.fillText(detail,11*typeScale,py+5*typeScale);
      const cd=j[world.lit===3?'linkedInterval':'interval'];
      const bar=Math.max(0,Math.min(1,1-(t.gunCD||0)/cd));
      const left=-width/2,half=width/2;
      c.fillStyle='#38505a';c.fillRect(left+36,py+h/2-6,width-44,2.8);
      c.fillStyle='#ffe5a1';c.fillRect(left+36,py+h/2-6,(width-44)*bar,2.8);
      for(let i=0;i<3;i++){
        c.fillStyle=i<world.lit?'#ffe5a1':'#38505a';c.fillRect(left+7+i*7,py+h/2-7,4,4);
      }
    }
    c.restore();
  }
  function quay(c,x,y,width,len){
    // The pier remains outside the playable footprint. A chain of supports
    // and a reflection keep the southern platform from floating on water.
    c.save();c.translate(x,y);
    c.fillStyle='#021628ac';c.fillRect(-width/2+7,0,width,len+12);
    c.fillStyle='#301e1c';c.fillRect(-width/2,0,width,len);
    for(let j=0;j<len;j+=12){
      c.fillStyle=j%24?'#5e5348':'#564942';c.fillRect(-width/2,j,width,11);
      c.fillStyle='#9f8e6f66';c.fillRect(-width/2,j,width,1.3);
    }
    for(const side of [-1,1]){
      const a=side*(width/2-5);path(c,'#2e3439',6,a,0,a,len);path(c,'#8e7853',1.3,a-2,0,a-2,len);
      for(let j=26;j<len;j+=48){
        c.fillStyle='#172431';c.fillRect(a-6,j,12,20);
        path(c,'#4a8791',1.7,a+side*14,j+19,a+side*4,j+19);
        c.fillStyle='#ae8b5d';c.beginPath();c.ellipse(a,j,6,5,0,0,turn);c.fill();
      }
    }
    c.restore();
  }
  function ground(c,world,scale){
    if(!glaze)still();
    c.drawImage(glaze,0,0,1600,1200);
    quay(c,850,1200,65,160);
    quay(c,1370,1200,97,147);
    for(let k=0;k<world.lamps.length;k++){
      const t=world.lamps[k];const ang=Math.atan2(t.y-600,t.x-800),len=Math.hypot(t.x-800,t.y-600);
      c.save();c.translate(800,600);c.rotate(ang);
      path(c,'#0a1c287d',4,55,0,len-82,0);path(c,t.lit?'#dbb570b0':'#b09e7955',1.5,55,0,len-82,0);
      for(let j=76;j<len-98;j+=46){
        path(c,'#091c29a0',4,j-4,-4,j+1,0,j-4,4);
        path(c,t.lit?'#ffc763':'#b5a889a6',1.6,j-4,-4,j+1,0,j-4,4);
      }
      c.restore();
      lamp(c,world,t,k,scale);
    }
  }
  function keeper(c,x,y,player){
    c.save();c.translate(x,y);
    c.beginPath();c.ellipse(0,1,18,6,0,0,turn);c.fillStyle='#011220b0';c.fill();
    c.strokeStyle=player.inv>0?'#ffe7b5':'#8ef7e8';c.lineWidth=1.5;c.beginPath();c.ellipse(0,2,15.6,5,0,.15,Math.PI-.15);c.stroke();
    c.restore();
  }
  function bolts(c,p){
    c.save();c.translate(p.x,p.y);c.rotate(Math.atan2(p.vy,p.vx));
    c.beginPath();c.moveTo(-3,-5);c.lineTo(-19,0);c.lineTo(-3,5);c.fillStyle='#fb416975';c.fill();
    c.beginPath();c.arc(0,0,6.5,0,turn);c.fillStyle='#ff3c54';c.fill();c.lineWidth=2;c.strokeStyle='#340c29';c.stroke();
    c.beginPath();c.arc(.5,0,3.4,0,turn);c.fillStyle='#fff3c3';c.fill();c.restore();
  }
  return {ground,keeper,bolts};
})();

function drawHarborPier(ctx,pier){
  if(pier)ctx.drawImage(pier,HARBOR_PIER_RECT.x,HARBOR_PIER_RECT.y);
}

function Gt(i,e={}){let s=i(1600,1200),t=s.getContext("2d");t.fillStyle="#394f53",t.fillRect(0,0,1600,1200),e.stone&&jt(t,e.stone,.88);let n=[[[42,90],[690,90],[760,206],[670,520],[48,566]],[[850,50],[1550,50],[1550,414],[1210,475],[920,400]],[[100,590],[450,566],[620,670],[470,760],[110,755]]];for(let r=0;r<n.length;r++)yt(t,n[r]),t.fillStyle=["#6c777719","#142b3421","#68736812"][r],t.fill();t.strokeStyle="#263e432e",t.lineWidth=2;for(let r of[[[90,210],[480,222],[555,310]],[[950,155],[1230,165],[1470,146]],[[160,520],[435,508]],[[730,430],[950,454],[1140,420]]]){t.beginPath(),t.moveTo(...r[0]);for(let l=1;l<r.length;l++)t.lineTo(...r[l]);t.stroke()}let a=[...D,[1600,1200],[0,1200]];yt(t,a),t.fillStyle="#494e48",t.fill(),t.save(),yt(t,a),t.clip(),e.wood&&jt(t,e.wood,.82),t.lineCap="round";for(let r of[-13,13])t.strokeStyle="#74807010",t.lineWidth=12,t.beginPath(),t.moveTo(630+r,1180),t.bezierCurveTo(650+r,970,890+r,840,1170+r,690),t.stroke();t.restore(),t.save(),t.lineJoin="round",t.lineCap="butt",t.beginPath(),t.moveTo(...D[0]);for(let r=1;r<D.length;r++)t.lineTo(...D[r]);t.strokeStyle="#485b5680",t.lineWidth=2.5,t.stroke(),t.strokeStyle="#7a817066",t.lineWidth=1.5,t.stroke(),t.strokeStyle="#b1ad8538",t.lineWidth=1,t.stroke();for(let r=1;r<D.length;r++){let[l,o]=D[r-1],[c,f]=D[r],h=Math.hypot(c-l,f-o),d=-(f-o)/h,m=(c-l)/h;for(let u=45;u<h;u+=94){let b=l+(c-l)*u/h,S=o+(f-o)*u/h;t.strokeStyle="#253b4080",t.lineWidth=1,t.beginPath(),t.moveTo(b-d,S-m),t.lineTo(b+d,S+m),t.stroke()}}t.restore(),t.strokeStyle="#81908024",t.lineWidth=3;for(let[r,l,o,c]of[[145,890,170,105],[1240,820,180,105]])for(let[f,h,d,m]of[[r,l,1,1],[r+o,l,-1,1],[r,l+c,1,-1],[r+o,l+c,-1,-1]])t.beginPath(),t.moveTo(f+d*22,h),t.lineTo(f,h),t.lineTo(f,h+m*17),t.stroke();for(let r=0;r<24;r++){let l=80+ot(r*7)*1440,o=100+ot(r*7+1)*1e3;t.fillStyle=r%2?"#9ba18c0a":"#182f350a",t.beginPath(),t.ellipse(l,o,20+ot(r+9)*35,3+ot(r+10)*5,-.25,0,Math.PI*2),t.fill()}for(let[r,l]of[[420,380],[1180,380],[800,940]]){t.fillStyle=l>810?"#50594f88":"#40585888",t.beginPath(),t.roundRect(r-56,l-34,112,68,7),t.fill(),t.strokeStyle="#84907b24",t.lineWidth=1,t.stroke(),t.strokeStyle="#263f443b";for(let o of[-22,22])t.beginPath(),t.moveTo(r-47,l+o),t.lineTo(r+47,l+o),t.stroke()}t.lineCap="butt",t.strokeStyle="#233b43",t.lineWidth=16,t.strokeRect(8,8,1584,1184),t.strokeStyle="#718071",t.lineWidth=2,t.strokeRect(17,17,1566,1166);for(let r=50;r<1600;r+=210)t.fillStyle="#51645f",t.fillRect(r,2,24,12),t.fillRect(r,1186,24,12);return s}/* Rear lamp edge: only for the real keeper pose within a rear overlapping lamp silhouette. */
function rearLampOverlap(x,y,lamps,tower,enhanced){
  const ax=tower?.anchorX??10, ay=tower?.anchorY??40;
  const w=tower?.width??20,h=tower?.height??39;
  const foot=tower?q.footOffset:0;
  for(const lamp of lamps){
    const top=lamp.y+foot-ay, bottom=top+h, left=lamp.x-ax;
    // Keeper torso bounds, rather than a circle drawn on the floor.
    // Exclude front, far behind, and adjacent non-overlap.
    if(y<(enhanced?lamp.y+q.footOffset:lamp.y)&&y>=top-4&&y+6>top&&y-39<bottom&&x+14>left&&x-14<left+w)return true;
  }
  return false;
}
function drawRearKeeperEdge(owner,ctx,x,y,alpha,draw){
  // Lazy two reusable postage-stamp buffers, no startup assets and no full screen pass.
  const dim=owner.bodyMask?96:112, left=dim/2, top=dim===96?64:79;
  let pair=owner.rearKeeperEdge;
  if(!pair){const body=owner.bodyMask??P(dim,dim),edge=owner.outlinePatch??P(dim,dim);pair=owner.rearKeeperEdge={body,edge,b:body.getContext("2d"),f:edge.getContext("2d")};}
  const {body,edge,b,f}=pair;
  b.clearRect(0,0,dim,dim);b.save();b.translate(left-x,top-y);
  try{draw(b);}finally{b.restore();}
  for(const [spread,tint] of [[3,"#02111e"],[1.6,"#bcfff1"]]){
    f.clearRect(0,0,dim,dim);f.globalCompositeOperation="source-over";
    for(const [dx,dy] of [[spread,0],[-spread,0],[0,spread],[0,-spread],[spread*.7,spread*.7],[-spread*.7,-spread*.7],[spread*.7,-spread*.7],[-spread*.7,spread*.7]])f.drawImage(body,dx,dy);
    f.globalCompositeOperation="source-in";f.fillStyle=tint;f.fillRect(0,0,dim,dim);
    f.globalCompositeOperation="destination-out";f.drawImage(body,0,0);f.globalCompositeOperation="source-over";
    ctx.save();ctx.globalAlpha*=alpha*(spread===3?1:.96);ctx.drawImage(edge,x-left,y-top);ctx.restore();
  }
  // The tower has been drawn above the keeper. Recover only the exact
  // alpha silhouette; leave the turret and all later warnings intact.
  ctx.save();ctx.globalAlpha*=alpha;ctx.drawImage(body,x-left,y-top);ctx.restore();
}

var rt=(i,e,s)=>i+(e-i)*s,nt=class{constructor(e){if(this.canvas=e,this.ctx=e.getContext("2d",{alpha:!1}),!this.ctx)throw Error("\u6B64\u8BBE\u5907\u65E0\u6CD5\u521B\u5EFACanvas2D");this.width=1,this.height=1,this.scale=1,this.dpr=1,this.resize(),this.makeGround()}resize(){this.width=this.canvas.clientWidth||1180,this.height=this.canvas.clientHeight||757,this.dpr=Math.min(globalThis.devicePixelRatio||1,2,Math.sqrt(bt.maxCanvasPixels/(this.width*this.height))),resizeHarborCanvas(this.canvas,this.width,this.height,this.dpr),this.scale=Math.max(.65,Math.min(1.15,this.width/1050))}makeGround(){this.ground=Gt(P);this.pier=makeHarborPier(P);this.parts={}}circle(e,s,t,n){let a=this.ctx;a.fillStyle=n,a.beginPath(),a.arc(e,s,t,0,Math.PI*2),a.fill()}drawKeeper(player,pose,ctx){
 if(!pose)return false;
 let dir=pose.face;
 if((dir==="south"||dir==="north")&&this.parts.keeperRig){
  const rigHost={ctx,rig:this.parts.keeperRig,sprite:(frame,x,y,alpha,flip,rotation)=>drawHarborSprite(ctx,frame,x,y,alpha,rotation)};
  ctx.save();ctx.scale(Zt.keeper,Zt.keeper);
  try{ft.prototype.rigKeeper.call(rigHost,dir,0,0,1,pose);}finally{ctx.restore();}
  return true;
 }
 const part=dir==="west"?this.parts.walkLeft:dir==="east"?this.parts.walkRight:null;
 if(!part?.frames[dir])return false;
 const row=part.frames[dir],frame=pose.dash>.5?row[Math.floor(row.length/4)]:pose.walk>.15?row[Math.floor(pose.phase/4*row.length)%row.length]:part.idle[dir];
 ctx.save();ctx.scale(Zt.keeper,Zt.keeper);
 try{return drawHarborSprite(ctx,frame,0,0,1,pose.lean);}finally{ctx.restore();}
}
glow(e,s,t,n){let a=this.ctx,r=a.createRadialGradient(e,s,0,e,s,t);r.addColorStop(0,n),r.addColorStop(1,"#ffd58b00"),a.fillStyle=r,a.fillRect(e-t,s-t,t*2,t*2)}render(e,s=1){let t=this.ctx,n=this.width,a=this.height,r=this.scale,l=e.player;this.cx=rt(l.px,l.x,s),this.cy=rt(l.py,l.y,s),t.setTransform(this.dpr,0,0,this.dpr,0,0),t.fillStyle="#0c1e2e",t.fillRect(0,0,n,a),t.save(),t.translate(n/2,a/2),t.scale(r,r),t.translate(-this.cx,-this.cy),t.strokeStyle="#274650",t.lineWidth=2;for(let h=-200;h<1400;h+=70){t.beginPath();for(let d=-400;d<2e3;d+=35){let m=h+Math.sin(d*.014+e.time*.8)*5;d===-400?t.moveTo(d,m):t.lineTo(d,m)}t.stroke()}t.fillStyle="#142932",t.fillRect(-18,-18,1636,1236),t.drawImage(this.ground,0,0),drawHarborPier(t,this.pier),Tideglass.ground(t,e,this.scale),this.parts.props&&_e.forEach(([x,y,key])=>drawHarborSprite(t,this.parts.props[key],x,y,.85)),drawEastLureBoundary(t,e),drawGuardRange(t,e),t.strokeStyle="#7b74604d",t.lineWidth=9,t.strokeRect(10,10,1580,1180),t.strokeStyle="#dfb87614",t.lineWidth=1;for(let h of e.lamps)t.beginPath(),t.moveTo(800,600),t.lineTo(h.x,h.y),t.stroke();for(let h=0;h<17;h++){let d=25+h*97;t.fillStyle="#82684b",t.fillRect(d,-16,10,32),t.fillRect(d,1184,10,32),this.circle(d+5,0,3,"#e4b665"),this.circle(d+5,1200,3,"#e4b665")}for(let h of e.lamps)this.circle(h.x,h.y,26,"#14262e"),this.circle(h.x,h.y,20,"#776247"),t.fillStyle="#394b4d",t.fillRect(h.x-10,h.y-39,20,39),t.fillStyle=h.lit?"#ffe0a0":"#506a6c",t.fillRect(h.x-7,h.y-37,14,17),t.strokeStyle="#cfa872",t.lineWidth=3,t.strokeRect(h.x-10,h.y-40,20,23),this.parts.beacon&&drawHarborSprite(t,h.lit?this.parts.beacon.lighthouse:this.parts.beacon.unlitTower,h.x,h.y+q.footOffset);e.gems.each(h=>{t.save(),t.translate(h.x,h.y),t.rotate(Math.PI/4),t.fillStyle="#ffcf79",t.fillRect(-4,-4,8,8),t.fillStyle="#fff0be",t.fillRect(-2,-2,3,3),t.restore()}),e.enemies.each(h=>{if(h.phase==="windup"&&h.kind!=="charger")if(t.strokeStyle=h.kind==="boss"?"#f19c70aa":"#f8957477",t.fillStyle="#d5756122",t.lineWidth=2,h.kind==="boss")t.beginPath(),t.arc(h.x,h.y,75+(1-h.timer/1.1)*65,0,Math.PI*2),t.fill(),t.stroke();else{let d=Math.atan2(h.ty-h.y,h.tx-h.x);t.save(),t.translate(h.x,h.y),t.rotate(d),t.fillRect(0,-(h.kind==="charger"?20:8),h.kind==="charger"?220:310,h.kind==="charger"?40:16),t.beginPath(),t.moveTo(0,0),t.lineTo(h.kind==="charger"?220:310,0),t.stroke(),t.restore()}}),e.enemies.each(h=>{let d=rt(h.px,h.x,s),m=rt(h.py,h.y,s);this.circle(d,m+h.r*.65,h.r*.9,"#06131b66");if(this.parts.enemies&&drawHarborSprite(t,this.parts.enemies[h.kind],d,m,1))return;t.save(),t.translate(d,m);let u=Math.atan2(l.y-m,l.x-d);if(t.rotate(u),t.strokeStyle="#111f2b",t.lineWidth=3,h.kind==="chaser"){t.fillStyle=h.hit>0?"#fff1c6":"#66958c",t.beginPath(),t.ellipse(0,0,14,10,0,0,Math.PI*2),t.fill(),t.stroke(),t.strokeStyle="#74a89b",t.lineWidth=3;for(let b=-1;b<=1;b++)t.beginPath(),t.moveTo(b*7,-6),t.lineTo(b*9-6,-16),t.moveTo(b*7,6),t.lineTo(b*9-6,16),t.stroke();this.circle(8,-4,2,"#f6d081"),this.circle(8,4,2,"#f6d081")}else if(h.kind==="ranged"){t.fillStyle=h.hit>0?"#fff1c6":"#4a8b9a",t.beginPath();for(let b=0;b<6;b++){let S=b*Math.PI/3;t.lineTo(Math.cos(S)*18,Math.sin(S)*18)}t.closePath(),t.fill(),t.stroke(),t.fillStyle="#96c0bb",t.fillRect(4,-4,22,8),this.circle(0,0,7,"#243e50"),this.circle(0,0,3,h.phase==="windup"?"#ff9d73":"#b2d4c1")}else if(h.kind==="charger")t.fillStyle=h.hit>0?"#fff1c6":"#b28169",t.beginPath(),t.moveTo(23,0),t.lineTo(4,-18),t.lineTo(-18,-13),t.lineTo(-20,13),t.lineTo(4,18),t.closePath(),t.fill(),t.stroke(),t.strokeStyle="#e2af77",t.lineWidth=4,t.beginPath(),t.moveTo(18,-13),t.lineTo(26,-21),t.moveTo(18,13),t.lineTo(26,21),t.stroke(),this.circle(10,0,4,"#ffe1a1");else{t.fillStyle=h.hit>0?"#fff1c6":"#425e68",t.beginPath();for(let b=0;b<12;b++){let S=b*Math.PI/6,p=b%2?37:49;t.lineTo(Math.cos(S)*p,Math.sin(S)*p)}t.closePath(),t.fill(),t.stroke(),this.circle(0,0,28,"#8d6e54"),this.circle(0,0,21,"#233e4b"),this.circle(0,0,12,h.phase==="windup"?"#ffb47d":"#8ad9cb")}t.restore()}),e.bullets.each(h=>{t.strokeStyle=l.pierce?"#8fe3d9":"#ffe2a0",t.lineWidth=l.pierce?4:3,t.beginPath(),t.moveTo(h.x-h.vx*.025,h.y-h.vy*.025),t.lineTo(h.x,h.y),t.stroke(),this.circle(h.x,h.y,3,"#fff2c5")});let o=this.cx,c=this.cy;this.glow(o,c,100,"#efc66e1a"),Tideglass.keeper(t,o,c,l),t.save(),t.translate(o,c),l.inv>0&&Math.floor(e.time*18)%2&&(t.globalAlpha=.5);if(!this.drawKeeper(l,e.keeperPose,t)) {t.fillStyle=l.dash>0?"#b6e8da":"#cba76c",t.beginPath(),t.moveTo(-13,13),t.lineTo(-10,-9),t.lineTo(8,-9),t.lineTo(15,13),t.closePath(),t.fill(),t.strokeStyle="#132831",t.lineWidth=3,t.stroke(),t.fillStyle="#5b8d98",t.fillRect(-8,-7,16,12),this.circle(0,-12,10,"#d7bd8c"),t.fillStyle="#31434b",t.fillRect(-11,-18,22,6),t.fillRect(-6,-24,12,8),t.fillStyle="#122938",t.fillRect(-8,12,6,9),t.fillRect(4,12,6,9),t.fillStyle="#e9b758",t.fillRect(12,-4,8,12),t.fillStyle="#fff2ba",t.fillRect(14,-2,4,7)}t.restore();if(rearLampOverlap(o,c,e.lamps,this.parts.beacon?.lighthouse,false)&&e.keeperPose)drawRearKeeperEdge(this,t,o,c,l.inv>0&&Math.floor(e.time*18)%2?.5:1,b=>{b.save();b.translate(o,c);try{this.drawKeeper(l,e.keeperPose,b);}finally{b.restore()}});at(t,e,o,c,0,!0),e.particles.each(h=>{t.globalAlpha=Math.max(0,h.life/.45),this.circle(h.x,h.y,3,h.color)}),t.globalAlpha=1,tt(t,e),it(t,e,r),e.hostiles.each(h=>Tideglass.bolts(t,h)),t.restore();for(let h=0;h<e.lamps.length;h++){let d=e.lamps[h];if(d.lit)continue;let m=(d.x-this.cx)*r+n/2,u=(d.y-this.cy)*r+a/2;if(m>65&&m<n-65&&u>78&&u<a-78)continue;let b=m-n/2,S=u-a/2,p=Math.min((n/2-35)/(Math.abs(b)||1),(a/2-135)/(Math.abs(S)||1)),g=n/2+b*p,M=a/2+S*p;t.save(),t.translate(g,M),t.rotate(Math.atan2(S,b)),t.fillStyle="#eac77d",t.beginPath(),t.moveTo(10,0),t.lineTo(-6,-6),t.lineTo(-6,6),t.fill(),t.restore(),t.font="10px system-ui",t.fillStyle="#eac77d",t.textAlign="center",t.fillText("\u6E2F\u706F "+(h+1),g,M+20)}let f=t.createRadialGradient(n/2,a/2,Math.min(n,a)*.2,n/2,a/2,Math.max(n,a)*.7);f.addColorStop(0,"#06162300"),f.addColorStop(1,"#061623aa"),t.fillStyle=f,t.fillRect(0,0,n,a),e.flash>0&&(t.fillStyle=`rgba(215,90,62,${e.flash})`,t.fillRect(0,0,n,a));drawEastReceipts(t,e,this.cx,this.cy,r,n,a)}};var Kt={west:{sheet:"walkLeft",scale:.175,idle:5,cycle:[0,1,4,6],frames:[{rect:[51,22,350,409],anchor:[181,404],lantern:[261,294]},{rect:[491,25,340,405],anchor:[183,401],lantern:[254,292]},{rect:[929,22,334,405],anchor:[185,400],lantern:[245,295]},{rect:[1381,23,340,401],anchor:[171,397],lantern:[249,296]},{rect:[51,456,366,408],anchor:[181,404],lantern:[275,291]},{rect:[494,453,356,412],anchor:[180,407],lantern:[262,294]},{rect:[933,453,342,414],anchor:[182,409],lantern:[249,293]},{rect:[1376,453,348,414],anchor:[176,409],lantern:[254,294]}]},east:{sheet:"walkRight",scale:.17073170731707318,idle:1,cycle:[0,1,4,6],frames:[{rect:[93,17,330,418],anchor:[166,413],lantern:[272,211]},{rect:[501,17,306,420],anchor:[174,415],lantern:[268,211]},{rect:[932,17,309,420],anchor:[174,415],lantern:[270,211]},{rect:[1370,16,335,421],anchor:[171,416],lantern:[268,213]},{rect:[81,450,342,421],anchor:[173,416],lantern:[278,209]},{rect:[503,450,314,423],anchor:[173,418],lantern:[277,210]},{rect:[936,450,313,424],anchor:[174,419],lantern:[274,210]},{rect:[1367,451,338,422],anchor:[173,417],lantern:[272,210]}]}},Nt=[{name:"front_upper",source_rect:[80,81,528,535],alpha_bbox:[82,83,606,614],hip_attach_in_source:[[231,349],[303,349]],lantern_center_in_source:[469,396]},{name:"front_screen_left_leg",source_rect:[663,239,177,377],alpha_bbox:[665,241,838,614],hip_pivot_in_source:[107,19]},{name:"front_screen_right_leg",source_rect:[1023,239,175,377],alpha_bbox:[1025,241,1196,614],hip_pivot_in_source:[59,19]},{name:"back_upper",source_rect:[52,656,569,508],alpha_bbox:[54,658,619,1162],hip_attach_in_source:[[248,310],[323,310]],lantern_center_in_source:[57,369]},{name:"back_screen_left_leg",source_rect:[665,780,163,381],alpha_bbox:[667,782,826,1159],hip_pivot_in_source:[88,18]},{name:"back_screen_right_leg",source_rect:[1024,780,164,382],alpha_bbox:[1026,782,1186,1160],hip_pivot_in_source:[56,18]}];var q=Object.freeze({height:68,footOffset:12,lightX:-136/868,lightY:12-448*68/868}),Te={"beacon":"../../qa-fogharbor-whole-floor-20261123-r1/art/beacon.webp","enemies":"../../qa-fogharbor-whole-floor-20261123-r1/art/enemies.webp","floorPreview":"../../qa-fogharbor-whole-floor-20261123-r1/art/floor-preview.webp","keeperRig":"../../qa-fogharbor-whole-floor-20261123-r1/art/keeperRig.webp","walkLeft":"../../qa-fogharbor-whole-floor-20261123-r1/art/walkLeft.webp","walkRight":"../../qa-fogharbor-whole-floor-20261123-r1/art/walkRight.webp","props":"../../qa-fogharbor-whole-floor-20261123-r1/art/props.webp","floorDetail":"../../qa-fogharbor-whole-floor-20261123-r1/art/floor-detail.webp"},we={chaser:["enemies",112,80,455,474],ranged:["enemies",765,79,359,451],charger:["enemies",18,653,591,509],boss:["enemies",622,647,616,515],lighthouse:["beacon",189,304,688,868],dock:["props",646,196,583,485],warehouse:["props",51,685,601,524],cargo:["props",721,830,476,380]},bt={maxActors:164,maxDashGhosts:5,maxLightDraws:13,groundCachePixels:1600*1200,maxCanvasPixels:24e5};const HARBOR_SHEET_PX={"beacon":[1064,1478],"enemies":[1254,1254],"keeperRig":[1254,1254],"walkLeft":[1774,887],"walkRight":[1774,887],"props":[1254,1254]};
function drawHarborCrop(ctx,img,key,x,y,w,h,dx,dy,dw,dh){
 const [sheetW,sheetH]=HARBOR_SHEET_PX[key],sx=img.width/sheetW,sy=img.height/sheetH;
 ctx.drawImage(img,x*sx,y*sy,w*sx,h*sy,dx,dy,dw,dh);
}
function qt(i,e,s,t){let[n,a,r,l,o]=we[e],c=s*l/o,f=2,h=t(Math.ceil(c*f),Math.ceil(s*f)),d=h.getContext("2d");d.imageSmoothingEnabled=!0,d.imageSmoothingQuality="high",drawHarborCrop(d,i[n],n,a,r,l,o,0,0,h.width,h.height);let m=t(h.width,h.height),u=m.getContext("2d");return u.drawImage(h,0,0),u.globalCompositeOperation="source-in",u.fillStyle="#fff2cb",u.fillRect(0,0,m.width,m.height),{image:h,hit:m,width:c,height:s,...e==="lighthouse"?{anchorX:343*s/868,anchorY:864*s/868}:{}}}function Xt(i,e){let s={},t={};for(let[n,a]of Object.entries(Kt)){if(!i[a.sheet])continue;let r=a.frames.map(({rect:l,anchor:o,lantern:c})=>{let[f,h,d,m]=l,u=a.scale,b=d*u,S=m*u,p=e(Math.ceil(b*2),Math.ceil(S*2)),g=p.getContext("2d");g.imageSmoothingEnabled=!0,g.imageSmoothingQuality="high",drawHarborCrop(g,i[a.sheet],a.sheet,f,h,d,m,0,0,p.width,p.height);let M=e(p.width,p.height),T=M.getContext("2d");return T.drawImage(p,0,0),T.globalCompositeOperation="source-in",T.fillStyle="#fff2cb",T.fillRect(0,0,M.width,M.height),{image:p,hit:M,width:b,height:S,anchorX:o[0]*u,anchorY:o[1]*u,lantern:{x:(c[0]-o[0])*u,y:(c[1]-o[1])*u}}});s[n]=a.cycle.map(l=>r[l]),t[n]=r[a.idle]}return{frames:s,idle:t}}function Yt(i,e){let s={};for(let t of Nt){let[n,a,r,l]=t.source_rect,o=t.name.endsWith("upper"),c=o?[t.hip_attach_in_source.reduce((b,S)=>b+S[0],0)/2,700]:t.hip_pivot_in_source,f=o?.1:33/(l-c[1]),h=r*f,d=l*f,m=e(Math.ceil(h*2),Math.ceil(d*2)),u=m.getContext("2d");u.imageSmoothingEnabled=!0,u.imageSmoothingQuality="high",drawHarborCrop(u,i.keeperRig,"keeperRig",n,a,r,l,0,0,m.width,m.height),s[t.name]={image:m,width:h,height:d,anchorX:c[0]*f,anchorY:c[1]*f,lantern:t.lantern_center_in_source?{x:(t.lantern_center_in_source[0]-c[0])*f,y:(t.lantern_center_in_source[1]-c[1])*f}:null}}return s}var Pe=Math.PI*2,Ae=(i,e,s)=>Math.max(e,Math.min(s,i));function Qt(i,e){return Math.abs(i)>Math.abs(e)?i<0?"west":"east":e<0?"north":"south"}var ht=class{constructor(){this.reset(0,0,0,0,1)}reset(e,s,t,n,a){this.x=e,this.y=s,this.time=t,this.phase=0,this.walk=0,this.dash=0,this.face=this.previous=Qt(n,a),this.turn=1,this.lean=0,this.step=0,this.next=1,this.mix=0,this.lightX=0,this.lightY=-30}update(e,s,t,n,a=!1){let r=Ae(n-this.time,0,.1);if(r<=0)return this;let l=Math.hypot(s-this.x,t-this.y),o=l>.02&&e.dash<=0;this.x=s,this.y=t,this.time=n;let c=this.face==="east"||this.face==="west",f=Math.abs(Math.abs(e.dx)-Math.abs(e.dy))<.12,h=Math.abs(e.dx)+Math.abs(e.dy)<.01?this.face:f?c?e.dx<0?"west":"east":e.dy<0?"north":"south":Qt(e.dx,e.dy);h!==this.face&&(this.previous=this.face,this.face=h,this.turn=0),this.turn=Math.min(1,this.turn+r/.1),this.walk+=((o?1:0)-this.walk)*(1-Math.exp(-r*20)),this.dash+=((e.dash>0?1:0)-this.dash)*(1-Math.exp(-r*28)),o&&(this.phase=(this.phase+Math.min(l,40)/24)%4),this.step=Math.floor(this.phase),this.next=(this.step+1)%4;let d=this.phase-this.step;this.mix=d*d*(3-2*d);let m=e.dash>0?e.dx*.12:0;this.lean+=(m-this.lean)*(1-Math.exp(-r*20));let u=a?0:Math.sin(this.phase*Pe/4)*2*this.walk;return this.lightX=(this.face==="west"?12:this.face==="east"?20:this.face==="north"?-22:22)+u,this.lightY=this.face==="east"?-34:this.face==="north"?-26:-22,this}};var Jt=Object.freeze({maxPixels:26e4,maxHitLights:5,maxSources:13}),Ce=Math.PI*2,lt=class{constructor(e){this.make=e,this.surface=e(1,1),this.ctx=this.surface.getContext("2d"),this.sources=0,this.world=null,this.aim=0,this.lastTime=0,this.shotUntil=-1,this.halo=e(128,128);let s=this.halo.getContext("2d"),t=s.createRadialGradient(64,64,2,64,64,64);t.addColorStop(0,"#ffd88c9c"),t.addColorStop(.3,"#e8a95252"),t.addColorStop(1,"#b8803300"),s.fillStyle=t,s.fillRect(0,0,128,128),this.beam=e(256,128),s=this.beam.getContext("2d"),t=s.createRadialGradient(0,64,0,0,64,256),t.addColorStop(0,"#ffe4ae80"),t.addColorStop(.35,"#eac37a38"),t.addColorStop(1,"#cfa65300"),s.fillStyle=t,s.beginPath(),s.moveTo(0,64),s.lineTo(256,0),s.quadraticCurveTo(235,64,256,128),s.closePath(),s.fill(),s.globalCompositeOperation="destination-in";let n=s.createLinearGradient(0,0,0,128);n.addColorStop(0,"#0000"),n.addColorStop(.35,"#0009"),n.addColorStop(.5,"#000f"),n.addColorStop(.65,"#0009"),n.addColorStop(1,"#0000"),s.fillStyle=n,s.fillRect(0,0,256,128),s.globalCompositeOperation="source-over"}resize(e,s){let t=Math.min(.5,Math.sqrt(Jt.maxPixels/(e*s))),n=Math.max(1,Math.floor(e*t)),a=Math.max(1,Math.floor(s*t));this.surface.width!==n&&(this.surface.width=n),this.surface.height!==a&&(this.surface.height=a),this.ratio=t}glow(e,s,t,n,a=1){let r=this.ctx;r.globalAlpha=a,r.drawImage(this.halo,e-t,s-n,t*2,n*2),this.sources++}render(e,s,t,n,a,r,l,o,c=!1){let f=this.ctx,h=this.ratio;this.sources=0,f.setTransform(1,0,0,1,0,0),f.clearRect(0,0,this.surface.width,this.surface.height),f.setTransform(h*r,0,0,h*r,h*(n/2-s*r),h*(a/2-t*r)),f.globalCompositeOperation="source-over",this.world!==e&&(this.world=e,this.aim=Math.atan2(e.player.dy,e.player.dx),this.lastTime=e.time,this.shotUntil=-1);let d=Math.max(0,Math.min(.1,e.time-this.lastTime));this.lastTime=e.time;let m=null,u=-1;for(let g of e.bullets.items)g.active&&g.life>1.1-.09&&g.life>u&&(u=g.life,m=g);let b=this.aim;m?(b=Math.atan2(m.vy,m.vx),this.shotUntil=e.time+.18):e.time>this.shotUntil&&Math.hypot(e.player.dx,e.player.dy)>.1&&(b=Math.atan2(e.player.dy,e.player.dx));let S=Math.atan2(Math.sin(b-this.aim),Math.cos(b-this.aim));this.aim+=S*(1-Math.exp(-d*18)),this.glow(s+l.lightX,t+l.lightY,48,36,.7),c?this.glow(s,t+4,65,42,.25):(f.save(),f.translate(s+l.lightX,t+l.lightY),f.rotate(this.aim),f.globalAlpha=e.time<this.shotUntil?.7:.42,f.drawImage(this.beam,0,-24,140,48),f.restore(),this.sources++);for(let g=0;g<e.lamps.length;g++){let M=e.lamps[g];!M.lit||!o(M.x,M.y,350)||(this.glow(M.x,M.y,100,64,.3),f.save(),f.translate(M.x+q.lightX,M.y+q.lightY),f.rotate((c?0:e.time*.38)+g*Ce/3),f.globalAlpha=.6,f.drawImage(this.beam,0,-49,245,98),f.restore(),this.sources++)}let p=0;for(let g of e.enemies.items){if(p===Jt.maxHitLights)break;g.active&&g.hit>0&&o(g.x,g.y,80)&&(this.glow(g.x,g.y-12,55,38,Math.min(.6,g.hit*4)),p++)}return f.globalAlpha=1,f.globalCompositeOperation="source-over",this.surface}};var ct=(i,e,s)=>i+(e-i)*s,F=Math.PI*2,Zt=Object.freeze({keeper:H,chaser:38,ranged:46,charger:56,boss:104,beacon:68}),_e=[[-100,280,"dock"],[-135,520,"warehouse"],[1740,420,"warehouse"],[1720,800,"dock"],[850,1400,"dock"],[1370,1360,"cargo"]],Re=(i,e)=>i.feet-e.feet,P=(i,e)=>{let s=document.createElement("canvas");return s.width=i,s.height=e,s},vt=i=>(i=Math.imul(i^2654435769,2246822507),i=Math.imul(i^i>>>13,3266489909),((i^i>>>16)>>>0)/4294967296),ft=class{constructor(e,basic){if(this.canvas=e,this.ctx=e.getContext("2d",{alpha:!1}),!this.ctx)throw Error("\u6B64\u8BBE\u5907\u65E0\u6CD5\u521B\u5EFACanvas2D");this.basic=basic,this.pier=basic.pier,this.status="preparing",this.error="",this.frames={},this.world=null,this.drawList=[],this.slots=Array.from({length:bt.maxActors},()=>({entity:null,kind:"",x:0,y:0,feet:0})),this.lampA={x:0,y:0},this.lampB={x:0,y:0},this.visibleBound=this.visible.bind(this),this.motion=new ht,this.lighting=new lt(P),this.lastFire=0,this.muzzleAt=-100,this.reduced=globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches||!1,this.shotPatch=P(96,96),this.shotCtx=this.shotPatch.getContext("2d"),this.bodyMask=P(96,96),this.bodyMaskCtx=this.bodyMask.getContext("2d"),this.maskKeeper=!1,this.outlinePatch=P(96,96),this.outlineCtx=this.outlinePatch.getContext("2d"),this.resize()}resize(){this.width=this.canvas.clientWidth||1180,this.height=this.canvas.clientHeight||757,this.dpr=Math.min(globalThis.devicePixelRatio||1,2,Math.sqrt(bt.maxCanvasPixels/(this.width*this.height))),resizeHarborCanvas(this.canvas,this.width,this.height,this.dpr),this.scale=Math.max(.65,Math.min(1.15,this.width/1050)),this.lighting?.resize(this.width,this.height),this.basic&&Object.assign(this.basic,{width:this.width,height:this.height,dpr:this.dpr,scale:this.scale});let e=this.ctx;this.vignette=e.createRadialGradient(this.width/2,this.height/2,Math.min(this.width,this.height)*.3,this.width/2,this.height/2,Math.max(this.width,this.height)*.7),this.vignette.addColorStop(0,"#07192400"),this.vignette.addColorStop(1,"#07192488")}makeWater(){this.water=P(256,256);let e=this.water.getContext("2d");e.fillStyle="#0a2537",e.fillRect(0,0,256,256);for(let s=0;s<180;s++){let t=vt(s*3)*256,n=vt(s*3+1)*256,a=8+vt(s*3+2)*42;e.strokeStyle=s%3?"#14394a":"#1b4351",e.lineWidth=s%4?1:2,e.beginPath(),e.moveTo(t,n),e.quadraticCurveTo(t+a*.4,n+2,t+a,n-1),e.stroke()}this.waterPattern=this.ctx.createPattern(this.water,"repeat")}makeGround(){this.ground=Gt(P,this.images)}sprite(e,s,t,n=1,a=!1,r=0,l=0,o=0){if(this.maskKeeper&&n<=0)return;let c=this.ctx;if(c.save(),c.translate(s,t+l),a&&c.scale(-1,1),r&&c.rotate(r),o>0&&!this.reduced){let f=Math.min(1,o/.12);c.scale(1+.07*f,1-.06*f)}c.globalAlpha=this.maskKeeper?1:n,c.drawImage(e.image,-(e.anchorX??e.width/2),-(e.anchorY??e.height),e.width,e.height),o>0&&(c.globalAlpha=n*Math.min(.7,o*5),c.drawImage(e.hit,-(e.anchorX??e.width/2),-(e.anchorY??e.height),e.width,e.height)),c.restore()}circle(e,s,t,n){let a=this.ctx;a.fillStyle=n,a.beginPath(),a.arc(e,s,t,0,F),a.fill()}visible(e,s,t=100){return Math.abs(e-this.cx)<this.width/this.scale/2+t&&Math.abs(s-this.cy)<this.height/this.scale/2+t}direction(e){return Math.abs(e.dx)>Math.abs(e.dy)?e.dx<0?"west":"east":e.dy<0?"north":"south"}render(e,s=1){if(this.status!=="ready"){if(this.basic?.render(e,s),this.status==="fallback"){let p=this.ctx;p.setTransform(this.dpr,0,0,this.dpr,0,0),p.fillStyle="#301d1ee8",p.fillRect(this.width/2-180,this.height-67,360,22),p.fillStyle="#ffcf9b",p.font="11px system-ui",p.textAlign="center",p.fillText("\u57FA\u7840\u573A\u666F\u56DE\u9000 \xB7 \u65B0\u6218\u573A\u8D44\u6E90\u672A\u8F7D\u5165",this.width/2,this.height-52)}return}let t=this.ctx,n=this.width,a=this.height,r=e.player,l=this.scale;this.world!==e&&(this.world=e,this.lastFire=r.fire,this.muzzleAt=-100,this.motion.reset(r.x,r.y,e.time,r.dx,r.dy)),r.fire>this.lastFire+.05&&(this.muzzleAt=e.time),this.lastFire=r.fire,this.cx=ct(r.px,r.x,s),this.cy=ct(r.py,r.y,s);let o=e.keeperPose?{...e.keeperPose}:this.motion.update(r,this.cx,this.cy,e.time,!1),c=o.face;this.lanternPoint(o),t.setTransform(this.dpr,0,0,this.dpr,0,0),t.fillStyle="#091f30",t.fillRect(0,0,n,a),t.save(),t.translate(n/2,a/2),t.scale(l,l),t.translate(-this.cx,-this.cy);let f=this.cx-n/(2*l),h=this.cy-a/(2*l),d=n/l,m=a/l;if(f<1||h<1||f+d>1599||h+m>1199){t.save();let p=this.reduced?0:e.time*4;t.translate(p,0),t.fillStyle=this.waterPattern,t.fillRect(this.cx-n/l-p,this.cy-a/l,n/l*2,a/l*2),t.restore()}t.drawImage(this.ground,0,0);drawHarborPier(t,this.pier),Tideglass.ground(t,e,this.scale);for(let[p,g,M]of _e)this.visible(p,g,220)&&this.sprite(this.frames[M],p,g,.85);let u=this.lighting.render(e,this.cx,this.cy,n,a,l,o,this.visibleBound,this.reduced);t.save(),t.setTransform(this.dpr,0,0,this.dpr,0,0),t.globalCompositeOperation="screen",t.globalAlpha=.72,t.drawImage(u,0,0,n,a),t.restore(),t.save(),t.setTransform(this.dpr,0,0,this.dpr,0,0),t.fillStyle=this.vignette,t.fillRect(0,0,n,a),t.restore(),drawEastLureBoundary(t,e),drawGuardRange(t,e),e.gems.each(p=>{this.visible(p.x,p.y,12)&&t.drawImage(this.ember,p.x-9,p.y-9)}),this.drawList.length=0;let b=0;for(let p of e.enemies.items)if(p.active&&this.visible(p.x,p.y,170)){let g=this.slots[b++];g.entity=p,g.kind="enemy",g.x=ct(p.px,p.x,s),g.y=ct(p.py,p.y,s),g.feet=g.y+this.frames[p.kind].height*.55,this.drawList.push(g)}let S=this.slots[b];S.entity=r,S.kind="player",S.x=this.cx,S.y=this.cy,S.feet=this.cy,this.drawList.push(S),b++;for(let p of e.lamps)if(this.visible(p.x,p.y,200)){let g=this.slots[b++];g.entity=p,g.kind="tower",g.x=p.x,g.y=p.y,g.feet=p.y+q.footOffset,this.drawList.push(g)}this.drawList.sort(Re),this.orbitFeedback(e,-1);for(let p of this.drawList){let g=p.entity;if(p.kind==="tower"){let M=1;for(let T of this.drawList)if(T.kind!=="tower"&&Math.abs(T.x-p.x)<38&&T.y<p.feet&&T.y>p.feet-72){M=.28;break}t.drawImage(this.shadow,p.x-32,p.feet-12,64,22),this.sprite(g.lit?this.frames.lighthouse:this.unlitTower,p.x,p.feet,M)}else if(p.kind==="player"){t.drawImage(this.shadow,p.x-15,p.y-6,30,12);let M=r.inv>0&&Math.floor(e.time*16)%2?.6:1;Tideglass.keeper(t,p.x,p.feet,r),this.keeper(p.x,p.feet,M,o),e.time-this.muzzleAt<.07&&this.circle(p.x+o.lightX,p.y+o.lightY,3,"#ffe1a1")}else{let M=this.frames[g.kind],T=Math.hypot(g.x-g.px,g.y-g.py),G=!this.reduced&&T>.02?Math.sin(e.time*(g.kind==="chaser"?14:9)+g.id)*1.2:0;t.drawImage(this.shadow,p.x-g.r*1.2,p.y+g.r*.3,g.r*2.4,g.r);let dt=!this.reduced&&g.phase==="charge"?r.x-g.x>=0?.07:-.07:0;this.sprite(M,p.x,p.feet,1,g.kind==="charger"&&r.x<g.x,dt,G,g.hit)}}if(rearLampOverlap(this.cx,this.cy,e.lamps,this.frames.lighthouse,true))drawRearKeeperEdge(this,t,this.cx,this.cy,r.inv>0&&Math.floor(e.time*16)%2?.6:1,b=>{const old=this.ctx;this.ctx=b;try{this.keeper(this.cx,this.cy,1,o);}finally{this.ctx=old;}});tt(t,e),it(t,e,this.scale),this.weaponFeedback(e,o),this.burstFeedback(e),e.hostiles.each(p=>Tideglass.bolts(t,p)),t.restore(),this.bearings(e),e.flash>0&&(t.strokeStyle=`rgba(223,94,69,${Math.min(.75,e.flash*3)})`,t.lineWidth=14,t.strokeRect(5,5,n-10,a-10));drawEastReceipts(t,e,this.cx,this.cy,l,n,a)}burstFeedback(e){let s=this.ctx,t=0;for(let n of e.particles.items){if(!n.active||t>=64)continue;t++;let a=Math.max(0,n.life/.45);s.globalAlpha=a,s.fillStyle=n.color,s.save(),s.translate(n.x,n.y),s.rotate(n.life*7),s.fillRect(-3,-1.5,6,3),s.fillStyle="#ffe4a5",s.fillRect(-1,-1,2,2),s.restore()}s.globalAlpha=1}weaponFeedback(e,s=this.motion){let t=this.ctx,n=this.cx-48,a=this.cy-64;t.save(),t.beginPath(),t.rect(this.cx-this.width/this.scale,this.cy-this.height/this.scale,this.width/this.scale*2,this.height/this.scale*2),t.rect(n,a,96,96),t.clip("evenodd"),e.bullets.each(o=>gt(t,o)),t.restore();let r=this.shotCtx;r.setTransform(1,0,0,1,0,0),r.clearRect(0,0,96,96),r.save(),r.translate(-n,-a),e.bullets.each(o=>{let c=Math.min(xt(o),32)+8;o.x+c<n||o.x-c>n+96||o.y+c<a||o.y-c>a+96||gt(r,o)}),r.restore();let l=this.bodyMaskCtx;l.setTransform(1,0,0,1,0,0),l.clearRect(0,0,96,96),l.save(),l.translate(-n,-a),this.ctx=l,this.maskKeeper=!0;try{this.keeper(this.cx,this.cy,1,s)}finally{this.ctx=t,this.maskKeeper=!1,l.restore()}r.save(),r.setTransform(1,0,0,1,0,0),r.globalCompositeOperation="destination-out",r.globalAlpha=1,r.drawImage(this.bodyMask,0,0),r.restore(),t.drawImage(this.shotPatch,n,a,96,96),this.orbitFeedback(e,1)}orbitFeedback(e,s){at(this.ctx,e,this.cx,this.cy,s,this.reduced)}poseFrame(e,s){let t=this.walkFrames?.[e];return t?.[Math.floor(s/4*t.length)%t.length]||null}selectedFrame(e,s){let t=this.walkFrames[e];return s.dash>.5?t[Math.floor(t.length/4)]:s.walk>.15?t[Math.floor(s.phase/4*t.length)%t.length]:this.idleFrames[e]}keeper(e,s,t,n){let a=this.ctx,r=n.face;a.save(),a.translate(e,s),a.scale(Zt.keeper,Zt.keeper),(r==="south"||r==="north")&&this.rig?this.rigKeeper(r,0,0,t,n):this.sprite(this.selectedFrame(r,n),0,0,t,!1,n.lean),a.restore()}lampFor(e,s,t){K(s,t),t.x/=H,t.y/=H}lanternPoint(e){let s=K(e,this.lampB);e.lightX=s.x,e.lightY=s.y}rigKeeper(e,s,t,n,a){let r=this.ctx,l=e==="south"?"front":"back",o=a.phase*Math.PI/2,c=a.walk*(1-a.dash),f=a.lean,h=(u,b)=>{let S=this.rig[l+"_screen_"+u+"_leg"],p=Math.sin(o+b),g=Math.max(0,p)*c;r.save(),r.translate(s+(u==="left"?-5:5),t-33),r.rotate(f+p*.055*c+(u==="left"?-.08:.06)*a.dash),r.scale(1,1-g*.14-a.dash*(u==="left"?.12:.04)),this.sprite(S,0,0,n),r.restore()};Math.sin(o)>0?(h("right",Math.PI),h("left",0)):(h("left",0),h("right",Math.PI));let d=this.rig[l+"_upper"],m=Math.sin(o)*.018*c;this.sprite(d,s,t+a.dash*2,n,!1,f+m)}telegraphs(e){let s=this.ctx,t=e.player;e.enemies.each(n=>{if(n.phase!=="windup"||n.kind==="charger"||!this.visible(n.x,n.y,350))return;let a=Math.atan2(n.ty-n.y,n.tx-n.x);if(s.save(),s.strokeStyle="#ffad7ab0",s.fillStyle="#e5725320",s.lineWidth=2,n.kind==="boss"){s.beginPath(),s.arc(n.x,n.y,75+(1-n.timer/1.1)*65,0,F),s.stroke();for(let r=0;r<16;r++){let l=r*F/16;s.beginPath(),s.moveTo(n.x+Math.cos(l)*50,n.y+Math.sin(l)*50),s.lineTo(n.x+Math.cos(l)*65,n.y+Math.sin(l)*65),s.stroke()}}else{s.translate(n.x,n.y),s.rotate(a);let r=n.kind==="charger"?220:310,l=n.kind==="charger"?20:8;s.fillRect(0,-l,r,l*2),s.strokeStyle="#12232c",s.lineWidth=4,s.beginPath(),s.moveTo(20,0),s.lineTo(r,0),s.stroke(),s.strokeStyle="#ffb381",s.lineWidth=1.5,s.setLineDash([7,7]),s.stroke(),s.setLineDash([])}s.restore()})}bearings(e){let s=this.ctx,t=this.width,n=this.height,a=this.scale;for(let r=0;r<e.lamps.length;r++){let l=e.lamps[r];if(l.lit)continue;let o=(l.x-this.cx)*a+t/2,c=(l.y-this.cy)*a+n/2;if(o>65&&o<t-65&&c>78&&c<n-78)continue;let f=o-t/2,h=c-n/2,d=Math.min((t/2-35)/(Math.abs(f)||1),(n/2-135)/(Math.abs(h)||1)),m=t/2+f*d,u=n/2+h*d;s.save(),s.translate(m,u),s.rotate(Math.atan2(h,f)),s.fillStyle="#eac77d",s.beginPath(),s.moveTo(10,0),s.lineTo(-6,-6),s.lineTo(-6,6),s.fill(),s.restore(),s.font="10px system-ui",s.fillStyle="#eac77d",s.textAlign="center",s.fillText("\u6E2F\u706F "+(r+1),m,u+20)}}};// Read the existing 75-unit / 3-second tower charge. Never change game state.
function lampChargeCue(world){
  let inside=-1, retained=-1, best=0;
  for(let index=0;index<world.lamps.length;index++){
    const lamp=world.lamps[index];
    if(lamp.lit)continue;
    const dx=world.player.x-lamp.x,dy=world.player.y-lamp.y;
    if(Math.hypot(dx,dy)<75){inside=index;break;}
    if(lamp.progress>best){retained=index;best=lamp.progress;}
  }
  if(inside>=0){
    const remaining=Math.max(1,Math.ceil((3-world.lamps[inside].progress)*10-1e-8))/10;
    return ` · 灯${inside+1} 点亮还需${remaining.toFixed(1)}秒`;
  }
  if(retained>=0){
    const charge=Math.floor(best*10+1e-8)/10;
    return ` · 暂离灯${retained+1} 已蓄${charge?charge.toFixed(1):"不足0.1"}秒（回退）`;
  }
  return "";
}
function syncLampMission(node,world,base){const label=base+lampChargeCue(world);if(node.textContent!==label)node.textContent=label;}
// Preserve one dash press only near the end of the current cooldown.
function dashInput(pressed,cooldown,step){
  if(!pressed)return 0;
  if(cooldown<=step)return 2;
  return cooldown<=.22?1:0;
}
var te="qa-fogharbor-lamp-cover-20261123-r1:page-only";function ee(i){for(const k of[te])try{let e=JSON.parse(i.getItem(k));if(e?.schema===1&&Number.isInteger(e.wins)&&e.wins>=0&&e.wins<1e6&&Number.isInteger(e.bestKills)&&e.bestKills>=0&&e.bestKills<1e7)return{schema:1,wins:e.wins,bestKills:e.bestKills}}catch{}return{schema:1,wins:0,bestKills:0}}function se(i,e,s){let t={schema:1,wins:e.wins+((s.status==="won"||(s.status==="lost"&&s.harborSecured===!0))?1:0),bestKills:Math.max(e.bestKills,s.kills)};try{return i.setItem(te,JSON.stringify(t)),{record:t,saved:!0}}catch{return{record:t,saved:!1}}}/* The live World and input handlers deliberately do not live in this renderer. */
const CORE_ART_ORDER=Object.freeze(["beacon","enemies","floorPreview","keeperRig","walkLeft","walkRight","props"]);
const DETAIL_ART_ORDER=Object.freeze(["floorDetail"]);
const HARBOR_ART_NAMES={beacon:"灯塔",enemies:"敌人",floorPreview:"完整地面 · 轻量",keeperRig:"守灯人正背面",walkLeft:"守灯人左行动画",walkRight:"守灯人右行动画",props:"港区摆件",floorDetail:"完整地面 · 清晰"};
const ART_CONCURRENCY=2;
function harborLimits(key){
  return key==="beacon"||key==="enemies"?{fetch:8000,decode:2500}:
    DETAIL_ART_ORDER.includes(key)?{fetch:5000,decode:1800}:{fetch:6500,decode:2500};
}
const nativeArtIO={
  now:()=>performance.now(),
  fetch:(url,options)=>fetch(url,options),
  decode:async(blob,signal)=>{
    if(typeof createImageBitmap==="function")return createImageBitmap(blob);
    const image=new Image(),url=URL.createObjectURL(blob);
    const stop=()=>{image.removeAttribute("src"); URL.revokeObjectURL(url);};
    signal.addEventListener("abort",stop,{once:true});
    try{
      image.src=url;
      if(typeof image.decode!=="function")throw Error("Image.decode unavailable");
      await image.decode();
      return image;
    }finally{signal.removeEventListener("abort",stop);URL.revokeObjectURL(url);}
  },
  later:fn=>typeof requestIdleCallback==="function"?requestIdleCallback(fn,{timeout:180}):setTimeout(fn,0),
  timing:url=>{
    try{
      const entries=performance.getEntriesByName(new URL(url,location.href).href,"resource");
      const m=entries.at(-1);
      return m?{transferBytes:m.transferSize,encodedBytes:m.encodedBodySize,
        responseEndMs:m.responseEnd}:null;
    }catch{return null;}
  },
};
function resizeHarborCanvas(canvas,w,h,dpr){
  const width=Math.max(1,Math.round(w*dpr)),height=Math.max(1,Math.round(h*dpr));
  if(canvas.width!==width)canvas.width=width;
  if(canvas.height!==height)canvas.height=height;
}
function closeArt(image){try{image?.close?.();}catch{}}
function phaseArt(work,ms,outer,onLate){
  const controller=new AbortController();
  let timer,settled=false;
  return new Promise((resolve,reject)=>{
    const finish=(error,value)=>{
      if(settled){if(!error&&onLate)onLate(value);return;}
      settled=true;clearTimeout(timer);outer.removeEventListener("abort",cancel);
      if(error){controller.abort();reject(error);}else resolve(value);
    };
    const cancel=()=>finish(Error("aborted"));
    if(outer.aborted){cancel();return;}
    outer.addEventListener("abort",cancel,{once:true});
    timer=setTimeout(()=>finish(Error("timeout")),ms);
    Promise.resolve().then(()=>{
      if(controller.signal.aborted)throw Error("aborted");
      return work(controller.signal);
    }).then(v=>finish(null,v),e=>finish(e instanceof Error?e:Error(String(e))));
  });
}
async function loadHarborArt(key,url,io,limits,signal,row){
  let t=io.now(),blob;
  try{
    blob=await phaseArt(async phaseSignal=>{
      const response=await io.fetch(url,{cache:"default",signal:phaseSignal});
      if(!response.ok)throw Error("HTTP "+response.status);
      return response.blob(); // includes the full response body
    },limits.fetch,signal);
    row.bytes=blob.size;
  }catch(e){
    row.fetchMs=io.now()-t;
    throw Error("取图："+e.message);
  }
  row.fetchMs=io.now()-t;
  try{row.timing=io.timing?.(url)??null;}catch{}
  t=io.now();
  try{
    const image=await phaseArt(ps=>io.decode(blob,ps),limits.decode,signal,closeArt);
    const w=image?.naturalWidth??image?.width,h=image?.naturalHeight??image?.height;
    if(!(w>0&&h>0)){closeArt(image);throw Error("empty bitmap");}
    return image;
  }catch(e){throw Error("解码："+e.message);}
  finally{row.decodeMs=io.now()-t;}
}
const HARBOR_ACTOR_KEYS=["enemies","props","beacon","walkLeft","walkRight","keeperRig"];
const HARBOR_ACTOR_FRAMES={
  enemies:{chaser:38,ranged:46,charger:56,boss:104},
  props:{dock:125,warehouse:140,cargo:64},
  beacon:{lighthouse:68},
};
function drawHarborSprite(ctx,frame,x,y,alpha=1,rotation=0){
  if(!frame)return false;
  ctx.save();
  ctx.translate(x,y);
  if(rotation)ctx.rotate(rotation);
  ctx.globalAlpha*=alpha;
  ctx.drawImage(frame.image,-(frame.anchorX??frame.width/2),-(frame.anchorY??frame.height),frame.width,frame.height);
  ctx.restore();
  return true;
}
function harvestHarborPart(key,image){
  if(key==="keeperRig")return Yt({keeperRig:image},P);
  if(key==="walkLeft"||key==="walkRight")return Xt({[key]:image},P);
  const frames={};
  for(const [name,height] of Object.entries(HARBOR_ACTOR_FRAMES[key]))frames[name]=qt({[key]:image},name,height,P);
  if(key==="beacon"){
    const lit=frames.lighthouse,p=P(lit.image.width,lit.image.height),ctx=p.getContext("2d");
    ctx.filter="saturate(.35) brightness(.54)";
    ctx.drawImage(lit.image,0,0);
    frames.unlitTower={...lit,image:p};
  }
  return frames;
}
class ProgressiveHarbor{
  constructor(canvas,{io=nativeArtIO,limits=harborLimits,paths=Te}={}){
    this.canvas=canvas;this.io=io;this.limits=limits;this.paths=paths;
    this.abort=new AbortController();this.disposed=false;
    this.artState="loading";this.revision=0;
    this.rows=Object.fromEntries(Object.keys(paths).map(key=>[key,{phase:"pending"}]));
    this.parts={};this.floorTier="base";this.floorCompositions=0;this.advanced=null;this.fullError=null;
    this.corePending=true;this.detailPending=true;
    this.queue=[];this.drainPending=false;
    this.baseStart=io.now();
    this.basic=new nt(canvas);
    this.baseMs=io.now()-this.baseStart;
  }
  get active(){return this.advanced??this.basic;}
  get width(){return this.active.width;}
  get height(){return this.active.height;}
  get dpr(){return this.active.dpr;}
  resize(){this.active.resize();}
  render(world,fraction){this.active.render(world,fraction);}
  publish(){
    this.revision++;
    this.onUpdate?.();
  }
  stage(fn){
    return new Promise(resolve=>{
      this.queue.push({fn,resolve});
      if(!this.drainPending)this.scheduleStep();
    });
  }
  scheduleStep(){
    this.drainPending=true;
    this.io.later(()=>{
      const item=this.queue.shift();
      try{if(item&&!this.disposed)item.fn();}
      finally{
        item?.resolve();
        this.drainPending=false;
        if(this.queue.length)this.scheduleStep();
      }
    });
  }
  start(){
    if(this.finished)return this.finished;
    this.finished=this.runQueue(CORE_ART_ORDER).then(async()=>{
      if(this.disposed)return this.artState;
      this.corePending=false;
      this.artState=this.readyCount===CORE_ART_ORDER.length?"full":"partial";
      this.publish();
      await this.runQueue(DETAIL_ART_ORDER);
      if(!this.disposed){
        this.detailPending=false;
        this.publish();
      }
      return this.artState;
    });
    return this.finished;
  }
  async runQueue(order){
    let cursor=0;
    const worker=async()=>{
      while(!this.disposed&&cursor<order.length){
        const key=order[cursor++];
        if(this.paths[key])await this.attempt(key,this.paths[key]);
      }
    };
    await Promise.all(Array.from({length:ART_CONCURRENCY},worker));
  }
  get readyCount(){return CORE_ART_ORDER.filter(k=>this.rows[k]?.phase==="ready").length;}
  get detailReadyCount(){return DETAIL_ART_ORDER.filter(k=>this.rows[k]?.phase==="ready").length;}
  async attempt(key,url){
    const row=this.rows[key];
    let image;
    try{
      row.phase="loading";this.publish();
      image=await loadHarborArt(key,url,this.io,typeof this.limits==="function"?this.limits(key):this.limits,this.abort.signal,row);
      if(this.disposed)return;
      await this.stage(()=>{
        const t=this.io.now();
        try{
          if(Object.hasOwn(HARBOR_FLOOR_SIZE,key)){
            const map=composeHarborFloor(P,image,key);
            this.floorCompositions++;
            this.basic.ground=map;
            if(this.advanced)this.advanced.ground=map;
            this.floorTier=key==="floorDetail"?"detail":"preview";
          }else{
            const part=harvestHarborPart(key,image);
            this.parts[key]=part;
            this.basic.parts=this.parts;
          }
          row.phase="ready";
        }catch(e){row.phase="failed";row.error="组装："+e.message;}
        row.assemblyMs=this.io.now()-t;
        this.publish();
      });
      if(!this.fullQueued&&HARBOR_ACTOR_KEYS.every(k=>this.parts[k])&&!this.disposed){
        this.fullQueued=true;
        await this.stage(()=>{
          const t=this.io.now();
          try{
            const next=new ft(this.canvas,this.basic);
            const p=this.parts;
            next.frames={...p.enemies,...p.props,...p.beacon};
            next.walkFrames={...p.walkLeft.frames,...p.walkRight.frames};
            next.idleFrames={...p.walkLeft.idle,...p.walkRight.idle};
            next.rig=p.keeperRig;next.unlitTower=p.beacon.unlitTower;
            next.ember=zt(P);next.ground=this.basic.ground;
            next.shadow=P(80,40);
            const ctx=next.shadow.getContext("2d"),a=ctx.createRadialGradient(40,20,2,40,20,40);
            a.addColorStop(0,"#04121c99");a.addColorStop(1,"#04121c00");
            ctx.fillStyle=a;ctx.fillRect(0,0,80,40);
            next.makeWater();
            next.status="ready";next.basic=null;
            this.advanced=next;
          }catch(e){this.fullError=e.message;}
          this.fullAssemblyMs=this.io.now()-t;
          this.publish();
        });
      }
    }catch(e){if(!this.disposed){row.phase="failed";row.error=e.message;this.publish();}}
    finally{closeArt(image);}
  }
  dispose(){
    if(this.disposed)return;
    this.disposed=true;this.abort.abort();
    for(const item of this.queue.splice(0))item.resolve();
  }
}

const pageScores=new Map;var y=i=>document.getElementById(i);try{let s=function(){i.unlock(),e.attach(i.ctx)},t=function(){for(let x of document.querySelectorAll("[data-music-toggle]"))x.textContent=e.enabled?"\u914D\u4E50\uFF1A\u5F00":"\u914D\u4E50\uFF1A\u5173",x.setAttribute("aria-pressed",String(e.enabled));for(let x of document.querySelectorAll("[data-music-volume]"))x.value=String(Math.round(e.volume*100))},M=function(keepMovement=false){
 // An upgrade freezes the world, not the keyboard. Keyup still removes held
 // directions while choosing; action buffers, pointer and touch are never replayed.
 if(keepMovement){
   for(const key of u)if(!movementKeys.has(key))u.delete(key);
 }else u.clear();
 b={x:0,y:0};S=false;p=false;g=null;
 y("joystick").firstElementChild.style.transform="";
},T=function(x){if(r==="result"&&x!=="result"){const receipt=y("result-east");receipt.textContent="";receipt.hidden=true}r=x,x!=="playing"&&e.stop();for(let v of["menu","upgrade","paused","result"])y(v).hidden=v!==x;if(y("hud").hidden=x==="menu",x==="menu"){let v=y("menu");v.scrollTop=0,v.scrollLeft=0,requestAnimationFrame(()=>{r==="menu"&&(v.scrollTop=0,v.scrollLeft=0)})}},G=function(){y("record").textContent=`\u5B88\u6E2F\u6210\u529F ${c.wins} \u6B21 \xB7 \u6700\u591A\u51FB\u9000 ${c.bestKills} \u654C`},dt=function(){s(),e.reset(),M(),a=new N(817+d++*7919),f=!1,o=0,l=0,h="",T("playing")},X=function(){a.status==="playing"&&r!=="menu"&&(a.pause(),M(),o=0,Y())},Mt=function(){document.hidden||(s(),a.resume(),M(),o=0,l=0,Y())},kt=function(x){s(),a.choose(x)&&(i.play("upgrade"),M(true),o=0,l=0,h="",Y())},Y=function(){if(r!=="menu"&&a.status!==h)if(h=a.status,a.status==="upgrade")M(true),T("upgrade"),y("upgrade-note").textContent=`\u7B49\u7EA7 ${a.level} \xB7 \u51B3\u7B56\u671F\u95F4\u6F6E\u6C50\u6682\u505C \xB7 \u5F53\u524D\u94DC\u706F\u5F39\u4F30\u7B97DPS ${a.dps}`,y("cards").replaceChildren(...a.choices.map((x,v)=>{let k=document.createElement("button");k.className="card";let w=a.upgrades[x.id]||0;return k.innerHTML=`<span class="num">${v+1}</span><small>${x.tag} \xB7 ${w?"\u7B49\u7EA7 "+(w+1):"\u65B0\u6539\u88C5"}</small><span class="icon">${{split:"\u22D4",orbit:"\u25C9",pierce:"\u27B6",power:"\u2726",haste:"\u03DF",stride:"\xBB",magnet:"\u2301",hull:"\u2B21",blast:"\u273A"}[x.id]}</span><h3>${x.name}</h3><p>${x.note}</p>`,k.onclick=()=>kt(x.id),k}));else if(a.status==="paused"){T("paused"),y("stats").replaceChildren();const eastLine=y("pause-east");eastLine.textContent=eastLedger(a)+pierTripLine(a);eastLine.hidden=!eastLine.textContent;let x=[Ct(a),"\u5347\u7EA7\u9700\u6C42\uFF1A\u524D8\u7EA7\u539F\u66F2\u7EBF\uFF0C\u4E4B\u540E\u6BCF\u7EA7+18\u4F59\u70EC\u3002\u5386\u7EC3\u4ECE3\u5206\u949F\u8D77\u6BCF90\u79D2\u63D0\u5347\uFF0C\u6700\u591A5\u9636\u3002",`\u94DC\u706F\u5F39 Lv.${1+(a.upgrades.power||0)+(a.upgrades.haste||0)+(a.upgrades.split||0)+(a.upgrades.pierce||0)} \xB7 \u4F30\u7B97DPS ${a.dps}`,`\u5F39\u6570 ${a.player.shots} / \u8D2F\u7A7F ${a.player.pierce} / \u706F\u5203 ${a.player.orbit}`,`\u751F\u547D ${Math.ceil(a.player.hp)}/${a.player.maxHp} \xB7 \u6E2F\u706F ${a.lit}/3`,`\u5DF2\u51FB\u9000\u6F6E\u738B ${a.bossesDefeated} \xB7 ${a.bossLabel}`,`\u5B88\u706F\u70AE ${a.lit}/3 \xB7 \u5DF2\u5F00\u706B ${a.beaconShots} \u6B21 \xB7 \u5C04\u7A0B275`,`\u706F\u5854\u524A\u5F31\uFF1A\u4E0B\u8F6E\u6F6E\u738B\u57FA\u7840\u751F\u547D \u2212${a.lit*180}\uFF08\u6BCF\u76CF \u2212180\uFF0C\u4E4B\u540E\u8BA1\u7B97\u8F6E\u6B21\u500D\u7387\uFF09`,"\u70B9\u4EAE\u5956\u52B1\uFF1A\u56DE\u590D\u81F3\u591A20\u751F\u547D\u300110\u7ECF\u9A8C\u4F59\u70EC\u30016\u79D2\u5C04\u901F\u8FF8\u53D1\u3002\u4E0D\u662F\u5B89\u5168\u533A\u3002",...Object.entries(a.upgrades).map(([v,k])=>st.find(w=>w.id===v).name+" \xD7"+k)];for(let v of x){let k=document.createElement("div");k.textContent=v,y("stats").appendChild(k)}}else if(a.status==="won"||a.status==="lost"){M(),T("result");const receipt=y("result-east"), east=a.eastPier, reached=Number.isFinite(east?.liveAt);
receipt.textContent=eastLedger(a)+pierTripLine(a);
receipt.hidden=!reached;
const death=harborDamageSummary(a), retry=y("result-damage");
retry.hidden=!death;
y("damage-sources").textContent=death?"最后 6 秒失血 · "+death.sources:"";
y("damage-retry").textContent=death?"最后一击： "+death.final+"。再试： "+death.tip:"";
let x=!0;if(!f){let v=se({setItem:(k,w)=>pageScores.set(k,w)},c,a);c=v.record,x=v.saved,f=!0,G()}y("result-tag").textContent=a.status==="won"?"HARBOR SECURED":"THE TIDE RETURNS",y("result-title").textContent=a.reason,y("result-stats").textContent=`\u575A\u6301 ${Math.floor(a.time)} \u79D2 \xB7 \u51FB\u9000 ${a.kills} \xB7 \u6E2F\u706F ${a.lit}/3 \xB7 \u6F6E\u738B\u51FB\u9000 ${a.bossesDefeated} \xB7 \u6784\u7B51\u7B49\u7EA7 ${a.level}${x?"":" \xB7 \u672C\u5730\u5B58\u6863\u4E0D\u53EF\u7528\uFF0C\u6210\u7EE9\u4EC5\u672C\u6B21\u4FDD\u7559"}`}else T("playing")},ie=function(){let x=a.player,v=Math.floor(a.time);y("clock").textContent!==String(Math.floor(v/60)).padStart(2,"0")+":"+String(v%60).padStart(2,"0")&&(y("clock").textContent=String(Math.floor(v/60)).padStart(2,"0")+":"+String(v%60).padStart(2,"0")),y("hpbar").style.width!==x.hp/x.maxHp*100+"%"&&(y("hpbar").style.width=x.hp/x.maxHp*100+"%"),y("hp").textContent!==`\u751F\u547D ${Math.ceil(x.hp)} / ${x.maxHp}`&&(y("hp").textContent=`\u751F\u547D ${Math.ceil(x.hp)} / ${x.maxHp}`),syncLampMission(y("mission"),a,(a.surge>0?"\u706F\u706B\u8FF8\u53D1 "+a.surge.toFixed(1)+"\u79D2 \xB7 ":"")+`\u706F\u70AE ${a.lit}/3${a.lit===3?" \u8054\u52A81\u79D2/\u70AE":""} \xB7 ${a.bossLabel}`),y("xpbar").style.width!==Math.min(100,a.xp/a.need*100)+"%"&&(y("xpbar").style.width=Math.min(100,a.xp/a.need*100)+"%"),y("level").textContent!==`Lv.${a.level} \xB7 \u4F59\u70EC ${a.xp}/${a.need}`&&(y("level").textContent=`Lv.${a.level} \xB7 \u4F59\u70EC ${a.xp}/${a.need}`),y("build").textContent!==`\u94DC\u706F\u5F39 DPS\u2248${a.dps} \xB7 ${x.shots}\u5F39 / \u7A7F\u900F${x.pierce} / \u706F\u5203${x.orbit} \xB7 \u51FB\u9000 ${a.kills}`&&(y("build").textContent=`\u94DC\u706F\u5F39 DPS\u2248${a.dps} \xB7 ${x.shots}\u5F39 / \u7A7F\u900F${x.pierce} / \u706F\u5203${x.orbit} \xB7 \u51FB\u9000 ${a.kills}`),y("dash").firstChild.textContent!==(dashInput(S,x.dashCD,U)===1?"已预输入":x.dashCD>0?x.dashCD.toFixed(1)+"秒":"冲刺 ")&&(y("dash").firstChild.textContent=dashInput(S,x.dashCD,U)===1?"已预输入":x.dashCD>0?x.dashCD.toFixed(1)+"秒":"冲刺 "),y("dash").style.opacity!==(x.dashCD>0?.55:1)&&(y("dash").style.opacity=x.dashCD>0?.55:1);let k=a.bomb;y("bomb-label").textContent!==(k.pending?"\u5F15\u7206\u4E2D":k.cooldown>0?k.cooldown.toFixed(1)+"\u79D2":"\u9707\u6F6E\u5F39")&&(y("bomb-label").textContent=k.pending?"\u5F15\u7206\u4E2D":k.cooldown>0?k.cooldown.toFixed(1)+"\u79D2":"\u9707\u6F6E\u5F39"),y("bomb").dataset.ready!==String(k.cooldown===0)&&(y("bomb").dataset.ready=String(k.cooldown===0));let w=k.pending?"\u9707\u6F6E\u5F39\u5F15\u7206\u4E2D":k.cooldown>0?"\u9707\u6F6E\u5F39\u51B7\u5374 "+Math.ceil(k.cooldown)+" \u79D2":"\u65BD\u653E\u9707\u6F6E\u5F39\uFF0C\u5FEB\u6377\u952E Q";St!==w&&(y("bomb").setAttribute("aria-label",w),St=w);let R=a.messages.filter(B=>B.until>a.time).at(-1);y("toast").textContent!==(R?.text||"")&&(y("toast").textContent=R?.text||"");const kingRead=a.bomb.kingReceipt;
const kingReadout=kingRead&&a.time<kingRead.until
  ? kingRead.defeated?"震潮弹击退潮王":kingRead.loss>0?"震潮弹 · 潮王 −"+Math.ceil(kingRead.loss)+" 生命":"震潮弹 · 潮王未入圈"
  : "";
const pierLine=y("pier-credit"),pierText=kingReadout?"":eastRibbon(a);
if(pierLine.textContent!==pierText)pierLine.textContent=pierText;
const kingLine=y("bomb-king");
if(kingLine.textContent!==kingReadout)kingLine.textContent=kingReadout;
let A=a.enemies.items.find(B=>B.active&&B.kind==="boss");y("boss").hidden!==!A&&(y("boss").hidden=!A),A&&(y("boss").firstElementChild.textContent!=="\u6F6E\u738B "+(A.wave||1)&&(y("boss").firstElementChild.textContent="\u6F6E\u738B "+(A.wave||1)),y("bossbar").style.width!==Math.max(0,A.hp/A.maxHp*100)+"%"&&(y("bossbar").style.width=Math.max(0,A.hp/A.maxHp*100)+"%"))},ae=function(x){let v=[a,r,n.revision,n.width,n.height,n.dpr,a.time];!document.hidden&&(r==="playing"||!pt||v.some((k,w)=>k!==pt[w]))&&(n.render(a,x),pt=v)},Tt=function(x){let v=l?Math.min(.1,(x-l)/1e3):0;if(l=x,a.status==="playing"&&r==="playing"&&!document.hidden){o+=v;let k=0;for(;o>=U&&k<5&&a.status==="playing";){let w=b.x+(u.has("d")||u.has("arrowright")?1:0)-(u.has("a")||u.has("arrowleft")?1:0),R=b.y+(u.has("s")||u.has("arrowdown")?1:0)-(u.has("w")||u.has("arrowup")?1:0),A=a.kills,B=a.player.hp,oe=a.lit,re=a.player.dash,ne=a.bomb.detonations,he=a.blastDetonations,le=a.beaconShots;const di=dashInput(S,a.player.dashCD,U);a.step({x:w,y:R,dash:di===2,bomb:p}),a.bomb.detonations>ne?i.play("bomb"):a.blastDetonations>he?i.play("blast"):a.player.hp<B?i.play("hurt"):a.lit>oe?i.play("lamp"):a.player.dash>re?i.play("dash"):a.beaconShots>le?i.play("beacon"):a.kills>A&&i.play("hit"),S=di===1,p=!1,o-=U,k++}k===5&&(o=0)}else o=0;Y(),e.update({playing:r==="playing"&&a.status==="playing"&&!document.hidden,time:a.time,bossKilled:a.bossKilled,bossActive:a.bossActive,world:a}),ae(a.status==="playing"?o/U:1),r!=="menu"&&ie(),requestAnimationFrame(Tt)},wt=function(x){if(x.pointerId!==g)return;let v=$.getBoundingClientRect(),k=(x.clientX-v.left-v.width/2)/40,w=(x.clientY-v.top-v.height/2)/40,R=Math.hypot(k,w);R>1&&(k/=R,w/=R),b={x:k,y:w},$.firstElementChild.style.transform=`translate(${k*28}px,${w*28}px)`},i=new Q,e=new J;for(let x of document.querySelectorAll("[data-music-toggle]"))x.onclick=()=>{s(),e.setEnabled(!e.enabled),t()};for(let x of document.querySelectorAll("[data-music-volume]"))x.oninput=()=>{s(),e.setVolume(Number(x.value)/100),t()};t();let n=new ProgressiveHarbor(y("game")),a=new N,r="menu",l=0,o=0,c=ee({getItem:x=>pageScores.get(x)}),f=!1,h="",d=0,m=y("art-status");n.onUpdate=()=>{
 const ready=n.readyCount,count=`${ready}/${CORE_ART_ORDER.length}`;
 const ground=n.floorTier==="detail"?"清晰整图已就绪":n.floorTier==="preview"?"轻量整图已就绪":"基础战场可玩";
 const detail=n.floorTier!=="detail"&&n.detailPending?" · 高清美术后台加载":"";
 const label=n.artState==="loading"?`可立即开玩 · ${ground}（${count}）`:`${ground}${detail} · ${count} 美术`;
 if(m.textContent!==label)m.textContent=label;
 const pauseLabel=y("pause-art-status");
 if(pauseLabel.textContent!==label)pauseLabel.textContent=label;
 const f=x=>Number.isFinite(x)?x.toFixed(0)+"ms":"—";
 y("art-metrics").textContent=[`基础战场组装：${f(n.baseMs)}`,...Object.entries(n.rows).map(([k,v])=>
  `${HARBOR_ART_NAMES[k]} · ${v.error??({pending:"待开始",loading:"进行中",ready:"已应用"}[v.phase]??v.phase)} · 下载含正文 ${f(v.fetchMs)}${v.bytes!=null?" / "+v.bytes+"B":""} · 解码 ${f(v.decodeMs)} · 组装 ${f(v.assemblyMs)}`+
   (v.timing?` · 浏览器记录传输 ${v.timing.transferBytes}B（0 不等于命中缓存）`:"")),
  `增强合成：${f(n.fullAssemblyMs)}${n.fullError?" · 保留已就绪图层："+n.fullError:""}`].join("\n");
};
n.onUpdate();
window.addEventListener("pagehide",ev=>{if(!ev.persisted)n.dispose()});
requestAnimationFrame(()=>setTimeout(()=>n.start(),0));const movementKeys=new Set(["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"]);let u=new Set,b={x:0,y:0},S=!1,p=!1,g=null,St,pt=null;window.addEventListener("keydown",x=>{if(x.target?.matches?.("[data-music-volume],[data-music-toggle]"))return;let v=x.key.toLowerCase();if([" ","arrowup","arrowdown","arrowleft","arrowright"].includes(v)&&x.preventDefault(),!x.repeat){if(r==="upgrade"&&["1","2","3"].includes(v)){let k=a.choices[Number(v)-1];k&&kt(k.id);return}if(v==="p"||v==="escape"){a.status==="paused"?Mt():X();return}r==="playing"&&(u.add(v),v===" "&&(S=!0),v==="q"&&(p=!0))}}),window.addEventListener("keyup",x=>u.delete(x.key.toLowerCase())),window.addEventListener("pagehide",()=>{e.stop(),M()}),window.addEventListener("blur",()=>{e.stop(),M(),X()}),document.addEventListener("visibilitychange",()=>{M(),document.hidden&&(e.stop(),X())});let $=y("joystick");$.addEventListener("pointerdown",x=>{r==="playing"&&(g=x.pointerId,$.setPointerCapture(x.pointerId),wt(x))}),$.addEventListener("pointermove",wt);for(let x of["pointerup","pointercancel","lostpointercapture"])$.addEventListener(x,v=>{v.pointerId===g&&(g=null,b={x:0,y:0},$.firstElementChild.style.transform="")});y("bomb").addEventListener("click",()=>{r==="playing"&&a.status==="playing"&&(s(),p=!0)}),y("dash").addEventListener("pointerdown",x=>{x.preventDefault(),r==="playing"&&(S=!0)}),y("mute").onclick=()=>{i.unlock(),i.muted=!i.muted,y("mute").textContent=i.muted?"\u9759":"\u58F0",y("mute").setAttribute("aria-label",i.muted?"\u5F00\u542F\u97F3\u6548":"\u5173\u95ED\u97F3\u6548")},y("pause").onclick=X,y("resume").onclick=Mt;for(let x of["start","restart","restart-pause"])y(x).onclick=dt;y("home").onclick=()=>{M(),a.pause(),T("menu"),G()},new ResizeObserver(()=>n.resize()).observe(y("stage")),T("menu"),G(),requestAnimationFrame(Tt)}catch(i){y("error").hidden=!1,y("error").textContent=`\u8BD5\u73A9\u6682\u65F6\u65E0\u6CD5\u542F\u52A8\uFF0C\u8BF7\u5237\u65B0\u6216\u6362\u7528\u652F\u6301 Canvas2D \u7684\u6D4F\u89C8\u5668\u3002
`+String(i.message||i)}
