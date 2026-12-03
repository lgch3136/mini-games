const choices = document.getElementById("choices");
const start = document.getElementById("start");
const runtime = new URL("./game.min.js?v=studio-gaze3",import.meta.url);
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
function openingLabels(button){
  if(!button)return;
  const id=Number(button.dataset.hero),kit=button.lastElementChild.textContent;
  const labels=kit.split(" · ");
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
    control.addEventListener("click",async()=>{if(opening)return;const battle=await getEngine();battle.showLobbyHero(selected);battle.rehearseHero(slot);});
    kitBox.append(control);
  });
  document.getElementById("draft-play").textContent=tactics[id];
  document.getElementById("draft-model").style.backgroundPositionX=(id*25)+"%";
}
choices.addEventListener("click",event=>openingLabels(event.target.closest("[data-hero]")));
openingLabels(choices.querySelector("[aria-pressed=true]"));
choices.addEventListener("click",choose);
start.addEventListener("click",enter);

start.addEventListener("focus",warm,{once:true});

document.addEventListener("visibilitychange",()=>{if(!document.hidden)showHero();});
window.addEventListener("pageshow",showHero);
if(!document.hidden)showHero();
