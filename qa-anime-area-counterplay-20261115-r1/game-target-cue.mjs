import {presentHero} from "./pose-playback.mjs?v=stagecraft1";
import {prepareSummoners,summoners,recovery,incomingControl,useSummoner,advanceSupport,supportDamage,supportContact} from "./summoner-spells.mjs?v=stagecraft1";
import {supportBar} from "./summoner-controls.mjs?v=stagecraft1";
import {hasStudy,availableStudy,loadStudy,fitStudy} from "./turnaround-figures.mjs?v=constellation7";
import {combatStrokes} from "./combat-strokes.mjs?v=stagecraft1";
import {arcEmission} from "./arc-emission.mjs?v=constellation7";
import {heroDefinitions,heroActions,areaSpells,kamehameha} from "./hero-codex.mjs?v=constellation7";
import {effectsDesk,castFoley,contactFoley} from "./battle-foley.mjs?v=overture3";
import {fieldJacket} from "./shinobi-pattern.mjs?v=resonance2";
import {spellRibbons} from "./spell-ribbons.mjs?v=stagecraft1";
import {foreheadWrap,characterHair,signatureCostume,shinobiLeg,pirateShorts,martialGi} from "./hero-couture.mjs?v=overture3";
import {guestBarrier} from "./guest-props.mjs?v=overture3";
import {guestFigure} from "./guest-figures.mjs?v=stagecraft1";
import {football,watchDart,ultraDisc,spacium,guestCast} from "./guest-skills.mjs?v=overture3";
import {skillIcon} from "./skill-icon.mjs?v=overture3";
import {heroStudio} from "./hero-studio.mjs?v=constellation7";
import {stageScore} from "./stage-score.mjs?v=stagecraft1";
import {equipmentDamage} from "./gear-catalog.mjs?v=overture3";
import {keepFloorShadows} from "./keep-light.mjs?v=atelier4";
import {stepKeeper,riverAssignment,claimKeeper,riverCaption,prepareHunt,huntAssignment,stepHunt,claimCamp,huntCaption} from "./river-keeper-target-cue.mjs?v=targetcue1";
import {fieldShadowBudget} from "./painted-sun.mjs?v=celadon7";
import {fieldSun} from "./sun-field.mjs?v=river-sun-fit1";
import {keeperFigure,huntingBeast} from "./keeper-figure.mjs?v=stagecraft1";
import {extent,homes,huntingGrounds,floorHeight,groundContact,keepOutsideBanks} from "./estuary-map.mjs?v=riverlight2";
import {estuaryFloor,estuaryStonework,estuaryGarden,fieldMini,fieldCamera} from "./estuary-scene.mjs?v=stagecraft1";
import {placeKeeps,assignHeroLane,spawnRiverWave,coreOpen,protectDefender,towerTarget,inTowerRange,towerImpactScale,basicShotSpeed,beginTradeStep,laneEnemy,steerLane,crossingCall,canTarget,hasEscort,startRecall,holdRecall} from "./estuary-lanes.mjs?v=stagecraft1";
import {settleFooting,walkField} from "./tower-footing.mjs?v=stagecraft1";
import {robotCat} from "./robot-cat.mjs?v=stagecraft1";
import {cannon,gadgetTarget,castGadget,gadgetEffects} from "./robot-gadgets.mjs?v=canyon-armory2";
import {areaSignal,directionalSignals,towerBoundaries} from "./field-warning.mjs?v=canyon-tower-lock1";
import {playerFeedback,defeatScreen} from "./player-feedback.mjs?v=canyon-armory2";
import {kiBolt,releaseKi,advanceKi} from "./ki-bolt.mjs?v=stagecraft1";
import {pistol,barrage,rubberMove,beginPunch,sweepPunches} from "./rubber-strike.mjs?v=stagecraft1";
import {fighterArm} from "./fighter-arm.mjs?v=inklight5";
import {martialLeg,martialWaist,sorcererTorso,sorcererLeg,wrappedBlindfold,coatMotion} from "./river-sorcerer.mjs?v=inklight5";
import {fieldBounty,fieldIncome,prepareBuild,openFieldEconomy,recordCombat,basicDamage,skillRank,skillPoints,skillCooldown,skillStudyControls,fieldScoreboard,markLaneUnit,markedLaneUnit,fieldOutfitter,laneDamage} from "./river-supplies.mjs?v=stagecraft1";
import {riverThumb} from "./river-thumb.mjs?v=river-marching6";
import {reedBeds,updateVisibility,visibleTo,groundSeen,observedBattle,sightField,openReeds,reedCaption} from "./river-reeds.mjs?v=stagecraft1";
import {readFaceSheet,paintedUniform,sewnHeroDetails,handForm,cutCoat} from "./river-tailoring.mjs?v=overture3";
import {castingView,scoutMap,cameraFootprint,touchBattlefield,thumbButton} from "./river-framing.mjs?v=canyon-clash1";
import {pickShape,aimPoint,skillAiming,aimOverlay} from "./river-aim.mjs?v=canyon-tower-lock1";
import {sculptHead,hairLock,articulate,runnerTraces} from "./river-figure.mjs?v=stagecraft1";
import {mapSight} from "./field-map-clear.mjs?v=canyon-choices1";
import {contactShadows,fieldFootmark} from "./river-contact.mjs?v=stagecraft1";
import {battleCommands,heldAttacks,attackKeys,isAttack,basicTargets} from "./river-input-target-cue.mjs?v=targetcue1";
import {isGuarding,wardForShot,shieldTaken} from "./river-ward.mjs?v=canyon-palm1";
import {fieldFrameBudget,fieldDensity} from "./river-phone.mjs?v=canyon-eaves-batch1";
import {riverLight,firstRiverTier} from "./river-light.mjs?v=stagecraft1";
import {heroTag,costumeColour,setHeroGait} from "./river-heroes.mjs?v=weightshift3";
import {actorStrides,trackFighterFooting,combatAccent,roleRead} from "./river-roles.mjs?v=overture3";
import {architectureArt} from "./field-architecture.mjs?v=atelier4";
import {riverBridge,crossingPicker} from "./estuary-bridge.mjs?v=stagecraft1";
import {riverBanks} from "./estuary-banks.mjs?v=atelier4";
import {battleLight} from "./surface-impact.mjs?v=stagecraft1";
import {fieldProjectiles,contactSparks,kiFlight} from "./field-projectiles.mjs?v=stagecraft1";
import {makeRiverKeep,towerMuzzleHeight} from "./river-keeps.mjs?v=atelier4";
import {makeWaveBatches,unitBars} from "./river-wave-batch.mjs?v=stagecraft1";
import {advanceBattle} from "./river-clock.mjs?v=stagecraft1";
var kt=areaSpells,ve=(t,e)=>kt[`${t}:${e}`]??null;function zt(t,e,n){return e.manualAim||e.target!==null?{x:e.targetX,z:e.targetZ}:n.fallback==="forward"?{x:t.x+Math.sin(e.face)*7,z:t.z+Math.cos(e.face)*7}:{x:t.x,z:t.z}}function Ue(t){let e=t.action,n=e?.kind==="skill"?ve(t.hero,e.skillIndex):null;return!n||t.dead||t.hp<=0||t.stun>0||e.resolved||e.phase!=="windup"||!Number.isFinite(e.elapsed)||e.elapsed>=e.windup?null:{...n,...zt(t,e,n),progress:Math.max(0,Math.min(1,e.elapsed/Math.max(.001,e.windup))),hostile:t.team!==0}}var vt=Object.freeze({"1:0":cannon,"3:0":kiBolt,"3:2":kamehameha,"4:0":pistol,"4:2":barrage,"5:0":football,"5:2":watchDart,"6:0":ultraDisc,"6:2":spacium}),Se=(t,e)=>vt[`${t}:${e}`]??null;function Je(t){let e=t.action,n=e?.kind==="skill"?Se(t.hero,e.skillIndex):null;if(!n||t.dead||t.hp<=0||t.stun>0||e.resolved||e.phase!=="windup"||!Number.isFinite(e.elapsed)||e.elapsed>=e.windup)return null;let a=e.target===null?e.face:Math.atan2(e.targetX-t.x,e.targetZ-t.z);return{...n,x:t.x,z:t.z,face:a,progress:Math.max(0,Math.min(1,e.elapsed/Math.max(.001,e.windup))),hostile:t.team!==0}}var w=Object.freeze({mode:"diagonal-three-lane-5v5",bounds:{minX:-33,maxX:33,minZ:-33,maxZ:33},
  cores:homes,spawns:homes,lane:{height:.51},bridge:{height:.56}});
function me(x,z){return groundContact(x,z);}function We(t,e){return me(t,e)+.025}function Qe(x,z,width,height){return [(x+extent)*width/(extent*2),(z+extent)*height/(extent*2)];}var _e=5,ce=heroDefinitions,Ye=heroActions,we=Object.freeze({radius:7,breachSeconds:3,heroMultiplier:.25});function je(t,e){return e.kind==="core"&&!e.dead&&(e.breachUntil??0)<=t.time}function St(t,e,n){if(!n)return 1;
  if(e.kind==="core"&&je(t,e))return 0;
  if(e.kind==="tower"&&n.kind==="hero"&&!hasEscort(t,e))return .18;
  if((e.kind==="tower"||e.kind==="core")&&n.formation==="siege")return 1.65;
  return 1}function It(t){for(let e of t.units)e.kind!=="core"||e.dead||t.units.some(n=>n.kind==="minion"&&n.team!==e.team&&O(n)&&ee(n,e)<=we.radius)&&(e.breachUntil=t.time+we.breachSeconds)}var K=(t,e,n)=>Math.max(e,Math.min(n,t)),ee=(t,e)=>Math.hypot(t.x-e.x,t.z-e.z),O=t=>!t.dead&&t.hp>0;function xe(t,e=t,n=-1){return{source:t.id,hero:t.kind==="hero"?t.hero:null,sourceKind:t.kind,formation:t.formation??null,sourceColor:t.color,sourceTeam:t.team,skill:n,skillIndex:n,face:t.face,fromX:t.x,fromZ:t.z,target:e.id??null,targetX:e.x,targetZ:e.z}}function U(t,e,n,a={}){t.events.push({id:++t.eventSeq,type:e,x:n.x,z:n.z,team:n.team,color:n.color,ttl:.65,...xe(n),...a})}function Xe(t,e,n,a,o,i=0){let r=ce[i],s=n==="hero"?[r.hp,r.speed,r.range,r.damage,.75,.65]:n==="minion"?[110,2.6,2.1,12,1,.36]:n==="tower"?[850,0,10,46,1.4,1.35]:[1250,0,0,0,0,2],f={id:++t.seq,team:e,kind:n,hero:i,index:i,x:a,z:o,hp:s[0],maxHp:s[0],speed:s[1],range:s[2],damage:s[3],interval:s[4],radius:s[5],face:e===0?Math.PI/2:-Math.PI/2,attackT:0,action:null,retreating:!1,aiSkillDelay:0,dead:!1,cd:0,skillCds:[0,0,0],respawn:0,shield:0,shieldT:0,stun:0,slow:0,color:n==="hero"?r.color:e===0?4904703:16733811,homeX:a,homeZ:o};return t.units.push(f),f}
