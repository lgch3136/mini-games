import {heroDefinitions} from "./hero-codex.mjs?v=resonance4";
import {buildFor,gear} from "./gear-catalog.mjs?v=canyon-armory2";
const choices = document.getElementById("choices");
const start = document.getElementById("start");
const runtime = new URL("./game.min.js?v=resonance4",import.meta.url);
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
  if (!button || !choices.contains(button)) return;
  selected = Number(button.dataset.hero);
  for (const other of choices.querySelectorAll("[data-hero]")) {
    other.classList.toggle("selected", other === button);
    other.setAttribute("aria-pressed", String(other === button));
  }
  showHero();
}

let engine,openingHero=0;
async function getEngine(){return engine??=await import(runtime.href);}
async function showHero(){
  if(document.hidden||opening||document.getElementById("menu").classList.contains("hidden"))return;
  const serial=++openingHero;
  try{const battle=await getEngine();if(serial===openingHero&&!opening)battle.showLobbyHero(selected);}
  catch{document.getElementById("draft-stage").dataset.unavailable="true";}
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
  opening = true; start.disabled = true; start.setAttribute("aria-busy","true");
  const label = start.textContent;
  start.textContent = "正在进入战场…";
  const audio = pendingAudio = unlockAudio();
  try {
    const battle = await getEngine();
    await battle.prepareFromLobby(selected);
    if (document.hidden || (audio && pendingAudio !== audio)) {
      releasePendingAudio();
      opening = false; start.onclick = null;
      start.disabled = false; start.removeAttribute("aria-busy"); start.textContent = label;
      return;
    }

    start.disabled = false; start.removeAttribute("aria-busy"); start.textContent = label;
    battle.selectFromLobby(selected);
    battle.enterFromLobby(audio);
    pendingAudio = null;opening=false;
  } catch {
    releasePendingAudio();
    start.disabled = false; start.removeAttribute("aria-busy"); start.textContent = "重新载入战场";
    start.onclick = null;
    start.removeEventListener("click",enter);
    start.addEventListener("click",() => location.reload(),{once:true});
  }
}
const openingSkill=document.getElementById("opening-skill");
const tactics=[
  "近身用螺旋丸换血，把影分身留给追击或脱身。",
  "用空气炮压住兵线，留竹蜻蜓拉开距离，四级后用任意门支援。",
  "用术式消耗，遇到敌方弹道时开无下限掩护兵线。",
  "轻点气弹自动瞄准，拖动可预判走位。敌兵会挡弹，从侧面出手。",
  "手枪碰到前排就收拳。用火箭绕开兵线，机关枪左右连打四拳。"
];
const notes=[
 ["向指定方向贴近，以掌中的旋转查克拉打击近身敌人。","留下分身并向前突进，用来追击或拉开距离。","在目标区域卷起风遁，对范围内的敌人造成伤害。"],
 ["朝瞄准方向发射压力波，对直线内的敌人造成伤害和短暂眩晕。","启动竹蜻蜓获得飞行加速，主动拉开与近战敌人的间距。","从任意门转移到指定落点，支援另一处交战。"],
 ["在指定区域发动苍，打击聚在一起的敌人。","展开无下限，拦截迎面的敌方弹道。","在瞄准的落点释放虚式，对范围内的敌人造成伤害和短暂控制。"],
 ["抬手发射气弹，提前瞄准移动中的目标。","向瞄准方向瞬身，重新选择出手位置。","站定蓄劲后，沿瞄准方向释放龟派气功。"],
 ["直拳沿瞄准方向伸出，接触前排后收拳。","拉长双臂向前突进，换一个角度切入。","双手交替打出四拳，沿瞄准方向压制敌人。"]
];
function updateGear(id){
 const list=document.getElementById("draft-gear"),hunts=document.getElementById("opening-role").value==="hunt";
 list.replaceChildren(...buildFor({hero:id,hunts}).slice(0,3).map(key=>{
   const li=document.createElement("li"),icon=document.createElement("i"),cell=Object.keys(gear).indexOf(key);
   icon.className="armory-icon";icon.setAttribute("aria-hidden","true");icon.style.backgroundPosition=(cell%8*100/7)+"% "+(Math.floor(cell/8)*100/3)+"%";
   li.append(icon,document.createTextNode(gear[key].name));return li;
 }));
}
function showSkill(id,slot){
 const hero=heroDefinitions[id];
 document.getElementById("draft-detail-name").textContent=hero.skills[slot];
 document.getElementById("draft-timing").textContent=(slot===2?"四级可学":"一级可选")+"　·　基础冷却 "+hero.cds[slot]+" 秒";
 document.getElementById("draft-explain").textContent=notes[id][slot];
 for(const btn of document.querySelectorAll("#draft-kit button"))btn.setAttribute("aria-pressed",String(Number(btn.dataset.slot)===slot));
}
function openingLabels(button){
  if(!button)return;
  const id=Number(button.dataset.hero),labels=heroDefinitions[id].skills;
  if(labels?.length>=2)for(let slot=0;slot<2;slot++)openingSkill.querySelector('option[value="'+slot+'"]').textContent=labels[slot].trim();
  const name=document.getElementById("draft-name");
  name.textContent=button.querySelector("b").textContent;name.classList.toggle("long",id===4);
  document.getElementById("menu").style.setProperty("--hero-tint",["#edc479","#93d9dd","#cbbaee","#f8bb75","#e7bd87"][id]);
  document.getElementById("draft-role").textContent=button.querySelector("em").textContent;
  const kitBox=document.getElementById("draft-kit");kitBox.replaceChildren();
  labels.forEach((label,slot)=>{
    const control=document.createElement("button");control.type="button";control.className="rehearse";control.dataset.slot=slot;
    const key=document.createElement("kbd");key.textContent=["Q","E","R"][slot];
    const icon=document.createElement("i");icon.className="skill-seal";icon.setAttribute("aria-hidden","true");
    const cell=1+id*3+slot;icon.style.backgroundPosition=(cell%4*100/3)+"% "+(Math.floor(cell/4)*100/3)+"%";
    icon.append(key);control.append(icon,document.createTextNode(label.trim()));control.setAttribute("aria-label","预览"+label.trim()+"动作");
    control.addEventListener("click",async()=>{if(opening)return;showSkill(id,slot);try{const battle=await getEngine();if(selected===id&&!opening){battle.showLobbyHero(id);battle.rehearseHero(slot);}}catch{document.getElementById("draft-stage").dataset.unavailable="true";}});
    kitBox.append(control);
  });
  showSkill(id,0);updateGear(id);
  const hero=heroDefinitions[id];
  for(const key of ["hp","damage","range"])document.getElementById("draft-"+key).textContent=String(hero[key]);
  document.getElementById("draft-play").textContent=tactics[id];
  document.getElementById("draft-model").style.backgroundPositionX=(id*25)+"%";
}
choices.addEventListener("click",event=>openingLabels(event.target.closest("[data-hero]")));
openingLabels(choices.querySelector("[aria-pressed=true]"));
choices.addEventListener("click",choose);
for(const [button,step] of [["draft-prev",-1],["draft-next",1]])document.getElementById(button).addEventListener("click",()=>{
 const roster=choices.querySelectorAll("[data-hero]");roster[(selected+step+roster.length)%roster.length].click();
});
for(const btn of choices.querySelectorAll("[data-hero]"))btn.setAttribute("aria-label",heroDefinitions[Number(btn.dataset.hero)].name);
choices.addEventListener("keydown",event=>{
 const keys=["ArrowUp","ArrowDown","Home","End"];if(!keys.includes(event.key))return;
 const roster=Array.from(choices.querySelectorAll("[data-hero]")),i=roster.indexOf(event.target);if(i<0)return;
 event.preventDefault();const j=event.key==="Home"?0:event.key==="End"?roster.length-1:(i+(event.key==="ArrowDown"?1:-1)+roster.length)%roster.length;
 roster[j].focus();roster[j].click();
});
document.getElementById("opening-role").addEventListener("change",()=>updateGear(selected));
start.addEventListener("click",enter);

start.addEventListener("focus",warm,{once:true});

document.addEventListener("visibilitychange",()=>{if(!document.hidden)showHero();});
window.addEventListener("pageshow",showHero);
if(!document.hidden)showHero();
