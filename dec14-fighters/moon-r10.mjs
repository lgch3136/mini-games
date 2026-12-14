import { moonCoach, rememberChapter, storedMedal } from "../qa-moonblade-dual-frame-20261125-r1/mastery.mjs?v=20261125-dual-frame-r1";
import { World as TempleWorld, STAGES, DT, VERSION, clamp } from "../qa-moonblade-pair-framing-20261130-r5/world-sweep-receipt-r8.mjs";
import { View } from "./moon-view-r10.mjs";
import { MoonAudio } from "../qa-moonblade-dual-frame-20261125-r1/audio.mjs?v=20260929-reaction-r1&mobile=20260930-quality-r2";
import { InputBuffer } from "../qa-moonblade-dual-frame-20261125-r1/input.mjs?v=20260918-play-r1";
import { pacingStats } from "../qa-moonblade-dual-frame-20261125-r1/cadence.mjs?v=20260929-fluid-r2";
import { FrameSnapshot } from "../qa-moonblade-dual-frame-20261125-r1/render-state.mjs?v=20260930-polish-r1";
class World extends TempleWorld {
  updateEnemy(e,dt){
    super.updateEnemy(e,dt);
    if(e.kind!=="boss"||!this.bossLocked||!e.attackId||e.dead||e.state!=="idle"||
       !e.ground||e.stun>0||e.timer<=0)return;
    // Only the reset beat between exchanges. Leave the whole stagger window
    // and every committed strike alone. The player can chase, cross or wait.
    const dx=e.x-this.player.x;
    if(Math.abs(dx)>=1.42)return;
    const sign=Math.abs(dx)<.22?(e.x<93.5?1:-1):Math.sign(dx);
    const travel=Math.min(1.42-dx*sign,4.8*dt);
    e.x=clamp(e.x+sign*travel,84,103);
    e.facing=Math.sign(this.player.x-e.x)||e.facing;
  }
}
const recordPrefix="moonblade-temple-pair-20261214-r10:";
const medals={
  getItem:k=>localStorage.getItem(recordPrefix+k),
  setItem:(k,v)=>localStorage.setItem(recordPrefix+k,v)
};
const frameSnapshot = new FrameSnapshot();
let lastHudFrame = -Infinity;
const $ = (id) => document.getElementById(id),
  audio = new MoonAudio(),
  coarse = matchMedia("(pointer:coarse)");
let view,
  world = new World(),
  mode = "menu",
  raf = 0,
  last = 0,
  acc = 0,
  previous = null,
  destroyed = false,
  helpResume = false,
  toastLife = 0,
  wordIndex = 0,
  letters = 0,
  unlocked = 0,
  dojo = null;
const controls = new InputBuffer(),
  perf = { frames: [], work: [], longFrames: 0 };
try {
  unlocked = clamp(+localStorage.getItem("moonblade-temple-pair-20261214-r10-unlocked-v1") || 0, 0, 2);
} catch {}
function updateUnlock() {
  [...$("chapter-select").options].forEach((o, i) => {
    o.disabled = i > unlocked;
    o.textContent = STAGES[i].name + (i > unlocked ? " · 未解锁" : "");
  });
}
updateUnlock();
const words = [
  ...new Map(
    Object.values(window.PROJECT_VOCAB || {})
      .flat()
      .filter((w) => /^[a-z]{3,9}$/.test(w.en))
      .map((w) => [w.en, w]),
  ).values(),
];
if (!words.length)
  words.push({ en: "shadow", zh: "影子" }, { en: "brave", zh: "勇敢" });