const summonerOps={
 visible:visibleTo,targetable:canTarget,damage:Ee,interrupt:interruptAction,signal:U,
 blink(match,unit,dx,dz){
   const x=unit.x,z=unit.z;
   unit.x=K(x+dx,w.bounds.minX,w.bounds.maxX);unit.z=K(z+dz,w.bounds.minZ,w.bounds.maxZ);
   keepOutsideBanks(unit);settleFooting(match,unit,x,z);
 }
};
function castSupport(match,actor,med=false,dir=null){return useSummoner(match,actor,med,dir,summonerOps);}
function botSupport(match){
  if(match.time<12||match.time<(match.nextSupportThink||0))return;
  match.nextSupportThink=match.time+.85;
  for(const bot of match.units){
    const s=bot.support;if(!s||bot.id===match.playerId||!O(bot))continue;
    if(bot.hp<bot.maxHp*.56&&s.medNext<=match.time&&bot.retreating)castSupport(match,bot,true);
    if(s.next>match.time)continue;
    if(s.selected==="smite"){
      if(match.units.some(u=>(u.kind==="camp"||u.kind==="keeper")&&O(u)&&u.hp<=160+18*(bot.level-1)&&ee(u,bot)<4.8))castSupport(match,bot);
    }else if(s.selected==="cleanse"){if(bot.stun>0)castSupport(match,bot);}
    else if(s.selected==="heal"){if(bot.hp<bot.maxHp*.48)castSupport(match,bot);}
    else if(s.selected==="sprint"){if(bot.retreating&&bot.hp<bot.maxHp*.42)castSupport(match,bot);}
    else if(match.units.some(u=>u.team!==bot.team&&u.kind==="hero"&&O(u)&&ee(u,bot)<(s.selected==="rage"?5:3)&&visibleTo(match,bot.team,u)&&(s.selected!=="execute"||u.hp<u.maxHp*.20)))castSupport(match,bot);
  }
}
function Ie(t=0,opening=0,hunting=false,spell=null){let e=Number.isInteger(t)?K(t,0,ce.length-1):0,n={units:[],events:[],projectiles:[],seq:0,eventSeq:0,time:0,result:null,openingSkill:opening===-1?-1:opening===1?1:0,kills:0,deaths:0,gold:0,level:1,xp:0,cooldowns:[0,0,0],waveTimer:8,wave:0,playerId:0};for(let a=0;a<2;a++)Xe(n,a,"core",w.cores[a].x,w.cores[a].z);placeKeeps(n,Xe);for(let a=0;a<2;a++)for(let o=0;o<_e;o++){let i=Xe(n,a,"hero",w.spawns[a].x,w.spawns[a].z+(o-(_e-1)/2)*1.8,a===0?(e+o)%ce.length:(o+2)%ce.length);assignHeroLane(i,o);a===0&&o===0&&(n.playerId=i.id)}prepareHunt(n,hunting);openFieldEconomy(n);prepareSummoners(n,spell);updateVisibility(n);return n}function Ze(t,e){return canTarget(t,e)}function Te(t,e,n=1/0){let a=null,o=n;for(let i of t.units){if(i.team===e.team||!O(i)||!Ze(t,i)||!visibleTo(t,e.team,i))continue;let r=ee(e,i);r<o&&(a=i,o=r)}return a}function et(t,e,n,a=!1){let o=null,i=1/0;for(let r of t.units){if(r.team===e.team||!O(r)||!Ze(t,r)||!["tower","core"].includes(r.kind)||!groundSeen(t,e.team,r.x,r.z))continue;let s=ee(e,r);s<=n+(a?r.radius:0)&&s<i&&(o=r,i=s)}return o}function inBasicReach(hero,unit){
 return ee(hero,unit)<=hero.range+unit.radius;
}
function At(t,e,n=false,intent="attack"){
 if(e.id===t.playerId){
   return basicTargets(t,e,intent,n,markedLaneUnit(t,e),u=>
     Ze(t,u)&&!(u.kind==="core"&&je(t,u))&&visibleTo(t,e.team,u),Ye[e.hero].attack.windup);
 }
if(e.id!==t.playerId&&e.kind==="hero"){const hunt=huntAssignment(t,e);if(hunt)return hunt;const river=riverAssignment(t,e);if(river)return river;}
if(e.id!==t.playerId&&(e.kind==="minion"||e.kind==="hero"))return laneEnemy(t,e,e.kind==="hero"?Ye[e.hero].attack.windup:0);return e.kind==="tower"?towerTarget(t,e):Te(t,e,e.kind==="hero"?10:7)||t.units.find(a=>a.team!==e.team&&a.kind==="tower"&&O(a))||t.units.find(a=>a.team!==e.team&&a.kind==="core"&&O(a))}function Pt(t,killer,fallen){
  if(fallen.kind==="keeper")claimKeeper(t,fallen,killer);
  if(fallen.kind==="camp")claimCamp(t,fallen,killer);
  fieldBounty(t,killer,fallen);
}
function interruptAction(match,unit){
  const action=unit.action;
  if(action?.kind==="skill" && !action.resolved && unit.id===match.playerId)
    U(match,"castInterrupted",unit,{slot:action.skillIndex,ttl:1.2});
  unit.action=null;
}
function Ee(t,e,n,a,o={}){if(!O(e)||!Ze(t,e)||e.towerWard>t.time||e.kind==="camp"&&(a?.kind!=="hero"||Math.hypot(a.x-e.homeX,a.z-e.homeZ)>e.leash+.75))return;if(n>0)openReeds(t,e,.80);const hpBefore=e.hp;
  if(n>0&&a?.kind==="hero"&&e.kind==="hero"&&a.team!==e.team)protectDefender(t,a,e);
  const towerScale=n>0&&a?.kind==="tower"?towerImpactScale(a,e,t.time):1;
  let i=St(t,e,a),r=o.summonerTrue?n:n*i*laneDamage(t,a,e)*towerScale*(o.skillPower||1)*equipmentDamage(a,e,o.skillIndex??o.skill??-1)*supportDamage(t,a,e);if(e.shield>0){let f=Math.min(e.shield,r);e.shield-=f,r-=f}let s=a?{...xe(a,e),...o,target:e.id,targetX:e.x,targetZ:e.z,face:Math.atan2(e.x-(o.fromX??a.x),e.z-(o.fromZ??a.z)),targetHero:e.kind==="hero"?e.hero:null,targetKind:e.kind}:{};s.directionX=Math.sin(s.face??e.face),s.directionZ=Math.cos(s.face??e.face),e.hp=Math.max(0,e.hp-r);if(e.hp<hpBefore){supportContact(t,a,e,hpBefore-e.hp);recordCombat(t,e,a);e.lastImpactTime=t.time;e.impactOrigin=a?.id;
 const cart=e.tideRam?e:a?.tideRam?a:null;if(cart&&cart.tideFightAt==null)cart.tideFightAt=t.time;
 e.impactX=(a?.x??e.x)-e.x;e.impactZ=(a?.z??e.z+1)-e.z;}
        if(o.roleAccent&&a){
          const real=Math.round(hpBefore-e.hp);
          a.accentResult={until:t.time+2.3,label:o.roleAccent.name+" · 实扣 "+real+" 生命"};
        }
        U(t,"hit",e,{...s,damage:Math.round(r),...i<1?{siegeBlocked:!0}:{},source:a?.id,ttl:.4}),e.hp<=0&&(e.dead=!0,e.fallenAt=t.time,e.id===t.playerId&&(t.lastHitTargetId=null,t.farmCovered=t.farmAvailable=t.siegeAvailable=false),interruptAction(t,e),e.respawn=e.kind==="hero"?7:0,U(t,"death",e,{...s,ttl:1.2}),Pt(t,a,e),e.id===t.playerId&&(t.groundOrder=null,e.recall=null),e.kind==="core"&&(t.result=e.team===1?"victory":"defeat"))}function Ct(t,e,n,a,o=!1){const shotSpeed=basicShotSpeed(e)||(o?19:0);
  if (!o && n.kind==="minion" && (e.kind==="minion"||e.kind==="tower")) {
    e.waveShotAt=t.time;e.waveShotTarget=n.id;
  }
  const accent=combatAccent(t,e,n,o);if(accent)a+=accent.bonus;e.face=Math.atan2(n.x-e.x,n.z-e.z),e.attackT=.3,U(t,"attack",e,{...xe(e,n),skill:o,ttl:.35}),e.kind==="hero"&&e.hero===1&&U(t,"gadgetPuff",e,{...xe(e,n),ttl:.24}),shotSpeed?(t.projectiles.push({id:++t.eventSeq,x:e.x,z:e.z,target:n.id,source:e.id,team:e.team,color:accent?.color||e.color,damage:a,visual:{...xe(e,n),roleAccent:accent,...(e.kind==="tower"?{muzzleHeight:towerMuzzleHeight(e.tier),hitRadius:n.radius,hitHeight:n.kind==="hero"?1.02:n.formation==="siege"?.82:.65}:{})},speed:shotSpeed,ttl:2.5,delay:0}),U(t,"warning",n,{...xe(e,n),radius:.9,ttl:e.kind==="tower"?.3:.15})):Ee(t,n,a,e,{roleAccent:accent})}function Ve(t,e,n,a){let o=Math.hypot(e,n);if(!o)return;let i=t.speed*(t.spellMove||1)*(t.slow>0?.55:1)*(t.copterActive?1.48:t.skating?1.48:1);t.x=K(t.x+e/Math.max(1,o)*i*a,w.bounds.minX,w.bounds.maxX),t.z=K(t.z+n/Math.max(1,o)*i*a,w.bounds.minZ,w.bounds.maxZ),t.face=Math.atan2(e,n);keepOutsideBanks(t)}function ue(t,e,n,a,o,i,r=0,s={}){U(t,"burst",{...e,x:n,z:a},{...s,targetX:n,targetZ:a,radius:o,ttl:.65});for(let f of t.units)f.team!==e.team&&O(f)&&ee(f,{x:n,z:a})<=o+f.radius&&(Ee(t,f,i,e,s),incomingControl(t,f,r)&&f.action&&!f.action.resolved&&interruptAction(t,f))}function Re(t,e,n,a,o,i,r){let s=Math.sin(e.face),f=Math.cos(e.face);U(t,"burst",e,{...r,shape:"line",length:n,width:a,radius:a,targetX:e.x+s*n,targetZ:e.z+f*n,ttl:.65});for(let h of t.units){let P=h.x-e.x,F=h.z-e.z,X=P*s+F*f,z=Math.abs(P*f-F*s);h.team!==e.team&&O(h)&&X>=0&&X<=n+h.radius&&z<=a+h.radius&&(Ee(t,h,o,e,r),incomingControl(t,h,i)&&h.action&&!h.action.resolved&&interruptAction(t,h))}}function Gt(t,e,n,a){e.attackT=.55;let o=!a.manualAim&&a.target===null?null:{id:a.target,x:a.targetX,z:a.targetZ},i=o?o.x-e.x:Math.sin(e.face),r=o?o.z-e.z:Math.cos(e.face),s=Math.hypot(i,r)||1;if(Math.abs(i)+Math.abs(r)>.0001)e.face=Math.atan2(i,r);let f=xe(e,o??{x:e.x+i/s*7,z:e.z+r/s*7},n);f.skillPower=1+.085*((a.learnedRank??skillRank(e,n))-1);if(U(t,"skill",e,{...f,manualAim:!!a.manualAim,skill:n,ttl:.65}),e.hero===0){if(n===0&&(e.x=K(e.x+i/s*2,w.bounds.minX,w.bounds.maxX),e.z=K(e.z+r/s*2,w.bounds.minZ,w.bounds.maxZ),ue(t,e,e.x,e.z,3.1,80,.25,f)),n===1){let h=e.x,P=e.z;e.x=K(e.x+i/s*5,w.bounds.minX,w.bounds.maxX),e.z=K(e.z+r/s*5,w.bounds.minZ,w.bounds.maxZ),U(t,"dash",e,{...f,fromX:h,fromZ:P,targetX:e.x,targetZ:e.z,ttl:.45}),e.shield=60*f.skillPower,e.shieldT=2,ue(t,e,e.x,e.z,2.8,45,0,f)}if(n===2){let h=ve(0,2);ue(t,e,o?.x??e.x,o?.z??e.z,h.radius,h.damage,h.stun,f)}}else if(e.hero===1){castGadget(t,e,n,a,{bounds:w.bounds,hitLine:Re,emit:U,adjustLanding:(u,ox,oz)=>{keepOutsideBanks(u);settleFooting(t,u,ox,oz);},visual:f});}else if(e.hero===2){if(n===0){let h=o??e,P=ve(2,0);ue(t,e,h.x,h.z,P.radius,P.damage,P.stun,f)}if(n===1&&(e.shield=180*f.skillPower,e.shieldT=4,e.wardUntil=t.time+4,U(t,"shield",e,{...f,radius:2,ttl:4})),n===2){let h=o??{x:e.x+Math.sin(e.face)*7,z:e.z+Math.cos(e.face)*7},P=ve(2,2);ue(t,e,h.x,h.z,P.radius,P.damage,P.stun,f)}}else if(e.hero===3){if(n===0)releaseKi(t,e,f);if(n===1){let h=e.x,P=e.z;e.x=K(e.x+i/s*6,w.bounds.minX,w.bounds.maxX),e.z=K(e.z+r/s*6,w.bounds.minZ,w.bounds.maxZ),e.shield=80*f.skillPower,e.shieldT=2,U(t,"dash",e,{...f,fromX:h,fromZ:P,targetX:e.x,targetZ:e.z,ttl:.45})}if(n===2){let h=Se(3,2);Re(t,e,h.length,h.width,h.damage,h.stun,f)}}else if(e.hero>=5){guestCast(t,e,n,f,releaseKi,Re,U);}else if(e.hero===4){if(n===0||n===2)beginPunch(a,f);if(n===1){let h=e.x,P=e.z;e.x=K(e.x+i/s*5,w.bounds.minX,w.bounds.maxX),e.z=K(e.z+r/s*5,w.bounds.minZ,w.bounds.maxZ),U(t,"dash",e,{...f,fromX:h,fromZ:P,targetX:e.x,targetZ:e.z,ttl:.45}),ue(t,e,e.x,e.z,2.4,55,.2,f)}}keepOutsideBanks(e);settleFooting(t,e);return!0}function tt(t,e,n,a,o){if(e.action||!O(e)||e.stun>0||(n==="attack"?e.cd>0:!skillRank(e,a)||e.skillCds[a]>0))return!1;let i=e.kind==="hero"?n==="attack"?Ye[e.hero].attack:Ye[e.hero].skills[a]:{windup:e.kind==="tower"?.3:.18,recover:.2};if(o&&Math.abs(o.x-e.x)+Math.abs(o.z-e.z)>.0001)e.face=Math.atan2(o.x-e.x,o.z-e.z);let r={kind:n,skillIndex:a,elapsed:0,...i,duration:i.windup+i.recover,face:e.face,targetX:o?.x??e.x+Math.sin(e.face)*7,targetZ:o?.z??e.z+Math.cos(e.face)*7,target:o?.id??null,manualAim:o?.manualAim===true,phase:"windup",resolved:!1};openReeds(t,e,1.30);
        e.action=r;
        if(n==="attack")e.cd=e.interval;
        else{
          r.learnedRank=skillRank(e,a);
          e.skillCds[a]=skillCooldown(e,a,ce[e.hero].cds[a]);
          (e.castCooldowns??=[0,0,0])[a]=e.skillCds[a];
          e.aiSkillDelay=.35;
        }
        if(e.kind==="tower"&&o?.kind==="hero"&&!e.lockNotified){
          e.lockNotified=true;U(t,"towerLock",e,{...xe(e,o,-1),ttl:.45});
        }
        return U(t,"windup",e,{...xe(e,{id:r.target,x:r.targetX,z:r.targetZ},a),manualAim:r.manualAim,actionKind:n,windup:r.windup,recover:r.recover,duration:r.duration,ttl:r.windup}),!0}function Xt(t,e,n){let a=e.action;if(a){const before=a.elapsed;if(!O(e)||e.stun>0){interruptAction(t,e);return}if(a.elapsed+=n,!a.resolved&&a.elapsed+1e-9>=a.windup)if(a.resolved=!0,a.phase="recover",e.face=a.face,a.kind==="skill")Gt(t,e,a.skillIndex,a);else{let o=t.units.find(i=>i.id===a.target);if(o&&O(o)&&Ze(t,o)&&visibleTo(t,e.team,o)&&(e.kind==="tower"?inTowerRange(e,o):ee(e,o)<=e.range+o.radius)){
          a.fired=true;Ct(t,e,o,basicDamage(e));if(a.laneTrade)beginTradeStep(t,e,o);
        }else U(t,"miss",e,{...xe(e,{id:a.target,x:a.targetX,z:a.targetZ},-1),ttl:.3})}if(a.punchVisual)sweepPunches(t,e,a,before,Ee,U,interruptAction);
        a.elapsed+1e-9>=a.duration&&(e.action=null)}}function Ge(t,e,n,a=!1,ground=null){
          if(!skillRank(e,n))return false;
          if(ground&&e.id===t.playerId){
            const shape=pickShape(e,["q","e","r"][n],ve,Se);
            const point=aimPoint(e,shape,ground.x-e.x,ground.z-e.z,w.bounds);
            if(point)return tt(t,e,"skill",n,{...point,id:null,manualAim:true});
          }
          const aimedLine=(e.hero===3&&n===0)||((e.hero===4||e.hero>=5)&&(n===0||n===2)),reach=aimedLine?Se(e.hero,n).length:12;
          let locked=null;
          if(aimedLine&&e.id===t.playerId){
            const targetId=t.groundOrder?.id??t.touchTargetId;
            const unit=targetId==null?null:t.units.find(u=>u.id===targetId);
            if(unit&&unit.team!==e.team&&O(unit)&&Ze(t,unit)&&visibleTo(t,e.team,unit)&&ee(e,unit)<=reach+unit.radius)locked=unit;
          }
          let o=locked||(a&&e.id===t.playerId?et(t,e,reach):null)||Te(t,e,reach);if(e.hero===1)o=gadgetTarget(t,e,n,o,e.id===t.playerId);return tt(t,e,"skill",n,o)}function it(t,e,n={}){if(!t||t.result||!Number.isFinite(e)||e<=0)return t;if(e=Math.min(e,.05),t.time+=e,t.waveTimer-=e,t.events=t.events.filter(i=>(i.ttl-=e)>0),t.waveTimer<=0){t.waveTimer=22,t.wave++;spawnRiverWave(t,Xe)}fieldIncome(t);stepHunt(t,e,Xe,Ee);stepKeeper(t,e,Xe,Ee);It(t);if(t.teamSight?.generation!==t.seq)updateVisibility(t);const follow=(u,dx,dz,dt)=>walkField(t,u,dx,dz,dt,Ve,true);botSupport(t);for(let i of t.units){advanceSupport(t,i,e);let r=i.stun>0||i.towerSilenced>t.time;trackFighterFooting(i,e);if(i.kind==="hero"&&i.hero===5)i.skating=!i.dead&&i.skateUntil>t.time;if(i.hero===1)i.copterActive=!i.dead&&i.copterUntil>t.time;if((r||i.dead)&&i.action&&interruptAction(t,i),i.attackT=Math.max(0,i.attackT-e),i.cd=Math.max(0,i.cd-e*(i.support?.rage>t.time?1.25:1)),i.stun=Math.max(0,i.stun-e),i.slow=Math.max(0,i.slow-e),i.aiSkillDelay=Math.max(0,i.aiSkillDelay-e),i.shieldT-=e,i.shieldT<=0&&(i.shield=0),i.skillCds=i.skillCds.map(h=>Math.max(0,h-e)),i.dead){i.kind==="hero"&&(i.respawn-=e)<=0&&(i.dead=!1,i.hp=i.maxHp,i.x=i.homeX,i.z=i.homeZ,i.shield=100,i.shieldT=2,i.retreating=!1,U(t,"respawn",i));continue}if(i.kind==="keeper"||i.kind==="camp"||i.kind==="core"||r||i.stun>0)continue;let s=i.id===t.playerId;
 if(s&&holdRecall(t,i,n))continue;!s&&i.kind==="hero"&&(i.hp<i.maxHp*.3&&(i.retreating=!0),i.retreating&&i.hp>=i.maxHp*.75&&(i.retreating=!1),i.retreating&&i.action&&!i.action.resolved&&!(i.hero===1&&i.action.kind==="skill")&&(i.action=null)),Xt(t,i,e);let f=i.action?(i.action.phase==="windup"||i.hero===4&&rubberMove(i.action)?0:.4):1;if(!s&&i.retreating){if(i.hero===1&&!i.action){if(i.hp<i.maxHp*.32&&i.skillCds[2]<=0)Ge(t,i,2);else if(i.skillCds[1]<=0)Ge(t,i,1);}follow(i,w.cores[i.team].x-i.x,w.cores[i.team].z-i.z,e*f);}else{if(s){
  let dx=Number.isFinite(n.x)?n.x:0,dz=Number.isFinite(n.z)?n.z:0;
  if(dx||dz)t.groundOrder=null;
  if(t.groundOrder){
    const order=t.groundOrder,target=order.id==null?null:t.units.find(v=>v.id===order.id&&O(v)&&visibleTo(t,i.team,v));
    if(order.id!=null&&!target)t.groundOrder=null;
    else{
      dx=(target?.x??order.x)-i.x;dz=(target?.z??order.z)-i.z;
      if(Math.hypot(dx,dz)<=(target?i.range+target.radius-.08:.22)){
        dx=dz=0;if(target)tt(t,i,"attack",-1,target);else t.groundOrder=null;
      }
    }
  }
  walkField(t,i,dx,dz,e*f,Ve,!!t.groundOrder);for(let[P,F]of["q","e","r"].entries())if(n[F]&&Ge(t,i,P,n.focusStructure===!0,n.groundKey===F?n.groundPoint:null))break}let h=s&&!n.attack?null:At(t,i,s&&n.focusStructure===!0,n.attackIntent);
 if(h?.kind==="rally"){if(ee(i,h)>.08)steerLane(i,h,e*f,follow);}else if(h){if(!s&&i.kind==="hero"&&(i.laneIntent==="engage"||i.laneIntent==="siege"||i.laneIntent==="hunt")&&i.aiSkillDelay<=0&&ee(i,h)<8&&(i.hp<i.maxHp*.45&&Ge(t,i,1),!i.action&&ee(i,h)<(i.hero===1?7.4:i.hero===2||i.hero===3||i.hero>=5?9:i.hero===4?7:4.5)&&Ge(t,i,0),!i.action&&ee(i,h)<7&&t.time>15&&Ge(t,i,2)),ee(i,h)<=i.range+h.radius){
      if ((!s || n.attack) && tt(t,i,"attack",-1,h) && !s && i.kind==="hero" && i.laneIntent==="trade") {
        i.action.laneTrade = true;
      }
    } else if(!s&&i.speed>0){let P=i.action?i.action.phase==="windup"?0:.4:1;steerLane(i,h,e*P,follow)}}}i.kind==="hero"&&Math.abs(i.x-w.cores[i.team].x)<3&&Math.abs(i.z-w.cores[i.team].z)<4&&!t.units.some(h=>h.team!==i.team&&O(h)&&ee(i,h)<10&&visibleTo(t,i.team,h))&&(i.hp=Math.min(i.maxHp,i.hp+25*e))}let a=t.units.filter(i=>O(i)&&i.speed>0);for(let i=0;i<a.length;i++)for(let r=i+1;r<a.length;r++){let s=a[i],f=a[r],h=f.x-s.x,P=f.z-s.z,F=Math.hypot(h,P),bodySpace=s.radius+f.radius,extra=s.team===f.team?(s.kind==="minion"&&f.kind==="minion"?.45:.38):0,X=bodySpace+extra;if(F<X){F<.001&&(h=(s.id%2?1:-1)*.01,P=.01,F=Math.hypot(h,P));let z=Math.min(.08,(X-F)*.25),yieldLeft=z,yieldRight=z;
if(extra&&F>=bodySpace){
  if(s.id===t.playerId){yieldLeft=0;yieldRight=2*z;}
  if(f.id===t.playerId){yieldLeft=2*z;yieldRight=0;}
}
s.x=K(s.x-h/F*yieldLeft,w.bounds.minX,w.bounds.maxX),s.z=K(s.z-P/F*yieldLeft,w.bounds.minZ,w.bounds.maxZ),f.x=K(f.x+h/F*yieldRight,w.bounds.minX,w.bounds.maxX),f.z=K(f.z+P/F*yieldRight,w.bounds.minZ,w.bounds.maxZ)}}for(const mobile of a)settleFooting(t,mobile);const guards=t.projectiles.length?t.units.filter(unit=>isGuarding(unit,t.time)):null;for(let i of t.projectiles){
        if(i.kind==="ki"){advanceKi(t,i,e,guards,Ee,U);continue;}
        if(i.ttl-=e,i.delay>0){i.delay-=e;continue}let r=t.units.find(f=>f.id===i.target);if(!r||!O(r)){i.ttl=0;continue}const guard=wardForShot(guards,i,r,i.speed*e);
        if(guard){
          const shieldBefore=guard.shield,hpBefore=guard.hp,source=t.units.find(unit=>unit.id===i.source);
          Ee(t,guard,i.damage,source,{...i.visual,fromX:i.x,fromZ:i.z,protected:r.id});
          U(t,"intercept",guard,shieldTaken(t,guard,r,i.source,shieldBefore,hpBefore));
          i.ttl=0;continue;
        }
        let s=ee(i,r);if(i.visual?.formation==="ranged"||i.visual?.formation==="siege")i.yaw=Math.atan2(r.x-i.x,r.z-i.z);s<i.speed*e+r.radius?(Ee(t,r,i.damage,t.units.find(f=>f.id===i.source),{...i.visual,fromX:i.x,fromZ:i.z}),i.ttl=0):(i.x+=(r.x-i.x)/s*i.speed*e,i.z+=(r.z-i.z)/s*i.speed*e)}t.projectiles=t.projectiles.filter(i=>i.ttl>0);updateVisibility(t);t.units=t.units.filter(i=>i.kind!=="minion"||!i.dead);let o=t.units.find(i=>i.id===t.playerId);
  // The HUD and next input see the same completed collisions, arrows and deaths.
  t.lastHitTargetId=null;
  if(!o.dead&&o.stun<=0&&!o.recall&&!t.result){
    const target=At(t,o,n.focusStructure===true,n.attackIntent);
    t.playerBasicTargetId=target&&inBasicReach(o,target)?target.id:null;
  }else{t.playerBasicTargetId=null;t.farmTargetId=t.farmTargetKind=null;t.farmAvailable=t.siegeAvailable=t.farmCovered=false;}
  return t.cooldowns=o.skillCds.slice(),t}function qe(t,e){
  if(e.dead)return{mode:"destroyed",remaining:0,text:"核心已摧毁"};
  if(!coreOpen(t,e.team))return{mode:"tower",remaining:0,text:"逐座推进，先破一路高地塔"};
  const protectedCore=je(t,e),remaining=Math.max(0,(e.breachUntil??0)-t.time);
  return{mode:protectedCore?"guarded":"breached",remaining,text:protectedCore?"高地已破 · 等兵线进核心":"兵线进核 · 可攻击"};
}
function at(t,e,n){let a=n===0?6677484:16757610,o=new t.Mesh(new t.SphereGeometry(2.55,16,10,0,Math.PI*2,0,Math.PI/2),new t.MeshBasicMaterial({color:a,transparent:!0,opacity:.13,wireframe:!0,depthWrite:!1}));o.position.y=1.1,o.scale.y=1.15,e.add(o);let i=new t.Mesh(new t.RingGeometry(we.radius-.07,we.radius,48),new t.MeshBasicMaterial({color:a,transparent:!0,opacity:.3,side:t.DoubleSide,depthWrite:!1}));return i.rotation.x=-Math.PI/2,i.position.y=.055,e.add(i),{dome:o,ring:i,update(r,s){if(s.sceneryOnly){o.visible=i.visible=false;return;}let f=qe(r,s);return o.visible=f.mode==="guarded",i.visible=f.mode==="guarded"||f.mode==="breached",i.material.opacity=f.mode==="breached"?.13:.3,o.rotation.y=r.time*.12,f}}}function ot(t,e,ground=me){return areaSignal(t,e,Ue,ground); }import*as C from"./vendor/three.module.min.js";let sharedFaceSheet=null;
readFaceSheet(C).then(sheet=>{sharedFaceSheet=sheet;}).catch(()=>{});
function Fe(t,e=0,n=0,groundAt=null,closeup=false){const poseOnly=Boolean(availableStudy(e,closeup));if(e===5||e===6)return guestFigure(t,e,n,groundAt,closeup,poseOnly);if(e===1)return robotCat(t,n);e=Math.max(0,Math.min(4,e));let a=new t.Group,o=new t.Group,i=new t.Group,r=new t.Group,s=[],f=[];a.add(o),o.add(i),i.position.y=.84;let h={skin:[0xffc396,0,0xffcfc0,0xf8b27c,0xf7be91][e],dark:1581877,orange:15958566,gold:16174662,green:3312483,black:1647395,white:15332863,metal:11979220},P=new Map;function F(b,u=0){b=costumeColour(e,n,b);let p=b+":"+u;return P.has(p)||P.set(p,new t.MeshStandardMaterial({color:b,roughness:u?.32:.7,metalness:u})),P.get(p)}function X(b,u,p,A=0,Z=0,D=0,L=0){let W=new t.Mesh(u,F(p,L));return W.position.set(A,Z,D),W.castShadow=!0,W.receiveShadow=!0,b.add(W),W}function z(b,u,p,A,Z,D,L,W){const size=Math.max(D,L,W),sides=size<.075?8:size<.19?12:18,bands=size<.075?5:size<.19?7:10;let Q=X(b,new t.SphereGeometry(1,sides,bands),u,p,A,Z);return Q.scale.set(D,L,W),Q}function G(b,u,p,A,Z,D,L,W,Q=10){return X(b,new t.CylinderGeometry(D,L,W,Q),u,p,A,Z)}function R(b,u,p,A,Z,D,L,W){return X(b,new t.BoxGeometry(D,L,W),u,p,A,Z)}function l(b,u,p,A){let Z=new t.Group;return Z.position.set(u,p,A),b.add(Z),Z}function m(b,u,p,A,Z,D,L,W,Q){let N=X(b,b===r?hairLock(t,D,L):new t.ConeGeometry(D,L,5),u,p,A,Z);return N.rotation.set(W,0,Q),N}function v(b,u,p,A=.012){let Z=new t.CatmullRomCurve3(p.map(D=>new t.Vector3(...D)));return X(b,new t.TubeGeometry(Z,Math.max(3,p.length*2),A,4,!1),u)}let E=e===0?h.orange:e===1?2696751:e===3?15821593:e===4?h.skin:1647160,V=e===0?.342:e===1?.37:e===3?.46:e===4?.31:.34,d=e===2?.32:e===3?.41:e===4?.275:.34;if(e!==2&&!sharedFaceSheet){G(i,E,0,.38,0,d,.25,.66,12).scale.z=.65;z(i,E,0,.12,0,.27,.23,.2);}G(i,h.skin,0,.83,0,.105,.12,.23),i.add(r),r.position.set(0,.91,0),sculptHead(t,e,r,X,h.skin,sharedFaceSheet);
          
          for(let b=0;b<2;b++){let u=b?1:-1,p=l(i,u*(e===2?.145:e===0?.147:.17),.05,0);f.push(p);let A=e===2||e===4?.79:.71;if(e===0){shinobiLeg(t,p,X,n,u);continue}if(e===3){martialLeg(t,p,X,u);continue}if(e===4){pirateShorts(t,p,X,n);(G(p,h.skin,0,-.54,0,.085,.065,.38),z(p,h.skin,0,-.76,.1,.09,.065,.21),z(p,10187579,0,-.8,.1,.11,.035,.23),v(p,4798250,[[-.085,-.76,.08],[0,-.7,.18],[.085,-.76,.08]],.021));for(const part of p.children.slice(-3))part.userData.sandal=true;continue}if(e===2){sorcererLeg(t,p,X,n,u);}else{G(p,E,0,-A*.35,0,e===2?.105:.125,e===0?.13:.105,A*.7),z(p,E,0,-A*.67,.018,.112,.12,.115),G(p,e===0?15262669:E,0,-A*.79,.015,.105,.095,A*.28),z(p,e===0?2438982:1515049,0,-A+.03,.09,.12,.09,.23);}if(e===0){for(let D=0;D<3;D++)G(p,12501949,0,-A*.7-D*.045,.018,.108,.108,.013);R(p,12100746,0,-A+.08,.24,.16,.03,.055)}if(e===1){G(p,14013889,0,-A*.8,.018,.112,.095,.23);for(let D=0;D<3;D++)G(p,10727328,0,-A*.72-D*.05,.018,.114,.11,.012);R(p,7419447,0,-A+.09,.15,.15,.035,.24)} }
          for(const side of [-1,1]){
            const arm=l(i,side*(e===3?.386:V),e===3?.676:.65,e===3?-.008:0);
            s.push(arm);fighterArm(t,arm,X,e,n,side,h.skin);
            handForm(t,arm,X,h.skin,side,e,e===3?-.627:e===4?-.65:-.61);
          }
          let x=[],c=null;
if(e===0){fieldJacket(t,i,X,n);characterHair(t,0,r,X,closeup);foreheadWrap(t,r,X)}if(e===2){
          o.scale.set(.96,1.1,.96);
          sorcererTorso(t,i,X,l,v,x,n);
          characterHair(t,2,r,X,closeup);
          wrappedBlindfold(t,r,X);
          if(!sharedFaceSheet)v(r,10710889,[[-.035,.02,.23],[.02,.015,.24],[.055,.035,.224]],.009);
        }if(e===3){
            o.scale.set(1.06,1.065,1.04);martialGi(t,i,X,n);martialWaist(t,i,X);
            characterHair(t,3,r,X,closeup);
            if(!sharedFaceSheet)for(let u of [-1,1]){let brow=R(r,1119517,u*.1,.255,.242,.12,.027,.018);brow.rotation.z=u*.2}
        }if(e===4){o.scale.set(.96,1.04,.96);if(!sharedFaceSheet){for(let u of[-1,1]){let p=X(i,new t.CylinderGeometry(.285,.285,.69,10,1,!1,u<0?Math.PI:0,Math.PI*.72),12923698,0,.4,-.01);p.scale.z=.78;for(let A=0;A<3;A++)z(i,15186760,u*.15,.24+A*.13,.22,.015,.017,.012)}v(i,12023908,[[-.12,.42,.229],[.1,.25,.229]],.015),v(i,12023908,[[.12,.42,.229],[-.1,.25,.229]],.015);}characterHair(t,4,r,X,closeup);if(!sharedFaceSheet){v(r,8014658,[[.13,.09,.225],[.22,.08,.174]],.009);for(let u=0;u<2;u++)v(r,8014658,[[.15+u*.035,.105,.216-u*.02],[.15+u*.035,.069,.216-u*.02]],.008);v(r,7618100,[[-.08,.02,.216],[0,-.01,.242],[.08,.02,.216]],.01)}}if(sharedFaceSheet&&e===4)paintedUniform(t,e,i,X);sewnHeroDetails(t,e,i,r,X);signatureCostume(t,e,r,i,s,X);let M=X(a,new t.RingGeometry(.57,.63,32),n?16737661:6875362,0,.035,0);M.rotation.x=-Math.PI/2,M.material=new t.MeshBasicMaterial({color:n?16737661:6875362,side:t.DoubleSide,transparent:!0,opacity:.85});let k=[];if(e===2||e===3)for(let b=1;b<=2;b++){let u=l(s[1],0,-.67,.055);for(let p=0;p<b;p++){let A=(p-(b-1)/2)*.04;G(u,h.skin,A,-.075,0,.017,.019,.15,6),z(u,h.skin,A,-.15,0,.018,.025,.018)}u.visible=!1,k.push(u)}// Bind the leg length, shoulder width and head volume before saving idle transforms.
        // The world scale compensates so the health bar and targeting footprint stay aligned.
        const legLength=[1.28,1,1.38,1.23,1.29][e];
        i.userData.legRise=(legLength-1)*.73;i.position.y+=i.userData.legRise;
        for(const leg of f){leg.scale.set(e===3?1.015:.94,legLength,.95);}
        for(const arm of s){arm.scale.x=e===3?1.026:.93;arm.scale.z=e===3?1.03:.95;}
        r.scale.multiplyScalar(e===3?.925:e===4?.925:e===2?.882:.896);o.scale.multiplyScalar(e===2?.925:.945);
        let y=(b,u,p=[0,0,0],A=0,Z=[0,0,0],D=[0,0,0],L=[0,0,0],W=1)=>({a:b,b:u,h:p,drop:A,k:Z,l:D,r:L,stretch:W}),I=[[[y([-.5,0,.3],[-.3,-.5,-.6],[.12,-.3,0],-.05),y([-.65,0,.4],[-1.65,.1,-.08],[.1,.16,-.08],-.03)],[y([-.85,-.5,.5],[-.85,.5,-.5],[.1,0,0],-.1),y([-1.2,-.7,.65],[-1.2,.7,-.65],[.02,0,0],-.14,[.12,0,0])],[y([-2.6,-.2,.35],[-2.6,.2,-.35],[-.15,0,0],-.1),y([-1.7,-.25,.25],[-1.7,.25,-.25],[.24,0,0],-.06,[-.08,0,0])]],[[y([-.6,0,.4],[-1.1,-.7,-1],[0,-.6,0],-.06),y([-.9,0,.6],[-1.4,.8,.9],[.08,.6,0],-.04)],[y([.35,0,.25],[.5,-.2,-.3],[.48,-.1,0],-.27,[.15,0,0],[.8,0,0],[-.5,0,0]),y([.65,0,.25],[-.4,.4,-.3],[.6,.1,0],-.23,[-.15,0,0],[-.7,0,0],[.7,0,0])],[y([-1.6,-.25,.3],[-2.65,.2,-.2],[-.13,-.35,0],-.12),y([-1.1,-.2,.25],[-.75,.1,.15],[.3,1.05,0],-.09)]],[[y([.06,0,.1],[-1.05,.1,-.25],[0,-.12,0],0,[0,.12,-.06]),y([.12,0,.1],[-1.6,0,-.06],[0,.08,0],0,[0,.08,-.04])],[y([-.2,0,.15],[-2.35,.3,-.25],[0,0,0],0,[0,0,-.1]),y([-.35,-.1,.7],[-2.1,.1,-.15],[-.06,0,0],0,[0,0,-.08])],[y([-1.1,-.6,1],[-1.1,.6,-1],[-.08,0,0],-.05),y([-1.55,-.25,.32],[-1.55,.25,-.32],[.08,0,0],-.02)]],[[y([-.7,0,.5],[-.4,-.4,-.5],[.05,-.25,0],-.08),y([-.9,0,.5],[-1.65,0,-.12],[.13,.18,0],-.06)],[y([-.2,0,.15],[-2.5,.2,-.5],[.05,0,0],-.08,[.08,0,0]),y([.1,0,.3],[-2.3,.1,-.4],[-.12,.4,0],.08,[.02,0,0],[-.2,0,0],[.3,0,0])],[y([-.7,-.6,.7],[-.8,-.5,-.6],[.1,-.6,0],-.15,[0,.3,0],[.3,0,.15],[-.3,0,-.15]),y([-1.65,-.28,.28],[-1.65,.28,-.28],[.24,.1,0],-.11,[-.1,0,0],[-.15,0,0],[.2,0,0])]],[[y([-.7,0,.5],[.7,-.4,-.35],[.1,-.4,0],-.05),y([-.8,0,.5],[-1.57,0,-.04],[.18,.3,0],-.04,[0,0,0],[0,0,0],[0,0,0],2.5)],[y([.85,-.2,.25],[.85,.2,-.25],[.3,0,0],-.19,[.15,0,0]),y([-1.65,-.12,.15],[-1.65,.12,-.15],[.42,0,0],-.1,[-.1,0,0],[-.4,0,0],[.4,0,0],1.9)],[y([-.75,-.2,.6],[-.75,.2,-.6],[.1,0,0],-.13),y([-1.45,-.15,.2],[-1.7,.15,-.2],[.18,.12,0],-.1,[0,0,0],[.15,0,0],[-.15,0,0],1.5)]]],g=[[y([-.6,0,.3],[.1,-.3,-.5],[.1,-.25,0]),y([-.8,0,.3],[-1.4,0,-.1],[.1,.2,0])],[y([-.5,0,.4],[-1.8,-.4,-.4],[0,-.3,0]),y([-.8,0,.3],[-.7,.3,.5],[.13,.3,0])],[y([0,0,.1],[-.9,.1,-.2]),y([0,0,.1],[-1.5,0,-.12],[0,.08,0])],[y([-.9,0,.5],[-.5,-.2,-.4],[.1,-.2,0],-.05),y([-1,0,.4],[-1.6,0,-.1],[.15,.22,0],-.04)],[y([-.8,0,.4],[.3,-.2,-.4],[.08,-.25,0]),y([-.9,0,.4],[-1.57,0,-.05],[.12,.25,0],0,[0,0,0],[0,0,0],[0,0,0],1.3)]],H=[o,i,r,...s,...f,...x].map(b=>({o:b,p:b.position.clone(),r:b.rotation.clone(),s:b.scale.clone()})),ae=b=>Math.max(0,Math.min(1,b)),T=b=>(b=ae(b),b*b*(3-2*b)),re=(b,u,p)=>b.map((A,Z)=>A+(u[Z]-A)*p);function he(b,u,p=0,A=0,Z=null,phase=b*(e===0?13:10),weight=u?1:0){for(let{o:j,p:$,r:pe,s:Le}of H)j.position.copy($),j.rotation.copy(pe),j.scale.copy(Le);if(o.rotation.y=Number.isFinite(A)?A:0,setHeroGait(e,b,phase,weight,i,r,s,f),x.forEach((j,$)=>{e===1&&$<3&&(j.rotation.x=u?Math.sin(b*10+$)*.05:0)}),arguments.length<5&&p>0&&(Z={kind:"attack",elapsed:Math.max(0,.3-p),windup:.12,recover:.18,duration:.3}),a.userData.actionPose="idle",k.forEach(j=>j.visible=!1),!Z||!Number.isFinite(Z.elapsed))return;let L=Math.max(0,Z.elapsed),W=Number.isFinite(Z.windup)?Math.max(.001,Z.windup):.2,Q=Number.isFinite(Z.duration)?Math.max(W+.001,Z.duration):W+Math.max(.1,Z.recover||.25);if(L>=Q)return;let N=Z.kind==="skill"?Math.max(0,Math.min(2,Math.trunc(Z.skillIndex||0))):-1,[J,_]=N>=0?I[e][N]:g[e];e===2&&N===0&&(k[0].visible=!0),(e===2||e===3)&&N===1&&(k[1].visible=!0);let ie=L<W,se=ae(L/W),Y=ie?T((se-.65)/.35):1,le=ie?T(se/.65):1-T((L-W)/(Q-W)),oe=(j,$)=>{let pe=re(J[$],_[$],Y);j.rotation.set(...re([j.rotation.x,j.rotation.y,j.rotation.z],pe,le))};if(oe(s[0],"a"),oe(s[1],"b"),oe(i,"h"),oe(r,"k"),oe(f[0],"l"),oe(f[1],"r"),i.position.y+=(J.drop+(_.drop-J.drop)*Y)*le,s[1].scale.y=1+(J.stretch+(_.stretch-J.stretch)*Y-1)*le,e===4&&N===1&&(s[0].scale.y=s[1].scale.y),e===4&&N===2&&!ie){let j=Math.sin((L-W)*42);s[0].rotation.x+=j*.22*le,s[1].rotation.x-=j*.22*le,s[0].scale.y=1+(1+j)*.45*le,s[1].scale.y=1+(1-j)*.45*le}Number.isFinite(Z.face)&&(o.rotation.y=Number.isFinite(A)?A:Z.face),a.userData.actionPose=`${e}:${N}:${ie?"windup":"recover"}`}function ke(){return[i,r,...s,...f].flatMap(b=>[...b.position.toArray(),b.rotation.x,b.rotation.y,b.rotation.z,...b.scale.toArray()])}function ze(b){for(let p of[...b.children])p.isGroup&&ze(p);let u=new Map;for(let p of b.children){if(!p.isMesh||p.isSkinnedMesh||!p.material.isMeshStandardMaterial||x.includes(p))continue;let A=p.material,Z=[A.roughness,A.metalness,A.side,A.transparent,A.opacity].join(":");u.has(Z)||u.set(Z,[]),u.get(Z).push(p)}for(let p of u.values()){if(p.length<2)continue;let A=[],Z=[],D=[],L=[];for(let J of p){J.updateMatrix();let _=J.geometry.clone().applyMatrix4(J.matrix),ie=A.length/3;A.push(..._.attributes.position.array),Z.push(..._.attributes.normal.array);let se=J.material.color;for(let Y=0;Y<_.attributes.position.count;Y++)D.push(se.r,se.g,se.b);if(_.index)L.push(...Array.from(_.index.array,Y=>Y+ie));else for(let Y=0;Y<_.attributes.position.count;Y++)L.push(ie+Y);_.dispose(),J.geometry.dispose(),b.remove(J)}let W=new t.BufferGeometry;W.setAttribute("position",new t.Float32BufferAttribute(A,3)),W.setAttribute("normal",new t.Float32BufferAttribute(Z,3)),W.setAttribute("color",new t.Float32BufferAttribute(D,3)),W.setIndex(L),W.computeBoundingSphere();let Q=p[0].material.clone();Q.color.set(16777215),Q.vertexColors=!0;let N=new t.Mesh(W,Q);N.castShadow=!0,N.receiveShadow=!0,b.add(N)}}
        const rig=articulate(t,{root:a,body:o,hip:i,head:r,arms:s,legs:f,poseOnly},e,new Set(k),e===1||e===2?x.slice(0,3):[],sharedFaceSheet);
        ze(a);let te=new Set;a.traverse(b=>{b.material&&te.add(b.material)});for(let b of P.values())te.has(b)||b.dispose();return{g:a,body:o,hip:i,arms:s,legs:f,head:r,teamRing:M,legacySigns:k,
        exhibit(time){
          const idle=Math.sin(time*1.6+e)*.012;
          if(e===0){
            i.rotation.set(.19,-.35,-.066);i.position.y-=.068;
            s[0].rotation.set(-.41,.22,-.37);rig.joints[0].rotation.set(-.73,.12,-.34);
            s[1].rotation.set(-.93,-.36,.50);rig.joints[1].rotation.set(-1.34,.12,-.55);
            f[0].rotation.set(-.34,.22,-.30);f[1].rotation.set(.23,-.25,.22);
            rig.joints[2].rotation.x=.48;rig.joints[3].rotation.x=.20;
            r.rotation.set(-.070,.22,.035);
          }
          if(e===2){
            i.rotation.set(.025,.20,-.055);f[0].rotation.z=-.13;f[1].rotation.set(.10,-.06,.08);
            s[0].rotation.set(.12,.05,-.20);rig.joints[0].rotation.x=-.28;
            s[1].rotation.set(-.61,-.14,.42);rig.joints[1].rotation.set(-1.49,-.13,-.30);
            r.rotation.set(-.044,-.16,.043);if(k[1])k[1].visible=true;
          }
          if(e===3){s[0].rotation.set(-.45,.28,-.52);s[1].rotation.set(-.56,-.32,.57);
            rig.joints[0].rotation.set(-1.23,.15,.87);rig.joints[1].rotation.set(-1.10,-.10,-.78);i.rotation.y=.22;r.rotation.y=-.23;r.rotation.x=-.035;f[0].rotation.z=-.12;f[1].rotation.z=.12;}
          if(e===4){s[0].rotation.set(-.32,.18,-.24);s[1].rotation.set(-1.47,-.18,.89);rig.joints[1].rotation.set(-1.49,-.03,-.76);r.rotation.z=.055;}
          r.rotation.y+=idle;
          if(e===0){
            i.rotation.set(.085,-.125,-.025);r.rotation.set(-.078,.125,.030);
            i.position.x-=.028;i.position.z+=.028;rig.cloneSeal(1);
          }
          rig.plant(0,0,null,groundAt,true);
        },plantsFeet:true,soles:rig.feet.map(f=>f.ankle),castPalm:rig.palm,effectPalm:rig.effectPalm,punchKnuckles:rig.knuckles,disposeSkin:rig.dispose,setBlink:rig.setBlink,
        animate(time,moving,attack,face,action,phase=time*(e===0?13:10),weight=moving?1:0){
          he(time,moving,attack,face,action,phase,weight);
          if(rig.brace)rig.brace(action,i,r,f);
          rig.pose(phase,weight,action,time);
          if(rig.strike)rig.strike(action,groundAt);
          if(e===0&&action?.kind==="skill"&&action.skillIndex===0){
            const t=action.elapsed,w=action.windup,hold=1-Math.min(1,Math.max(0,(t-w-.045)/.25));
            const gather=Math.sin(Math.min(1,t/w)*Math.PI*.70)*hold;
            const drive=Math.min(1,Math.max(0,(t-w+.07)/.11))*hold;
            i.position.y-=.090*gather;i.rotation.y+=.34*gather-.48*drive;
            r.rotation.y-=.22*gather;r.rotation.x+=.072*gather;
            f[0].rotation.z-=.23*gather;f[1].rotation.z+=.16*gather;
            rig.joints[2].rotation.x+=.24*gather;rig.joints[3].rotation.x+=.11*gather;
            s[1].rotation.z+=.47*gather-.17*drive;s[1].rotation.x-=.38*drive;
            rig.joints[1].rotation.x-=.22*gather-.15*drive;rig.facePalm(action);
          }
          if(e===3){const wave=Math.sin(phase)*weight;f[0].position.z=.052*wave;f[1].position.z=-.052*wave;
            const t=action?.elapsed??0,w=action?.windup??1,d=action?.duration??1;
            if(action){const p=Math.max(0,Math.min(1,t/w)),recovery=t<=w?1:Math.max(0,1-(t-w)/Math.max(.01,d-w));
              const coil=Math.sin(Math.PI*p)*recovery,drive=p*p*recovery;i.rotation.y+=-.27*coil+.23*drive;
              r.rotation.y+=.16*coil-.11*drive;i.position.y-=.060*coil;
              rig.joints[2].rotation.x+=.23*coil;rig.joints[3].rotation.x+=.16*drive;rig.facePalm(action);}}
          if(action?.kind==="attack"){
            // Pelvis leads the strike, shoulders follow, then the fist returns
            // while weight settles over the stance again.
            const t=action.elapsed,wind=action.windup,release=action.recover;
            const slide=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v);};
            const coil=slide(t/(wind*.55))*(1-slide((t-wind*.55)/(wind*.45)));
            const hit=slide((t-wind*.61)/(wind*.39))*(1-slide((t-wind-release*.08)/(release*.72)));
            const follow=slide((t-wind*.84)/(wind*.30))*(1-slide((t-wind-release*.18)/(release*.81)));
            const reach=e===2?.54:1;
            i.position.x+=(.052*coil-.050*hit)*reach;i.position.z+=(-.060*coil+.098*hit)*reach;
            i.position.y-=(.082*coil+.032*follow)*reach;
            i.rotation.y+=(.26*coil-.32*hit)*reach;r.rotation.y-=(.18*coil-.19*hit)*reach;
            s[0].rotation.x+=(.19*hit-.12*coil)*reach;s[1].rotation.z+=(.24*coil-.13*follow)*reach;
            rig.joints[1].rotation.x+=(-.29*coil+.26*follow)*reach;
          }
          if(e===0&&action?.kind==="skill"&&action.skillIndex===1){
            const time=action.elapsed,wind=action.windup;
            rig.cloneSeal(T(time/(wind*.55))*(1-T((time-wind*.81)/(wind*.58))));
          }
          rig.plant(phase,weight,action,groundAt);
          if(e===2)coatMotion(x,time,phase,weight,action);
        },
        poseSignature(){return ke().concat(rig.joints.map(joint=>joint.rotation.x));}}}function rt(t,e=0){let n=t.sourceTeam,a=n===0||n===1,o=a&&n!==e;return{relation:a?o?"hostile":"friendly":"neutral",color:a?o?"#ff5269":"#8de9e2":"#dfd6b2",opacity:o?.85:.38,width:o?.11:.045,duration:Math.max(.12,Math.min(.4,Number.isFinite(t.ttl)?t.ttl:.3))}}function st(t,e){const ghosts=runnerTraces(t);
  const spareRings=[],circle=Array.from({length:48},(_,j)=>[Math.cos(j*Math.PI/24),Math.sin(j*Math.PI/24)]);
  function disposeRing(mesh){mesh.geometry.dispose();mesh.material.dispose();}
  function clearRings(){for(const mesh of spareRings)disposeRing(mesh);spareRings.length=0;}
  let a=[],o=0,i=64,r=(l,m=1)=>new t.MeshBasicMaterial({color:l,transparent:!0,opacity:m,depthWrite:!1,side:t.DoubleSide}),s=(l,m,v)=>new t.Mesh(l,r(m,v));function f(l){
    if(l.userData.warningBand){
      e.remove(l);if(spareRings.length>=16)disposeRing(spareRings.shift());
      spareRings.push(l);return;
    }
    ghosts.release(l);e.remove(l),l.traverse(m=>{if(m.geometry?.dispose(),m.material)for(let v of Array.isArray(m.material)?m.material:[m.material])v.dispose()})}function h(l,m,v){for(e.add(l),a.push({g:l,d:m,t:0,update:v});a.length>i;)f(a.shift().g)}function P(l,m){l.traverse(v=>{if(v.material)for(let E of Array.isArray(v.material)?v.material:[v.material])E.opacity=Math.max(0,m*(E.userData?.alpha??1))})}function F(l,m,v=.09){let E=new t.CatmullRomCurve3(l);return s(new t.TubeGeometry(E,Math.min(64,l.length*3),v,5,!1),m,.9)}function X(l,m,v,E,V=.35,d=.65,x=.055){
      const band=v+":"+x,at=spareRings.findIndex(mesh=>mesh.userData.warningBand===band);
      const ring=at<0?s(new t.RingGeometry(Math.max(0,v-x),v,48),E,d):spareRings.splice(at,1)[0];
      ring.userData.warningBand=band;ring.rotation.x=-Math.PI/2;
      ring.material.color.set(E);ring.material.opacity=d;
      let level=We(l,m);for(const [dx,dz] of circle)level=Math.max(level,We(l+dx*v,m+dz*v));
      ring.position.set(l,level,m);h(ring,V,time=>{ring.material.opacity=d*(1-time/V);});
    }function dashAfterimage(event){
      const face=event.face||0,dx=Math.sin(face),dz=Math.cos(face),group=new t.Group();
      group.position.set(event.x,me(event.x,event.z),event.z);group.userData.surface=true;
      if(event.hero===0){
        ghosts.mount(group,face,event.team);
        h(group,.70,time=>{group.position.set(event.x+dx*5*time/.70,group.position.y,event.z+dz*5*time/.70);P(group,1-time/.70);});
      }else{
        for(let i=0;i<3;i++){
          const trail=s(new t.TorusGeometry(.8,.04,5,24),"#fff0aa",.7);
          trail.rotation.x=Math.PI/2;trail.position.set(-dx*i,.25,-dz*i);group.add(trail);
        }
        h(group,.45,time=>{P(group,1-time/.45);});
      }
    }
    function R(l){
      if(l.unknownOrigin||l.sceneryOnly)return;
      if(l.type==="summoner"){
        const id=l.spellId,ink=l.color,at=me(l.x,l.z),group=new t.Group();
        group.position.set(l.x,at+.03,l.z);
        const stroke=arr=>group.add(F(arr.map(v=>new t.Vector3(...v)),ink,.027));
        if(id==="flash"){
          const x=l.fromX-l.x,z=l.fromZ-l.z,y=me(l.fromX,l.fromZ)-at;
          X(l.fromX,l.fromZ,.64,ink,.28,.82,.065);
          for(const n of [-1,1])stroke([[x,y+.35,z],[x*.70+n*.11,.59+y*.70,z*.70],[x*.38-n*.10,.41+y*.38,z*.38],[0,.60,0]]);
        }else if(id==="smite"||id==="execute"||id==="disrupt"){
          for(const n of [-1,1])stroke([[n*.52,2.35,.04],[n*.12,1.18,.12],[n*.26,1.24,0],[0,.12,-.04]]);
        }else{
          for(const n of [-1,1]){
            const arc=[];for(let j=0;j<=8;j++){const a=j*.26+(n<0?Math.PI:0);arc.push([Math.cos(a)*(.54-j*.021),.12+j*.13,Math.sin(a)*(.54-j*.021)]);}
            stroke(arc);
          }
        }
        X(l.x,l.z,id==="stun"?2.85:id==="heal"?2.15:.88,ink,.53,.72,.054);
        h(group,.51,age=>{group.position.y=at+.03+.23*age;P(group,Math.max(0,1-age/.51));});
        return;
      }

      if(l.type==="skill"&&l.skill===1&&(l.hero===0||l.hero===3))dashAfterimage(l);
      if((l.hero===4||l.hero===1)&&(l.type==="skill"||l.type==="burst"))return;
      if(l.type==="warning"&&l.sourceKind!=="tower"){let m=rt(l);X(l.x,l.z,l.radius||.9,m.color,m.duration,m.opacity,m.width)}l.type==="burst"&&l.shape!=="line"&&X(l.x,l.z,Math.min(1.18,l.radius||1),l.team===1?"#e79b8b":"#a7d8cc",.15,.28,.043),(l.type==="level"||l.type==="respawn")&&X(l.x,l.z,1.2,"#f9df85",.6)}return{setBudget(l){for(i=Math.max(8,Math.min(64,l));a.length>i;)f(a.shift().g)},consume(l){for(let m of l)m.id>o&&(R(m),o=m.id)},update(l){for(let m=a.length-1;m>=0;m--){let v=a[m];v.t+=l,v.update?.(v.t),v.g.userData.surface&&(v.g.position.y=me(v.g.position.x,v.g.position.z)),v.t>=v.d&&(f(v.g),a.splice(m,1))}},reset(){for(let l of a)f(l.g);a.length=0;o=0;clearRings()},dispose(){this.reset();ghosts.dispose()},get count(){return a.length}}}var ct=[{name:"\u9AD8",shadow:1024,fx:64},{name:"\u5747\u8861",shadow:0,fx:40},{name:"\u7701\u7535",shadow:0,fx:24}],dt=t=>1-Math.exp(-3.7*Math.max(0,t));function ft(){let t=[];return{sample(e){Number.isFinite(e)&&e>0&&e<1&&(t.push(e*1e3),t.length>180&&t.shift())},read(){if(!t.length)return{fps:0,p95:0};let e=[...t].sort((a,o)=>a-o);return{fps:1e3/(t.reduce((a,o)=>a+o,0)/t.length),p95:e[Math.floor((e.length-1)*.95)]}}}}var Ne=["\u9E23\u4EBA","机器猫","\u4E94\u6761","\u609F\u7A7A","\u8DEF\u98DE","柯南","奥特曼"];function pt(t,initialTier){const light=riverLight(C);let e=new C.WebGLRenderer({canvas:t,antialias:true,stencil:true,powerPreference:"default"});e.shadowMap.enabled=!0,e.shadowMap.type=C.PCFShadowMap,e.toneMapping=C.ACESFilmicToneMapping,e.toneMappingExposure=1.18;let n=new C.Scene;const lighting=battleLight(C,me);n.userData.battleLight=lighting;n.background=new C.Color("#142b3e"),n.fog=new C.Fog("#142b3e",45,92);let a=new C.PerspectiveCamera(41,1,.1,150);a.position.set(0,14.1,12.1),a.lookAt(0,0,0),n.add(new C.HemisphereLight(0xc8d9ec,0x403b40,1.52));let o=new C.DirectionalLight(16768432,3.1);o.position.set(-13,30,10),o.castShadow=!0,o.shadow.mapSize.set(1024,1024),Object.assign(o.shadow.camera,{left:-35,right:35,top:30,bottom:-30}),o.shadow.bias=-.001,n.add(o,o.target);const fitSun=fieldSun(C,o,extent);let i=new C.DirectionalLight(0x8bbadf,1.19);i.position.set(10,7,-18),n.add(i);let r=new Map;function s(d,x=0){let c=d+":"+x;return r.has(c)||r.set(c,new C.MeshStandardMaterial({color:d,roughness:x?.32:.78,metalness:x})),r.get(c)}function f(d,x,c,M,k,y,I,g,S=0){let H=new C.Mesh(new C.BoxGeometry(y,I,g),s(x));return H.position.set(c,M,k),H.rotation.y=S,H.castShadow=!0,H.receiveShadow=!0,d.add(H),H}function h(d,x,c,M,k,y,I=1,g=1,S=1){let H=new C.Mesh(new C.SphereGeometry(y,12,9),s(x));return H.position.set(c,M,k),H.scale.set(I,g,S),H.castShadow=!0,d.add(H),H}function P(d,x,c,M,k,y,I,g=6){let S=new C.Mesh(new C.ConeGeometry(y,I,g),s(x));return S.position.set(c,M,k),S.castShadow=!0,d.add(S),S}function F(d,x,c,M,k,y,I){let g=new C.Mesh(new C.CylinderGeometry(y,y,I,12),s(x));return g.position.set(c,M,k),g.castShadow=!0,g.receiveShadow=!0,d.add(g),g}let X=new C.Group;n.add(X);const arch=architectureArt(C),bridge=riverBridge(C,arch,lighting),banks=riverBanks(C,arch);n.add(bridge,banks);const bankDetails=estuaryStonework(C);n.add(bankDetails);const hasSceneryStencil=Boolean(e.getContext().getContextAttributes()?.stencil);
  const grove=estuaryGarden(C,lighting,hasSceneryStencil);n.add(grove);
  for(const h of homes){F(X,"#979979",h.x,floorHeight(h.x,h.z)-.16,h.z,2.23,.24);}
let z=new Map;for(let d of[...X.children]){if(!d.isMesh)continue;d.updateMatrix();let x=d.material.uuid;z.has(x)||z.set(x,[]),z.get(x).push(d)}for(let d of z.values()){if(d.length<2)continue;let x=[],c=[];for(let y of d){let I=y.geometry.index?y.geometry.toNonIndexed():y.geometry.clone();I.applyMatrix4(y.matrix),x.push(...I.attributes.position.array),c.push(...I.attributes.normal.array),I.dispose(),y.geometry.dispose(),X.remove(y)}let M=new C.BufferGeometry;M.setAttribute("position",new C.Float32BufferAttribute(x,3)),M.setAttribute("normal",new C.Float32BufferAttribute(c,3));let k=new C.Mesh(M,d[0].material);k.castShadow=!0,k.receiveShadow=!0,X.add(k)}const paintedGround=estuaryFloor(C,n,lighting), cameraGoal=new C.Vector3, cameraAim=new C.Vector3;const footprint=cameraFootprint(C,a);let scout=null,snapScout=false;let wide=false,viewReady=false,quality=initialTier,screenWidth=0,screenHeight=0;const protectMap=mapSight(C,document.getElementById("mapPanel"),me);const readouts=document.getElementById("battle-readouts"),frameBudget=fieldFrameBudget();let displayDensity=1;
        const gl=e.getContext(),glSamples=gl.getParameter(gl.SAMPLES),maxAnisotropy=e.capabilities.getMaxAnisotropy();
        function filterField(tier){
          const amount=Math.max(1,Math.min(maxAnisotropy,[4,2,1][tier]));
          paintedGround.filter(amount);arch.filter(amount);
          if(sharedFaceSheet&&sharedFaceSheet.anisotropy!==amount){
            sharedFaceSheet.anisotropy=amount;sharedFaceSheet.needsUpdate=true;
          }
        }
        function sizeField(){
          const w=Math.max(1,t.clientWidth),h=Math.max(1,t.clientHeight);
          const device=window.devicePixelRatio||1;
          if(w!==screenWidth||h!==screenHeight||device!==displayDensity)frameBudget.viewportChanged();
          displayDensity=device;
          const ratio=fieldDensity(quality,w,h,device,frameBudget.scale);
          if(screenWidth!==w||screenHeight!==h||e.getPixelRatio()!==ratio){
            e.setDrawingBufferSize(w,h,ratio);
            screenWidth=w;screenHeight=h;a.aspect=w/h;a.updateProjectionMatrix();
          }
        }
const waveBatches=makeWaveBatches(C,n,me,grove.userData.markFighter),healthBars=unitBars(C,n);
          const riverClip=new C.Frustum,riverProjection=new C.Matrix4,riverSphere=new C.Sphere(new C.Vector3,2.5);
          const soldierVisible=(x,z)=>{riverSphere.center.set(x,me(x,z)+.8,z);return riverClip.intersectsSphere(riverSphere)};
const figureSphere=new C.Sphere(new C.Vector3(),4);
        function withinShot(unit){
          figureSphere.radius=unit.kind==="hero"?4.4:unit.kind==="camp"?2.05:6.1;
          figureSphere.center.set(unit.x,me(unit.x,unit.z)+1.45,unit.z);
          return riverClip.intersectsSphere(figureSphere);
        }
        const contact=contactShadows(C,n,markSurface,id=>G.get(id));
        const keepShade=keepFloorShadows(C,n,markSurface,arch.keepRelief);
        let aiming=null,afterCast=null;
        const aimMark=aimOverlay(C,n,markSurface,walkableFaces),picker=new C.Raycaster(),floor=new C.Plane(new C.Vector3(0,1,0),0);
        const ndc=new C.Vector2(),groundHit=new C.Vector3(),clickPoint=new C.Vector3();
        function pickUnit(cx,cy,units,team,allowed){
          const box=t.getBoundingClientRect();let best=null,score=Infinity;
          for(const u of units){
            if(u.team===team||!O(u)||!allowed(u))continue;
            const foot=me(u.x,u.z),h=u.kind==="hero"?2:u.kind==="minion"?1.23:u.kind==="camp"?(u.species==="stag"?2.12:1.32):u.kind==="keeper"?1.38:u.kind==="core"?3.5:2.8;
            clickPoint.set(u.x,foot+h*.49,u.z).project(a);if(Math.abs(clickPoint.x)>1.09||Math.abs(clickPoint.y)>1.09||clickPoint.z>1)continue;
            const x=box.left+(clickPoint.x*.5+.5)*box.width,y=box.top+(.5-clickPoint.y*.5)*box.height;
            clickPoint.set(u.x+Math.max(.41,u.radius),foot+h*.49,u.z).project(a);
            const w=Math.max(8,Math.abs(box.left+(clickPoint.x*.5+.5)*box.width-x));
            clickPoint.set(u.x,foot+.1,u.z).project(a);const hPx=Math.max(9,Math.abs(box.top+(.5-clickPoint.y*.5)*box.height-y)+4);
            const d=((cx-x)/(w+4))**2+((cy-y)/hPx)**2;
            if(d<=1&&d<score){score=d;best=u;}
          }return best;
        }
        const pickCrossing=crossingPicker(C,walkableFaces);
        function groundAt(x,y){
          const box=t.getBoundingClientRect();
          if(!box.width||!box.height)return null;
          ndc.set((x-box.left)/box.width*2-1,1-(y-box.top)/box.height*2);
          picker.setFromCamera(ndc,a);floor.constant=0;
          if(!picker.ray.intersectPlane(floor,groundHit))return null;
          if(Math.abs(groundHit.x)<9&&Math.abs(groundHit.z)<9&&pickCrossing(picker.ray,groundHit))return {x:groundHit.x,z:groundHit.z};
          floor.constant=-me(groundHit.x,groundHit.z);
          return picker.ray.intersectPlane(floor,groundHit)?{x:groundHit.x,z:groundHit.z}:null;
        }let G=new Map,l=0,m=st(C,n);const bladeTrails=combatStrokes(C,n,markSurface),bolts=fieldProjectiles(C,n,me,light.object),sparks=contactSparks(C,n,me),readActors=[];function hideNamedHitPlate(id,camera,width,height,box){
  const model=G.get(id);
  if(!model?.identity)return false;
  model.identity.suppressName();
  return healthBars.projectHero(model.g,camera,width,height,box);
}
const feedback=playerFeedback(C,n,me,ce,hideNamedHitPlate,markSurface);
function visibleMuzzle(id){const model=G.get(id);return model?.g.visible?(model.muzzle||model.castPalm):null;}
function visibleHand(id){const model=G.get(id);return model?.g.visible?(model.muzzle||model.castPalm||model.effectPalm):null;}
const aura=arcEmission(C,n,markSurface),ribbons=spellRibbons(C,n,markSurface,visibleHand),ki=kiFlight(C,n,markSurface,visibleMuzzle),lineWarnings=directionalSignals(C,n,Je,walkableFaces),towerZones=towerBoundaries(C,n,walkableFaces);
const huntForms=new Map();
function clearHuntForms(){for(const geometry of huntForms.values())geometry.dispose();huntForms.clear();}
const gadgets=gadgetEffects(C,n,me,visibleMuzzle);
function markSurface(x,z){return bridge.userData.deckY(x,z,paintedGround.groundY(x,z));}
function walkableFaces(x0,z0,x1,z1,visit){
  paintedGround.visitTops(x0,z0,x1,z1,visit);bridge.userData.visitDeck(x0,z0,x1,z1,visit);
}
const selfFeet=fieldFootmark(C,n,false),lockedFeet=fieldFootmark(C,n,true),visibleBodies=[];
        function v(d){d.keep?.dispose();d.disposeSkin?.();d.areaWindup?.dispose(),d.identity?.dispose(),n.remove(d.g),d.g.traverse(x=>{x.geometry&&!x.geometry.userData.sharedStudy&&!x.geometry.userData.huntShared&&!x.geometry.userData.keepShared&&x.geometry.dispose(),x.material&&!Array.from(r.values()).includes(x.material)&&x.material.dispose()})}function E(d,x=!1){let c;if(d.kind==="hero")c=Fe(C,d.hero??d.index??0,d.team,d.hero===4?markSurface:me),c.teamRing.visible=false,(d.hero===0||d.hero===2)&&(c.areaWindup=ot(C,n,markSurface));else if(d.kind==="camp")c=huntingBeast(C,d.species,me,huntForms);else if(d.kind==="keeper")c=keeperFigure(C,me,markSurface);else{let I=new C.Group;const keep=makeRiverKeep(C,I,d.team,d.kind==="core",d.tier??0,arch,hasSceneryStencil);
 if(d.kind==="tower")I.scale.setScalar([.87,1.0,1.07][d.tier]||1);c={g:I,keep},d.kind==="core"&&(c.siege=at(C,I,d.team))}
  if(d.kind==="hero"&&hasStudy(d.hero)){
    const shape=availableStudy(d.hero,false);
    if(shape)fitStudy(C,c,shape);
    else loadStudy(C,d.hero,false).then(result=>{
      if(G.get(d.id)!==c||!c.g.parent)return;
      fitStudy(C,c,result);collectImpactMaterials(c);
    }).catch(()=>{});
  }
  if(d.kind==="hero"||d.kind==="camp"||d.kind==="keeper")grove.userData.markFighter(c.g);
  if(d.kind==="hero"){let I=d.hero===6?guestBarrier(C):new C.Mesh(new C.SphereGeometry(.95,16,10),new C.MeshBasicMaterial({color:d.hero===2?"#a2a1ff":"#92efff",wireframe:!0,transparent:!0,opacity:.18,depthWrite:!1}));I.position.y=1.15,I.scale.y=1.35,c.g.add(I),c.shield=I}return d.kind==="hero"&&(c.identity=heroTag(readouts,Ne[d.hero],d.team,x)),light.tree(c.g),n.add(c.g),G.set(d.id,c),collectImpactMaterials(c),c}function collectImpactMaterials(model){
  const unique=new Set();model.g.traverse(node=>{
    if(!node.isMesh)return;const materials=Array.isArray(node.material)?node.material:[node.material];
    for(const m of materials)if(m?.userData?.impactUniform){m.userData.spellField=lighting;unique.add(m);}
  });
  model.impactMaterials=[...unique].map(m=>({m,base:m.color.clone(),emit:m.emissive?.clone()}));
}
function shadeImpact(model,unit,time,playerId){
  const u=time-(unit.lastImpactTime??-10),emphasis=unit.impactOrigin===playerId?1:unit.id===playerId?.68:.19;
  const power=u>=0&&u<.155?emphasis*(1-u/.155)**1.35:0;
  if(!power&&!model.oldImpact)return;
  for(const {m,base,emit} of model.impactMaterials){
    m.userData.impactUniform.value=power;m.userData.fieldContact.value.set(unit.impactX||0,.6,unit.impactZ||0).normalize();
    if(emit)m.emissive.copy(emit).addScalar(.13*power);
  }
  model.oldImpact=power;
}
function displayHeading(model,unit,dt){
          const desired=unit.action?.face??(model.walkWeight>.25&&unit.attackT<=0?unit.walkFacing:null)??unit.face??0;
          if(!Number.isFinite(model.heading)||unit.dead)model.heading=desired;
          else{
            const delta=Math.atan2(Math.sin(desired-model.heading),Math.cos(desired-model.heading));
            const step=Math.min(.05,Math.max(0,dt)),limit=(unit.action?12:8.5)*step;
            model.heading+=Math.max(-limit,Math.min(limit,delta*(1-Math.exp(-(unit.action?22:15)*step))));
          }
          return model.heading;
        }
        let V=new Map;return{renderer:e,restoreFieldSize(){screenWidth=0;sizeField();},pickUnit,markPoint(x,z,enemy,time){feedback.point(x,z,enemy,time);},showAim(view){aiming=view;aimMark.show(view);},
        trackAim(view,until){afterCast={view,until};},
        clearAim(){aiming=afterCast=null;aimMark.show(null);},groundAt,footprint,viewCentre(){return viewReady?{x:cameraAim.x,z:cameraAim.z}:null;},
        survey(point,snap=false){scout=point;snapScout=snap;if(point)wide=false;},
        toggleView(){wide=!wide;return wide},setQuality(d){let x=ct[d];quality=d;waveBatches.setTier(d);frameBudget.reset();light.tier(d);light.tree(n);return fieldShadowBudget(e,o,x.shadow),paintedGround.setTier(d),bridge.userData.setTier(d),filterField(d),m.setBudget(x.fx),n.traverse(c=>{c.material&&(c.material.needsUpdate=!0)}),this.resize(),x.name},prepareGround(){return Promise.all([paintedGround.start(),grove.userData.start(),arch.start(),waveBatches.start()]);},stats(){return{calls:e.info.render.calls,triangles:e.info.render.triangles,effects:m.count,width:gl.drawingBufferWidth,height:gl.drawingBufferHeight,ratio:e.getPixelRatio(),samples:glSamples}},render(battle,x){
          const d=observedBattle(battle,0);
          paintedGround.see(sightField(d,0));
          const k=d.units.find(g=>g.id===d.playerId);if(afterCast&&afterCast.until<=d.time)afterCast=null;
        const saved=k?.wardLink?.until>d.time?d.units.find(u=>u.id===k.wardLink.target&&O(u)):null;
        const committed=k?.action?.target!=null?d.units.find(u=>u.id===k.action.target&&O(u)):null;
        const marked=k?markedLaneUnit(d,k):null,nearMark=marked&&inBasicReach(k,marked)?marked:null;
        const lock=k?.action?.kind==="attack"?committed:(saved||nearMark||committed);
        const predicted=!lock&&k&&O(k)&&!k.action&&d.playerBasicTargetId!=null?d.units.find(u=>u.id===d.playerBasicTargetId&&O(u)):null;
        const indicated=lock||(predicted&&inBasicReach(k,predicted)?predicted:null);
        readActors.length=0;
        if(k&&!k.dead)readActors.push(k);
        if(lock&&O(lock)&&(lock.kind==="hero"||lock.kind==="minion"||lock.kind==="camp")&&visibleTo(d,k?.team??0,lock))readActors.push(lock);
        let nearestFoe=null,foeDistance=81;
        if(k&&!k.dead)for(const u of d.units){
          if(u.team===k.team||u.dead||u.hp<=0||(u.kind!=="hero"&&u.kind!=="minion"&&u.kind!=="camp"))continue;
          const distance=(u.x-k.x)**2+(u.z-k.z)**2;
          if(distance>121||!visibleTo(d,k.team,u))continue;
          if(u.kind==="hero"&&distance<foeDistance){nearestFoe=u;foeDistance=distance;}
          if(u.impactOrigin===k.id&&d.time-u.lastImpactTime<=.75&&u!==lock&&readActors.length<5)readActors.push(u);
        }
        if(nearestFoe&&!readActors.includes(nearestFoe))readActors.push(nearestFoe);
        const focus=lock?.team!==k?.team&&readActors.includes(lock)?lock:nearestFoe;
        const sight=aiming||afterCast?.view;const base=fieldCamera(k,a.aspect,wide,focus);
        const frame=scout?{x:scout.x,z:scout.z,height:base.height,back:base.back}:castingView(base,a.aspect,sight);cameraGoal.set(frame.x,frame.height,frame.z+frame.back);
        const blend=viewReady&&!snapScout?1-Math.exp(-(scout?38:sight&&a.aspect<.88?16:9)*Math.max(0,x)):1;snapScout=false;
        a.position.lerp(cameraGoal,blend);
        cameraGoal.set(frame.x,0,frame.z);cameraAim.lerp(cameraGoal,blend);a.lookAt(cameraAim);
        if(k)viewReady=true;a.updateMatrixWorld();
        if(viewReady && e.shadowMap.enabled)fitSun(a);

          if(viewReady){riverClip.setFromProjectionMatrix(riverProjection.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse));paintedGround.cull(riverClip);bankDetails.userData.cull(riverClip);banks.userData.cull(riverClip);grove.userData.cull(riverClip);}
          waveBatches.draw(d,x,viewReady?soldierVisible:null);let c=new Set;const observer=d.units.find(u=>u.id===d.playerId),activeTarget=observer?.action?.target;
        let attackedBuilding=null;
        if(k)for(const u of d.units){
          if((u.kind==="tower"||u.kind==="core")&&!u.dead&&u.team!==k.team&&
              (u===lock||u.id===d.groundOrder?.id||u.impactOrigin===k.id&&d.time-u.lastImpactTime<.72)){
            attackedBuilding=u;break;
          }
        }
        if(!scout)protectMap.draw(readActors,a,screenWidth,screenHeight,d.time,attackedBuilding);
        // The non-stencil fallback gives priority to the player and the opening formation.
        if(!hasSceneryStencil&&k&&d.time<4)for(const ally of d.units){
          if(readActors.length>=3)break;
          if(ally!==k&&ally.team===k.team&&ally.kind==="hero"&&!ally.dead&&(ally.x-k.x)**2+(ally.z-k.z)**2<38&&!readActors.includes(ally))readActors.push(ally);
        }
        let companion=null,nearestFriend=36;
        if(k&&!hasSceneryStencil)for(const friend of d.units){if(friend.kind!=="hero"||friend.team!==k.team||friend.id===k.id||friend.dead)continue;
          const gap=(friend.x-k.x)**2+(friend.z-k.z)**2;if(gap<nearestFriend){nearestFriend=gap;companion=friend;}}
for(let g of d.units){if(g.kind==="minion")continue;c.add(g.id);
          const inShot=g===k||!viewReady||withinShot(g);
          let S=G.get(g.id);
          if(!S){if(!inShot&&g.action?.kind!=="skill"||g.kind==="camp"&&g.dead)continue;S=E(g,g.id===d.playerId);}
          let H=g.dead?(g.kind==="hero"?7-g.respawn:g.kind==="camp"?d.time-g.fallenAt:1/0):1/0;shadeImpact(S,g,d.time,d.playerId);if(S.g.visible=inShot&&visibleTo(d,observer?.team??0,g)&&(!g.dead&&g.hp>0||g.dead&&(g.kind==="tower"||H<.65)),S.areaWindup?.update(g),!S.g.visible)continue;S.animateKeeper?.(g,d.poseTime??d.time);S.animateBeast?.(g,d.poseTime??d.time,x);S.keep?.update(g,k,d.time,a.position,hasSceneryStencil?d.units:readActors,me,a,t,quality);S.siege&&S.siege.update(d,g);let ae=V.get(g.id)||{x:g.x,z:g.z},distance=Math.hypot(g.x-ae.x,g.z-ae.z),T=distance>.002&&distance<1.9;
        if(g.kind==="hero"){
          const cycle=actorStrides[g.hero]||1.84;
          S.stride=g.id*1.73+(g.gaitDistance??g.walkDistance??0)*2*Math.PI/cycle;
          const recent=d.time-(g.walkedAt??-1)<.075;
          const desired=recent&&!g.dead?(g.gaitScale??Math.min(1,(g.walkSpeed||0)/Math.max(1,g.speed))):0;
          const old=S.walkWeight||0;
          S.walkWeight=old+(desired-old)*(1-Math.exp(-(desired>old?19:14)*x));
        }V.set(g.id,{x:g.x,z:g.z}),S.g.position.set(g.x,me(g.x,g.z),g.z),g.id===d.playerId&&S.body&&S.g.scale.setScalar(1.02),S.identity&&(S.identity.wanted=!g.dead&&(g.id===d.playerId||g.action?.phase==="windup"||g.id===activeTarget||observer&&g.team!==observer.team&&g.hero===observer.hero&&(g.x-observer.x)**2+(g.z-observer.z)**2<=49||d.time<(S.playerHitUntil??0))),S.shield&&(S.shield.visible=!g.dead&&g.shield>0,S.shield.rotation.y=d.time*.7,S.shield.visible&&S.shield.material.uniforms?.clock&&(S.shield.material.uniforms.clock.value=d.time)),S.hip&&(S.body.rotation.y=g.face||0,S.animate&&S.animate(d.poseTime??d.time,T,g.attackT,g.hero===1?(g.action?.face??g.face??0):displayHeading(S,g,x),g.action,S.stride,S.walkWeight,g,d.time,g===k&&aiming?.key==="q"?aiming.target:null),S.animate&&presentHero(C,S,d.poseTime??d.time,g.action),S.hitT=Math.max(0,(S.hitT||0)-x),S.body.position.y=g.dead?-H*.45:g.skating?.108:0,S.body.rotation.z=g.dead?-Math.min(1,H/.6)*Math.PI/2:S.hitT?Math.sin(S.hitT*30)*.08*(S.hitSign||1):0)}for(const [id,model] of G){
          if(c.has(id))continue;
          V.delete(id);
          if(d.inFog.has(id)){
            model.g.visible=false;
            if(model.areaWindup)model.areaWindup.group.visible=false;
          }else{v(model);G.delete(id);}
        }for(let g of d.events||[])if(g.id>l){if(g.type==="hit"){let S=G.get(g.target);S&&(S.hitT=.15,S.hitSign=Math.sign(g.directionX)||1,g.source===d.playerId&&(S.playerHitUntil=d.time+.45))}l=g.id}m.consume(d.events||[]),m.update(x);const playerBody=k&&!k.dead&&withinShot(k)?selfFeet.userData.shieldPose(G.get(k.id),k.hero===1,a,t):null;visibleBodies.length=0;
        for(const unit of d.units){
          if(unit.kind!=="hero"||unit.dead||unit.id===d.playerId)continue;
          const model=G.get(unit.id);if(!model?.g.visible)continue;
          const box=model.hudBodyBox||(model.hudBodyBox={});
          if(selfFeet.userData.actorBox(model,unit.hero,a,t,box))visibleBodies.push(box);
        }
        waveBatches.protect(playerBody,t);
        healthBars.draw(d.units,G,d.playerId,d.time,a,screenWidth,screenHeight,d.level,playerBody,visibleBodies,displayDensity);
        feedback.draw(d,a,screenWidth,screenHeight,healthBars.reserved,playerBody,visibleBodies);
        for(const model of G.values())model.identity?.paint();
        gadgets.draw(d);lineWarnings.draw(d.units,viewReady?riverClip:null);towerZones.draw(d,k,viewReady?riverClip:null);ribbons.draw(d);ki.draw(d);bolts.draw(d.projectiles,viewReady?riverClip:null,d.units,visibleMuzzle);aura.draw(d,visibleHand,ki.pointOf,bolts.pointOf,viewReady?riverClip:null);lighting.update(d,scout||k||{x:0,z:0},visibleHand,ki.pointOf,bolts.pointOf);bladeTrails.draw(d,visibleHand);sparks.draw(d);contact.update(d,quality!==0,viewReady?withinShot:null);
        keepShade.update(d,viewReady?withinShot:null,quality===0,u=>visibleTo(d,0,u));
        if(k){
          const uniforms=selfFeet.material.uniforms,yaw=G.get(k.id)?.body?.rotation.y??k.face??0;
          uniforms.heading.value.set(Math.sin(yaw),Math.cos(yaw));
          uniforms.time.value=d.time;
          uniforms.accent.value=k.hero===3&&k.plantTime>=.8&&(k.nextKi||0)<=d.time?1:0;
        }
        if(hasSceneryStencil)grove.userData.sight(d.units,a);
        else grove.userData.sight(d.units,a,t,k,lock||d.units.find(u=>u.id===activeTarget),companion);
        lockedFeet.material.uniforms.accent.value=indicated&&indicated===saved?1:0;
for(const [ring,unit] of [[selfFeet,k],[lockedFeet,indicated]]){ring.visible=!!unit&&O(unit)&&visibleTo(d,k?.team??0,unit);if(ring.visible){ring.userData.place(unit.x,unit.z,unit.kind==="tower"||unit.kind==="core"?unit.radius:1,markSurface);}}
if(d.time>0){paintedGround.start();grove.userData.start();paintedGround.tick(d.time,quality);grove.userData.tick(d.time,quality);}
        if(frameBudget.sample(performance.now(),d.time>0&&!d.result&&x>0,quality,e.info.render))sizeField();
        e.render(n,a)},resize:sizeField,dispose(){for(const model of G.values())v(model);G.clear();clearHuntForms();protectMap.dispose();for(const ring of [selfFeet,lockedFeet]){ring.removeFromParent();ring.geometry.dispose();ring.material.dispose();}bolts.dispose();aura.dispose();ribbons.dispose();ki.dispose();lineWarnings.dispose();towerZones.dispose();bladeTrails.dispose();sparks.dispose();gadgets.dispose();feedback.dispose();aimMark.dispose();m.dispose();contact.dispose();keepShade.dispose();n.remove(bankDetails);bankDetails.geometry.dispose();bankDetails.material.dispose();waveBatches.dispose();healthBars.dispose();n.remove(grove);grove.userData.close();grove.geometry.dispose();grove.material.dispose();bridge.removeFromParent();bridge.geometry.dispose();bridge.userData.disposeMaterials();banks.removeFromParent();banks.geometry.dispose();banks.material.dispose();arch.dispose();paintedGround.dispose();e.dispose()},reset(){scout=null;snapScout=wide=false;protectMap.reset();gadgets.clear();feedback.reset();waveBatches.reset();healthBars.reset();viewReady=false;for(let d of G.values())v(d);G.clear();clearHuntForms();bolts.reset();ribbons.reset();ki.reset();lineWarnings.reset();towerZones.reset();bladeTrails.reset();sparks.reset();lighting.reset();m.reset(),l=0,V.clear()}}}// A hit on the listener points back to its visible source. An outgoing hit belongs at its target.
