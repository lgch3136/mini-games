import { harbor, shoreReady, deck, reflect, forkLight } from "./harbor.mjs";
import {
  stepFork,
  noteTop,
  hasWard,
  defend,
  forkRecap,
  paintFork,
  paintWard,
  forkBrief,
  chosenRoute,
} from "./fork.mjs";
import {
  freightCannonPoint,
  freightKeyAngle,
} from "../../qa-ranger-cannon-cue-20261130-r11/english-word-ranger/cannon-focus.r12.js";
const rangerCapPreviewStore = (() => {
  const values = new Map();
  return {
    getItem(key) {
      return values.has(String(key)) ? values.get(String(key)) : null;
    },
    setItem(key, value) {
      values.set(String(key), String(value));
    },
  };
})();
function qe(n) {
  let e = Math.max(0, n.rollCooldown),
    t = Math.max(0, Math.min(1, 1 - e / 0.85)),
    i = (s, r, a) => ({ state: s, short: r, text: a, progress: t });
  return n.roll > 0
    ? i(
        "active",
        "\u52A8\u4F5C\u4E2D",
        "\u7FFB\u6EDA\u4E2D\xB7\u4E0D\u4EE3\u8868\u5168\u7A0B\u65E0\u654C",
      )
    : n.rollBuffer > 0
      ? i(
          "queued",
          "\u5DF2\u9884\u5907",
          "\u7FFB\u6EDA\u5DF2\u9884\u5907\xB7\u987B\u53CA\u65F6\u843D\u5730\u4E14\u51B7\u5374\u5C31\u7EEA",
        )
      : n.grounded
        ? e <= 0
          ? i(
              "ready",
              "\u53EF\u7FFB\u6EDA",
              "\u7FFB\u6EDA\u53EF\u7528\xB7\u677E\u5F00\u540E\u91CD\u65B0\u6309",
            )
          : e < 0.12
            ? i(
                "bufferable",
                "\u53EF\u9884\u5907",
                "\u7FFB\u6EDA\u51B7\u5374\u672B\u6BB5\xB7\u73B0\u5728\u8F7B\u70B9\u53EF\u9884\u5907",
              )
            : i(
                "cooldown",
                `${(Math.ceil(e * 10) / 10).toFixed(1)}\u79D2`,
                "\u7FFB\u6EDA\u51B7\u5374\u4E2D\xB7" +
                  (Math.ceil(e * 10) / 10).toFixed(1) +
                  "\u79D2",
              )
        : i(
            "airborne",
            "\u987B\u843D\u5730",
            e > 0
              ? "\u7FFB\u6EDA\u987B\u843D\u5730\xB7\u4ECD\u5728\u51B7\u5374"
              : "\u7FFB\u6EDA\u987B\u843D\u5730\xB7\u51B7\u5374\u5DF2\u6062\u590D",
          );
}
function A(n) {
  return n === "roll"
    ? {
        id: "roll",
        label: "\u7FFB\u6EDA\u4E13\u7CBE",
        badge: "\u7A7F\u5F39\u5FBD\u8BB0",
        goal: "\u7FFB\u6EDA\u8EB2\u8FC7 2 \u679A\u6295\u5C04\u7269",
        tip: "\u7B49\u654C\u5F39\u63A5\u8FD1\u518D\u7FFB\u6EDA\uFF1B\u6309\u4E0B Shift \u672C\u8EAB\u4E0D\u8BA1\u6570",
      }
    : n === "stomp"
      ? {
          id: "stomp",
          label: "\u8E29\u51FB\u4E13\u7CBE",
          badge: "\u8E0F\u51FB\u5FBD\u8BB0",
          goal: "\u8E29\u51FB 2 \u4E2A\u4E0D\u540C\u654C\u4EBA",
          tip: "\u4ECE\u4E0A\u65B9\u843D\u4E0B\u8E29\u51FB\u4E24\u540D\u654C\u4EBA\uFF1B\u540C\u4E00\u654C\u4EBA\u91CD\u590D\u8E29\u51FB\u4E0D\u8BA1\u6570",
        }
      : { id: "normal", label: "\u5E38\u89C4\u884C\u52A8" };
}
function me(n) {
  let e = A(n.contract?.specialization).id,
    t = `qa-ranger-gate-timing-20261120-r1:qa-ranger-crouch-throw-20261024-r2-field-${n.stage}-${n.difficulty}-${n.shortThrow ? "short" : "classic"}`;
  return e === "normal" ? t : `${t}-tactical-${e}-v1`;
}
function Ye(n, e) {
  let t = A(e).id,
    i =
      "qa-ranger-gate-timing-20261120-r1:qa-ranger-crouch-throw-20261024-r2-best-" +
      (n ? "short" : "classic");
  return t === "normal" ? i : `${i}-tactical-${t}-v1`;
}
function ye(n) {
  let e = n.contract;
  return e?.specialization !== "stomp" ||
    e.claimed.has("maneuver") ||
    n.enemies.some(
      (i) => !i.dead && i.type !== "turret" && !e.stompIds.has(i.id),
    )
    ? ""
    : "\u8E29\u51FB\u4E13\u7CBE\u672A\u5B8C\u6210\uFF1A\u672C\u6B21\u5C1D\u8BD5\u5DF2\u65E0\u65B0\u7684\u53EF\u8BA1\u6570\u654C\u4EBA\u3002\u4ECD\u53EF\u7EE7\u7EED\u884C\u52A8/\u64A4\u79BB\uFF1B\u8FD4\u56DE\u83DC\u5355\u53EF\u65B0\u5F00\u6311\u6218\u3002";
}
var oe = class {
  constructor(e = {}, t = e.specialization) {
    let i = A(t).id;
    i !== "normal" && (this.specialization = i),
      i === "stomp" &&
        (this.stompIds = new Set(
          (e.stompIds || []).filter((s) => Number.isInteger(s) && s > 0),
        )),
      (this.evades = e.evades || 0),
      (this.stomps = e.stomps || 0),
      (this.bestChain = e.bestChain || 0),
      (this.words = e.words || 0),
      (this.retries = e.retries || 0),
      (this.claimed = new Set(e.claimed || []));
  }
  goals() {
    return [
      this.specialization
        ? {
            id: "maneuver",
            label: A(this.specialization).goal,
            value:
              this.specialization === "roll" ? this.evades : this.stompIds.size,
            target: 2,
            reward: "\u751F\u547D +1",
            tip: A(this.specialization).tip,
          }
        : {
            id: "maneuver",
            label: "\u7FFB\u6EDA\u907F\u5F39\u6216\u8E29\u51FB 1 \u6B21",
            value: this.evades + this.stomps,
            target: 1,
            reward: "\u751F\u547D +1",
            tip: "\u5F39\u4E38\u63A5\u8FD1\u65F6\u7FFB\u6EDA\uFF0C\u6216\u4ECE\u4E0A\u65B9\u8E29\u51FB\u654C\u4EBA",
          },
      {
        id: "chain",
        label: "\u8FBE\u6210 4 \u8FDE\u51FB",
        value: this.bestChain,
        target: 4,
        reward: "\u624B\u96F7 +1",
        tip: "\u5728 3.5 \u79D2\u5185\u8FDE\u7EED\u51FB\u7834\uFF1B\u624B\u96F7\u9002\u5408\u654C\u4EBA\u805A\u96C6\u65F6\u7528",
      },
      {
        id: "word",
        label: "\u5B8C\u6210 1 \u4E2A\u8BCD\u6838",
        value: this.words,
        target: 1,
        reward: "\u5F97\u5206 +250",
        tip: "\u9760\u8FD1\u53D1\u5149\u8BCD\u6838\uFF0C\u6309\u987A\u5E8F\u6536\u96C6\u6CBF\u9014\u5B57\u6BCD",
      },
    ];
  }
  observe(e, t) {
    if (
      (t.type === "evade" && this.evades++,
      t.type === "stomp" &&
        (this.stomps++,
        this.stompIds &&
          Number.isInteger(t.enemyId) &&
          t.enemyId > 0 &&
          this.stompIds.add(t.enemyId)),
      t.type === "kill" && (this.bestChain = Math.max(this.bestChain, t.combo)),
      t.type === "word" && this.words++,
      !!["evade", "stomp", "kill", "word"].includes(t.type))
    )
      for (let i of this.goals()) {
        if (i.value < i.target || this.claimed.has(i.id)) continue;
        this.claimed.add(i.id);
        let s;
        if (i.id === "maneuver") {
          let a = e.player.hp;
          (e.player.hp = Math.min(e.maxHp, e.player.hp + 1)),
            (s = e.player.hp - a);
        }
        i.id === "chain" &&
          (e.player.grenades = Math.min(5, e.player.grenades + 1)),
          i.id === "word" && (e.score += 250);
        let r =
          i.id === "maneuver"
            ? s === 0
              ? "\u751F\u547D\u5DF2\u6EE1"
              : `\u751F\u547D +${s}`
            : i.reward;
        e.events.push({
          type: "contract",
          label: i.label,
          reward: r,
          ...(i.id === "maneuver"
            ? {
                hpGain: s,
                ...(this.specialization
                  ? { goalId: "maneuver", badge: A(this.specialization).badge }
                  : {}),
              }
            : {}),
        });
      }
  }
  snapshot() {
    return {
      ...(this.specialization ? { specialization: this.specialization } : {}),
      ...(this.stompIds ? { stompIds: [...this.stompIds] } : {}),
      evades: this.evades,
      stomps: this.stomps,
      bestChain: this.bestChain,
      words: this.words,
      retries: this.retries,
      claimed: [...this.claimed],
    };
  }
};
function xt(n) {
  let e = n.contract
      .goals()
      .map((s) => ({ ...s, done: n.contract.claimed.has(s.id) })),
    t = e.filter((s) => s.done).length,
    i =
      n.status === "won"
        ? t === 3 && n.contract.retries === 0
          ? 3
          : t >= 2
            ? 2
            : 1
        : 0;
  return {
    goals: e,
    stars: i,
    ...(n.contract.specialization
      ? {
          specialization: n.contract.specialization,
          badge: n.contract.claimed.has("maneuver")
            ? A(n.contract.specialization).badge
            : null,
        }
      : {}),
    tip:
      ye(n) ||
      e.find((s) => !s.done)?.tip ||
      (n.contract.retries
        ? "\u5168\u90E8\u6218\u672F\u76EE\u6807\u5DF2\u5B8C\u6210\uFF1B\u4E0B\u6B21\u6311\u6218\u4E0D\u91CD\u8BD5\u64A4\u79BB"
        : "\u5168\u90E8\u6218\u672F\u76EE\u6807\u5B8C\u6210 \xB7 \u5C1D\u8BD5\u53E6\u4E00\u6761\u884C\u52A8\u8DEF\u7EBF"),
  };
}
function Ge(n, e, t) {
  let i = A(n.contract?.specialization),
    s = n.contract?.goals().find((r) => r.id === "maneuver");
  if (
    i.id === "normal" ||
    e?.type !== "contract" ||
    e.goalId !== "maneuver" ||
    e.badge !== i.badge ||
    !n.contract.claimed.has("maneuver") ||
    !s ||
    s.value < s.target
  )
    return !1;
  try {
    t ||= rangerCapPreviewStore;
    let r = me(n),
      a = JSON.parse(t.getItem(r) || "{}");
    return !a || typeof a != "object" || Array.isArray(a)
      ? !1
      : (a.badge !== !0 && t.setItem(r, JSON.stringify({ ...a, badge: !0 })),
        !0);
  } catch {
    return !1;
  }
}
function Ue(n, e) {
  let t = xt(n);
  try {
    e ||= rangerCapPreviewStore;
    let i = me(n),
      s = JSON.parse(e.getItem(i) || "{}"),
      r = Number.isFinite(s?.stars) ? Math.max(0, Math.min(3, s.stars)) : 0;
    return (
      e.setItem(
        i,
        JSON.stringify({
          ...(t.specialization ? s : {}),
          stars: Math.max(r, t.stars),
          bestScore: Math.max(
            Number.isFinite(s?.bestScore) ? s.bestScore : 0,
            n.score,
          ),
          ...(t.specialization ? { badge: s?.badge === !0 || !!t.badge } : {}),
        }),
      ),
      {
        ...t,
        improved: t.stars > r,
        ...(t.specialization ? { recordSaved: !0 } : {}),
      }
    );
  } catch {
    return t.specialization ? { ...t, recordSaved: !1 } : t;
  }
} // Private Rainy Freight first-shield presentation, never used by simulation.
function firstFreightShield(world) {
  if (world.encounter === "radio" || world.level?.operation !== 3) return null;
  return (
    world.enemies.find(
      (e) => e.type === "shield" && e.home === 1790 && !e.dead && e.hp > 0,
    ) || null
  );
}
const freightSupplyX = 1880,
  freightSupply = new WeakMap();
function liveFreightSupply(w) {
  return w.stage === 3 && w.level.operation === 3 && w.encounter !== "radio";
}
function noteFreightProgress(w) {
  if (!liveFreightSupply(w)) return;
  const p = w.player,
    shield = firstFreightShield(w);
  if (!shield) return;
  let s = freightSupply.get(w);
  if (!s) {
    s = { high: false, passed: false, broken: false, claimed: false };
    freightSupply.set(w, s);
  }
  if (p.x >= 1510 && p.x <= 1750 && p.y <= 354) s.high = true;
  if (p.x >= 1835 && p.x > shield.x + 48) s.passed = true;
}
function openFreightSupply(w, e) {
  if (!liveFreightSupply(w) || e.type !== "shield" || e.home !== 1790) return;
  let s = freightSupply.get(w);
  if (!s) {
    s = { high: false, passed: false, broken: false, claimed: false };
    freightSupply.set(w, s);
  }
  if (s.broken) return;
  s.broken = true;
  const x = freightSupplyX,
    y = 421;
  w.pickups.push({
    id: w.id++,
    x,
    y,
    px: x,
    py: y,
    type: "pulse",
    vx: 0,
    vy: 0,
    age: 0,
    fixed: true,
    freightSupply: true,
  });
}
function claimFreightSupply(w, pickup) {
  const s = freightSupply.get(w);
  w.player.freightPulse = !!pickup.freightSupply;
  if (s && pickup.freightSupply) s.claimed = true;
}
// The optional unload only works on an actual freight round and a live cannon in fan windup.
const freightUnloadCost = 8;
function freightCanArm(w) {
  const p = w.player,
    s = freightSupply.get(w);
  return (
    liveFreightSupply(w) &&
    w.status === "playing" &&
    s?.claimed &&
    !s.spent &&
    p.weapon === "pulse" &&
    p.freightPulse &&
    p.weaponTime > freightUnloadCost
  );
}
function freightArm(w) {
  if (!freightCanArm(w)) return false;
  const s = freightSupply.get(w);
  s.generation = (s.generation || 0) + 1;
  s.armed = s.armed ? 0 : s.generation;
  return true;
}
function freightArmToken(w) {
  return freightCanArm(w) ? freightSupply.get(w)?.armed || 0 : 0;
}
function freightUnloadReady(w) {
  const b = w.boss;
  return (
    freightCanArm(w) &&
    b.active &&
    b.hp > 0 &&
    b.attack === "fan" &&
    b.phase === "telegraph" &&
    b.timer > 0 &&
    b.cannons.some((hp) => hp > 0)
  );
}
function spendFreightUnload(w, shot) {
  if (!shot?.freightPulse || !freightUnloadReady(w)) return false;
  const b = w.boss,
    route = freightSupply.get(w);
  if (!route.armed) {
    route.retainedHits = (route.retainedHits || 0) + 1;
    return false;
  }
  if (shot.freightArmToken !== route.armed) return false;
  route.spent = true;
  route.armed = 0;
  w.player.weaponTime -= freightUnloadCost;
  b.phase = "recover";
  b.timer = 2.4;
  b.exposed = true;
  b.windowDamage = 0;
  w.ring(shot.x, shot.y, 44, "#affff0");
  w.emit("freightUnload", { seconds: freightUnloadCost });
  return true;
}
function drawFreightUnload(r, camera, w, blend) {
  if (!freightUnloadReady(w)) return;
  const b = w.boss,
    center = z(b.px, b.x, blend) - camera;
  if (center + 96 < 0 || center - 96 > r.width) return;
  // Mark the real hit lane at the front face, not the center of the boss artwork.
  const { x, y } = freightCannonPoint(b, center),
    arm = !!freightArmToken(w);
  const c = r.ctx,
    ink = arm ? "#9affdf" : "#ffe3a3",
    ratio = Math.max(0, Math.min(1, b.timer / 0.85));
  c.save();
  c.beginPath();
  c.moveTo(x - 13, y);
  c.lineTo(x, y - 11);
  c.lineTo(x + 13, y);
  c.lineTo(x, y + 11);
  c.closePath();
  c.fillStyle = "#10222ed9";
  c.fill();
  c.strokeStyle = ink;
  c.lineWidth = 2;
  c.stroke();
  c.fillStyle = ink;
  c.fillRect(x - 1, y - 1, 2, 2);
  c.fillStyle = "#142333";
  c.fillRect(x - 14, y + 16, 28, 3);
  c.fillStyle = ink;
  c.fillRect(x - 14, y + 16, 28 * ratio, 3);
  c.restore();
}
function freightSupplyRecap(w) {
  if (!liveFreightSupply(w)) return "";
  const s = freightSupply.get(w);
  if (s?.broken)
    return (
      "第一盾：" +
      (s.passed && s.high ? "上架绕过后再击破" : "已击破") +
      " · 下廊脉冲" +
      (s.claimed ? "已领取" : "未领取") +
      (s.spent
        ? " · 打断扇射 1 次（耗 8 秒）"
        : s.retainedHits
          ? " · 保留脉冲普通击炮 " + s.retainedHits + " 次（未额外消耗）"
          : " · 未额外消耗脉冲")
    );
  if (s?.passed)
    return (
      "第一盾：" +
      (s.high ? "上架绕过时未击破" : "越过时未击破") +
      " · 下廊脉冲未开启"
    );
  return "";
}
function drawFreightWeaponChoice(r, cam, w) {
  if (!freightCanArm(w) || w.boss.active) return;
  const item = w.pickups.find(
    (o) =>
      o.type === "spread" &&
      !o.dead &&
      !o.attracted &&
      o.x >= 5690 &&
      o.x <= 5710,
  );
  if (!item) return;
  const start = item.x - 100,
    end = item.x - 75;
  if (w.player.x > end + 10 || end - cam < 0 || start - cam > r.width) return;
  const floor = w.terrain.find(
    (o) => !o.oneWay && o.x <= start && o.x + o.w >= end && o.y > item.y,
  );
  if (!floor) return;
  const c = r.ctx,
    x = start - cam,
    y = floor.y;
  c.save();
  c.font = "700 16px system-ui";
  c.textAlign = "center";
  c.textBaseline = "middle";
  r.rect(x - 23, y - 51, 72, 25, "#142c37", 4);
  c.fillStyle = "#c9fff0";
  c.fillText("起跳保 P", x + 13, y - 38);
  r.line(
    [
      [x + 13, y - 25],
      [x + 13, y - 18],
    ],
    "#9df3d9",
    2,
  );
  for (let i = 0; i < 3; i++) {
    const a = x + i * 9;
    r.line(
      [
        [a, y - 7],
        [a + 3, y - 12],
        [a + 6, y - 7],
      ],
      "#9df3d9",
      2,
    );
  }
  const sx = item.x - cam;
  if (sx + 32 >= 0 && sx - 32 < r.width) {
    r.rect(sx - 36, item.y - 43, 72, 23, "#342820", 4);
    c.fillStyle = "#ffe2b3";
    c.font = "700 14px system-ui";
    c.fillText("直走换 S", sx, item.y - 31);
    r.line(
      [
        [sx, item.y - 19],
        [sx, item.y - 12],
      ],
      "#f6c47c",
      2,
    );
  }
  c.restore();
}
function drawFreightSupply(renderer, cam, w) {
  if (!liveFreightSupply(w)) return;
  const s = freightSupply.get(w),
    x = freightSupplyX - cam;
  if (x < -70 || x > renderer.width + 70) return;
  const color = s?.claimed ? "#556e79" : s?.broken ? "#a8f1eb" : "#d4a96c";
  renderer.rect(x - 24, 438, 48, 15, "#253641", 2);
  renderer.rect(x - 21, 439, 42, 2, color, 1);
  renderer.rect(x - 17, 443, 3, 6, color, 1);
  renderer.rect(x + 14, 443, 3, 6, color, 1);
  renderer.line(
    [
      [x - 6, 449],
      [x - 1, 444],
      [x - 1, 448],
      [x + 5, 443],
    ],
    color,
    1.1,
  );
}
function freightShieldCue(world, shield) {
  const p = world.player,
    dx = p.x - shield.x,
    dist = Math.abs(dx),
    face = Math.sign(-dx);
  if (world.status !== "playing" || !shield.active || dist >= 360) return "";
  // Use an ordinary level shot after the player turns, not the current away-facing aim.
  if (
    p.grounded &&
    shield.grounded &&
    Math.abs(p.y - shield.y) <= 3 &&
    !p.roll &&
    dist >= 52 &&
    dist <= 140
  ) {
    const { mx, my } = le({ ...p, face, aim: face > 0 ? 0 : Math.PI }),
      target = O(shield),
      nearest = face > 0 ? target.x : target.x + target.w;
    const span = nearest - mx;
    const visible =
      shield.x >= world.camera + 15 &&
      shield.x <= world.camera + world.viewW - 15;
    if (
      span * face >= 4 &&
      my >= target.y + 4 &&
      my <= target.y + target.h - 4 &&
      visible
    ) {
      const onLane = (box) => Ze(mx, my, span, 0, box, 4) !== null;
      const blocked =
        world.terrain.some(onLane) ||
        world.props.some((prop) => prop.hp > 0 && onLane(O(prop))) ||
        world.enemies.some(
          (other) =>
            other !== shield && !other.dead && other.active && onLane(O(other)),
        );
      // Readable side position is more useful than flashing a transitory shot cue on this route.
      if (!blocked && dx > 0) return "已到盾兵右侧 · 留意盾向";
      if (
        !blocked &&
        dx * shield.face < 0 &&
        shield.phase === "telegraph" &&
        shield.timer > Math.abs(span) / 1040 + 0.08
      )
        return p.face === face ? "背后空当 · 射击" : "已绕到背后，转身射击";
    }
  }
  return "盾兵未倒 · 留意盾向";
}
function Ve(n) {
  let e = n.player,
    shield = firstFreightShield(n);
  return n.boss.active && n.boss.hp > 0
    ? n.boss.exposed
      ? "\u6838\u5FC3\u66B4\u9732 \xB7 \u96C6\u4E2D\u5F00\u706B"
      : "\u770B\u6E05\u9996\u9886\u9884\u5146\uFF0C\u7FFB\u6EDA\u907F\u5F39\uFF0C\u8DF3\u8FC7\u5730\u6CE2"
    : (shield && freightShieldCue(n, shield)) ||
        (n.enemies.find(
          (i) =>
            !i.dead &&
            i.active &&
            Math.abs(i.x - e.x) < 360 &&
            i.type === "shield" &&
            i !== shield,
        )
          ? "\u76FE\u5175\u5728\u524D \xB7 \u6B63\u9762\u5C04\u51FB\u4F1A\u88AB\u6321\u4F4F\uFF0C\u7ED5\u540E\u6216\u4F7F\u7528\u624B\u96F7"
          : e.hp <= 2
            ? "\u4F53\u529B\u504F\u4F4E \xB7 \u8BCD\u6838\u548C\u8865\u7ED9\u70B9\u53EF\u4EE5\u6062\u590D"
            : n.contract.goals().find((i) => !n.contract.claimed.has(i.id))
                ?.tip ||
              "\u6218\u672F\u76EE\u6807\u5DF2\u5B8C\u6210 \xB7 \u4FDD\u6301\u8282\u594F\uFF0C\u5411\u64A4\u79BB\u70B9\u524D\u8FDB");
}
function Je(n, e, t) {
  try {
    e ||= rangerCapPreviewStore;
    let i = JSON.parse(e.getItem(n) || "{}"),
      s = Number.isFinite(i?.stars)
        ? Math.floor(Math.max(0, Math.min(3, i.stars)))
        : 0;
    return `\u672C\u5730\u6700\u4F73 ${"\u2605".repeat(s)}${"\u2606".repeat(3 - s)}${A(t).id !== "normal" ? ` \xB7 ${A(t).badge}${i?.badge === !0 ? " \u2713" : " \u672A\u53D6\u5F97"}` : ""}${Number.isFinite(i?.lessons) ? ` \xB7 \u9053\u573A ${Math.max(0, Math.min(4, i.lessons))}/4 \u8BFE` : ""}`;
  } catch {
    return "\u672C\u5730\u8BB0\u5F55\u6682\u4E0D\u53EF\u7528 \xB7 \u672C\u6B21\u6E38\u73A9\u4E0D\u53D7\u5F71\u54CD";
  }
}
var V = 1 / 120,
  L = 540,
  w = (n, e, t) => Math.max(e, Math.min(t, n)),
  ge = (n, e, t) => (n < e ? Math.min(e, n + t) : Math.max(e, n - t)),
  xe = (n, e) =>
    n.x < e.x + e.w && n.x + n.w > e.x && n.y < e.y + e.h && n.y + n.h > e.y,
  Pe = Math.PI * 2;
