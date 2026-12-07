// A shared melody and two independently orchestrated parts phase-lock to the media clock.
const theme=new URL("./assets/astral-crossing.m4a",import.meta.url).href;
const parts=new URL("./assets/astral-orchestras.m4a",import.meta.url).href;
const loopSeconds=8*4*60/112;
export function stageScore(){
  let ctx,player,source,bed,colour,drumLevel,buffer,loading,voice,controller;
  let wanted=false,disposed=false,failed=false,ending=false,pressure=0,fallen=false;
  let endTimer,seekTimer,token=0,stemStart=0,stemOffset=0,stemFailed=false;
  let split,quietLevel,quietPan,fightPan;
  const gains=()=>fallen?0:Math.max(0,Math.min(1,pressure/.9));
  function stopStem(){
    if(!voice)return;
    voice.stop();voice.disconnect();voice=null;
  }
  function syncStem(){
    if(!wanted||disposed||ending||player.paused||player.seeking||player.readyState<2){stopStem();return;}
    if(!buffer)return;
    // Follow the AAC element, including an actual stall, device change or seek.
    const now=ctx.currentTime,phase=player.currentTime%loopSeconds;
    if(voice){
      const half=loopSeconds/2;
      const delta=((stemOffset+now-stemStart-phase+half)%loopSeconds+loopSeconds)%loopSeconds-half;
      if(Math.abs(delta)<.095)return;
      stopStem();
    }
    stemStart=now;stemOffset=phase;
    voice=ctx.createBufferSource();voice.buffer=buffer;voice.loop=true;voice.loopStart=0;
    voice.loopEnd=Math.min(buffer.duration,loopSeconds);
    voice.connect(split);voice.start(now,phase%voice.loopEnd);
  }
  async function loadStem(){
    if(buffer||loading||stemFailed||disposed)return;
    controller=new AbortController();
    loading=true;
    try{
      const response=await fetch(parts,{signal:controller.signal});
      if(!response.ok)throw Error("orchestration asset");
      const decoded=await ctx.decodeAudioData(await response.arrayBuffer());
      if(!disposed){buffer=decoded;syncStem();}
    }catch(err){if(err.name!=="AbortError")stemFailed=true;}
    finally{loading=false;controller=null;}
  }
  function mixNow(){
    if(!bed||ending)return;
    const now=ctx.currentTime,g=gains();
    // Casting and repeated contacts move only the extra instruments. The lead
    // holds its level through a fight and retains its own spectral space.
    bed.gain.setTargetAtTime(fallen?.48:.78,now,fallen?.95:.58);
    colour.frequency.setTargetAtTime(fallen?2200:14500,now,.62);
    quietLevel.gain.setTargetAtTime((fallen?.22:.63)*Math.cos(g*Math.PI/2),now,.29);
    drumLevel.gain.setTargetAtTime(.71*Math.sin(g*Math.PI/2),now,.29);
    syncStem();
  }
  function mount(context,bus){
    ctx=context;player=new Audio();player.preload="metadata";player.loop=true;player.playsInline=true;
    player.src=theme;source=ctx.createMediaElementSource(player);colour=ctx.createBiquadFilter();
    colour.type="lowpass";colour.Q.value=.65;bed=ctx.createGain();bed.gain.value=0;
    drumLevel=ctx.createGain();drumLevel.gain.value=0;
    split=ctx.createChannelSplitter(2);quietLevel=ctx.createGain();quietLevel.gain.value=.63;
    quietPan=ctx.createStereoPanner();quietPan.pan.value=-.16;fightPan=ctx.createStereoPanner();fightPan.pan.value=.12;
    split.connect(quietLevel,0);split.connect(drumLevel,1);
    quietLevel.connect(quietPan);drumLevel.connect(fightPan);
    quietPan.connect(bus);fightPan.connect(bus);source.connect(colour);colour.connect(bed);bed.connect(bus);
    player.addEventListener("playing",syncStem);player.addEventListener("seeked",syncStem);
    for(const event of ["waiting","seeking","pause"])player.addEventListener(event,stopStem);
    mixNow();
  }
  function clearEnding(){
    clearTimeout(seekTimer);clearTimeout(endTimer);ending=false;
    if(player){player.onended=null;player.loop=true;}
  }
  function play(){
    const id=++token;
    player.play()?.then(()=>{if(id===token){failed=false;syncStem();}}).catch(e=>{
      if(id===token&&wanted&&e.name!=="AbortError")failed=true;
    });loadStem();
  }
  return {enable(context,bus,enabled){
    if(disposed)return;
    if(!player&&enabled)mount(context,bus);
    if(!player)return;
    if(ending&&!enabled)clearEnding();
    if(!!enabled===wanted&&!failed)return;
    wanted=!!enabled;
    if(wanted){failed=false;play();}else{token++;player.pause();stopStem();}
  },mix(value,dead){
    if(ending)return;
    const next=Math.max(0,Math.min(1,value));
    if(Math.abs(next-pressure)<.012&&dead===fallen){if(voice)syncStem();return;}
    pressure=next;fallen=dead;mixNow();
  },finish(won,done){
    if(disposed||!wanted||failed||!player||player.paused||!Number.isFinite(player.duration))return false;
    clearEnding();ending=true;player.loop=false;stopStem();
    const stop=()=>{if(ending){clearEnding();wanted=false;player.pause();done();}};
    player.onended=stop;const now=ctx.currentTime;
    bed.gain.cancelScheduledValues(now);
    if(won){
      bed.gain.setTargetAtTime(.001,now,.027);
      seekTimer=setTimeout(()=>{
        if(!ending)return;
        player.currentTime=Math.max(0,player.duration-4);
        colour.frequency.setTargetAtTime(14500,ctx.currentTime,.12);
        bed.gain.setTargetAtTime(.85,ctx.currentTime,.18);
      },130);
    }else{
      colour.frequency.setTargetAtTime(1600,now,.56);bed.gain.setTargetAtTime(.001,now,.70);
    }
    endTimer=setTimeout(stop,won?4600:2850);return true;
  },reset(){
    clearEnding();token++;wanted=false;pressure=0;fallen=false;failed=false;stopStem();
    if(player){player.pause();player.currentTime=0;mixNow();}
  },dispose(){
    clearEnding();disposed=true;token++;wanted=false;stopStem();controller?.abort();
    if(player){player.pause();player.removeAttribute("src");player.load();}
    for(const n of [source,colour,bed,drumLevel,quietLevel,split,quietPan,fightPan])n?.disconnect();
    buffer=player=source=colour=bed=drumLevel=null;
  },stats(){return {parts:(player&&!player.paused?1:0)+(voice?1:0),decoded:player?.readyState>=2?1:0,
    failed,phase:player?.currentTime??0,percussion:!!voice,percussionReady:!!buffer,percussionFailed:stemFailed,pressure,explorationGain:quietLevel?.gain.value??0,percussionGain:drumLevel?.gain.value??0,beatSeconds:60/112,melodyGain:bed?.gain.value??0};}};
}
