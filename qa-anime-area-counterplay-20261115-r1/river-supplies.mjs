import {visibleTo} from "./river-reeds.mjs?v=astrolabe1";

import {gear,shelves,buildFor,describe,recipe,nextGoal,offer,gearTotals,equip} from "./gear-catalog.mjs?v=sculpt2";
const ascent = [0,30,74,126,192,270,360,464,580,710,856,1018,1196,1390,1600];
const alive = u => u && !u.dead && u.hp > 0;
const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
const player = match => match.units.find(u => u.id === match.playerId);
const cachedRosters = new WeakMap();
const slots = ["Q","E","R"];
const teamActor = u => u && (u.team === 0 || u.team === 1);

export function skillPoints(hero) {
  const ranks=hero?.skillRanks;
  return ranks?Math.max(0,hero.level-ranks[0]-ranks[1]-ranks[2]):0;
}

function rankLimit(level,slot) {
  return slot===2?Math.min(3,Math.floor(level/4)):Math.min(6,Math.ceil(level/2));
}

export function canLearnSkill(hero,slot) {
  return Number.isInteger(slot)&&slot>=0&&slot<3&&skillPoints(hero)>0&&hero.skillRanks[slot]<rankLimit(hero.level,slot);
}

export function learnPlayerSkill(match,slot) {
  if(!match||match.result)return false;
  prepareBuild(match);
  const hero=player(match);
  if(!canLearnSkill(hero,slot))return false;
  hero.skillRanks[slot]++;
  return true;
}

function train(hero,lead=hero.skillPriority===1?1:0) {
  const ranks = hero.skillRanks;
  for (let point = ranks[0]+ranks[1]+ranks[2]+1; point <= hero.level; point++) {
    const ultimate = rankLimit(point,2);
    const basic = rankLimit(point,lead);
    if (ranks[2] < ultimate) ranks[2]++;
    else if (point === 2) ranks[ranks[0]===0?0:1]++;
    else if (ranks[lead] < basic) ranks[lead]++;
    else ranks[1-lead]++;
  }
}

export function setPlayerTraining(match,mode) {
  if(!match||match.result||![-1,0,1].includes(mode))return false;
  prepareBuild(match);
  match.autoSkillSlot=mode;
  if(mode>=0)train(player(match),mode);
  return true;
}

function syncLocal(match,hero) {
  if (hero.id !== match.playerId) return;
  match.gold=hero.gold; match.xp=hero.xp; match.level=hero.level;
  match.lastHits=hero.lastHits; match.soloKills=hero.kills; match.deaths=hero.deaths;
  match.inventory=hero.inventory; match.equipment=hero.inventory.at(-1);
}