function ze(n) {
  let e = n >>> 0;
  return () => {
    e += 1831565813;
    let t = Math.imul(e ^ (e >>> 15), 1 | e);
    return (
      (t ^= t + Math.imul(t ^ (t >>> 7), 61 | t)),
      ((t ^ (t >>> 14)) >>> 0) / 4294967296
    );
  };
}
function Ze(n, e, t, i, s, r = 0) {
  let a = 0,
    l = 1;
  for (let [o, h, c, f] of [
    [n, t, s.x - r, s.x + s.w + r],
    [e, i, s.y - r, s.y + s.h + r],
  ])
    if (Math.abs(h) < 1e-9) {
      if (o < c || o > f) return null;
    } else {
      let m = (c - o) / h,
        T = (f - o) / h;
      if (
        (m > T && ([m, T] = [T, m]),
        (a = Math.max(a, m)),
        (l = Math.min(l, T)),
        a > l)
      )
        return null;
    }
  return a;
}
function O(n) {
  return { x: n.x - n.w / 2, y: n.y - n.h, w: n.w, h: n.h };
}
function le(n) {
  let e = { x: n.x + n.face * 2, y: n.y - (n.crouch ? 25 : 45) },
    t = n.aim ?? (n.face < 0 ? Math.PI : 0);
  return {
    ...e,
    angle: t,
    mx: e.x + Math.cos(t) * 35,
    my: e.y + Math.sin(t) * 35,
  };
}
var W = [
  {
    name: "\u66D9\u5149\u884C\u52A8",
    label: "DAWN PROTOCOL",
    subtitle:
      "\u7A7F\u8FC7\u6797\u5730\u54E8\u7AD9\uFF0C\u5207\u65AD\u91CD\u88C5\u5B88\u536B\u7684\u4FE1\u53F7\u3002",
    sectors: [
      "\u6797\u5730\u5165\u53E3",
      "\u65AD\u6865\u5CE1\u8C37",
      "\u524D\u7EBF\u5DE5\u5382",
      "\u4FE1\u53F7\u6838\u5FC3",
    ],
    color: "#b8e5ce",
  },
  {
    name: "\u60AC\u6865\u7A7F\u8D8A",
    label: "CROSSWIND",
    subtitle:
      "\u5229\u7528\u5F80\u590D\u5347\u964D\u53F0\uFF0C\u4ECE\u7A7A\u4E2D\u7ED5\u8FC7\u5730\u9762\u706B\u529B\u3002",
    sectors: [
      "\u5D16\u8FB9\u5C0F\u5F84",
      "\u5347\u964D\u8D27\u8FD0\u7EBF",
      "\u9AD8\u67B6\u9632\u533A",
      "\u91CD\u88C5\u5C01\u9501",
    ],
    color: "#ffd5a0",
  },
  {
    name: "\u9006\u6D41\u7A81\u56F4",
    label: "COUNTERFLOW",
    subtitle:
      "\u7A81\u7834\u4EA4\u53C9\u706B\u529B\uFF0C\u5BFB\u627E\u85CF\u5728\u4E0A\u5C42\u7684\u8865\u7ED9\u3002",
    sectors: [
      "\u5E9F\u5F03\u4E2D\u7EE7\u7AD9",
      "\u53CC\u5C42\u6808\u9053",
      "\u9632\u5FA1\u5DE5\u4E8B",
      "\u6700\u540E\u9632\u7EBF",
    ],
    color: "#b9d7f3",
  },
  {
    name: "\u96E8\u591C\u8D27\u7AD9",
    label: "NIGHT FREIGHT",
    subtitle:
      "\u4ECE\u8D27\u53F0\u4E0A\u5C42\u7ED5\u540E\uFF0C\u5229\u7528\u6CB9\u6876\u62C6\u6389\u4EA4\u53C9\u706B\u529B\u3002",
    sectors: [
      "\u5378\u8D27\u7AD9\u53F0",
      "\u53CC\u5C42\u4ED3\u7EBF",
      "\u8D27\u8FD0\u67A2\u7EBD",
      "\u7EC8\u70B9\u5C01\u9501",
    ],
    color: "#a9cef0",
  },
  {
    name: "\u51BB\u6E56\u8FD0\u8F93\u7EBF",
    label: "FROZEN EXPRESS",
    subtitle:
      "\u7B49\u5F85\u79FB\u52A8\u5E73\u53F0\u63A5\u9A73\uFF0C\u9009\u62E9\u7A33\u59A5\u4E0B\u8DEF\u6216\u8865\u7ED9\u9AD8\u7EBF\u3002",
    sectors: [
      "\u51B0\u5CB8\u524D\u54E8",
      "\u8FD0\u8F93\u63A5\u9A73",
      "\u9AD8\u67B6\u6CF5\u7AD9",
      "\u51B0\u6E56\u5B88\u536B",
    ],
    color: "#b6f0ec",
  },
  {
    name: "\u7194\u7089\u6DF1\u6F5C",
    label: "FURNACE RUN",
    subtitle:
      "\u5728\u9AD8\u4F4E\u7089\u53F0\u95F4\u5207\u6362\u5C04\u7EBF\uFF0C\u7A81\u7834\u76FE\u5175\u4E0E\u70AE\u53F0\u7684\u7EC4\u5408\u9632\u7EBF\u3002",
    sectors: [
      "\u94F8\u9020\u5165\u53E3",
      "\u9519\u5C42\u7089\u53F0",
      "\u51B7\u5374\u5ECA\u6865",
      "\u7194\u7089\u6838\u5FC3",
    ],
    color: "#ffc492",
  },
];
function drawFreightFork(renderer, cam, world) {
  const route = chosenRoute(world);
  const p = renderer.ctx,
    x = 190 - cam;
  if (x + 410 < 0 || x - 25 > renderer.width) return;
  p.save();
  p.textAlign = "left";
  p.textBaseline = "middle";
  const sign = (a, y, color, txt) => {
    renderer.rect(a, y, 157, 30, "#071627ef", 4);
    renderer.rect(a, y, 156, 1, color, 1);
    renderer.rect(a, y+29, 156, 1, "#466579", 1);
    for (let j=0;j<2;j++)renderer.line([[a+136+j*8,y+10],[a+140+j*8,y+15],[a+136+j*8,y+20]],color,1.4);
    renderer.rect(a + 4, y + 4, 3, 22, color, 1);
    p.font = "700 14px system-ui";
    p.fillStyle = color;
    p.fillText(txt, a + 14, y + 15);
  };
  // Direction boards sit above/beside the real turn, off the two occupied running bands.
  sign(
    x - 8,
    300,
    route === "ward" ? "#829898" : "#acede7",
    !route
      ? "↗ 上层 · 散射补给"
      : route === "ward"
        ? "× 上层 · 已关闭"
        : "✓ 散射已领取",
  );
  sign(
    x - (renderer.width<625 ? 181 : 8),
    467,
    route === "spread" ? "#829898" : "#ffce90",
    !route
      ? "→ 下层 · 一格护盾"
      : route === "spread"
        ? "× 下层 · 已关闭"
        : "✓ 护盾已领取",
  );
  const rail = 320 - cam;
  renderer.rect(rail, 345, 260, 6, "#76d1c8", 2);
  for (let k = 0; k < 4; k++) {
    const a = rail + 18 + k * 63;
    renderer.line(
      [
        [a, 351],
        [a + 13, 351],
      ],
      "#d2f6e8",
      2,
    );
  }
  // Aligned to the physical departure shelf, not an invisible jump assist.
  const lip = 528 - cam;
  renderer.rect(lip, 352, 52, 5, "#b9935a", 1);
  for (let i = 0; i < 4; i++) {
    const a = lip + 6 + i * 11;
    renderer.line(
      [
        [a, 347],
        [a + 4, 343],
        [a + 8, 347],
      ],
      "#ffdf99",
      2,
    );
  }
  const target = 728 - cam;
  renderer.rect(target, 328, 25, 4, "#9ee0d6", 1);
  const step = 220 - cam;
  renderer.line(
    [
      [step + 6, 390],
      [step + 97, 390],
    ],
    "#76d1c8",
    3,
  );
  // Physical light strips at track level and just above the raised shelf.
  for (let k = 0; k < 6; k++) {
    const a = 240 - cam + k * 61;
    renderer.line(
      [
        [a, 447],
        [a + 17, 447],
      ],
      "#e8a45f",
      2,
    );
  }
  p.restore();
}
function drawFreightShieldBay(renderer, cam, world) {
  const x = 1440 - cam,
    ctx = renderer.ctx;
  if (x + 420 < 0 || x > renderer.width + 20) return;
  // Real catwalk leading to an ordinary right-side drop; paint matches actual solid steel.
  renderer.rect(x, 347, 300, 5, "#629d9a", 2);
  for (const xx of [1684, 1696, 1708, 1720]) {
    const q = xx - cam;
    renderer.line(
      [
        [q, 343],
        [q + 6, 347],
        [q + 12, 343],
      ],
      "#bce9d5",
      2,
    );
  }
  const label = (txt, at, y, color) => {
    const q = at - cam;
    renderer.rect(q, y, 116, 23, "#1b343d", 3);
    renderer.rect(q + 3, y + 4, 2, 15, color, 1);
    ctx.save();
    ctx.font = "700 12px system-ui";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText(txt, q + 9, y + 12);
    ctx.restore();
  };
  label("↗ 上层绕后", 1338, 269, "#a9ead7");
  if (liveFreightSupply(world) && firstFreightShield(world))
    label("破首盾 · 开脉冲箱", 1640, 457, "#d9b47c");
  const crate = world.props.some((e) => e.x === 1450 && e.hp > 0);
  const runner = world.enemies.find(
    (e) => e.type === "runner" && e.home === 1270 && !e.dead,
  );
  const shield = firstFreightShield(world),
    p = world.player;
  if (crate || runner)
    label(
      crate ? (runner ? "→ 先清箱与冲兵" : "→ 先清木箱") : "→ 先清冲兵",
      1304,
      457,
      "#ffdb9a",
    );
  else if (
    shield &&
    p.x >= 1474 &&
    p.x <= 1630 &&
    p.grounded &&
    p.y === 454 &&
    !p.roll
  )
    if (p.grenades <= 0) label("无手雷 · 走上层", 1480, 457, "#ffdb9a");
    else if (p.grenadeCooldown <= 0 && p.face === 1)
      label("→ 可沿下路投雷", 1480, 457, "#ffdb9a");
  if (runner?.active && runner.phase === "charge") {
    const q = runner.x - cam,
      heading = runner.chargeFace || runner.face;
    renderer.line(
      [
        [q - heading * 20, 447],
        [q, 442],
        [q - heading * 20, 437],
      ],
      "#ff9f7d",
      2,
    );
  }
  // Ground launch side stays flat. Paint indicates the underside route, not a new collider.
  for (const xx of [1496, 1517, 1538, 1559, 1580, 1601]) {
    const q = xx - cam;
    renderer.line(
      [
        [q, 450],
        [q + 9, 450],
      ],
      "#d6a870",
      2,
    );
  }

  if (shield?.phase === "recover") {
    const q = shield.x - cam;
    renderer.rect(q - 26, 448, 52, 3, "#b8ead5", 1);
    renderer.line(
      [
        [q - 26, 448],
        [q - 21, 444],
      ],
      "#b8ead5",
      2,
    );
    renderer.line(
      [
        [q + 26, 448],
        [q + 21, 444],
      ],
      "#b8ead5",
      2,
    );
  }
}
function bt(n) {
  let e = 0,
    t = [],
    i = [],
    s = [],
    r = [],
    a = [],
    l = (k, E, u = 454, g = "earth") =>
      t.push({ id: ++e, x: k, y: u, w: E, h: 600 - u, material: g }),
    o = (k, E, u, g = "wood", v = {}) =>
      t.push({
        id: ++e,
        x: k,
        y: E,
        w: u,
        h: 16,
        oneWay: !0,
        material: g,
        ...v,
      }),
    h = (k, E = 454, u = "crate", g = null) =>
      s.push({
        id: ++e,
        x: k,
        y: E,
        w: u === "barrel" ? 30 : 48,
        h: u === "barrel" ? 46 : 40,
        hp: u === "barrel" ? 2 : 4,
        type: u,
        reward: g,
        flash: 0,
      }),
    c = (k, E, u = 454, g = {}) =>
      i.push({
        id: ++e,
        type: k,
        x: E,
        y: u,
        px: E,
        py: u,
        home: E,
        vy: 0,
        vx: 0,
        face: -1,
        w: k === "drone" ? 44 : 30,
        h: k === "runner" || k === "drone" ? 30 : k === "turret" ? 40 : 59,
        hp: { grunt: 3, runner: 3, turret: 6, drone: 3, shield: 8 }[k],
        phase: "patrol",
        timer: 0.5 + (e % 4) * 0.2,
        shotTimer: 0,
        shots: 0,
        flash: 0,
        age: 0,
        grounded: !1,
        gait: 0,
        active: !1,
        ...g,
      }),
    f = (k, E, u) =>
      r.push({
        id: ++e,
        type: u,
        x: k,
        y: E,
        px: k,
        py: E,
        vx: 0,
        vy: 0,
        age: 0,
        fixed: !0,
      }),
    m = (k) => a.push({ x: k, y: 454, active: !1 }),
    T = ((n % W.length) + W.length) % W.length;
  if (T >= 3)
    return (
      T === 3
        ? (l(0, 2180, 454, "steel"),
          o(320, 354, 260, "steel"),
          o(728, 330, 342, "steel"),
          c("grunt", 630),
          c("turret", 980, 330),
          h(860, 454, "barrel"),
          f(450, 320, "spread"),
          c("runner", 1270),
          h(1450),
          o(1440, 352, 300, "steel"),
          c("shield", 1790),
          f(1560, 316, "health"),
          l(2340, 1120, 454, "steel"),
          o(2100, 366, 270, "steel"),
          o(2510, 348, 210, "steel"),
          o(2800, 252, 220, "steel"),
          c("drone", 2250, 235),
          c("grunt", 2530),
          c("turret", 2900, 252),
          h(2780, 454, "barrel"),
          f(2890, 218, "pulse"),
          m(2480),
          l(3650, 2010, 454, "steel"),
          o(3370, 372, 350, "steel"),
          o(3940, 352, 240, "steel"),
          o(4420, 316, 310, "steel"),
          c("shield", 4040),
          c("runner", 4240),
          c("drone", 4510, 235),
          c("turret", 4890),
          h(4790, 454, "barrel"),
          f(4560, 282, "health"),
          c("grunt", 5230),
          o(5280, 354, 230, "steel"))
        : T === 4
          ? (l(0, 1040),
            l(1220, 850),
            l(2250, 1080),
            l(3520, 1160),
            l(4860, 800),
            o(1e3, 388, 240, "steel", {
              motion: "x",
              base: 1040,
              range: 70,
              speed: 0.8,
            }),
            o(2030, 378, 260, "steel", {
              motion: "x",
              base: 2070,
              range: 70,
              speed: 0.9,
            }),
            o(3280, 374, 290, "steel", {
              motion: "x",
              base: 3330,
              range: 65,
              speed: 0.7,
            }),
            o(4610, 380, 280, "steel", {
              motion: "x",
              base: 4650,
              range: 65,
              speed: 0.85,
            }),
            o(400, 350, 230, "steel"),
            f(510, 315, "spread"),
            c("grunt", 780),
            o(1400, 350, 240, "steel"),
            c("drone", 1510, 230),
            c("runner", 1750),
            f(1510, 315, "health"),
            m(2380),
            o(2600, 352, 240, "steel"),
            o(2860, 256, 260, "steel"),
            c("shield", 2750),
            c("turret", 3e3, 256),
            f(2980, 222, "pulse"),
            c("drone", 3400, 210),
            c("grunt", 3800),
            o(3900, 352, 350, "steel"),
            f(4050, 318, "health"),
            c("turret", 4350),
            c("shield", 5230),
            o(5150, 350, 300, "steel"))
          : (l(0, 1110, 454, "steel"),
            l(1110, 850, 504, "steel"),
            l(1960, 970, 454, "steel"),
            l(3100, 1e3, 504, "steel"),
            l(4100, 1560, 454, "steel"),
            o(360, 348, 300, "steel"),
            c("grunt", 720),
            f(490, 314, "spread"),
            o(1060, 358, 290, "steel"),
            c("turret", 1420, 504),
            h(1270, 504, "barrel"),
            o(1720, 398, 280, "steel"),
            c("drone", 1790, 250),
            f(1850, 364, "health"),
            m(2210),
            c("shield", 2440),
            o(2340, 350, 300, "steel"),
            f(2480, 316, "pulse"),
            o(2840, 375, 310, "steel"),
            c("runner", 3200, 504),
            o(3350, 398, 260, "steel"),
            o(3630, 296, 260, "steel"),
            c("turret", 3780, 296),
            h(3680, 504, "barrel"),
            o(3900, 398, 260, "steel"),
            c("shield", 4410),
            o(4470, 350, 270, "steel"),
            c("drone", 4670, 236),
            f(4590, 316, "health"),
            c("turret", 5100),
            h(4970, 454, "barrel"),
            o(5300, 352, 250, "steel")),
      T === 3 &&
        t.push({
          id: -301,
          x: 220,
          y: 393,
          w: 105,
          h: 16,
          oneWay: !0,
          material: "steel",
        }),
      l(5660, 1250, 454, "steel"),
      m(5490),
      f(5520, 416, "health"),
      f(5700, 416, "spread"),
      o(5840, 354, 120, "steel"),
      o(6500, 354, 120, "steel"),
      {
        length: 6910,
        terrain: t,
        enemies: i,
        props: s,
        pickups: r,
        beacons: a,
        bossX: 6340,
        arena: 5710,
        exit: 6800,
        nextId: e + 1,
        operation: T,
      }
    );
  l(0, 1320),
    o(340, 354, 220),
    h(435),
    c("grunt", 710),
    o(920, 348, 230),
    h(1060, 454, "barrel"),
    c("grunt", 1200),
    c("runner", 880),
    f(450, 320, "spread"),
    c("turret", 1110, 348),
    l(1500, 1030),
    o(1300, 380, 160),
    o(1630, 350, 300),
    h(1730),
    c("runner", 1880),
    c("grunt", 2010),
    c("grunt", 2160),
    h(2090, 454, "barrel"),
    f(1830, 314, "health"),
    m(2310);
  let I = T;
  return (
    I === 0
      ? (l(2530, 430, 488),
        l(2960, 640),
        o(2500, 352, 230),
        o(2800, 328, 260),
        o(3100, 352, 200),
        c("shield", 2840, 488),
        c("drone", 3060, 225),
        c("runner", 3210),
        h(2750, 488, "barrel"),
        f(2910, 292, "pulse"),
        l(3910, 760),
        o(3580, 384, 150, "steel", {
          motion: "x",
          base: 3680,
          range: 112,
          speed: 0.95,
        }),
        c("turret", 4120),
        c("grunt", 4460),
        o(4220, 348, 250))
      : I === 1
        ? (l(2530, 360, 488),
          l(3150, 420),
          l(3970, 700),
          o(2860, 396, 148, "steel", {
            motion: "y",
            base: 368,
            range: 64,
            speed: 1.1,
          }),
          o(2980, 296, 200, "steel"),
          o(3490, 350, 185, "steel"),
          o(3700, 384, 160, "steel", {
            motion: "x",
            base: 3710,
            range: 110,
            speed: 1,
          }),
          c("drone", 2990, 220),
          c("turret", 3350),
          c("drone", 3790, 230),
          c("shield", 4290),
          f(3080, 265, "pulse"),
          o(4240, 352, 260))
        : (l(2530, 1020),
          l(3740, 930),
          o(2490, 354, 230, "steel"),
          o(2790, 260, 250, "steel"),
          o(3080, 342, 200, "steel"),
          o(3490, 365, 300, "steel"),
          o(3970, 348, 300, "steel"),
          c("turret", 2990, 260),
          c("runner", 2740),
          c("shield", 3290),
          h(3150, 454, "barrel"),
          c("drone", 3790, 216),
          c("grunt", 4140),
          c("turret", 4210, 348),
          f(2930, 224, "pulse")),
    l(4670, 690, 454, "steel"),
    l(5360, 1550, 454, "steel"),
    h(4450, 454, "crate", "health"),
    m(4870),
    o(4740, 354, 230, "steel"),
    c("grunt", 4700),
    c("runner", 5150),
    h(5120, 454, "barrel"),
    c("shield", 5420),
    o(5200, 350, 200, "steel"),
    f(5310, 316, "spread"),
    f(5630, 416, "health"),
    o(5840, 354, 120, "steel"),
    o(6500, 354, 120, "steel"),
    n > 0 &&
      (c(n % 2 ? "drone" : "runner", 1580, n % 2 ? 240 : 454),
      c("grunt", 4510),
      c("drone", 5070, 218)),
    {
      length: 6910,
      terrain: t,
      enemies: i,
      props: s,
      pickups: r,
      beacons: a,
      bossX: 6340,
      arena: 5710,
      exit: 6800,
      nextId: e + 1,
    }
  );
}
var _e = [
    { en: "river", zh: "\u6CB3\u6D41" },
    { en: "green", zh: "\u7EFF\u8272" },
    { en: "light", zh: "\u5149" },
    { en: "brave", zh: "\u52C7\u6562\u7684" },
  ],
  X = class n {
    constructor({
      seed: e = 47,
      stage: t = 0,
      difficulty: i = "normal",
      words: s = _e,
      width: r = 960,
      shortThrow: a = !1,
      specialization: l = "normal",
    } = {}) {
      (this.shortThrow = a === !0),
        (this.seed = e),
        (this.random = ze(e)),
        (this.stage = t),
        (this.difficulty = i),
        (this.viewW = r),
        (this.level = bt(t)),
        (this.time = 0),
        (this.tick = 0),
        (this.status = "playing"),
        (this.enemies = this.level.enemies),
        (this.terrain = this.level.terrain),
        (this.props = this.level.props),
        (this.pickups = this.level.pickups),
        (this.id = this.level.nextId),
        (this.bullets = []),
        (this.particles = []),
        (this.events = []),
        (this.rings = []),
        (this.mortars = []),
        (this.camera = 0),
        (this.prevCamera = 0),
        (this.combo = 0),
        (this.comboTime = 0),
        (this.score = 0),
        (this.kills = 0),
        (this.damageTaken = 0),
        (this.wordList = s.filter((o) => /^[a-z]{3,10}$/i.test(o.en))),
        this.wordList.length || (this.wordList = _e),
        (this.wordCursor = Math.floor(this.random() * this.wordList.length)),
        (this.word = this.nextWord()),
        (this.learned = []),
        (this.maxHp = i === "easy" ? 8 : i === "hard" ? 4 : 6),
        (this.player = {
          x: 110,
          y: 454,
          px: 110,
          py: 454,
          vx: 0,
          vy: 0,
          w: 26,
          h: 60,
          face: 1,
          aim: 0,
          crouch: !1,
          grounded: !0,
          groundId: this.terrain[0].id,
          coyote: 0.09,
          jumpBuffer: 0,
          jumpBufferDrop: !1,
          dropPlatformId: null,
          dropTime: 0,
          fireCooldown: 0,
          recoil: 0,
          hp: this.maxHp,
          invincible: 0,
          roll: 0,
          rollCooldown: 0,
          rollBuffer: 0,
          rollBufferFace: 1,
          grenades: 3,
          grenadeCooldown: 0,
          weapon: "rifle",
          weaponTime: 0,
          gait: 0,
          land: 0,
          safeX: 110,
          safeY: 454,
        }),
        (this.checkpoint = { x: 110, y: 454 }),
        (this.checkpointCount = 0),
        (this.boss = {
          x: this.level.bossX,
          y: 454,
          px: this.level.bossX,
          py: 454,
          w: 182,
          h: 146,
          hp: 96 + Math.min(t, 8) * 6,
          maxHp: 96 + Math.min(t, 8) * 6,
          active: !1,
          phase: "idle",
          timer: 0,
          pattern: 0,
          cannons: [10, 10],
          flash: 0,
          gait: 0,
          exposed: !1,
          windowDamage: 0,
          shotTimer: 0,
          shots: 0,
        }),
        (this.contract = new oe({}, l)),
        (this.previousInput = {});
    }
    nextWord() {
      let e = this.wordList[this.wordCursor++ % this.wordList.length];
      return { en: e.en.toUpperCase(), zh: e.zh, progress: 0 };
    }
    emit(e, t = {}) {
      let i = { type: e, ...t };
      this.events.push(i), this.contract?.observe(this, i);
    }
    particle(e, t, i, s = 7, r = 130, a = "spark") {
      for (let l = 0; l < s && this.particles.length < 160; l++) {
        let o = this.random() * Pe,
          h = r * (0.3 + this.random() * 0.7);
        this.particles.push({
          x: e,
          y: t,
          px: e,
          py: t,
          vx: Math.cos(o) * h,
          vy: Math.sin(o) * h - 20,
          life: 0.2 + this.random() * 0.3,
          max: 0.5,
          color: i,
          size: 1.5 + this.random() * 2.5,
          kind: a,
        });
      }
    }
    ring(e, t, i, s) {
      this.rings.push({
        x: e,
        y: t,
        radius: i,
        color: s,
        life: 0.35,
        max: 0.35,
      });
    }
    solids() {
      return this.terrain.concat(
        this.props
          .filter((e) => e.hp > 0)
          .map((e) => ({
            id: e.id,
            x: e.x - e.w / 2,
            y: e.y - e.h,
            w: e.w,
            h: e.h,
          })),
      );
    }
    supportAt(e, t, i = 8) {
      return this.terrain.find(
        (s) => e > s.x && e < s.x + s.w && s.y >= t - 4 && s.y <= t + i,
      );
    }
    moveActor(e, t, i = null) {
      let s = this.solids(),
        r = e.x,
        a = e.y;
      e.x += e.vx * t;
      let l = O(e);
      for (let h of s)
        h.oneWay ||
          !xe(l, h) ||
          a <= h.y + 1 ||
          (r + e.w / 2 <= h.x + 2
            ? (e.x = h.x - e.w / 2)
            : r - e.w / 2 >= h.x + h.w - 2 && (e.x = h.x + h.w + e.w / 2),
          (e.vx = 0),
          (l = O(e)));
      (e.y += e.vy * t), (e.grounded = !1), (e.groundId = null);
      let o = null;
      for (let h of s)
        e.x + e.w / 2 - 2 <= h.x ||
          e.x - e.w / 2 + 2 >= h.x + h.w ||
          (h.oneWay && h.id === i) ||
          (e.vy >= 0 && a <= h.y + 1.5 && e.y >= h.y && (!o || h.y < o.y)
            ? (o = h)
            : !h.oneWay &&
              e.vy < 0 &&
              a - e.h >= h.y + h.h - 1 &&
              e.y - e.h < h.y + h.h &&
              ((e.y = h.y + h.h + e.h), (e.vy = 0)));
      return (
        o && ((e.y = o.y), (e.vy = 0), (e.grounded = !0), (e.groundId = o.id)),
        o
      );
    }
    step(e = {}, t = V) {
      if (this.status !== "playing") return;
      (this.events.length = 0),
        (this.time += t),
        this.tick++,
        (this.prevCamera = this.camera);
      for (let a of [
        this.player,
        ...this.enemies,
        ...this.bullets,
        ...this.pickups,
        ...this.particles,
        this.boss,
      ])
        (a.px = a.x), (a.py = a.y);
      for (let a of this.terrain)
        if (((a.px = a.x), (a.py = a.y), a.motion)) {
          let l = a.base + Math.sin(this.time * a.speed) * a.range,
            o = l - a[a.motion];
          (a[a.motion] = l),
            this.player.groundId === a.id && (this.player[a.motion] += o);
        }
      this.updatePlayer(e, t);
      noteFreightProgress(this);
      stepFork(this);
      for (let a of this.enemies) this.updateEnemy(a, t);
      this.updateBoss(t), this.updateBullets(t), this.updatePickups(t);
      for (let a of this.props) a.flash = Math.max(0, a.flash - t);
      for (let a of this.particles)
        (a.x += a.vx * t),
          (a.y += a.vy * t),
          (a.vy += (a.kind === "smoke" ? -40 : 400) * t),
          (a.life -= t);
      this.particles = this.particles.filter((a) => a.life > 0);
      for (let a of this.rings) a.life -= t;
      this.rings = this.rings.filter((a) => a.life > 0);
      for (let a of this.mortars)
        (a.time -= t),
          a.time <= 0 &&
            (this.explode(a.x, a.y - 6, 68, "enemy", 1), (a.dead = !0));
      (this.mortars = this.mortars.filter((a) => !a.dead)),
        (this.enemies = this.enemies.filter((a) => !a.dead)),
        (this.props = this.props.filter((a) => a.hp > 0)),
        (this.comboTime -= t),
        this.comboTime <= 0 && (this.combo = 0);
      let i = this.player,
        s = w(
          i.x - this.viewW * 0.36 + w(i.vx * 0.19, -50, 50),
          0,
          this.level.length - this.viewW,
        ),
        r =
          this.boss.active && this.boss.hp > 0
            ? Math.max(
                this.level.arena - 80,
                this.boss.x + this.boss.w / 2 + 48 - this.viewW,
              )
            : 0;
      this.camera += (Math.max(r, s) - this.camera) * (1 - Math.exp(-8 * t));
      for (let a of this.level.beacons)
        !a.active &&
          Math.abs(i.x - a.x) < 50 &&
          i.grounded &&
          ((a.active = !0),
          (this.checkpoint = {
            x: a.x,
            y: a.y,
            word: { ...this.word },
            wordCursor: this.wordCursor,
          }),
          this.checkpointCount++,
          (i.hp = Math.min(this.maxHp, i.hp + 2)),
          (i.grenades = Math.max(i.grenades, 2)),
          this.emit("checkpoint"),
          this.ring(a.x, a.y - 35, 70, "#83e7bc"));
      i.x > this.level.exit &&
        this.boss.hp <= 0 &&
        ((this.status = "won"), this.emit("win")),
        (this.previousInput = { ...e });
    }
    updatePlayer(e, t) {
      let i = this.player,
        s = w(e.x || 0, -1, 1),
        r = w(e.y || 0, -1, 1),
        a = e.jumpPressed || (e.jump && !this.previousInput.jump),
        l = e.rollPressed || (e.roll && !this.previousInput.roll);
      if (((i.rollBuffer = l ? 0.12 : Math.max(0, i.rollBuffer - t)), l)) {
        let u = Number.isFinite(e.rollAxisPressed) ? e.rollAxisPressed : s;
        i.rollBufferFace = Math.abs(u) > 0.15 ? Math.sign(u) : i.face;
      }
      (i.invincible = Math.max(0, i.invincible - t)),
        (i.fireCooldown -= t),
        (i.grenadeCooldown -= t),
        (i.rollCooldown -= t),
        (i.roll = Math.max(0, i.roll - t)),
        (i.recoil = ge(i.recoil, 0, t * 20)),
        (i.land = ge(i.land, 0, t * 7)),
        (i.weaponTime -= t),
        i.weaponTime <= 0 && (i.weapon = "rifle"),
        (i.dropTime = Math.max(0, i.dropTime - t)),
        i.dropTime === 0 && (i.dropPlatformId = null),
        (i.jumpBuffer = a ? 0.13 : Math.max(0, i.jumpBuffer - t)),
        a && (i.jumpBufferDrop = r > 0.5 || !!e.dropPressed),
        i.jumpBuffer <= 0 && (i.jumpBufferDrop = !1);
      let o = this.terrain.find((u) => u.id === i.groundId),
        h =
          i.jumpBuffer > 0 &&
          i.jumpBufferDrop &&
          i.grounded &&
          o?.oneWay &&
          i.roll <= 0;
      h &&
        ((i.dropPlatformId = o.id),
        (i.dropTime = 0.25),
        (i.grounded = !1),
        (i.groundId = null),
        (i.coyote = 0),
        (i.vy = Math.max(i.vy, 120)),
        this.emit("drop")),
        h && ((i.jumpBuffer = 0), (i.jumpBufferDrop = !1)),
        (i.coyote = i.grounded ? 0.095 : Math.max(0, i.coyote - t));
      let c = { x: i.x - i.w / 2, y: i.y - 60, w: i.w, h: 60 },
        f = i.h < 60 && this.solids().some((u) => !u.oneWay && xe(c, u));
      (i.crouch = (i.grounded && r > 0.5) || i.roll > 0 || f),
        (i.h = i.crouch ? 32 : 60),
        i.rollBuffer > 0 &&
          i.grounded &&
          i.rollCooldown <= 0 &&
          ((i.rollBuffer = 0),
          (i.face = i.rollBufferFace),
          (i.roll = 0.3),
          (i.rollCooldown = 0.85),
          (i.crouch = !0),
          (i.h = 32),
          this.emit("roll")),
        Math.abs(s) > 0.15 && i.roll <= 0 && (i.face = s < 0 ? -1 : 1);
      let m = i.roll > 0 ? i.face * 480 : s * (i.crouch ? 98 : 292),
        T =
          Math.sign(m) !== Math.sign(i.vx) && Math.abs(i.vx) > 5
            ? 6600
            : s
              ? 4200
              : 5200;
      (i.vx = ge(i.vx, m, T * t)),
        i.jumpBuffer > 0 &&
          i.coyote > 0 &&
          i.roll <= 0 &&
          ((i.vy = -685),
          (i.jumpBuffer = 0),
          (i.jumpBufferDrop = !1),
          (i.coyote = 0),
          (i.grounded = !1),
          this.emit("jump"),
          this.particle(i.x, i.y - 2, "#d6dac1", 5, 65, "dust")),
        !e.jump && i.vy < -260 && (i.vy = ge(i.vy, -260, 4e3 * t)),
        (i.vy = Math.min(880, i.vy + 1900 * t));
      let I = i.vy,
        k = i.grounded;
      if (
        (this.moveActor(i, t, i.dropPlatformId),
        i.grounded &&
          !k &&
          I > 160 &&
          ((i.gait = 0),
          (i.land = w(I / 900, 0.2, 0.8)),
          this.emit("land"),
          this.particle(i.x, i.y - 1, "#c5ccb5", 5, 65, "dust")),
        i.grounded)
      ) {
        i.gait += ((Math.abs(i.vx) * t) / 76) * Pe;
        let u = this.terrain.find((g) => g.id === i.groundId);
        u &&
          !u.motion &&
          i.x > u.x + 30 &&
          i.x < u.x + u.w - 30 &&
          ((i.safeX = i.x), (i.safeY = i.y));
      }
      let E = Math.max(
        this.level.arena - 45,
        this.boss.x + this.boss.w / 2 + 72 - this.viewW,
      );
      if (
        ((i.x = w(
          i.x,
          this.boss.active && this.boss.hp > 0 ? E : 16,
          this.level.length - 30,
        )),
        i.y > 640 &&
          (this.hurtPlayer(1, 0, "fall"),
          this.status === "playing" &&
            ((i.x = i.safeX),
            (i.y = i.safeY),
            (i.px = i.x),
            (i.py = i.y),
            (i.vx = i.vy = 0),
            (i.invincible = 1.7),
            (this.camera = this.prevCamera =
              w(i.x - this.viewW * 0.36, 0, this.level.length - this.viewW)),
            this.emit("rescue"))),
        Number.isFinite(
          e.aim ??
            (e.cannonFocus ? currentFreightFocus(this, i, true, false) : null),
        ))
      )
        (i.aim = e.aim ?? currentFreightFocus(this, i, true, false)),
          i.roll <= 0 &&
            Math.abs(Math.cos(i.aim)) > 0.15 &&
            (i.face = Math.cos(i.aim) < 0 ? -1 : 1);
      else {
        let u = r < -0.4 ? -1 : r > 0.5 && !i.grounded ? 1 : 0;
        i.aim = u
          ? Math.atan2(u, Math.abs(s) > 0.15 ? i.face : 0)
          : i.face < 0
            ? Math.PI
            : 0;
      }
      if (
        (e.fire && i.fireCooldown <= 0 && i.roll <= 0 && this.firePlayer(),
        (e.grenadePressed || (e.grenade && !this.previousInput.grenade)) &&
          i.grenades > 0 &&
          i.grenadeCooldown <= 0)
      ) {
        let u =
            typeof e.grenadeDownPressed == "boolean"
              ? e.grenadeDownPressed
              : r > 0.5,
          g = this.shortThrow && u && i.grounded && i.roll <= 0;
        i.grenades--, (i.grenadeCooldown = 0.45);
        let v = le(i);
        this.bullets.push({
          id: this.id++,
          owner: "player",
          kind: "grenade",
          x: v.x,
          y: v.y,
          px: v.x,
          py: v.y,
          vx: i.face * (g ? 180 : 420) + i.vx * 0.3,
          vy: g ? -150 : -390,
          life: 0.95,
          damage: 8,
          radius: 6,
        }),
          this.emit("throw");
        this.grenadeReceipt = {
          kind: g ? "short" : "long",
          until: this.time + 1.25,
        };
      } else if (
        e.grenadePressed ||
        (e.grenade && !this.previousInput.grenade)
      ) {
        this.grenadeReceipt = {
          kind: i.grenades <= 0 ? "empty" : "cooldown",
          until: this.time + 1.25,
        };
      }
    }
    firePlayer() {
      let e = this.player,
        t = le(e),
        i = e.weapon === "spread" ? [-0.16, 0, 0.16] : [0];
      (e.fireCooldown =
        e.weapon === "pulse" ? 0.09 : e.weapon === "spread" ? 0.17 : 0.135),
        (e.recoil = 1);
      for (let s of i) {
        let r = e.aim + s;
        this.bullets.push({
          id: this.id++,
          owner: "player",
          kind: e.weapon,
          freightPulse: e.weapon === "pulse" && e.freightPulse === true,
          freightArmToken: freightArmToken(this),
          x: t.mx,
          y: t.my,
          px: t.mx,
          py: t.my,
          vx: Math.cos(r) * 1040,
          vy: Math.sin(r) * 1040,
          life: 1.15,
          damage: e.weapon === "pulse" ? 1.3 : 1,
          radius: e.weapon === "pulse" ? 4 : 2.5,
        });
      }
      this.emit("shot", { weapon: e.weapon, x: e.x });
    }
    shootEnemy(e, t, i = 265, s = "enemy") {
      let r = e.x + Math.cos(t) * 24,
        a = e.y - (e.type === "turret" ? 25 : e.type === "drone" ? 12 : 42);
      this.bullets.push({
        id: this.id++,
        owner: "enemy",
        kind: s,
        x: r,
        y: a,
        px: r,
        py: a,
        vx: Math.cos(t) * i,
        vy: Math.sin(t) * i,
        life: 4,
        radius: s === "wave" ? 10 : 5,
        damage: 1,
      }),
        (e.recoil = 0.1),
        this.emit("enemyShot", { x: r });
    }
    updateEnemy(e, t) {
      if (e.dead) return;
      if (!e.active)
        if (e.x < this.camera + this.viewW + 90)
          (e.active = !0), (e.timer = 0.6);
        else return;
      if (e.x < this.camera - 360) {
        e.dead = !0;
        return;
      }
      let i = this.player,
        s = Math.abs(i.x - e.x);
      if (
        ((e.age += t),
        (e.timer -= t),
        (e.shotTimer -= t),
        (e.flash = Math.max(0, e.flash - t)),
        (e.recoil = Math.max(0, (e.recoil || 0) - t)),
        (e.type !== "shield" ||
          (e.phase !== "telegraph" && e.phase !== "burst")) &&
          (e.face = i.x < e.x ? -1 : 1),
        e.type === "drone")
      )
        (e.vx = w(i.x + e.face * -190 - e.x, -75, 75)),
          (e.x += e.vx * t),
          (e.y += e.py === void 0 ? 0 : Math.sin(e.age * 2.3) * 21 * t),
          e.timer <= 0 &&
            s < 640 &&
            ((e.phase = "telegraph"),
            (e.timer = 0.6),
            (e.aim = Math.atan2(i.y - 32 - (e.y - 12), i.x - e.x))),
          e.phase === "telegraph" &&
            e.timer < 0.08 &&
            (this.shootEnemy(e, e.aim, 220),
            (e.phase = "patrol"),
            (e.timer = 1.8));
      else if (e.type === "runner")
        e.phase === "patrol" && s < 470 && e.timer <= 0
          ? ((e.phase = "telegraph"), (e.timer = 0.45), (e.chargeFace = e.face))
          : e.phase === "telegraph" && e.timer <= 0
            ? ((e.phase = "charge"), (e.timer = 1.05))
            : e.phase === "charge" &&
                (e.timer <= 0 ||
                  !this.supportAt(e.x + e.chargeFace * 28, e.y, 30))
              ? ((e.phase = "recover"), (e.timer = 0.8))
              : e.phase === "recover" && e.timer <= 0 && (e.phase = "patrol"),
          (e.vx =
            e.phase === "charge"
              ? e.chargeFace * (255 + Math.min(this.stage, 5) * 12)
              : 0);
      else if (e.phase === "patrol") {
        let r = this.supportAt(e.x + e.face * 28, e.y, 24);
        (e.vx =
          s > (e.type === "shield" ? 130 : 300) &&
          s < 650 &&
          r &&
          e.type !== "turret"
            ? e.face * (e.type === "shield" ? 40 : 55)
            : 0),
          s < 680 &&
            e.timer <= 0 &&
            ((e.phase = "telegraph"),
            (e.timer = e.type === "turret" ? 0.7 : 0.42),
            (e.vx = 0),
            (e.aim =
              e.type === "turret"
                ? Math.atan2(i.y - 32 - (e.y - 25), i.x - e.x)
                : e.face < 0
                  ? Math.PI
                  : 0));
      } else
        e.phase === "telegraph" && e.timer <= 0
          ? ((e.phase = "burst"),
            (e.shots = e.type === "turret" ? 2 : e.type === "shield" ? 1 : 3),
            (e.shotTimer = 0))
          : e.phase === "burst" && e.shotTimer <= 0
            ? (this.shootEnemy(
                e,
                e.aim,
                this.difficulty === "easy"
                  ? 210
                  : this.difficulty === "hard"
                    ? 310
                    : 265,
              ),
              e.shots--,
              (e.shotTimer = 0.19),
              e.shots <= 0 &&
                ((e.phase = "recover"),
                (e.timer = e.type === "turret" ? 1.65 : 1.3)))
            : e.phase === "recover" &&
              e.timer <= 0 &&
              ((e.phase = "patrol"), (e.timer = 0.4));
      if (
        (e.type !== "drone" &&
          ((e.vy = Math.min(850, e.vy + 1900 * t)),
          this.moveActor(e, t),
          (e.gait += (Math.abs(e.x - e.px) / 76) * Pe)),
        e.y > 650)
      ) {
        e.dead = !0;
        return;
      }
      xe(O(i), O(e)) &&
        (i.vy > 160 && i.py < e.y - e.h + 18 && e.type !== "turret"
          ? (this.hitEnemy(e, 3, 0, !0),
            (i.vy = -415),
            (i.grounded = !1),
            this.emit(
              "stomp",
              this.contract.specialization === "stomp" ? { enemyId: e.id } : {},
            ))
          : this.hurtPlayer(1, Math.sign(i.x - e.x)));
    }
    updateBoss(e) {
      let t = this.boss,
        i = this.player;
      if (!(t.hp <= 0)) {
        if (!t.active)
          if (
            i.x > this.level.arena &&
            t.x + t.w / 2 < this.camera + this.viewW - 32
          )
            (t.active = !0),
              (t.phase = "arrival"),
              (t.timer = 1.6),
              this.emit("boss");
          else return;
        if (
          ((t.timer -= e),
          (t.shotTimer -= e),
          (t.flash = Math.max(0, t.flash - e)),
          (t.exposed = t.phase === "recover"),
          ["arrival", "recover", "sealed"].includes(t.phase) && t.timer <= 0)
        ) {
          t.pattern++;
          let s =
            t.hp < t.maxHp * 0.45
              ? ["mortar", "stomp", "fan", "stomp"]
              : ["fan", "stomp", "mortar"];
          (t.attack = s[(t.pattern - 1) % s.length]),
            (t.phase = "telegraph"),
            (t.timer = t.attack === "stomp" ? 0.95 : 0.85),
            t.attack === "mortar" && (t.target = i.x),
            this.emit("warning");
        } else if (t.phase === "telegraph" && t.timer <= 0) {
          if (
            ((t.phase = "attack"),
            (t.timer = t.attack === "fan" ? 1.1 : 0.8),
            (t.shots = 0),
            (t.shotTimer = 0),
            t.attack === "stomp")
          ) {
            for (let s of [-1, 1])
              this.bullets.push({
                id: this.id++,
                owner: "enemy",
                kind: "wave",
                x: t.x + s * 86,
                y: t.y - 10,
                px: t.x,
                py: t.y - 10,
                vx: s * 300,
                vy: 0,
                life: 3,
                radius: 10,
                damage: 1,
              });
            this.particle(t.x, t.y, "#efbe78", 16, 180, "dust"),
              this.emit("slam");
          } else if (t.attack === "mortar")
            for (let s of [-110, 0, 110])
              this.mortars.push({
                x: w(t.target + s, this.level.arena, this.level.length - 40),
                y: 454,
                time: 1.2 + Math.abs(s) * 0.0015,
                max: 1.4,
              });
        } else if (t.phase === "attack") {
          if (t.attack === "fan" && t.shotTimer <= 0 && t.shots < 3) {
            let s = t.cannons
              .map((r, a) => (r > 0 ? a : -1))
              .filter((r) => r >= 0);
            for (let r of s.length || this.stage === 0 ? s : [0])
              for (let a = -1; a <= 1; a++) {
                let l = Math.PI + a * 0.19 - t.shots * 0.04,
                  o = t.x - 72 + r * 55,
                  h = t.y - 80 - r * 24;
                this.bullets.push({
                  id: this.id++,
                  owner: "enemy",
                  kind: "enemy",
                  x: o,
                  y: h,
                  px: o,
                  py: h,
                  vx: Math.cos(l) * 240,
                  vy: Math.sin(l) * 240,
                  life: 3,
                  radius: 5,
                  damage: 1,
                });
              }
            t.shots++,
              (t.shotTimer = 0.34),
              (s.length || this.stage !== 0) &&
                this.emit("enemyShot", { x: t.x });
          }
          t.timer <= 0 &&
            ((t.phase = "recover"),
            (t.timer = 2.4),
            (t.exposed = !0),
            (t.windowDamage = 0),
            this.emit("weakpoint"));
        }
        xe(O(i), { x: t.x - 82, y: t.y - 108, w: 164, h: 108 }) &&
          this.hurtPlayer(1, Math.sign(i.x - t.x));
      }
    }
    updateBullets(e) {
      for (let t of this.bullets) {
        if (t.dead) continue;
        if (((t.life -= e), t.kind === "grenade")) {
          (t.vy += 1200 * e), (t.x += t.vx * e), (t.y += t.vy * e);
          for (let h of this.terrain)
            t.x > h.x &&
              t.x < h.x + h.w &&
              t.py <= h.y &&
              t.y >= h.y &&
              ((t.y = h.y - 4),
              (t.vy = -Math.abs(t.vy) * 0.48),
              (t.vx *= 0.66));
          t.life <= 0 &&
            (this.explode(t.x, t.y, 122, "player", 8), (t.dead = !0));
          continue;
        }
        let i = t.vx * e,
          s = t.vy * e,
          r = 1.01,
          a = null,
          l = "",
          o = (h, c, f) => {
            let m = Ze(t.x, t.y, i, s, h, t.radius);
            m !== null && m < r && ((r = m), (a = c), (l = f));
          };
        if (t.kind !== "wave") {
          for (let h of this.terrain)
            h.x < t.x + Math.abs(i) + 5 &&
              h.x + h.w > t.x - Math.abs(i) - 5 &&
              o(h, h, "terrain");
          for (let h of this.props)
            h.hp > 0 &&
              o({ x: h.x - h.w / 2, y: h.y - h.h, w: h.w, h: h.h }, h, "prop");
        }
        if (t.owner === "player") {
          for (let h of this.enemies)
            !h.dead && h.active && o(O(h), h, "enemy");
          this.boss.active &&
            this.boss.hp > 0 &&
            o(
              { x: this.boss.x - 86, y: this.boss.y - 142, w: 172, h: 142 },
              this.boss,
              "boss",
            );
        } else if (this.player.invincible <= 0 && this.player.roll <= 0.13)
          o(O(this.player), this.player, "player");
        else if (
          t.owner !== "player" &&
          this.player.invincible <= 0 &&
          this.player.roll > 0.13 &&
          !t.evaded
        ) {
          let h = Ze(t.x, t.y, i, s, O(this.player), t.radius || 0);
          h !== null && h < r && ((t.evaded = !0), this.emit("evade"));
        }
        (t.x += i * Math.min(r, 1)),
          (t.y += s * Math.min(r, 1)),
          a &&
            (l === "enemy"
              ? this.hitEnemy(a, t.damage, t.vx, t.kind === "pulse", t.y)
              : l === "player"
                ? this.hurtPlayer(t.damage, Math.sign(t.vx))
                : l === "boss"
                  ? this.hitBoss(t.damage, t.x, t.y, false, t)
                  : l === "prop"
                    ? t.owner === "player" || a.type === "barrel"
                      ? this.hitProp(a, t.damage)
                      : this.particle(t.x, t.y, "#f3d399", 3, 80)
                    : this.particle(t.x, t.y, "#e6c797", 3, 60),
            (t.dead = !0)),
          (t.life <= 0 ||
            t.x < this.camera - 150 ||
            t.x > this.camera + this.viewW + 350 ||
            t.y < -100 ||
            t.y > 620) &&
            (t.dead = !0);
      }
      this.bullets = this.bullets.filter((t) => !t.dead);
    }
    hitEnemy(e, t, i, s = !1, r = e.y - 30) {
      if (!e.dead) {
        if (
          e.type === "shield" &&
          !s &&
          Math.sign(i) !== e.face &&
          r > e.y - 43 &&
          e.phase !== "recover"
        ) {
          this.particle(e.x + e.face * 17, r, "#bddbdc", 4, 120),
            this.emit("block");
          return;
        }
        (e.hp -= t),
          (e.flash = 0.12),
          this.particle(e.x, r, "#ffe1a0", 5, 110),
          this.emit("hit"),
          e.hp <= 0 &&
            ((e.dead = !0),
            this.kills++,
            this.combo++,
            (this.comboTime = 3.5),
            (this.score += 100 * Math.min(5, 1 + Math.floor(this.combo / 4))),
            this.particle(e.x, e.y - e.h / 2, "#edb774", 15, 180),
            this.ring(e.x, e.y - e.h / 2, 35, "#f6d6a2"),
            this.emit("kill", { combo: this.combo, x: e.x }),
            this.pickups.some((a) => a.type === "intel")
              ? this.kills % 5 === 0
                ? this.drop("health", e.x, e.y - 25)
                : this.drop("energy", e.x, e.y - 25)
              : this.drop("intel", e.x, e.y - e.h / 2),
            openFreightSupply(this, e));
      }
    }
    hitBoss(e, t, i, s = !1, shot = null) {
      let r = this.boss;
      if (r.hp <= 0) return;
      if (!s && i < r.y - 66) {
        let l = i < r.y - 103 ? 1 : 0;
        if (r.cannons[l] > 0) {
          spendFreightUnload(this, shot);
          (r.cannons[l] -= e),
            this.particle(t, i, "#ffc27c", 4, 100),
            this.emit("hit"),
            (r.flash = 0.1),
            r.cannons[l] <= 0 &&
              (this.ring(t, i, 70, "#f8ba69"),
              this.particle(t, i, "#f3b375", 20, 210),
              this.drop("health", t - 60, i),
              this.emit("explode"));
          return;
        }
      }
      let a = r.exposed ? Math.min(e, r.maxHp / 3 - r.windowDamage) : 0;
      (r.hp -= a),
        (r.windowDamage += a),
        (r.flash = r.exposed ? 0.07 : 0),
        this.particle(
          t,
          i,
          r.exposed ? "#b8fff0" : "#c5b89c",
          r.exposed ? 5 : 2,
          110,
        ),
        this.emit(r.exposed ? "hit" : "block"),
        a > 0 &&
          r.windowDamage >= r.maxHp / 3 - 0.001 &&
          r.hp > 0.01 &&
          ((r.phase = "sealed"),
          (r.timer = 0.45),
          (r.exposed = !1),
          this.emit("coreBreak")),
        r.hp <= 0 &&
          ((r.hp = 0),
          (r.phase = "dead"),
          (this.score += 3e3),
          (this.bullets = this.bullets.filter((l) => l.owner !== "enemy")),
          (this.mortars.length = 0),
          this.ring(r.x, r.y - 75, 185, "#fddfa2"),
          this.particle(r.x, r.y - 65, "#f7c174", 65, 280),
          this.emit("bossDown"));
    }
    hitProp(e, t) {
      e.hp <= 0 ||
        ((e.hp -= t),
        (e.flash = 0.12),
        this.particle(e.x, e.y - 22, "#c6b898", 4, 90, "dust"),
        e.hp <= 0 &&
          (e.type === "barrel"
            ? this.explode(e.x, e.y - 24, 120, "both", 8)
            : (this.particle(e.x, e.y - 20, "#c9b494", 14, 160, "debris"),
              e.reward && this.drop(e.reward, e.x, e.y - 55))));
    }
    explode(e, t, i, s, r) {
      if (
        (this.ring(e, t, i, "#ffd593"),
        this.particle(e, t, "#f9b775", 26, 230),
        this.emit("explode"),
        s === "player" || s === "both")
      ) {
        for (let a of this.enemies)
          !a.dead &&
            Math.hypot(a.x - e, a.y - a.h / 2 - t) < i &&
            this.hitEnemy(a, r, 0, !0);
        for (let a of this.props)
          a.hp > 0 &&
            Math.hypot(a.x - e, a.y - 20 - t) < i &&
            this.hitProp(a, r);
        this.boss.active &&
          Math.hypot(this.boss.x - e, this.boss.y - 60 - t) < i + 75 &&
          this.hitBoss(r, e, t, !0);
      }
      s !== "player" &&
        Math.hypot(this.player.x - e, this.player.y - 25 - t) <
          (s === "both" ? i * 0.7 : i) &&
        this.hurtPlayer(s === "both" ? 1 : r, Math.sign(this.player.x - e));
    }
    hurtPlayer(e, t = 0, i = "hit") {
      let s = this.player;
      return this.status !== "playing" ||
        (i !== "fall" && (s.invincible > 0 || s.roll > 0.13))
        ? !1
        : ((e = defend(this, e, i)),
          e === 0
            ? ((s.invincible = 1.25), !0)
            : ((s.hp -= e),
              (this.damageTaken += e),
              (s.invincible = 1.25),
              (this.combo = 0),
              (s.vx += t * 60),
              this.emit("hurt"),
              this.particle(s.x, s.y - 30, "#ffc4a1", 10, 120),
              s.hp <= 0 &&
                ((s.hp = 0), (this.status = "dead"), this.emit("dead")),
              !0));
    }
    drop(e, t, i) {
      this.pickups.push({
        id: this.id++,
        type: e,
        x: t,
        y: i,
        px: t,
        py: i,
        vx: (this.random() - 0.5) * 90,
        vy: -160,
        age: 0,
      });
    }
    updatePickups(e) {
      let t = this.player;
      for (let i of this.pickups) {
        i.age += e;
        let s = t.x - i.x,
          r = t.y - 31 - i.y,
          a = Math.hypot(s, r),
          l = i.type === "intel" ? 165 : i.type === "energy" ? 110 : 52;
        if (
          i.attracted ||
          a < l ||
          (i.type === "intel" && (i.x < this.camera + 16 || i.y > 530))
        ) {
          i.attracted = !0;
          let o = Math.min(a, 780 * e) / Math.max(1, a);
          (i.x += s * o), (i.y += r * o), (i.fixed = !0);
        } else if (!i.fixed) {
          (i.vy += 700 * e), (i.x += i.vx * e), (i.y += i.vy * e);
          for (let o of this.terrain)
            i.x > o.x &&
              i.x < o.x + o.w &&
              i.py <= o.y - 12 &&
              i.y >= o.y - 12 &&
              ((i.y = o.y - 12), (i.vy = 0), (i.vx = 0), (i.fixed = !0));
        }
        if (a < 23)
          if (((i.dead = !0), i.type === "intel")) {
            let o = this.word.en[this.word.progress++];
            this.emit("letter", { letter: o }),
              (this.score += 50),
              this.word.progress === this.word.en.length &&
                (this.learned.push({ en: this.word.en, zh: this.word.zh }),
                (() => {
                  const at = this.events.length;
                  this.emit("word", { en: this.word.en, zh: this.word.zh });
                  this.score += 500;
                  const hpBefore = t.hp,
                    grenadesBefore = t.grenades;
                  t.hp = Math.min(this.maxHp, t.hp + 1);
                  t.grenades = Math.min(5, t.grenades + 1);
                  this.events[at].hpGain = t.hp - hpBefore;
                  this.events[at].grenadeGain = t.grenades - grenadesBefore;
                })(),
                this.ring(t.x, t.y - 28, 75, "#97ebcf"),
                (this.word = this.nextWord()));
          } else
            i.type === "health"
              ? ((t.hp = Math.min(this.maxHp, t.hp + 2)), this.emit("health"))
              : i.type === "spread" || i.type === "pulse"
                ? ((t.weapon = i.type),
                  (t.weaponTime = 35),
                  this.emit("weapon", { weapon: i.type }),
                  claimFreightSupply(this, i),
                  noteTop(this, i))
                : ((this.score += 25),
                  this.kills % 4 === 0 &&
                    (t.grenades = Math.min(5, t.grenades + 1)),
                  this.emit("energy"));
        i.type !== "intel" &&
          (i.y > 650 || (!i.freightSupply && i.x < this.camera - 250)) &&
          (i.dead = !0);
      }
      this.pickups = this.pickups.filter((i) => !i.dead);
    }
    retryCheckpoint() {
      let e = new n({
        seed: this.seed,
        stage: this.stage,
        difficulty: this.difficulty,
        words: this.wordList,
        width: this.viewW,
        shortThrow: this.shortThrow,
        specialization: this.contract.specialization,
      });
      (e.contract = new oe(this.contract.snapshot())), e.contract.retries++;
      let t = {
        ...this.checkpoint,
        ...(this.checkpoint.word ? { word: { ...this.checkpoint.word } } : {}),
      };
      return (
        t.x > 200 &&
          ((e.player.x = e.player.px = e.player.safeX = t.x),
          (e.player.y = e.player.py = e.player.safeY = t.y),
          (e.player.invincible = 2),
          (e.enemies = e.enemies.filter((i) => i.x > t.x + 100)),
          (e.pickups = e.pickups.filter((i) => i.x > t.x)),
          (e.checkpoint = t),
          t.word && ((e.word = { ...t.word }), (e.wordCursor = t.wordCursor)),
          e.level.beacons.forEach((i) => {
            i.active = i.x <= t.x;
          }),
          (e.camera = e.prevCamera =
            w(t.x - this.viewW * 0.36, 0, this.level.length - this.viewW))),
        e
      );
    }
  };