const text = (id, value) => {
  const el = $(id),
    s = String(value);
  if (el.textContent !== s) el.textContent = s;
};
function controlNote() {
  text(
    "control-note",
    coarse.matches
      ? "横屏体验更佳 · 左手移动 · 右手斩、跳与忍术"
      : "A D 移动 · 空格 / K 跳跃 · J 刀击 · L 疾步 · I 忍术",
  );
}
controlNote();
function word() {
  const w = words[wordIndex % words.length];
  text("meaning", w.zh);
  $("letters").replaceChildren(
    ...[...w.en.toUpperCase()].map((x, i) => {
      const s = document.createElement(i < letters ? "em" : "span");
      s.textContent = x;
      return s;
    }),
  );
}
function release() {
  controls.clear();
  document.querySelectorAll(".held").forEach((e) => e.classList.remove("held"));
  if (world) world.player.held = {};
}
function stop() {
  if (raf) cancelAnimationFrame(raf);
  raf = 0;
  last = 0;
  acc = 0;
  release();
  audio.pause();
  $("combo").getAnimations().forEach((animation) => animation.cancel());
}
function input() {
  return controls.read();
}
const capture = () => frameSnapshot.capture(world);
function preview() {
  if (!view?.ready || destroyed || document.hidden) return;
  view.resize();
  view.render(world, null, 1, 0);
}
function start() {
  stop();
  dojo = null;
  world = new World({
    stage: +$("chapter-select").value,
    easy: $("easy").checked,
  });
  begin();
}
function startDojo() {
  stop();
  dojo = { sweepCounters: 0, cleanSweepCounters: 0 };
  world = new World({ stage: 2, easy: $("easy").checked });
  world.load(2, 2); // Identical to the campaign's third checkpoint, with fresh encounter state.
  begin();
}
function begin() {
  mode = "playing";
  perf.frames.length = perf.work.length = 0;
  perf.longFrames = 0;
  performanceCache = null;
  previous = null;
  view.build(world);
  view.loadBlade();
  view.loadWaymarks();
  view.loadStone();
  document.body.classList.add("playing");
  $("menu").hidden = $("panel").hidden = true;
  $("hud").hidden = false;
  $("touch").hidden = !coarse.matches;
  $("pause-btn").hidden = $("exit-btn").hidden = false;
  $("words").hidden = !$("learning").checked;
  wordIndex = (world.stage * 41 + world.collected) % words.length;
  letters = 0;
  word();
  toast(dojo ? "演练 · 越过寺门，迎战守将" : STAGES[world.stage].sub, 2.5);
  preview();
  hud();
  loop();
}
function loop() {
  if (raf || mode !== "playing" || document.hidden || destroyed) return;
  last = performance.now();
  acc = 0;
  raf = requestAnimationFrame(guardedTick);
  audio.start();
}
function guardedTick(now) {
  try { tick(now); }
  catch (error) {
    // A broken display frame must not leave the music scheduler alive forever.
    stop();
    mode = "error";
    panel("RENDERING PAUSED", "画面已安全停止", "发生绘制异常，音频与动画循环已关闭。可返回出发点重试。", "返回出发点");
    text("status", error.message || "绘制异常");
    console.error(error);
  }
}
function toast(s, t = 1.8) {
  text("toast", s);
  toastLife = t;
}
function event(e) {
  view.event(e);
  audio.event(e);
  if (e.type === "loot" && e.kind === "letter" && $("learning").checked) {
    letters++;
    if (letters >= words[wordIndex % words.length].en.length) {
      world.player.energy = Math.min(10, world.player.energy + 2);
      toast(words[wordIndex % words.length].en + " · 忍力 +2");
      wordIndex++;
      letters = 0;
    }
    word();
  }
  if (e.type === "checkpoint") toast("检查点已记录 · 体力回复");
  if (e.type === "break") toast("补给箱破开 · 靠近收取忍力", 1.2);
  if (e.type === "deflect") toast(e.focusGranted ? `刀锋截弹${e.energyGain ? " · 忍力 +1" : ""} · 月息反击就绪` : "刀锋截弹", 1.1);
  if (e.type === "riposte") toast("月息反击 · 伤害 +1", .9);
  if (e.type === "sweepOpening") {
    if (dojo) {
      dojo.sweepCounters++;
      if (!e.tookSweepDamage) dojo.cleanSweepCounters++;
    }
    const sweepReceipt=e.tookSweepDamage ? "挨了横扫 · 收招仍回了一刀" : "横扫未伤 · 收招回刀";
    toast(sweepReceipt + (e.energyGain ? " · 忍力 +1" : ""), 1.25);
  }
  if (e.type === "eaveBell") {
    audio.event({type:"loot",kind:"energy"});
    toast((e.double?"檐铃双响 · 90 分":"檐铃一响 · 30 分")+(e.gain?" · 忍力 +"+e.gain:""),1.45);
  }
  if (e.type === "bossClear") toast("月印已夺回 · 前往寺门", 3);
}
function hud() {
  lastHudFrame = world.frame;
  const p = world.player;
  text(
    "chapter",
    `${["壹", "贰", "叁"][world.stage]} · ${STAGES[world.stage].name}`,
  );
  $("hp-fill").style.transform = `scaleX(${p.hp / p.maxHp})`;
  $("hp-fill").dataset.low = p.hp <= p.maxHp * 0.3;
  text("energy", "◆".repeat(p.energy) + "◇".repeat(10 - p.energy));
  text("score", String(world.score).padStart(5, "0"));
  const combo = world.combo >= 2 ? `${world.combo}<small>连斩</small>` : "";
  if ($("combo").innerHTML !== combo) {
    $("combo").innerHTML = combo;
    if (combo && !view.reduced) $("combo").animate([
      { transform: "scale(1.22)", opacity: 0.5 },
      { transform: "scale(1)", opacity: 1 },
    ], { duration: 160, easing: "cubic-bezier(.2,.9,.3,1)" });
  }
  const boss = world.enemies.find((e) => e.kind === "boss" && !e.dead);
  $("boss").hidden = !boss || !world.bossLocked;
  if (boss) $("boss-fill").style.transform = `scaleX(${boss.hp / boss.maxHp})`;
  const coach = moonCoach(world);
  const markedHint = coach === "守卫蓄势 · 跳过横扫，收招时反击" || coach === STAGES[2].hints[1].text;
  const bossRead=world.bossLocked && boss && boss.state==="tell" && view?.guardianMark;
  text("hint", bossRead
    ? ["前肩下沉 · 疾步穿过突进","压身横扫 · 起跳，垂刃时回刀","收膝跃击 · 错开落点，再跳过冲击波"][boss.choice]
    : view?.guardianMark === false && world.stage===2 && markedHint
      ? "留意守将身形，等收招再接近" : coach);
  $("hint").dataset.focus = p.focus > 0;
  text("moon-mastery", `截弹 ${world.chapterSkills.deflects} · 反击 ${world.chapterSkills.ripostes} · 本章受伤 ${world.chapterSkills.damage}`);
  text("dash-state", p.dashCool > 0 ? `疾步 ${p.dashCool.toFixed(1)}s` : "疾步就绪");
  text(
    "status",
    dojo ? "寺门演练 · 不计入章节" : `${STAGES[world.stage].name} · 检查点 ${world.checkpoint + 1} / 3`,
  );
}
function tick(now) {
  raf = 0;
  if (mode !== "playing" || destroyed || document.hidden) return;
  const started = performance.now(),
    delta = Math.min((now - last) / 1000, 0.1);
  perf.frames.push(now - last);
  if (now - last > 100) perf.longFrames++;
  last = now;
  acc += delta;
  let steps = 0;
  while (acc >= DT && steps++ < 6 && world.state === "playing") {
    previous = capture();
    world.step(input());
    controls.consume();
    for (const e of world.events) event(e);
    acc -= DT;
  }
  view.render(world, previous, clamp(acc / DT, 0, 1), delta);
  if (world.frame - lastHudFrame >= 4) hud();
  toastLife -= delta;
  if (toastLife <= 0) text("toast", "");
  audio.intense = world.bossLocked;
  perf.work.push(performance.now() - started);
  if (perf.frames.length > 1200) perf.frames.shift();
  if (perf.work.length > 1200) perf.work.shift();
  if (world.state !== "playing") {
    finish();
    return;
  }
  raf = requestAnimationFrame(guardedTick);
}
function panel(kicker, title, body, label) {
  $("chapter-medal").hidden = true;
  text("panel-kicker", kicker);
  text("panel-title", title);
  text("panel-text", body);
  text("primary-action", label);
  $("panel").hidden = false;
}
function pause() {
  if (mode !== "playing") return;
  mode = "paused";
  stop();
  panel("TAKE A BREATH", "月夜稍歇", "计时、敌人和音画都已暂停。", "继续行动");
}
function resume() {
  if (mode !== "paused") return;
  mode = "playing";
  $("panel").hidden = true;
  loop();
}
function finish() {
  stop();
  hud();
  mode = world.state;
  if (dojo) {
    const guard = world.enemies.find((e) => e.kind === "boss");
    panel("TEMPLE PRACTICE", mode === "won" ? "演练完成" : "演练结束",
      `守将剩余体力 ${Math.max(0, guard.hp)} / ${guard.maxHp} · 受到 ${world.chapterSkills.damage} 点伤害\n横扫收招反击 ${dojo.sweepCounters} 次（横扫未伤 ${dojo.cleanSweepCounters} 次）\n${dojo.cleanSweepCounters ? "试着连做两次不挨横扫的回刀。" : dojo.sweepCounters ? "下一次先躲横扫，再回刀。" : "下一次等横扫停下、守将垂刃再近身出刀。"}`,
      "再练守将");
    return;
  }
  if (mode === "dead")
    panel(
      "RISE AGAIN",
      "重整刀锋",
      `从本章第 ${world.checkpoint + 1} 个检查点再来。没有次数限制。\n${rememberChapter(world,medals).tip}`,
      "检查点重试",
    );
  else {
    unlocked = Math.max(unlocked, Math.min(2, world.stage + 1));
    try {
      localStorage.setItem("moonblade-temple-pair-20261214-r10-unlocked-v1", unlocked);
    } catch {}
    updateUnlock();
    const report = rememberChapter(world,medals);
    panel(
      mode === "won" ? "DAWN RETURNS" : "CHAPTER COMPLETE",
      mode === "won" ? "长夜已尽" : "这一程，已过",
      `得分 ${world.score} · 击倒 ${world.kills} · 本章重试 ${world.chapterSkills.retries} 次\n${report.goals.map(g => `${g.done ? "✓" : "○"} ${g.label}`).join("\n")}\n${world.chapterSkills.bell ? (world.chapterSkills.bell==="double" ? "檐铃双响" : "檐铃一响")+" · " : ""}${report.tip}${report.improved ? "\n本章勋章已升级" : ""}`,
      mode === "won" ? "再走一程" : "进入下一章",
    );
    const medal = $("chapter-medal");
    medal.hidden = true;
    if (report.stars) {
      const result = world;
      const tier = ["", "bronze", "silver", "gold"][report.stars];
      medal.src = new URL(`../shared/mobile-art/medal-${tier}.webp`, import.meta.url);
      medal.decode().then(() => {
        if (world === result && (mode === "clear" || mode === "won")) medal.hidden = false;
      }).catch(() => {});
    }
  }
}
function menu() {
  stop();
  dojo = null;
  mode = "menu";
  $("menu").hidden = false;
  $("panel").hidden =
    $("hud").hidden =
    $("touch").hidden =
    $("pause-btn").hidden =
    $("exit-btn").hidden =
      true;
  document.body.classList.remove("playing");
  world = new World({ stage: +$("chapter-select").value });
  view?.build(world);
  preview();
}
$("start-btn").addEventListener("click", start);
$("dojo-btn").addEventListener("click", startDojo);
$("primary-action").addEventListener("click", () => {
  if (mode === "paused") resume();
  else if (dojo && (mode === "dead" || mode === "won")) startDojo();
  else if (mode === "dead") {
    world.retry();
    begin();
  } else if (mode === "clear") {
    world.next();
    begin();
  } else if (mode === "won" || mode === "error") {
    menu();
  }
});
$("pause-btn").addEventListener("click", pause);
$("exit-btn").addEventListener("click", menu);
$("menu-action").addEventListener("click", menu);
$("sound-btn").addEventListener("click", async () => {
  await audio.setMuted(!audio.muted);
  text("sound-btn", audio.muted ? "声音 关" : "声音 开");
});
$("power-saving").addEventListener("change", () => {
  const enabled=$("power-saving").checked;
  try {localStorage.setItem("moonblade-temple-pair-20261214-r10-power-v1",enabled?"on":"off");} catch {}
  if (view) {view.setPowerSaving(enabled);preview();}
});
$("detail").addEventListener("change", () => {
  if (view) view.detail = $("detail").checked;
  preview();
});
$("comfort").addEventListener("change", () => {
  if (view) { view.reduced = $("comfort").checked; view.feedback.clear(); }
  preview();
});
$("guardian-mark").addEventListener("change", () => {
  if (view) view.guardianMark = $("guardian-mark").checked;
  preview();
});
$("chapter-select").addEventListener("change", () => {
  world = new World({ stage: +$("chapter-select").value });
  view?.build(world);
  preview();
});
$("help-btn").addEventListener("click", () => {
  helpResume = mode === "playing";
  if (helpResume) pause();
  $("help").showModal();
});
$("close-help").addEventListener("click", () => $("help").close());
$("help").addEventListener("close", () => {
  if (helpResume) {
    helpResume = false;
    resume();
  }
});
const mapping = {
  KeyA: "left",
  ArrowLeft: "left",
  KeyD: "right",
  ArrowRight: "right",
  KeyW: "jump",
  ArrowUp: "jump",
  Space: "jump",
  KeyK: "jump",
  KeyJ: "attack",
  KeyL: "dash",
  ShiftLeft: "dash",
  ShiftRight: "dash",
  KeyI: "ninja",
  KeyS: "down",
  ArrowDown: "down",
};
window.addEventListener("keydown", (e) => {
  if (
    ["SELECT", "INPUT", "TEXTAREA"].includes(document.activeElement?.tagName) ||
    $("help").open
  )
    return;
  if (e.code === "KeyP" || e.code === "Escape") {
    e.preventDefault();
    if (!e.repeat) mode === "playing" ? pause() : resume();
    return;
  }
  const key = mapping[e.code];
  if (!key || mode !== "playing") return;
  e.preventDefault();
  controls.press("key:" + e.code, key);
});
window.addEventListener("keyup", (e) => {
  if (mapping[e.code]) e.preventDefault();
  controls.release("key:" + e.code);
});
function touchHighlight() {
  for (const el of document.querySelectorAll("[data-input]"))
    el.classList.toggle("held", controls.held(el.dataset.input));
}
for (const el of document.querySelectorAll("[data-input]")) {
  el.addEventListener("pointerdown", (e) => {
    if (mode !== "playing") return;
    e.preventDefault();
    try {
      el.setPointerCapture?.(e.pointerId);
    } catch {}
    controls.press("touch:" + e.pointerId, el.dataset.input);
    touchHighlight();
  });
  el.addEventListener("pointermove", (e) => {
    if (
      mode !== "playing" ||
      !controls.sources.has("touch:" + e.pointerId) ||
      !["left", "right", "down"].includes(el.dataset.input)
    )
      return;
    const target = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest("[data-input]");
    if (target && ["left", "right", "down"].includes(target.dataset.input)) {
      controls.press("touch:" + e.pointerId, target.dataset.input);
      touchHighlight();
    }
  });
  const up = (e) => {
    controls.release("touch:" + e.pointerId);
    touchHighlight();
  };
  el.addEventListener("pointerup", up);
  el.addEventListener("pointercancel", up);
  el.addEventListener("lostpointercapture", up);
}
window.addEventListener("blur", pause);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
window.addEventListener("pagehide", () => {
  stop();
  destroyed = true;
  audio.ctx?.close().catch(() => {});
  view?.dispose();
  observer.disconnect();
  phoneLayout.removeEventListener("change",positionVitals);
});
window.addEventListener("pageshow", (e) => {
  if (e.persisted && destroyed) location.reload();
});
const phoneLayout=matchMedia("(max-width:600px) and (orientation:portrait)");
function positionVitals() {
  const hud=$("hud"), rail=$("phone-vitals"), vitals=$("chapter").parentElement, boss=$("boss"), toast=$("toast");
  if (phoneLayout.matches) {
    if (vitals.parentElement!==rail) rail.append(vitals,boss,toast);
  } else if (vitals.parentElement!==hud) {
    hud.prepend(vitals);
    hud.insertBefore(boss,$("words"));
    hud.append(toast);
  }
}
positionVitals();
phoneLayout.addEventListener("change",positionVitals);
const observer = new ResizeObserver(preview);
observer.observe($("arena"));
coarse.addEventListener("change", () => {
  controlNote();
  if (mode === "playing") $("touch").hidden = !coarse.matches;
});
function lostCanvas(e) {
  if(e.target!==$("game"))return;
  if (destroyed) return;
  e.preventDefault();
  pause();
  text("status", "画面上下文已释放，请刷新恢复。");
}
$("arena").addEventListener("contextlost",lostCanvas,true);
$("arena").addEventListener("webglcontextlost",lostCanvas,true);
const pct = (a, p) =>
  a.length ? [...a].sort((x, y) => x - y)[Math.floor((a.length - 1) * p)] : 0;