export function prepareBuild(match) {
  let teams = cachedRosters.get(match);
  if (teams) return teams;
  teams = [[],[]];
  match.autoSkillSlot ??= -1;
  if (match.autoBuild == null) {
    match.autoBuild = false;
    try { match.autoBuild = globalThis.localStorage?.getItem("estuary-auto-shop-v1") === "on"; } catch {}
  }
  for (const hero of match.units) {
    if (hero.kind !== "hero" || !teamActor(hero)) continue;
    const old = hero.id === match.playerId ? match : {};
    hero.inventory ??= old.inventory || (old.equipment?[old.equipment]:[]);
    if(!hero.gearStats){
      const legacy={boots:["sandals","stride"],coat:["ruby","cuirass"],blade:["sword","edge"],focus:["bead","seal"],standard:["pennant","standard"]};
      if(hero.gearTiers&&hero.inventory.some(k=>legacy[k])){
        // Old equipment had already changed the live attributes. Undo the historical bonuses once.
        for(const k of hero.inventory){const tier=hero.gearTiers[k]||1;
          if(k==="boots")hero.speed/=tier===2?1.25:1.18;
          if(k==="blade")hero.damage-=tier===2?30:14;
          if(k==="coat"){const n=tier===2?180:75;hero.maxHp-=n;if(alive(hero))hero.hp=Math.max(1,hero.hp-n);}
        }
        equip(hero,hero.inventory.map(k=>legacy[k]?.[hero.gearTiers[k]===2?1:0]??k).filter(k=>gear[k]));
        delete hero.gearTiers;
      }else hero.gearStats=gearTotals(hero.inventory);
    }
    hero.gold ??= old.gold || 0;
    hero.earnedGold ??= hero.gold + hero.inventory.reduce((sum,key)=>sum+(gear[key]?.price||0),0);
    hero.xp ??= old.xp || 0; hero.level ??= old.level || 1;
    hero.kills ??= old.soloKills || 0; hero.deaths ??= old.deaths || 0;
    hero.assists ??= 0; hero.lastHits ??= old.lastHits || 0;
    const local=hero.id===match.playerId;
    hero.skillPriority ??= local && match.openingSkill===1?1:0;
    if(!hero.skillRanks){
      hero.skillRanks=[0,0,0];
      if(local&&hero.level>1&&match.openingSkill!==-1)train(hero);
      else if(local&&match.openingSkill!==-1)hero.skillRanks[hero.skillPriority===1?1:0]=1;
    }
    if(!local)train(hero);
    else if(match.autoSkillSlot>=0)train(hero,match.autoSkillSlot);
    teams[hero.team].push(hero);
    syncLocal(match,hero);
  }
  match.teamKills ??= [match.kills || 0,0];
  match.nextIncome ??= Math.max(12, 4*(Math.floor(match.time/4)+1));
  cachedRosters.set(match,teams);
  return teams;
}

export function skillRank(hero,slot) { return hero?.skillRanks?.[slot] || 0; }
export function skillCooldown(hero,slot,base) {
  return base*(1-(hero.haste||0))*(1-.035*Math.max(0,skillRank(hero,slot)-1));
}

export function skillStudyControls(getMatch,available,definitions,announce) {
  const buttons=slots.map(key=>document.querySelector('.skills [data-key="'+key.toLowerCase()+'"]'));
  const study=slots.map((_,slot)=>document.querySelector('.skills [data-study="'+slot+'"]'));
  const level=document.getElementById("level");
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  let previousHero,previousLevel,previousPoints,previousHaste;
  function paint(hero) {
    const points=skillPoints(hero);
    if(hero===previousHero&&hero.level===previousLevel&&points===previousPoints&&hero.haste===previousHaste)return;
    previousHero=hero;previousLevel=hero.level;previousPoints=points;previousHaste=hero.haste;
    setText(level,"Lv."+hero.level+(points?" · "+points+"点":""));
    for(let slot=0;slot<3;slot++){
      const button=buttons[slot],plus=study[slot],rank=skillRank(hero,slot);
      const name=definitions[hero.hero].skills[slot],eligible=canLearnSkill(hero,slot);
      const lock=slot===2&&hero.level<4?"4级":eligible?"可学":hero.level===1?"2级":"未学";
      button.disabled=rank===0;
      button.dataset.lockHint=lock;
      button.classList.toggle("unlearned",!rank);
      button.classList.toggle("can-study",eligible&&!rank);
      button.style.setProperty("--trained-ranks",String(rank));
      button.setAttribute("aria-label",name+(rank?"，招式 "+rank+" 级":"，"+lock));
      if(!rank)setText(document.getElementById(slots[slot].toLowerCase()+"c"),lock);
      plus.hidden=!eligible;
      if(eligible){
        const verb=rank?"升级":"学习";
        const next=rank+1;
        plus.setAttribute("aria-label",verb+name+"至 "+next+" 级，快捷键 "+(slot+1));
        const cooldown=definitions[hero.hero].cds[slot]*(1-(hero.haste||0))*(1-.035*rank);
        plus.title=verb+name+" · "+next+"级 · 冷却 "+Number(cooldown.toFixed(1))+" 秒（"+(slot+1)+"）";
      }
    }
  }
  function spend(slot) {
    if(!available())return false;
    const match=getMatch();
    if(!learnPlayerSkill(match,slot))return false;
    const hero=player(match),rank=skillRank(hero,slot),button=buttons[slot];
    paint(hero);
    if(!reduced.matches)button.animate?.([
      {boxShadow:"0 0 0 2px #fff4a8,0 0 12px #e7bd68"},
      {boxShadow:"0 0 0 5px transparent,0 0 0 transparent"}
    ],{duration:440,easing:"ease-out"});
    announce(definitions[hero.hero].skills[slot],rank);
    return true;
  }
  study.forEach((plus,slot)=>{
    let press=null;
    const onButton=(event)=>{
      const rect=plus.getBoundingClientRect();
      return event.clientX>=rect.left&&event.clientX<rect.right&&event.clientY>=rect.top&&event.clientY<rect.bottom;
    };
    plus.addEventListener("pointerdown",event=>{
      if(event.button!==0||press)return;
      press={id:event.pointerId,x:event.clientX,y:event.clientY,cancelled:false};
      plus.setPointerCapture(event.pointerId);
    });
    plus.addEventListener("pointermove",event=>{
      if(press?.id===event.pointerId&&(!onButton(event)||Math.hypot(event.clientX-press.x,event.clientY-press.y)>12))press.cancelled=true;
    });
    plus.addEventListener("pointerup",event=>{
      if(press?.id!==event.pointerId)return;
      const tapped=!press.cancelled&&onButton(event);
      press=null;
      if(tapped)spend(slot);
    });
    plus.addEventListener("lostpointercapture",event=>{if(press?.id===event.pointerId)press=null;});
    plus.addEventListener("pointercancel",event=>{if(press?.id===event.pointerId)press=null;});
    // Keyboard and assistive technology activate a button with a zero-detail click.
    plus.addEventListener("click",event=>{if(event.detail===0)spend(slot);});
  });
  return {paint,spend};
}
export function basicDamage(hero) {
  return hero.damage * (1+.055*((hero.level||1)-1));
}