var x = Object.freeze({
  callerX: 700,
  callerY: 330,
  callSeconds: 2.8,
  gateX: 1120,
  gateWarning: 1.8,
  arrivalSeconds: 0.9,
  exitX: 1440,
  length: 1530,
  suppressionPerHit: 0.35,
  suppressionLimit: 1.4,
});
function be(n, e, t, i = 454, s = {}) {
  return {
    id: n,
    type: e,
    x: t,
    y: i,
    px: t,
    py: i,
    home: t,
    vy: 0,
    vx: 0,
    face: -1,
    w: 30,
    h: e === "runner" ? 30 : e === "turret" ? 40 : 59,
    hp: e === "turret" ? 6 : 3,
    phase: "patrol",
    timer: 0.6,
    shotTimer: 0,
    shots: 0,
    flash: 0,
    age: 0,
    grounded: !1,
    gait: 0,
    active: !1,
    ...s,
  };
}
var ve = class n extends X {
  constructor({
    difficulty: e = "normal",
    width: t = 960,
    radioEnabled: i = !0,
  } = {}) {
    super({
      seed: 47,
      stage: 0,
      difficulty: e,
      width: t,
      shortThrow: !1,
      specialization: "normal",
    }),
      (this.encounter = "radio"),
      (this.radioEnabled = i);
    let s = [
      { id: 1, x: 0, y: 454, w: x.length, h: 146, material: "earth" },
      { id: 2, x: 320, y: 354, w: 220, h: 16, oneWay: !0, material: "wood" },
      { id: 3, x: 620, y: 330, w: 230, h: 16, oneWay: !0, material: "steel" },
    ];
    (this.enemies = [
      be(10, "grunt", 550),
      be(11, "runner", 850),
      be(12, "turret", x.callerX, x.callerY, { radioCaller: !0 }),
    ]),
      (this.terrain = s),
      (this.props = []),
      (this.pickups = []),
      (this.level = {
        length: x.length,
        terrain: s,
        enemies: this.enemies,
        props: this.props,
        pickups: this.pickups,
        beacons: [],
        bossX: 1e5,
        arena: 1e5,
        exit: 1e5,
        nextId: 100,
      }),
      (this.id = 100),
      (this.boss.x = this.boss.px = 1e5),
      (this.boss.hp = 0),
      (this.radio = {
        phase: i ? "waiting" : "control",
        remaining: x.callSeconds,
        callerId: 12,
        callerDown: !1,
        waveCount: 0,
        gateSeen: 0,
        gateBlocked: !1,
        groundSupplyReady: !1,
        groundSupply: null,
        clear: !1,
        suppressionUsed: 0,
        suppressionHits: 0,
        log: [],
      });
  }
  hitEnemy(e, t, i, s = !1, r = e.y - 30) {
    let a = e.hp;
    super.hitEnemy(e, t, i, s, r);
    let l = this.radio;
    if (
      !l ||
      this.status !== "playing" ||
      l.phase !== "calling" ||
      e.id !== l.callerId ||
      e.dead ||
      !(e.hp < a) ||
      e.hp <= 0
    )
      return;
    let o = Math.min(
      x.suppressionPerHit,
      x.suppressionLimit - l.suppressionUsed,
    );
    o <= 1e-9 ||
      ((l.suppressionUsed += o),
      l.suppressionHits++,
      (l.remaining += o),
      this.ring(e.x, e.y - e.h / 2, 25, "#9df1cd"),
      this.radioEvent("radioSuppressed"));
  }
  radioEvent(e) {
    this.radio.log.push({ type: e, tick: this.tick, time: this.time }),
      this.emit(e);
  }
  fullyVisible(e, t, i = 28) {
    return e >= this.camera + i && t <= this.camera + this.viewW - i;
  }
  updateEnemy(e, t) {
    if (!(e.x < this.camera - 360)) {
      if (e.arrival > 0) {
        (e.arrival = Math.max(0, e.arrival - t)),
          (e.flash = Math.max(0, e.flash - t));
        return;
      }
      super.updateEnemy(e, t);
    }
  }
  step(e = {}, t = V) {
    if (
      this.status !== "playing" ||
      (super.step(e, t), this.status !== "playing")
    )
      return;
    let i = this.radio,
      s = this.enemies.find((a) => a.id === i.callerId && !a.dead);
    if (
      this.radioEnabled &&
      !i.groundSupply &&
      s &&
      s.hp > 0 &&
      [10, 11].every(
        (a) => !this.enemies.some((l) => l.id === a && !l.dead && l.hp > 0),
      )
    )
      i.groundSupplyReady = !0;
    if (
      (!s &&
        !i.callerDown &&
        ((i.callerDown = !0),
        (i.phase === "waiting" || i.phase === "calling") &&
          ((i.phase = "interrupted"), this.radioEvent("radioInterrupted"))),
      i.phase === "waiting" &&
      s &&
      this.player.x >= 300 &&
      this.fullyVisible(s.x - 65, s.x + 65)
        ? ((i.phase = "calling"), this.radioEvent("radioCalling"))
        : i.phase === "calling" &&
          ((i.remaining = Math.max(0, i.remaining - t)),
          i.remaining <= 1e-9 &&
            ((i.phase = "sent"),
            (i.gateSeen = 0),
            this.radioEvent("radioSent"))),
      i.phase === "sent")
    ) {
      let a = this.fullyVisible(x.gateX - 48, x.gateX + 100);
      i.gateSeen = a ? i.gateSeen + t : 0;
      let l = [x.gateX, x.gateX + 60];
      (i.gateBlocked = l.some(
        (o) =>
          Math.abs(this.player.x - o) < 150 ||
          Math.abs(this.player.safeX - o) < 70,
      )),
        i.gateSeen >= x.gateWarning &&
          !i.gateBlocked &&
          i.waveCount === 0 &&
          ((i.waveCount = 1),
          (i.phase = "arrived"),
          this.enemies.push(
            ...l.map((o, h) =>
              be(this.id++, h ? "runner" : "grunt", o, 454, {
                active: !0,
                arrival: x.arrivalSeconds,
                reinforcement: !0,
              }),
            ),
          ),
          this.radioEvent("radioArrived"));
    }
    let r = ["interrupted", "arrived", "control"].includes(i.phase);
    !i.clear &&
      r &&
      this.enemies.every((a) => a.dead || a.hp <= 0) &&
      ((i.clear = !0),
      (this.level.exit = x.exitX),
      (this.bullets = this.bullets.filter((a) => a.owner !== "enemy")),
      this.radioEvent("radioClear"));
  }
  groundSupplyOffer() {
    if (
      !this.radioEnabled ||
      this.status !== "playing" ||
      !this.radio.groundSupplyReady ||
      this.radio.groundSupply
    )
      return null;
    return {
      hp: Math.max(0, Math.min(2, this.maxHp - this.player.hp)),
      grenades: this.player.grenades < 3 ? 1 : 0,
    };
  }
  claimGroundSupply() {
    const offer = this.groundSupplyOffer();
    if (!offer || (!offer.hp && !offer.grenades)) return null;
    this.player.hp += offer.hp;
    this.player.grenades += offer.grenades;
    this.radio.groundSupply = offer;
    this.radio.groundSupplyReady = !1;
    this.ring(this.player.x, this.player.y - 24, 35, "#9df1cd");
    this.radioEvent("radioGroundSupply");
    return offer;
  }
  retryCheckpoint() {
    return new n({
      difficulty: this.difficulty,
      width: this.viewW,
      radioEnabled: this.radioEnabled,
    });
  }
};
function gateCue(n) {
  const r = n.radio;
  const secs = (t) => (Math.ceil(Math.max(0, t - 1e-8) * 10) / 10).toFixed(1);
  if (r.phase === "sent") {
    const complete = n.fullyVisible(x.gateX - 48, x.gateX + 100);
    const pct = complete ? Math.min(1, r.gateSeen / x.gateWarning) : 0;
    if (!complete) {
      const direction = n.player.x > x.gateX ? "← 向左靠近" : "向右靠近 →";
      return {
        phase: "outside",
        pct,
        label: "让整个黄框入镜",
        hint: direction + "，让整个黄框持续入镜才开始计时",
      };
    }
    if (r.gateBlocked) {
      const playerX = n.player.x,
        directlyBlocked = [x.gateX, x.gateX + 60].some(
          (p) => Math.abs(playerX - p) < 150,
        );
      const direction = playerX <= x.gateX + 30 ? "← 左退" : "右退 →";
      return {
        phase: "blocked",
        pct,
        label: pct >= 1 ? "计时结束 · 入口受阻" : "入口受阻 · 请让开",
        hint: directlyBlocked
          ? direction + "，离开入口再站稳；不会刷在脚下"
          : "在入口外落到稳固地面；落脚保护位置还太近",
      };
    }
    const time = secs(x.gateWarning - r.gateSeen);
    return {
      phase: "count",
      pct,
      label: "增援入场预告 " + time + "s",
      hint: "黄框保持入镜，留出入口；炮哨已发出的呼援不能撤销",
    };
  }
  if (r.phase === "arrived") {
    let t = 0,
      alive = 0;
    for (const e of n.enemies)
      if (!e.dead && e.hp > 0 && e.reinforcement) {
        alive++;
        t = Math.max(t, e.arrival);
      }
    if (alive === 0)
      return {
        phase: "spent",
        label: "增援已清 · 仅此一波",
        hint: "清理剩余目标，然后向右撤离",
      };
    if (t > 1e-8)
      return {
        phase: "entering",
        label: "增援展开 " + secs(t) + "s",
        hint: "增援已出现，短暂展开后开始行动，先挑好站位",
      };
    return {
      phase: "ready",
      label: "增援已开始行动",
      hint: "清理地面与上层剩余目标，然后向右撤离",
    };
  }
  return null;
}
function Qe(n) {
  let e = n.radio;
  if (e.clear)
    return [
      "\u54E8\u70B9\u5DF2\u6E05\u7406 \xB7 \u5411\u53F3\u64A4\u79BB \u2192",
      "\u672C\u6B21\u5B9E\u9A8C\u4E0D\u4FDD\u5B58\u6210\u7EE9\u3001\u5FBD\u7AE0\u6216\u8BCD\u6C47\u8FDB\u5EA6",
    ];
  if (e.phase === "waiting")
    return [
      "\u547C\u63F4\u54E8\u70B9 \xB7 \u4E0A\u5C42\u70AE\u54E8\u5C1A\u672A\u53D1\u62A5",
      "\u547C\u63F4\u4E2D\u547D\u4E2D\u53EF\u4E89\u53D6\u65F6\u95F4\uFF0C\u6700\u591A\u5EF6\u540E1.4\u79D2\uFF1B\u51FB\u7834\u53EF\u53D6\u6D88\uFF0C\u5148\u6E05\u4E24\u540D\u5730\u9762\u5B88\u536B\u4E14\u70AE\u54E8\u5B58\u6D3B\uFF0C\u53EF\u56DE\u88652\u751F\u547D/1\u624B\u96F7\uFF08\u5404\u4E0D\u8D85\u521D\u59CB\u4E0A\u9650\uFF09\uFF0C\u518D\u5E94\u4ED8\u589E\u63F4",
    ];
  if (e.phase === "calling")
    return [
      `\u6B63\u5728\u547C\u63F4 ${e.remaining.toFixed(1)}s \xB7 \u51FB\u7834\u4E0A\u5C42\u70AE\u54E8\u53EF\u53D6\u6D88`,
      `\u547D\u4E2D\u5EF6\u540E0.35\u79D2 \xB7 \u538B\u5236\u4F59\u91CF ${Math.max(0, x.suppressionLimit - e.suppressionUsed).toFixed(2)}s\uFF1B\u51FB\u7834\u624D\u5B8C\u5168\u53D6\u6D88`,
    ];
  if (e.phase === "interrupted")
    return [
      "\u547C\u63F4\u5DF2\u6253\u65AD \xB7 \u4E0D\u4F1A\u6709\u589E\u63F4",
      "\u6E05\u7406\u5269\u4F59\u76EE\u6807\uFF0C\u7136\u540E\u5411\u53F3\u64A4\u79BB",
    ];
  const gate = gateCue(n);
  if (gate) return [gate.label, gate.hint];
  return ["同场景无呼援对照", "仅用于CPU对照，不是正式关卡"];
}
function he(n) {
  let [e, t] = Qe(n),
    i = n.radio.groundSupply;
  return [
    e,
    t +
      (i
        ? ` \xB7 \u5730\u9762\u8865\u7ED9\u5DF2\u9886\u53D6\uFF1A\u751F\u547D +${i.hp} / \u624B\u96F7 +${i.grenades}\uFF08\u4EC5\u4E00\u6B21\uFF09`
        : ""),
  ];
}
function et(n) {
  let e = n.radio;
  if (n.encounter !== "radio" || !e || !n.radioEnabled) return null;
  let t = e.groundSupply;
  if (t)
    return {
      state: "claimed",
      text: `\u8865\u7ED9\u5DF2\u9886 \xB7 \u751F\u547D +${t.hp} / \u624B\u96F7 +${t.grenades} \xB7 \u4EC5\u4E00\u6B21`,
    };
  if (e.groundSupplyReady) {
    let o = n.groundSupplyOffer();
    return o && o.hp + o.grenades > 0
      ? {
          state: "ready",
          text: `补给已留 · H / 点「补给」：+${o.hp}生命 / +${o.grenades}手雷`,
        }
      : { state: "ready", text: "补给已留 · 生命和手雷皆满，稍后再用" };
  }
  let i = [10, 11].filter(
    (r) => !n.enemies.some((a) => a.id === r && !a.dead && a.hp > 0),
  ).length;
  return n.enemies.some((r) => r.id === e.callerId && !r.dead && r.hp > 0)
    ? {
        state: "open",
        text: `\u5730\u9762 ${i}/2 \xB7 \u70AE\u54E8\u5B58\u6D3B\u65F6\u6E05\u5B8C\u53EF\u5F97\u4E00\u6B21\u8865\u7ED9`,
      }
    : {
        state: "closed",
        text: `\u5730\u9762 ${i}/2 \xB7 \u70AE\u54E8\u5DF2\u5012\uFF0C\u8865\u7ED9\u673A\u4F1A\u5173\u95ED`,
      };
}
function tt(n) {
  let e = n.radio;
  return e.phase === "waiting"
    ? "\u4E0A\u5C42\u70AE\u54E8\u53D1\u62A5\u524D\u51FB\u7834\uFF0C\u53EF\u514D\u53BB\u589E\u63F4"
    : e.phase === "calling"
      ? `\u538B\u5236\u4F59\u91CF ${Math.max(0, x.suppressionLimit - e.suppressionUsed).toFixed(2)}s \xB7 \u51FB\u7834\u624D\u5B8C\u5168\u53D6\u6D88`
      : Qe(n)[1];
}
var it = {
    queued: {
      short: "\u7FFB\u6EDA\u5DF2\u9884\u5907",
      text: "\u7FFB\u6EDA\u5DF2\u9884\u5907\uFF1A120 \u6BEB\u79D2\u5185\u843D\u5730\u6216\u51B7\u5374\u7ED3\u675F\u5373\u542F\u52A8\u3002",
      detail:
        "\u672C\u6B21\u7FFB\u6EDA\u5DF2\u6682\u5B58\uFF0C\u65B9\u5411\u6309\u6309\u4E0B\u65F6\u786E\u5B9A\uFF1B120 \u6BEB\u79D2\u5185\u843D\u5730\u4E14\u51B7\u5374\u5C31\u7EEA\u624D\u542F\u52A8\uFF0C\u8D85\u65F6\u5931\u6548\u3002\u6682\u505C\u4F1A\u53D6\u6D88\u3002",
    },
    cooldown: {
      short: "\u672A\u542F\u52A8\xB7\u51B7\u5374\u4E2D",
      text: "\u672C\u6B21\u672A\u542F\u52A8\u7FFB\u6EDA\uFF1A\u4ECD\u5728\u51B7\u5374\uFF1B\u5C31\u7EEA\u540E\u91CD\u65B0\u6309\u3002",
      detail:
        "\u6700\u8FD1\u4E00\u6B21\u7FFB\u6EDA\u8BF7\u6C42\u672A\u542F\u52A8\u52A8\u4F5C\uFF0C\u5904\u7406\u8BF7\u6C42\u65F6\u4ECD\u5728\u51B7\u5374\u3002\u7B49\u7FFB\u6EDA\u5C31\u7EEA\u540E\u677E\u5F00\u5E76\u91CD\u65B0\u6309\u4E0B\u3002",
    },
    notStarted: {
      short: "\u672A\u542F\u52A8",
      text: "\u672C\u6B21\u672A\u542F\u52A8\u7FFB\u6EDA\uFF1B\u843D\u5730\u4E14\u5C31\u7EEA\u540E\u91CD\u65B0\u6309\u3002",
      detail:
        "\u6700\u8FD1\u4E00\u6B21\u7FFB\u6EDA\u8BF7\u6C42\u6CA1\u6709\u542F\u52A8\u52A8\u4F5C\uFF1B\u672A\u7EC6\u5206\u539F\u56E0\u3002\u7FFB\u6EDA\u9700\u8981\u843D\u5730\u4E14\u51B7\u5374\u5C31\u7EEA\uFF0C\u518D\u677E\u5F00\u5E76\u91CD\u65B0\u6309\u4E0B\u3002",
    },
    noEvade: {
      short: "\u672C\u6B21\u65E0\u65B0\u589E\u907F\u5F39",
      text: "\u672C\u6B21\u7FFB\u6EDA\u7ED3\u675F\uFF0C\u672A\u8BA1\u5165\u907F\u5F39\uFF1B\u9700\u5728\u7FFB\u6EDA\u524D\u6BB5\u7A7F\u8FC7\u672A\u8BA1\u6570\u654C\u5F39\u3002",
      detail:
        "\u6700\u8FD1\u4E00\u6B21\u7FFB\u6EDA\u5DF2\u542F\u52A8\u5E76\u7ED3\u675F\uFF0C\u4F46\u6CA1\u6709\u65B0\u589E\u907F\u5F39\u4E8B\u4EF6\uFF1B\u8FD9\u4E0D\u4EE3\u8868\u6CA1\u9047\u5230\u5F39\uFF0C\u4E5F\u4E0D\u80FD\u5224\u65AD\u8FC7\u65E9\u6216\u8FC7\u665A\u3002\u8BA1\u6570\u987B\u5728\u7FFB\u6EDA\u524D\u6BB5\uFF08\u4E0D\u662F\u6574\u6BB5\u52A8\u4F5C\uFF09\u7A7F\u8FC7\u5C1A\u672A\u8BA1\u6570\u7684\u654C\u5F39\uFF0C\u4E14\u4E0D\u5904\u4E8E\u65E0\u654C\u4FDD\u62A4\uFF08\u53D7\u4F24\u3001\u56DE\u6536\u6216\u8865\u7ED9\u91CD\u8BD5\u540E\uFF09\uFF1B\u5148\u88AB\u5730\u5F62\u6216\u7BB1\u4F53\u6321\u4F4F\u7684\u5F39\u4E0D\u8BA1\u3002",
    },
  },
  we = class {
    constructor() {
      this.reset();
    }
    reset() {
      (this.active = !1),
        (this.evaded = !1),
        (this.note = null),
        (this.until = 0);
    }
    enabled(e) {
      return (
        e.status === "playing" &&
        e.contract.specialization === "roll" &&
        !e.contract.claimed.has("maneuver")
      );
    }
    show(e, t) {
      (this.note = it[e]), (this.until = t + 3.5);
    }
    observe(e, t) {
      if (!this.enabled(e)) {
        this.reset();
        return;
      }
      e.events.some((s) => s.type === "roll")
        ? ((this.active = !0), (this.evaded = !1), (this.note = null))
        : e.player.rollBuffer > 0
          ? this.show("queued", e.time)
          : (t || this.note === it.queued) &&
            this.show(
              e.player.rollCooldown > 0 ? "cooldown" : "notStarted",
              e.time,
            ),
        e.events.some((s) => s.type === "evade") &&
          ((this.evaded = !0), (this.note = null)),
        this.active &&
          e.player.roll <= 0 &&
          ((this.active = !1), this.evaded || this.show("noEvade", e.time));
    }
    current(e) {
      return this.enabled(e) && e.time < this.until ? this.note : null;
    }
    detail(e) {
      return (this.enabled(e) && this.note?.detail) || "";
    }
  };