let performanceCache = null,
  performanceCacheUntil = 0;
function performanceSnapshot() {
  const now = performance.now();
  // Input playback reads diagnostics every tick. Sorting the full rolling
  // buffers on every read used to add test-only stalls to the measured result.
  if (
    !performanceCache ||
    now >= performanceCacheUntil ||
    perf.frames.length < performanceCache.samples
  ) {
    performanceCache = {
      samples: perf.frames.length,
      median: pct(perf.frames, 0.5),
      p95: pct(perf.frames, 0.95),
      workP95: pct(perf.work, 0.95),
      longFrames: perf.longFrames,
      ...pacingStats(perf.frames),
    };
    performanceCacheUntil = now + 250;
  }
  return { ...performanceCache };
}
window.moonDiagnostics = () => ({
  version: "20261214-temple-r10", engineVersion: VERSION,
  mode,
  raf: !!raf,
  uiAnimations: $("combo").getAnimations().length,
  world: world.snapshot(),
  input: controls.read(),
  view: view?.diagnostics(),
  audio: {
    running: audio.running,
    timer: !!audio.timer,
    voices: audio.voices.size,
    state: audio.ctx?.state,
  },
  performance: performanceSnapshot(),
  viewport: {
    width: innerWidth,
    height: innerHeight,
    scrollWidth: document.documentElement.scrollWidth,
    scrollHeight: document.documentElement.scrollHeight,
  },
});
try {
  let savedPower=false;
  try {savedPower=localStorage.getItem("moonblade-temple-pair-20261214-r10-power-v1")==="on";} catch {}
  view = new View($("game"), $("fx"), savedPower);
  $("power-saving").checked=view.powerSaving;
  view.onSceneryChange = preview;
  $("comfort").checked = view.reduced;
  view.guardianMark = $("guardian-mark").checked;
  await view.preload();
  view.build(world);
  $("loading").hidden = true;
  $("start-btn").disabled = $("dojo-btn").disabled = false;
  text("start-btn", "踏入月夜 →");
  text("sound-btn", audio.muted ? "声音 关" : "声音 开");
  preview();
} catch (e) {
  text("loading", "角色或场景素材载入失败。可刷新重试或返回合集。 ");
  $("loading").setAttribute("role", "alert");
  const back = document.createElement("a"); back.href = "../"; back.textContent = "返回游戏合集"; $("loading").append(back);
  text("status", e.message);
  console.error(e);
}

function refreshChapterRecord() { text("chapter-record", storedMedal(`moonblade-dual-frame-20261125-r1-mastery-v1-${$("chapter-select").value}-${$("easy").checked ? "easy" : "normal"}`,medals)); }
for (const id of ["chapter-select", "easy", "menu-action", "exit-btn"]) $(id).addEventListener(id.includes("action") || id.endsWith("btn") ? "click" : "change", refreshChapterRecord);
refreshChapterRecord();


