import {routes,measure,along,stoneLandmarks,bridgeRails} from "./estuary-map.mjs?v=riverlight2";
import {stoneClearance} from "./garden-stones.mjs?v=riverlight2";

// The player's lane follows the centre of each tower. Marching orders instead
// follow two surveyed shoulders which reconnect to that centre after the plinth.
const surveys=new WeakMap();
const clearance=.47;
function offsetAt(distance,seat,flank,width) {
  const t=Math.max(0,Math.min(1,(5.8-Math.abs(distance))/3.4));
  return seat+(flank*width-seat)*t*t*(3-2*t);
}
function survey(tower,route) {
  const at=measure(route,tower.x,tower.z).at,lanes=new Map();
  const stone=[...stoneLandmarks,...bridgeRails].filter(s=>s&&Math.abs(s.x-tower.x)<9&&Math.abs(s.z-tower.z)<9);
  for(const seat of [-.76,0,.76]){
    let best=null,rank=-Infinity;
    for(const flank of [-1,1])for(const width of [2.16,2.53,2.92,3.30]){
      let margin=Infinity;
      for(let t=-5.8;t<=5.81;t+=.24){
        const p=along(route,at+t,offsetAt(t,seat,flank,width));
        margin=Math.min(margin,Math.hypot(p.x-tower.x,p.z-tower.z)-1.31-clearance);
        for(const rock of stone)margin=Math.min(margin,stoneClearance(rock,p.x,p.z,clearance));
      }
      const preferred=seat===0?2.48:flank===Math.sign(seat)?2.22:2.98;
      const score=Math.min(.49,margin)*4-Math.abs(width-preferred)*.48+
        (flank===Math.sign(seat)?.32:0);
      if(score>rank){rank=score;best={flank,width,margin};}
    }
    lanes.set(seat,best);
  }
  return {at,lanes};
}
export function keepPassage(match,unit,target,route,pos,end){
  if(unit.kind!=="minion"||Math.abs(end-pos.at)<1.2)return null;
  const sign=Math.sign(end-pos.at),tier=1,lane=unit.lane+1;
  // A real target in range is handled by the combat system before steering.
  for(const team of [unit.team,1-unit.team]){
    const tower=match.fieldKeeps[team][lane][tier];
    if(tower.dead||tower.hp<=0||tower===target||Math.abs(tower.x-unit.x)>8.2||Math.abs(tower.z-unit.z)>8.2)continue;
    let pass=surveys.get(tower);if(!pass){pass=survey(tower,route);surveys.set(tower,pass);}
    const delta=(pass.at-pos.at)*sign;
    if(delta>7.4||delta< -5.5||(end-pass.at)*sign< -1.8)continue;
    const seat=Math.abs(unit.pathOffset||0)<.4?0:Math.sign(unit.pathOffset)*.76,side=pass.lanes.get(seat);
    if(!side||side.margin<.02)continue;
    const t=pos.at+sign*Math.min(1.32,Math.abs(end-pos.at));
    return {point:along(route,t,offsetAt(t-pass.at,unit.pathOffset||0,side.flank,side.width)),tower};
  }
  return null;
}