function st(n, e, t = 1, i = 1.75, s = 24e5) {
  let r = Number.isFinite(n) && n > 0 ? n : 1,
    a = Number.isFinite(e) && e > 0 ? e : 1,
    l = Number.isFinite(t) && t > 0 ? t : 1,
    o = Math.min(l, i, Math.sqrt(s / (r * a)));
  return {
    ratio: o,
    width: Math.max(1, Math.floor(r * o)),
    height: Math.max(1, Math.floor(a * o)),
  };
}
var z = (n, e, t) => n + (e - n) * t,
  Me = Math.PI * 2,
  rt = {
    hero: {
      outline: "#142c35",
      dark: "#284653",
      armor: "#e0e5ce",
      light: "#fbf3d5",
      trim: "#638b87",
      visor: "#95f7df",
      scarf: "#e78056",
      skin: "#b8c9b7",
    },
    enemy: {
      outline: "#302f32",
      dark: "#484949",
      armor: "#b16e50",
      light: "#e8b982",
      trim: "#71594b",
      visor: "#ffe193",
      scarf: "#6e3930",
      skin: "#c4b7a1",
    },
  },
  ke = class {
    constructor(e) {
      (this.canvas = e),
        (this.ctx = e.getContext("2d", { alpha: !1 })),
        (this.background = new Image()),
        (this.background.src = new URL(
          "../../qa-ranger-supply-progress-20261117-r1/english-word-ranger/assets/dawn-outpost.webp",
          import.meta.url,
        ).href),
        (this.groundArt = new Image()),
        (this.groundArt.src = new URL(
          "../../qa-ranger-supply-progress-20261117-r1/english-word-ranger/assets/moss-rock.webp",
          import.meta.url,
        ).href),
        (this.width = 960),
        (this.ratio = 1),
        (this.tileCache = new Map()),
        (this.world = null);
    }
    async load() {
      await Promise.all([
        this.background.decode().catch(() => {}),
        this.groundArt.decode().catch(() => {}),
      ]);
    }
    resize() {
      let e = this.canvas.getBoundingClientRect();
      this.width = w((e.width / Math.max(1, e.height)) * L, 480, 1360);
      let t = st(e.width, e.height, window.devicePixelRatio || 1);
      (this.ratio = t.ratio),
        (this.canvas.width !== t.width || this.canvas.height !== t.height) &&
          ((this.canvas.width = t.width),
          (this.canvas.height = t.height),
          (this.atmosphere = null)),
        (this.scaleX = this.canvas.width / this.width),
        (this.scaleY = this.canvas.height / L);
    }
    setWorld(e) {
      (this.world = e),
        (this.operation = e.stage % 6),
        (this.operationArt =
          this.operation >= 3 ? this.buildOperationBackdrop() : null),
        this.tileCache.clear();
      for (let t of e.terrain) this.tileCache.set(t.id, this.buildTerrain(t));
    }
    buildOperationBackdrop() {
      let e = document.createElement("canvas");
      (e.width = 1600), (e.height = L);
      let t = e.getContext("2d"),
        i = this.operation,
        s =
          i === 3
            ? ["#172837", "#506570", "#293f4b"]
            : i === 4
              ? ["#587f9d", "#bdd4d9", "#789fac"]
              : ["#282c38", "#786357", "#493e3f"],
        r = t.createLinearGradient(0, 0, 0, L);
      if (
        (r.addColorStop(0, s[0]),
        r.addColorStop(0.72, s[1]),
        r.addColorStop(1, s[2]),
        (t.fillStyle = r),
        t.fillRect(0, 0, 1600, L),
        i === 4)
      ) {
        for (let a = 0; a < 3; a++) {
          (t.fillStyle = ["#abc6d0", "#8aabb9", "#70909f"][a]),
            t.beginPath(),
            t.moveTo(0, L);
          for (let l = 0; l <= 16; l++)
            t.lineTo(
              l * 100,
              260 + a * 49 - Math.abs(Math.sin(l * 2.2 + a)) * 95,
            );
          t.lineTo(1600, L), t.fill();
        }
        (t.fillStyle = "#bedadd55"), t.fillRect(0, 402, 1600, 138);
        for (let a = 0; a < 36; a++)
          (t.fillStyle = a % 2 ? "#d2e5df30" : "#52839535"),
            t.fillRect(
              (a * 197) % 1600,
              420 + ((a * 29) % 115),
              45 + (a % 5) * 20,
              1,
            );
      } else
        for (let a = 0; a < 16; a++) {
          let l = a * 110,
            o = 70 + ((a * 71) % 180);
          (t.fillStyle = i === 3 ? "#253c49" : "#403e44"),
            t.fillRect(l, 350 - o, 85, o + 110),
            (t.fillStyle = i === 3 ? "#9bc7c230" : "#ffbd7930");
          for (let h = 0; h < 5; h++)
            t.fillRect(l + 12 + h * 13, 365 - o, 5, 3);
        }
      for (let a = 0; a < 4; a++) {
        let l = a * 400 + 120;
        if (i === 3) {
          (t.fillStyle = "#273e49"),
            t.fillRect(l, 125, 14, 330),
            t.fillRect(l - 75, 120, 205, 10),
            (t.strokeStyle = "#405d67"),
            (t.lineWidth = 3),
            t.beginPath(),
            t.moveTo(l - 65, 129),
            t.lineTo(l + 100, 190),
            t.lineTo(l + 6, 190),
            t.stroke(),
            (t.fillStyle = "#3f5660"),
            t.fillRect(l + 65, 298, 180, 105);
          for (let o = 0; o < 9; o++)
            (t.fillStyle = "#526b702f"),
              t.fillRect(l + 70 + o * 20, 302, 2, 97);
          (t.fillStyle = "#d6cba280"), t.fillRect(l + 90, 297, 125, 3);
        } else if (i === 4)
          (t.fillStyle = "#557783"),
            t.fillRect(l, 285, 10, 180),
            t.fillRect(l - 26, 283, 65, 5),
            (t.strokeStyle = "#5b7f8c"),
            (t.lineWidth = 2),
            t.beginPath(),
            t.moveTo(l - 400, 274),
            t.quadraticCurveTo(l - 190, 334, l, 274),
            t.stroke();
        else {
          (t.strokeStyle = "#484b50"),
            (t.lineWidth = 27),
            t.beginPath(),
            t.moveTo(l, 455),
            t.lineTo(l, 186),
            t.quadraticCurveTo(l, 147, l + 40, 147),
            t.lineTo(l + 270, 147),
            t.stroke(),
            (t.strokeStyle = "#8b80704a"),
            (t.lineWidth = 2),
            t.stroke(),
            (t.fillStyle = "#2c3440"),
            t.fillRect(l + 45, 280, 215, 149);
          let o = t.createLinearGradient(0, 290, 0, 410);
          o.addColorStop(0, "#cd875465"),
            o.addColorStop(1, "#cd875408"),
            (t.fillStyle = o),
            t.fillRect(l + 57, 291, 190, 126),
            (t.fillStyle = "#e7b27c80"),
            t.fillRect(l + 57, 290, 190, 3);
        }
      }
      return e;
    }
    polygon(e, t, i = null, s = 1) {
      let r = this.ctx;
      r.beginPath(),
        e.forEach(([a, l], o) => (o ? r.lineTo(a, l) : r.moveTo(a, l))),
        r.closePath(),
        t && ((r.fillStyle = t), r.fill()),
        i && ((r.strokeStyle = i), (r.lineWidth = s), r.stroke());
    }
    line(e, t, i = 1) {
      let s = this.ctx;
      s.beginPath(),
        e.forEach(([r, a], l) => (l ? s.lineTo(r, a) : s.moveTo(r, a))),
        (s.strokeStyle = t),
        (s.lineWidth = i),
        (s.lineJoin = "round"),
        (s.lineCap = "round"),
        s.stroke();
    }
    ellipse(e, t, i, s, r) {
      let a = this.ctx;
      (a.fillStyle = r),
        a.beginPath(),
        a.ellipse(e, t, Math.max(0.1, i), Math.max(0.1, s), 0, 0, Me),
        a.fill();
    }
    rect(e, t, i, s, r, a = 0) {
      let l = this.ctx;
      (l.fillStyle = r),
        a
          ? (l.beginPath(), l.roundRect(e, t, i, s, a), l.fill())
          : l.fillRect(e, t, i, s);
    }
    buildTerrain(e) {
      if(this.operation===3)return deck(e);
      let t = document.createElement("canvas");
      (t.width = Math.ceil(e.w + 4)), (t.height = Math.ceil(e.h + 20));
      let i = t.getContext("2d"),
        s = this.ctx;
      this.ctx = i;
      let r = ze(e.id * 113),
        a = e.w,
        l = e.h;
      if ((i.translate(2, 6), e.material === "earth" && this.operation === 4)) {
        let o = i.createLinearGradient(0, 0, 0, l);
        o.addColorStop(0, "#6b9ead"),
          o.addColorStop(0.18, "#487386"),
          o.addColorStop(1, "#243f55"),
          this.rect(0, 0, a, l, o);
        for (let h = 0; h < a; h += 92)
          this.polygon(
            [
              [h, 8],
              [h + 42, 14],
              [h + 64, l],
              [h + 12, l],
            ],
            "#b6e4e810",
          ),
            this.line(
              [
                [h + 17, 11],
                [h + 32, 36],
                [h + 21, 57],
              ],
              "#c2e7e426",
              1,
            );
        this.rect(0, 0, a, 5, "#dcecec"),
          this.rect(0, 5, a, 2, "#89c5d2"),
          this.line(
            [
              [0.5, 7],
              [0.5, l],
            ],
            "#b1d7df",
            1.2,
          ),
          this.line(
            [
              [a - 1, 7],
              [a - 1, l],
            ],
            "#152d43",
            2,
          );
      } else if (e.material === "earth") {
        let o = i.createLinearGradient(0, 0, 0, l);
        if (
          (o.addColorStop(0, "#6b715a"),
          o.addColorStop(0.2, "#4c5950"),
          o.addColorStop(1, "#203a3c"),
          this.rect(0, 0, a, l, o),
          this.groundArt.complete && this.groundArt.naturalWidth)
        ) {
          i.save(), i.beginPath(), i.rect(0, 0, a, l), i.clip();
          for (let h = -(e.x % 360); h < a; h += 360)
            i.drawImage(
              this.groundArt,
              0,
              19,
              this.groundArt.naturalWidth,
              this.groundArt.naturalHeight - 19,
              h,
              0,
              360,
              355,
            );
          i.restore();
        }
        this.rect(0, 0, a, 1.5, "#c6d294"),
          this.line(
            [
              [0.5, 14],
              [0.5, l],
            ],
            "#c2cda0",
            1.3,
          ),
          this.line(
            [
              [a - 1, 10],
              [a - 1, l],
            ],
            "#183438",
            2,
          );
      } else if (e.material === "wood") {
        this.rect(0, 0, a, 17, "#524e3e"), this.rect(0, 0, a, 4, "#d5c690");
        for (let o = 0; o < a; o += 26)
          this.rect(o + 1, 4, 24, 9, r() > 0.5 ? "#8d8160" : "#a0956b"),
            this.rect(o + 9, 6, 2, 2, "#394640");
        this.rect(0, 13, a, 3, "#293f3e"),
          this.rect(8, 17, a - 16, 5, "#627164");
      } else {
        let o = this.operation === 5;
        this.rect(0, 0, a, l, o ? "#3f3942" : "#294451"),
          this.rect(
            0,
            0,
            a,
            4,
            e.motion ? "#9bf4df" : o ? "#efc392" : "#cfceac",
          );
        for (let h = 0; h < a; h += 64)
          if (
            (this.rect(
              h + 2,
              6,
              60,
              Math.min(l - 8, 52),
              o ? "#5f5360" : "#45646c",
              2,
            ),
            this.line(
              [
                [h + 6, 8],
                [h + 56, 8],
              ],
              "#70918e",
              1,
            ),
            this.rect(h + 6, 12, 2, 2, "#c0c9ae"),
            this.rect(h + 54, 12, 2, 2, "#c0c9ae"),
            l > 40)
          )
            for (let c = 0; c < 3; c++)
              this.rect(h + 18, 21 + c * 7, 27, 2, "#2b4650");
        e.oneWay &&
          (this.rect(0, 13, a, 3, "#152f3c"),
          this.rect(9, 17, a - 18, 4, "#60867f"));
      }
      return (this.ctx = s), t;
    }
    render(e, t = 1) {
      this.world !== e && this.setWorld(e);
      let i = this.ctx,
        s = this.width,
        r = L,
        a = z(e.prevCamera, e.camera, t);
      (this.cam = a),
        (this.alpha = t),
        (this.time = e.time),
        i.setTransform(this.scaleX, 0, 0, this.scaleY, 0, 0),
        (i.globalAlpha = 1),
        (i.imageSmoothingEnabled = !0),
        this.rect(0, 0, s, r, "#789995");
      if(this.operation===3 && shoreReady()) { harbor(this,e,a) } else {
      if (this.operationArt) {
        let o = -((a * 0.16) % 1600);
        i.drawImage(this.operationArt, o, 0),
          i.drawImage(this.operationArt, o + 1600, 0);
      } else
        this.background.complete &&
          this.background.naturalWidth &&
          i.drawImage(
            this.background,
            -a * 0.12,
            0,
            s + e.level.length * 0.12,
            r,
          );
      this.atmosphere ||
        ((this.atmosphere = i.createLinearGradient(0, 0, 0, r)),
        this.atmosphere.addColorStop(0, "#10272b14"),
        this.atmosphere.addColorStop(0.55, "#153a3e08"),
        this.atmosphere.addColorStop(1, "#12333f88")),
        this.rect(0, 0, s, r, this.atmosphere),
        this.drawScenery(e, a);
      }
      for (let o of e.terrain) {
        let h = z(o.px ?? o.x, o.x, t) - a,
          c = z(o.py ?? o.y, o.y, t);
        if (!(h > s + 10 || h + o.w < -10)) {
          if (o.motion)
            o.motion === "x"
              ? this.line(
                  [
                    [o.base - o.range - a, c + 33],
                    [o.base + o.range + o.w - a, c + 33],
                  ],
                  "#6d9891",
                  3,
                )
              : (this.rect(
                  h + o.w / 2 - 7,
                  o.base - o.range - 15,
                  14,
                  290,
                  "#284750",
                ),
                this.rect(
                  h + o.w / 2 - 2,
                  o.base - o.range - 15,
                  4,
                  290,
                  "#698d88",
                ));
          else if (o.oneWay) {
            let f = e.terrain.find(
              (m) =>
                !m.oneWay &&
                m.x < o.x + o.w / 2 &&
                m.x + m.w > o.x + o.w / 2 &&
                m.y > c,
            );
            if (f)
              for (let m of [22, o.w - 22])
                this.rect(h + m - 3, c + 16, 7, f.y - c - 16, "#3d5a55"),
                  this.rect(h + m - 3, c + 16, 2, f.y - c - 16, "#6d8267");
            this.line(
              [
                [h + 18, c + 17],
                [h + 40, c + 40],
                [h + 63, c + 17],
              ],
              "#536e60",
              4,
            ),
              o.w > 180 &&
                this.line(
                  [
                    [h + o.w - 63, c + 17],
                    [h + o.w - 40, c + 40],
                    [h + o.w - 18, c + 17],
                  ],
                  "#536e60",
                  4,
                );
          }
          i.drawImage(this.tileCache.get(o.id), h - 2, c - 6);
        }
      }
      if (e.encounter !== "radio" && e.level.operation === 3) {
        drawFreightFork(this, a, e);
        drawFreightShieldBay(this, a, e);
        drawFreightSupply(this, a, e), drawFreightWeaponChoice(this, a, e);
      }
      for (let o of e.level.beacons) this.drawBeacon(o.x - a, o.y, o.active);
      this.drawExit(
        (e.encounter === "radio" ? x.exitX : e.level.exit) - a,
        454,
        e.encounter === "radio" ? e.radio.clear : e.boss.hp <= 0,
      );
      for (let o of e.props)
        o.x > a - 60 && o.x < a + s + 60 && this.drawProp(o, a);
      for (let o of e.pickups)
        o.x > a - 40 && o.x < a + s + 40 && this.drawPickup(o, e, a, t);
      paintFork(this, a, e);
      for (let o of e.mortars) this.drawMortar(o, a);
      for (let o of e.enemies)
        o.active &&
          o.x > a - 100 &&
          o.x < a + s + 100 &&
          this.drawEnemy(o, a, t);
      e.encounter === "radio" && this.drawRadioEncounter(e, a),
        e.boss.x < a + s + 180 && this.drawBoss(e.boss, a, t);
      drawFreightUnload(this, a, e, t);
      let l = e.player;
      this.drawHuman(l, z(l.px, l.x, t) - a, z(l.py, l.y, t), !0);
      paintWard(this, z(l.px, l.x, t) - a, z(l.py, l.y, t), e);
      for (let o of e.bullets) this.drawBullet(o, a, t);
      for (let o of e.rings) {
        let h = 1 - o.life / o.max;
        (i.globalAlpha = (1 - h) * 0.7),
          (i.strokeStyle = o.color),
          (i.lineWidth = 3 * (1 - h) + 1),
          i.beginPath(),
          i.arc(o.x - a, o.y, o.radius * (0.15 + h * 0.85), 0, Me),
          i.stroke(),
          h < 0.2 &&
            ((i.globalAlpha = (0.2 - h) * 2),
            this.ellipse(
              o.x - a,
              o.y,
              o.radius * 0.35,
              o.radius * 0.35,
              "#fff1ce",
            ));
      }
      for (let o of e.particles) {
        i.globalAlpha = w(o.life / 0.2, 0, 1);
        let h = z(o.px, o.x, t) - a,
          c = z(o.py, o.y, t);
        o.kind === "spark"
          ? this.line(
              [
                [h, c],
                [h - o.vx * 0.02, c - o.vy * 0.02],
              ],
              o.color,
              o.size * 0.6,
            )
          : this.ellipse(h, c, o.size, o.size * 0.6, o.color);
      }
      (i.globalAlpha = 1),
        l.invincible > 0.9 &&
          e.status === "playing" &&
          ((i.strokeStyle = "#ffbe9160"),
          (i.lineWidth = 5),
          i.strokeRect(2.5, 2.5, s - 5, r - 5));
    }
    drawScenery(e, t) {
      let i = this.width,
        s = this.ctx;
      if (this.operation >= 3) {
        for (let r = 0; r < 24; r++) {
          let a =
              (((r * 173.7 - t * 0.22 + this.time * 7) % (i + 40)) + i + 40) %
              (i + 40),
            l = (r * 71 + this.time * (this.operation === 3 ? 135 : 18)) % L;
          this.operation === 3
            ? this.line(
                [
                  [a, l],
                  [a - 3, l + 9],
                ],
                "#bbd8e024",
                0.7,
              )
            : this.ellipse(
                a,
                l,
                this.operation === 4 ? 1.4 : 1,
                1,
                this.operation === 4 ? "#eff8ed70" : "#f6c28565",
              );
        }
        return;
      }
      for (let r = 0; r < 16; r++) {
        let a = r * 420 - t * 0.66 + 260;
        a < -200 ||
          a > i + 200 ||
          ((s.globalAlpha = 0.45),
          r % 3 === 2 &&
            (this.rect(a, 272, 22, 183, "#355959"),
            this.rect(a - 22, 265, 67, 11, "#5b7c6b"),
            this.line(
              [
                [a + 11, 272],
                [a + 11, 228],
                [a + 52, 243],
              ],
              "#789081",
              3,
            ),
            this.line(
              [
                [a - 12, 296],
                [a + 39, 296],
              ],
              "#99ac83",
              2,
            )),
          (s.globalAlpha = 1));
      }
      for (let r = 0; r < 14; r++) {
        let a =
          (((r * 167.8 + this.time * (3 + (r % 3)) - t * 0.3) % (i + 30)) +
            i +
            30) %
          (i + 30);
        this.ellipse(
          a,
          150 + ((r * 71) % 270) + Math.sin(this.time * 0.4 + r) * 12,
          1.2,
          0.8,
          "#e8e6b260",
        );
      }
    }
    drawProp(e, t) {
      let i = e.x - t,
        s = e.y,
        r = this.ctx;
      if (
        (this.ellipse(i, s + 1, e.w * 0.6, 4, "#102f3455"), e.type === "barrel")
      ) {
        this.rect(i - 15, s - 45, 30, 44, "#804c3e", 5),
          this.rect(i - 12, s - 44, 8, 42, "#bf7550"),
          this.rect(i + 9, s - 42, 3, 40, "#543e3a");
        for (let a of [9, 36])
          this.rect(i - 16, s - a - 4, 32, 4, "#bfab7e", 1);
        this.polygon(
          [
            [i, s - 31],
            [i + 8, s - 23],
            [i, s - 15],
            [i - 8, s - 23],
          ],
          "#f3d28b",
        ),
          this.line(
            [
              [i, s - 28],
              [i, s - 22],
            ],
            "#65473b",
            2,
          ),
          this.ellipse(i, s - 19, 1, 1, "#65473b");
      } else
        this.rect(i - 24, s - 40, 48, 40, "#283f3e", 3),
          this.rect(i - 22, s - 38, 44, 34, "#7b8767", 2),
          this.rect(i - 19, s - 35, 37, 27, "#667657", 1),
          this.rect(i - 24, s - 40, 48, 4, "#bdc28c"),
          this.line(
            [
              [i - 19, s - 35],
              [i + 17, s - 9],
            ],
            "#aeb185",
            4,
          ),
          this.line(
            [
              [i + 17, s - 35],
              [i - 19, s - 9],
            ],
            "#aeb185",
            4,
          ),
          this.rect(i - 6, s - 32, 12, 16, "#405751", 1),
          this.rect(i - 3, s - 29, 6, 4, "#e3d793");
      e.flash > 0 &&
        ((r.globalAlpha = e.flash * 3),
        this.rect(i - e.w / 2, s - e.h, e.w, e.h, "#fff3c7"),
        (r.globalAlpha = 1));
    }
    footPose(e, t, i, s) {
      if (s) return { x: 14, y: -4 };
      if (i)
        return { x: Math.sin(e) > 0 ? 14 : -12, y: Math.sin(e) > 0 ? -9 : -22 };
      if (!t) return { x: Math.sin(e) > 0 ? 10 : -9, y: 0 };
      let r = (((e / Me) % 1) + 1) % 1;
      return r < 0.6
        ? { x: 18 - (r / 0.6) * 36, y: 0 }
        : {
            x: -18 + ((r - 0.6) / 0.4) * 36,
            y: -Math.sin(((r - 0.6) / 0.4) * Math.PI) * 15,
          };
    }
    limb(e, t, i, s, r, a = 1) {
      let l = t.x - e.x,
        o = t.y - e.y,
        h = Math.min(35.5, Math.hypot(l, o)),
        c = Math.hypot(l, o) || 1,
        f = Math.sqrt(Math.max(0, 18.3 ** 2 - (h / 2) ** 2)),
        m = {
          x: (e.x + t.x) / 2 + (o / c) * f * a,
          y: (e.y + t.y) / 2 - (l / c) * f * a,
        };
      this.line(
        [
          [e.x, e.y],
          [m.x, m.y],
          [t.x, t.y - 3],
        ],
        r,
        10,
      ),
        this.line(
          [
            [e.x, e.y],
            [m.x, m.y],
          ],
          i,
          7,
        ),
        this.line(
          [
            [m.x, m.y],
            [t.x, t.y - 3],
          ],
          s,
          7,
        ),
        this.ellipse(m.x, m.y, 4.5, 4, s),
        this.rect(t.x - 5, t.y - 5, 13, 5, r, 2),
        this.rect(t.x - 3, t.y - 5, 10, 2, i, 1);
    }
    drawHuman(e, t, i, s = !1) {
      let r = this.ctx,
        a = s ? rt.hero : rt.enemy,
        l = e.flash > 0 ? { ...a, armor: "#f6e8c6", trim: "#d9d6ae" } : a,
        o = Math.abs(e.vx) > 18,
        h = e.crouch || !1,
        c = e.roll > 0,
        f = o ? e.gait * (Math.sign(e.vx) * e.face || 1) : 0.9,
        m = e.grounded
          ? o
            ? Math.sin(f * 2) * 0.9
            : Math.sin(this.time * 2) * 0.4
          : 0,
        T = vt(this.world, e.x, i);
      if(this.operation===3)reflect(this,e,t,i,s,h?-25:-45,(e.vx*e.face/292)*2);
      if (T !== null) {
        let D = Math.max(0, T - i);
        (r.globalAlpha = w(1 - D / 220, 0.12, 1)),
          this.ellipse(t, T + 1, 18 - Math.min(D / 20, 8), 3.5, "#102b3544"),
          (r.globalAlpha = 1);
      }
      r.save(),
        r.translate(t, i),
        r.scale(e.face, 1),
        s &&
          e.invincible > 0 &&
          (r.globalAlpha = 0.82 + Math.sin(this.time * 22) * 0.12);
      let I = { x: h ? -5 : -3, y: h ? -15 : -28 + m + (e.land || 0) * 3 },
        k = h
          ? { x: -14, y: -1 }
          : this.footPose(f + Math.PI, o, !e.grounded, c),
        E = h ? { x: 15, y: -1 } : this.footPose(f, o, !e.grounded, c);
      if (!e.grounded) {
        let D = 1 - w(e.vy / 540, 0, 1);
        (k.y *= D), (E.y *= D);
      }
      this.limb({ x: I.x - 3, y: I.y }, k, l.dark, l.trim, l.outline);
      let u = h ? -25 : -45,
        g = w((e.vx * e.face) / 292, -1, 1) * 2;
      if (
        (this.rect(-15 + g, u + 1, 9, h ? 13 : 18, l.outline, 3),
        this.rect(-14 + g, u + 2, 6, 13, l.trim, 2),
        s)
      ) {
        let D = Math.sin(this.time * 13) * (o ? 3 : 1);
        this.polygon(
          [
            [-4, u - 4],
            [-17 - (o ? 5 : 0), u - 1 + D],
            [-29, u + 8 + D],
            [-12, u + 5],
            [3, u],
          ],
          l.scarf,
          l.outline,
          1,
        );
      }
      this.polygon(
        [
          [-9 + g, u],
          [4 + g, u - 2],
          [10, I.y - 1],
          [4, I.y + 4],
          [-10, I.y + 1],
        ],
        l.armor,
        l.outline,
        2,
      ),
        this.polygon(
          [
            [-6 + g, u + 2],
            [4 + g, u + 1],
            [6, I.y - 6],
            [-5, I.y - 6],
          ],
          l.trim,
        ),
        this.line(
          [
            [-7 + g, u + 2],
            [2 + g, u + 2],
          ],
          l.light,
          2,
        ),
        this.rect(-9, I.y - 2, 18, 5, l.dark, 1),
        this.rect(0, I.y - 1, 4, 3, l.light),
        this.limb(I, E, l.dark, l.armor, l.outline);
      let v = u - 10 + m * 0.25;
      this.rect(-3 + g, v + 5, 9, 9, l.dark, 2),
        this.polygon(
          [
            [-7 + g, v - 6],
            [5 + g, v - 8],
            [12 + g, v - 2],
            [12 + g, v + 5],
            [6 + g, v + 11],
            [-5 + g, v + 8],
            [-9 + g, v + 2],
          ],
          l.armor,
          l.outline,
          2,
        ),
        this.line(
          [
            [-5 + g, v - 5],
            [3 + g, v - 6],
            [8 + g, v - 3],
          ],
          l.light,
          2,
        ),
        this.polygon(
          [
            [1 + g, v],
            [13 + g, v - 1],
            [12 + g, v + 4],
            [2 + g, v + 5],
          ],
          l.outline,
        ),
        this.rect(4 + g, v + 1, 8, 2, l.visor, 1),
        this.rect(-7 + g, v, 4, 5, l.trim, 1);
      let Ke = s ? e.aim : (e.aim ?? (e.face < 0 ? Math.PI : 0)),
        Y = Math.atan2(Math.sin(Ke), Math.cos(Ke) * e.face),
        ue = s ? e.recoil * 2 : (e.recoil || 0) * 18,
        G = 2,
        U = u,
        Q = G + Math.cos(Y) * (20 - ue),
        ee = U + Math.sin(Y) * (20 - ue),
        ae = (G + Q) / 2 - Math.sin(Y) * 8,
        ne = (U + ee) / 2 + Math.cos(Y) * 8;
      this.line(
        [
          [G - 6, U + 1],
          [ae - 4, ne + 2],
          [Q + 5, ee],
        ],
        l.outline,
        8,
      ),
        this.line(
          [
            [G - 6, U + 1],
            [ae - 4, ne + 2],
            [Q + 5, ee],
          ],
          l.trim,
          5,
        ),
        r.save(),
        r.translate(G - Math.cos(Y) * ue, U - Math.sin(Y) * ue),
        r.rotate(Y),
        this.polygon(
          [
            [3, -4],
            [24, -4],
            [24, -2],
            [35, -2],
            [35, 2],
            [22, 2],
            [17, 5],
            [4, 4],
          ],
          l.outline,
          "#152c34",
          1,
        ),
        this.rect(8, -3, 15, 4, s ? "#a5b6a5" : "#b89d77", 1),
        this.rect(17, -5, 5, 2, l.dark),
        this.rect(26, -2, 7, 2, "#dce1c6"),
        this.rect(10, 3, 4, 7, l.dark),
        this.rect(
          6,
          -2,
          4,
          2,
          s && e.weapon !== "rifle" ? "#8ef5df" : "#dcba78",
        ),
        (s ? e.recoil : (e.recoil || 0) * 8) > 0.55 &&
          this.polygon(
            [
              [35, -3],
              [42, -6],
              [41, -2],
              [52, 0],
              [41, 3],
              [43, 7],
              [35, 3],
            ],
            "#fff2b8",
          ),
        r.restore(),
        this.line(
          [
            [G, U + 1],
            [ae + 1, ne + 1],
            [Q, ee],
          ],
          l.outline,
          8,
        ),
        this.line(
          [
            [G, U + 1],
            [ae + 1, ne + 1],
          ],
          l.armor,
          6,
        ),
        this.line(
          [
            [ae + 1, ne + 1],
            [Q, ee],
          ],
          l.trim,
          5,
        ),
        this.ellipse(Q, ee, 3.5, 3.3, l.skin),
        r.restore(),
        s &&
          e.roll > 0 &&
          this.line(
            [
              [t - e.face * 18, i - 8],
              [t - e.face * 48, i - 8],
            ],
            "#d5e4c466",
            2,
          );
    }
    drawRadioEncounter(e, t) {
      let i = this.ctx,
        s = e.radio,
        r = x.callerX - t;
      i.save(), (i.textAlign = "center"), (i.font = "bold 15px system-ui");
      let a =
        s.phase === "interrupted"
          ? "#9df1cd"
          : s.phase === "calling"
            ? "#ffd488"
            : "#dae7c9";
      if (r > -100 && r < this.width + 100) {
        if (
          (this.line(
            [
              [r, x.callerY - 42],
              [r, x.callerY - 77],
            ],
            a,
            3,
          ),
          this.ellipse(r, x.callerY - 77, 5, 5, a),
          s.phase === "calling")
        ) {
          let h = (e.time * 1.7) % 1;
          (i.globalAlpha = 1 - h),
            (i.strokeStyle = a),
            (i.lineWidth = 2),
            i.beginPath(),
            i.arc(r, x.callerY - 77, 9 + h * 25, 0, Me),
            i.stroke(),
            (i.globalAlpha = 1);
        }
        let o =
          s.phase === "calling"
            ? `\u547C\u63F4 ${s.remaining.toFixed(1)}s`
            : s.phase === "interrupted"
              ? "\u547C\u63F4\u5DF2\u6253\u65AD"
              : ["sent", "arrived"].includes(s.phase)
                ? "\u547C\u63F4\u5DF2\u53D1\u51FA"
                : "\u547C\u63F4\u70AE\u54E8";
        this.rect(r - 67, x.callerY - 117, 134, 26, "#123334e8", 5),
          (i.fillStyle = a),
          i.fillText(o, r, x.callerY - 98),
          s.phase === "calling" &&
            this.rect(
              r - 58,
              x.callerY - 88,
              116 * Math.min(1, s.remaining / x.callSeconds),
              4,
              a,
            );
      }
      let l = x.gateX - t;
      if (l > -150 && l < this.width + 100) {
        const gate = s.clear ? null : gateCue(e),
          waiting = s.phase === "sent",
          h =
            gate?.phase === "blocked"
              ? "#f7a96e"
              : waiting || gate?.phase === "entering"
                ? "#ffd488"
                : gate?.phase === "ready"
                  ? "#ade6cd"
                  : "#8ba69c";
        this.rect(l - 44, 350, 142, 104, "#19373599", 4),
          this.line(
            [
              [l - 44, 454],
              [l - 44, 350],
              [l + 98, 350],
              [l + 98, 454],
            ],
            h,
            4,
          ),
          (i.font = "bold 13px system-ui"),
          (i.fillStyle = h),
          i.fillText(gate?.label ?? "增援入口", l + 27, 335);
        if (waiting && gate) {
          this.rect(l - 40, 444, 134, 5, "#4c5c51");
          if (gate.pct > 0) this.rect(l - 40, 444, 134 * gate.pct, 5, h);
        }
      }
      for (const o of e.enemies)
        if (!o.dead && o.hp > 0 && o.reinforcement && o.arrival > 0) {
          i.strokeStyle = "#ffd488";
          i.lineWidth = 2;
          i.strokeRect(o.x - t - 22, o.y - o.h - 9, 44, o.h + 14);
        }
      i.restore();
    }
    drawEnemy(e, t, i) {
      let s = z(e.px, e.x, i) - t,
        r = z(e.py, e.y, i),
        a = this.ctx;
      if (e.type === "grunt" || e.type === "shield")
        this.drawHuman(e, s, r),
          e.type === "shield" &&
            e.phase !== "recover" &&
            (a.save(),
            a.translate(s + e.face * 16, r - 25),
            a.scale(e.face, 1),
            this.polygon(
              [
                [-6, -17],
                [5, -15],
                [10, -4],
                [10, 14],
                [1, 24],
                [-7, 16],
              ],
              "#54696b",
              "#223b42",
              2,
            ),
            this.line(
              [
                [3, -12],
                [7, 0],
                [6, 12],
                [1, 19],
              ],
              "#bbd3b8",
              2,
            ),
            this.rect(-2, -9, 3, 20, "#90d3cb"),
            a.restore());
      else if (e.type === "runner") {
        this.ellipse(s, r, 24, 4, "#14303950");
        for (let l = -1; l <= 1; l++) {
          let o = Math.sin(e.gait + l * 1.3) * 7;
          this.line(
            [
              [s + l * 10, r - 18],
              [s + l * 15 + o, r - 10],
              [s + l * 18 + o, r - 1],
            ],
            "#203841",
            5,
          ),
            this.line(
              [
                [s + l * 10, r - 18],
                [s + l * 15 + o, r - 10],
              ],
              "#ab9a74",
              3,
            );
        }
        this.polygon(
          [
            [s - 23, r - 15],
            [s - 16, r - 28],
            [s + 12, r - 30],
            [s + 24, r - 20],
            [s + 20, r - 12],
          ],
          e.flash ? "#f2d69f" : "#a27953",
          "#263d42",
          2,
        ),
          this.line(
            [
              [s - 14, r - 26],
              [s + 10, r - 28],
            ],
            "#daca96",
            2,
          ),
          this.rect(s + e.face * 13 - 4, r - 23, 9, 5, "#ffd397", 2),
          this.rect(s - 8, r - 26, 13, 3, "#58695c", 1);
      } else if (e.type === "drone") {
        a.save(),
          a.translate(s, r - 15),
          a.rotate(w(e.vx * 0.001, -0.12, 0.12));
        for (let l of [-24, 24])
          this.ellipse(l, -5, 17, 6, "#294650"),
            this.ellipse(l, -6, 13, 3, "#91b6a9"),
            this.line(
              [
                [l - Math.cos(this.time * 28) * 12, -6],
                [l + Math.cos(this.time * 28) * 12, -6],
              ],
              "#d8e1c4",
              2,
            ),
            this.line(
              [
                [l, -1],
                [l * 0.3, 4],
              ],
              "#b29c78",
              3,
            );
        this.polygon(
          [
            [-15, -7],
            [11, -9],
            [21, -1],
            [12, 13],
            [-11, 12],
            [-20, 2],
          ],
          e.flash ? "#f4dcaa" : "#bcaa79",
          "#253f49",
          2,
        ),
          this.rect(-12, -4, 22, 4, "#e0d3a2", 2),
          this.ellipse(0, 5, 8, 6, "#293e43"),
          this.ellipse(0, 5, 4, 3, "#efab71"),
          a.restore();
      } else
        this.ellipse(s, r, 27, 4, "#163b4255"),
          this.polygon(
            [
              [s - 24, r],
              [s - 17, r - 18],
              [s + 14, r - 18],
              [s + 24, r],
            ],
            "#596c61",
            "#243e42",
            2,
          ),
          this.rect(s - 17, r - 5, 34, 4, "#b4b98e", 1),
          this.ellipse(s, r - 23, 18, 14, e.flash ? "#eadab2" : "#8e9271"),
          a.save(),
          a.translate(s, r - 25),
          a.rotate(e.aim ?? Math.PI),
          this.rect(-4, -7, 25, 14, "#2d484b", 3),
          this.rect(0, -6, 17, 4, "#c0be8f", 1),
          this.rect(15, -3, 18, 6, "#617d72", 1),
          this.rect(30, -4, 4, 8, "#bcc9a5", 1),
          a.restore();
      if (e.phase === "telegraph") {
        let l = 0.55 + Math.sin(this.time * 18) * 0.25;
        if (((a.globalAlpha = l), e.type === "turret" || e.type === "drone")) {
          let o = r - (e.type === "turret" ? 25 : 12),
            h = e.aim;
          a.setLineDash([4, 9]),
            this.line(
              [
                [s, o],
                [s + Math.cos(h) * 175, o + Math.sin(h) * 175],
              ],
              "#fbc481",
              1,
            ),
            a.setLineDash([]);
        }
        this.polygon(
          [
            [s - 5, r - e.h - 15],
            [s + 5, r - e.h - 15],
            [s, r - e.h - 6],
          ],
          "#ffe0a1",
        ),
          (a.globalAlpha = 1);
      }
      if (e.flash > 0) {
        let l = { grunt: 3, shield: 8, turret: 6, runner: 3, drone: 3 }[e.type];
        this.rect(s - 16, r - e.h - 7, 32, 3, "#163b42"),
          this.rect(
            s - 16,
            r - e.h - 7,
            32 * Math.max(0, e.hp / l),
            3,
            "#f1cc91",
          );
      }
    }
    drawBoss(e, t, i) {
      let s = z(e.px, e.x, i) - t,
        r = e.y,
        a = this.ctx;
      if (e.hp <= 0) {
        this.ellipse(s, r + 1, 102, 7, "#17313966");
        for (let h = 0; h < 5; h++) {
          a.save(),
            a.translate(s - 69 + h * 33, r - 9 - (h === 2 ? 18 : (h % 2) * 5)),
            a.rotate((h % 2 ? 1 : -1) * (0.2 + h * 0.11)),
            this.rect(-22, -18, 43, 24, "#263f46", 4),
            this.rect(-19, -18, 37, 18, h % 2 ? "#8b8d6a" : "#627c71", 3),
            this.line(
              [
                [-15, -15],
                [13, -15],
              ],
              "#c2c09a",
              2,
            );
          for (let c = 0; c < 3; c++)
            this.rect(-9 + c * 7, -11, 3, 7, "#344f51", 1);
          a.restore();
        }
        this.line(
          [
            [s + 12, r - 22],
            [s + 49, r - 15],
            [s + 80, r - 22],
          ],
          "#718d83",
          5,
        ),
          this.rect(s - 63, r - 25, 51, 8, "#2e4a50", 2),
          this.rect(s - 67, r - 27, 6, 12, "#a1b1a0", 2),
          this.ellipse(s + 8, r - 28, 13, 10, "#293f43"),
          this.ellipse(s + 8, r - 28, 7, 5, "#738977");
        return;
      }
      this.ellipse(s, r + 2, 103, 9, "#17313955");
      let l =
        e.phase === "telegraph" && e.attack === "stomp"
          ? Math.sin(w(1 - e.timer, 0, 1) * 1.4) * 16
          : 0;
      for (let h of [-1, 1]) {
        this.line(
          [
            [s + h * 45, r - 70 - l],
            [s + h * 77, r - 40],
            [s + h * 89, r - 10],
          ],
          "#233c42",
          19,
        ),
          this.line(
            [
              [s + h * 45, r - 70 - l],
              [s + h * 77, r - 40],
            ],
            "#a69b78",
            12,
          ),
          this.line(
            [
              [s + h * 77, r - 40],
              [s + h * 89, r - 10],
            ],
            "#647b73",
            13,
          ),
          this.ellipse(s + h * 77, r - 40, 11, 11, "#c5be8c"),
          this.ellipse(s + h * 77, r - 40, 5, 5, "#445f5f"),
          this.line(
            [
              [s + h * 60, r - 62 - l],
              [s + h * 79, r - 18],
            ],
            "#233e43",
            6,
          ),
          this.line(
            [
              [s + h * 60, r - 62 - l],
              [s + h * 79, r - 18],
            ],
            "#b5c5b0",
            2,
          ),
          this.rect(s + h * 87 - 26, r - 14, 52, 14, "#3b5556", 5),
          this.rect(s + h * 87 - 23, r - 13, 46, 4, "#bbb893", 2);
        for (let c = 0; c < 5; c++)
          this.rect(s + h * 87 - 18 + c * 9, r - 4, 5, 3, "#243f45", 1);
      }
      a.save(), a.translate(s, r - l);
      let o = a.createLinearGradient(-40, -145, 45, -26);
      o.addColorStop(0, "#b6b28b"),
        o.addColorStop(0.42, "#808e77"),
        o.addColorStop(1, "#3e5b5b"),
        this.polygon(
          [
            [-75, -110],
            [-43, -142],
            [44, -139],
            [79, -102],
            [71, -53],
            [37, -26],
            [-39, -27],
            [-78, -58],
          ],
          e.flash ? "#d7c5a1" : o,
          "#243d42",
          4,
        ),
        this.polygon(
          [
            [-70, -108],
            [-39, -134],
            [38, -132],
            [64, -109],
          ],
          "#c0bd8b",
          "#566a5d",
          2,
        ),
        this.line(
          [
            [-39, -131],
            [30, -129],
          ],
          "#e3d7a2",
          3,
        );
      for (let h of [-1, 1]) {
        this.polygon(
          [
            [h * 42, -107],
            [h * 69, -91],
            [h * 58, -56],
            [h * 34, -48],
          ],
          "#516d65",
          "#324e4e",
          2,
        ),
          this.rect(h * 49 - 5, -83, 9, 23, "#b8b58d", 2);
        for (let c = 0; c < 3; c++)
          this.rect(h * 53 - 5, -119 + c * 5, 12, 2, "#344f51");
        for (let c = 0; c < 4; c++)
          this.line(
            [
              [h * 39, -99 + c * 7],
              [h * 61, -91 + c * 6],
            ],
            "#304e50",
            2,
          );
        for (let [c, f] of [
          [40, -122],
          [63, -87],
          [53, -53],
          [30, -35],
        ])
          this.ellipse(h * c, f, 2.1, 2.1, "#223f46"),
            this.ellipse(h * c - 0.4, f - 0.5, 0.9, 0.9, "#d3cba1");
      }
      this.rect(-18, -126, 37, 16, "#3a5455", 2);
      for (let h = 0; h < 6; h++)
        this.rect(-14 + h * 5, -123, 2, 10, "#849a85", 1);
      this.ellipse(0, -64, 34, 30, "#233f47"),
        this.ellipse(0, -64, 25, 22, "#546c64"),
        e.exposed
          ? (this.ellipse(
              0,
              -64,
              19 + Math.sin(this.time * 12) * 2,
              17,
              "#99efcf",
            ),
            this.ellipse(-3, -67, 9, 9, "#effde0"),
            this.line(
              [
                [-35, -66],
                [-22, -66],
              ],
              "#a8ffdd",
              2,
            ),
            this.line(
              [
                [23, -66],
                [35, -66],
              ],
              "#a8ffdd",
              2,
            ))
          : (this.polygon(
              [
                [-23, -82],
                [0, -88],
                [23, -82],
                [26, -53],
                [0, -42],
                [-25, -53],
              ],
              "#9b9a76",
              "#3c5555",
              2,
            ),
            this.line(
              [
                [-18, -78],
                [0, -70],
                [18, -78],
              ],
              "#d7c899",
              2,
            ),
            this.rect(-11, -64, 22, 4, "#edb672", 1));
      for (let h = 0; h < 2; h++) {
        let c = -53 + h * 42,
          f = -81 - h * 32;
        if (e.cannons[h] <= 0) {
          this.ellipse(c, f, 10, 10, "#29424a");
          continue;
        }
        this.rect(c - 37, f - 9, 55, 18, "#2e484d", 5),
          this.rect(c - 35, f - 8, 38, 5, "#c6bb8c", 2),
          this.rect(c - 46, f - 5, 16, 10, "#84988b", 1),
          this.rect(c - 47, f - 7, 5, 14, "#d1ca98", 2),
          this.ellipse(c + 10, f, 9, 10, "#8d9c85"),
          e.phase === "telegraph" &&
            e.attack === "fan" &&
            this.ellipse(c - 45, f, 5, 4, "#ffd593");
      }
      a.restore(),
        e.phase === "telegraph" &&
          e.attack === "stomp" &&
          ((a.globalAlpha = 0.35 + Math.sin(this.time * 20) * 0.15),
          this.rect(s - 220, r - 5, 440, 5, "#f2ba70"),
          (a.globalAlpha = 1));
    }
    drawPickup(e, t, i, s) {
      let r = this.ctx,
        a = z(e.px, e.x, s) - i,
        l = z(e.py, e.y, s) + Math.sin(this.time * 3 + e.id) * 3,
        o = e.type === "intel",
        h = e.type === "health",
        c = e.type === "spread" || e.type === "pulse",
        f = o ? "#f5dda3" : h ? "#a7efd1" : c ? "#aee7ee" : "#d6d79b";
      if(this.operation===3 && c)forkLight(r,a,l,true,this.time);
      r.save(),
        r.translate(a, l),
        r.rotate(o ? 0 : -0.08 + Math.sin(this.time * 2) * 0.06),
        this.rect(-15, -16, 30, 31, "#204752", 7),
        this.rect(-13, -14, 26, 27, "#38646a", 5),
        (r.strokeStyle = f),
        (r.lineWidth = 1.5),
        r.strokeRect(-11, -12, 22, 23),
        (r.fillStyle = f),
        (r.font = "800 18px system-ui"),
        (r.textAlign = "center"),
        (r.textBaseline = "middle"),
        o
          ? r.fillText(t.word.en[t.word.progress], 0, 1)
          : h
            ? (this.rect(-7, -2, 14, 5, f, 1), this.rect(-2, -7, 5, 14, f, 1))
            : c
              ? r.fillText(e.type === "spread" ? "S" : "P", 0, 0)
              : this.polygon(
                  [
                    [0, -7],
                    [5, 0],
                    [0, 7],
                    [-5, 0],
                  ],
                  f,
                ),
        r.restore(),
        c && this.operation!==3 &&
          ((r.font = "600 10px system-ui"),
          (r.textAlign = "center"),
          (r.fillStyle = "#d2eece"),
          r.fillText(
            e.type === "spread" ? "\u6563\u5C04" : "\u8109\u51B2",
            a,
            l + 28,
          ));
    }
    drawBullet(e, t, i) {
      let s = z(e.px, e.x, i) - t,
        r = z(e.py, e.y, i),
        a = this.ctx;
      if (e.kind === "grenade")
        a.save(),
          a.translate(s, r),
          a.rotate(this.time * 10),
          this.rect(-5, -6, 10, 12, "#4b796a", 3),
          this.rect(-3, -7, 6, 3, "#e0d49d", 1),
          this.rect(-2, -2, 4, 4, "#f8bc79", 1),
          a.restore();
      else if (e.kind === "wave")
        this.polygon(
          [
            [s - 18, r + 9],
            [s - 12, r - 9],
            [s - 2, r - 20],
            [s + 6, r - 9],
            [s + 15, r + 8],
          ],
          "#d9d8a7a0",
          "#fff0bc",
          2,
        );
      else if (e.owner === "enemy")
        this.ellipse(s, r, 7, 7, "#602f3966"),
          this.ellipse(s, r, 5.2, 5.2, "#e2855f"),
          this.ellipse(s - 1, r - 1, 2.8, 2.8, "#fff0c2");
      else {
        let l = e.kind === "pulse" ? "#95f4e8" : "#ffeeaf";
        this.line(
          [
            [s - e.vx * 0.02, r - e.vy * 0.02],
            [s, r],
          ],
          l + "40",
          6,
        ),
          this.line(
            [
              [s - e.vx * 0.013, r - e.vy * 0.013],
              [s, r],
            ],
            l,
            e.kind === "pulse" ? 3.8 : 2.5,
          ),
          this.ellipse(s, r, 2.5, 2.5, "#fffce5");
      }
    }
    drawMortar(e, t) {
      let i = e.x - t,
        s = 1 - e.time / e.max,
        r = this.ctx;
      if (
        ((r.globalAlpha = 0.4 + Math.sin(this.time * 20) * 0.15),
        this.ellipse(i, e.y, 49, 8, "#e8a37466"),
        this.line(
          [
            [i - 28, e.y - 3],
            [i + 28, e.y - 3],
          ],
          "#ffd094",
          2,
        ),
        this.line(
          [
            [i, e.y - 13],
            [i, e.y + 3],
          ],
          "#ffd094",
          2,
        ),
        (r.globalAlpha = 1),
        s > 0.55)
      ) {
        let a = z(-80, e.y, (s - 0.55) / 0.45);
        this.line(
          [
            [i - 5, a - 35],
            [i, a],
          ],
          "#ffd399",
          3,
        ),
          this.ellipse(i, a, 5, 9, "#fff1b7");
      }
    }
    drawBeacon(e, t, i) {
      if (e < -60 || e > this.width + 60) return;
      this.rect(e - 14, t - 8, 28, 8, "#314f51", 2),
        this.rect(e - 5, t - 57, 10, 49, "#698577", 3),
        this.rect(e - 15, t - 61, 30, 20, "#294c54", 4),
        this.rect(e - 12, t - 58, 24, 14, i ? "#9ae9bd" : "#d9d7a2", 3),
        this.line(
          [
            [e - 4, t - 66],
            [e - 4, t - 76],
          ],
          "#b1c6a6",
          2,
        );
      let s = this.ctx;
      (s.font = "600 10px system-ui"),
        (s.textAlign = "center"),
        (s.fillStyle = "#e1eacb"),
        s.fillText(
          i ? "\u5DF2\u8BB0\u5F55" : "\u8865\u7ED9 \xB7 \u5B58\u6863",
          e,
          t - 84,
        );
    }
    drawExit(e, t, i) {
      if (e < -100 || e > this.width + 100) return;
      for (let r of [-1, 1])
        this.rect(e + r * 34 - 7, t - 115, 14, 115, "#3d625f", 3),
          this.rect(
            e + r * 34 - 3,
            t - 109,
            6,
            100,
            i ? "#9ff5cf" : "#879a7b",
            2,
          );
      this.rect(e - 41, t - 123, 82, 13, "#799888", 3);
      let s = this.ctx;
      (s.font = "700 11px system-ui"),
        (s.textAlign = "center"),
        (s.fillStyle = "#d9efce"),
        s.fillText(
          i ? "\u64A4\u79BB\u70B9 \u2192" : "\u4FE1\u53F7\u5C01\u9501",
          e,
          t - 140,
        ),
        i &&
          ((s.globalAlpha = 0.13 + Math.sin(this.time * 3) * 0.035),
          this.rect(e - 30, t - 110, 60, 110, "#b3ffdb"),
          (s.globalAlpha = 1));
    }
  };
