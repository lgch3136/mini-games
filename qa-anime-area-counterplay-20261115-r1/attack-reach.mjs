// World tiles, attacker centre to the near edge of the target's footprint.
// Tower fire keeps its own centre-to-centre safety circle. Skill shapes and camp leashes are independent.
export const reachBands=Object.freeze({
  melee:1.85, antler:2.15, stretch:2.55, skirmisher:4.95, ranged:5.4, siege:5.7, marksman:5.9
});
export function strikeDistance(actor,target){
  return actor.range+target.radius;
}
export function inBasicReach(actor,target,distanceSquared){
  if(distanceSquared===undefined){
    const dx=actor.x-target.x,dz=actor.z-target.z;distanceSquared=dx*dx+dz*dz;
  }
  const limit=strikeDistance(actor,target);
  return distanceSquared<=limit*limit+1e-8;
}