function purchase(match,hero,key){
  const item=gear[key],plan=recipe(hero,key);
  if(!item||!plan.fits||match.result||hero.gold<plan.cost)return false;
  const consumed=new Set(plan.used);
  const inventory=hero.inventory.filter((_,i)=>!consumed.has(i));
  inventory.splice(plan.used.length?Math.min(...plan.used):inventory.length,0,key);
  hero.gold-=plan.cost;equip(hero,inventory);
  if(hero.preorder===key)hero.preorder=null;
  if(hero.id===match.playerId){
    match.lastPurchase=match.time;
    match.coinNotice={text:(plan.used.length?"已合成 ":"已装备 ")+item.name,until:match.time+2.25};
    match.events.push({type:"buy",id:++match.eventSeq,source:hero.id,team:hero.team,x:hero.x,z:hero.z,gear:key,price:plan.cost,ttl:1});
  }
  syncLocal(match,hero);match.rosterRevision=(match.rosterRevision||0)+1;return true;
}
export function buySupply(match,key){
  if(!match||!Object.hasOwn(gear,key))return false;prepareBuild(match);return purchase(match,player(match),key);
}
export function openFieldEconomy(match){
  for(const hero of match.units)if(hero.kind==="hero")hero.gold=hero.earnedGold=300;
  for(const team of prepareBuild(match))for(const hero of team)buyRecommended(match,hero);
}
export function sellSupply(match,slot){
  if(!match||match.result)return false;prepareBuild(match);
  const hero=player(match);if(typeof slot==="string")slot=hero.inventory.indexOf(slot);
  if(!Number.isInteger(slot)||slot<0||slot>=hero.inventory.length)return false;
  const item=gear[hero.inventory[slot]],refund=Math.floor(item.price*.60);
  equip(hero,hero.inventory.filter((_,i)=>i!==slot));hero.gold+=refund;
  match.lastPurchase=match.time;match.coinNotice={text:"已出售 "+item.name+" · +"+refund+" 金币",until:match.time+2.25};
  syncLocal(match,hero);match.rosterRevision=(match.rosterRevision||0)+1;return true;
}
function buyRecommended(match,hero=player(match)){
  if(!hero||hero.id===match.playerId&&!match.autoBuild)return;
  for(let i=0;i<16;i++){
    const next=offer(hero);if(!next||!purchase(match,hero,next.key))return;
  }
}
function award(match,hero,coins,xp,reason) {
  coins*=10;hero.gold+=coins; hero.earnedGold+=coins; hero.xp+=xp;
  const before=hero.level;
  while (hero.level<ascent.length && hero.xp>=ascent[hero.level]) hero.level++;
  if (hero.level>before) {
    const rise=hero.level-before;
    hero.maxHp+=40*rise;
    if (alive(hero)) hero.hp=Math.min(hero.maxHp,hero.hp+65*rise);
    if(hero.id!==match.playerId)train(hero);
    else if(match.autoSkillSlot>=0)train(hero,match.autoSkillSlot);
    if (alive(hero)) match.events.push({type:"level",id:++match.eventSeq,source:hero.id,sourceKind:"hero",sourceTeam:hero.team,
      team:hero.team,x:hero.x,z:hero.z,level:hero.level,ttl:.65});
  }
  if (hero.id===match.playerId && reason) match.coinNotice={text:reason+" +"+coins+" 金币",until:match.time+1.45};
  buyRecommended(match,hero);
  syncLocal(match,hero);
  match.rosterRevision=(match.rosterRevision||0)+1;
}
export function fieldIncome(match) {
  if (match.time<match.nextIncome) return;
  const teams=prepareBuild(match);
  if (match.time<match.nextIncome) return;
  const ticks=1+Math.floor((match.time-match.nextIncome)/4);
  match.nextIncome+=ticks*4;
  for (const team of teams) for (const hero of team) award(match,hero,ticks,0);
}

