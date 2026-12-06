// Draw a muted glimpse of the existing guard sprite through the part of
// Suye's body that hides the sweep. Never move the art or collision geometry.
const smooth=(t)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
export function sweepReadAmount(boss, dx, dy) {
  if (!boss || boss.dead || boss.choice !== 1) return 0;
  if (!["tell","sweep","recover"].includes(boss.state)) return 0;
  // Horizontal and vertical fade avoid a hard on/off edge on approach and jump.
  const amount=smooth((.91-Math.abs(dx))/.38)*smooth((.92-Math.abs(dy))/.48);
  return amount * (boss.state==="recover" ? .48 : .37);
}
export function drawGuardReadThrough(view,world,alpha,visualFoeFrame) {
  if (world.stage!==2 || !world.bossLocked || world.bossDefeated) return;
  const e=world.enemies.find(row=>row.kind==="boss"&&!row.dead);
  const h=view.hero;
  if (!e || !Number.isFinite(h.x) || !Number.isFinite(h.y)) return;
  const x=e.px+(e.x-e.px)*alpha, y=e.py+(e.y-e.py)*alpha;
  const amount=sweepReadAmount(e,h.x-x,h.y-y);
  if (amount<.012) return;
  const {f,isSweep,left,bottom,width,height}=visualFoeFrame(view,e);
  const atlas=isSweep?view.sweepAtlas:view.foeAtlas;
  if (!atlas) return;
  const face=(e.state==="sweep"?(e.lockDir||e.facing):e.facing)||1;
  const [sx,sy]=view.screen(x,y),[hx,hy]=view.screen(h.x,h.y),u=view.unit;
  const crouch=world.player.stun>0 || h.pose==="land" || h.pose==="landing";
  const c=view.context;
  c.save();
  try {
    c.beginPath();
    // Keep the glimpse below the hero's face, across the waist and forearms.
    c.ellipse(hx,hy-(crouch?.53:.75)*u,.37*u,.43*u,0,0,Math.PI*2);
    c.clip();
    c.globalAlpha*=amount;
    c.translate(sx,sy);
    c.scale(face,1);
    const recoil=e.stun>0?-Math.min(.16,e.stun*.7):0;
    c.drawImage(atlas,...f.rect,(left+recoil)*u,bottom*u,width*u,height*u);
  } finally { c.restore(); }
}
