// Optional keyboard access to the same lit target used by the on-screen marker.
export function freightCannonPoint(boss, center=boss.x) {
  return {x:center-100,y:boss.y-(boss.cannons[0]>0?82:117)};
}
export function freightKeyAngle({player, boss, camera, width, ready, held, manual}, aimAt) {
  if(!ready||!held||manual||!Number.isFinite(width)||width<=0)return null;
  const target=freightCannonPoint(boss);
  if(target.x-camera<4||target.x-camera>width-4)return null;
  const dx=target.x-player.x,dy=target.y-(player.y-(player.crouch?25:45));
  // At point-blank distances the normal muzzle can already be beyond the target.
  if(Math.hypot(dx,dy)<40)return null;
  return aimAt(player,{x:target.x-camera,y:target.y},camera);
}
