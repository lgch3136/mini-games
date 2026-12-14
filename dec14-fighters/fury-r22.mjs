import {combatContactRead} from "../qa-fury-versus-read-20261128-r81/contact-read.mjs";
import {HarborFight as Fight} from "./harbor-r22.mjs";
import {sampleMeiJump} from "../qa-fury-lin-air-20261126-r3/mei-jump.mjs?v=20261126-mei-r5";
import {sampleLinJump} from "../qa-fury-lin-air-20261126-r3/lin-jump.mjs?v=20261126-lin-air-r3";
import {arcadeStop,arcadeResult} from "../english-word-fury/arcade-stops.mjs?v=20261124-tumble1";
import { rememberCombat, storedMedal } from "../english-word-fury/dojo.mjs?v=20260930-quality-r1&mobile=20260930-quality-r2";
import {
  ROSTER,
  MOVES,
  VERSION,
  clamp,
} from "../english-word-fury/combat.mjs?v=clinch-fold3-release1";
import { ArenaView as RevisedView, sampleFloorContact as revisedFloor } from "./harbor-view-r22.mjs";
import {sampleLandings} from "../english-word-fury/neutral-landing-r2.mjs?v=harbor-guard3";
import { FuryAudio } from "../english-word-fury/sound.mjs?v=20261125-sound-park1";
const privateRecords = {
  getItem: key => localStorage.getItem("qa-fury-shoulder-20261214-r22:" + key),
  setItem: (key,value) => localStorage.setItem("qa-fury-shoulder-20261214-r22:" + key,value),
};
const $ = (id) => document.getElementById(id);
import {duelRival, arenaMode, duelResult} from "../qa-fury-sweep-rise-20261128-r11/duel-flow.mjs";
const duelMode = () => $("mode").value === "duel";
function chooseOpponent() { return duelMode() ? duelRival(hero) : (hero + 1) % 3; }
function updateDuelMenu() {
  const duel = duelMode();
  const buttons = [...document.querySelectorAll("[data-hero]")];
  if (duel && hero > 1) hero = 0;
  opponent = chooseOpponent();
  buttons.forEach(b => {
    b.hidden = duel && Number(b.dataset.hero) > 1;
    b.classList.toggle("selected", Number(b.dataset.hero) === hero);
  });
  setText("hero-description", duel
    ? hero === 0
      ? "对手：赤绫。先停在脚尖外，等腿收回，再前进一步接轻拳。"
      : "对手：凌风。见他沉肩就退半步。拳落空时向前补一步，趁他仍在收肩用 K 反击。"
    : ROSTER[hero].text);
  setText("start-btn", duel ? "开始对决 →" : "进入擂台 →");
}
const qaVariant = new URLSearchParams(location.search).get("clip");
const clipEnabled = ["before","after"].includes(qaVariant);
const legacy = qaVariant === "before" ? await import("../qa-fury-painted-return-20261201-r16/view-duel-air.mjs") : null;
const ArenaView=legacy?.ArenaView||RevisedView, sampleFloorContact=legacy?.sampleFloorContact||revisedFloor;
let clip=null;
if(clipEnabled){
  const {arenaClip}=await import("../qa-fury-versus-read-20261128-r81/arena-clip.mjs");
  $("clip-qa").hidden=false;
  $("clip-variant").textContent=qaVariant==="before"?"R16 · 改前":"R22 · 重拳沉肩";
  clip=arenaClip({button:$("clip-start"),save:$("clip-save"),status:$("clip-status"),variant:qaVariant});
  $("clip-start").addEventListener("click",()=>{
    if(mode!=="playing"||$("arena").dataset.venue==="ferry"){
      $("clip-status").textContent="请先进入港城擂台。";return;
    }
    clip.start(view);
    document.activeElement?.blur();
  });
}
const sound = new FuryAudio(checkAudioFrame);
let audioWaitingForFrame = false;
function checkAudioFrame() {
  if (document.hidden || (performance.now() - last > 1250 && !document.hasFocus())) {
    pause();
    return false;
  }
  // A focused window can stall too. Resume its audio on the next actual game frame.
  if (performance.now() - last > 1250) {
    sound.pause();
    audioWaitingForFrame = true;
    return false;
  }
  return mode === "playing" && !destroyed;
}
let view,
  game = new Fight(),
  hero = 0,
  opponent = 1,
  mode = "menu",
  raf = 0,
  last = 0,
  accumulator = 0;