function fieldContact(match,listener,event){
  const incoming=event.target===listener.id,outgoing=event.source===listener.id;
  if(!incoming&&!outgoing&&(event.x-listener.x)**2+(event.z-listener.z)**2>=7.5**2)return null;
  const unitId=incoming?event.source:event.target;
  const other=match.units.find(unit=>unit.id===unitId);
  // A defeated minion is removed in the same simulation step as its hit and death events.
  const seen=!event.unknownOrigin&&(other?!other.sceneryOnly&&visibleTo(match,listener.team,other):!incoming&&event.targetKind==="minion");
  if(!seen)return incoming?{pan:0,gain:1,cutoff:0,tower:false}:null;
  // The simulation's fromX/fromZ can point to the last few centimetres of a projectile's flight.
  const fromX=incoming?other.x:(event.targetX??event.x);
  const fromZ=incoming?other.z:(event.targetZ??event.z);
  const dx=fromX-listener.x,dz=fromZ-listener.z,distance=Math.hypot(dx,dz);
  if(!Number.isFinite(distance)||(!incoming&&!outgoing&&distance>=7.5))return null;
  const far=Math.min(1,Math.max(0,(distance-2)/7));
  const personal=incoming||outgoing;
  return {
    pan:Math.max(-.82,Math.min(.82,dx/7)),
    gain:1-far*(personal?.29:.62),
    cutoff:far>.2?13000*Math.pow(.145,far):0,
    tower:incoming&&event.sourceKind==="tower"
  };
}
function hearContact(sound,match,listener,event){
  const space=fieldContact(match,listener,event);
  if(!space)return;
  const fired=event.source===listener.id;
  const cannon=event.gadget==="air"&&fired?(event.cannonHeadline===false?"secondary":"primary"):"";
  sound.hit(event.type,fired||event.target===listener.id,event.targetKind,event.sourceKind,cannon,space,event.hero);
}
function mt({createContext:t=()=>new AudioContext,schedule:e=setInterval,cancel:n=clearInterval,previewOnly=false}={}){let a,o,i,r,s=!1,f,h=0,P=!1,F=0,z=new Map,G=new Map,R={music:6,hit:3,death:2,charge:2,skill:5,receipt:2},l=16;function disconnectVoice(voice){
  if(voice.disconnected)return;
  voice.disconnected=true;
  voice.osc.disconnect();
  voice.gain.disconnect();
  voice.filter?.disconnect();
  voice.panner?.disconnect();
}
function m(voice,stop=false){
  z.delete(voice.id);
  if(stop){
    try{voice.osc.stop(a.currentTime);}catch{}
  }
  disconnectVoice(voice);
}
function lowerPriority(a,b){
  return !b||a.priority<b.priority||(a.priority===b.priority&&a.start<b.start);
}
function makeRoom(group,priority,now){
  let count=0,inGroup=null,overall=null;
  for(const voice of z.values()){
    if(voice.end<=now){m(voice);continue;}
    if(lowerPriority(voice,overall))overall=voice;
    if(voice.group!==group)continue;
    count++;
    if(lowerPriority(voice,inGroup))inGroup=voice;
  }
  const victim=count>=(R[group]||3)?inGroup:z.size>=l?overall:null;
  if(!victim)return true;
  if(victim.priority>priority)return false;
  m(victim,true);
  return true;
}
let musicOn=true,effectsOn=true;
try{
  musicOn=globalThis.localStorage?.getItem("crossroads-score")!=="off";
  effectsOn=globalThis.localStorage?.getItem("crossroads-effects")!=="off";
}catch{}
if(previewOnly)musicOn=false;
function v(hz,duration,type,level,group,priority,delay=0,endHz=0,space=null){
  if(!a||!s||P||!(group==="music"?musicOn:effectsOn)||!makeRoom(group,priority,a.currentTime))return false;
  const now=a.currentTime,start=now+delay,end=start+duration+.02;
  const air=type==="air"||type==="breath",osc=air?a.createBufferSource():a.createOscillator();
  if(air)osc.buffer=pressureSound();
  else{
    osc.type=type;osc.frequency.setValueAtTime(hz,start);
    if(endHz>0)osc.frequency.exponentialRampToValueAtTime(endHz,start+duration*.85);
  }
  const gain=a.createGain();
  gain.gain.setValueAtTime(.001,start);
  const peak=Math.max(.002,level*(space?.gain??1));
  const attack=group==="hit"?.0035:group==="charge"?.025:.010;
  gain.gain.exponentialRampToValueAtTime(peak,start+attack);
  gain.gain.exponentialRampToValueAtTime(.001,start+duration);
  osc.connect(gain);
  let output=gain,filter=null,panner=null;
  if(type==="breath"){
    filter=a.createBiquadFilter();filter.type="bandpass";filter.Q.value=.79;
    const opening=Math.min(hz,space?.cutoff||16000);
    filter.frequency.setValueAtTime(opening,start);
    filter.frequency.exponentialRampToValueAtTime(Math.max(65,Math.min(endHz||hz,space?.cutoff||16000)),start+duration);
    output.connect(filter);output=filter;
  }else if(space?.cutoff&&typeof a.createBiquadFilter==="function"){
    filter=a.createBiquadFilter();filter.type="lowpass";
    filter.frequency.setValueAtTime(space.cutoff,start);
    filter.Q.setValueAtTime(.65,start);output.connect(filter);output=filter;
  }
  if(space&&Math.abs(space.pan)>.035&&typeof a.createStereoPanner==="function"){
    panner=a.createStereoPanner();panner.pan.setValueAtTime(space.pan,start);
    output.connect(panner);output=panner;
  }
  output.connect(group==="music"?i:r.out(group,priority));
  const voice={id:++F,osc,gain,filter,panner,group,priority,start,end};
  z.set(voice.id,voice);
  osc.onended=()=>{z.delete(voice.id);disconnectVoice(voice);};
  osc.start(start);osc.stop(end);
  return true;
}
function E(c,M){if(!a||!s||P)return!1;let k=a.currentTime;return k-(G.get(c)??-100)<M?!1:(G.set(c,k),!0)}const score=stageScore();
let pressure=0,nearby=0,contactUntil=-1,fallen=false,airBuffer=null,previousTick=null,orchestration="行军";
function resetScore(){score.reset();h=0;pressure=nearby=0;contactUntil=-1;fallen=false;previousTick=null;orchestration="行军";}
function observeField(match){
  if(!a||!s||P)return;
  const actor=match.units.find(u=>u.id===match.playerId);
  if(!actor)return;
  const dead=actor.dead||actor.hp<=0;
  fallen=dead;nearby=0;
  if(fallen){contactUntil=-1;return;}
  for(const unit of match.units){
    if(unit.kind!=="hero"||unit.team===actor.team||unit.dead||unit.hp<=0)continue;
    const dx=unit.x-actor.x,dz=unit.z-actor.z,r2=dx*dx+dz*dz;
    if(r2<100&&visibleTo(match,actor.team,unit))nearby=Math.max(nearby,.74*Math.min(1,(10-Math.sqrt(r2))/4));
  }
}
function pressureSound(){
  if(airBuffer)return airBuffer;
  const frames=Math.ceil(a.sampleRate*.48);
  airBuffer=a.createBuffer(1,frames,a.sampleRate);
  const samples=airBuffer.getChannelData(0);
  let seed=907,soft=0,low=0;
  for(let j=0;j<frames;j++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const white=seed/2147483648-1;
    soft+=.37*(white-soft);low+=.051*(soft-low);
    samples[j]=(soft-low)*1.8;
  }
  return airBuffer;
}
function d(){
  if(!a||!s||P||!musicOn)return;
  const now=a.currentTime,dt=previousTick==null?.12:Math.max(0,Math.min(.5,now-previousTick));previousTick=now;
  const target=fallen?0:Math.max(nearby,now<contactUntil?1:0);
  pressure+=(target-pressure)*(1-Math.exp(-dt/(target>pressure?.24:1.7)));
  orchestration=fallen?"阵亡":pressure>.32?"交锋":"行军";
  score.mix(pressure,fallen);h++;
}
function x(){if(a)o.gain.setTargetAtTime(s&&!P?.77:0,a.currentTime,.035)}
let wantedClock="",clockBusy=false;
        function refreshClock(){
          const active=!!a&&s&&!P&&(musicOn||effectsOn);
          if(a)score.enable(a,i,active&&musicOn);
          if(active&&musicOn){if(f==null){d();f=e(d,160);}}
          else{
            if(f!=null)n(f);f=null;
            for(const voice of [...z.values()])if(!active||voice.group==="music")m(voice,true);
            previousTick=null;if(!active)G.clear();
          }
          x();
          if(!a)return;
          wantedClock=active?"running":"suspended";
          if(clockBusy||a.state===wantedClock||a.state==="closed")return;
          const desired=wantedClock,method=active?"resume":"suspend";
          if(typeof a[method]!=="function")return;
          clockBusy=true;
          try{Promise.resolve(a[method]()).catch(()=>{}).finally(()=>{
            clockBusy=false;if(wantedClock!==desired)refreshClock();
          });}catch{clockBusy=false;}
        }
        return{observeField,start(){resetScore();if(!a){try{a=t();o=a.createGain();i=a.createGain();r=effectsDesk(a,o);i.connect(o);o.connect(a.destination)}catch{a=null;return}}s=true;P=false;refreshClock();return musicOn},
        toggle(){musicOn=!musicOn;try{globalThis.localStorage?.setItem("crossroads-score",musicOn?"on":"off");}catch{}
          refreshClock();return musicOn},
        effects(){effectsOn=!effectsOn;try{globalThis.localStorage?.setItem("crossroads-effects",effectsOn?"on":"off");}catch{}
          if(!effectsOn)for(const voice of [...z.values()])if(voice.group!=="music")m(voice,true);
          refreshClock();return effectsOn},get effectsOn(){return effectsOn},pause(c){P=!!c;refreshClock()},skillLearned(){if(!E("study",.12))return;v(659.25,.09,"sine",.032,"receipt",3);v(987.77,.14,"sine",.037,"receipt",3,.055);},receipt(gear){if(!E(gear?"shop":"coin",.16))return;v(gear?784:1174.7,.10,"sine",.039,"receipt",3);if(gear)v(1046.5,.15,"sine",.047,"receipt",3,.065);},towerLock(space){
    if(!space?.tower||!E("tower-lock",.30))return;
    v(466,.082,"sine",.066,"hit",3,0,590,space);
    v(698,.11,"triangle",.044,"hit",3,.083,628,space);
  },hit(c,own=false,targetKind="",sourceKind="",cannonContact="",space=null,hero=-1){
  if(own&&a&&s&&!P&&(targetKind==="hero"||targetKind==="tower"||sourceKind==="tower"))
    contactUntil=Math.max(contactUntil,a.currentTime+1.45);
  if(c==="hit"&&cannonContact){
    if(cannonContact==="secondary"||!E("air-contact",.14))return;
    const actorHit=targetKind==="hero";
    v(actorHit?342:185,.11,"triangle",.079,"hit",3,.038,actorHit?154:72,space);
    if(actorHit)v(836,.068,"sine",.036,"hit",3,.052,510,space);
    return;
  }
  if(c==="hit"&&space?.tower){
    if(!E("tower-body",.12))return;
    v(588,.115,"triangle",.10,"hit",3,0,275,space);
    v(109,.16,"sine",.09,"hit",3,.03,65,space);
    return;
  }
  const death=c==="death";
  if(!E(own?"local-"+c:c,death?.15:.075))return;
  if(!death){contactFoley(v,hero,targetKind,own,space);return;}
  v(139,.18,"sine",own?.14:.055,"death",own?4:1,0,64,space);
  v(920,.12,"breath",own?.12:.05,"death",own?4:1,.035,280,space);
},support(id){if(!E("support",.16))return;const f=id==="heal"||id==="recover"?523.25:id==="smite"||id==="execute"?207.65:392;v(f,.12,"sine",.045,"receipt",3);v(f*1.5,.18,"triangle",.024,"receipt",3,.055);},windup(hero,slot){if(E("charge",.11))castFoley(v,hero,slot,true);},
skill(hero,slot){if(E("skill",.09))castFoley(v,hero,slot);},finish(won){
          s=false;
          if(f!=null)n(f);f=null;previousTick=null;
          if(a&&!P&&musicOn&&score.finish(won,refreshClock))orchestration=won?"胜利":"落幕";
          else refreshClock();
        },stop(){s=false;P=false;refreshClock()},
        dispose(){
          if(!a)return;
          s=false;P=true;
          if(f!=null)n(f);
          f=null;
          for(const voice of [...z.values()])m(voice,true);
          G.clear();
          const context=a;
          score.dispose();a=null;airBuffer=null;resetScore();
          o.disconnect();i.disconnect();r.dispose();
          if(context.state!=="closed")context.close().catch(()=>{});
        },stats(){const tracks=score.stats();return{voices:z.size+tracks.parts,limit:18,tracks,scorePressure:pressure,scoreNearby:nearby,scoreStep:h,arrangement:orchestration,musicOn,effectsOn,byGroup:Object.fromEntries(Object.keys(R).map(c=>[c,[...z.values()].filter(M=>M.group===c).length])),limits:{...R}}}}}function ut(canvas){
  const base=148,ctx=canvas.getContext('2d'),background=document.createElement('canvas');
  let res=0,scale=1;
  function fitMap(){
    const span=Math.max(canvas.clientWidth,canvas.clientHeight)||base;
    const pixels=Math.max(96,Math.min(512,Math.ceil(span*Math.min(2,window.devicePixelRatio||1))));
    if(pixels===res)return;
    res=pixels;scale=res/base;canvas.width=canvas.height=res;background.width=background.height=res;
    fieldMini(background.getContext('2d'),res,res);
  }
  fitMap();if(window.ResizeObserver)new ResizeObserver(fitMap).observe(canvas);
  window.addEventListener("resize",fitMap);
  const portrait=new Image(),faces=[];
  const iconSource=document.querySelector('.roster-window i');
  const source=iconSource&&getComputedStyle(iconSource).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/);
  portrait.onload=()=>{
    const cell=portrait.naturalWidth/ce.length,top=[.42,.43,.41,.44,.44,.46,.45],fill=[.76,.93,.72,.76,.8,.80,.80];
    for(let i=0;i<ce.length;i++){
      const face=document.createElement('canvas');face.width=face.height=24;
      const g=face.getContext('2d'),side=fill[i]*cell,left=(i+.5)*cell-side/2;
      g.beginPath();g.arc(12,12,12,0,Math.PI*2);g.clip();g.fillStyle='#233839';g.fillRect(0,0,24,24);
      g.drawImage(portrait,left,Math.max(0,portrait.naturalHeight*top[i]-side/2),side,side,0,0,24,24);faces[i]=face;
    }
  };
  if(source)portrait.src=source[1];
  const at=(x,z)=>Qe(x,z,base,base),heroes=[];
  const fog=document.createElement("canvas");
  fog.width=fog.height=extent*2+1;
  const fogPen=fog.getContext("2d"),ink=fogPen.createImageData(fog.width,fog.height);
  for(let i=0;i<ink.data.length;i+=4){ink.data[i]=12;ink.data[i+1]=25;ink.data[i+2]=38;}
  let priorField=null,priorVersion=-1;
  const phoneMap=matchMedia('(max-width:750px)'),mapPanel=canvas.closest('#mapPanel');let folded=false;
  function path(pts,fill,stroke,w=1){
    ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();
    if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}
  }
  function disc(x,y,r,fill){
    ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
  }
  function heroMark(u,self){
    const [x,y]=at(u.x,u.z),r=self?(folded?8.9:6.6):(folded?5.6:5),team=u.team?'#ef8c83':'#81d7db',tint=self?'#f3cd76':team;
    if(self){
      const a=u.face||0,dx=Math.sin(a),dz=Math.cos(a),nose=folded?8.8:6,w=folded?3.9:2.9;
      path([[x+dx*(r+nose),y+dz*(r+nose)],[x+dx*r+dz*w,y+dz*r-dx*w],[x+dx*r-dz*w,y+dz*r+dx*w]],tint,'#3e3428',.85);
    }
    disc(x,y,r+1.1,'#142d30');disc(x,y,r,tint);
    const image=faces[u.hero];if(image)ctx.drawImage(image,x-r+1.2,y-r+1.2,2*r-2.4,2*r-2.4);
    else{disc(x,y,r-1.15,'#29494c');disc(x,y,Math.max(1,r*.35),tint);}
  }
  const legend=mapPanel?.querySelector("small");
  return (match,footprint,scouting,centre)=>{
    const field=sightField(match,0);
    if(priorField!==field||priorVersion!==field.version){
      for(let i=0;i<field.values.length;i++)ink.data[i*4+3]=Math.round((255-field.values[i])*.62);
      fogPen.putImageData(ink,0,0);priorField=field;priorVersion=field.version;
    }
    const caption=scouting&&centre?(groundSeen(match,0,centre.x,centre.z)?"己方视野":"此处暂无视野"):"三路战场";
    if(legend&&legend.textContent!==caption)legend.textContent=caption;
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(background,0,0);ctx.drawImage(fog,0,0,res,res);ctx.setTransform(scale,0,0,scale,0,0);
    folded=phoneMap.matches&&!!mapPanel&&!mapPanel.classList.contains('map-expanded');
    if(footprint){
      const corners=footprint.map(p=>at(p.x,p.z));
      path(corners,scouting?'rgba(165,232,225,.14)':'rgba(222,238,222,.07)','#173535',2.5);
      path(corners,null,scouting?'#e4ffdc':'#badad1',1.2);
    }
    let player;heroes.length=0;
    for(const site of huntingGrounds){
      const [x,y]=at(site.x,site.z),r=folded?3.7:3;
      path([[x-r,y-.6],[x-r*.6,y-r],[x,y-r*.45],[x+r*.6,y-r],[x+r,y-.6],[x,y+r]],"#524735","#d3b883",.85);
    }
    for(const u of match.units){
      if(u.dead||u.hp<=0||!visibleTo(match,0,u))continue;
      const [x,y]=at(u.x,u.z),c=u.team?'#f58d85':'#82d9df';
      if(u.kind==='hero'){if(u.id===match.playerId)player=u;else heroes.push(u);continue;}
      if(u.kind==='camp'){disc(x,y,folded?2.8:2.3,u.species==='boar'?'#f6bd74':'#a3f0cd');continue;}
      if(u.kind==='keeper'){path([[x,y-3.9],[x+3.9,y],[x,y+3.9],[x-3.9,y]],'#edcc79','#4f3c26');continue;}
      if(u.tideRam){path([[x-2,y+4],[x-2,y-5],[x+4,y-3.5],[x-.6,y-.6],[x-.6,y+4]],c,'#443b29',1);continue;}
      if(u.kind==='minion'){ctx.fillStyle=c;ctx.fillRect(x-1,y-1,2,2);continue;}
      // On the folded phone map each lane shows its frontmost living tower.
      // The expanded chart keeps all of the inner towers.
      if(folded&&u.kind==='tower'&&!Ze(match,u))continue;
      const r=u.kind==='core'?4.9:folded?3.8:2.9;
      path([[x,y-r],[x+r,y],[x,y+r],[x-r,y]],c,'#243635',1);
      if(u.kind==='core')disc(x,y,1.5,'#fbebcc');
    }
    for(const u of heroes)heroMark(u,false);if(player)heroMark(player,true);
    ctx.setTransform(1,0,0,1,0,0);
  };
}
var B=t=>document.getElementById(t),fe;
        let lobbyAudio=null;
        function createMatchAudio(){
          if(lobbyAudio){const context=lobbyAudio;lobbyAudio=null;return context;}
          const Context=window.AudioContext||window.webkitAudioContext;
          return new Context();
        }
        let preferenceStore;try{preferenceStore=window.localStorage}catch{}
        const startingTier=firstRiverTier(preferenceStore,navigator,matchMedia("(pointer:coarse)").matches);
        try{fe=pt(B("world"),startingTier);B("quality").textContent="画质 "+fe.setQuality(startingTier)}catch(t){throw B("error").classList.remove("hidden"),B("error").textContent="\u5F53\u524D\u6D4F\u89C8\u5668\u65E0\u6CD5\u521B\u5EFA WebGL \u753B\u9762\u3002\u8BF7\u4F7F\u7528\u652F\u6301\u786C\u4EF6\u52A0\u901F\u7684\u6D4F\u89C8\u5668\u6253\u5F00\u3002\u672C\u9875\u9762\u4E0D\u4F1A\u6539\u4F60\u7684\u6D4F\u89C8\u5668\u8BBE\u7F6E\u3002",t}var xt=ft(),Et=ut(B("minimap")),gt=0,wt=startingTier,Be=!1;
        function survey(point,snap=false){
          fe.survey(point,snap);gt=-Infinity;
          if(point){B("camera-view").textContent="查看全景";B("camera-view").setAttribute("aria-pressed","false");}
          sceneFrames.wake();
        }
        const scouting=scoutMap(B("minimap"),B("map-home"),extent,()=>Me&&!ne&&!q.result?q.units.find(u=>u.id===q.playerId):null,(point,snap)=>{
          fieldTouch.release(false);survey(point,snap);
        });
        const fieldTouch=touchBattlefield(B("world"),{
          actor:liveActor,available:()=>!scouting.active(),centre:fe.viewCentre,ground:fe.groundAt,
          bounds:w.bounds,view:survey,pick:touchPick
        });
        B("map-size").onclick=()=>{
          const panel=B("mapPanel"),button=B("map-size"),expanded=panel.classList.toggle("map-expanded");
          button.setAttribute("aria-expanded",String(expanded));
          button.setAttribute("aria-label",expanded?"收小战场地图":"放大战场地图");
          sceneFrames.wake();
        };
        B("camera-view").onclick=()=>{fieldTouch.release();scouting.follow();const button=B("camera-view"),wide=fe.toggleView();button.textContent=wide?"回到身边":"查看全景";button.setAttribute("aria-pressed",String(wide));sceneFrames.wake()};B("quality").onclick=()=>{B("quality").textContent="\u753B\u8D28 "+fe.setQuality(wt=(wt+1)%3);try{preferenceStore?.setItem("river-court-picture-v1",String(wt))}catch{}sceneFrames.wake()};B("perfToggle").onclick=()=>{Be=!Be,B("performance").classList.toggle("hidden",!Be);sceneFrames.wake()};var be=0,q=Ie(),Me=!1,ne=!1,de={},Pe={x:0,z:0},Oe=performance.now(),$e=0,ge=mt({createContext:createMatchAudio}),Ke=!0,ye=!1;function hitRecipient(units, ownTeam, event, roster) {
  const target=units.find(unit=>unit.id===event.target);
  if(!target)return '';
  if(target.kind==='camp')return target.name+' · ';
  if(target.kind==='keeper')return '潮甲河蟹 · ';
  if(target.tideRam)return (target.team===ownTeam?'我方':'敌方')+'潮车 · ';
  const name=target.kind==='hero'?roster[target.hero]?.name:({tower:'防御塔',core:'核心',minion:'小兵'})[target.kind];
  if(!name)return '';
  return (target.team===ownTeam?'友方':'敌方')+name+' · ';
}
const commands=battleCommands(it),attacks=heldAttacks();
        const sideButtons={farm:document.querySelector('[data-key="farm"]'),siege:document.querySelector('[data-key="siege"]')};
        const attackNotice=B("attack-notice");
        let noticeTimer;
        function clearAttackNotice(){clearTimeout(noticeTimer);attackNotice.hidden=true;}
        function unavailable(key){
          attackNotice.textContent=key==="farm"?(q.farmCovered?"己方来弹将收下这只兵":"射程内没有敌兵或野怪"):"射程内没有可攻击的塔或核心";
          attackNotice.hidden=false;clearTimeout(noticeTimer);
          noticeTimer=setTimeout(clearAttackNotice,850);
        }
        function paintSideButtons(){
          for(const key of ["farm","siege"]){
            const ready=key==="farm"?q.farmAvailable:q.siegeAvailable;
            sideButtons[key].classList.toggle("in-range",!!ready);
          }
          const opening=q.lastHitTargetId!=null&&!!liveActor();
          const farm=sideButtons.farm;
          if(farm.classList.contains("last-hit")!==opening){
            farm.classList.toggle("last-hit",opening);
            farm.querySelector("b").textContent=opening?"可补刀":"补刀";
          }
        }

        const keyDirections={KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]};
        function acceptCommand(key,ground=null){
          if(Me&&!ne&&!q.result){
          const actor=liveActor();
          if(!actor||outfitter.isOpen()||scoreboard.isOpen())return;
          const slot=["q","e","r"].indexOf(key);
          if(slot>=0&&!skillRank(actor,slot))return;
          fieldTouch.release();scouting.resumeForCommand();commands.press(key,q.time,ground);
          if(actor){
            actor.recall=null;let started=false;
            if(isAttack(key)){
              if(key!=="attack"){q.groundOrder=null;q.laneMark=null;q.touchTargetId=null;}
              const target=At(q,actor,ye,key);
              q.playerBasicTargetId=target?.id??null;
              if(target){clearAttackNotice();started=tt(q,actor,"attack",-1,target);}
              else if(key==="attack"&&q.groundOrder?.id==null)started=tt(q,actor,"attack",-1,null);
              else if(key!=="attack"){commands.accepted(key);unavailable(key);}
            }
            else {const slot=["q","e","r"].indexOf(key);if(slot>=0)started=Ge(q,actor,slot,ye,ground);}
            if(started)commands.accepted(key);
          }
          if(ground){const player=liveActor(),shape=pickShape(player,key,ve,Se);if(shape)fe.trackAim({player,target:ground,shape},q.time+.82);}
          sceneFrames.input();}
        }
        function liveActor(){
          return Me&&!ne&&!q.result?q.units.find(u=>u.id===q.playerId&&!u.dead&&u.hp>0):null;
        }

        function signalSupport(med,dir){
          const actor=liveActor();if(!actor||outfitter.isOpen()||scoreboard.isOpen())return;
          scouting.resumeForCommand();
          if(!dir&&!med&&actor.support.selected==="flash"){
            const x=(de.KeyD?1:0)-(de.KeyA?1:0)+Pe.x,z=(de.KeyS?1:0)-(de.KeyW?1:0)+Pe.z;
            if(Math.hypot(x,z)>.05)dir={x,z};
          }
          const reason=castSupport(q,actor,med,dir);
          const label=med?recovery.name:summoners[actor.support.selected].name;
          attackNotice.textContent=reason||label+"已施放";attackNotice.hidden=false;
          clearTimeout(noticeTimer);noticeTimer=setTimeout(clearAttackNotice,1250);
          supportKeys.paint(q,actor,ne);sceneFrames.input();
        }
        const supportKeys=supportBar({actor:liveActor,cast:signalSupport,project:fe.groundAt,showAim:fe.showAim,wake:()=>sceneFrames.input()});
        const aim=skillAiming({world:B("world"),cancelZone:B("aim-cancel"),actor:liveActor,bounds:w.bounds,
          shapeFor:key=>skillRank(liveActor(),["q","e","r"].indexOf(key))?pickShape(liveActor(),key,ve,Se):null,project:fe.groundAt,show:fe.showAim,
          cast:acceptCommand,wake:()=>sceneFrames.input()});
        function focusCaption(){B("attackPriority").textContent=ye?"优先塔／核心":"英雄／补刀";B("focus").setAttribute("aria-pressed",String(ye))}function yt(){ye=!ye,B("focus").textContent=ye?"\u63A8\u5854\u4F18\u5148":"英雄／补刀",B("focus").classList.toggle("selected",ye),focusCaption()}B("focus").onclick=yt;function Ce(){supportKeys.clear();fieldTouch.release();scouting.follow();de={};Pe={x:0,z:0};aim.clear();fe.clearAim();commands.clear();attacks.clear();clearAttackNotice();walkingStick.reset();outfitter.close();scoreboard.close();if(q){q.laneMark=null;q.groundOrder=null;q.touchTargetId=null;}B("battle-options").open=false}function De(){Me&&(ne=!ne,ge.pause(ne),Ce(),supportKeys.paint(q,q.units.find(u=>u.id===q.playerId),ne),sceneFrames.wake(),B("pause").textContent=ne?"\u7EE7\u7EED":"\u6682\u505C",B("objective").textContent=ne?"\u5DF2\u6682\u505C \xB7 \u70B9\u51FB\u7EE7\u7EED\u6216\u6309 P":"\u968F\u5175\u7EBF\u63A8\u8FDB \u2192 \u6467\u6BC1\u654C\u65B9\u9632\u5FA1\u5854 \u2192 \u51FB\u7834\u6838\u5FC3")}function dressControls(){
          const art=[["orb","dash","wave"],["air","copter","door"],["orb","shield","beam"],["orb","dash","beam"],["beam","dash","slash"],["ball","skate","dart"],["disc","shield","beam"]][be];
          for(const button of document.querySelectorAll(".skills [data-key]:not(.side-attack)")){
            const slot=["q","e","r"].indexOf(button.dataset.key);
            const label=slot<0?(be===1?"气弹":"普攻"):ce[be].skills[slot];
            button.dataset.art=slot<0?(be===1?"pellet":"slash"):art[slot];
            let icon=button.querySelector(".ability-art");
            if(!icon){icon=document.createElement("i");icon.className="ability-art";icon.setAttribute("aria-hidden","true");button.prepend(icon);}
            skillIcon(icon,be,slot);
            button.setAttribute("aria-label",label);
            if(slot<0)button.querySelector("b").textContent=label;
          }
        }
        function Ft(){draftRoom?.hide();defeat.reset();hud("log","");clearAttackNotice();dressControls();
          ye=!1,focusCaption(),B("focus").textContent="英雄／补刀",B("focus").classList.remove("selected"),q=Ie(be,Number(B("opening-skill").value),B("opening-role").value==="hunt",B("opening-spell").value),fe.reset(),Me=!0,ne=!1,sceneFrames.wake(),$e=0,Ce(),B("menu").classList.add("hidden"),B("routeHint").hidden=false,B("end").classList.add("hidden"),B("pause").textContent="\u6682\u505C",B("objective").textContent="\u968F\u5175\u7EBF\u63A8\u8FDB \u2192 \u6467\u6BC1\u654C\u65B9\u9632\u5FA1\u5854 \u2192 \u51FB\u7834\u6838\u5FC3",B("heroName").textContent=ce[be].name,["q","e","r"].forEach((t,e)=>B(t+"n").textContent=ce[be].skills[e]),Ke=ge.start(),B("sound").textContent="音乐 "+(Ke?"开":"关"),B("effects-sound").textContent="音效 "+(ge.effectsOn?"开":"关")}B("pause").onclick=De;B("sound").onclick=()=>{Ke=ge.toggle(),B("sound").textContent="\u97F3\u4E50 "+(Ke?"\u5F00":"\u5173")};B("effects-sound").onclick=()=>{B("effects-sound").textContent="音效 "+(ge.effects()?"开":"关")};B("restart").onclick=()=>{defeat.reset();hud("log","");clearAttackNotice();Me=!1,ne=!1,Ce(),B("end").classList.add("hidden"),B("routeHint").hidden=true,B("menu").classList.remove("hidden"),showLobbyHero(be),fe.reset(),q=Ie(be,Number(B("opening-skill").value),B("opening-role").value==="hunt",B("opening-spell").value),sceneFrames.wake()};window.addEventListener("keydown",t=>{
          if(t.code==="KeyG"&&!t.repeat){scoreboard.toggle();return;}
          if(scoreboard.isOpen()){
            if(t.code==="Escape"){t.preventDefault();scoreboard.close();}
            return;
          }
          if((t.code==="Escape"||t.code==="KeyC")&&(fieldTouch.active()||scouting.active())){fieldTouch.release();scouting.follow();return;}
          const studySlot=({"Digit1":0,"Digit2":1,"Digit3":2,"Numpad1":0,"Numpad2":1,"Numpad3":2})[t.code];
          if(studySlot!==undefined){
            if(!t.repeat&&!t.altKey&&!t.metaKey&&!t.ctrlKey&&!t.shiftKey&&
               !t.target?.closest?.("input,select,textarea,[contenteditable=true]")&&studyControls.spend(studySlot))t.preventDefault();
            return;
          }
          if(t.code==="KeyB"&&!t.repeat){outfitter.toggle();return;}
          if(t.code==="Escape"&&outfitter.isOpen()){outfitter.close();return;}
          if(outfitter.isOpen())return;
          if(["KeyH","KeyV"].includes(t.code)&&!t.altKey&&!t.metaKey&&!t.ctrlKey&&!t.target?.closest?.("input,select,textarea,[contenteditable=true]")){
            if(!t.repeat&&liveActor()){t.preventDefault();signalSupport(t.code==="KeyH");}return;
          }
          if(t.code==="KeyT"&&!t.repeat){recallHome();return;}
          if(t.code==="Escape"&&B("battle-options").open){B("battle-options").open=false;B("battle-options").querySelector("summary").focus();return;}
          if(t.shiftKey&&["KeyQ","KeyE","KeyR"].includes(t.code))scouting.resumeForCommand();
          if((t.code==="Space"||t.code==="Enter")&&t.target?.closest?.("button,summary"))return;
          if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(t.code)&&t.preventDefault(),t.repeat)return;if(t.code==="Escape"){aim.clear();sceneFrames.input();return}if(t.code==="KeyP"){De();return}if(t.code==="KeyF"){yt();return}de[t.code]=!0;
        const dir=keyDirections[t.code];if(dir&&Me&&!ne&&!q.result){scouting.resumeForCommand();commands.direction(...dir);sceneFrames.input();}
        const basic=attackKeys[t.code];
        if(basic&&liveActor()){attacks.down(t.code,basic);acceptCommand(basic);return;}
        const skill={KeyQ:"q",KeyE:"e",KeyR:"r"}[t.code];
        if(skill&&!(t.shiftKey&&aim.startKey(skill)))acceptCommand(skill)});
        window.addEventListener("keyup",t=>{attacks.up(t.code);de[t.code]=false;const key={KeyQ:"q",KeyE:"e",KeyR:"r"}[t.code];if(key)aim.releaseKey(key)});window.addEventListener("blur",()=>{Ce(),Me&&!ne&&De()});document.querySelectorAll("[data-key]").forEach(button=>{
          const key=button.dataset.key;
          button.onpointerdown=event=>{
            if(event.button!==0||!liveActor()||outfitter.isOpen()||scoreboard.isOpen())return;
            fieldTouch.release();scouting.resumeForCommand();event.preventDefault();button.setPointerCapture(event.pointerId);
            if(isAttack(key)){attacks.down(event.pointerId,key);acceptCommand(key);}
            else if(!aim.startPointer(event,key))acceptCommand(key);
          };
          button.onpointermove=event=>aim.movePointer(event);
          function release(event,cancelled){
            if(isAttack(key)){
              const released=attacks.up(event.pointerId);
              if(cancelled&&released&&attacks.active!==released)commands.accepted(released);
            }
            else aim.finishPointer(event,cancelled);
          }
          button.onclick=event=>{if(event.detail===0&&liveActor())acceptCommand(key);};
          button.onpointerup=event=>release(event,false);
          button.onpointercancel=button.onlostpointercapture=event=>release(event,true);
        });
        const walkingStick=riverThumb(B("pad"),(x,z)=>{
          Pe.x=x;Pe.z=z;
          if((x||z)&&Me&&!ne&&!q.result){scouting.resumeForCommand();commands.direction(x,z);sceneFrames.input();}
        },()=>commands.direction(0,0));
        function recallHome(){if(Me&&!ne&&!q.result&&startRecall(q))sceneFrames.input();}
        B("field-recall").addEventListener("click",recallHome);
        const sessionPlaying=()=>Me&&!ne&&!q.result;
        const outfitter=fieldOutfitter(()=>q,sessionPlaying,()=>sceneFrames.input(),ce,Ce);
        const scoreboard=fieldScoreboard(()=>q,sessionPlaying,ce,Ce);
        const defeat=defeatScreen(B("field-defeat"),ce,()=>{
          const shopping=outfitter.isOpen();Ce();if(shopping)outfitter.toggle();
        },()=>{scouting.follow();fieldTouch.release(false);sceneFrames.input();});
        const studyControls=skillStudyControls(()=>q,()=>sessionPlaying()&&!scoreboard.isOpen()&&!outfitter.isOpen(),ce,(name,rank)=>{
          hud("log",(rank===1?"学会 ":"升级 ")+name+" · "+rank+"级");
          ge.skillLearned();sceneFrames.input();
        });
        function pickAt(event,p,me,withinReach){
          const eligible=u=>u.team!==me.team&&O(u)&&Ze(q,u)&&visibleTo(q,me.team,u)&&
            (!withinReach||inBasicReach(me,u)&&!(u.kind==="core"&&je(q,u)));
          const picked=fe.pickUnit(event.clientX,event.clientY,q.units,me.team,eligible);
          if(picked)return picked;
          let best=null,nearest=Infinity;
          for(const u of q.units){
            if(!eligible(u))continue;
            const distance=ee(p,u);
            if(distance<=Math.max(.72,u.radius+.24)&&distance<nearest){best=u;nearest=distance;}
          }
          return best;
        }
        function touchPick(event){
          const p=fe.groundAt(event.clientX,event.clientY),me=liveActor();
          if(!p||!me)return;
          const chosen=pickAt(event,p,me,true);
          q.touchTargetId=chosen?.id??null;q.laneMark=null;
          if(chosen){
            q.groundOrder=null;q.playerBasicTargetId=chosen.id;
            fe.markPoint(chosen.x,chosen.z,true,q.time);
          }
          sceneFrames.input();
        }
        B("world").addEventListener("pointerdown",event=>{
          if(event.pointerType==="touch"||!Me||ne||q.result||event.button!==0||event.shiftKey)return;
          const p=fe.groundAt(event.clientX,event.clientY),me=liveActor();if(!p||!me)return;
  p.x=K(p.x,w.bounds.minX,w.bounds.maxX);p.z=K(p.z,w.bounds.minZ,w.bounds.maxZ);
  me.recall=null;q.touchTargetId=null;const chosen=pickAt(event,p,me,false);
  if(!chosen){const destination={...p,radius:me.radius,team:me.team};settleFooting(q,destination,me.x,me.z);p.x=destination.x;p.z=destination.z;}
  if(chosen?.kind==="minion")markLaneUnit(q,chosen);else q.laneMark=null;
  q.groundOrder={x:p.x,z:p.z,id:chosen?.id??null};fe.markPoint(chosen?.x??p.x,chosen?.z??p.z,!!chosen,q.time);sceneFrames.input();
        });
        for(const id of ["pause","map-home","map-size","camera-view","field-recall","field-supplies"])thumbButton(B(id));
        const options=B("battle-options");
        options.addEventListener("click",event=>{
          if(event.target.tagName==="BUTTON"){options.open=false;options.querySelector("summary").focus({preventScroll:true});}
        });
        document.addEventListener("pointerdown",event=>{if(options.open&&!options.contains(event.target))options.open=false;});
        function hud(id,value){const item=B(id);if(item.textContent!==value)item.textContent=value;}
