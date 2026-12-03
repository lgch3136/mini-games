// A single streamed stereo master keeps the three-minute arrangement intact.
// The match mixer shapes its presence under attacks, character death and return.
const master=new URL("./assets/legionnaire-2022-field.m4a",import.meta.url).href;
export function stageScore(){
  let context=null,player=null,node=null,tone=null,bass=null,level=null,disposed=false,wanted=false,failed=false,pending=0;
  let pressure=0,fallen=false;
  function setMix(){
    if(!level)return;
    const now=context.currentTime,t=fallen?.24:.64;
    level.gain.setTargetAtTime(fallen?.28:.66+.13*pressure,now,t);
    tone.frequency.setTargetAtTime(fallen?1450:5100+9800*pressure,now,t);
    bass.gain.setTargetAtTime(fallen?-4:-2.5+2.2*pressure,now,t);
  }
  function mount(ctx,bus){
    context=ctx;player=new Audio();player.preload="metadata";player.loop=true;
    player.playsInline=true;player.src=master;
    node=ctx.createMediaElementSource(player);tone=ctx.createBiquadFilter();tone.type="lowpass";tone.Q.value=.59;
    bass=ctx.createBiquadFilter();bass.type="lowshelf";bass.frequency.value=188;
    level=ctx.createGain();level.gain.value=0;node.connect(bass);bass.connect(tone);tone.connect(level);level.connect(bus);
    setMix();
  }
  function play(){
    const attempt=++pending;
    player.play()?.then(()=>{if(attempt===pending)failed=false;}).catch(error=>{
      if(attempt===pending&&wanted&&error.name!=="AbortError")failed=true;
    });
  }
  return {enable(ctx,bus,enabled){
    if(disposed)return;
    if(!player&&enabled)mount(ctx,bus);
    if(!player)return;
    if(!!enabled===wanted&&!failed)return;
    wanted=!!enabled;
    if(wanted){failed=false;play();}else{pending++;player.pause();}
  },mix(value,dead){
    if(Math.abs(value-pressure)<.015&&fallen===dead)return;
    pressure=Math.max(0,Math.min(1,value));fallen=dead;setMix();
  },reset(){
    pending++;wanted=false;pressure=0;fallen=false;failed=false;
    if(player){player.pause();player.currentTime=0;setMix();}
  },dispose(){
    disposed=true;pending++;wanted=false;
    if(player){player.pause();player.removeAttribute("src");player.load();}
    for(const n of [node,tone,bass,level])n?.disconnect();player=node=tone=bass=level=null;
  },stats(){return {parts:player&&!player.paused?1:0,decoded:player?.readyState>=2?1:0,failed,phase:player?.currentTime??0};}};
}