export function recordCombat(match,victim,source) {
  if (victim.kind!=="hero" || source?.kind!=="hero" || victim.team===source.team || !teamActor(source)) return;
  (victim.recentAttackers ??= {})[source.id]=match.time;
  source.drewWaveUntil=match.time+1.65;
}
function shareWave(match,team,killer,fallen) {
  const taker=killer.kind==="hero"?killer:null;
  if (taker) {
    taker.lastHits++;
    award(match,taker,10,12,"补刀");
    if (taker.id===match.playerId) match.events.push({type:"lastCoin",id:++match.eventSeq,source:taker.id,team:taker.team,x:fallen.x,z:fallen.z,coins:100,ttl:.92});
  }
  const nearby=team.filter(u=>u!==taker && alive(u) && distance(u,fallen)<=6.5);
  const share=nearby.length>1?.72:1;
  for(const u of nearby) award(match,u,Math.round((taker?3:6)*share),Math.round((taker?6:9)*share),"附近收兵");
}
function takeDown(match,teams,killer,victim) {
  const team=teams[1-victim.team],history=victim.recentAttackers||{};
  victim.recentAttackers={}; victim.deaths++; syncLocal(match,victim);
  let credited=teamActor(killer) && killer.team!==victim.team && killer.kind==="hero"?killer:null;
  const helpers=team.filter(u=>match.time-history[u.id]<=8);
  if (!credited && helpers.length) credited=helpers.reduce((a,b)=>history[a.id]>=history[b.id]?a:b);
  if (!credited && (!teamActor(killer)||killer.team===victim.team)) return;
  match.teamKills[1-victim.team]++;match.kills=match.teamKills[0];
  if (credited) {credited.kills++;award(match,credited,36,60,"击败");}
  for (const helper of helpers) {
    if (helper===credited) continue;
    helper.assists++;award(match,helper,18,32,"助攻");
  }
  match.rosterRevision=(match.rosterRevision||0)+1;
}
export function fieldBounty(match,killer,fallen) {
  const teams=prepareBuild(match);
  if (fallen.kind==="hero") {
    if(fallen.id===match.playerId)match.lastDefeat={at:match.time,
      source:killer?{kind:killer.kind,hero:killer.hero,lane:killer.lane,tier:killer.tier,name:killer.name}:null};
    takeDown(match,teams,killer,fallen);return;
  }
  if (!teamActor(killer) || fallen.team===killer.team) return;
  const team=teams[killer.team];
  if (fallen.kind==="minion") {shareWave(match,team,killer,fallen);return;}
  if (fallen.kind==="camp") {
    if(fallen.secured===killer.id && !fallen.paid){
      fallen.paid=true;
      award(match,killer,fallen.coins,fallen.xp,fallen.name);
    }
    return;
  }
  if (fallen.kind!=="tower" && !(fallen.kind==="keeper" && fallen.claimedBy===killer.team)) return;
  const tower=fallen.kind==="tower";
  for(const hero of team) {
    const near=hero===killer || alive(hero) && distance(hero,fallen)<=6.5;
    const coins=tower?(hero===killer?28:near?18:8):(near?22:8);
    const xp=tower?(hero===killer?50:near?36:12):(near?38:12);
    award(match,hero,coins,xp,tower?"破塔":"夺取河蟹");
  }
}
export function laneDamage(match,source,target) {
  if (source?.kind!=="minion" || !teamActor(source) || target.kind!=="tower" && target.kind!=="core") return 1;
  let bonus=1;
  for(const hero of prepareBuild(match)[source.team]) {
    if(hero.gearStats?.aura && alive(hero) && distance(hero,target)<=7.4) bonus=Math.max(bonus,1+hero.gearStats.aura);
  }
  return bonus;
}