function bt(t){if(!Me){Oe=t;return;}xt.sample((t-Oe)/1e3);let e=Math.max(0,Math.min(.20,(t-Oe)/1e3)),visual=q;if(Oe=t,Me&&!ne&&!q.result){visual=advanceBattle(q,e,{x:(de.KeyD?1:0)-(de.KeyA?1:0)+Pe.x,z:(de.KeyS?1:0)-(de.KeyW?1:0)+Pe.z,attack:!!attacks.active,attackIntent:attacks.active||"attack",focusStructure:ye},{},commands.step);visual=observedBattle(visual,0);let n=q.units.find(o=>o.team===1&&o.kind==="core");const coreGoal=qe(q,n);hud("objective",coreGoal.text);B("objective").hidden=coreGoal.mode==="tower"&&q.time>5;B("routeHint").hidden=!!q.result;
const routeUnit=q.units.find(u=>u.id===q.playerId);
if(routeUnit){
 supportKeys.paint(q,routeUnit,ne);
 if(routeUnit.dead)fieldTouch.release();
 const status=routeUnit.recall?"回城 "+Math.max(0,Math.ceil(5-(q.time-routeUnit.recall.start)))+" 秒":"回城";
 hud("field-recall",routeUnit.recall?status.replace(" 秒",""):"回城");B("field-recall").setAttribute("aria-label",status);B("field-recall").setAttribute("aria-pressed",String(!!routeUnit.recall));
 const node=B("routeHint");
 const cover=reedCaption(q,routeUnit);const route=huntCaption(q,routeUnit)||riverCaption(q,routeUnit)||(cover?cover+" · ":"")+crossingCall(q,routeUnit,coreGoal);
        const tactic=roleRead(q,routeUnit), tip=B("role-tip");
        if(tip.textContent!==tactic)tip.textContent=tactic;
        const familiar=routeUnit.hero===1&&q.time>5&&!(routeUnit.copterUntil>q.time)&&!(routeUnit.accentResult?.until>q.time);
        tip.classList.toggle("familiar",familiar);
        tip.hidden=!tactic;
 if(node.textContent!==route)node.textContent=route;
}let a=q.units.find(o=>o.id===q.playerId);const hpBar=B("hpbar"),healthWidth=Number(Math.max(0,a.hp/a.maxHp*100).toFixed(2))+"%";
        if(hpBar.style.width!==healthWidth)hpBar.style.width=healthWidth;
        defeat.paint(q,a);hud("hp",a.dead?"复活 "+Math.ceil(a.respawn)+" 秒":Math.ceil(a.hp)+" / "+a.maxHp);
        studyControls.paint(a);hud("stats",q.teamKills[0]+" ︱ "+q.teamKills[1]+"　战绩");outfitter.paint();scoreboard.paint();paintSideButtons();
        hud("time",String(Math.floor(q.time/60)).padStart(2,"0")+":"+String(Math.floor(q.time%60)).padStart(2,"0"));
        ["q","e","r"].forEach((key,index)=>{
          const cd=q.cooldowns[index],button=B(key+"c").parentElement,angle=Math.round(Math.min(1,Math.max(0,cd/(a.castCooldowns?.[index]||skillCooldown(a,index,ce[a.hero].cds[index]))))*72)*5;
          if(button.coolAngle!==angle){button.coolAngle=angle;button.style.setProperty("--cool",angle+"deg");}
          const cooling=cd>.03;if(button.coolState!==cooling){button.coolState=cooling;button.classList.toggle("cooling",cooling);}
          const trained=skillRank(a,index);
          button.classList.toggle("raising",a.action?.phase==="windup"&&a.action?.skillIndex===index);
          hud(key+"c",!trained?button.dataset.lockHint:cd>.03?Math.ceil(cd)+"":"就绪");
        });for(let o of visual.events)o.id>$e&&(o.source===q.playerId&&o.type==="windup"&&(B("log").textContent=""),o.source===q.playerId&&o.type==="miss"&&(B("log").textContent="落空"),o.source===q.playerId&&(o.type==="buy"||o.type==="lastCoin")&&ge.receipt(o.type==="buy"),
        o.type==="keeperClaim"&&(B("log").textContent=(o.team===0?"我方":"敌方")+"夺得潮甲 · 下一波中路增援",o.team===0&&ge.receipt(true)),o.type==="towerLock"&&o.target===a.id&&ge.towerLock(fieldContact(visual,a,o)),(o.type==="hit"||o.type==="death")&&hearContact(ge,visual,a,o),o.type==="summoner"&&o.source===q.playerId&&ge.support(o.spellId),o.type==="windup"&&o.source===q.playerId&&o.skillIndex>=0&&ge.windup(o.hero,o.skillIndex),o.type==="skill"&&o.source===q.playerId&&ge.skill(o.hero,o.skill),o.source===q.playerId&&o.type==="hit"&&o.cannonHeadline!==false&&(B("log").textContent=(o.siegeBlocked?"守塔保护 · ":"命中 · ")+hitRecipient(q.units,a.team,o,ce)+o.damage+" \u4F24\u5BB3"),o.type==="castInterrupted"&&o.source===q.playerId&&(B("log").textContent=ce[a.hero].skills[o.slot]+" 被打断"),o.type==="level"&&o.source===q.playerId&&(B("log").textContent="升到 "+o.level+" 级"+(q.autoSkillSlot>=0?" · 已按方案加点":" · "+skillPoints(a)+" 点可分配")),$e=o.id);if(q.result){defeat.reset();scoreboard.close();outfitter.close();scouting.follow();B("endtitle").textContent=q.result==="victory"?"\u80DC\u5229 \xB7 \u6838\u5FC3\u5DF2\u51FB\u7834":"\u8D25\u5317 \xB7 \u6838\u5FC3\u5931\u5B88",B("endstats").textContent=`${Math.floor(q.time)} 秒 · 个人击败 ${q.soloKills||0} · 队伍击败 ${q.kills} · 补刀 ${q.lastHits||0} · 阵亡 ${q.deaths}`;try{let o="anime-crossroads-candidate-first-fork-20261123-r1",i=JSON.parse(localStorage.getItem(o)||"{}");localStorage.setItem(o,JSON.stringify({matches:(i.matches||0)+1,wins:(i.wins||0)+(q.result==="victory"?1:0)}))}catch{}B("end").classList.remove("hidden"),ge.finish(q.result==="victory"),Ce()}}if(aim.refresh(),fe.render(visual,ne?0:e),t-gt>100&&(Et(q,fe.footprint(),scouting.active()||fieldTouch.active(),fe.viewCentre()),ge.observeField(q),gt=t),Be){let n=xt.read(),a=fe.stats();B("performance").textContent=`\u5F53\u524D ${n.fps.toFixed(0)} FPS \xB7 p95 ${n.p95.toFixed(1)} ms
画面 ${a.width}×${a.height} · ${a.ratio.toFixed(2)} 倍 · MSAA ${a.samples}×
\u7ED8\u5236 ${a.calls} \xB7 \u4E09\u89D2 ${a.triangles}
\u7279\u6548 ${a.effects} \xB7 \u58F0\u90E8 ${ge.stats().voices}/18
配乐 ${ge.stats().tracks.failed?"载入失败":ge.stats().tracks.parts?"播放中":"已停"} · ${Math.floor(ge.stats().tracks.phase)} 秒`}}
function createSceneFrames({ request, cancel, hidden, now, resetClock, draw, paused, economical }) {
  const period=1000/30;let nextDraw=null,urgent=false;
  let pending = null;
  function queue() {
    if (pending === null && !hidden()) pending = request(frame);
  }
  function frame(timestamp) {
    pending = null;
    if (hidden()) return;
    const capped=!paused()&&economical();
    if(capped&&!urgent&&nextDraw!==null&&timestamp+.5<nextDraw){queue();return;}
    if(!capped)nextDraw=null;
    else if(urgent||nextDraw===null)nextDraw=timestamp+period;
    else nextDraw+=Math.max(1,Math.floor((timestamp+.5-nextDraw)/period)+1)*period;
    urgent=false;
    draw(timestamp);
    if (!paused()) queue();
  }
  function wake() {
    if (pending !== null || hidden()) return;
    nextDraw=null;resetClock(now());
    queue();
  }
  function stop() {
    if (pending !== null) cancel(pending);
    pending = null;
  }
  function input(){if(!hidden()&&!paused()){urgent=true;queue();}}
  return { wake, stop, input };
}
const worldCanvas=B("world");
const graphics=fe.renderer.getContext();
let pageState="live",graphicsLost=false,lossDelivered=false;
let historyExtension=null,restoreTimer=null,restoring=false;
const sceneFrames = createSceneFrames({
  request: fn => requestAnimationFrame(fn), cancel: id => cancelAnimationFrame(id),
  hidden: () => document.hidden||pageState!=="live"||graphicsLost, now: () => performance.now(),
  resetClock: time => { Oe = time; }, draw: bt,
  economical: () => wt===2,
  paused: () => !Me || ne || Boolean(q.result)
});
function hideScene() { if (Me && !ne && !q.result) De(); ge.pause(true);sceneFrames.stop(); }
function releaseForHistory(){
  if(historyExtension||graphics.isContextLost())return;
  historyExtension=graphics.getExtension("WEBGL_lose_context");
  if(!historyExtension)return;
  graphicsLost=true;
  lossDelivered=false;
  historyExtension.loseContext();
}
function resumeVisibleScene(){
  if(pageState!=="live"||document.hidden)return;
  if(!historyExtension){sceneFrames.wake();return;}
  // A cached page can receive pageshow before the context-lost event.
  // Restore after the event was delivered and its default action cancelled.
  if(!lossDelivered||restoring||restoreTimer!==null)return;
  restoreTimer=setTimeout(()=>{
    restoreTimer=null;
    if(pageState!=="live"||document.hidden||!historyExtension||restoring)return;
    restoring=true;
    historyExtension.restoreContext();
  },0);
}
function resizeVisibleScene(){
  if(pageState!=="live"||document.hidden||graphicsLost)return;
  fe.resize();
  sceneFrames.wake();
}
worldCanvas.addEventListener("webglcontextlost",event=>{
  event.preventDefault();
  graphicsLost=true;
  lossDelivered=true;
  sceneFrames.stop();
  resumeVisibleScene();
});
worldCanvas.addEventListener("webglcontextrestored",()=>{
  historyExtension=null;
  graphicsLost=false;
  lossDelivered=restoring=false;
  if(pageState==="cached")releaseForHistory();
  else resizeVisibleScene();
});
document.addEventListener("visibilitychange",()=>{
  if(pageState==="closed")return;
  if(document.hidden)hideScene();else resumeVisibleScene();
});
window.addEventListener("pagehide",event=>{
  if(pageState==="closed")return;
  pageState=event.persisted?"cached":"closed";
  hideScene();
  if(event.persisted){releaseForHistory();return;}
  if(restoreTimer!==null){clearTimeout(restoreTimer);restoreTimer=null;}
  const extension=historyExtension||(!graphics.isContextLost()&&graphics.getExtension("WEBGL_lose_context"));
  try{ge.dispose();}
  finally{
    try{fe.dispose();}
    finally{if(extension&&!graphics.isContextLost())extension.loseContext();}
  }
});
window.addEventListener("pageshow",()=>{
  if(pageState==="closed")return;
  pageState="live";
  if(!graphicsLost)resizeVisibleScene();else resumeVisibleScene();
});
window.addEventListener("resize",resizeVisibleScene);
function watchDisplayDensity(){
  if(pageState==="closed")return;
  const densityMedia=matchMedia("(resolution: "+(window.devicePixelRatio||1)+"dppx)");
  densityMedia.addEventListener?.("change",()=>{resizeVisibleScene();watchDisplayDensity();},{once:true});
}
watchDisplayDensity();
const fightHud=B("bottom");
        function fitPad(){document.documentElement.style.setProperty("--fight-hud-height",Math.ceil(fightHud.getBoundingClientRect().height)+"px");}
        fitPad();
        if(window.ResizeObserver)new ResizeObserver(fitPad).observe(fightHud);
        else window.addEventListener("resize",fitPad);
        sceneFrames.wake();