function vt(n, e, t) {
  if (!n) return null;
  let i = 1 / 0;
  for (let s of n.terrain)
    e > s.x && e < s.x + s.w && s.y >= t - 2 && s.y < i && (i = s.y);
  for (let s of n.props) {
    let r = s.y - s.h;
    s.hp > 0 &&
      e > s.x - s.w / 2 &&
      e < s.x + s.w / 2 &&
      r >= t - 2 &&
      r < i &&
      (i = r);
  }
  return Number.isFinite(i) ? i : null;
}
var Se = class {
  constructor() {
    (this.ctx = null),
      (this.timer = null),
      (this.voices = new Map()),
      (this.step = 0),
      (this.intense = !1);
    try {
      this.muted =
        rangerCapPreviewStore.getItem(
          "qa-ranger-gate-timing-20261120-r1:qa-ranger-crouch-throw-20261024-r2-muted",
        ) === "1";
    } catch {
      this.muted = !1;
    }
    (this.last = {}), (this.running = !1), (this.generation = 0);
  }
  async unlock() {
    if (!this.ctx) {
      let e = window.AudioContext || window.webkitAudioContext;
      if (!e) return;
      (this.ctx = new e()),
        (this.master = this.ctx.createGain()),
        (this.music = this.ctx.createGain()),
        (this.effects = this.ctx.createGain());
      let t = this.ctx.createDynamicsCompressor();
      (t.threshold.value = -19),
        (t.ratio.value = 4),
        (this.master.gain.value = 0.5),
        (this.music.gain.value = 0.26),
        (this.effects.gain.value = 0.65),
        this.music.connect(this.master),
        this.effects.connect(this.master),
        this.master.connect(t),
        t.connect(this.ctx.destination),
        (this.noise = this.ctx.createBuffer(
          1,
          this.ctx.sampleRate,
          this.ctx.sampleRate,
        ));
      let i = this.noise.getChannelData(0),
        s = 917;
      for (let r = 0; r < i.length; r++)
        (s = Math.imul(s, 16807) >>> 0), (i[r] = (s / 4294967296) * 2 - 1);
    }
    !this.muted &&
      this.ctx.state === "suspended" &&
      (await this.ctx.resume().catch(() => {}));
  }
  track(e, t) {
    this.voices.set(e, t),
      (e.onended = () => {
        for (let i of [e, ...t]) i.disconnect();
        this.voices.delete(e);
      });
  }
  tone(e, t, i, s, r = "triangle", a = this.music, l = null) {
    if (!this.ctx || this.muted || this.voices.size > 60) return;
    let o = this.ctx.createOscillator(),
      h = this.ctx.createGain();
    (o.type = r),
      o.frequency.setValueAtTime(e, t),
      l && o.frequency.exponentialRampToValueAtTime(Math.max(20, l), t + i),
      h.gain.setValueAtTime(1e-4, t),
      h.gain.linearRampToValueAtTime(s, t + 0.007),
      h.gain.exponentialRampToValueAtTime(1e-4, t + i),
      o.connect(h),
      h.connect(a),
      this.track(o, [h]),
      o.start(t),
      o.stop(t + i + 0.015);
  }
  hiss(e, t, i, s = 1800, r = !1) {
    if (!this.ctx || this.muted || this.voices.size > 60) return;
    let a = this.ctx.createBufferSource(),
      l = this.ctx.createBiquadFilter(),
      o = this.ctx.createGain();
    (a.buffer = this.noise),
      (l.type = r ? "highpass" : "bandpass"),
      (l.frequency.value = s),
      o.gain.setValueAtTime(i, e),
      o.gain.exponentialRampToValueAtTime(1e-4, e + t),
      a.connect(l),
      l.connect(o),
      o.connect(this.effects),
      this.track(a, [l, o]),
      a.start(e),
      a.stop(e + t + 0.01);
  }
  schedule() {
    if (!this.ctx || !this.running || this.muted) return;
    let e = this.ctx,
      t = 60 / (this.intense ? 144 : 126) / 4;
    for (
      this.next < e.currentTime - 0.1 && (this.next = e.currentTime + 0.03);
      this.next < e.currentTime + 0.12;

    ) {
      let i = this.step,
        s = i % 16,
        r = Math.floor(i / 16) % 32,
        l = [45, 45, 48, 48, 41, 41, 43, 43][Math.floor(r / 4)],
        o = (f) => 440 * 2 ** ((f - 69) / 12);
      (s % 4 === 0 || (this.intense && s === 10)) &&
        this.tone(o(l - 12), this.next, t * 2.8, 0.3, "triangle"),
        (s === 0 || s === 8 || (this.intense && s === 11)) &&
          this.tone(125, this.next, 0.14, 0.3, "sine", this.music, 42),
        (s === 4 || s === 12) &&
          (this.hiss(this.next, 0.09, 0.09, 1800),
          this.tone(175, this.next, 0.08, 0.07, "triangle")),
        s % 2 === 0 && this.hiss(this.next, 0.035, 0.025, 6900, !0);
      let h = [0, 7, 12, 15, 19, 15, 12, 7];
      s % 2 === 1 &&
        r % 8 >= 2 &&
        this.tone(
          o(l + 12 + h[Math.floor(s / 2)]),
          this.next,
          t * 2.2,
          0.08,
          "triangle",
        );
      let c = [
        [12, null, 15, 19, null, 17, 15, 12],
        [10, 12, null, 7, 10, null, 12, null],
        [19, null, 22, 19, 17, null, 15, 17],
        [12, null, 10, 7, null, 10, 12, null],
      ];
      if (s % 2 === 0 && r % 8 < 6) {
        let f = c[Math.floor(r / 8)][s / 2];
        f !== null &&
          (this.tone(o(l + f), this.next, t * 3.1, 0.14, "triangle"),
          this.tone(o(l + f + 12), this.next, t * 1.8, 0.025, "sine"));
      }
      if (s === 0)
        for (let f of [0, 7, 15])
          this.tone(o(l + f), this.next, t * 15, 0.025, "sine");
      (this.next += t), this.step++;
    }
  }
  async start() {
    let e = ++this.generation;
    (this.running = !0),
      await this.unlock(),
      !(e !== this.generation || !this.running) &&
        (!this.ctx ||
          this.muted ||
          this.timer ||
          ((this.next = this.ctx.currentTime + 0.04),
          this.schedule(),
          (this.timer = setInterval(() => this.schedule(), 40))));
  }
  pause() {
    this.generation++,
      (this.running = !1),
      this.timer && clearInterval(this.timer),
      (this.timer = null);
    for (let [e, t] of this.voices) {
      try {
        e.stop();
      } catch {}
      e.disconnect();
      for (let i of t) i.disconnect();
    }
    this.voices.clear(), this.ctx?.suspend().catch(() => {});
  }
  async setMuted(e) {
    this.muted = e;
    try {
      rangerCapPreviewStore.setItem(
        "qa-ranger-gate-timing-20261120-r1:qa-ranger-crouch-throw-20261024-r2-muted",
        e ? "1" : "0",
      );
    } catch {}
    if (e) {
      let t = this.running;
      this.pause(), (this.running = t);
    } else this.running && (await this.start());
  }
  sound(e, t = {}) {
    if (!this.ctx || this.muted || this.ctx.state !== "running") return;
    let i = this.ctx.currentTime,
      s = ["hit", "block", "enemyShot", "kill"].includes(e) ? 0.055 : 0;
    if (i - (this.last[e] ?? -1) < s) return;
    this.last[e] = i;
    let r = (a, l, o, h = "triangle", c = null, f = 0) =>
      this.tone(a, i + f, l, o, h, this.effects, c);
    e === "shot"
      ? (r(t.weapon === "pulse" ? 720 : 230, 0.07, 0.12, "sawtooth", 85),
        this.hiss(i, 0.035, 0.13, 2300))
      : e === "jump"
        ? r(190, 0.14, 0.09, "triangle", 420)
        : e === "land"
          ? this.hiss(i, 0.065, 0.11, 280)
          : e === "drop"
            ? r(260, 0.09, 0.05, "triangle", 140)
            : e === "roll"
              ? this.hiss(i, 0.12, 0.12, 850)
              : e === "hit"
                ? (r(260, 0.045, 0.1, "square", 95),
                  this.hiss(i, 0.045, 0.1, 2500))
                : e === "block"
                  ? r(960, 0.065, 0.05, "sine", 560)
                  : e === "kill"
                    ? (r(110, 0.16, 0.13, "triangle", 40),
                      this.hiss(i, 0.12, 0.17, 900))
                    : e === "explode" || e === "slam" || e === "bossDown"
                      ? (r(95, 0.32, 0.23, "sine", 24),
                        this.hiss(i, 0.33, 0.3, 700))
                      : e === "enemyShot"
                        ? r(190, 0.09, 0.045, "square", 95)
                        : e === "hurt"
                          ? (r(145, 0.24, 0.12, "sawtooth", 60),
                            this.hiss(i, 0.13, 0.15, 1200))
                          : e === "letter" || e === "energy"
                            ? (r(660, 0.1, 0.08, "sine"),
                              r(990, 0.13, 0.045, "sine", null, 0.045))
                            : [
                                  "health",
                                  "weapon",
                                  "checkpoint",
                                  "word",
                                  "win",
                                  "contract",
                                ].includes(e)
                              ? (e === "word" || e === "win"
                                  ? [523.25, 659.25, 783.99, 1046.5]
                                  : [440, 660, 880]
                                ).forEach((l, o) =>
                                  r(l, 0.25, 0.09, "triangle", null, o * 0.085),
                                )
                              : e === "warning"
                                ? (r(330, 0.11, 0.06, "sine"),
                                  r(330, 0.11, 0.06, "sine", null, 0.2))
                                : e === "throw"
                                  ? r(360, 0.12, 0.075, "triangle", 180)
                                  : e === "stomp" &&
                                    r(110, 0.14, 0.15, "triangle", 60);
  }
  async destroy() {
    this.pause(),
      this.ctx && (await this.ctx.close().catch(() => {})),
      (this.ctx = null);
  }
};
var at = ["jump", "fire", "grenade", "roll"],
  Ce = class {
    constructor() {
      (this.held = {}), (this.pending = new Map());
    }
    update(e) {
      for (let t of at) {
        let i = !!e[t];
        i &&
          !this.held[t] &&
          this.pending.set(t, { down: e.y > 0.5, aim: e.aim, x: e.x }),
          t === "fire" &&
            i &&
            this.pending.has(t) &&
            (this.pending.get(t).aim = e.aim),
          (this.held[t] = i);
      }
    }
    consume(e) {
      this.update(e);
      let t = { ...e };
      (t.dropPressed = !!this.pending.get("jump")?.down),
        this.pending.has("grenade") &&
          (t.grenadeDownPressed = this.pending.get("grenade").down),
        this.pending.has("roll") &&
          (t.rollAxisPressed = this.pending.get("roll").x);
      let i = this.pending.get("fire")?.aim;
      !e.fire && Number.isFinite(i) && (t.aim = i);
      for (let s of at) {
        let r = this.pending.has(s);
        (t[s] = !!e[s] || r), (t[`${s}Pressed`] = r);
      }
      return this.pending.clear(), t;
    }
    clear() {
      (this.held = {}), this.pending.clear();
    }
  };
