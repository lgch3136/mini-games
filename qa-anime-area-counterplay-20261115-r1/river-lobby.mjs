import {selectionHall} from "./selection-hall.mjs?v=courtmanga1";
import {primeGallery} from "./gallery-catalog.mjs?v=courtface1";
import {livingRoster} from "./living-roster.mjs?v=ink67b320cbdbc4";
import {skillGuide} from "./skill-guide.mjs?v=courtface1";
import {supportDraft} from "./summoner-controls.mjs?v=sculpt2";
import {draftScore} from "./draft-score.mjs?v=gloaming1";
import {skillIcon} from "./skill-icon.mjs?v=sculpt2";
import {observatorySky} from "./observatory-sky.mjs?v=courtface1";
import {heroDefinitions} from "./hero-codex.mjs?v=courtface1";
import {buildFor,gear} from "./gear-catalog.mjs?v=sculpt2";
const choices = document.getElementById("choices");
const start = document.getElementById("start");
const music=draftScore(document.getElementById("menu"),document.getElementById("draft-music"));
const hall=selectionHall(document.getElementById("menu"));
const runtime = new URL("./game.min.js?v=ink67b320cbdbc4",import.meta.url);
let gestureTicket=0;
let warming = false, opening = false, selected = 0;

// Download on a deliberate hero choice. No WebGL context is needed to browse these cards.
function warm() {
  if (warming || document.hidden) return;
  warming = true;
  for (const href of [runtime.href,new URL("./vendor/three.core.min.js",runtime).href,new URL("./vendor/three.module.min.js",runtime).href]) {
    const link = document.createElement("link"); link.rel = "modulepreload"; link.href = href;
    document.head.append(link);
  }
}


function choose(event) {
  const button = event.target.closest("[data-hero]");
  if (opening || !button || !choices.contains(button)) return;
  const next=Number(button.dataset.hero);
  if(next===selected){if(!stage.classList.contains("studio-ready"))showHero();return;}
  selected=next;gestureTicket++;hall.sound(next);
  const bio=document.querySelector(".foyer-bio");
  if(bio){bio.removeAttribute("data-arriving");void bio.offsetWidth;bio.setAttribute("data-arriving","");}
  revealChoice(button);
  for (const other of choices.querySelectorAll("[data-hero]")) {
    other.classList.toggle("selected", other === button);
    other.setAttribute("aria-pressed", String(other === button));
  }
  openingLabels(button);showHero();
}

// Only scroll the roster. Rotating the screen can change both the
// scroll axis and the number of cards that fit in a single row.
function revealChoice(button){
  if(opening||!button||!choices.clientWidth||!choices.clientHeight)return;
  const card=button.getBoundingClientRect(),rail=choices.getBoundingClientRect();
  if(card.left<rail.left||card.right>rail.right)choices.scrollLeft+=(card.left+card.right-rail.left-rail.right)/2;
  if(card.top<rail.top||card.bottom>rail.bottom)choices.scrollTop+=(card.top+card.bottom-rail.top-rail.bottom)/2;
}

