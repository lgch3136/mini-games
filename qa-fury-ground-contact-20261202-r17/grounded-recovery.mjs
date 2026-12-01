// Render lookup only. Hold the current launch/contact schedule and never feed cels back into combat.
export function handCel(role, action, facing) {
  const move=action?.name;
  if ((move!=='jab' && move!=='punch') || !role.startsWith(move+'/')) return null;
  if (role==='punch/return/whiff-late' || role.endsWith('/settle')) return 'inhale';
  const {frame,spec}=action;
  const phase=frame<spec.startup?'load':frame<spec.startup+spec.active?'active':'release';
  return move+(facing<0?'/L/':'/R/')+phase;
}

export function kickRecoveryCel(name, recoveryFrame, recovery, id) {
  if ((name!=='kick' && name!=='highKick') || recoveryFrame<0 || recovery<=0) return null;
  const p=recoveryFrame/recovery;
  // The outward kick and its homeward fold must not share the pushing-out pose.
  // Mei's standing kick folds back into the same grounded action. Even
  // before her optional heel atlas loads, never insert a step from her gait.
  if (id==='mei' && name==='kick') return p<.40 ? 'kick/return' : 'kick/settle';
  if (p<.53) return name+'/return';
  if (p<.77) return 'walkForward/9';
  return name+'/settle';
}