let calloutUntil = 0,
  comboUntil = 0,
  wordIndex = 0,
  letterIndex = 0,
  wordDelay = 0,
  wordsDone = 0,
  lastHud = -1,
  ladder = 0;
let nextPaint=0,paintedAt=0,paintCount=0;
const ecoPaint=$("eco-paint");
try { ecoPaint.checked=localStorage.getItem("qa-fury-shoulder-20261214-r22:fury-render-rate-v1")==="30"; } catch {}
ecoPaint.addEventListener("change",()=>{
  nextPaint=paintedAt=0;
  try { localStorage.setItem("qa-fury-shoulder-20261214-r22:fury-render-rate-v1",ecoPaint.checked?"30":"60"); } catch {}
});
const perf = { frames: [], work: [], steps: 0, inputEvents: 0, dropped: 0 };
const sources = new Map(),
  keys = new Map();
let joyPointer = null,
  guideResume = false,
  destroyed = false;
const coarse = matchMedia("(any-pointer:coarse)");
const portraitControls = matchMedia("(max-width:680px) and (orientation:portrait)");
function useTouchControls() {
  return portraitControls.matches || coarse.matches || navigator.maxTouchPoints > 0;
}
const bank = Object.values(window.PROJECT_VOCAB || {})
  .flat()
  .filter((w) => /^[a-z]{3,10}$/.test(w.en));