// Keep Tab and assistive technology in the hero picker until the match owns the screen.
const menu=document.getElementById("menu"), blocked=new Set();
function updateDraftFocus(){
  if(menu.classList.contains("hidden")){
    for(const element of blocked)element.inert=false;
    blocked.clear();return;
  }
  for(const element of document.body.children){
    if(element!==menu&&!element.inert&&element.matches("section,div,header,nav,aside,main,footer")){
      element.inert=true;blocked.add(element);
    }
  }
}
new MutationObserver(updateDraftFocus).observe(menu,{attributes:true,attributeFilter:["class"]});
updateDraftFocus();
const stage=document.getElementById("draft-stage");
const atmosphere=observatorySky(menu,stage);
const seal=document.getElementById("draft-sigil");
const previewStatus=document.getElementById("draft-status");
// Hero signatures use the same five inks as the rest of the draft. These paths
// are drawn once at selection time and need neither an image fetch nor WebGL.
const signaturePaths=[
 ["M52 108 Q81 117 108 97 C135 75 119 50 96 55 C72 60 69 88 88 94 C105 98 116 81 104 74 Q92 69 88 83","M46 111 Q62 94 65 70 M63 98 Q53 104 46 111 M115 61 Q129 53 141 39"],
 ["M51 93 C51 63 63 46 82 44 C105 44 119 63 121 92 M45 94 Q86 80 128 94 L128 101 Q90 88 46 101 Z","M52 104 Q58 127 87 128 Q111 127 120 103 M86 112 L86 127 M72 43 Q83 38 94 43"],
 ["M45 97 C57 73 69 53 84 57 C98 62 103 94 115 94 C136 94 137 61 117 62 C102 62 92 91 76 101 C62 111 50 109 43 99","M48 65 Q72 42 94 49 M82 117 Q108 120 128 101"],
 ["M54 104 Q61 80 78 55 L75 79 Q94 70 105 42 Q110 61 103 77 Q124 77 135 61 Q126 89 109 98 Q111 88 112 84 Q95 96 91 118 L87 102 Q66 115 52 120 Z"],
 ["M34 100 Q78 73 140 90 Q149 94 137 100 Q88 118 37 107 Q30 106 34 100 Z","M58 90 C60 63 69 51 92 52 C110 54 117 70 123 86 M59 80 Q93 84 117 76 M63 76 Q88 79 114 73"]
,
 ["M38 88 C34 56 73 52 80 76 C84 103 45 117 38 88 Z M91 78 C97 53 136 55 136 81 C136 111 96 111 91 78 Z M79 76 Q85 68 92 76","M48 110 L84 98 L120 111 L86 116 Z"],
 ["M81 36 L93 48 L89 76 Q109 49 132 60 Q126 84 97 91 L87 120 L76 93 Q51 88 44 65 Q62 52 78 78 Z","M70 111 L85 123 L101 108"],
 ["M48 102 Q29 110 45 128 Q61 139 73 117 L128 86 L122 65 L104 54 L81 47 Z","M48 102 L73 117 M56 105 L104 54 M65 111 L122 65 M59 86 L90 105"]
];
const sealInks=["#ffda8b","#cfecdf","#e4d3ff","#ffcc85","#f3c788","#b6deeb","#d1eafa","#ffd59c"];
function paintSeal(id){
  const ctx=seal.getContext("2d");if(!ctx)return;
  ctx.setTransform(2,0,0,2,-12,-7);ctx.clearRect(0,0,180,180);
  ctx.strokeStyle=sealInks[id];ctx.lineCap="round";ctx.lineJoin="round";
  for(const [i,path] of signaturePaths[id].entries()){
    ctx.lineWidth=i?2.2:3.8;ctx.stroke(new Path2D(path));
  }
}
function previewFailed(){
  stage.classList.remove("studio-ready");stage.setAttribute("aria-busy","false");
  previewStatus.textContent="模型预览暂不可用";
}
let engine,openingHero=0;
async function getEngine(){return engine??=await import(runtime.href);}
async function showHero(){
  if(document.hidden||opening||document.getElementById("menu").classList.contains("hidden"))return;
  const serial=++openingHero;
  if(!stage.classList.contains("studio-ready"))primeGallery(selected);
  try{const battle=await getEngine();if(serial===openingHero&&!opening)await battle.showLobbyHero(selected);}
  catch{if(serial===openingHero&&!opening)previewFailed();}
}
let pendingAudio = null;
function releasePendingAudio() {
  const context = pendingAudio;
  pendingAudio = null;
  if (context && context.state !== "closed") context.close().catch(() => {});
}
window.addEventListener("pagehide", releasePendingAudio);

function unlockAudio() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return null;
  try {
    const context = new Context();
    context.resume().catch(() => {});
    return context;
  } catch { return null; }
}