export function markLaneUnit(match,point){
  const me=player(match);
  if(!alive(me)||!point)return null;
  let mark=null,radius=1.04;
  for(const unit of match.units){
    if((unit.kind!=="minion"&&unit.kind!=="camp")||unit.team===me.team||!alive(unit)||distance(me,unit)>14||!visibleTo(match,me.team,unit))continue;
    const r=distance(point,unit);if(r<=radius){mark=unit;radius=r;}
  }
  if(mark)match.laneMark={id:mark.id,until:match.time+3};
  return mark;
}
export function markedLaneUnit(match,me){
  const mark=match.laneMark;
  if(!mark||mark.until<match.time||!alive(me))return null;
  const unit=match.units.find(u=>u.id===mark.id&&alive(u)&&distance(me,u)<=14&&visibleTo(match,me.team,u));
  if(!unit)match.laneMark=null;
  return unit||null;
}

function setText(node,value) {
  const text=String(value);
  if (node.textContent!==text) node.textContent=text;
}
function kitName(hero,key) { return gear[key]?.name||key; }

export function fieldScoreboard(getMatch,playing,definitions,releaseInput) {
  const scoreFaceCrop=[[38,39,149,149],[19,20,182,182],[43,44,137,137],[33,38,155,155],[32,38,156,156],[31,38,160,160],[39,27,149,149]];
  const trigger=document.getElementById("score-open"),panel=document.getElementById("field-scoreboard");
  const closeButton=panel.querySelector("[data-score-close]"),sheet=panel.querySelector("[data-teams]");
  let previous=null,revision=-1,rows=[],headings=[];
  const el=(tag,cls)=>{const n=document.createElement(tag);n.className=cls;return n;};
  function paint() {
    if (!panel.open) return;
    const match=getMatch();
    if(!playing() || !match || match.result) {close();return;}
    if (previous===match && revision===match.rosterRevision) return;
    const teams=prepareBuild(match);
    if(previous!==match) {
      sheet.replaceChildren();rows=[];headings=[];
      for(const [side,team] of teams.entries()) {
        const section=el("section","score-team side-"+side),title=el("h3","team-line");
        const name=el("span","team-name"),sum=el("span","team-summary");
        setText(name,side===0?"我方":"敌方");title.append(name,sum);section.append(title);headings.push(sum);
        const list=el("ol","score-list");
        for(const hero of team) {
          const row=el("li","score-row"+(hero.id===match.playerId?" is-me":""));
          const face=el("i","score-face"),legend=el("span","score-identity"),upper=el("b","score-name"),
            rank=el("small","score-rank"),items=el("span","score-items"),figures=el("span","score-numbers"),
            kda=el("b","score-kda"),gold=el("small","score-gold");
          // At 25–30 CSS pixels each hero needs the eyes, brim or blindfold inside the tile.
          if(hero.hero===7){const src=document.querySelector('[data-hero="7"]').dataset.still;face.style.background="center / cover url("+src+")";}else{
          const [x,y,w,h]=scoreFaceCrop[hero.hero];
          const atlasWidth=224*scoreFaceCrop.length;face.style.backgroundSize=(atlasWidth/w*100)+"% "+(224/h*100)+"%";
          face.style.backgroundPosition=((hero.hero*224+x)/(atlasWidth-w)*100)+"% "+(y/(224-h)*100)+"%";}
          face.setAttribute("aria-hidden","true");
          setText(upper,definitions[hero.hero].name+(hero.id===match.playerId?" · 你":""));
          legend.append(upper,rank);figures.append(kda,gold);row.append(face,legend,items,figures);list.append(row);
          rows.push({hero,rank,items,kda,gold});
        }
        section.append(list);sheet.append(section);
      }
    }
    previous=match;revision=match.rosterRevision;
    for(const [side,team] of teams.entries()) {
      setText(headings[side],match.teamKills[side]+" 击败  ·  "+team.reduce((n,h)=>n+h.earnedGold,0)+" 总经济");
    }
    for(const {hero,rank,items,kda,gold} of rows) {
      setText(rank,"Lv."+hero.level+" · "+hero.lastHits+" 补刀"+(hero.hunts||hero.campsTaken?" · "+(hero.campsTaken||0)+" 野":""));
      setText(items,hero.inventory.map(k=>kitName(hero,k)).join(" · ") || "尚未购装");
      setText(kda,hero.kills+" / "+hero.deaths+" / "+hero.assists);
      setText(gold,hero.earnedGold+" 金币");
    }
  }
  function close() { if(panel.open) panel.close(); }
  function toggle() {
    if(panel.open) {close();return;}
    if(!playing()) return;
    releaseInput();panel.showModal();trigger.setAttribute("aria-expanded","true");paint();
    closeButton.focus({preventScroll:true});
  }
  trigger.addEventListener("click",toggle);closeButton.addEventListener("click",close);
  panel.addEventListener("close",()=>trigger.setAttribute("aria-expanded","false"));
  panel.addEventListener("click",event=>{
    if(event.target!==panel)return;
    const box=panel.getBoundingClientRect();
    if(event.clientX<box.left || event.clientX>box.right || event.clientY<box.top || event.clientY>box.bottom) close();
  });
  return {paint,toggle,close,isOpen:()=>panel.open};
}