const unique = [...new Map(bank.map((w) => [w.en, w])).values()];
const fallback = [
  { en: "brave", zh: "勇敢的" },
  { en: "focus", zh: "专注" },
  { en: "strike", zh: "打击" },
];
const words = unique.length ? unique : fallback;
wordIndex = Math.floor(Math.random() * words.length);
function setText(id, value) {
  const e = $(id),
    s = String(value);
  if (e.textContent !== s) e.textContent = s;
}
function preview() {
  if (view?.ready && !document.hidden) {
    view.resize();
    view.render(game, null, 1, 0);
  }
}
function showWord() {
  const w = words[wordIndex % words.length];
  setText("meaning", w.zh);
  const el = $("letters");
  el.replaceChildren();
  [...w.en.toUpperCase()].forEach((letter, i) => {
    const span = document.createElement("span");
    span.textContent = letter;
    span.className =
      i < letterIndex ? "done" + (i === letterIndex - 1 ? " new" : "") : "";
    el.append(span);
  });
}
function wordHit() {
  if (!$("learning").checked || wordDelay) return;
  letterIndex++;
  showWord();
  if (letterIndex >= words[wordIndex % words.length].en.length) {
    wordsDone++;
    wordDelay = 100;
    game.f[0].meter = clamp(game.f[0].meter + 20, 0, 300);
    sound.combat({ type: "word" });
  }
}
function input(source, side, key, down) {
  if (mode !== "playing") return;
  const existing = sources.get(source);
  if (down && existing) return;
  if (down) {
    sources.set(source, { side, key });
    game.input(side, key, true);
    perf.inputEvents++;
  } else {
    sources.delete(source);
    if (![...sources.values()].some((s) => s.side === side && s.key === key))
      game.input(side, key, false);
  }
}
function release() {
  sources.clear();
  keys.clear();
  game.clearInputs();
  joyPointer = null;
  $("stick-knob").style.transform = "";
  document
    .querySelectorAll(".held")
    .forEach((el) => el.classList.remove("held"));
}
function stop() {
  clip?.stop();
  audioWaitingForFrame = false;
  nextPaint=paintedAt=0;
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  last = 0;
  accumulator = 0;
  release();
  sound.pause();
  $("combo").getAnimations().forEach(animation => animation.cancel());
}
function startLoop() {
  if (raf || destroyed || mode !== "playing") return;
  if (document.hidden) { pause(); return; }
  last = performance.now();
  accumulator = 0;
  raf = requestAnimationFrame(tick);
  sound.start();
}
function event(e) {
  view.event(e);
  sound.combat(e);
  if (e.type === "lesson") {
    rememberCombat(game, privateRecords);
    setText("callout", e.completed === 4 ? "道场课程完成 · 攻防入门" : "✓ " + e.title + " 达成");
    calloutUntil = game.frame + 120;
  }
  if (e.type === "block" && e.justGuard) {
    setText("callout", "寸接 · 抢回四帧");
    calloutUntil = game.frame + 45;
  }
  if (e.type === "coachTell") {
    setText("callout", "陪练准备重拳 · 先防守");
    calloutUntil = game.frame + 30;
  }
  if (e.type === "hit" && e.side === 0) {
    wordHit();
    comboUntil = game.frame + 75;
    if (e.combo >= 2) {
      $("combo").innerHTML = `${e.combo}<small>HIT COMBO</small>`;
      const combo = $("combo");
      combo.getAnimations().forEach(animation => animation.cancel());
      if (!view.reducedMotion) combo.animate([
        { transform: "scale(1.16)", opacity: 0.55 },
        { transform: "scale(1)", opacity: 1 },
      ], { duration: 160, easing: "cubic-bezier(.2,.9,.3,1)" });
    } else setText("combo", "");
  }
  const contactRead=combatContactRead(e,game.mode,game.f[1].c.name);
  if(contactRead){
    setText("callout",contactRead);
    calloutUntil=game.frame+60;
  }
  if (
    ["break", "tech", "cancel", "max", "recovery", "superCancel"].includes(
      e.type,
    )
  ) {
    setText(
      "callout",
      {
        break: "GUARD CRUSH · 破防",
        tech: "THROW ESCAPE · 拆投",
        cancel: "GUARD CANCEL · 防御取消",
        max: "MAX · 七秒爆发",
        recovery: "RECOVERY · 受身回避",
        superCancel: "SUPER CANCEL · 奥义衔接",
      }[e.type],
    );
    calloutUntil = game.frame + 65;
  }
  if (e.type === "round") {
    release();
  }
  if (e.type === "match") finish();
}
function updateHud(force = false) {
  if (!force && game.frame - lastHud < 4) return;
  lastHud = game.frame;
  game.f.forEach((f, i) => {
    setText("name-" + i, f.c.name);
    setText("stocks-" + i, Math.floor(f.meter / 100));
    setText(
      "max-" + i,
      f.maxTime ? `MAX ${(f.maxTime / 60).toFixed(1)}s` : "POWER",
    );
    $("hp-" + i).style.transform = `scaleX(${f.hp / 100})`;
    $("guard-" + i).style.transform = `scaleX(${f.guard / 100})`;
    $("meter-" + i).style.transform =
      `scaleX(${f.meter >= 300 ? 1 : (f.meter % 100) / 100})`;
    setText(
      "wins-" + i,
      [0, 1].map((n) => (game.roundWins[i] > n ? "●" : "○")).join(" "),
    );
  });
  setText(
    "timer",
    game.mode === "training"
      ? "∞"
      : Math.ceil(game.timer / 60)
          .toString()
          .padStart(2, "0"),
  );
  setText(
    "round-label",
    game.mode === "training"
      ? "PRACTICE"
      : `ROUND ${String(game.round).padStart(2, "0")}`,
  );
  if (game.frame > comboUntil) setText("combo", "");
  if (game.frame > calloutUntil) setText("callout", "");
  $("timer").dataset.urgent = game.mode !== "training" && game.timer <= 15 * 60;
  const ann = $("announcement");
  ann.hidden = !["intro", "roundEnd"].includes(game.state);
  if (game.state === "intro") {
    const message = game.intro > 36
      ? `<small>${game.mode==="arcade" ? arcadeStop(ladder).venue : "港城会馆"} · ${game.f[1].c.title}</small>ROUND ${game.round}`
      : "FIGHT";
    if (ann.innerHTML !== message) ann.innerHTML = message;
  } else if (game.state === "roundEnd") {
    const message = game.winner < 0 ? "DRAW" : game.timer <= 0 ? "TIME UP" : "K.O.";
    if (ann.innerHTML !== message) ann.innerHTML = message;
  }
  const f = game.f[0],
    m = f.action?.spec;
  const guided = game.mode === "training" && game.training === "coach";
  $("dojo-coach").hidden = !guided;
  if (guided) {
    const lesson = game.course.current;
    setText("dojo-title", lesson ? `${lesson.title} · ${lesson.goal} ${game.course.progress}/${lesson.target}` : "✓ 四课完成 · 攻防基础已掌握");
    setText("dojo-tip", lesson?.tip || "可切换实战陪练，或回到街机挑战运用这些技巧");
  }
  if (game.mode === "training")
    setText(
      "frame-data",
      m
        ? `${m.name} · ${f.action.frame}f / 起手 ${m.startup} · 有效 ${m.active} · 收招 ${m.recovery}`
        : `${f.state === "hurt" ? "受击硬直" : f.state === "block" ? "防守硬直" : "READY"} · ${f.stun}f · ${f.comboDamage} DAMAGE`,
    );
}
function tick(now) {
  raf = 0;
  if (mode !== "playing" || destroyed) return;
  if (document.hidden) { pause(); return; }
  const start = performance.now(),
    delta = Math.min((now - last) / 1000, 0.1);
  if (now - last > 100) perf.dropped++;
  perf.frames.push(now - last);
  last = now;
  if (audioWaitingForFrame) {
    audioWaitingForFrame = false;
    sound.start();
  }
  pollGamepads();
  accumulator += delta;
  let steps = 0;
  while (accumulator >= 1 / 60 && steps < 6 && mode === "playing") {
    game.step();
    sampleLandings(game);
    sampleFloorContact(game);
    sampleLinJump(game, view?.linJumpSheets.get("lin")?.decoded === true);
    sampleMeiJump(game, view?.meiJumpSheets.get("mei")?.decoded === true);
    perf.steps++;
    for (const e of game.events) event(e);
    accumulator -= 1 / 60;
    steps++;
    if (wordDelay > 0 && !--wordDelay) {
      wordIndex++;
      letterIndex = 0;
      showWord();
    }
  }
  if (!ecoPaint.checked || now+.7>=nextPaint || mode!=="playing") {
    const elapsed=paintedAt?Math.min((now-paintedAt)/1000,.125):delta;
    view.render(game,null,clamp(accumulator*60,0,1),elapsed);
    clip?.frame(view,now);
    paintedAt=now;
    paintCount++;
    if (ecoPaint.checked) {
      const period=1000/30;
      nextPaint=nextPaint>0 && now-nextPaint<period*3
        ? nextPaint+Math.max(1,Math.floor((now+.7-nextPaint)/period)+1)*period : now+period;
    }
  }
  updateHud();
  perf.work.push(performance.now() - start);
  if (perf.frames.length > 1200) perf.frames.shift();
  if (perf.work.length > 1200) perf.work.shift();
  if (mode === "playing") raf = requestAnimationFrame(tick);
}
let loadingMatch = false;
async function startMatch(next = false) {
  if (!view?.ready || loadingMatch || destroyed) return;
  loadingMatch = true;
  $("start-btn").disabled = $("next-btn").disabled = true;
  stop();
  setText("status","正在准备上场角色…");
  if (!next) {
    ladder = 0;
    wordsDone = 0;
    opponent = chooseOpponent();
  }
  if (duelMode()) wordsDone = 0;
  try {
    await view.select([hero, opponent], [hero, opponent], ecoPaint.checked, duelMode());
  } catch (error) {
    setText("status", "角色画格未加载，可重试进入擂台");
    console.error(error);
    return;
  } finally {
    loadingMatch = false;
    $("start-btn").disabled = $("next-btn").disabled = false;
  }
  if (destroyed) return;
  game = new Fight({
    hero,
    enemy: opponent,
    mode: arenaMode($("mode").value),
    difficulty: $("difficulty").value,
    seed: 7181 + ladder * 31,
  });
  game.harborDuel = duelMode();
  game.training = $("dummy").value;
  const stopInfo=arcadeStop(ladder);
  if(game.mode==="arcade" && !duelMode() && stopInfo.final) $("arena").dataset.venue="ferry";
  else delete $("arena").dataset.venue;
  if (game.mode === "training") game.f.forEach((f) => (f.meter = 200));
  mode = "playing";
  view.effects = [];
  document.body.classList.add("playing");
  document.body.classList.toggle("training", game.mode === "training");
  $("menu").hidden = $("pause").hidden = $("result").hidden = true;
  $("hud").hidden = false;
  $("pause-btn").hidden = $("exit-btn").hidden = false;
  $("practice").hidden = game.mode !== "training";
  $("touch").hidden = !useTouchControls();
  $("word-line").hidden = !$("learning").checked;
  wordDelay = 0;
  letterIndex = 0;
  showWord();
  lastHud = -999;
  comboUntil = calloutUntil = 0;
  setText("combo", "");
  setText("callout", "");
  setText(
    "status",
    `${ROSTER[hero].title} · ${game.mode === "training" ? "练习道场" : game.mode === "versus" ? "本地双人" : `${duelMode() ? "港口对决 · 三局两胜" : `${stopInfo.venue} · ${stopInfo.bout}`}`}`,
  );
  setText(
    "hint",
    useTouchControls()
      ? "左手移动或蹲防 · 右手出招"
      : "J K U I 拳脚 · 空格 气波 · P 暂停",
  );
  document.activeElement?.blur();
  view.resize();
  updateHud(true);
  startLoop();
}
function pause() {
  if (mode !== "playing") return;
  mode = "paused";
  stop();
  $("pause").hidden = false;
  updateHud(true);
}
function resume() {
  if (mode !== "paused" || $("guide").open) return;
  mode = "playing";
  $("pause").hidden = true;
  document.activeElement?.blur();
  startLoop();
}
function menu() {
  stop();
  mode = "menu";
  delete $("arena").dataset.venue;
  refreshDojoRecord();
  $("dojo-coach").hidden = true;
  $("menu").hidden = false;
  $("pause").hidden =
    $("result").hidden =
    $("hud").hidden =
    $("practice").hidden =
    $("touch").hidden =
      true;
  $("pause-btn").hidden = $("exit-btn").hidden = true;
  $("announcement").hidden = true;
  document.body.classList.remove("playing", "training");
  game = new Fight({ hero, enemy: opponent });
  void updateRosterPreview();
  setText("status", "港城会馆 · 暮色擂台");
  setText("hint", "逐帧角色 · 四键格斗");
}
function finish() {
  mode = "result";
  stop();
  $("result").hidden = false;
  $("announcement").hidden = true;
  const win = game.winner === 0,
    versus = game.mode === "versus";
  const duel = duelMode() ? duelResult(game.roundWins, game.winner, game.f.map(f=>f.c.name)) : null;
  const route=game.mode==="arcade" && !duel ? arcadeResult(ladder,win,hero,opponent,ROSTER) : null;
  setText(
    "result-title",
    duel ? duel.title : route ? route.title : versus
      ? `${game.f[game.winner < 0 ? 0 : game.winner].c.name} 胜出`
      : win
        ? "截风，破阵。"
        : "再读一次对手。",
  );
  setText("result-eyebrow", win ? "VICTORY / 港城新锐" : "MATCH COMPLETE");
  const p = game.f[0];
  const report = rememberCombat(game, privateRecords);
  const medal=$("fight-medal");
  medal.hidden=true;
  if(report.stars && !versus && !duel){
    const result=game;
    medal.src=new URL(`../shared/mobile-art/medal-${["","bronze","silver","gold"][report.stars]}.webp`,import.meta.url);
    medal.decode().then(()=>{if(game===result && mode==="result")medal.hidden=false;}).catch(()=>{});
  }
  setText("fight-recap", report.goals.map(g => `${g.done ? "✓" : "○"} ${g.label}`).join(" · ") + "\n" + (game.exchangeLine() || duel?.tip || route?.read || report.tip));
  $("result-stats").innerHTML =
    `<div><b>${p.stats.hits}</b><small>有效命中</small></div><div><b>${p.best}</b><small>最高连击</small></div><div><b>${wordsDone}</b><small>记忆单词</small></div>`;
  if (duel) $("result-stats").insertAdjacentHTML("afterbegin", `<div><b>${duel.score}</b><small>局分（你 : 对手）</small></div>`);
  setText("next-btn",duel?.next ?? route?.next ?? (win && !versus ? "迎战下一位" : "再战一场"));
}
const p1 = {
  KeyA: "left",
  KeyD: "right",
  KeyW: "up",
  KeyS: "down",
  ShiftLeft: "guard",
  ShiftRight: "guard",
  KeyJ: "A",
  KeyK: "B",
  KeyU: "C",
  KeyI: "D",
  KeyL: "roll",
  KeyO: "blow",
  Space: "wave",
  KeyE: "upper",
  KeyQ: "rush",
  KeyR: "super",
  KeyF: "max",
  KeyT: "grab",
};
const p2 = {
  ArrowLeft: "left",
  ArrowRight: "right",
  ArrowUp: "up",
  ArrowDown: "down",
  Digit1: "A",
  Digit2: "B",
  Digit3: "C",
  Digit4: "D",
  Digit5: "roll",
  Digit6: "wave",
  Digit7: "upper",
  Digit8: "super",
  Digit9: "max",
  Digit0: "grab",
};
window.addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.code === "Escape" || e.code === "KeyP") {
    if ($("guide").open) return;
    if (e.repeat) return;
    e.preventDefault();
    mode === "playing" ? pause() : resume();
    return;
  }
  if (mode !== "playing" || e.target.closest?.("select,dialog,input")) return;
  const side = game.mode === "versus" && p2[e.code] ? 1 : 0,
    key =
      p1[e.code] ||
      (p2[e.code] && e.code.startsWith("Arrow")
        ? p2[e.code]
        : side === 1
          ? p2[e.code]
          : null);
  if (!key) return;
  e.preventDefault();
  if (e.repeat) return;
  keys.set(e.code, { side, key });
  input("key:" + e.code, side, key, true);
});
window.addEventListener("keyup", (e) => {
  const k = keys.get(e.code);
  if (k) {
    input("key:" + e.code, k.side, k.key, false);
    keys.delete(e.code);
    e.preventDefault();
  }
});
document.querySelectorAll("[data-key]").forEach((button) => {
  const end = (e) => {
    const key = button.dataset.key;
    input("touch:" + e.pointerId, 0, key, false);
    button.classList.remove("held");
  };
  button.addEventListener("pointerdown", (e) => {
    if (mode !== "playing") return;
    e.preventDefault();
    try {
      button.setPointerCapture(e.pointerId);
    } catch {}
    input("touch:" + e.pointerId, 0, button.dataset.key, true);
    button.classList.add("held");
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
    button.addEventListener(type, end);
});
function stick(e) {
  if (e.pointerId !== joyPointer) return;
  const r = $("stick").getBoundingClientRect(),
    x = (e.clientX - r.left - r.width / 2) / (r.width * 0.4),
    y = (e.clientY - r.top - r.height / 2) / (r.height * 0.4),
    d = Math.hypot(x, y),
    s = d > 1 ? 1 / d : 1;
  $("stick-knob").style.transform =
    `translate(${x * s * r.width * 0.24}px,${y * s * r.height * 0.24}px)`;
  [
    ["left", x < -0.3],
    ["right", x > 0.3],
    ["up", y < -0.42],
    ["down", y > 0.3],
  ].forEach(([key, down]) => input("stick:" + key, 0, key, down));
}
$("stick").addEventListener("pointerdown", (e) => {
  if (mode !== "playing" || joyPointer !== null) return;
  e.preventDefault();
  joyPointer = e.pointerId;
  try {
    $("stick").setPointerCapture(e.pointerId);
  } catch {}
  stick(e);
});
$("stick").addEventListener("pointermove", stick);
for (const type of ["pointerup", "pointercancel", "lostpointercapture"])
  $("stick").addEventListener(type, (e) => {
    if (e.pointerId !== joyPointer) return;
    for (const key of ["left", "right", "up", "down"])
      input("stick:" + key, 0, key, false);
    joyPointer = null;
    $("stick-knob").style.transform = "";
  });
let padStates = [];
function pollGamepads() {
  const pads = navigator.getGamepads?.() || [];
  for (let side = 0; side < (game.mode === "versus" ? 2 : 1); side++) {
    const pad = pads[side];
    if (!pad) {
      if (padStates[side]) {
        for (const key of Object.keys(padStates[side]))
          input(`pad:${side}:${key}`, side, key, false);
        padStates[side] = null;
      }
      continue;
    }
    const pressed = (i) => pad.buttons[i]?.pressed;
    const state = {
      left: pad.axes[0] < -0.35 || pressed(14),
      right: pad.axes[0] > 0.35 || pressed(15),
      up: pad.axes[1] < -0.45 || pressed(12),
      down: pad.axes[1] > 0.35 || pressed(13),
      A: pressed(0),
      B: pressed(1),
      C: pressed(2),
      D: pressed(3),
      roll: pressed(4),
      wave: pressed(5),
      guard: pressed(6),
      super: pressed(7),
    };
    for (const [key, down] of Object.entries(state))
      input(`pad:${side}:${key}`, side, key, !!down);
    if (pressed(9) && !padStates[side]?.start) pause();
    padStates[side] = { ...state, start: pressed(9) };
  }
}
$("start-btn").addEventListener("click", () => startMatch());
$("resume-btn").addEventListener("click", resume);
$("pause-btn").addEventListener("click", pause);
for (const id of ["exit-btn", "pause-exit", "result-exit"])
  $(id).addEventListener("click", menu);
$("next-btn").addEventListener("click", () => {
  if (loadingMatch) return;
  if (game.winner === 0 && game.mode !== "versus" && !duelMode()) {
    ladder++;
    opponent = (opponent + 1) % 3;
    if (opponent === hero) opponent = (opponent + 1) % 3;
  }
  startMatch(true);
});
$("sound-btn").addEventListener("click", async () => {
  await sound.setMuted(!sound.muted);
  setText("sound-btn", sound.muted ? "声音 关" : "声音 开");
});
$("guide-btn").addEventListener("click", () => {
  guideResume = mode === "playing";
  if (guideResume) pause();
  $("guide").showModal();
});
$("close-guide").addEventListener("click", () => $("guide").close());
$("guide").addEventListener("close", () => {
  if (guideResume) {
    guideResume = false;
    resume();
  }
});
document.querySelectorAll("[data-hero]").forEach((button) =>
  button.addEventListener("click", () => {
    if (loadingMatch || button.hidden) return;
    hero = Number(button.dataset.hero);
    opponent = chooseOpponent();
    document
      .querySelectorAll("[data-hero]")
      .forEach((b) => b.classList.toggle("selected", b === button));
    updateDuelMenu();
    refreshDojoRecord();
    game = new Fight({ hero, enemy: opponent });
    void updateRosterPreview();
  }),
);
$("mode").addEventListener("change", () => {
  updateDuelMenu();
  refreshDojoRecord();
  game = new Fight({ hero, enemy: opponent });
  void updateRosterPreview();
});
$("quiet-reads").addEventListener("change", () => {
  document.body.classList.toggle("quiet-reads", $("quiet-reads").checked);
});
$("dummy").addEventListener("change", () => {
  game.harborDuel = duelMode();
  game.training = $("dummy").value;
  document.activeElement?.blur();
});
$("boxes").addEventListener("change", () => {
  view.boxes = $("boxes").checked;
});
$("ambient").addEventListener("change", () => {
  if (!view) return;
  view.ambient = $("ambient").checked;
  view.cinematic = view.ambient;
  preview();
});
$("reset-btn").addEventListener("click", () => {
  game.resetPositions();
  game.clearInputs();
  view.effects = [];
  setText("combo", "");
  document.activeElement?.blur();
});
window.addEventListener("blur", () => {
  if (mode === "playing") pause();
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden && mode === "playing") pause();
});
const observer = new ResizeObserver(() => preview());
observer.observe($("arena"));
function syncInputLayout() {
  if (mode === "playing" || mode === "paused") $("touch").hidden = !useTouchControls();
}
coarse.addEventListener("change", syncInputLayout);
portraitControls.addEventListener("change", syncInputLayout);
window.addEventListener("pagehide", () => {
  stop();
  sound.ctx?.close().catch(() => {});
  view?.dispose();
  observer.disconnect();
  destroyed = true;
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted && destroyed) location.reload();
});
$("game").addEventListener("contextlost", (e) => {
  e.preventDefault();
  pause();
  setText("status", "图形上下文丢失，请刷新页面恢复。");
});
const percentile = (a, p) =>
  a.length ? [...a].sort((x, y) => x - y)[Math.floor((a.length - 1) * p)] : 0;
