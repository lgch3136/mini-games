import {heroActions} from "./hero-codex.mjs?v=resonance4";
import {arcEmission} from "./arc-emission.mjs?v=weightshift3";
import {celestialCourt} from "./celestial-court.mjs?v=weightshift3";
import {spellRibbons} from "./spell-ribbons.mjs?v=inklight5";
import {battleLight} from "./surface-impact.mjs?v=weightshift3";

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
  outline.frustumCulled=false;outline.bind(skin.skeleton,skin.bindMatrix);skin.parent.add(outline);
}

// One canvas switches between the exhibition and the match. The exhibition sleeps after a gesture.
export function heroStudio(T,renderer,makeHero,restoreSize){
  const slot=document.getElementById("draft-stage"),canvas=renderer.domElement;
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.05,24);
  const lamps=battleLight(T,()=>0),pixelSize=new T.Vector2();
  const aura=arcEmission(T,scene,()=>0),court=celestialCourt(T,scene,lamps),ribbons=spellRibbons(T,scene,()=>0,()=>hand());
  const original=canvas.parentNode,next=canvas.nextSibling,reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  let model=null,hero=-1,angle=0,frame=0,active=false,start=0,last=0,until=0,skill=-1,drag=null;
  let onRelease=null;
  let poseNodes=[],hasRest=false;
  function storePose(key){
    for(const entry of poseNodes){
      const v=entry[key],n=entry.n;v.p.copy(n.position);v.q.copy(n.quaternion);v.s.copy(n.scale);
    }
  }
  function blendPose(key,amount){
    amount=Math.max(0,Math.min(1,amount));amount=amount*amount*(3-2*amount);
    for(const entry of poseNodes){
      const v=entry[key],n=entry.n;n.position.lerp(v.p,amount);n.quaternion.slerp(v.q,amount);n.scale.lerp(v.s,amount);
    }
  }
  let savedExposure=1,savedShadow=true,sent=false,eventId=0,soleOffset=null;
  const palm=new T.Vector3(),events=[],centre={x:0,z:0};
  const target=new T.Vector3();
  const actor={id:1,kind:"hero"},view={time:0,units:[actor],events},hand=()=>model?.muzzle||model?.castPalm||model?.effectPalm||model?.arms?.[1];
  function dropModel(){
    if(!model)return;
    model.disposeSkin?.();
    const materials=new Set(),geometry=new Set();
    model.g.traverse(n=>{if(n.isMesh){geometry.add(n.geometry);for(const m of [].concat(n.material||[]))materials.add(m);}});
    for(const g of geometry)g.dispose();for(const m of materials)m.dispose();
    model.g.removeFromParent();model=null;
  }
  function draw(t){
    frame=0;if(!active||document.hidden||!model)return;
    const w=Math.max(1,slot.clientWidth),h=Math.max(1,slot.clientHeight);
    if(t-last>=(skill>=0||drag?15:39)||!last){
      const ratio=Math.min(1.8,window.devicePixelRatio||1,Math.sqrt(2120000/(w*h)));
      if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))renderer.setDrawingBufferSize(w,h,ratio);
      pixelSize.set(2.15/w,2.15/h);
      const seconds=t/1000,dt=(t-start)/1000,timing=heroActions[hero]?.skills[skill];
      const wind=timing?.windup??.38,recover=timing?.recover??.35;
      const move=timing&&dt<wind+recover?{kind:"skill",skillIndex:skill,elapsed:dt,windup:wind,recover,duration:wind+recover,face:0,targetX:0,targetZ:4,resolved:dt>=wind}:null;
      model.g.rotation.y=angle;
      model.animate(seconds,false,0,0,move,0,0,{x:0,z:0,dead:false,face:0},seconds);
      const aspect=w/h,portrait=matchMedia("(max-width: 600px) and (orientation: portrait)").matches;
      const level=hero===1?1.00:1.24,half=portrait?Math.max(1.51,1.04/aspect):Math.max(1.54,.93/aspect);
      const shift=0;
      camera.top=half;camera.bottom=-half;camera.left=-half*aspect*(1.+shift);camera.right=half*aspect*(1.-shift);
      camera.position.set(0,level+1.03,6.25);target.set(0,level,0);camera.lookAt(target);camera.updateProjectionMatrix();
      if(!move){
        model.exhibit?.(seconds);storePose("rest");hasRest=true;
      }else if(hasRest){
        const intro=1-dt/Math.min(.117,.44*wind);
        const outro=(dt-wind-recover*.56)/Math.max(.002,recover*.44);
        if(intro>0)blendPose("from",intro);
        else if(outro>0)blendPose("rest",outro);
      }
      // A tap can trigger a short blink on recovery. A sleeping preview always rests with open eyes.
      if(model.setBlink){
        const beat=move?(dt-wind-.09)/.19:-1;
        model.setBlink(beat>0&&beat<1?Math.sin(beat*Math.PI)**2:0);
      }
      model.g.rotation.y=angle;model.g.updateMatrixWorld(true);
      if(model.plantsFeet)soleOffset=0;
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
      model.g.position.y=soleOffset;model.g.updateMatrixWorld(true);court.set(hero,aspect,model.soles);
      events.length=0;
      if(move){
        const hand=(model.muzzle||model.castPalm||model.effectPalm||model.arms?.[1]||model.g);hand.getWorldPosition(palm);
        if(!model.muzzle&&!model.castPalm&&!model.effectPalm&&model.arms?.[1])palm.y-=.21;
        if(dt>=wind&&!sent){
          // The free-standing target stays beside the hero in the rehearsal camera.
          const toX=palm.x+(hero===3&&skill===2?1.57:hero===2?.75:.66),toZ=palm.z+.38;
          const area=hero===2&&(skill===0||skill===2)||hero===0&&skill===2;
          events.push({id:++eventId,type:"burst",source:1,hero,skillIndex:skill,time:seconds-(dt-wind),x:area?toX:palm.x,y:0,z:area?toZ:palm.z,
            fromX:palm.x,fromZ:palm.z,face:Math.atan2(toX-palm.x,toZ-palm.z),targetX:toX,targetZ:toZ,
            radius:hero===0&&skill===0?.68:.94,shape:hero===3&&skill===2?"line":"round"});sent=true;onRelease?.();onRelease=null;
        }
      }
      actor.hero=hero;actor.action=move;view.time=seconds;lamps.update(view,centre,hand);ribbons.draw(view);aura.draw(view,hand);
      renderer.render(scene,camera);last=t;
      if(!slot.classList.contains("studio-ready")){
        slot.classList.add("studio-ready");slot.setAttribute("aria-busy","false");slot.tabIndex=0;
        slot.setAttribute("aria-label","英雄模型，拖动或按左右方向键旋转");
      }
    }
    if(t<until)frame=requestAnimationFrame(draw);
  }
  function wake(duration=0){if(!active||document.hidden)return;until=Math.max(until,performance.now()+duration);last=0;if(!frame)frame=requestAnimationFrame(draw);}
  function select(id){
    if(!active){active=true;savedExposure=renderer.toneMappingExposure;savedShadow=renderer.shadowMap.enabled;renderer.shadowMap.enabled=true;renderer.toneMappingExposure=1.01;slot.prepend(canvas);}
    if(id!==hero||!model){
      dropModel();hero=id;model=makeHero(id);model.teamRing.visible=false;
      poseNodes=[];hasRest=false;
      model.g.traverse(n=>{
        if(n===model.g||!n.isBone&&!n.isGroup)return;
        const pose=()=>({p:n.position.clone(),q:n.quaternion.clone(),s:n.scale.clone()});
        poseNodes.push({n,from:pose(),rest:pose()});
      });
      model.g.traverse(n=>{if(n.isMesh&&!n.material?.transparent){
        n.castShadow=true;n.receiveShadow=true;n.material.userData?.figureKey?.value.copy(court.keyDirection);
        if(n.material.userData?.riverFigure)n.material.userData.spellField=lamps;
      }});
      const skin=model.g.getObjectByName("骨架角色");if(skin)portraitContour(T,skin,pixelSize);
      soleOffset=null;model.g.position.y=0;scene.add(model.g);angle=[-.46,.32,.32,-.32,.32][id];skill=-1;sent=false;onRelease=null;lamps.reset();ribbons.reset();aura.reset();
    }
    wake(reduced?0:600);
  }
  function pose(index,release){if(!active)return;storePose("from");ribbons.reset();aura.reset();lamps.reset();sent=false;onRelease=release;skill=index;start=performance.now();const timing=heroActions[hero].skills[index];wake((timing.windup+timing.recover+.52)*1000);}
  function hide(){
    if(!active)return;active=false;cancelAnimationFrame(frame);frame=0;until=0;skill=-1;onRelease=null;
    slot.classList.remove("studio-ready");slot.setAttribute("aria-busy","true");original.insertBefore(canvas,next);dropModel();poseNodes=[];hasRest=false;ribbons.reset();aura.reset();lamps.reset();court.sleep();court.key.shadow.map?.dispose();court.key.shadow.map=null;renderer.shadowMap.enabled=savedShadow;renderer.toneMappingExposure=savedExposure;restoreSize();
  }
  slot.addEventListener("pointerdown",e=>{if(!active||e.button!==0)return;drag={id:e.pointerId,x:e.clientX};slot.setPointerCapture(e.pointerId);});
  slot.addEventListener("pointermove",e=>{if(drag?.id!==e.pointerId)return;angle+=(e.clientX-drag.x)*.012;drag.x=e.clientX;wake();});
  const end=e=>{if(drag?.id===e.pointerId)drag=null;};slot.addEventListener("pointerup",end);slot.addEventListener("lostpointercapture",end);
  slot.addEventListener("keydown",e=>{if(!active||!["ArrowLeft","ArrowRight"].includes(e.key))return;e.preventDefault();angle+=(e.key==="ArrowLeft"?-1:1)*.17;wake();});
  new ResizeObserver(()=>wake()).observe(slot);
  document.addEventListener("visibilitychange",()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else wake();});
  return {select,pose,hide};
}