function nt(n, e, t) {
  let i = e.x + t,
    s = le(n),
    r = i < n.x ? -1 : 1;
  if (r !== n.face) {
    let a = le({ ...n, face: r }),
      l = Math.atan2(e.y - a.y, i - a.x);
    Math.abs(Math.cos(l)) > 0.15 && (s = a);
  }
  return Math.atan2(e.y - s.y, i - s.x);
}
function ot(n) {
  if (
    n.defaultPrevented ||
    n.isComposing ||
    n.keyCode === 229 ||
    n.ctrlKey ||
    n.metaKey ||
    n.altKey
  )
    return "ignore";
  let e = n.composedPath?.()[0] || n.target;
  return e?.isContentEditable ||
    /^(INPUT|TEXTAREA|SELECT|OPTION)$/.test(e?.tagName || "") ||
    e?.closest?.(
      'input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="textbox"], [role="combobox"], [role="listbox"], [role="slider"], [role="spinbutton"]',
    )
    ? "ignore"
    : /^(BUTTON|A|SUMMARY)$/.test(e?.tagName || "") ||
        e?.closest?.(
          'button, a, summary, [role="button"], [role="link"], [role="checkbox"], [role="radio"], [role="switch"], [role="tab"], [role="menuitem"]',
        )
      ? "control"
      : "game";
}
var p = (n) => document.getElementById(n),
  wt = p("retry-warning").textContent,
  j = p("game"),
  S = new ke(j),
  C = new Se(),
  Ee = matchMedia("(pointer: coarse)"),
  H = 1,
  We = () =>
    H === 0.75
      ? "75%\u6218\u672F\u6162\u7EC3 \xB7 \u4E0D\u8BA1\u7EAA\u5F55"
      : "100%\u539F\u901F \xB7 \u4E0D\u8BA1\u7EAA\u5F55",
  R = 3,
  ie = "normal",
  Ne = !1,
  d = new X({ stage: 3 }),
  M = "menu",
  B = 0,
  ce = 0,
  te = 0,
  lt = 0,
  je = 0,
  Le = "",
  $e = "",
  Re = 0,
  pe = null,
  _ = new we(),
  Te = new Set(),
  b = { x: 0, y: 0, jump: !1, fire: !1, grenade: !1, roll: !1, aim: null },
  Fe = new Map(),
  De = new Ce(),
  P = { down: !1, x: 0, y: 0, pointerId: null },
  K = null,
  q = null,
  Be = null,
  Mt = {
    rifle: "\u7A81\u51FB\u6B65\u67AA",
    spread: "\u6563\u5C04 \xB7 S",
    pulse: "\u8109\u51B2 \xB7 P",
  };