window.furyDiagnostics = () => ({
  version: "20261214-harbor-r22", engineVersion: VERSION,
  mode,
  rafActive: !!raf,
  engine: game.snapshot(),
  view: view?.diagnostics(),
  audio: sound.diagnostics(),
  vocabulary: {
    count: words.length,
    word: words[wordIndex % words.length].en,
    letters: letterIndex,
    completed: wordsDone,
  },
  performance: {
    targetPaintHz:ecoPaint.checked?30:60,paintCount,
    samples: perf.frames.length,
    frameMedian: percentile(perf.frames, 0.5),
    frameP95: percentile(perf.frames, 0.95),
    workMedian: percentile(perf.work, 0.5),
    workP95: percentile(perf.work, 0.95),
    steps: perf.steps,
    inputs: perf.inputEvents,
    longFrames: perf.dropped,
  },
  viewport: {
    width: innerWidth,
    height: innerHeight,
    scrollWidth: document.documentElement.scrollWidth,
    scrollHeight: document.documentElement.scrollHeight,
  },
});
let previewSequence = 0;
async function updateRosterPreview() {
  if (!view?.ready || destroyed) return;
  const sequence = ++previewSequence;
  const selection = [hero, opponent];
  $("start-btn").disabled = true;
  try {
    await view.select(selection);
    if (!destroyed && mode === "menu" && sequence === previewSequence) {
      $("start-btn").disabled = false;
      preview();
    }
  } catch (error) {
    console.error(error);
    if (sequence === previewSequence) {
      $("start-btn").disabled = false;
      setText("status", "角色画格未加载，可重试进入擂台");
    }
  }
}
try {
  view = new ArenaView($("game"), $("fx"));
  await view.preload();
  await view.select([hero, opponent]);
  $("loading").hidden = true;
  $("start-btn").disabled = false;
  updateDuelMenu();
  setText("sound-btn", sound.muted ? "声音 关" : "声音 开");
  preview();
} catch (error) {
  console.error(error);
  setText("loading", "角色画格未能启动。可刷新重试或返回合集。 ");
  $("loading").setAttribute("role", "alert");
  // The arena is an isolated stacking context below the menu. A startup
  // failure must escape it so its message and return link are usable.
  document.body.append($("loading"));
  const back = document.createElement("a"); back.href = "../"; back.textContent = "返回游戏合集"; $("loading").append(back);
  setText("start-btn", "载入失败，请刷新");
}

function refreshDojoRecord() { setText("dojo-record", storedMedal(`fury-dojo-v1-${hero}-${$("difficulty").value}`, privateRecords)); }
$("difficulty").addEventListener("change", refreshDojoRecord);
refreshDojoRecord();

