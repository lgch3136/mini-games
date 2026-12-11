import {followUp} from "./skill-link.mjs?v=motionforge1";
import {heroActions} from "./hero-codex.mjs?v=astrolabe1";
// A single short-lived highlight lives on each HUD frame. Simulation events decide when it lights.
const colors={wind:"#ffcf89",cast:"#95dfe5",hit:"#ffe8b3",hurt:"#ff8973",ready:"#a3f0d4",guard:"#96d3fd"};
export function battleChrome(doc){
  const byId=id=>doc.getElementById?.(id);
  const keyed=k=>doc.querySelector?.('#bottom .skills .skill-slot [data-key="'+k+'"]')??null;
  const skill=["q","e","r"].map(keyed),attack=doc.querySelector?.('#bottom .skills [data-key="attack"]');
  const farm=doc.querySelector?.('#bottom .skills [data-key="farm"]'),siege=doc.querySelector?.('#bottom .skills [data-key="siege"]');
  const portrait=byId("field-supplies"),map=byId("mapPanel"),recall=byId("field-recall"),wallet=byId("shop-open");
  const med=byId("field-recovery"),summon=byId("field-summoner");
  const frames=new Map(),listeners=[],used=[false,false,false,false,false];
  const reduced=globalThis.matchMedia?.("(prefers-reduced-motion: reduce)");
  let lastMatch=null,tracked=null;
  function light(node,kind,t,ms=390){
    if(!node||doc.hidden)return;
    let slot=frames.get(node);
    if(!slot){
      const edge=doc.createElement("battle-glint");edge.className="hud-edge-light";edge.setAttribute("aria-hidden","true");node.append(edge);
      slot={edge,at:-1,animation:null};frames.set(node,slot);
    }
    if(slot.kind===kind&&t-slot.at<.10&&t>=slot.at)return;
    if(!slot.edge.isConnected)node.append(slot.edge);
    slot.kind=kind;slot.at=t;slot.animation?.cancel();
    slot.edge.style.setProperty("--echo",colors[kind]);
    slot.edge.dataset.cue=kind;
    const duration=reduced?.matches?190:ms;
    slot.animation=slot.edge.animate([{opacity:.92,offset:0},{opacity:.78,offset:.28},{opacity:0}],{duration,easing:"ease-out"});
  }
  function listen(node,event,handler){
    if(!node)return;node.addEventListener(event,handler);listeners.push(()=>node.removeEventListener(event,handler));
  }
  for(const [node,frame] of [[byId("minimap"),map],[byId("map-size"),map],[byId("shop-open"),wallet],[byId("field-recall"),recall]]){
    listen(node,"pointerdown",()=>light(frame,"guard",performance.now()/1000));
  }
  function event(e,hero,match){
    if(e.source===hero.id){
      if(e.type==="windup"){
        const button=e.actionKind==="attack"?({farm,siege}[match.lastAttackIntent]||attack):skill[e.skillIndex];
        light(button,e.actionKind==="attack"?"wind":"cast",match.time,e.windup*1000+135);
      }else if(e.type==="summoner"){
        light(e.spellId==="recover"?med:summon,e.spellId==="recover"?"ready":"cast",match.time,510);
      }else if(e.type==="hit"&&e.damage>0&&e.targetKind==="hero"){
        const button=e.summonerTrue?summon:skill[e.skillIndex]||({farm,siege}[match.lastAttackIntent]||attack);
        light(button,"hit",match.time,350);
      }
      else if(e.type==="lastCoin")light(wallet,"wind",match.time);
    }else if(e.type==="hit"&&e.target===hero.id&&e.damage>0)light(portrait,"hurt",match.time,460);
  }
  const link=doc.createElement("skill-link");
  link.setAttribute("aria-hidden","true");
  let activeSlot=-1,lastHint="",lastRatio=-1;
  function unlink(){
    if(activeSlot>=0)link.remove();
    activeSlot=-1;lastRatio=-1;lastHint="";
  }
  function guide(match,hero){
    const note=followUp(match,hero,heroActions);
    const host=note&&skill[note.slot]?.parentElement;
    if(!host){unlink();return;}
    if(activeSlot!==note.slot||!link.isConnected){
      host.append(link);activeSlot=note.slot;
    }
    const words=note.label+(Number.isFinite(note.left)?" "+(Math.ceil(note.left*10)/10).toFixed(1):"");
    const ratio=Math.round(note.ratio*100);
    if(lastHint!==words){lastHint=words;link.textContent=words;}
    if(lastRatio!==ratio){lastRatio=ratio;link.style.setProperty("--remain",ratio+"%");}
  }
  function step(match,hero){
    guide(match,hero);
    if(lastMatch!==match||tracked!==hero.id){used.fill(false);lastMatch=match;tracked=hero.id;}
    for(let i=0;i<5;i++){
      const busy=i<3?hero.skillCds[i]>.02:(i===3?hero.support?.medNext:hero.support?.next)>match.time+.02;
      if(used[i]&&!busy&&!hero.dead&&!match.result)light(i<3?skill[i]:i===3?med:summon,"ready",match.time,720);
      used[i]=busy;
    }
  }
  function reset(){unlink();for(const entry of frames.values()){entry.animation?.cancel();entry.at=-1;}lastMatch=null;used.fill(false);}
  function dispose(){reset();for(const f of frames.values())f.edge.remove();frames.clear();listeners.forEach(fn=>fn());}
  return {event,step,reset,dispose};
}

