import { engrave, nightReady, etchedSurface, strikeDial, manta, facet } from "./astrolabe.mjs";
import { paintRings } from "./after-ring.mjs";
import { drawReturnChoice } from "./return-choice.mjs?v=echo-tail-return-r7";
import { drawChamberReadout } from "./chamber-readout.mjs?v=r10";
import { returnDirection as P } from "../../qa-echo-single-catch-20261117-r1/english-echo-ring/return-direction.mjs?v=20261116-direction-r1";
import { drawHuntGuide as F } from "../../qa-echo-single-catch-20261117-r1/english-echo-ring/hunt-guide.mjs?v=20261113-opposite-side-r1";
import { canvasBudget as A } from "../../qa-echo-single-catch-20261117-r1/shared/render-budget.mjs?v=20260930-polish-r1";
import {
  RADIUS as g,
  TAU as x,
  mix as b,
  random as v,
} from "../../qa-echo-single-catch-20261117-r1/english-echo-ring/sim.mjs?v=20261116-dash-catch-r1";
import {
  FlowField as I,
  ShipShape as R,
} from "../../qa-echo-single-catch-20261117-r1/english-echo-ring/field.mjs?v=20261026-hit-learning-r1";
import { MembraneSurface as W } from "../../qa-echo-single-catch-20261117-r1/english-echo-ring/surface.mjs?v=20261026-hit-learning-r1";
function spawnIdentityGlyph(ctx, x, y, r, type, color, progress) {
  const k = r * (0.68 + 0.24 * progress);
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = Math.max(ctx.globalAlpha, 0.64);
  ctx.lineWidth = 1.55;
  ctx.beginPath();
  if (type === "orbit") {
    ctx.ellipse(x, y, k * 1.03, k * 0.43, -Math.PI / 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, k * 0.22, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  } else {
    const g = k * 0.19;
    ctx.moveTo(x - g, y - k * 0.86);
    ctx.lineTo(x - k * 0.79, y);
    ctx.lineTo(x - g, y + k * 0.86);
    ctx.closePath();
    ctx.moveTo(x + g, y - k * 0.86);
    ctx.lineTo(x + k * 0.79, y);
    ctx.lineTo(x + g, y + k * 0.86);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();
}
const u = {
  ship: "#bdfcf1",
  shot: "#70e5e0",
  return: "#ffc77c",
  enemy: "#fa8e9c",
  orbit: "#c5a7ee",
  ink: "#091a21",
  white: "#dcece6",
};
function M(m) {
  let i = 0;
  for (let a = 0; a < m.length; a++) {
    const s = m[a];
    s.age < s.life && (m[i++] = s);
  }
  m.length = i;
}
export class Renderer {
  constructor(i) {
    if (
      ((this.canvas = i),
      (this.ctx = i.getContext("2d", { alpha: !1 })),
      !this.ctx)
    )
      throw new Error("\u6D4F\u89C8\u5668\u4E0D\u652F\u6301 Canvas 2D");
    (this.particles = []),
      (this.effects = []),
      (this.labels = []),
      (this.trail = []),
      (this.returnDirectionBuffer = new Float64Array(6)),
      (this.field = new I(g)),
      (this.fieldCanvas = document.createElement("canvas")),
      (this.fieldContext = this.fieldCanvas.getContext("2d")),
      (this.shape = new R()),
      (this.fieldEnabled = !0),
      (this.surface = null),
      (this.halo = new Image()),
      (this.halo.src =
        "../../qa-echo-single-catch-20261117-r1/shared/light/assets/halo-20260928.webp"),
      (this.edgeX = new Float64Array(192)),
      (this.edgeY = new Float64Array(192)),
      (this.edgeRadius = new Float32Array(192)),
      (this.rng = v(6309)),
      (this.time = 0),
      (this.reduced = !1),
      (this.glows = {});
    for (const [a, s] of Object.entries(u)) {
      const t = document.createElement("canvas");
      t.width = t.height = 80;
      const c = t.getContext("2d"),
        r = c.createRadialGradient(40, 40, 0, 40, 40, 40);
      r.addColorStop(0, s + "90"),
        r.addColorStop(0.18, s + "2e"),
        r.addColorStop(0.5, s + "09"),
        r.addColorStop(1, s + "00"),
        (c.fillStyle = r),
        c.fillRect(0, 0, 80, 80),
        (this.glows[a] = t);
    }
  }
  resize(i, a, s, t = 1.5) {
    (this.quality = t),
      t === 1 && (this.surface?.dispose(), (this.surface = null)),
      (this.width = i),
      (this.height = a);
    const c = A(i, a, window.devicePixelRatio || 1, Math.min(t, 2));
    (this.dpr = c.ratio),
      (this.canvas.width = c.width),
      (this.canvas.height = c.height),
      (this.cx = s.x + s.width / 2),
      (this.cy = s.y + s.height / 2),
      (this.scale = Math.max(
        0.18,
        Math.min((s.width - 38) / 620, (s.height - 24) / 620),
      ));
    const r = Math.max(
      192,
      Math.min(640, Math.ceil(g * 2 * this.scale * Math.min(this.dpr, 1.15))),
    );
    (this.fieldCanvas.width = this.fieldCanvas.height = r),
      this.surface?.resize(r),
      (this.shipFinish = this.ctx.createLinearGradient(-6, -8, 5, 8)),
      this.shipFinish.addColorStop(0, "#f1fff1"),
      this.shipFinish.addColorStop(0.38, "#c7fbea"),
      this.shipFinish.addColorStop(0.44, "#70bfb1"),
      this.shipFinish.addColorStop(1, "#376c77"),
      (this.rimFinish = this.ctx.createLinearGradient(-g, -g, g, g)),
      this.rimFinish.addColorStop(0, "#dafff0c7"),
      this.rimFinish.addColorStop(0.35, "#80b5ad78"),
      this.rimFinish.addColorStop(0.7, "#577a9b45"),
      this.rimFinish.addColorStop(1, "#a8d3be97"),
      (this.enemyFinishes = {});
    for (const [e, o] of [
      ["seek", u.enemy],
      ["orbit", u.orbit],
      ["split", u.enemy],
    ]) {
      const l = this.ctx.createRadialGradient(-4, -5, 0, 0, 0, 17);
      l.addColorStop(0, o + "65"),
        l.addColorStop(0.44, o + "22"),
        l.addColorStop(1, "#091922"),
        (this.enemyFinishes[e] = l);
    }
    (this.background = document.createElement("canvas")),
      (this.background.width = this.canvas.width),
      (this.background.height = this.canvas.height);
    engrave(this,this.background,g);
  }
  clear() {
    (this.particles.length = 0),
      (this.effects.length = 0),
      (this.labels.length = 0),
      (this.trail.length = 0),
      this.field.clear(),
      this.shape.clear(),
      (this.time = 0);
  }
  setFieldEnabled(i) {
    (this.fieldEnabled = i),
      i || (this.field.clear(), this.surface?.dispose(), (this.surface = null));
  }
  event(i) {
    this.fieldEnabled &&
      (i.type === "shot"
        ? this.field.impulse(
            i.x,
            i.y,
            17,
            38,
            Math.cos(i.angle),
            Math.sin(i.angle),
          )
        : i.type === "bounce"
          ? this.field.impulse(
              i.x,
              i.y,
              165,
              98,
              -Math.cos(i.angle) * 0.9,
              -Math.sin(i.angle) * 0.9,
            )
          : i.type === "kill"
            ? this.field.impulse(i.x, i.y, i.returning ? 175 : 125, 90)
            : i.type === "resonance"
              ? this.field.impulse(i.x, i.y, 220, 210)
              : i.type === "hurt"
                ? this.field.impulse(i.x, i.y, 150, 115)
                : i.type === "dash"
                  ? this.field.impulse(i.x, i.y, -100, 78)
                  : i.type === "spawn"
                    ? this.field.impulse(i.x, i.y, -70, 62)
                    : (i.type === "graze" ||
                        i.type === "hit" ||
                        i.type === "catch") &&
                      this.field.impulse(i.x, i.y, 70, 60));
    const a = (s) => {
      this.effects.length >= 40 && this.effects.shift(), this.effects.push(s);
    };
    if (
      [
        "kill",
        "hit",
        "hurt",
        "graze",
        "resonance",
        "bounce",
        "dash",
        "catch",
      ].includes(i.type)
    ) {
      const s = i.type === "hurt" ? i.source : null,
        t =
          s &&
          ["seek", "orbit", "split", "small", "return"].includes(s.kind) &&
          [s.x, s.y, s.r, s.angle].every(Number.isFinite)
            ? { ...s, angle: s.kind === "split" ? this.time * 0.45 : s.angle }
            : null,
        c =
          i.type === "hurt"
            ? t?.kind === "return"
              ? u.return
              : t?.kind === "orbit"
                ? u.orbit
                : u.enemy
            : i.type === "bounce"
              ? u.return
              : i.type === "kill"
                ? i.returning
                  ? u.return
                  : u.enemy
                : u.ship;
      a({
        ...i,
        ...(i.type === "hurt" ? { source: t } : {}),
        age: 0,
        life: i.type === "resonance" ? 1.35 : i.type === "kill" ? 0.58 : 0.42,
        color: c,
      });
      const r = this.reduced
        ? 3
        : i.type === "kill"
          ? 11
          : i.type === "hurt"
            ? 17
            : i.type === "bounce"
              ? 3
              : 0;
      for (let n = 0; n < r; n++) {
        const f = this.rng() * x,
          d = 24 + this.rng() * 105;
        this.particles.length >= 160 && this.particles.shift(),
          this.particles.push({
            x: i.x,
            y: i.y,
            px: i.x,
            py: i.y,
            vx: Math.cos(f) * d,
            vy: Math.sin(f) * d,
            age: 0,
            life: 0.24 + this.rng() * 0.38,
            color: c,
          });
      }
      (i.type === "kill" || i.type === "graze" || i.type === "catch") &&
        (this.labels.length >= 9 && this.labels.shift(),
        this.labels.push({
          x: i.x,
          y: i.y - 18,
          age: 0,
          life: 0.72,
          text:
            i.type === "catch"
              ? i.energy > 0
                ? `\u56DE\u6536 +${i.energy}\u80FD\u91CF`
                : "\u5DF2\u56DE\u6536 \xB7 \u80FD\u91CF\u5DF2\u6EE1"
              : i.type === "graze"
                ? "\u64E6\u8EAB +25"
                : "+" + i.points,
          color: c,
        }));
    }
  }
  update(i, a, s = !0) {
    this.time += i;
    const t = a.p,
      c = Math.hypot(t.vx, t.vy);
    this.fieldEnabled &&
      (s && !a.over && this.field.wake(t.x, t.y, t.vx, t.vy, i),
      this.field.step(i));
    const r = a.aimLocked
      ? t.aim
      : Math.hypot(t.x, t.y) > 12
        ? Math.atan2(-t.y, -t.x)
        : t.aim;
    this.shape.step(
      i,
      Math.max(
        -1,
        Math.min(1, (-Math.sin(r) * t.vx + Math.cos(r) * t.vy) / 220),
      ),
      t.dash > 0 ? 1.3 : 1 + Math.min(1, c / 220) * 0.075,
    );
    const n = Math.exp(-2.7 * i);
    for (const d of this.particles)
      (d.px = d.x),
        (d.py = d.y),
        (d.age += i),
        (d.x += d.vx * i),
        (d.y += d.vy * i),
        (d.vx *= n),
        (d.vy *= n);
    M(this.particles);
    for (const d of this.effects) d.age += i;
    for (const d of this.labels) d.age += i;
    M(this.effects), M(this.labels);
    for (const d of this.trail) d.age += i;
    M(this.trail);
    const f = this.trail[this.trail.length - 1];
    s &&
      Math.hypot(a.p.vx, a.p.vy) > 20 &&
      this.trail.length < 44 &&
      (!f || Math.hypot(a.p.x - f.x, a.p.y - f.y) > 2) &&
      this.trail.push({
        x: a.p.x,
        y: a.p.y,
        age: 0,
        life: this.reduced ? 0.15 : 0.3,
        dash: a.p.dash > 0,
        aim: a.p.aim,
      });
  }
  glow(i, a, s, t, c = 1) {
    const r = this.ctx;
    (r.globalAlpha = c),
      r.drawImage(this.glows[i], a - t / 2, s - t / 2, t, t),
      (r.globalAlpha = 1);
  }
  line(i, a, s, t, c, r = 1) {
    const n = this.ctx;
    (n.strokeStyle = c),
      (n.lineWidth = r),
      n.beginPath(),
      n.moveTo(i, a),
      n.lineTo(s, t),
      n.stroke();
  }
  circle(i, a, s, t, c = 1) {
    const r = this.ctx;
    (r.strokeStyle = t),
      (r.lineWidth = c),
      r.beginPath(),
      r.arc(i, a, Math.max(0.1, s), 0, x),
      r.stroke();
  }
  drawHurtSource(i) {
    const a = i.source,
      s = this.ctx;
    if (i.type !== "hurt" || !a) return;
    const t = Math.round((1 - i.age / i.life) ** 1.6 * 190)
      .toString(16)
      .padStart(2, "0");
    if (
      (s.save(),
      s.translate(a.x, a.y),
      s.rotate(a.kind === "split" || a.kind === "return" ? a.angle : 0),
      (s.strokeStyle = i.color + t),
      (s.lineWidth = 1.4),
      s.beginPath(),
      a.kind === "return")
    ) {
      s.moveTo(-4, 0), s.lineTo(4, 0);
      for (const [c, r] of [
        [-8, -8],
        [8, -8],
        [8, 8],
        [-8, 8],
      ])
        s.moveTo(c, r - Math.sign(r) * 3),
          s.lineTo(c, r),
          s.lineTo(c - Math.sign(c) * 3, r);
    } else if (a.kind === "split") {
      const c = a.r + 4,
        r = [
          [0, -c],
          [c, 0],
          [0, c],
          [-c, 0],
        ];
      for (let n = 0; n < 4; n++) {
        const f = r[n],
          d = r[(n + 1) % 4];
        s.moveTo(b(f[0], d[0], 0.2), b(f[1], d[1], 0.2)),
          s.lineTo(b(f[0], d[0], 0.8), b(f[1], d[1], 0.8));
      }
    } else {
      const c = a.r + 4;
      for (let r = 0; r < 4; r++) {
        const n = (r * Math.PI) / 2 + 0.22,
          f = ((r + 1) * Math.PI) / 2 - 0.22;
        s.moveTo(Math.cos(n) * c, Math.sin(n) * c), s.arc(0, 0, c, n, f);
      }
    }
    s.stroke(), s.restore();
  }
  drawField(i) {
    if (!this.fieldEnabled) return;
    const a = this.fieldContext,
      s = this.field,
      t = s.size,
      c = this.fieldCanvas.width,
      r = c / (g * 2);
    if (
      (a.setTransform(1, 0, 0, 1, 0, 0),
      a.clearRect(0, 0, c, c),
      a.setTransform(r, 0, 0, r, c / 2, c / 2),
      s.sample(i, this.reduced),
      this.quality > 1 &&
        (this.surface ||
          ((this.surface = new W(s.size)), this.surface.resize(c)),
        this.surface.render(s, this.edgeRadius)))
    ) {
      const e = g + 24;
      this.ctx.drawImage(this.surface.canvas, -e, -e, e * 2, e * 2);
      return;
    }
    const n = Array.from({ length: 8 }, () => new Path2D()),
      f = this.scale < 0.6 || this.dpr === 1 ? 4 : 2;
    for (let e = 0; e < 2; e++)
      for (let o = f; o < t - 1; o += f)
        for (let l = 0; l < t; l += f) {
          const h = e ? l * t + o : o * t + l,
            y = h - (e ? t : 1) * f,
            p = h + (e ? t : 1) * f,
            k = l > 0 ? (s.sx[y] + s.sx[h]) * 0.5 : s.sx[h],
            w = l > 0 ? (s.sy[y] + s.sy[h]) * 0.5 : s.sy[h],
            C = l + f < t ? (s.sx[p] + s.sx[h]) * 0.5 : s.sx[h],
            T = l + f < t ? (s.sy[p] + s.sy[h]) * 0.5 : s.sy[h],
            S = Math.min(7, Math.floor(s.light[h] * 7.99));
          n[S].moveTo(k, w), n[S].quadraticCurveTo(s.sx[h], s.sy[h], C, T);
        }
    a.save(), a.beginPath(), a.arc(0, 0, g - 7, 0, x), a.clip();
    const d = [
      "#97dde91b",
      "#97dde926",
      "#97dde931",
      "#97dde93c",
      "#97dde947",
      "#97dde952",
      "#97dde95d",
      "#97dde968",
    ];
    for (let e = 0; e < n.length; e++)
      (a.strokeStyle = d[e]),
        (a.lineWidth = 0.75 / Math.max(0.7, this.scale)),
        a.stroke(n[e]);
    a.restore(), this.ctx.drawImage(this.fieldCanvas, -g, -g, g * 2, g * 2);
  }
  draw(i, a = 1, s = !1, previewIdentity = !1, chamberReadout = !1) {
    if (!this.background) return;
    if(!this.etched && nightReady())engrave(this,this.background,g);
    const t = this.ctx;
    t.setTransform(1, 0, 0, 1, 0, 0),
      (t.globalAlpha = 1),
      t.drawImage(this.background, 0, 0),
      t.setTransform(
        this.dpr * this.scale,
        0,
        0,
        this.dpr * this.scale,
        this.cx * this.dpr,
        this.cy * this.dpr,
      ),
      (t.lineCap = "round"),
      (t.lineJoin = "round");
    const c = i.time,
      r = i.p,
      n = b(r.px, r.x, a),
      f = b(r.py, r.y, a);
    for (let e = 0; e < i.ring.n; e++) {
      const o = (e / i.ring.n) * x,
        l = i.ring.radius(e, a, c, this.reduced);
      (this.edgeRadius[e] = l),
        (this.edgeX[e] = Math.cos(o) * l),
        (this.edgeY[e] = Math.sin(o) * l);
    }
    for (let e = 0; e < 48; e++) {
      const o = (e / 48) * x,
        l = g + 26;
      this.line(
        Math.cos(o) * l,
        Math.sin(o) * l,
        Math.cos(o) * (l + (e % 4 ? 2.2 : 5)),
        Math.sin(o) * (l + (e % 4 ? 2.2 : 5)),
        e % 4 ? "#57707935" : "#77979665",
        0.85,
      );
    }
    if (
      (this.drawField(a),
      F(t, i.returnHuntGuide),
      this.halo.complete && this.halo.naturalWidth)
    ) {
      t.save(), (t.globalCompositeOperation = "lighter");
      const e = this.reduced ? 0.3 : 1;
      (t.globalAlpha = 0.12 * e),
        t.drawImage(this.halo, n - 38, f - 38, 76, 76);
      for (const o of this.effects) {
        if (o.type !== "bounce" && o.type !== "kill" && o.type !== "resonance")
          continue;
        const l = o.age / o.life,
          h =
            (o.type === "resonance" ? 230 : o.type === "kill" ? 92 : 76) *
            (0.8 + l * 0.35);
        (t.globalAlpha =
          (1 - l) ** 2 * (o.type === "resonance" ? 0.2 : 0.36) * e),
          t.drawImage(this.halo, o.x - h / 2, o.y - h / 2, h, h);
      }
      t.restore();
    }
    etchedSurface(t,g);
    strikeDial(t,g,this.effects,this.reduced);
    this.circle(0, 0, 132, "#6caaa40a", 1),
      (t.textAlign = "center"),
      (t.textBaseline = "middle"),
      (t.fillStyle = "#8fc6c21c"),
      (t.font = "300 58px ui-monospace, SFMono-Regular, Consolas, monospace"),
      s && t.fillText("ECHO", 0, -14),
      (t.fillStyle = "#a6cec42d"),
      (t.font = "10px system-ui, sans-serif"),
      (t.letterSpacing = "3px"),
      t.fillText(
        s ? "R I N G" : i.combo > 1 ? i.combo + "  \u8FDE\u51FB" : "",
        0,
        39,
      ),
      (t.letterSpacing = "0px");
    const d = new Path2D();
    d.moveTo(
      (this.edgeX[191] + this.edgeX[0]) / 2,
      (this.edgeY[191] + this.edgeY[0]) / 2,
    );
    for (let e = 0; e < 192; e++) {
      const o = (e + 1) % 192;
      d.quadraticCurveTo(
        this.edgeX[e],
        this.edgeY[e],
        (this.edgeX[e] + this.edgeX[o]) / 2,
        (this.edgeY[e] + this.edgeY[o]) / 2,
      );
    }
    d.closePath(),
      (t.strokeStyle = i.resonance > 0 ? "#b9ffe513" : "#7be6dd0a"),
      (t.lineWidth = 14),
      t.stroke(d),
      (t.strokeStyle = this.rimFinish),
      (t.lineWidth = 4),
      t.stroke(d),
      (t.strokeStyle = i.resonance > 0 ? "#d6ffe8" : "#cee7df"),
      (t.lineWidth = 1.1),
      t.stroke(d),
      this.circle(0, 0, g - 16, "#8de5d615", 0.65),
      t.save(),
      t.clip(d);
    for (const e of this.effects)
      if (e.type === "resonance") {
        const o = e.age / e.life;
        this.circle(
          e.x,
          e.y,
          o * 750,
          "#b5ffe8" +
            Math.round((1 - o) * 110)
              .toString(16)
              .padStart(2, "0"),
          2.5 * (1 - o),
        );
      }
    t.restore(),
      this.circle(0, 0, 5, "#b1e5e452", 0.8),
      this.circle(0, 0, 10, "#b1e5e420", 0.65),
      i.over ||
        (t.setLineDash([2, 10]),
        i.aimLocked
          ? this.line(
              n,
              f,
              n + Math.cos(r.aim) * 24,
              f + Math.sin(r.aim) * 24,
              "#8de5d61d",
              0.75,
            )
          : this.line(n, f, 0, 0, "#8de5d61d", 0.75),
        t.setLineDash([]));
    if (chamberReadout && !i.over) {
      paintRings(t, i);
      drawReturnChoice(t, i);
    }
    for (const e of i.enemies) {
      const o = b(e.px, e.x, a),
        l = b(e.py, e.y, a),
        h = e.flash > 0 ? "#fff4ef" : e.type === "orbit" ? u.orbit : u.enemy;
      if (e.cue > 0) {
        const y = Math.max(0, Math.min(1, 1 - e.cue / (e.cueDuration || 0.95)));
        (t.globalAlpha = 0.25 + y * 0.5),
          t.setLineDash([2, 5]),
          this.circle(o, l, e.r + 8, h, 0.9),
          t.setLineDash([]),
          t.beginPath(),
          t.arc(o, l, e.r + 8, -Math.PI / 2, -Math.PI / 2 + x * y),
          (t.strokeStyle = h),
          (t.lineWidth = 2),
          t.stroke(),
          previewIdentity && (e.type === "orbit" || e.type === "split")
            ? spawnIdentityGlyph(t, o, l, e.r, e.type, h, y)
            : this.circle(o, l, e.r * y, h, 1),
          (t.globalAlpha = 1);
        continue;
      }
      if (
        (this.glow(e.type === "orbit" ? "orbit" : "enemy", o, l, 62, 0.65),
        this.line(o - e.vx * 0.14, l - e.vy * 0.14, o, l, h + "22", 2),
        t.save(),
        t.translate(o, l),
        e.type === "split")
      )
        t.rotate(c * 0.45),
          t.beginPath(),
          t.moveTo(0, -e.r),
          t.lineTo(e.r, 0),
          t.lineTo(0, e.r),
          t.lineTo(-e.r, 0),
          t.closePath(),
          (t.fillStyle = this.enemyFinishes.split),
          t.fill(),
          (t.strokeStyle = h),
          (t.lineWidth = 1.7),
          t.stroke(),
          e.hp === 2 && (t.rotate(Math.PI / 4), this.circle(0, 0, 5, h + "c0"));
      else {
        (t.fillStyle = this.enemyFinishes[e.type] || this.enemyFinishes.seek),
          t.beginPath(),
          t.arc(0, 0, e.r, 0, x),
          t.fill(),
          this.circle(0, 0, e.r, h, 1.6),
          t.beginPath(),
          t.arc(0, 0, e.r - 2.7, -2.65, -1.1),
          (t.strokeStyle = h + "72"),
          (t.lineWidth = 0.75),
          t.stroke(),
          e.type === "orbit" &&
            (t.rotate(c * e.spin * 1.8),
            (t.strokeStyle = h + "75"),
            (t.lineWidth = 1),
            t.beginPath(),
            t.ellipse(0, 0, e.r + 5, e.r * 0.4, 0, 0, x),
            t.stroke());
        const y = Math.atan2(r.y - e.y, r.x - e.x);
        (t.fillStyle = h),
          t.beginPath(),
          t.arc(Math.cos(y) * 4, Math.sin(y) * 4, 2, 0, x),
          t.fill();
      }
      facet(t,e,Math.atan2(r.y-e.y,r.x-e.x),h);
      t.restore();
    }
    if (chamberReadout && !i.over) drawChamberReadout(t, i, n, f, this.scale);
    for (const e of this.effects) this.drawHurtSource(e);
    for (const e of i.bullets) {
      const o = b(e.px, e.x, a),
        l = b(e.py, e.y, a),
        h = e.bounces > 0,
        y = h ? u.return : u.shot;
      this.glow(h ? "return" : "shot", o, l, h ? 39 : 30, 0.8),
        this.line(
          o - e.vx * 0.055,
          l - e.vy * 0.055,
          o,
          l,
          y + "35",
          h ? 2.5 : 1.6,
        ),
        this.line(o - e.vx * 0.017, l - e.vy * 0.017, o, l, y, h ? 3 : 2.4),
        h && this.circle(o, l, 4.7, y + "9c", 0.8);
      const p = P(e, o, l, this.returnDirectionBuffer);
      p &&
        ((t.strokeStyle = "#fff4d4"),
        (t.lineWidth = 1.1),
        t.beginPath(),
        t.moveTo(p[0], p[1]),
        t.lineTo(p[2], p[3]),
        t.lineTo(p[4], p[5]),
        t.stroke()),
        (t.fillStyle = h ? "#fff4d4" : "#d7ffff"),
        t.beginPath(),
        t.arc(o, l, h ? 1.65 : 1.25, 0, x),
        t.fill();
    }
    for (let e = 1; e < this.trail.length; e++) {
      const o = this.trail[e - 1],
        l = this.trail[e],
        h = Math.max(0, 1 - l.age / l.life),
        y = Math.round(h ** 1.4 * (l.dash ? 130 : 72)),
        p = this.trail[e + 1];
      t.beginPath(),
        t.moveTo((o.x + l.x) / 2, (o.y + l.y) / 2),
        t.quadraticCurveTo(
          l.x,
          l.y,
          p ? (l.x + p.x) / 2 : n,
          p ? (l.y + p.y) / 2 : f,
        ),
        (t.strokeStyle = "#99fbe0" + y.toString(16).padStart(2, "0")),
        (t.lineWidth = (l.dash ? 6 : 2.6) * h),
        t.stroke(),
        l.dash &&
          e % 6 === 0 &&
          !this.reduced &&
          (t.save(),
          t.translate(l.x, l.y),
          t.rotate(l.aim),
          (t.globalAlpha = h * 0.16),
          (t.fillStyle = u.ship),
          t.beginPath(),
          t.moveTo(11, 0),
          t.lineTo(-8, -7),
          t.lineTo(-4, 0),
          t.lineTo(-8, 7),
          t.closePath(),
          t.fill(),
          t.restore());
    }
    if (!i.over) {
      const e = i.aimLocked
          ? r.aim
          : Math.hypot(n, f) > 12
            ? Math.atan2(-f, -n)
            : r.aim,
        o = r.recoil * 2,
        l = this.reduced ? 0 : this.shape.bank,
        h = this.reduced ? 1 : this.shape.stretch;
      this.glow("ship", n, f, r.dash > 0 ? 84 : 59, 0.8),
        r.invulnerable > 0 &&
          this.circle(n, f, 16 + Math.sin(c * 7) * 0.8, "#afeedd60", 1),
        t.save(),
        t.translate(n - Math.cos(e) * o, f - Math.sin(e) * o),
        t.rotate(e),
        t.scale(h, 1 / Math.sqrt(h)),
        manta(t,l,c,r.dash>0,this.shipFinish,this.reduced),
        t.restore(),
        r.dashCooldown > 0 &&
          (t.beginPath(),
          t.arc(
            n,
            f,
            20,
            -Math.PI / 2,
            -Math.PI / 2 + x * (1 - r.dashCooldown / 2.6),
          ),
          (t.strokeStyle = "#bdf9df65"),
          (t.lineWidth = 1),
          t.stroke());
    }
    for (const e of this.effects) {
      if (e.type === "resonance" || (e.type === "hurt" && e.source)) continue;
      const o = e.age / e.life,
        l = Math.round((1 - o) ** 1.6 * 190)
          .toString(16)
          .padStart(2, "0");
      if (e.type === "kill" || e.type === "hurt") {
        const h = 8 + o * (e.type === "hurt" ? 56 : 30);
        if (
          (e.type === "kill" &&
            ((t.fillStyle =
              e.color +
              Math.round((1 - o) ** 3 * 26)
                .toString(16)
                .padStart(2, "0")),
            t.beginPath(),
            t.arc(e.x, e.y, h * 0.76, 0, x),
            t.fill(),
            o < 0.16 &&
              ((t.fillStyle =
                "#e4fff0" +
                Math.round((1 - o / 0.16) * 150)
                  .toString(16)
                  .padStart(2, "0")),
              t.beginPath(),
              t.arc(e.x, e.y, 4 + o * 10, 0, x),
              t.fill())),
          this.circle(e.x, e.y, h, e.color + l, 1.2 * (1 - o) + 0.3),
          e.type === "kill")
        )
          for (let y = 0; y < 5; y++) {
            const p = (y / 5) * x + 0.2;
            this.line(
              e.x + Math.cos(p) * h * 0.65,
              e.y + Math.sin(p) * h * 0.65,
              e.x + Math.cos(p) * (h + 5 * (1 - o)),
              e.y + Math.sin(p) * (h + 5 * (1 - o)),
              e.color + l,
              1,
            );
          }
      } else
        e.type === "bounce"
          ? (this.glow("return", e.x, e.y, 60 + o * 45, (1 - o) * 0.75),
            t.save(),
            t.translate(e.x, e.y),
            t.rotate(e.angle + Math.PI / 2),
            t.beginPath(),
            t.ellipse(0, 0, 5 + o * 27, 2 + Math.sin(o * Math.PI) * 5, 0, 0, x),
            (t.strokeStyle = e.color + l),
            (t.lineWidth = 0.9),
            t.stroke(),
            t.restore())
          : this.circle(e.x, e.y, 12 + o * 20, e.color + l, 0.9);
    }
    for (const e of this.particles) {
      const o = Math.round((1 - e.age / e.life) * 200)
        .toString(16)
        .padStart(2, "0");
      this.line(
        b(e.px, e.x, a),
        b(e.py, e.y, a),
        b(e.px, e.x, a) - e.vx * 0.027,
        b(e.py, e.y, a) - e.vy * 0.027,
        e.color + o,
        1.3,
      );
    }
    t.font = "10px ui-monospace, SFMono-Regular, monospace";
    for (const e of this.labels)
      (t.fillStyle = e.color),
        (t.globalAlpha = Math.min(1, (1 - e.age / e.life) * 2)),
        t.fillText(e.text, e.x, e.y - e.age * 18);
    (t.globalAlpha = 1), t.setTransform(1, 0, 0, 1, 0, 0);
  }
  dispose() {
    this.clear(),
      this.surface?.dispose(),
      (this.halo.src = ""),
      (this.background = null),
      (this.fieldCanvas.width = this.fieldCanvas.height = 1);
    for (const i of Object.values(this.glows)) i.width = i.height = 1;
    (this.glows = {}), (this.canvas.width = this.canvas.height = 1);
  }
}