async function enter() {
  if (opening) return;
  music.leave();hall.hush();opening = true; start.disabled = true; start.setAttribute("aria-busy","true");
  const label = start.textContent;
  start.textContent = "正在进入战场…";
  const audio = pendingAudio = boot.audio||unlockAudio();boot.audio=null;
  try {
    const battle = await getEngine();
    await battle.prepareFromLobby(selected);
    if (document.hidden || (audio && pendingAudio !== audio)) {
      releasePendingAudio();
      opening = false;music.restore(); start.onclick = null;
      start.disabled = false; start.removeAttribute("aria-busy"); start.textContent = label;
      return;
    }

    start.disabled = false; start.removeAttribute("aria-busy"); start.textContent = label;
    battle.selectFromLobby(selected);
    battle.enterFromLobby(audio);
    pendingAudio = null;opening=false;
  } catch {
    releasePendingAudio();music.restore();
    start.disabled = false; start.removeAttribute("aria-busy"); start.textContent = "重新载入战场";
    start.onclick = null;
    start.removeEventListener("click",enter);
    start.addEventListener("click",() => location.reload(),{once:true});
  }
}
const openingSkill=document.getElementById("opening-skill");
const tactics=[
 "影分身切入侧面，用掌前螺旋丸截住退路。2.8 秒内可归影。",
 "任意门留下入口。绕到侧翼，让两端的空气炮形成交叉火力。",
 "用苍把兵线拢到一处，苍核保留四秒。把虚式落在核旁可双重引爆。",
 "命中气弹或定身蓄气普攻积气。用气刷新气弹追击，或留给龟派气功。",
 "手枪先抓住前排，再用火箭贴身。目标退入草中能切断牵引。",
 "出脚后横移，等兵线让出射角。滑行五格后的强踢可穿过首名小兵，麻醉针留给追兵。",
 "开盾接住火力。六秒内交出光线，把计时器储存的能量还给敌人。",
 "轻吊越过前排，踩进光圈接回球。左右换位，打出决胜三拍。"
];
function updateGear(id){
 const list=document.getElementById("draft-gear"),hunts=document.getElementById("opening-role").value==="hunt";
 list.replaceChildren(...buildFor({hero:id,hunts}).slice(0,3).map(key=>{
   const li=document.createElement("li"),icon=document.createElement("i"),cell=Object.keys(gear).indexOf(key);
   icon.className="armory-icon";icon.setAttribute("aria-hidden","true");icon.style.backgroundPosition=(cell%8*100/7)+"% "+(Math.floor(cell/8)*100/3)+"%";
   li.append(icon,document.createTextNode(gear[key].name));return li;
 }));
}
let activeSkill=0;
const chain=document.getElementById("draft-chain");
const combinations=[
  [[1,"留下分身"],[0,"贴身截击"]],
  [[2,"开门换位"],[0,"两端齐射"]],
  [[0,"聚敌留核"],[2,"瞄准苍核"]],
  [[0,"命中积气"],[1,"消耗气刷新"],[0,"再次发射"]],
  [[0,"抓住前排"],[1,"牵引贴身"]],
  [[1,"滑行五格"],[0,"强踢穿兵"]],
  [[1,"开盾蓄光"],[2,"增强光束"]],
  [[0,"轻吊后排"],[1,"扑救回球"],[2,"变线连扣"]]
];
function chainReady(id){
  chain.setAttribute("aria-pressed","false");
  chain.textContent="▷ 连招 "+combinations[id].map(([k])=>"QER"[k]).join("·");
  chain.setAttribute("aria-label","演练连招，"+combinations[id].map(([k])=>heroDefinitions[id].skills[k]).join("接"));
}
chain.addEventListener("click",async()=>{
  if(opening)return;
  const ticket=++gestureTicket,id=selected,sequence=combinations[id];
  if(chain.getAttribute("aria-pressed")==="true"){
    chainReady(id);showSkill(id,activeSkill);return;
  }
  chain.setAttribute("aria-pressed","true");chain.textContent="准备演练…";
  try{
    const battle=await getEngine();
    if(ticket!==gestureTicket||opening||selected!==id||document.hidden){if(ticket===gestureTicket)chainReady(id);return;}
    await battle.showLobbyHero(id);
    function play(step){
      if(ticket!==gestureTicket||opening||selected!==id)return;
      if(document.hidden||step===sequence.length){chainReady(id);showSkill(id,activeSkill);return;}
      const [slot,beat]=sequence[step];
      showSkill(id,slot);
      document.getElementById("hall-ability").textContent=beat+" · "+heroDefinitions[id].skills[slot];
      document.getElementById("skill-caption").textContent=tactics[id];
      chain.textContent="■ 连招 "+(step+1)+" / "+sequence.length;
      chain.setAttribute("aria-label","结束连招演练");
      battle.rehearseHero(slot,()=>play(step+1),step);
    }
    play(0);
  }catch{if(!opening&&ticket===gestureTicket){chainReady(id);previewFailed();}}
});
function showSkill(id,slot){
 const guide=skillGuide(id,slot);
 activeSkill=slot;hall.skill(guide);
 document.getElementById("draft-detail-name").textContent=guide.name+"　·　"+guide.type;
 document.getElementById("draft-timing").textContent=guide.unlock+"　·　基础冷却 "+guide.cooldown+" 秒　·　起手 "+guide.windup+" 秒";
 document.getElementById("draft-explain").textContent=guide.summary;
 document.getElementById("skill-caption").textContent=guide.summary;
 for(const cell of document.querySelectorAll("[data-guide]"))cell.textContent=guide[cell.dataset.guide];
 for(const btn of document.querySelectorAll("#draft-kit button,#plan-abilities button"))btn.setAttribute("aria-pressed",String(Number(btn.dataset.slot)===slot));
}
const lightRoster=livingRoster(menu,choices);
function openingLabels(button){
  if(!button)return;
  const id=Number(button.dataset.hero),labels=heroDefinitions[id].skills;
  if(labels?.length>=2)for(let slot=0;slot<2;slot++)openingSkill.querySelector('option[value="'+slot+'"]').textContent=labels[slot].trim();
  const name=document.getElementById("draft-name");
  name.textContent=button.querySelector("b").textContent;document.getElementById("plan-hero").textContent=name.textContent;name.classList.toggle("long",id===4);
  document.getElementById("menu").style.setProperty("--hero-tint",["#edc479","#93d9dd","#cbbaee","#f8bb75","#e7bd87","#a8d9eb","#b6dce8","#ffc789"][id]);
  document.getElementById("draft-role").textContent=button.querySelector("em").textContent;
  const kitBox=document.getElementById("draft-kit");kitBox.replaceChildren();
  const planSkills=document.getElementById("plan-abilities");planSkills.replaceChildren();
  labels.forEach((label,slot)=>{
    const control=document.createElement("button");control.type="button";control.className="rehearse";control.dataset.slot=slot;
    const key=document.createElement("kbd");key.textContent=["Q","E","R"][slot];
    const icon=document.createElement("i");icon.className="skill-seal";icon.setAttribute("aria-hidden","true");
    skillIcon(icon,id,slot);
    icon.append(key);control.append(icon,document.createTextNode(label.trim()));control.setAttribute("aria-label","预览"+label.trim()+"动作");
    control.addEventListener("click",async()=>{if(opening)return;const ticket=++gestureTicket;chainReady(id);showSkill(id,slot);try{const battle=await getEngine();if(selected===id&&!opening){await battle.showLobbyHero(id);if(ticket===gestureTicket&&selected===id&&!opening&&activeSkill===slot)battle.rehearseHero(slot);}}catch{if(selected===id&&!opening)previewFailed();}});
    kitBox.append(control);
    const note=document.createElement("button");note.type="button";note.dataset.slot=slot;note.textContent=label.trim();
    const medal=document.createElement("i");medal.className="guide-medallion";medal.setAttribute("aria-hidden","true");skillIcon(medal,id,slot);note.prepend(medal);
    note.addEventListener("click",()=>showSkill(id,slot));planSkills.append(note);
  });
  chainReady(id);showSkill(id,0);updateGear(id);
  const hero=heroDefinitions[id];hall.pick(button,hero);
  for(const key of ["hp","damage","range"])document.getElementById("draft-"+key).textContent=String(hero[key]);
  document.getElementById("draft-play").textContent=tactics[id];
  document.getElementById("plan-play").textContent=tactics[id];
  paintSeal(id);lightRoster(id);atmosphere.select(id);
  if(stage.dataset.hero!==String(id)||!stage.classList.contains("studio-ready")){
    delete stage.dataset.rehearsalPhase;delete stage.dataset.renderedHero;
    const result=stage.querySelector(".rehearsal-result");if(result){result.hidden=true;result.textContent="";}
    stage.dataset.hero=String(id);stage.tabIndex=-1;stage.setAttribute("aria-label","英雄预览");stage.classList.remove("studio-ready");stage.setAttribute("aria-busy","true");
    previewStatus.textContent="正在载入英雄模型…";
  }
}
const boot={};
document.dispatchEvent(new CustomEvent("crossroads-foyer-ready",{detail:boot}));
const firstChoice=choices.querySelector("[aria-pressed=true]");
revealChoice(firstChoice);
if(typeof ResizeObserver==="function"){
  const railSize=new ResizeObserver(()=>revealChoice(choices.querySelector("[aria-pressed=true]")));
  railSize.observe(choices);
}
selected=Number(firstChoice.dataset.hero);
openingLabels(firstChoice);
choices.addEventListener("click",choose);
for(const [button,step] of [["draft-prev",-1],["draft-next",1]])document.getElementById(button).addEventListener("click",()=>{
 const roster=choices.querySelectorAll("[data-hero]");roster[(selected+step+roster.length)%roster.length].click();
});
for(const btn of choices.querySelectorAll("[data-hero]"))btn.setAttribute("aria-label",heroDefinitions[Number(btn.dataset.hero)].name);
choices.addEventListener("keydown",event=>{
 const keys=["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"];if(!keys.includes(event.key))return;
 const roster=Array.from(choices.querySelectorAll("[data-hero]")),i=roster.indexOf(event.target);if(i<0)return;
 event.preventDefault();const j=event.key==="Home"?0:event.key==="End"?roster.length-1:(i+(["ArrowRight","ArrowDown"].includes(event.key)?1:-1)+roster.length)%roster.length;
 roster[j].focus();roster[j].click();
});
document.getElementById("opening-role").addEventListener("change",()=>updateGear(selected));
const plan=document.getElementById("draft-plan"),prepare=document.getElementById("draft-prepare");
function planChanged(){document.dispatchEvent(new Event("draft-plan-change"));}
const spellDock=document.getElementById("draft-summoner"),focusSpell=supportDraft();
const guideTrigger=document.getElementById("open-skill-guide"),trySkill=document.getElementById("try-guide-skill");
let returnButton=prepare;
for(const trigger of [prepare,spellDock,guideTrigger])trigger.addEventListener("click",()=>{
  if(opening||plan.open)return;
  returnButton=trigger;
  const guideOnly=trigger===guideTrigger;
  plan.classList.toggle("guide-only",guideOnly);
  document.getElementById("plan-title").textContent=guideOnly?"技能详解":"备战设置";
  document.getElementById("close-plan").setAttribute("aria-label",guideOnly?"关闭技能详解":"关闭备战设置");
  plan.showModal();planChanged();
  if(trigger===spellDock)focusSpell();else plan.scrollTop=0;
});
trySkill.addEventListener("click",()=>{
  const button=document.querySelector('#draft-kit [data-slot="'+activeSkill+'"]');
  returnButton=button;plan.close();button.click();
});
document.getElementById("close-plan").addEventListener("click",()=>plan.close());
plan.addEventListener("close",()=>{planChanged();returnButton.focus({preventScroll:true});});
plan.addEventListener("click",e=>{
  if(e.target!==plan)return;
  const r=plan.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)plan.close();
});
start.addEventListener("click",enter);

start.addEventListener("focus",warm,{once:true});

document.addEventListener("visibilitychange",()=>{if(!document.hidden)showHero();});
window.addEventListener("pageshow",showHero);
if(boot.enter)enter();else if(!document.hidden)showHero();
