import { warmSky, coastline } from "./regatta.mjs";
import { drivingGoals, saveDrivingRecord, storedMedal } from "../../qa-kart-coast-20261123-r3/mastery.mjs?v=20260930-quality-r1&mobile=20260930-quality-r2";
import { Race, ITEMS } from "../../qa-kart-coast-20261123-r3/world.mjs?v=20260918-play-r1&mobile=20260930-quality-r2";
import { attachBendReceipt, GATES } from "../../qa-kart-coast-bend-receipt-20261130-r5/bend-receipt.r7.mjs";
const layout = new URL(location.href).searchParams.get("scene")==="r2"?"r2":"r3";

import {
  Shell,
  $,
  text,
  clock,
} from "../../shared/first-person/shell.mjs?v=20260928-light-r1&mobile=20260930-quality-r2";
let app;
const sessionRecords=new Map();
const temporaryRecords={getItem:key=>sessionRecords.get(key)??null,setItem:(key,v)=>sessionRecords.set(key,String(v))};

let view;
const completeReceipt=new WeakMap();
const content = document.getElementById("bend-receipt");
const hint = document.getElementById("bend-probe-version");
hint.textContent="奶油海岸 · "+(layout==="r2"?"海湾与拱桥 R2":"细岸与潮亭 R3")+" · 帆影试弯 R9";
const sd=document.getElementById("bend-probe-scene");
sd.href="?scene="+(layout==="r2"?"r3":"r2");
sd.textContent="切换至 "+(layout==="r2"?"R3":"R2")+"（离开本趟）";
const stat = s => s ? `${s.median}/${s.p95} ms，${s.n} 帧` : "样本不足";
const fmt = p => {
  if (p.invalid) return p.invalid;
  if (!p.complete) return p.gates.length ? `本圈 ${p.position}m · 记录至 1040m` : `本圈 ${p.position}m · 920m 开始记录`;
  const gate=m=>p.gates.find(x=>x.m===m).kmh;
  const pace=p.entryPace;
  const changed=pace.edge||pace.pre.join()!==pace.post.join();
  const entry=changed?"跨线加速或漂移状态变化，建议复跑":
    pace.pre.length?"带"+pace.pre.join("／")+"，建议配平再比":"无带漂、待喷或加速余量";
  const launch=p.driftStart==null?"段内未记起漂":`段内起漂 ${p.driftStart}m`;
  const release=p.driftRelease==null?"未记松漂":`松漂 ${p.driftRelease}m`;
  const spray=p.events.find(e=>e.type==="miniTurbo");
  const carry=p.carryIn ? (p.approachDrift==null?"带漂移或待喷过线 · ":`弯前最近起漂 ${p.approachDrift}m · `) : "";
  return [
    `920m 配速 ${gate(920)} km/h · ${entry}`,
    `入弯 ${gate(949)} → 弯中 ${gate(988)} → 出弯 ${gate(1031)} km/h · ${p.time.toFixed(2)}s`,
    `${carry}${launch} · ${release} · 小喷 ${p.miniTurbo}${spray?`（首次 ${spray.at}m）`:""} · 擦碰 ${p.crash}`,
    `帧间隔 中位 / P95：${stat(p.perf.frame)}`,
    `绘制提交（CPU） 中位 / P95：${stat(p.perf.work)}`,
  ].join("\n");
};
try {
const { RaceView } = await (layout==="r2"
  ? import("../../qa-kart-coast-20261123-r2/view.mjs?v=bend-receipt-20261127")
  : import("../../qa-kart-coast-20261123-r3/view.mjs?v=bend-receipt-20261127"));
class GuideView extends RaceView {
  build(world){
    if(layout==="r3")warmSky(this);
    super.build(world);
    if(layout==="r3")coastline(this,world.track);
    if(world.track.id!==0 || !world.bendReceipt){this.render(world,1,0);return;}
    // These two nautical markers are batched when building the view, never in
    // the race step. Neither a boost strip nor a new obstacle.
    const batch=this.batch(),dark=this.mat("gate-post",0x163d57),white=this.mat("gate-white",0xfff6de);
    const gold=this.emissive("single-gold",0xffa316,.28);
    const aqua=this.emissive("double-aqua",0x00fcdc,.52);
    for(const [s,n,c] of [[936,1,gold],[955,2,aqua]])for(const side of [-1,1]){
      const q=world.track.at(s,side*(world.track.width/2+4.85));
      const aim=world.track.at(s-23);
      const yaw=Math.atan2(aim.x-q.x,aim.z-q.z);
      function box(x,y,z,dx,dy,dz,m){
        batch.box(q.x+Math.cos(yaw)*x+Math.sin(yaw)*z,q.y+y,q.z-Math.sin(yaw)*x+Math.cos(yaw)*z,dx,dy,dz,m,yaw)
      }
      box(0,2.25,0,.18,4.5,.18,dark);
      box(0,3.6,0,2.15,2.8,.23,dark);
      for(let k=0;k<n;k++){
        const x=(k-(n-1)/2)*.77;
        box(x,3.6,.13,n===1?1.03:.5,2.2,.055,c);
      }
      box(0,5.08,0,2.3,.17,.28,white);
      // Matching near-edge strokes let the driver pick a line by shape even
      // in cockpit view. Follow each sampled height rather than a flat decal.
      for(let k=0;k<n;k++){
        const spot=world.track.at(s-k*1.75,side*(world.track.width/2-1.25));
        batch.box(spot.x,spot.y+.052,spot.z,2.35,.027,.76,c,spot.yaw);
      }
    }
    batch.finish();
    this.render(world,1,0);
  }
}
view = new GuideView($("game"));
const shortMode=()=>$("mode").value==="bend"&&$("track").value==="0";
let previous=null;
function approachLabel(report){
 if(report.carryIn)return "带漂过线";
 const s=report.driftStart;
 return s==null?"未起漂":s<928?"单旗前":s<946?"金单旗段":s<967?"青双旗段":"双旗后";
}
function rememberSprint(race){
 if(!race.bendSprint)return;
 const probe=race.bendReceipt,report=probe.report();
 const delta=report.complete&&previous&&previous.setup===race.bendSprint&&
   !report.carryIn&&!previous.report.carryIn&&!report.entryPace.edge&&!previous.report.entryPace.edge&&
   report.entryPace.pre.length===0&&previous.report.entryPace.pre.length===0&&
   Math.abs(previous.report.gates[0].kmh-report.gates[0].kmh)<=5;
 const brief=r=>approachLabel(r)+" · "+(r.driftStart==null?"—":r.driftStart+" m")+" · 出弯 "+r.gates[3].kmh+" km/h\n小喷 "+r.miniTurbo+" · 擦碰 "+r.crash+" · 弯段 "+r.time.toFixed(2)+" 秒";
 const compare=delta?"\n上趟 "+brief(previous.report):previous?"\n起步设置、入弯车速或带速不同，不作对照。":"";
 text("panel-title",report.complete?"灯塔弯 · 回看":"再试一次");
 text("result",report.complete?"这趟 "+brief(report)+compare:report.invalid||"未驶过终点线");
 const tip=report.invalid?"不要在计时段暂停、回正或折返。":
  report.crash?"首次擦碰 "+report.events.find(e=>e.type==="crash").at+" m。下趟先留出反打空间。":
  report.driftStart==null||report.driftStart>=946?"下趟试试金色单旗前后起漂。":"下趟先轻点左转，再到青双旗起漂。";
 text("license-recap",tip+(report.complete?"\n920 m 入段 "+report.gates[0].kmh+" km/h · 1031 m 测速 · 1040 m 计时终点\n帧间隔中位 / P95 "+stat(report.perf.frame):""));
 text("restart","同速再跑");
 if(report.complete)previous={setup:race.bendSprint,report};
}
function withBendStart(race){
 if(!shortMode()||!race.bendReceipt)return race;
 // A non-scoring rolling start on the existing spline. The original step,
 // drift thresholds, collisions and in-game boosts run without input assists.
 const at=886,q=race.track.at(at,2.5);
 Object.assign(race.p,{x:q.x,y:q.y,z:q.z,yaw:q.yaw,heading:q.yaw,progress:at,speed:35,gear:3});
 race.prev={...race.p};
 race.nextGate=1+Math.floor(at*race.gates/race.track.length);
 race.gate=race.track.at(race.nextGate*race.track.length/race.gates);
 race.bendSprint=JSON.stringify([layout,race.autoGas,race.assist]);
 const step=race.step;
 race.step=function(input,dt){
   if(this.finished){this.events.length=0;return;}
   step.call(this,input,dt);
   const q=this.bendReceipt;
   if(input.resetTap&&!q.done&&!q.invalid)q.invalid="试弯中回正，本趟不比较";
   if(q.done||q.invalid||this.time>=25||this.p.progress<841){
     if(!q.done&&!q.invalid)q.invalid=this.time>=25?"未在 25 秒内通过灯塔弯":"驶离练习段";
     this.finished=true;
   }
 };
 return race;
}
function liveCue(w){
 const p=w.p,s=p.progress;
 if(w.countdown>0)return "左弯 · 金单旗先漂 / 青双旗晚漂";
 if(s<920)return "左弯 · 单旗前 "+Math.max(0,Math.round(936-s))+" m";
 if(s<946)return "金单旗 · 现在漂，或轻转等双旗";
 if(s<967)return "青双旗 · 晚漂";
 return p.miniReady?"点按油门 · 小喷":p.drift?"松漂回正":"向左循弯 · 留意外沿";
}

const draw = view.render;
view.render=function(w,blend,dt) {
  if(app?.mode!=="playing" || !w?.bendReceipt || w.bendReceipt.done ||
     !w.bendReceipt.crossings.length || w.bendReceipt.invalid){
    return draw.call(this,w,blend,dt);
  }
  const start=performance.now();
  const result=draw.call(this,w,blend,dt);
  w.recordBendFrame(app.frames.at(-1),performance.now()-start);
  return result;
};
app = new Shell({
  kind: "race",
  view,
  create: () =>
    withBendStart(attachBendReceipt(new Race({
      track: +$("track").value,
      mode: shortMode()?"cruise":$("mode").value,
      assist: $("assist").checked,
      autoGas: $("auto-gas").checked,
      difficulty: $("difficulty").value,
      seed: crypto.getRandomValues(new Uint32Array(1))[0],
    }))),
  hud(app) {
    const w = app.world;
    if (!w) return;
    const visible=app.mode!=="menu"&&!!w.bendReceipt&&(!w.bendSprint||app.mode==="playing");
    $("panel").toggleAttribute("data-sprint",!!w.bendSprint);
    if(!w.bendSprint)content.removeAttribute("data-sprint");
    if(app.mode!=="finished")text("restart",w.bendSprint?"同速再跑":"重新发车");
    content.hidden=!visible;
    if(w.bendSprint&&app.mode==="paused"&&w.bendReceipt.crossings.length&&!w.bendReceipt.done)w.bendReceipt.invalid="弯中暂停，本趟不比较";
    if(visible) {
      const probe=w.bendReceipt;
      if(app.mode==="paused"&&probe.crossings.length&&!probe.done)probe.invalid="弯中暂停，本趟不比较";
      if((probe.done||probe.invalid)&&!completeReceipt.has(probe))completeReceipt.set(probe,probe.report());
      const p=completeReceipt.get(probe)??{ complete:false, gates:probe.crossings, position:Math.floor(w.p.progress) };
      const live=p.complete||p.invalid?"polite":"off";
      if(content.getAttribute("aria-live")!==live)content.setAttribute("aria-live",live);
      if(w.bendSprint)content.dataset.sprint=w.p.progress<946?"gold":w.p.progress<967?"aqua":"exit";
      const line=w.bendSprint?liveCue(w):fmt(p);
      if(content.textContent!==line)content.textContent=line;
    }
    $("license-recap").hidden = app.mode !== "finished";
    $("pause-btn").hidden=app.mode==="menu"||app.mode==="finished";
    if (app.mode !== "finished") $("license-medal").hidden = true;
    app.view.showroom = app.mode === "menu";
    const p = w.p,
      touch = app.coarse.matches;
    const useKey = touch ? "点道具" : "E",
      swapKey = touch ? "点换位" : "Q";
    document.body.dataset.raceMode = w.mode;
    document.body.dataset.autoGas = w.autoGas;
    const goals = drivingGoals(w), next = goals.find(g => g.value < g.target);
    text("driver-goal", next ? `${goals.filter(g => g.value >= g.target).length}/3 驾驶目标 · ${next.label} ${Math.min(next.value, next.target)}/${next.target}` : "✓ 本场驾驶目标全部达成");
    text("driver-coach", next?.help || "每项 +15% 氮气 · 下次挑战更高强度");
    text("rank", w.rank);
    text("rank-total", w.mode === "cruise" ? " / SOLO" : " / 6");
    text(
      "lap",
      `${Math.min(w.laps + 1, w.mode !== "cruise" ? 2 : Infinity)} / ${w.mode !== "cruise" ? 2 : "∞"}`,
    );
    text("timer", clock(w.time));
    text("speed", Math.round(p.speed * 3.6));
    text("gear", p.speed < 0.5 ? "N" : p.gear);
    $("boost-fill").style.transform = `scaleX(${p.boost})`;
    text(
      "draft",
      p.miniReady
        ? `小喷就绪 ${"●".repeat(p.miniReady)} · ${touch ? "点小喷" : "点 W / ↑"}`
        : p.drift
          ? `DRIFT / ${p.driftPhase === "cut" ? "断位回正" : p.driftPhase === "recover" ? "松漂回正" : "Shift " + p.driftHold.toFixed(2) + "s"}`
          : p.nitro
            ? p.mini
              ? "MINI TURBO / 出弯小喷"
              : "NITRO / 氮气推进"
            : p.drafting
              ? "SLIPSTREAM / 尾流充能"
              : `NITRO / ${Math.floor(p.boost * 2)} 发 · 漂移集气`,
    );
    text(
      "countdown",
      w.countdown > 0 ? Math.ceil(w.countdown) : w.time < 0.7 ? "GO!" : "",
    );
    $("drift-fill").style.transform =
      `scaleX(${p.miniReady ? Math.min(1, p.miniWindow / 0.8) : p.drift ? Math.min(1, p.driftCharge / 0.9) : 0})`;
    $("drift-gauge").dataset.tier = p.driftTier;
    $("drift-gauge").dataset.ready = p.miniReady > 0;
    $("drift-gauge").classList.toggle("active", p.drift || p.miniReady > 0);
    $("mini-key").classList.toggle("ready", p.miniReady > 0);
    text(
      "mini-key",
      w.autoGas
        ? p.miniReady
          ? `小喷 ${p.miniReady}`
          : "小喷"
        : "油门 / 小喷",
    );
    $("technique").hidden = !p.techniqueTime;
    text("technique", p.technique);
    $("input-strip").hidden = !["cruise", "freestyle"].includes(w.mode);
    text("input-slip", `侧滑角 ${Math.round((Math.abs(p.slip) * 180) / Math.PI)}°`);
    for (const [id, action] of [
      ["input-gas", "gas"],
      ["input-left", "left"],
      ["input-right", "right"],
      ["input-drift", "drift"],
    ])
      $(id).classList.toggle("on", app.controls.held(action));
    text(
      "drift-label",
      p.miniReady
        ? `小喷窗口 · ${touch ? "点按小喷键" : "松开再点 W / ↑"} ${"●".repeat(p.miniReady)}`
        : p.drift
          ? p.driftPhase === "cut"
            ? "断位拉车头 · 点油门衔接"
            : p.driftPhase === "recover"
              ? "回正中 · 准备点按油门"
              : `侧滑 ${Math.round((Math.abs(p.slip) * 180) / Math.PI)}° · 反打可改甩尾方向`
          : touch
            ? "转向 + 漂移 → 松漂 → 点小喷"
            : "Shift + 转向 → 松漂回正 → 点 W / ↑",
    );
    $("item-dock").hidden = w.mode !== "items";
    $("incoming").hidden = !p.incoming;
    text(
      "incoming",
      p.incoming
        ? p.shield > 0
          ? "◇ 护盾已就绪 · 保持线路"
          : p.items[0] === "shield"
            ? `⚠ 光弹接近 · ${useKey}开护盾`
            : p.items[1] === "shield"
              ? `⚠ 光弹接近 · ${swapKey} → ${useKey}防御`
              : "⚠ 光弹接近 · 保持线路，防止出弯失控"
        : "",
    );
    text(
      "item-current",
      p.items[0]
        ? `${ITEMS[p.items[0]].icon} ${ITEMS[p.items[0]].name}`
        : "驶向 ◇ 补给箱",
    );
    text(
      "item-next",
      p.items[1]
        ? `${ITEMS[p.items[1]].icon} ${ITEMS[p.items[1]].name}`
        : "空槽",
    );
    text(
      "item-help",
      p.shield > 0
        ? `护盾 ${p.shield.toFixed(1)}s`
        : p.items[0]
          ? ITEMS[p.items[0]].help
          : "每圈补给 · 最多保留两件道具",
    );
    text("item-controls", touch ? "右手：道具 / 换位" : "E 使用 · Q 交换");
    text("camera-toggle", app.view.chase ? "驾驶舱 C" : "跟车 C");
    const msg = w.bendSprint&&!p.offroad?"":p.incoming
      ? ""
      : p.offroad
        ? "驶离路面 · 收油回正"
        : w.bend
          ? `${w.bendSharp ? "提前切弯 · " : ""}${w.bend} · ${touch ? "" : "Shift "}漂移`
          : "";
    if ($("notice").dataset.message !== msg) {
      $("notice").replaceChildren();
      $("notice").dataset.message = msg;
      if (msg) {
        const b = document.createElement("b");
        b.textContent = msg;
        $("notice").append(b);
      }
    }
  },
  event(e, app) {
    if (e.type === "contract"&&app.world.bendSprint) return;
    if (e.type === "contract") { app.audio.event({ type: "pickup" }); app.toast(`✓ ${e.label} · 氮气 +15%`, 2); saveDrivingRecord(app.world,temporaryRecords); }
    if (e.type === "camera") app.view.chase = !app.view.chase;
    if (e.type === "launch") app.toast("完美起步 · 抢先一拍", 1.3);
    if (e.type === "miniTurbo" || e.type === "cutDrift") {
      const technique = $("technique");
      technique.getAnimations().forEach(animation => animation.cancel());
      if (!app.view.reduced) technique.animate([
        { transform: "translateX(-50%) scale(1.12)", opacity: 0.5 },
        { transform: "translateX(-50%) scale(1)", opacity: 1 },
      ], { duration: 180, easing: "cubic-bezier(.2,.9,.3,1)" });
    }
    if (e.type === "pickup")
      app.toast(
        `获得 ${ITEMS[e.item].name} · ${app.coarse.matches ? "道具 / 换位" : "E 使用 / Q 换位"}`,
        1.6,
      );
    if (e.type === "block") app.toast("护盾格挡 · 继续冲线", 1.5);
    if (e.type === "itemHit") app.toast("受到攻击 · 短暂减速，转向仍可用", 1.2);
    if (e.type === "rivalHit") app.toast(`${e.name} 已命中 · 趁机超越`, 1.4);
    if (e.type === "noTarget") app.toast("前方射程内没有目标 · 光弹保留", 1.2);
    if (e.type === "pad") app.toast("加速带 · 抓住出弯线路", 1);
    if (e.type === "checkpoint") {
      app.toast(`第 ${e.lap} 圈完成 / ${clock(app.world.lapTimes.at(-1))}`, 3);
      app.learn();
    }
    if (e.type === "reset") app.toast("已回到赛道 · 继续向前");
    if (e.type === "overtake")
      app.toast(`超越 / 第 ${e.rank} 位 · 加速储备 +8%`, 1.4);
    if (e.type === "crash") app.toast("擦碰 · 提前刹车，留出车距", 1);
  },
  finish(app) {
    const w = app.world;
    if(w.bendSprint){
      $("license-medal").hidden=true;
      rememberSprint(w);
      return;
    }
    const report = saveDrivingRecord(w,temporaryRecords);
    $("license-medal").hidden = !report.stars;
    if (report.stars) $("license-medal").src = `../../shared/mobile-art/medal-${["", "bronze", "silver", "gold"][report.stars]}.webp`;
    text("license-recap", report.goals.map(g => `${g.done ? "✓" : "○"} ${g.label}`).join(" · ") + "\n" + report.tip + (report.improved ? "\n赛道驾驶勋章已升级" : ""));
    let best = null;
    try {
      const key = `apex-best-mochi-${w.mode}-${w.track.id}-${w.difficulty}`;
      best = +temporaryRecords.getItem(key) || Infinity;
      if (w.best < best) temporaryRecords.setItem(key, String(w.best));
    } catch {}
    text("panel-title", w.rank === 1 ? "领先冲线" : "旅程完成");
    text(
      "result",
      `第 ${w.rank} 名 / 6 位车手\n总用时 ${clock(w.time)} · 最快圈 ${clock(w.best)}\n${w.stats.miniTurbos} 次小喷 · 最佳 ${w.stats.bestChain} 连喷 · ${w.stats.cutDrifts} 次断位\n${w.stats.nitros} 次氮气 · ${w.crashes} 次擦碰${w.best < best ? " · 刷新本次试驾最快圈" : ""}`,
    );
    text("restart", "再次挑战");
  },
});
$("mode").addEventListener("change",()=>{
  if($("mode").value==="bend"&&$("track").value!=="0"){
    $("track").value="0";$("track").dispatchEvent(new Event("change"));
  }
});
$("track").addEventListener("change", () => {
  if($("mode").value==="bend"&&$("track").value!=="0")$("mode").value="cruise";
  if (app.mode === "menu") {
    app.world = app.create();
    app.view.build(app.world);
    app.view.render(app.world, 1, 0);
  }
});
$("camera-toggle").addEventListener("click", () => {
  if (app.mode !== "playing" && app.view.ready) {
    app.view.chase = !app.view.chase;
    app.view.render(app.world, 1, 0);
    app.onHUD(app);
  }
});
app.init();

function refreshLicense() {
  const mode = $("mode").value;
  if(shortMode()){text("license-record","仅本页对照 · 886 m 滚动起步 · 920–1040 m 计时");return;}
  text("license-record", storedMedal(`apex-license-v1-${mode === "freestyle" ? 3 : $("track").value}-${mode === "freestyle" ? "cruise" : mode}-${$("difficulty").value}`, temporaryRecords).replace("本地最佳","本次最佳"));
}
for (const id of ["track", "mode", "difficulty", "menu-btn", "exit-btn"]) $(id).addEventListener(id.endsWith("btn") ? "click" : "change", refreshLicense);
refreshLicense();

} catch (error) {
  // Renderer construction can fail before Shell.init gets a chance to catch it.
  $("loading").hidden = true;
  $("start").disabled = true;
  const fatal = $("fatal");
  fatal.hidden = false;
  fatal.setAttribute("role", "alert");
  fatal.textContent = "3D 画面未能启动。此游戏需要 WebGL 2；请检查浏览器图形支持，或返回合集选择其他游戏。 ";
  const back = document.createElement("a");
  back.href = "../../";
  back.textContent = "返回游戏合集";
  fatal.append(back);
  console.error(error);
}
