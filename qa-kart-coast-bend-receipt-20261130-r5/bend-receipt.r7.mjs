// Passive one-lap first-pass receipt. Has no controls, clock or physics writes.
export const GATES = Object.freeze([920, 949, 988, 1031, 1040]);
const round = (n, digits = 1) => Number(n.toFixed(digits));
function stat(samples) {
  if (!samples.length) return null;
  const sorted = [...samples].sort((a,b)=>a-b);
  return { n: sorted.length, median:round(sorted[Math.floor(sorted.length*.5)],2),
    p95:round(sorted[Math.floor(sorted.length*.95)],2) };
}
export class BendProbe {
  constructor(getMetrics = () => null) {
    this.getMetrics = getMetrics;
    this.crossings = [];
    this.driftStart = null;
    this.driftRelease = null;
    this.lastApproachDrift = null;
    this.carryIn = false;
    this.entryPace = null;
    this.peak = -Infinity;
    this.events = [];
    this.done = false;
    this.invalid = null;
  }
  step(before, after, events) {
    if (this.done || this.invalid) return;
    if (!Number.isFinite(before.s) || !Number.isFinite(after.s)) return;
    const enter = before.s < GATES[0] && after.s >= GATES[0];
    const tracking = this.crossings.length > 0;
    if ((tracking || enter) && events.some(e => e.type === "reset")) {
      this.invalid = "弯中重置，本趟不比较"; return;
    }
    if (tracking && after.s-before.s > 5) {
      this.invalid = "弯内位置跳变，本趟不比较"; return;
    }
    if (tracking && after.s < this.peak - 0.5) {
      this.invalid = "弯段内折返，本趟不比较"; return;
    }
    const eventS=round(after.s);
    const start=events.some(e=>e.type==="driftStart");
    if (!tracking && !enter && after.s<GATES[0] && start) {
      this.lastApproachDrift=eventS;
    }
    if (!tracking && !enter && events.some(e=>e.type==="reset")) {
      this.lastApproachDrift=null;
    }
    if (enter && !tracking) {
      this.carryIn=Boolean(before.drift || before.miniReady > 0);
      const sources=p=>[
        p.drift&&"漂移",p.miniReady>0&&"待喷",p.miniTime>0&&"小喷",
        p.boostTime>0&&"氮气",p.turboTime>0&&"加速板"
      ].filter(Boolean);
      this.entryPace={pre:sources(before),post:sources(after),
        edge:events.some(e=>["pad","boost","miniTurbo"].includes(e.type))};
    }
    if (tracking || enter) this.peak=Math.max(this.peak,after.s);
    if ((tracking || enter) && after.s >= GATES[0] && after.s <= GATES.at(-1)) {
      if (before.phase === "slide" && after.phase === "recover") {
        if (this.driftRelease == null) this.driftRelease = eventS;
        this.events.push({at:eventS,type:"driftRelease"});
      }
      for (const e of events) {
        if (e.type === "driftStart" && this.driftStart == null) this.driftStart=eventS;
        if (["driftStart","driftComplete","cutDrift","miniTurbo","crash"].includes(e.type)) {
          this.events.push({at:eventS,type:e.type});
        }
      }
    }
    for (const marker of GATES) {
      if (this.crossings.some(c=>c.m===marker) || !(before.s < marker && after.s>=marker)) continue;
      if (marker!==GATES[this.crossings.length] || after.s-before.s>5) {
        this.invalid = "未连续驶过测试线，本趟不比较"; return;
      }
      const t=(marker-before.s)/(after.s-before.s);
      this.crossings.push({m:marker,kmh:round((before.speed+(after.speed-before.speed)*t)*3.6),s:round(before.time+(after.time-before.time)*t,3)});
      if (marker===GATES.at(-1)) this.done=true;
    }
  }
  report() {
    const events = this.events.filter(e=>e.at>=GATES[0]&&e.at<=GATES.at(-1));
    const tally=Object.fromEntries(["miniTurbo","cutDrift","crash"].map(k=>[k,events.filter(e=>e.type===k).length]));
    return { complete:this.done&&!this.invalid, invalid:this.invalid, driftStart:this.driftStart, driftRelease:this.driftRelease,
      carryIn:this.carryIn, entryPace:this.entryPace, approachDrift:this.carryIn?this.lastApproachDrift:null,
      gates:this.crossings.map(x=>({...x})), events:events.map(x=>({...x})),...tally,
      time:this.done?round(this.crossings.at(-1).s-this.crossings[0].s,3):null,
      perf:this.getMetrics() };
  }
}
export function compareWindow(frames, work) {
  return { frame:stat(frames), work:stat(work) };
}

export function attachBendReceipt(race) {
  if (race.track.id !== 0 || race.mode !== "cruise") return race;
  const frames=[],drawTimes=[];
  const receipt=new BendProbe(()=>compareWindow(frames,drawTimes));
  const original=race.step;
  race.step=function(input,dt) {
    if (receipt.done || receipt.invalid) { original.call(this,input,dt);return; }
    const snap=()=>({s:this.p.progress,speed:this.p.speed,time:this.time,drift:this.p.drift,phase:this.p.driftPhase,
      miniReady:this.p.miniReady,miniTime:this.p.miniTime,boostTime:this.p.boostTime,turboTime:this.p.turboTime});
    const before=snap();
    original.call(this,input,dt);
    receipt.step(before,snap(),this.events);
  };
  race.bendReceipt=receipt;
  race.recordBendFrame=(frame,draw)=>{
    if (receipt.done||receipt.invalid||receipt.crossings.length===0||frames.length>=8000) return;
    if (Number.isFinite(frame)&&frame>0&&Number.isFinite(draw)&&draw>=0) {
      frames.push(frame);drawTimes.push(draw);
    }
  };
  return race;
}