function y(n, e) {
  p(n).textContent !== String(e) && (p(n).textContent = e);
}
function F() {
  Te.clear(),
    Object.assign(b, {
      x: 0,
      y: 0,
      jump: !1,
      fire: !1,
      grenade: !1,
      roll: !1,
      aim: null,
    }),
    (P.down = !1),
    (P.pointerId = null),
    De.clear(),
    d?.player && (d.player.rollBuffer = 0),
    (K = q = null),
    (p("joy-knob").style.transform = "");
  for (let n of Fe.values()) n.clear();
  document
    .querySelectorAll("#touch-controls .active")
    .forEach((n) => n.classList.remove("active"));
}
function ht() {
  let n = (...t) => t.some((i) => Te.has(i)),
    e = {
      x:
        (n("KeyD", "ArrowRight") ? 1 : 0) - (n("KeyA", "ArrowLeft") ? 1 : 0) ||
        b.x,
      y:
        (n("KeyS", "ArrowDown") ? 1 : 0) - (n("KeyW", "ArrowUp") ? 1 : 0) ||
        b.y,
      jump: n("Space", "KeyK", "KeyZ") || b.jump,
      fire: n("KeyJ", "KeyX") || b.fire || P.down,
      grenade: n("KeyL", "KeyC") || b.grenade,
      roll: n("ShiftLeft", "ShiftRight") || b.roll,
      cannonFocus: n("KeyI") && !P.down && !Number.isFinite(b.aim),
    };
  return (
    Number.isFinite(b.aim)
      ? (e.aim = b.aim)
      : P.down && (e.aim = nt(d.player, P, d.camera)),
    e
  );
}
function N() {
  De.update(ht());
}
function fe(n) {
  (M = n),
    y(
      "mission-footer",
      (d.encounter === "radio"
        ? "呼援哨点"
        : W[((d.stage % W.length) + W.length) % W.length].name) +
        " / WORD RANGER",
    ),
    syncGrenadeReceipt(d, n),
    (p("menu").hidden = n !== "menu"),
    (p("pause-screen").hidden = n !== "paused"),
    (p("result-screen").hidden = n !== "result"),
    p("app").classList.toggle("playing", n !== "menu"),
    (p("hud").hidden = n === "menu"),
    n !== "playing" &&
      (p("ground-supply-btn").hidden = p("freight-arm").hidden = !0),
    (p("word-strip").hidden = n === "menu"),
    (p("touch-controls").hidden = !Ee.matches || n !== "playing"),
    n === "menu" &&
      ((p("notice").hidden = p("combo").hidden = p("boss-hud").hidden = !0),
      (p("field-contract").hidden = !0)),
    S.resize(),
    (d.viewW = S.width),
    S.render(d, 1);
}
function ct(n, e) {
  return Ye(n, e);
}
function Oe() {
  return A(p("tactical-choice").value).id;
}
function dt(n, e, t) {
  let i = A(e);
  return `${i.id === "normal" ? "" : i.label + " \xB7 "}${n ? "\u53CC\u629B\u5B9E\u9A8C" : "\u539F\u5F27\u7EBF"}\u6700\u4F73 ${t} \xB7 ${i.id === "normal" ? "\u4E24\u6A21\u5F0F\u72EC\u7ACB" : "\u4E0E\u5E38\u89C4\u53CA\u5176\u4ED6\u4E13\u7CBE\u72EC\u7ACB"}`;
}
function kt() {
  let n = A(Oe());
  y(
    "tactical-description",
    n.id === "normal"
      ? "\u4FDD\u7559\u539F\u4E09\u76EE\u6807\uFF1A\u7FFB\u6EDA\u907F\u5F39\u6216\u8E29\u51FB 1 \u6B21\u30014 \u8FDE\u51FB\u30011 \u8BCD\u6838\u3002"
      : `${n.goal} \u2192 \u751F\u547D +1\uFF08\u6EE1\u8840\u4E0D\u589E\uFF09\uFF0B${n.badge}\u3002${n.tip}\u3002\u53E6\u4E24\u76EE\u6807\u4E0D\u53D8\uFF0C\u5FBD\u8BB0\u4E0D\u52A0\u6570\u503C\uFF1B\u91CD\u8BD5\u4FDD\u7559\u8FDB\u5EA6\uFF0C\u6210\u7EE9\u72EC\u7ACB\u3002${n.id === "stomp" ? "\u91CD\u8BD5\u4E0D\u4F1A\u590D\u6D3B\u5DF2\u8D8A\u8FC7\u8865\u7ED9\u7684\u654C\u4EBA\uFF0C\u5B9C\u524D\u6BB5\u5B8C\u6210\u3002" : ""}`,
  ),
    se();
}
function se() {
  let n = p("short-throw").checked,
    e = Oe();
  y(
    "operation-record",
    Je(
      me({
        stage: R,
        difficulty: ie,
        shortThrow: n,
        contract: { specialization: e },
      }),
      void 0,
      e,
    ),
  );
  try {
    let t = Number(rangerCapPreviewStore.getItem(ct(n, e)) || 0);
    y("best-score", dt(n, e, Number.isFinite(t) ? t.toLocaleString() : "0"));
  } catch {
    y(
      "best-score",
      "\u672C\u5730\u8BB0\u5F55\u6682\u4E0D\u53EF\u7528 \xB7 \u672C\u6B21\u6E38\u73A9\u4E0D\u53D7\u5F71\u54CD",
    );
  }
}
function St() {
  let n = window.PROJECT_VOCAB || {};
  return (
    ie === "hard"
      ? ["medium", "hard"]
      : ie === "easy"
        ? ["easy"]
        : ["easy", "medium"]
  )
    .flatMap((t) => n[t] || [])
    .filter((t) => /^[a-z]{3,8}$/i.test(t.en));
}
function J(n = null, e = p("short-throw").checked, t = Oe()) {
  (p("radio-stepup").hidden = p("radio-stepup").disabled = !0),
    cancelAnimationFrame(B),
    clearTimeout(pe),
    C.pause(),
    F(),
    n?.encounter !== "radio" && (H = 1),
    (d =
      n ||
      new X({
        seed: 47 + R * 193,
        stage: R,
        difficulty: ie,
        shortThrow: e,
        specialization: t,
        words: St(),
        width: S.width,
      })),
    _.reset(),
    (Le = $e = ""),
    (Re = 0),
    (je = 0),
    S.setWorld(d),
    fe("playing"),
    Xe(),
    (C.intense = !1),
    (C.step = 0),
    C.start(),
    d.encounter === "radio"
      ? $(
          "\u547C\u63F4\u54E8\u70B9 \xB7 \u72EC\u7ACB\u77ED\u5C40",
          "\u547C\u63F4\u4E2D\u547D\u4E2D\u53EF\u4E89\u53D6\u65F6\u95F4\uFF0C\u6700\u591A\u5EF6\u540E1.4\u79D2\uFF1B\u53D1\u51FA\u524D\u51FB\u7834\u624D\u53D6\u6D88\u3002\u5148\u6E05\u5730\u9762\u4E14\u70AE\u54E8\u5B58\u6D3B\u53EF\u5F97\u4E00\u6B21\u8865\u7ED9\uFF0C\u6E05\u573A\u540E\u5411\u53F3\u64A4\u79BB\u3002",
          5,
        )
      : $(
          d.contract.specialization
            ? A(d.contract.specialization).label +
                " \xB7 \u884C\u52A8\u5F00\u59CB"
            : "\u884C\u52A8\u5F00\u59CB",
          Ee.matches
            ? "\u5DE6\u624B\u79FB\u52A8\uFF0C\u53F3\u624B\u5C04\u51FB\uFF1B\u62D6\u52A8\u5C04\u51FB\u952E\u53EF\u7784\u51C6"
            : "\u6309\u4F4F J \u5C04\u51FB \xB7 \u7A7A\u683C\u77ED\u6309\u5C0F\u8DF3\uFF0C\u957F\u6309\u9AD8\u8DF3",
          5,
        ),
    j.focus({ preventScroll: !0 }),
    (te = 0),
    (ce = 0),
    (B = requestAnimationFrame(He));
}
function re() {
  if (M !== "playing") return;
  cancelAnimationFrame(B), (B = 0), C.pause(), F(), fe("paused");
  let n = A(d.contract.specialization);
  (p("tactical-pause").hidden = n.id === "normal"),
    y(
      "tactical-pause",
      `${n.label} \xB7 ${n.goal}\uFF1B\u5F53\u524D ${Math.min(d.contract.goals()[0].value, 2)}/2\u3002\u91CD\u8BD5\u4FDD\u7559\u672C\u5C40\u4E13\u7CBE\u4E0E\u771F\u5B9E\u52A8\u4F5C\u8FDB\u5EA6\uFF0C\u5DF2\u9886\u76EE\u6807\u5956\u52B1\u4E0D\u91CD\u53D1\u3002\u8FD4\u56DE\u884C\u52A8\u9009\u62E9\u624D\u53EF\u66F4\u6362\u3002${ye(d)}${n.id === "roll" && _.detail(d) ? " " + _.detail(d) : ""}`,
    ),
    d.encounter === "radio" &&
      ((p("tactical-pause").hidden = !1),
      y(
        "tactical-pause",
        he(d).join("\u3002") +
          "\u3002" +
          We() +
          "\uFF0C\u91CD\u8BD5\u4FDD\u6301\u901F\u5EA6\uFF0C\u5012\u8BA1\u65F6\u4E3A\u573A\u666F\u79D2\u3002",
      )),
    y(
      "retry-warning",
      d.encounter === "radio"
        ? "\u72EC\u7ACB\u547C\u63F4\u54E8\u70B9\uFF1A\u91CD\u8BD5\u91CD\u65B0\u5F00\u59CB\u6574\u4E2A\u77ED\u5C40\uFF0C\u547C\u63F4\u4E0E\u8D44\u6E90\u91CD\u7F6E\u3002\u6682\u505C\u4E0D\u8D70\u8BA1\u65F6\uFF1B\u672C\u5C40\u8BCD\u6838\u548C\u6218\u672F\u8865\u7ED9\u4ECD\u751F\u6548\uFF0C\u4F46\u4E0D\u8BFB\u53D6\u6216\u4FDD\u5B58\u666E\u901A\u6210\u7EE9\u3001\u5FBD\u7AE0\u4E0E\u8BCD\u6C47\u8FDB\u5EA6\u3002\u8FD4\u56DE\u83DC\u5355\u4FDD\u7559\u539F\u884C\u52A8\u9009\u62E9\u3002"
        : wt,
    ),
    p("resume-btn").focus({ preventScroll: !0 });
}
function pt() {
  M === "paused" &&
    (F(),
    fe("playing"),
    C.start(),
    j.focus({ preventScroll: !0 }),
    (ce = 0),
    (te = 0),
    (B = requestAnimationFrame(He)));
}
function Ct() {
  (p("radio-stepup").hidden = p("radio-stepup").disabled = !0),
    (H = 1),
    cancelAnimationFrame(B),
    (B = 0),
    clearTimeout(pe),
    C.pause(),
    F(),
    (R %= W.length),
    se(),
    document.querySelectorAll("#operation-select button").forEach((n) => {
      let e = Number(n.dataset.stage) === R;
      n.classList.toggle("selected", e),
        n.setAttribute("aria-pressed", String(e));
    }),
    y("operation-title", W[R].name),
    y("operation-brief", R === 3 ? forkBrief : W[R].subtitle),
    _.reset(),
    (d = new X({ stage: R, width: S.width })),
    S.setWorld(d),
    fe("menu"),
    p("start-btn").focus({ preventScroll: !0 });
}
function $(n, e, t = 2.8) {
  y("notice-label", n),
    y("notice-text", e),
    (p("notice").hidden = !1),
    (je = d.time + t);
}
function Ae(n) {
  let e = p("word-echo");
  e.textContent = n;
  let t = w(((d.player.x - d.camera) / S.width) * 100, 6, 80);
  (e.style.left = t + "%"),
    (e.style.top = w(((d.player.y - 105) / L) * 100, 19, 74) + "%"),
    e.getAnimations().forEach((i) => i.cancel()),
    e.animate(
      [
        { opacity: 0, transform: "translateY(6px) scale(.88)" },
        { opacity: 1, transform: "translateY(0) scale(1)", offset: 0.22 },
        { opacity: 1, offset: 0.65 },
        { opacity: 0, transform: "translateY(-20px)" },
      ],
      { duration: 800, easing: "ease-out" },
    );
}
function wordCoreLabel(n) {
  return `词核充能 · ${n.hpGain > 0 ? `生命 +${n.hpGain}` : "生命已满"} / ${n.grenadeGain > 0 ? `手雷 +${n.grenadeGain}` : "手雷已满"}`;
}
function isWordCoreObjective(n) {
  return (
    n?.type === "contract" &&
    n.label === "完成 1 个词核" &&
    n.reward === "得分 +250" &&
    !n.badge
  );
}
function At() {
  let sharedContract = null,
    sharedWord = null;
  for (const [index, n] of d.events.entries()) {
    if ((C.sound(n.type, n), n.type.startsWith("radio"))) {
      // Avoid caching a directional/clock snapshot in the central notice. The
      // persistent HUD and gate canvas are the sole source for live gate phases.
      if (
        n.type === "radioGroundSupply" ||
        n.type === "radioSent" ||
        n.type === "radioArrived"
      )
        continue;
      const radioNow = "实时呼援状态见左上角";
      if (n.type === "radioSuppressed")
        $("命中压制 · 呼援延后0.35秒", radioNow, 3);
      else if (n.type === "radioCalling") $("炮哨开始呼援", radioNow, 3);
      else if (
        (n.type === "radioInterrupted" && d.radio.phase === "interrupted") ||
        (n.type === "radioClear" && d.radio.clear)
      ) {
        let [e, t] = he(d);
        $(e, t, n.type === "radioClear" ? 12 : 3);
      }
      continue;
    }
    if (n.type === "forkWard") {
      C.sound("energy", n);
      $("下层护盾", "可抵 1 点伤害 · 不防坠落", 1.8);
      continue;
    }
    if (n.type === "forkBlock") {
      C.sound("block", n);
      $("护盾破裂", "抵掉 1 点伤害", 1.4);
      continue;
    }
    if (n.type === "freightUnload") {
      $("脉冲截断扇射", "耗 8 秒 · 核心现在暴露", 4);
      continue;
    }
    if (n.type === "contract") {
      if (n === sharedContract) {
        $(
          wordCoreLabel(sharedWord),
          `${sharedWord.en} · ${sharedWord.zh} ｜ 战术目标达成 +250 分`,
          4,
        );
        sharedContract = null;
        sharedWord = null;
        continue;
      }
      let e = d.encounter !== "radio" && n.badge ? Ge(d, n) : !1;
      $(
        "\u6218\u672F\u76EE\u6807\u8FBE\u6210 \xB7 " + n.reward,
        n.label +
          (n.badge
            ? e
              ? " \xB7 " + n.badge + "\u5DF2\u4FDD\u5B58"
              : " \xB7 \u672C\u5C40\u8FBE\u6210" +
                n.badge +
                "\uFF08\u672C\u5730\u4FDD\u5B58\u5931\u8D25\uFF09"
            : ""),
        3,
      );
    } else
      n.type === "evade"
        ? Ae(
            d.contract.specialization === "roll"
              ? `\u907F\u5F39 ${Math.min(d.contract.evades, 2)}/2`
              : "EVADE",
          )
        : n.type === "stomp" && d.contract.specialization === "stomp"
          ? Ae(
              `\u4E0D\u540C\u654C\u4EBA ${Math.min(d.contract.stompIds.size, 2)}/2`,
            )
          : n.type === "letter"
            ? Ae(n.letter)
            : n.type === "word"
              ? (() => {
                  Ae(n.en);
                  for (
                    let i = index + 1;
                    d.events[i]?.type === "contract";
                    i++
                  ) {
                    if (isWordCoreObjective(d.events[i])) {
                      sharedContract = d.events[i];
                      sharedWord = n;
                      return;
                    }
                  }
                  $(wordCoreLabel(n), `${n.en}  ·  ${n.zh}`, 4);
                })()
              : n.type === "weapon"
                ? $(
                    "\u6B66\u5668\u8865\u7ED9 \xB7 35 \u79D2",
                    n.weapon === "spread"
                      ? "S \u6563\u5C04\u5F39 \xB7 \u8986\u76D6\u66F4\u5BBD\u7684\u89D2\u5EA6"
                      : "P \u8109\u51B2\u5F39 \xB7 \u53EF\u4EE5\u7A7F\u900F\u76FE\u724C",
                    3,
                  )
                : n.type === "checkpoint"
                  ? $(
                      "\u8865\u7ED9\u70B9\u5DF2\u8BB0\u5F55",
                      "\u751F\u547D\u4E0E\u624B\u96F7\u5DF2\u8865\u5145\uFF1B\u5DF2\u8BB0\u5F55\u5F53\u524D\u8BCD\u524D\u7F00\u3002\u91CD\u8BD5\u56DE\u9000\u8865\u7ED9\u540E\u65B0\u589E\u5B57\u6BCD\uFF0C\u5F97\u5206\u91CD\u7B97\u3002",
                      3.2,
                    )
                  : n.type === "boss"
                    ? ((C.intense = !0),
                      $(
                        "\u4FE1\u53F7\u6838\u5FC3 \xB7 \u91CD\u88C5\u5B88\u536B",
                        "\u5148\u770B\u653B\u51FB\u9884\u5146\uFF0C\u6838\u5FC3\u53D1\u4EAE\u65F6\u96C6\u4E2D\u5C04\u51FB",
                        4,
                      ))
                    : n.type === "bossDown"
                      ? ((C.intense = !1),
                        $(
                          "\u5C01\u9501\u89E3\u9664",
                          "\u5411\u53F3\u62B5\u8FBE\u64A4\u79BB\u70B9 \u2192",
                          12,
                        ))
                      : n.type === "coreBreak"
                        ? $(
                            "\u4E00\u7EC4\u80FD\u91CF\u9501\u5DF2\u51FB\u7834",
                            "\u62A4\u7532\u91CD\u65B0\u95ED\u5408 \xB7 \u51C6\u5907\u95EA\u907F\u4E0B\u4E00\u8F6E\u653B\u51FB",
                            2,
                          )
                        : n.type === "rescue" &&
                          $(
                            "\u5B89\u5168\u7EF3\u56DE\u6536 \xB7 \u751F\u547D -1",
                            "\u63D0\u524D\u8D77\u8DF3\uFF1B\u957F\u6309\u8DF3\u8DC3\u53EF\u4EE5\u8DE8\u5F97\u66F4\u8FDC",
                            3,
                          );
  }
}
function ft() {
  let n = d.player,
    e = d.contract.specialization === "roll" ? _.current(d) : null,
    t = qe(n);
  y("roll-ready", t.text + (e ? " \xB7 " + e.short : "")),
    y("roll-touch-state", t.short),
    (p("roll-touch").dataset.rollState = t.state),
    p("roll-touch").setAttribute(
      "aria-label",
      `\u7FFB\u6EDA\uFF1A${t.text}\u3002\u6309\u4F4F\u4E0D\u8FDE\u6EDA`,
    ),
    (p("roll-touch-meter").style.width = `${t.progress * 100}%`);
} // Display the existing simulation clock; never time expiry via a wall-clock timer.
function weaponTimeCue(player) {
  if (
    (player.weapon !== "spread" && player.weapon !== "pulse") ||
    !(player.weaponTime > 0)
  )
    return null;
  const seconds = Math.ceil(player.weaponTime);
  return { seconds, expiring: seconds <= 5 };
}
function syncWeaponHud(player) {
  const node = p("weapon-name"),
    cue = weaponTimeCue(player);
  y("weapon-name", Mt[player.weapon] + (cue ? " " + cue.seconds + "秒" : ""));
  const expiring = cue?.expiring === true;
  if (node.hasAttribute("data-expiring") !== expiring)
    node.toggleAttribute("data-expiring", expiring);
}
const grenadeReceiptLabels = {
  short: "手雷 · 短抛已出手",
  long: "手雷 · 远抛已出手",
  empty: "刚才未投出 · 手雷用完了",
  cooldown: "刚才未投出 · 连按过快",
};
function syncGrenadeReceipt(world, state) {
  const node = p("grenade-receipt"),
    cue = world?.grenadeReceipt;
  const show = state === "playing" && !!cue && world.time < cue.until;
  if (node.hidden === show) node.hidden = !show;
  if (!show) return;
  const label = grenadeReceiptLabels[cue.kind];
  if (node.textContent !== label) node.textContent = label;
  const denied = cue.kind === "empty" || cue.kind === "cooldown";
  if (node.hasAttribute("data-denied") !== denied)
    node.toggleAttribute("data-denied", denied);
}
function syncFreightArm() {
  const button = p("freight-arm");
  const available = M === "playing" && freightCanArm(d),
    armed = available && !!freightArmToken(d);
  if (button.hidden === available) button.hidden = !available;
  const value = String(armed);
  if (button.getAttribute("aria-pressed") !== value)
    button.setAttribute("aria-pressed", value);
  y("freight-arm", armed ? "截断已预备 · V" : "保留脉冲 · V");
}
function toggleFreight() {
  if (M !== "playing" || document.hidden || !freightArm(d)) return false;
  syncFreightArm();
  return true;
}
function currentFreightFocus(world, player, held, manual) {
  return freightKeyAngle(
    {
      player,
      boss: world.boss,
      camera: world.camera,
      width: world.viewW,
      ready: held && !manual && freightUnloadReady(world),
      held,
      manual,
    },
    nt,
  );
}
function syncFreightCoach() {
  const el = p("freight-coach"),
    boss = d.boss;
  const show =
    M === "playing" &&
    boss.active &&
    boss.hp > 0 &&
    boss.cannons.some((hp) => hp > 0) &&
    freightCanArm(d);
  if (el.hidden === show) el.hidden = !show;
  if (!show) return;
  const armed = !!freightArmToken(d),
    live = freightUnloadReady(d);
  const mode = live ? (armed ? "armed" : "now") : "hold";
  const aligned =
    live &&
    Number.isFinite(
      currentFreightFocus(
        d,
        d.player,
        Te.has("KeyI"),
        P.down || Number.isFinite(b.aim),
      ),
    );
  const text = live
    ? aligned
      ? "J 打亮框；松 I 恢复原瞄准 · " +
        (armed ? "命中耗 8 秒" : "未预备，不耗 8 秒")
      : armed
        ? "亮框时按住 I＋J，或鼠标瞄炮口 · 命中耗 8 秒"
        : "亮框时按住 I＋J，或鼠标瞄炮口 · 未预备，不耗 8 秒"
    : armed
      ? "已预备 · 等炮口亮框再按 I＋J"
      : "V 可预备截断 · 等炮口亮框再按 I＋J";
  if (el.textContent !== text) el.textContent = text;
  if (el.dataset.mode !== mode) el.dataset.mode = mode;
}
function Xe() {
  p("health").toggleAttribute("data-ward", hasWard(d));
  syncFreightArm();
  syncFreightCoach();
  syncGrenadeReceipt(d, M);
  let n = d.player,
    e = et(d);
  syncGroundSupplyButton();
  (p("field-supply").hidden = !e),
    e &&
      (y("field-supply", e.text), (p("field-supply").dataset.state = e.state));
  let t = d.boss.active && d.boss.hp > 0,
    i = d.contract.goals(),
    s = i.find((c) => !d.contract.claimed.has(c.id));
  y(
    "field-objective",
    (d.contract.specialization
      ? A(d.contract.specialization).label + " \xB7 "
      : "") +
      (s
        ? `${d.contract.claimed.size}/3 \u6218\u672F\u76EE\u6807 \xB7 ${s.label} ${Math.min(s.value, s.target)}/${s.target}`
        : "\u2713 \u4E09\u9879\u6218\u672F\u76EE\u6807\u5DF2\u8FBE\u6210"),
  );
  let r = d.contract.specialization === "stomp" ? ye(d) : "",
    a = d.contract.specialization === "roll" ? _.current(d) : null;
  y("field-coach", r || a?.text || Ve(d)),
    r &&
      y(
        "field-objective",
        p("field-objective").textContent +
          " \xB7 \u672C\u6B21\u5C1D\u8BD5\u5DF2\u65E0\u65B0\u76EE\u6807",
      ),
    (p("tactical-boss-note").hidden = !r),
    y(
      "tactical-boss-note",
      r
        ? "\u8E29\u51FB\u4E13\u7CBE\u672A\u5B8C\u6210 \xB7 \u672C\u6B21\u5C1D\u8BD5\u5DF2\u65E0\u65B0\u76EE\u6807\uFF08\u6682\u505C\u67E5\u770B\uFF09"
        : "",
    ),
    ft(),
    (p("field-contract").hidden = M === "menu" || t);
  let l = `${n.hp}/${d.maxHp}`;
  $e !== l &&
    (p("health").replaceChildren(
      ...Array.from({ length: d.maxHp }, (c, f) => {
        let m = document.createElement("span");
        return f >= n.hp && (m.className = "empty"), m;
      }),
    ),
    p("health").setAttribute("aria-label", `\u751F\u547D ${n.hp} / ${d.maxHp}`),
    ($e = l)),
    syncWeaponHud(n),
    y(
      "grenades",
      `${d.shortThrow ? "\u53CC\u629B" : "\u624B\u96F7"} \xD7 ${n.grenades}`,
    ),
    y("score-text", String(d.score).padStart(6, "0")),
    y("run-number", String(d.stage + 1).padStart(2, "0"));
  let o = n.x < 2250 ? 0 : n.x < 3900 ? 1 : n.x < d.level.arena ? 2 : 3;
  y("sector", W[d.stage % W.length].sectors[o]);
  let h = d.word.en + ":" + d.word.progress;
  if (
    (h !== Le &&
      (y("word-meaning", d.word.zh),
      (p("word-meaning").title = d.word.zh),
      p("word-letters").replaceChildren(
        ...[...d.word.en].map((c, f) => {
          let m = document.createElement("span");
          return (
            (m.textContent = c),
            (m.className =
              f < d.word.progress
                ? "collected"
                : f === d.word.progress
                  ? "next"
                  : ""),
            m
          );
        }),
      ),
      p("word-letters").setAttribute(
        "aria-label",
        `${d.word.en}\uFF0C\u5DF2\u6536\u96C6 ${d.word.progress} \u4E2A\u5B57\u6BCD`,
      ),
      (Le = h)),
    (p("combo").hidden = d.combo < 2),
    Re !== d.combo &&
      (y("combo-count", d.combo),
      d.combo > 1 &&
        p("combo").animate(
          [{ transform: "scale(1.22)" }, { transform: "scale(1)" }],
          { duration: 180, easing: "ease-out" },
        ),
      (Re = d.combo)),
    (p("boss-hud").hidden = M === "menu" || !t),
    d.boss.active &&
      ((p("boss-health").style.width =
        Math.max(0, (d.boss.hp / d.boss.maxHp) * 100).toFixed(1) + "%"),
      (p("boss-health").style.background = d.boss.exposed ? "#a6eccb" : ""),
      y(
        "boss-state",
        freightUnloadReady(d)
          ? freightArmToken(d)
            ? "扇射蓄力 · 青色炮口可截断"
            : "扇射蓄力 · 保留脉冲，正常躲弹"
          : d.boss.exposed
            ? "\u6838\u5FC3\u66B4\u9732 \xB7 \u53CD\u51FB"
            : d.boss.phase === "telegraph"
              ? {
                  fan:
                    d.stage === 0 && d.boss.cannons.every((c) => c <= 0)
                      ? "\u70AE\u53F0\u5DF2\u62C6 \xB7 \u7B49\u5F85\u6838\u5FC3\u66B4\u9732"
                      : "\u5F39\u5E55\u9884\u5907 \xB7 \u8DF3\u8DC3 / \u6362\u4F4D",
                  stomp: "\u51B2\u51FB\u6CE2\u9884\u5907 \xB7 \u8DF3\u8DC3",
                  mortar:
                    "\u7A7A\u88AD\u9884\u5907 \xB7 \u79BB\u5F00\u6807\u8BB0",
                }[d.boss.attack]
              : d.stage === 0 && d.boss.cannons.every((c) => c <= 0)
                ? "\u70AE\u53F0\u5DF2\u62C6 \xB7 \u7B49\u5F85\u6838\u5FC3\u66B4\u9732"
                : "\u62A4\u7532\u95ED\u5408 \xB7 \u53EF\u62C6\u70AE\u53F0",
      )),
    d.encounter === "radio")
  ) {
    let [c, f] = he(d);
    y("field-objective", c),
      y("field-coach", tt(d)),
      y("sector", "\u547C\u63F4\u54E8\u70B9 \xB7 " + We()),
      y("run-number", "EX");
  }
  d.time > je && (p("notice").hidden = !0);
}
function Et() {
  cancelAnimationFrame(B),
    (B = 0),
    F(),
    (p("radio-stepup").hidden = p("radio-stepup").disabled = !0),
    fe("result"),
    Xe();
  let n = d.status === "won";
  const freight = [forkRecap(d), freightSupplyRecap(d)]
    .filter(Boolean)
    .join(" ｜ ");
  y("freight-recap", freight);
  p("freight-recap").hidden = !freight;
  if (d.encounter === "radio") {
    Tt(n);
    return;
  }
  let e = Ue(d);
  (p("field-medal").hidden = !e.stars),
    e.stars &&
      (p("field-medal").src =
        `../../qa-ranger-supply-progress-20261117-r1/shared/mobile-art/medal-${["", "bronze", "silver", "gold"][e.stars]}.webp`),
    (p("tactical-badge").hidden = !e.specialization),
    y(
      "tactical-badge",
      e.specialization
        ? `${A(e.specialization).label} \xB7 ${e.badge ? "\u2713 " + e.badge + (e.recordSaved ? "\u5DF2\u53D6\u5F97\uFF08\u5DF2\u4FDD\u5B58\uFF09" : "\u672C\u5C40\u8FBE\u6210\uFF08\u672C\u5730\u4FDD\u5B58\u5931\u8D25\uFF09") : "\u4E13\u9879\u5FBD\u8BB0\u672A\u53D6\u5F97"}\uFF08\u65E0\u989D\u5916\u6570\u503C\u5956\u52B1\uFF09`
        : "",
    ),
    y(
      "field-recap",
      e.goals
        .map((i) => `${i.done ? "\u2713" : "\u25CB"} ${i.label}`)
        .join(" \xB7 ") +
        `
` +
        e.tip +
        (e.improved
          ? `
\u884C\u52A8\u52CB\u7AE0\u5DF2\u5347\u7EA7`
          : ""),
    ),
    y(
      "result-label",
      (e.specialization ? A(e.specialization).label + " \xB7 " : "") +
        (d.shortThrow
          ? "\u53CC\u629B\u5B9E\u9A8C \xB7 "
          : "\u539F\u5F27\u7EBF \xB7 ") +
        (n
          ? "SIGNAL RESTORED / \u4EFB\u52A1\u5B8C\u6210"
          : "REGROUP / \u91CD\u6574\u65D7\u9F13"),
    ),
    y(
      "result-title",
      n
        ? "\u4FE1\u53F7\u5DF2\u6062\u590D\u3002"
        : "\u8FD9\u6B21\uFF0C\u6362\u4E2A\u6253\u6CD5\u3002",
    ),
    y(
      "result-description",
      n
        ? "行动完成。本预览不写入存档；本次词核见下方回顾。"
        : d.checkpoint.x > 200
          ? "\u91CD\u8BD5\u4FDD\u7559\u8865\u7ED9\u4F4D\u7F6E\u3001\u8865\u7ED9\u65F6\u5F53\u524D\u8BCD\u7684\u5DF2\u6536\u5B57\u6BCD\u53CA\u6700\u65B0\u6218\u672F\u76EE\u6807\uFF08\u76EE\u6807\u5956\u52B1\u4E0D\u91CD\u53D1\uFF09\uFF1B\u8865\u7ED9\u540E\u65B0\u589E\u5B57\u6BCD\u56DE\u9000\u3002\u5F97\u5206\u3001\u51FB\u7834\u3001\u7528\u65F6\u548C\u672C\u6B21\u8BCD\u6838\u56DE\u987E\u91CD\u7B97\uFF0C\u540E\u7EED\u654C\u4EBA\u91CD\u5EFA\u3002"
          : "\u5C1A\u672A\u8BB0\u5F55\u8865\u7ED9\u70B9\u3002\u91CD\u8BD5\u4ECE\u8D77\u70B9\u5F00\u59CB\uFF0C\u6218\u672F\u76EE\u6807\u4FDD\u7559\uFF08\u76EE\u6807\u5956\u52B1\u4E0D\u91CD\u53D1\uFF09\uFF1B\u5F97\u5206\u3001\u51FB\u7834\u3001\u7528\u65F6\u3001\u5F53\u524D\u8BCD\u8FDB\u5EA6\u548C\u672C\u6B21\u8BCD\u6838\u56DE\u987E\u5F52\u96F6\u3002",
    ),
    p("result-stats").replaceChildren(
      ...[
        [String(d.score), "\u884C\u52A8\u5F97\u5206"],
        [String(d.kills), "\u51FB\u7834\u76EE\u6807"],
        [
          Math.floor(d.time / 60) +
            ":" +
            String(Math.floor(d.time % 60)).padStart(2, "0"),
          "\u884C\u52A8\u7528\u65F6",
        ],
      ].map(([i, s]) => {
        let r = document.createElement("div"),
          a = document.createElement("strong"),
          l = document.createElement("small");
        return (a.textContent = i), (l.textContent = s), r.append(a, l), r;
      }),
    ),
    p("word-recap").replaceChildren(
      ...d.learned.map((i) => {
        let s = document.createElement("span"),
          r = document.createElement("em");
        return (s.textContent = i.en), (r.textContent = i.zh), s.append(r), s;
      }),
    ),
    y(
      "result-primary",
      n
        ? Ne
          ? "\u4E0B\u4E00\u884C\u52A8 \u2192"
          : "\u518D\u6B21\u6311\u6218 \u2192"
        : d.checkpoint.x > 200
          ? "\u4ECE\u8865\u7ED9\u70B9\u91CD\u8BD5 \u2192"
          : "\u4ECE\u8D77\u70B9\u91CD\u8BD5 \u2192",
    );
  let t = !0;
  try {
    let i = ct(d.shortThrow, d.contract.specialization),
      s = Number(rangerCapPreviewStore.getItem(i) || 0),
      r = Math.max(
        d.score,
        d.contract.specialization && !Number.isFinite(s) ? 0 : s,
      );
    rangerCapPreviewStore.setItem(i, String(r)),
      y(
        "best-score",
        dt(d.shortThrow, d.contract.specialization, r.toLocaleString()),
      );
  } catch {
    t = !1;
  }
  if (e.specialization) {
    let i = t && e.recordSaved;
    y(
      "result-description",
      (n
        ? "\u884C\u52A8\u5B8C\u6210\u3002\u672C\u6B21\u8BCD\u6838\u89C1\u4E0B\u65B9\u56DE\u987E\u3002"
        : p("result-description").textContent) +
        (i
          ? " \u4E13\u7CBE\u6210\u7EE9\u4E0E\u5E38\u89C4\u3001\u5176\u4ED6\u4E13\u7CBE\u5206\u5F00\u4FDD\u5B58\u3002"
          : " \u672C\u6B21\u4E13\u7CBE\u8BB0\u5F55\u672A\u80FD\u5B8C\u6574\u4FDD\u5B58\uFF1B\u672C\u5C40\u76EE\u6807\u548C\u64CD\u4F5C\u4E0D\u53D7\u5F71\u54CD\u3002"),
    );
  }
  (pe = setTimeout(() => C.pause(), 700)),
    p("result-primary").focus({ preventScroll: !0 });
}
function Tt(n) {
  let e = n && H === 0.75;
  p("radio-stepup").hidden = p("radio-stepup").disabled = !e;
  let t = d.radio;
  (p("field-medal").hidden = p("tactical-badge").hidden = !0),
    y("tactical-badge", ""),
    y("result-label", "\u547C\u63F4\u54E8\u70B9 \xB7 " + We()),
    y(
      "result-title",
      n
        ? "\u54E8\u70B9\u5DF2\u6E05\u7406\u3002"
        : "\u91CD\u65B0\u9009\u62E9\u8FDB\u653B\u987A\u5E8F\u3002",
    ),
    y(
      "result-description",
      "\u672C\u5C40\u4E0D\u4FDD\u5B58\u6210\u7EE9\u3001\u5FBD\u7AE0\u6216\u8BCD\u6C47\u8FDB\u5EA6\u3002\u6218\u6597\u5185\u6CBF\u7528\u539F\u8BCD\u6838\u548C\u76EE\u6807\u8865\u7ED9\uFF1B\u518D\u8BD5\u4F1A\u91CD\u7F6E\u6574\u4E2A\u54E8\u70B9\uFF0C\u4E0D\u8FDB\u5165\u4E0B\u4E00\u884C\u52A8\u3002",
    ),
    y(
      "field-recap",
      (t.phase === "interrupted"
        ? "\u51FB\u7834\u70AE\u54E8\uFF0C\u547C\u63F4\u5DF2\u6253\u65AD\u3002"
        : t.phase === "sent" || t.phase === "arrived"
          ? "\u547C\u63F4\u5DF2\u53D1\u51FA\uFF0C\u4E4B\u540E\u51FB\u7834\u70AE\u54E8\u4E0D\u4F1A\u64A4\u9500\u3002"
          : "\u70AE\u54E8\u5C1A\u672A\u5B8C\u6210\u547C\u63F4\u3002") +
        ` \u547D\u4E2D\u538B\u5236 ${t.suppressionHits} \u6B21\uFF0C\u4E89\u53D6 ${t.suppressionUsed.toFixed(2)}s\u3002\u589E\u63F4 ${t.waveCount}/1 \u6CE2\u3002\u5730\u9762\u8865\u7ED9\uFF1A${t.groundSupply ? `\u751F\u547D +${t.groundSupply.hp} / \u624B\u96F7 +${t.groundSupply.grenades}` : t.groundSupplyReady ? "已留但未用" : "未获得"}。`,
    ),
    p("result-stats").replaceChildren(
      ...[
        [`${d.player.hp}/${d.maxHp}`, "\u5269\u4F59\u751F\u547D"],
        [String(d.player.grenades), "\u5269\u4F59\u624B\u96F7"],
        [d.time.toFixed(1) + "s", "\u573A\u666F\u7528\u65F6"],
      ].map(([i, s]) => {
        let r = document.createElement("div"),
          a = document.createElement("strong"),
          l = document.createElement("small");
        return (a.textContent = i), (l.textContent = s), r.append(a, l), r;
      }),
    ),
    p("word-recap").replaceChildren(),
    y("result-primary", "\u91CD\u65B0\u6311\u6218\u54E8\u70B9 \u2192"),
    (pe = setTimeout(() => C.pause(), 700)),
    p("result-primary").focus({ preventScroll: !0 });
}
function He(n) {
  if (M !== "playing") return;
  let e = ce ? (n - ce) / 1e3 : 0;
  for (
    ce = n, te += Math.min(e, 0.0667) * (d.encounter === "radio" ? H : 1);
    te >= V && d.status === "playing";

  ) {
    let t = De.consume(ht()),
      i = !!(t.rollPressed || (t.roll && !d.previousInput.roll));
    d.step(t), _.observe(d, i), At(), (te -= V);
  }
  if (
    (S.render(d, w(te / V, 0, 1)),
    ft(),
    n - lt > 65 && (Xe(), (lt = n)),
    d.status !== "playing")
  ) {
    Et();
    return;
  }
  B = requestAnimationFrame(He);
}
function syncGroundSupplyButton() {
  const button = p("ground-supply-btn");
  const offer =
    M === "playing" && d.encounter === "radio" ? d.groundSupplyOffer() : null;
  button.hidden = !offer;
  button.disabled = !offer || (!offer.hp && !offer.grenades);
}
function useGroundSupply() {
  if (M !== "playing" || document.hidden || d.encounter !== "radio")
    return false;
  const offer = d.claimGroundSupply();
  if (!offer) return false;
  $(
    "已使用地面补给",
    `生命 +${offer.hp} / 手雷 +${offer.grenades} · 本局仅一次`,
    2.2,
  );
  Xe();
  return true;
}
var It = new Set([
  "KeyA",
  "KeyD",
  "KeyW",
  "KeyS",
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "Space",
  "KeyK",
  "KeyZ",
  "KeyJ",
  "KeyX",
  "KeyL",
  "KeyC",
  "KeyI",
  "ShiftLeft",
  "ShiftRight",
]);
window.addEventListener("keydown", (n) => {
  let e = ot(n);
  if (e !== "ignore") {
    if (
      e === "game" &&
      M === "playing" &&
      n.code === "KeyV" &&
      freightCanArm(d)
    ) {
      n.preventDefault();
      if (!n.repeat) toggleFreight();
      return;
    }
    if (n.code === "KeyM" && !n.repeat && M !== "menu") {
      n.preventDefault(), ut();
      return;
    }
    if ((n.code === "KeyP" || n.code === "Escape") && !n.repeat) {
      M === "playing" ? re() : M === "paused" && pt();
      return;
    }
    e === "game" &&
    M === "playing" &&
    d.encounter === "radio" &&
    n.code === "KeyH"
      ? (n.preventDefault(), !n.repeat && useGroundSupply())
      : e !== "game" ||
        M !== "playing" ||
        !It.has(n.code) ||
        (n.preventDefault(), !n.repeat && (Te.add(n.code), N()));
  }
});
window.addEventListener("keyup", (n) => {
  Te.delete(n.code), N();
});
window.addEventListener("blur", () => {
  F(), re();
});
document.addEventListener("visibilitychange", () => {
  document.hidden && (F(), re());
});
window.addEventListener("pagehide", (n) => {
  F(),
    M === "playing" && re(),
    cancelAnimationFrame(B),
    (B = 0),
    clearTimeout(pe),
    C.pause(),
    n.persisted || (C.destroy(), gt.disconnect());
});
window.addEventListener("pageshow", (n) => {
  n.persisted &&
    (F(),
    C.pause(),
    M === "playing" && re(),
    S.resize(),
    (d.viewW = S.width),
    S.render(d, 1));
});
function ut() {
  C.setMuted(!C.muted),
    (p("audio-btn").textContent = C.muted ? "\xD7" : "\u266A"),
    p("audio-btn").setAttribute(
      "aria-label",
      C.muted ? "\u6253\u5F00\u58F0\u97F3" : "\u9759\u97F3",
    );
}
p("audio-btn").textContent = C.muted ? "\xD7" : "\u266A";
p("audio-btn").setAttribute(
  "aria-label",
  C.muted ? "\u6253\u5F00\u58F0\u97F3" : "\u9759\u97F3",
);
p("freight-arm").addEventListener("click", () => {
  if (toggleFreight()) j.focus({ preventScroll: true });
});
p("ground-supply-btn").addEventListener("click", () => {
  if (useGroundSupply()) j.focus({ preventScroll: !0 });
});
p("audio-btn").addEventListener("click", ut);
p("pause-btn").addEventListener("click", re);
p("resume-btn").addEventListener("click", pt);
p("short-throw").addEventListener("change", se);
p("tactical-choice").addEventListener("change", () => {
  M === "menu" && kt();
});
p("start-btn").addEventListener("click", () => {
  (Ne = p("endless").checked), J();
});
p("radio-start-btn").addEventListener("click", () => {
  M !== "menu" ||
    document.hidden ||
    ((H = p("radio-slow").checked ? 0.75 : 1),
    J(new ve({ difficulty: ie, width: S.width })));
});
p("restart-btn").addEventListener("click", () => {
  (d.encounter === "radio" && M !== "paused") || J(d.retryCheckpoint());
});
document
  .querySelectorAll(".menu-button")
  .forEach((n) => n.addEventListener("click", Ct));
