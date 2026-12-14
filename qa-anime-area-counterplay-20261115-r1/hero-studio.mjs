import {courtRate,courtStep,practiceSeries,courtFeed,approachLane,courtComposition} from "./court-rehearsal.mjs?v=rallypose1";
import {releasePaul} from "./paul-figure.mjs?v=ink67b320cbdbc4";
import {studioDensity} from "./river-phone.mjs?v=courtface1";
import {installTurntable,portraitCamera} from "./turntable.mjs?v=courtmanga1";
import {openStage,frameActor,entryYaw,daisSize} from "./court-frame.mjs?v=courtmanga1";
import {courtBeacons} from "./court-beacon.mjs?v=courtface1";
import {pistol,barrage} from "./rubber-strike.mjs?v=sculpt2";
import {spellTraces} from "./spell-traces.mjs?v=ink67b320cbdbc4";
import {gadgetEffects} from "./robot-gadgets.mjs?v=canyon-armory2";
import {rehearsalTarget} from "./rehearsal-target.mjs?v=prismcourt1";
import {presentHero} from "./pose-playback.mjs?v=sculpt2";
import {foyerIdle} from "./foyer-idle.mjs?v=courtface1";
import {guestBarrier,guestFlights} from "./guest-props.mjs?v=courtface1";
import {heroActions} from "./hero-codex.mjs?v=courtface1";
import {arcEmission} from "./arc-emission.mjs?v=ink67b320cbdbc4";
import {celestialCourt} from "./celestial-court.mjs?v=ink67b320cbdbc4";
import {spellRibbons} from "./spell-ribbons.mjs?v=nocturne1";
import {battleLight} from "./surface-impact.mjs?v=ink67b320cbdbc4";

