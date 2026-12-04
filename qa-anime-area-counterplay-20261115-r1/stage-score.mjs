// A single streamed stereo master keeps the three-minute arrangement intact.
// Keep the musical phrase continuous through casts. Death and the final cadence have their own envelopes.
const master=new URL("./assets/legionnaire-2022-field.m4a",import.meta.url).href;
export function stageScore(){
  let context=null,player=null,node=null,tone=null,bass=null,level=null,disposed=false,wanted=false,failed=false,pending=0;
  let pressure=0,fallen=false;
  let seekTimer=null,endTimer=null,ending=false;
  function clearEnding(){
    clearTimeout(seekTimer);clearTimeout(endTimer);seekTimer=endTimer=null;ending=false;
    if(player){player.onended=null;player.loop=true;}
  }
  function setMix(){
    if(!level)return;
    const now=context.currentTime,t=fallen?.24:.64;
    level.gain.setTargetAtTime(fallen?.34:.72,now,fallen?.60:.85);
    tone.frequency.setTargetAtTime(fallen?2900:13300+1900*pressure,now,t);
    bass.gain.setTargetAtTime(fallen?-3:-.8+.4*pressure,now,t);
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
    if(ending&&!enabled)clearEnding();
    if(!!enabled===wanted&&!failed)return;
    wanted=!!enabled;
    if(wanted){failed=false;play();}else{pending++;player.pause();}
  },mix(value,dead){
    if(ending||Math.abs(value-pressure)<.015&&fallen===dead)return;
    pressure=Math.max(0,Math.min(1,value));fallen=dead;setMix();
  },finish(won,done){
    if(disposed||!wanted||failed||!player||player.paused||!Number.isFinite(player.duration))return false;
    clearEnding();ending=true;player.loop=false;
    const now=context.currentTime;
    const stop=()=>{
      if(!ending)return;
      clearEnding();wanted=false;player.pause();done();
    };
    player.onended=stop;
    // Let victory land on the licensed recording's actual closing cadence.
    // Defeat lets the phrase already heard by the player settle into silence.
    level.gain.cancelScheduledValues(now);
    if(won){
      level.gain.setTargetAtTime(.001,now,.022);
      seekTimer=setTimeout(()=>{
        if(!ending)return;
        player.currentTime=Math.max(0,player.duration-8.94);
        const at=context.currentTime;
        bass.gain.setTargetAtTime(-1,at,.13);
        tone.frequency.setTargetAtTime(15100,at,.14);
        level.gain.setTargetAtTime(.76,at,.19);
      },115);
    }else{
      tone.frequency.setTargetAtTime(1620,now,.72);
      level.gain.setTargetAtTime(.001,now,.76);
    }
    endTimer=setTimeout(stop,won?9700:3160);
    return true;
  },reset(){
    clearEnding();pending++;wanted=false;pressure=0;fallen=false;failed=false;
    if(player){player.pause();player.currentTime=0;setMix();}
  },dispose(){
    clearEnding();disposed=true;pending++;wanted=false;
    if(player){player.pause();player.removeAttribute("src");player.load();}
    for(const n of [node,tone,bass,level])n?.disconnect();player=node=tone=bass=level=null;
  },stats(){return {parts:player&&!player.paused?1:0,decoded:player?.readyState>=2?1:0,failed,phase:player?.currentTime??0};}};
}