p("radio-stepup").addEventListener("click", () => {
  if (
    M !== "result" ||
    document.hidden ||
    d.encounter !== "radio" ||
    d.status !== "won" ||
    H !== 0.75
  )
    return;
  let n = d.retryCheckpoint();
  (H = 1),
    (p("radio-slow").checked = !1),
    (p("radio-stepup").hidden = p("radio-stepup").disabled = !0),
    J(n);
});
p("result-primary").addEventListener("click", () => {
  if (d.encounter === "radio") {
    M === "result" && J(d.retryCheckpoint());
    return;
  }
  d.status === "dead"
    ? J(d.retryCheckpoint())
    : (Ne && (R = d.stage + 1),
      J(null, d.shortThrow, d.contract.specialization || "normal"));
});
document.querySelectorAll("#operation-select button").forEach((n) =>
  n.addEventListener("click", () => {
    (R = Number(n.dataset.stage)),
      se(),
      document.querySelectorAll("#operation-select button").forEach((e) => {
        e.classList.toggle("selected", e === n),
          e.setAttribute("aria-pressed", String(e === n));
      }),
      y("operation-title", W[R].name),
      y("operation-brief", R === 3 ? forkBrief : W[R].subtitle);
  }),
);
document.querySelectorAll("#difficulty-select button").forEach((n) =>
  n.addEventListener("click", () => {
    (ie = n.dataset.difficulty),
      se(),
      document.querySelectorAll("#difficulty-select button").forEach((e) => {
        e.classList.toggle("selected", e === n),
          e.setAttribute("aria-pressed", String(e === n));
      });
  }),
);
function mt(n) {
  let e = j.getBoundingClientRect();
  return {
    x: ((n.clientX - e.left) / e.width) * S.width,
    y: ((n.clientY - e.top) / e.height) * L,
  };
}
function Ie(n, e) {
  try {
    n.setPointerCapture(e.pointerId);
  } catch {}
}
j.addEventListener("pointerdown", (n) => {
  M !== "playing" ||
    n.pointerType === "touch" ||
    P.down ||
    (n.preventDefault(),
    Ie(j, n),
    (P = { ...mt(n), down: !0, pointerId: n.pointerId }),
    N());
});
j.addEventListener("pointermove", (n) => {
  P.down && n.pointerId === P.pointerId && (Object.assign(P, mt(n)), N());
});
for (let n of ["pointerup", "pointercancel", "lostpointercapture"])
  j.addEventListener(n, (e) => {
    e.pointerId === P.pointerId && ((P.down = !1), (P.pointerId = null), N());
  });
j.addEventListener("contextmenu", (n) => n.preventDefault());
var de = p("joystick");
function yt(n) {
  if (n.pointerId !== K) return;
  let e = de.getBoundingClientRect(),
    t = n.clientX - e.left - e.width / 2,
    i = n.clientY - e.top - e.height / 2,
    s = e.width * 0.32,
    r = Math.hypot(t, i),
    a = r > s ? s / r : 1,
    l = (t * a) / s,
    o = (i * a) / s;
  (b.x = Math.abs(l) > 0.2 ? w(l * 1.5, -1, 1) : 0),
    (b.y = Math.abs(o) > 0.6 ? Math.sign(o) : 0),
    (p("joy-knob").style.transform = `translate(${t * a}px,${i * a}px)`);
}
de.addEventListener("pointerdown", (n) => {
  M !== "playing" ||
    K !== null ||
    (n.preventDefault(), (K = n.pointerId), Ie(de, n), yt(n));
});
de.addEventListener("pointermove", yt);
for (let n of ["pointerup", "pointercancel", "lostpointercapture"])
  de.addEventListener(n, (e) => {
    e.pointerId === K &&
      ((K = null), (b.x = b.y = 0), (p("joy-knob").style.transform = ""));
  });
for (let [n, e] of [
  ["jump-touch", "jump"],
  ["grenade-touch", "grenade"],
  ["roll-touch", "roll"],
]) {
  let t = p(n),
    i = new Set();
  Fe.set(e, i),
    t.addEventListener("pointerdown", (s) => {
      M === "playing" &&
        (s.preventDefault(),
        Ie(t, s),
        i.add(s.pointerId),
        (b[e] = !0),
        t.classList.add("active"),
        N());
    });
  for (let s of ["pointerup", "pointercancel", "lostpointercapture"])
    t.addEventListener(s, (r) => {
      i.delete(r.pointerId),
        (b[e] = i.size > 0),
        t.classList.toggle("active", b[e]),
        N();
    });
}
var Z = p("fire-touch");
Z.addEventListener("pointerdown", (n) => {
  M !== "playing" ||
    q !== null ||
    (n.preventDefault(),
    (q = n.pointerId),
    (Be = { x: n.clientX, y: n.clientY }),
    Ie(Z, n),
    (b.fire = !0),
    (b.aim = null),
    Z.classList.add("active"),
    N());
});
Z.addEventListener("pointermove", (n) => {
  if (n.pointerId !== q) return;
  let e = n.clientX - Be.x,
    t = n.clientY - Be.y;
  Math.hypot(e, t) > 12 && (b.aim = Math.atan2(t, e)), N();
});
for (let n of ["pointerup", "pointercancel", "lostpointercapture"])
  Z.addEventListener(n, (e) => {
    e.pointerId === q &&
      ((q = null),
      (b.fire = !1),
      (b.aim = null),
      Z.classList.remove("active"),
      N());
  });
for (let n of ["pointerup", "pointercancel"])
  window.addEventListener(n, (e) => {
    for (let [t, i] of Fe)
      i.delete(e.pointerId),
        (b[t] = i.size > 0),
        p(`${t}-touch`).classList.toggle("active", b[t]);
    e.pointerId === K &&
      ((K = null), (b.x = b.y = 0), (p("joy-knob").style.transform = "")),
      e.pointerId === q &&
        ((q = null),
        (b.fire = !1),
        (b.aim = null),
        Z.classList.remove("active")),
      e.pointerId === P.pointerId && ((P.down = !1), (P.pointerId = null)),
      N();
  });
var gt = new ResizeObserver(() => {
  S.resize(), (d.viewW = S.width), M !== "playing" && S.render(d, 1);
});
gt.observe(p("viewport"));
Ee.addEventListener("change", () => {
  p("touch-controls").hidden = !Ee.matches || M !== "playing";
});
p("start-btn").disabled = p("radio-start-btn").disabled = !0;
await S.load();
S.resize();
d.viewW = S.width;
S.setWorld(d);
S.render(d, 1);
p("start-btn").disabled = p("radio-start-btn").disabled = !1;
se();
