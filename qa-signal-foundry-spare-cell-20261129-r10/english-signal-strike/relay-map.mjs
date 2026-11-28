import {openedExit} from "./exit-bearing.mjs";
// First-room handoff, render-only. No enemies or extra locations exposed.
export function relayMapGoal(world) {
  if(world.map.id!=="foundry")return null;
  const relay=world.props[world.zone],opened=openedExit(world);
  if(opened)return {...opened,zone:world.zone};
  if(world.objectives.some(n=>n.kind==="isolator"&&n.zone===world.zone&&!n.done))return {kind:"fork",zone:world.zone};
  return {kind:world.remaining===0?"connect":"locked",x:relay.x,z:relay.z,zone:world.zone};
}
export function mapNorthBounds(goal) {
  // Original fork scale, then the whole room through the actual exit.
  const z=52*(goal.zone||0);return goal.kind==="fork"&&z===0?{front:5,back:-37}:{front:5-z,back:-51-z};
}