// Only the single exhibition figure gets an external ink contour. Its hull
// borrows the posed geometry and skeleton, and never enters the shadow map.
function portraitContour(T,skin,pixels){
  const material=new T.MeshBasicMaterial({color:0x332b3b,side:T.BackSide,depthWrite:false,toneMapped:false});
  material.onBeforeCompile=shader=>{
    shader.uniforms.pixelSize={value:pixels};
    shader.vertexShader="uniform vec2 pixelSize;\n"+shader.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
      vec2 n=(normalMatrix*objectNormal).xy;
      float l=length(n);
      gl_Position.xy+=n/max(.34,l)*pixelSize*gl_Position.w;
      gl_Position.z+=.00003*gl_Position.w;`);
  };
  const outline=new T.SkinnedMesh(skin.geometry,material);outline.name="角色外轮廓";outline.renderOrder=-4;
  if(skin.morphTargetInfluences)outline.morphTargetInfluences=skin.morphTargetInfluences;
  outline.frustumCulled=false;outline.bind(skin.skeleton,skin.bindMatrix);skin.parent.add(outline);
}

// Offset the posed vertices in world space: the clone can keep its place while
// the shinobi springs forward. Its rig and vertex buffers are shared with the hero.
function projectilePose(hero,slot){
  return (hero===3||hero===6)&&slot===0||(hero===5||hero===7)&&(slot===0||slot===2);
}
function rehearsalClone(T,skin){
  if(!skin?.isSkinnedMesh)return null;
  const offset={value:new T.Vector3()},material=new T.MeshBasicMaterial({color:0x90bfda,map:skin.material.map||null,
    transparent:true,opacity:.38,depthWrite:false,toneMapped:false});
  material.onBeforeCompile=shader=>{
    shader.uniforms.cloneOffset=offset;
    shader.vertexShader="uniform vec3 cloneOffset;\n"+shader.vertexShader.replace("#include <project_vertex>",
      "#include <project_vertex>\nmvPosition.xyz+=mat3(viewMatrix)*cloneOffset;gl_Position=projectionMatrix*mvPosition;");
  };
  const mesh=new T.SkinnedMesh(skin.geometry,material);mesh.bind(skin.skeleton,skin.bindMatrix);
  if(skin.morphTargetInfluences)mesh.morphTargetInfluences=skin.morphTargetInfluences;
  mesh.position.copy(skin.position);mesh.quaternion.copy(skin.quaternion);mesh.scale.copy(skin.scale);
  mesh.frustumCulled=false;mesh.renderOrder=1;skin.parent.add(mesh);mesh.visible=false;
  return {mesh,set(k,x){mesh.visible=k>.012;material.opacity=k*.56;offset.value.set(x,0,-.055);}};
}

// One canvas switches between the exhibition and the match. The exhibition lowers its cadence between gestures.
export function heroStudio(T,renderer,makeHero,restoreSize){
  const slot=document.getElementById("draft-stage"),canvas=renderer.domElement;
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.05,24);
  const ctx=renderer.getContext();
  const studioLimit=Math.min(renderer.capabilities.maxTextureSize,ctx.getParameter(ctx.MAX_RENDERBUFFER_SIZE));
  const studioRatio=studioDensity(studioLimit);
  const lamps=battleLight(T,()=>0),pixelSize=new T.Vector2();
  const aura=arcEmission(T,scene,()=>0),court=celestialCourt(T,scene,lamps),ribbons=spellRibbons(T,scene,()=>0,()=>hand());
  const traces=spellTraces(T,scene,()=>0),dummy=rehearsalTarget(T,scene);
  const aim=new T.Vector3(),guardPoint=new T.Vector3();
  const result=document.createElement("span");result.className="rehearsal-result";result.hidden=true;slot.append(result);
  const readout={charge:"蓄力",release:"出手",contact:"命中",block:"格挡",travel:"位移"};
  const returnDemo=courtBeacons(T,scene,()=>.016),returnPoint=new T.Vector3();
  Object.assign(readout,{catch:"接回球",second:"第二拍",third:"决胜拍",pounce:"扑救接球",flat:"平抽追击"});
  let lastStroke=0,series=null,courtSlot=0,fromYaw=0;
  const stageLens={},attitude={};
  const startBall=new T.Vector3(),feedFrom=new T.Vector3(),feedTo=new T.Vector3();
  const takeoff=new T.Vector3();
  function startPractice(index){
    // Always prepare a quiet hand pose for the exit, even if a toss or
    // another preview is interrupted before its final frame.
    courtSlot=index;takeoff.copy(model.g.position);fromYaw=model.g.rotation.y;
    const held=model.practiceShuttle;
    if(held?.visible&&hasRest)held.getWorldPosition(startBall);
    else startBall.set(.73,1.22,.02);
    actingClock=heardTaps=0;
    model.rallyIdle(0);storePose("rest");hasRest=true;
    series=practiceSeries(T,model,index,heroActions[hero].skills[index],start);
  }
  let double=null,framing=0,impact=-20,releasedAt=-20,contacts=0,charged=false,phase="";
  function stagePhase(next){if(phase!==next){phase=next;result.hidden=!next;result.textContent=readout[next]||"";if(next)slot.dataset.rehearsalPhase=next;else delete slot.dataset.rehearsalPhase;}}
  let finishPose=null,finishSound=null,lessonStep=0;
  function clearRehearsal(){series=null;lastStroke=0;returnDemo.reset();finishPose=finishSound=null;onContact=null;charged=false;contacts=0;impact=releasedAt=-20;double?.set(0,0);traces.reset();gadgets.clear();dummy.reset();stagePhase("");}
  const gadgets=gadgetEffects(T,scene,()=>0,()=>hand()),props=guestFlights(T,scene,true),ward=guestBarrier(T);scene.add(ward);
  let flight=null,wardStart=-20;const flightPoint=new T.Vector3(),projectiles=[];
  const stageFlightPoint=id=>flight?.id===id?flightPoint:null;
  const bio=document.querySelector(".foyer-bio"),roster=document.querySelector(".foyer-cast");
  const practice={x:0,drop:0,half:0},standing={x:0,half:0};let stageRoom=null;
  const zoomButton=document.getElementById("draft-zoom");
  const original=canvas.parentNode,next=canvas.nextSibling;
  const motionPreference=matchMedia("(prefers-reduced-motion: reduce)");
  const plan=document.getElementById("draft-plan");
  const motionButton=document.getElementById("draft-motion");
  let reduced=motionPreference.matches, idle=null, resting=false, pivot=.65;
  let playing=motionButton.getAttribute("aria-pressed")!=="false";
  let model=null,hero=-1,angle=0,frame=0,active=false,start=0,last=0,until=0,skill=-1,drag=null;
  let onRelease=null,onContact=null;
  let heardTaps=0,nextDraw=0,oldPeriod=0,lastClock=0,sceneClock=0,actingClock=0,lightingClock=0,zoom=1,near=true;
  let sittingClock=0,unavailable=false;
  const eyeAt=new T.Vector3(),zoomTarget=new T.Vector3();
  let poseNodes=[],studyNodes=[],hasRest=false;
  let studyKey="from",studyBlend=0;
  const blendStudy=()=>blendPose(studyKey,studyBlend,studyNodes);
  function storePose(key){
    model?.storeExpression?.(key);
    for(const entry of poseNodes){
      const v=entry[key],n=entry.n;v.p.copy(n.position);v.q.copy(n.quaternion);v.s.copy(n.scale);
    }
  }
  function blendPose(key,amount,nodes=poseNodes){
    amount=Math.max(0,Math.min(1,amount));amount=amount*amount*(3-2*amount);
    if(nodes===poseNodes)model?.blendExpression?.(key,amount);
    for(const entry of nodes){
      const v=entry[key],n=entry.n;n.position.lerp(v.p,amount);n.quaternion.slerp(v.q,amount);n.scale.lerp(v.s,amount);
    }
    if(nodes===poseNodes)model?.solveBends?.();
  }
  let savedClear=1,savedExposure=1,savedShadow=true,sent=false,eventId=0,soleOffset=null;
  const palm=new T.Vector3(),events=[],centre={x:0,z:0};
  const target=new T.Vector3();
  const actor={id:1,kind:"hero",x:0,z:0,face:0},view={time:0,rehearsal:true,units:[actor],projectiles,events},hand=()=>model?.spellMount||model?.muzzle||model?.castPalm||model?.effectPalm||model?.arms?.[1];
  // Warm the shared spell programs between displayed frames. This uses the same
  // renderer as the match and creates neither another scene renderer nor textures.
  const effectsToWarm=scene.children.filter(n=>n.geometry?.isInstancedBufferGeometry&&n.material?.isRawShaderMaterial);
  let preparing=false;
  const afterPaint=window.requestIdleCallback?.bind(window)??(callback=>setTimeout(callback,0));
  function warmEffects(){
    if(preparing||!effectsToWarm.length||!active||document.hidden||plan?.open)return;
    if(!renderer.extensions.has("KHR_parallel_shader_compile"))return;
    preparing=true;
    afterPaint(()=>{
      if(!active||document.hidden||plan?.open){preparing=false;return;}
      const nextEffect=effectsToWarm.shift();
      renderer.compileAsync(nextEffect,camera,scene).catch(()=>{}).finally(()=>{preparing=false;});
    });
  }
  function dropModel(){
    if(!model)return;
    model.disposeSkin?.();
    const materials=new Set(),geometry=new Set();
    model.g.traverse(n=>{if(n.isMesh){geometry.add(n.geometry);for(const m of [].concat(n.material||[]))materials.add(m);}});
    for(const g of geometry)if(!g.userData.sharedStudy)g.dispose();for(const m of materials)m.dispose();
    model.g.removeFromParent();model=null;double=null;
  }
  const portraitTarget=new T.Vector3(),portraitGate={};
  const picture=installTurntable(slot,{
    getAngle:()=>angle,setAngle:a=>{drag=null;angle=a;lastClock=0;},
    layout(){updateLayout();wake(350);},
    wake(){if(!frame)lastClock=0;wake(750);}
  });
  function draw(t){
    frame=0;if(unavailable||!active||document.hidden||plan?.open||!model||slot.dataset.hero!==String(hero))return;
    const w=Math.max(1,slot.clientWidth),h=Math.max(1,slot.clientHeight);
    const studying=picture?.active;
    const performingNow=skill>=0||drag||t<until||playing||picture?.moving;
    const period=performingNow&&!reduced?0:1000/30;
    if(!period||!last||oldPeriod!==period||t+.8>=nextDraw){
      const elapsed=lastClock?(t-lastClock)/1000:0;
      if(period){
        if(!nextDraw||oldPeriod!==period||t-nextDraw>period*3)nextDraw=t;
        nextDraw+=period*Math.max(1,Math.floor((t+.8-nextDraw)/period)+1);
      }
      oldPeriod=period;
      const tick=Math.max(0,Math.min(.05,elapsed));lastClock=t;
      if(playing||skill>=0){
        sceneClock+=tick;
        // Keep a slow light on the costume even with reduced motion. Pausing
        // holds the lighting clock as well as the skeleton at the current pose.
        lightingClock+=tick*(reduced?.18:1);
      }
      if(playing&&skill<0){if(studying)sittingClock+=tick;else actingClock+=tick;}
      if(studying)angle=picture.advance(angle,tick,reduced);
      const entrance=reduced||!playing||studying?0:Math.exp(-2.1*sceneClock);
      // Begin looking at the viewer. Ease into a small turn after the
      // first rendered frame, so no cut or artificial load timer is needed.
      const arrival=entrance*sceneClock*5.71;
      zoom=reduced?Number(near):T.MathUtils.lerp(zoom,Number(near),1-Math.exp(-8*tick));
      const ratio=studioRatio(w,h,window.devicePixelRatio||1,elapsed,reduced);
      const shadowSize=Math.min(studioLimit,(Math.min(w,h)*(window.devicePixelRatio||1)>720?2048:1024));
      if(court.key.shadow.mapSize.x!==shadowSize){
        const sh=court.key.shadow;sh.map?.dispose();sh.map=null;sh.mapSize.set(shadowSize,shadowSize);
        sh.radius=shadowSize/520;
      }
      if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))renderer.setDrawingBufferSize(w,h,ratio);
      pixelSize.set(2.15/w,2.15/h);
      const seconds=sceneClock,total=Math.max(0,seconds-start)*courtRate,timing=heroActions[hero]?.skills[skill];
      const playCourt=hero===7&&skill>=0, rallies=playCourt&&skill!==1;
      const stroke=total>=series?.[2]?.at?2:total>=series?.[1]?.at?1:0;
      const beat=series?.[stroke],lastHit=stroke===(series?.length??1)-1;
      if(stroke!==lastStroke){
        lastStroke=stroke;sent=false;flight=null;charged=false;contacts=0;releasedAt=-20;
      }
      const dt=total-(beat?.at??0),wind=beat?.wind??timing?.windup??.38;
      const recover=beat?.recover??timing?.recover??.35;
      framing+=((timing?1:0)-framing)*(reduced?1:1-Math.exp(-8.0*tick));
      const aspect=w/h,portrait=pivot===.5;
      const room=hero===7&&stageRoom?stageRoom.room:aspect;
      const reach=T.MathUtils.clamp(room*1.03,.72,1.32);
      if(hero===7)courtComposition(stageLens,courtSlot,reach,room);
      const defensive=skill===1&&(hero===2||hero===6);
      const travelOnly=(hero===1&&(skill===1||skill===2))||(skill===1&&(hero===3||hero===5||hero===7));
      const dash=skill===1&&[0,3,4,5].includes(hero)||hero===1&&skill===2||hero===0&&skill===0;
      const advance=timing?T.MathUtils.smoothstep(dt,wind,wind+.21)*(1-T.MathUtils.smoothstep(dt,wind+.63,wind+1.27)):0;
      const side=hero===7?0:-.48*framing,drift=dash?advance*reach*(hero===0&&skill===0?.95:.84):0;
      const contactScale=hero===0&&skill===0?.67:hero===4&&skill===1?.71:projectilePose(hero,skill)?1.11:.86;
      aim.set(reach*contactScale+(playCourt?.48:0),hero===5?.83:hero===1?.97:1.22,.02);
      // Pan the lens to make room for the target instead of sliding his
      // shoes across the dais. The only root travel is actual footwork.
      const steps=playCourt?courtStep(skill,stroke,dt,wind,reach):null;
      const carry=playCourt?1-T.MathUtils.smoothstep(total,0,Math.min(wind,.265)):0;
      model.g.position.x=steps?steps.x+carry*takeoff.x:side+drift;
      model.g.position.z=steps?steps.z+carry*takeoff.z:0;
      if(playCourt&&skill===0&&!stroke)aim.y=.24;
      const initial=playCourt?fromYaw:angle;
      const angleDelta=Math.atan2(Math.sin(.96-initial),Math.cos(.96-initial));
      const faceWeight=playCourt?T.MathUtils.smoothstep(total,0,Math.min(.346,series[0].wind)):framing;
      const facing=initial+angleDelta*faceWeight;
      const move=timing&&dt<wind+recover?{kind:"skill",skillIndex:skill,elapsed:dt,windup:wind,recover,duration:wind+recover,face:.96,targetX:aim.x,targetZ:aim.z,resolved:dt>=wind}:null;
      if(move&&playCourt)move.stroke=stroke+1;
      if(move&&hero===4&&skill!==1){
        const punch=skill===0?pistol:barrage;
        move.face=Math.atan2(aim.x-model.g.position.x,aim.z);
        // Feed the IK solver the same per-fist stop used by a field collision.
        move.punchStops=punch.hits.map(jab=>{
          const heading=move.face+Math.atan2(jab.side,punch.length),dx=Math.sin(heading),dz=Math.cos(heading);
          const x=aim.x-model.g.position.x-.08,z=aim.z-.03;
          return {at:punch.travel,along:x*dx+z*dz,side:x*dz-z*dx,height:aim.y};
        });
      }
      model.g.rotation.y=facing;model.g.updateMatrixWorld(true);
      const actorPose={x:0,z:0,dead:false,face:0,courtStep:steps};
      const airborne=hero===1&&skill===1?T.MathUtils.smoothstep(dt,wind*.42,wind+.2)*(1-T.MathUtils.smoothstep(dt,wind+.50,wind+.91)):0;
      if(move||playCourt){
        if(model.study)model.study.userData.exhibitSolve=null;
        resting=false;
        model.animate(seconds,false,0,0,move,0,0,actorPose,seconds);
      }
      const level=[1.12,.90,1.12,1.12,1.12,.74,1.05,.975][hero];
      // Keep shoes and the rim in shot on narrow phones, including the two shorter heroes.
      // The first frame on every device shares the baked platform.
      const daisScale=daisSize(hero,portrait)*(portrait||studying||reduced||!playing?1:.92+.08*T.MathUtils.smoothstep(seconds,0,.62));
      
      if(playCourt){
        // Each stroke starts and ends in the same ready stance. Only the
        // first one comes from an exhibition. Blend the throw back in once.
        if(carry>0)blendPose("from",1-total/Math.min(wind,.227));
        if(steps.settle>0){
          blendPose("rest",steps.settle);
          model.pocketShuttle((steps.settle-.56)/.44);
        }
      }else if(!move){
        if(!resting){
          // Reset the simulation sockets after the rehearsal before resuming the held display pose.
          model.animate(0,false,0,0,null,0,0,actorPose,0);
          model.exhibit?.(0);
          if(!idle)idle=foyerIdle(model,hero);
          resting=true;
        }
        idle(studying?sittingClock:actingClock,reduced?.62:1,studying,studying?picture.concentration:0);
        if(model.courtMotion&&!studying){
          const taps=model.courtMotion.taps;
          if(playing&&taps===heardTaps+1)slot.dispatchEvent(new CustomEvent("court-tap",{detail:taps}));
          heardTaps=taps;
        }
        if(!hasRest){storePose("rest");hasRest=true;}
      }else if(hasRest){
        const intro=1-dt/Math.max(.14,Math.min(.255,.82*wind));
        const outro=(dt-wind-recover*.22)/Math.max(.002,recover*.78);
        if(intro>0||outro>0){
          studyKey=intro>0?"from":"rest";studyBlend=intro>0?intro:outro;
          blendPose(studyKey,studyBlend);
          if(model.study)model.study.userData.exhibitSolve=blendStudy;
        }
      }
      // A tap can trigger a short blink on recovery. A sleeping preview always rests with open eyes.
      if(model.setBlink){
        const beat=move?(dt-wind-(hero===7?.30:.09))/.19:-1;
        if(move)model.setBlink(Math.max(model.courtMotion?.blink||0,beat>0&&beat<1?Math.sin(beat*Math.PI)**2:0));
        else if(playing&&model.courtMotion)model.setBlink(model.courtMotion.blink);
        else if(playing){const b=(seconds+1.31+hero*.37)%4.12;model.setBlink(b<.19?Math.sin(b*Math.PI/.19)**2:0);}
        else model.setBlink(0);
      }
      model.studyCloth?.(seconds);
      presentHero(T,model,seconds,move);
      model.g.rotation.y=facing+(timing||studying?0:arrival*(hero===7?.073:.13)+.027*Math.sin(seconds*.78)*(playing?1:0));model.g.updateMatrixWorld(true);
      if(model.study?.userData.stageContact||(model.plantsFeet&&!model.study))soleOffset=0;
      if(soleOffset===null){
        const skin=model.g.getObjectByName("骨架角色");
        let low=Infinity;
        if(skin){const position=skin.geometry.attributes.position;let base=Infinity;
          for(let i=0;i<position.count;i++)base=Math.min(base,position.getY(i));
          for(let i=0;i<position.count;i++)if(position.getY(i)<base+.085){
            skin.getVertexPosition(i,palm);skin.localToWorld(palm);low=Math.min(low,palm.y);
          }
        }
        soleOffset=Number.isFinite(low)?Math.max(-.25,Math.min(.20,.014-low)):0;
      }
      if(hero===1&&skill===1&&model.rotor){
        model.rotor.visible=airborne>.02;
        const fan=model.rotor.getObjectByName("旋翼");
        if(fan)fan.rotation.y=seconds*27;
      }
      model.g.position.y=soleOffset+.21*airborne;model.g.updateMatrixWorld(true);court.set(hero,aspect,model.soles,lightingClock,entrance,ratio,daisScale*(1+framing*(hero===5?.84:.48)),timing?(reduced?.34:1)*Math.min(1,dt/Math.max(.01,wind))*Math.exp(-4*Math.max(0,dt-wind)):0);
      model.head.getWorldPosition(eyeAt);model.head.localToWorld(zoomTarget.set(0,hero===1?.00:.13,0));
      eyeAt.lerp(zoomTarget,.70);eyeAt.y-=hero===1?.10:.19;
      if(model.study)model.study.userData.headPivot.getWorldPosition(eyeAt);
      const blend=(studying?picture.close:zoom*zoom*(3-2*zoom))*(1-framing);
      target.set(0,level,0).lerp(eyeAt,blend);target.y+=arrival*.022;target.x+=framing*(hero===7?stageLens.x:.18);
      target.y+=framing*(hero===7?stageLens.y-level:-.10);
      // Portrait follows the chest and head through the idle, then hands the
      // frame back to the full-body combat camera for the entire demonstration.
      target.y-=[.173,.035,.202,.071,.123,.004,.00,0][hero]*blend;
      const phase=hero===7?(model.courtMotion?.focus||0):0;
      frameActor(practice,hero,true,aspect,pivot,stageRoom,model.g.rotation.y,phase);
      frameActor(standing,hero,false,aspect,pivot,stageRoom,model.g.rotation.y);
      target.x-=practice.x*blend+standing.x*Math.max(0,1-framing-blend);
      target.y+=practice.dy*blend;
      const axis=hero===7?practice.axis:practice.axis+(pivot-practice.axis)*framing;
      const close=practice.half;
      // Use the unshifted lens to present the training target.
      const half=hero===7?T.MathUtils.lerp(standing.half,stageLens.half,framing):standing.half;
      let lens=T.MathUtils.lerp(half*(1.-.038*arrival),close,blend)+(hero===7?0:.16)*framing+.18*airborne;
      if(studying){
        const gate=portraitCamera(portraitGate,hero,aspect,angle);
        (model.study?.userData.headPivot||model.head).getWorldPosition(portraitTarget);
        portraitTarget.x+=gate.x;portraitTarget.y+=gate.y;
        target.set(-standing.x,level,0).lerp(portraitTarget,blend);
        lens=T.MathUtils.lerp(standing.half,gate.half,blend);
      }
      camera.top=lens;camera.bottom=-lens;const offset=(axis-.5)*2*lens*aspect;
      camera.left=-lens*aspect-offset;camera.right=lens*aspect-offset;
      camera.position.set(target.x,target.y+T.MathUtils.lerp(1.03,.34,blend),6.25);
      camera.lookAt(target);camera.updateProjectionMatrix();
      events.length=0;
      if(timing){
        const node=hand();
        (node||model.g).getWorldPosition(palm);
        if(rallies&&dt>=wind&&!sent)approachLane(palm,beat,stroke,.96);
        if(hero===5&&skill===0)palm.y=Math.max(.12,palm.y);
        const face=Math.atan2(aim.x-palm.x,aim.z-palm.z),source={source:1,sourceKind:"hero",hero,skillIndex:skill,face,
          fromX:palm.x,fromY:palm.y,fromZ:palm.z,target:2,targetX:aim.x,targetY:aim.y,targetZ:aim.z,time:seconds};
        const linked=lessonStep>0;
        if(linked){
          if(hero===6&&skill===2)source.solar=100;
          if(hero===7&&skill===2)source.winner=stroke===2;
          if(hero===5&&skill===0)source.powerKick=true;
          if(hero===2&&skill===2)source.convergence=true;
          if(hero===4&&skill===1)source.grapple=true;
          if(hero===3&&skill===1)source.refund=true;
        }
        if(rallies){source.stroke=stroke+1;source.drop=skill===0&&!stroke;source.winner=stroke===2;}
        const emit=(type,extra={})=>events.push({...source,id:++eventId,type,x:palm.x,z:palm.z,...extra});
        if(!charged){emit("windup",{windup:wind/.83});charged=true;stagePhase("charge");}
        if(dt>=wind&&!sent){
          releasedAt=rallies?start+beat.hit/courtRate:seconds;sent=true;stagePhase(stroke?(skill===0?"flat":stroke===1?"second":"third"):"release");emit("skill");
          const beam=(hero===3||hero===6)&&skill===2,area=(hero===0&&skill===2)||(hero===2&&skill!==1);
          const type=skill===1?["dash","takeCopter","shield","dash","dash","skate","shield","dash"][hero]
            :hero===1&&skill===2?"anywhereDoor":beam||area||hero===0&&skill===0||hero===1&&skill===0?"burst":null;
          if(hero===7&&skill===1){
            emit("dash",{fromX:side,fromY:0,fromZ:0,targetX:side+.84*reach,targetY:0,targetZ:0});
          }else if(type)emit(type,{gadget:hero===1&&skill===0?"air":undefined,x:area?aim.x:palm.x,z:area?aim.z:palm.z,radius:hero===0&&skill===0?.65:.90,shape:beam||hero===1&&skill===0?"line":"round"});
          if(linked&&hero===1&&skill===0){
            // The entry gate emits a second parallel wave. Never invent an
            // additional contact: only the target lane receives the hit event.
            emit("burst",{echoDoor:true,shape:"line",fromX:palm.x-.31,fromY:palm.y-.29,fromZ:palm.z-.56,
              targetX:aim.x-.31,targetY:aim.y-.29,targetZ:aim.z-.56});
          }
          if(defensive)wardStart=seconds;
          const skin=hero===7&&skill!==1?(skill===0?"shuttle":"smash"):hero===5&&skill!==1?(skill===0?"football":"dart"):hero===6&&skill===0?"halo":hero===3&&skill===0?"ki":null;
          if(skin){
            const id=++eventId;
            flight={id,kind:skin,from:palm.clone(),to:aim.clone(),start:releasedAt,shot:{id,kind:"ki",skin,dx:Math.sin(face),dz:Math.cos(face),visual:{hero,skillIndex:skill,powerKick:!!source.powerKick,winner:!!source.winner}}};
          }
          onRelease?.();if(lastHit)onRelease=null;
        }
        const age=seconds-releasedAt;
        const projected=projectilePose(hero,skill);
        const instantLine=(hero===3||hero===6)&&skill===2;
        const first=instantLine?0:projected?.43:defensive?.35:.18;
        const combo=hero===4&&(skill===0?pistol:skill===2?barrage:null);
        const count=combo?combo.hits.length:1;
        if(sent&&contacts<count&&age>=(combo?(combo.travel+combo.hits[contacts].delay)/.83:first)){
          if(!defensive&&!travelOnly){
            emit("hit",{x:aim.x,z:aim.z,damage:1,contactHeight:aim.y,punchIndex:count>1?contacts:undefined,contactX:aim.x,contactZ:aim.z});
            impact=seconds;stagePhase(lastHit?"contact":"catch");onContact?.();
          }else stagePhase(playCourt?"pounce":defensive?"block":"travel");
          contacts++;
        }
        guardPoint.set(model.g.position.x+.2,hero===2?1.19:.99,.24);
        dummy.update(aim.x,aim.y,aim.z,travelOnly?0:framing,seconds,impact,defensive,sent?age/.35:-1,guardPoint);
      }else dummy.update(aim.x,aim.y,aim.z,framing,seconds,impact,false,-1,guardPoint);
      if(hero===0&&skill===1&&sent&&!double)double=rehearsalClone(T,model.study);
      if(double)double.set(hero===0&&skill===1&&sent?T.MathUtils.smoothstep(dt,wind,wind+.12)*(1-T.MathUtils.smoothstep(dt,wind+.5,wind+.91)):0,-drift);
      if(model.displayBall&&hero===5&&skill>=0&&sent)model.displayBall.visible=false;
      actor.x=model.g.position.x;actor.z=model.g.position.z;actor.hero=hero;actor.action=move;view.time=seconds;projectiles.length=0;
      props.begin();
      if(flight){
        const age=seconds-flight.start,progress=Math.min(1,age/.43);flightPoint.lerpVectors(flight.from,flight.to,progress);
        const rise=flight.kind==="smash"?.094:flight.kind==="shuttle"?(stroke?.076:.58):0;
        flightPoint.y+=rise*Math.sin(Math.PI*progress);
        const pitch=rise?Math.atan2(flight.from.y-flight.to.y-rise*Math.PI*Math.cos(Math.PI*progress),
          Math.hypot(flight.to.x-flight.from.x,flight.to.z-flight.from.z)):0;
        if(flight.kind==="football")flightPoint.y+=.17*Math.sin(Math.PI*progress);
        if(flight.kind!=="ki"&&(!rallies||progress<1))props.place(flight.kind,flightPoint,Math.atan2(flight.to.x-flight.from.x,flight.to.z-flight.from.z),age,pitch);
        if(progress<1)projectiles.push(flight.shot);
        if(progress>=1)flight=null;
      }
      if(playCourt){
        if(skill===1){
          const x=side+.84*reach;
          returnDemo.plate(x,.10,.38,seconds,1-dt*.84,0,1-T.MathUtils.smoothstep(dt,.48,.75));
          if(dt<wind+.20){
            returnPoint.set(x,.24+Math.max(0,.35-dt),.07);
            props.place("shuttle",returnPoint,0,dt,1.43);
          }
        }else{
          // At impact the outgoing cork becomes the incoming one. Keep
          // the preceding drop's low rebound until the very next contact.
          const i=sent?stroke+1:stroke,next=series[i];
          const begin=i?series[i-1].hit+.43*courtRate:0;
          if(next&&total>=begin&&total<next.hit){
            const target=courtStep(skill,i,0,next.wind);
            const u=(total-begin)/(next.hit-begin);
            if(i){
              feedFrom.set(aim.x,skill===0?.24:1.22,aim.z);
              returnDemo.plate(target.x,target.z,.46,seconds,1-u*.91,skill===2?1:0,1);
            }else feedFrom.copy(startBall);
            approachLane(feedTo,next,i,.96);
            // Keep the apex in frame if the flight begins in mid-toss.
            const peak=skill===2?Math.min(.645,.46*(2.89-feedFrom.y)):(i?.57:.179);
            // Let the opening lift travel outside the cheek in the
            // prepared stance, clear of both the eyes and the string rim.
            courtFeed(returnPoint,attitude,feedFrom,feedTo,total,begin,next.hit,Math.max(0,peak),!i&&skill===0?.242:0);
            props.place(skill===2?"smash":"shuttle",returnPoint,attitude.yaw,total-begin,attitude.pitch);
          }
          if(skill===0&&!stroke&&total<beat.hit+.43*courtRate)
            returnDemo.plate(aim.x,aim.z,.44,seconds,Math.min(1,dt/(wind+.36)),2,.98);
        }
      }
      returnDemo.end();
      props.end();lamps.update(view,centre,hand,stageFlightPoint);ribbons.draw(view);gadgets.draw(view);traces.draw(view,hand,null,stageFlightPoint);aura.draw(view,hand,stageFlightPoint);ward.visible=seconds-wardStart<.85&&hero===6;ward.position.x=model.g.position.x;ward.material.uniforms.clock.value=seconds;
      ward.material.uniforms.strength.value=Math.min(1,Math.max(0,(.85-(seconds-wardStart))/.24));
      renderer.render(scene,camera);last=t;
      warmEffects();
      if(zoomButton&&zoomButton.hidden){
        zoomButton.textContent=near?"看全身":"看近景";zoomButton.setAttribute("aria-pressed",String(near));
        zoomButton.hidden=false;
      }
      if(skill>=0&&lastHit&&(playCourt?steps.settle>=1:dt>=wind+recover+(finishPose?.56:1.04))){
        const next=finishPose,fade=finishSound;finishPose=finishSound=series=null;skill=-1;onRelease=null;
        if(model.displayBall)model.displayBall.visible=true;stagePhase("");fade?.();next?.();
      }
      if(!slot.classList.contains("studio-ready")){
        slot.dataset.renderedHero=String(hero);slot.dataset.modelTriangles=String(model.g.getObjectByName("骨架角色")?.geometry.index?.count/3||0);slot.classList.add("studio-ready");slot.setAttribute("aria-busy","false");slot.tabIndex=0;
        slot.setAttribute("aria-label","英雄模型，拖动或按左右方向键旋转");
      }
    }
    if(playing||t<until||skill>=0||framing>.004||drag||picture?.moving)frame=requestAnimationFrame(draw);
  }
  // Present on a refresh boundary. Only visible movement requests another frame.
  function wake(duration=0){if(unavailable||!active||document.hidden||plan?.open)return;until=Math.max(until,performance.now()+duration);if(!frame){nextDraw=0;last=0;frame=requestAnimationFrame(draw);}}
  function select(id){
    if(!active){active=true;savedClear=renderer.getClearAlpha();renderer.setClearAlpha(0);savedExposure=renderer.toneMappingExposure;savedShadow=renderer.shadowMap.enabled;renderer.shadowMap.enabled=true;renderer.toneMappingExposure=1.01;slot.prepend(canvas);}
    if(id!==hero||!model){
      picture?.reset();
      dropModel();hero=id;model=makeHero(id);model.teamRing.visible=false;
      poseNodes=[];hasRest=false;idle=null;resting=false;heardTaps=0;sceneClock=0;lightingClock=0;actingClock=0;sittingClock=0;
      model.g.traverse(n=>{
        if(n===model.g||!n.isBone&&!n.isGroup)return;
        const pose=()=>({p:n.position.clone(),q:n.quaternion.clone(),s:n.scale.clone()});
        poseNodes.push({n,from:pose(),rest:pose()});
      });
      studyNodes=model.study?poseNodes.filter(e=>model.study.skeleton.bones.includes(e.n)):[];
      model.g.traverse(n=>{if(n.isMesh&&!n.material?.transparent){
        n.castShadow=true;n.receiveShadow=true;court.dress(n.material);if(n.material.userData?.figureKey){n.material.userData.figureKey.value=court.keyDirection;n.material.userData.studioRim=court.rimInk;}
        if(n.material.userData?.riverFigure||n.material.userData?.studyFigure)n.material.userData.spellField=lamps;
      }});
      const skin=model.g.getObjectByName("骨架角色");if(skin&&!model.study&&hero!==7)portraitContour(T,skin,pixelSize);
      clearRehearsal();framing=0;soleOffset=null;model.g.position.y=0;scene.add(model.g);nextDraw=0;lastClock=0;oldPeriod=0;zoom=Number(near);angle=entryYaw[id];skill=-1;sent=false;onRelease=null;lamps.reset();flight=null;wardStart=-20;ward.visible=false;props.reset();ribbons.reset();aura.reset();
    }
    wake(reduced?0:600);
  }
  function pose(index,release,contact,after,step=0,finish=null){
    if(!active||!model)return;
    picture?.reset();clearRehearsal();finishPose=after;finishSound=finish;lessonStep=step;
    slot.dataset.rehearsalSkill=String(index);
    if(resting&&hero!==7)storePose("rest");
    storePose("from");flight=null;wardStart=-20;ward.visible=false;
    props.reset();ribbons.reset();aura.reset();lamps.reset();sent=false;
    onRelease=release;onContact=contact;skill=index;start=sceneClock;
    if(hero===7)startPractice(index);
    const timing=heroActions[hero].skills[index];
    wake((timing.windup+timing.recover+1.08)*1000/courtRate);
  }
  function hide(){
    picture?.reset();
    releasePaul(T);
    if(!active)return;clearRehearsal();framing=0;active=false;nextDraw=0;lastClock=0;if(zoomButton)zoomButton.hidden=true;cancelAnimationFrame(frame);frame=0;until=0;skill=-1;onRelease=null;
    slot.classList.remove("studio-ready");slot.setAttribute("aria-busy","true");original.insertBefore(canvas,next);dropModel();poseNodes=[];studyNodes=[];hasRest=false;idle=null;resting=false;flight=null;wardStart=-20;ward.visible=false;props.reset();ribbons.reset();aura.reset();lamps.reset();renderer.setClearAlpha(savedClear);court.key.shadow.map?.dispose();court.key.shadow.map=null;renderer.shadowMap.enabled=savedShadow;renderer.toneMappingExposure=savedExposure;restoreSize();
  }
  zoomButton?.addEventListener("click",()=>{if(!active)return;near=!near;zoomButton.textContent=near?"看全身":"看近景";zoomButton.setAttribute("aria-pressed",String(near));wake(reduced?0:850);});
  slot.addEventListener("pointerdown",e=>{if(!active||e.button!==0)return;drag={id:e.pointerId,x:e.clientX};slot.setPointerCapture(e.pointerId);});
  slot.addEventListener("pointermove",e=>{if(drag?.id!==e.pointerId)return;picture?.manual();angle+=(e.clientX-drag.x)*.012;drag.x=e.clientX;wake();});
  const end=e=>{if(drag?.id===e.pointerId)drag=null;};slot.addEventListener("pointerup",end);slot.addEventListener("lostpointercapture",end);
  slot.addEventListener("keydown",e=>{if(!active||!["ArrowLeft","ArrowRight"].includes(e.key))return;e.preventDefault();picture?.manual();angle+=(e.key==="ArrowLeft"?-1:1)*.17;wake();});
  function updateLayout(){
    const value=parseFloat(getComputedStyle(slot).getPropertyValue("--pivot"));
    pivot=Number.isFinite(value)?value/100:.65;
    stageRoom=pivot===.5?null:openStage(slot.getBoundingClientRect(),roster?.getBoundingClientRect(),bio?.getBoundingClientRect());
    wake();
  }
  const framingObserver=new ResizeObserver(updateLayout);
  for(const el of [slot,roster,bio])if(el)framingObserver.observe(el);
  updateLayout();
  document.addEventListener("draft-plan-change",()=>{
    if(plan?.open){nextDraw=0;cancelAnimationFrame(frame);frame=0;lastClock=0;}
    else wake();
  });
  new MutationObserver(()=>{
    playing=motionButton.getAttribute("aria-pressed")!=="false";
    lastClock=0;if(!playing)until=0;wake();
  }).observe(motionButton,{attributes:true,attributeFilter:["aria-pressed"]});
  // Keep the opening pose visible when a WebView evicts the GPU canvas.
  // The first successfully rendered frame, even when paused, replaces it.
  canvas.addEventListener("webglcontextlost",()=>{
    unavailable=true;
    if(!active)return;
    cancelAnimationFrame(frame);frame=lastClock=nextDraw=0;
    slot.classList.remove("studio-ready");slot.setAttribute("aria-busy","true");
  });
  canvas.addEventListener("webglcontextrestored",()=>{
    unavailable=false;
    if(!active)return;
    renderer.setClearAlpha(0);renderer.shadowMap.enabled=true;
    renderer.toneMappingExposure=1.01;lastClock=0;wake();
  });
  motionPreference.addEventListener("change",()=>{reduced=motionPreference.matches;lastClock=0;wake();});
  document.addEventListener("visibilitychange",()=>{if(document.hidden){nextDraw=0;cancelAnimationFrame(frame);frame=0;lastClock=0;}else wake();});
  return {select,pose,hide};
}
