// Two original recorded stems share the same 24 bars. AudioContext time keeps
// the percussion and the returning melody in phase after a pause or a mute.
const tracks=[new URL("./assets/crossroads-march-cd1.m4a",import.meta.url).href,
  new URL("./assets/crossroads-clash-cd1.m4a",import.meta.url).href];
const loop=24*2*60/84;
export function stageScore(){
  const buffers=[null,null],sources=[null,null],levels=[null,null];
  let context,output,loader=null,aborted=false,active=false,epoch=null,mix=0,fallen=false,failed=false;
  function setLevels(snap=false){
    for(let i=0;i<2;i++)if(levels[i]){
      const volume=i===0?(fallen?.27:1-.11*mix):(fallen?0:mix*.97),now=context.currentTime;
      const param=levels[i].gain;
      if(snap)param.setValueAtTime(.001,now);
      param.setTargetAtTime(volume,now,fallen?.21:i===1?.55:.38);
    }
  }
  function begin(i){
    if(!active||!buffers[i]||sources[i]||aborted)return;
    const when=context.currentTime+.03;if(epoch===null)epoch=when;
    const gain=context.createGain(),src=context.createBufferSource();
    src.buffer=buffers[i];src.loop=true;src.loopStart=0;src.loopEnd=Math.min(loop,src.buffer.duration);
    src.connect(gain);gain.connect(output);sources[i]=src;levels[i]=gain;
    const offset=Math.max(0,when-epoch)%src.loopEnd;
    gain.gain.setValueAtTime(.001,context.currentTime);
    src.start(when,offset);setLevels();
  }
  function stop(){
    sources.forEach((source,i)=>{if(!source)return;
      source.stop();source.disconnect();levels[i].disconnect();sources[i]=levels[i]=null;
    });
  }
  async function load(){
    const controller=new AbortController();loader=controller;
    try{
      for(let i=0;i<2;i++){
        if(aborted||!active)return;
        if(!buffers[i]){
          const response=await fetch(tracks[i],{signal:controller.signal});
          if(!response.ok)throw Error("score "+response.status);
          const bytes=await response.arrayBuffer();if(aborted)return;
          const buffer=await context.decodeAudioData(bytes);
          if(aborted)return;buffers[i]=buffer;
        }
        begin(i);
      }
    }catch(error){if(!aborted&&error.name!=="AbortError")failed=true;}
    finally{loader=null;}
  }
  return {enable(ctx,bus,wanted){
    context=ctx;output=bus;active=!!wanted;
    if(!active){stop();return;}
    for(let i=0;i<2;i++)begin(i);
    if(!loader&&!aborted&&buffers.some(b=>!b)){failed=false;void load();}
  },mix(value,isDead){
    if(Math.abs(value-mix)<.018&&fallen===isDead)return;
    mix=value;fallen=isDead;setLevels();
  },reset(){epoch=null;mix=0;fallen=false;stop();},dispose(){
    aborted=true;active=false;loader?.abort();stop();buffers.fill(null);
  },stats(){return {parts:sources.filter(Boolean).length,decoded:buffers.filter(Boolean).length,failed,phase:epoch==null?0:(context.currentTime-epoch)%loop};}};
}