export function selectFromLobby(index){
          be=Number.isInteger(index)&&index>=0&&index<ce.length?index:0;
        }
        export async function prepareFromLobby(index){
          selectFromLobby(index);dressControls();
          // Icons and decorative terrain can refine independently of the player's first frame.
          previewRequest++;void fe.prepareGround();
          if(hasStudy(index))await loadStudy(C,index,false);
        }
        export function enterFromLobby(context){stopRehearsal();lobbyAudio=context;Ft();}
        

let draftRoom=null,studyDesk=null,studyTimer=null;
function stopRehearsal(){
  clearTimeout(studyTimer);studyTimer=null;
  if(studyDesk){studyDesk.dispose();studyDesk=null;}
}
document.addEventListener("visibilitychange",()=>{if(document.hidden)stopRehearsal();});
window.addEventListener("pagehide",stopRehearsal);

let previewRequest=0;
export async function showLobbyHero(index){
  if(Me||document.hidden)return;
  const ticket=++previewRequest;
  if(index!==be)stopRehearsal();
  selectFromLobby(index);
  const shape=await loadStudy(C,index,true);
  if(ticket!==previewRequest||Me||document.hidden||document.getElementById("menu").classList.contains("hidden"))return;
  draftRoom??=heroStudio(C,fe.renderer,id=>{
    const figure=Fe(C,id,0,()=>0,true);fitStudy(C,figure,availableStudy(id,true));return figure;
  },()=>fe.restoreFieldSize());
  draftRoom.select(index);
}
export function rehearseHero(index){
  if(Me||!draftRoom||!heroActions[be]?.skills[index])return;
  clearTimeout(studyTimer);
  studyDesk??=mt({previewOnly:true});
  const desk=studyDesk;
  if(desk.effectsOn){desk.start();desk.windup(be,index);}
  draftRoom.pose(index,()=>{if(studyDesk===desk&&desk.effectsOn)desk.skill(be,index);});
  const action=heroActions[be].skills[index];
  studyTimer=setTimeout(stopRehearsal,(action.windup+action.recover+.55)*1000/.83);
}

