import {cues,stride} from "./cue-map.mjs?v=sculpt2";
// Both bundles share one stereo buffer. No fetch, decode or slice on a hit.
const pool=Symbol.for("crossroads.aurora.takes.v1");
const sheet=globalThis[pool]??={wave:null,pending:null,lastTry:-Infinity};
const audioPath=new URL("./assets/aurora-contact.m4a",import.meta.url).href;
const url=audioPath.startsWith("data:")?audioPath:audioPath+"?v=sculpt2";
export function primeTakes(context){
  if(sheet.wave||!context?.decodeAudioData||typeof window==="undefined")return Promise.resolve(sheet.wave);
  if(sheet.pending)return sheet.pending;
  if(performance.now()-sheet.lastTry<4000)return Promise.resolve(null);
  sheet.lastTry=performance.now();
  sheet.pending=fetch(url).then(r=>{
    if(!r.ok)throw Error("Missing sound sheet");
    return r.arrayBuffer();
  }).then(bytes=>context.decodeAudioData(bytes)).then(b=>{
    if(b.duration<stride*(Object.keys(cues).length-1)+.58)throw Error("Incomplete sound sheet");
    sheet.wave=b;return b;
  }).catch(()=>null).finally(()=>{sheet.pending=null});
  return sheet.pending;
}
export function cueFor(type){
  const cue=cues[type];
  return sheet.wave&&cue?{wave:sheet.wave,offset:stride*cue[0],duration:cue[1]}:null;
}
export function playMedal(context,id,env){
  const take=cueFor("select");
  if(!take||context.state==="closed")return;
  const node=context.createBufferSource(),t=context.currentTime;
  node.buffer=take.wave;node.playbackRate.value=[1,1.12,.89,1,.75,1.12,1.33,1.19][id]||1;
  env.gain.setValueAtTime(.19,t);node.connect(env);env.connect(context.destination);
  node.onended=()=>{node.disconnect();env.disconnect()};
  node.start(t,take.offset,take.duration);
}
// Small practice taps sit behind the melody. They use the same decoded
// take as a drop shot but never feed its hit transient into the music bus.
export function playRallyTap(context,count){
  const take=cueFor("netTap");
  if(!take||!Number.isInteger(count)||count<1||context.state!=="running")return false;
  const second=(count&1)===0;
  const env=context.createGain(),node=context.createBufferSource();
  const rate=second?1.104:.949;
  const t=context.currentTime,end=t+take.duration/rate;
  node.buffer=take.wave;node.playbackRate.value=rate;
  env.gain.setValueAtTime((second?.108:.087)*(count<=2?1:.56),t);
  env.gain.setTargetAtTime(.0001,end-.079,.014);
  node.connect(env);env.connect(context.destination);
  node.onended=()=>{node.disconnect();env.disconnect()};
  node.start(t,take.offset,take.duration);
  return true;
}