export function fieldOutfitter(getMatch,playing,dirty,definitions,onOpen){
  const id=name=>document.getElementById(name),panel=id("field-stock"),map=id("shop-open"),open=id("field-supplies");
  const quick=id("quick-gear"),list=id("armory-list"),tabs=id("armory-tabs"),bag=id("armory-bag");
  const buy=id("armory-buy"),order=id("armory-order"),sell=id("armory-sell"),components=id("armory-recipe");
  const auto=panel.querySelector("[data-build]"),training=panel.querySelector("[data-train]");
  const sheet=new URL("./assets/river-armory-icons.webp",import.meta.url).href;
  document.body.style.setProperty("--armory-art",'url("'+sheet+'")');
  const allKeys=Object.keys(gear);
  function icon(node,key){
    const i=allKeys.indexOf(key);
    node.style.backgroundPosition=(i%8*100/7)+"% "+(Math.floor(i/8)*100/3)+"%";
  }
  const button=(label,action)=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.onclick=action;return b;};
  let shelf="plan",selected=null,ownedSlot=-1,prior=null,previousMatch,timestamp=-1;
  function close(){panel.hidden=true;open.setAttribute("aria-expanded","false");map.setAttribute("aria-expanded","false");}
  function choose(key,slot=-1){selected=key;ownedSlot=slot;paint(true);}
  function toggle(){
    if(!playing())return;
    if(!panel.hidden){close();return;}
    onOpen();panel.hidden=false;open.setAttribute("aria-expanded","true");map.setAttribute("aria-expanded","true");
    paint(true);
  }
  const tabButtons=Object.entries(shelves).map(([key,name])=>{
    const b=button(name,()=>{shelf=key;selected=null;ownedSlot=-1;paint(true);});
    tabs.append(b);return [key,b];
  });
  const slots=Array.from({length:6},(_,slot)=>{
    const b=button("",()=>{const hero=player(getMatch());if(hero.inventory[slot])choose(hero.inventory[slot],slot);});
    const art=document.createElement("i"),name=document.createElement("span");
    art.className="armory-icon";b.append(art,name);bag.append(b);return {b,art,name};
  });
  function transact(action){if(playing()&&action()){paint(true);dirty();}}
  buy.onclick=()=>transact(()=>buySupply(getMatch(),selected));
  sell.onclick=()=>transact(()=>{const ok=sellSupply(getMatch(),ownedSlot);ownedSlot=-1;return ok;});
  order.onclick=()=>{
    if(!playing()||!selected)return;const hero=player(getMatch());
    hero.preorder=hero.preorder===selected?null:selected;paint(true);dirty();
  };
  quick.onclick=()=>transact(()=>{const m=getMatch(),part=offer(player(m));return !!part&&buySupply(m,part.key);});
  map.onclick=open.onclick=toggle;panel.querySelector("[data-close]").onclick=close;
  auto.onclick=()=>{if(!playing())return;const m=getMatch();m.autoBuild=!m.autoBuild;
    try{localStorage.setItem("estuary-auto-shop-v1",m.autoBuild?"on":"off");}catch{}
    if(m.autoBuild)buyRecommended(m);paint(true);dirty();};
  training.onchange=()=>{if(playing()){setPlayerTraining(getMatch(),Number(training.value));paint(true);dirty();}};
  function paint(force=false){
    const m=getMatch();if(!m||!playing()||m.result){close();quick.hidden=true;return;}
    if(m!==previousMatch){previousMatch=m;selected=null;ownedSlot=-1;shelf="plan";prior=null;timestamp=-1;}
    if(!force&&m.time-timestamp<.16)return;timestamp=m.time;
    prepareBuild(m);const hero=player(m),goal=nextGoal(hero);
    const notice=m.coinNotice?.until>m.time?m.coinNotice.text:"";
    const key=[m.gold,hero.inventory.join(","),hero.preorder,shelf,selected,ownedSlot,panel.hidden,m.autoBuild,notice,m.autoSkillSlot,hero.skillRanks.join(","),hero.level].join("|");
    if(key===prior&&!force)return;prior=key;
    const suggested=offer(hero,goal);
    setText(map.querySelector("[data-wallet]"),String(m.gold));map.classList.toggle("can-buy",!!suggested);
    setText(id("purse-line"),notice||m.gold+" 金币 · 商店 ›");
    open.classList.toggle("received",m.lastPurchase!=null&&m.time-m.lastPurchase<.62);
    quick.hidden=!suggested||!panel.hidden;
    if(suggested){icon(quick.querySelector("i"),suggested.key);setText(quick.querySelector("b"),gear[suggested.key].name);
      setText(quick.querySelector("small"),String(suggested.cost));quick.setAttribute("aria-label","快捷购买"+gear[suggested.key].name+"，"+suggested.cost+"金币");}
    if(panel.hidden)return;
    setText(id("field-counter"),m.gold+" 金币");
    for(const [k,b] of tabButtons)b.setAttribute("aria-pressed",String(k===shelf));
    const plan=buildFor(hero);
    const keys=shelf==="plan"?[...new Set([...(goal?(recipe(hero,goal).missing.filter(k=>!gear[k].parts.length)):[]),...plan])]:allKeys.filter(k=>gear[k].shelf===shelf);
    if(!selected)selected=goal&&keys.includes(goal)?goal:keys[0];
    if(ownedSlot>=0&&hero.inventory[ownedSlot]!==selected)ownedSlot=-1;
    list.replaceChildren(...keys.map(k=>{
      const item=gear[k],b=button("",()=>choose(k)),art=document.createElement("i"),name=document.createElement("b"),cost=document.createElement("small");
      art.className="armory-icon";icon(art,k);name.textContent=item.name;cost.textContent=String(recipe(hero,k).cost);
      b.append(art,name,cost);b.setAttribute("aria-label","查看"+item.name);b.setAttribute("aria-pressed",String(selected===k));
      b.classList.toggle("pinned",k===hero.preorder);return b;
    }));
    const item=gear[selected],bill=recipe(hero,selected);
    icon(id("armory-emblem"),selected);setText(id("armory-name"),item.name);setText(id("armory-stats"),describe(selected));
    setText(id("armory-kind"),shelves[item.shelf]+(item.parts.length?" · 合成装":" · 基础装"));
    const used=new Set(bill.used);components.replaceChildren(...item.parts.map(part=>{
      const ownedIndex=hero.inventory.findIndex((k,i)=>k===part&&used.has(i));
      if(ownedIndex>=0)used.delete(ownedIndex);
      const b=button(gear[part].name+" · "+(ownedIndex>=0?"已持有":gear[part].price),()=>choose(part));
      if(ownedIndex>=0)b.className="held";return b;
    }));
    id("armory-tree").hidden=!item.parts.length;
    const credit=item.price-bill.cost;
    setText(id("armory-value"),credit?"总价 "+item.price+" · 已抵 "+credit:"总价 "+item.price);
    buy.disabled=!bill.fits||m.gold<bill.cost;
    setText(buy,!bill.fits?(item.shelf==="move"?"已装备鞋类":"装备栏已满"):m.gold<bill.cost?"还差 "+(bill.cost-m.gold):((credit?"合成 ":"购买 ")+bill.cost));
    order.setAttribute("aria-pressed",String(hero.preorder===selected));setText(order,hero.preorder===selected?"取消预购":"预购");
    sell.hidden=ownedSlot<0;if(ownedSlot>=0)setText(sell,"出售 +"+Math.floor(item.price*.60));
    for(const [i,{b,art,name}] of slots.entries()){
      const k=hero.inventory[i];b.disabled=!k;art.hidden=!k;if(k)icon(art,k);
      setText(name,k?gear[k].name:"空位");b.setAttribute("aria-label",k?"查看已装备"+gear[k].name:"空装备位");
      b.setAttribute("aria-pressed",String(ownedSlot===i));
    }
    setText(id("field-kit-note"),notice||(hero.preorder?"已预购 "+gear[hero.preorder].name:goal?"下一件 "+gear[goal].name:"推荐出装已完成"));
    setText(auto,m.autoBuild?"自动出装 开":"自动出装 关");auto.setAttribute("aria-pressed",String(m.autoBuild));
    if(training.value!==String(m.autoSkillSlot))training.value=String(m.autoSkillSlot);
    setText(training.options[1],"自动主升 "+definitions[hero.hero].skills[0]);setText(training.options[2],"自动主升 "+definitions[hero.hero].skills[1]);
    setText(panel.querySelector("[data-ranks]"),hero.skillRanks.join(" / ")+" · "+skillPoints(hero)+" 点可用");
  }
  return {paint,toggle,close,isOpen:()=>!panel.hidden};
}
