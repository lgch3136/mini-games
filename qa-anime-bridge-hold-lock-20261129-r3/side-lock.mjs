// A farm/siege input can stop click-to-chase without forgetting an in-range J lock.
// If nothing is in range for either action, preserve the player's existing movement order.
export function separateSideAttack(match, chosenSideTarget, lockEligible) {
  if (!match.groundOrder) return;
  const id = match.groundOrder.id;
  const locked = id == null ? null : match.units.find(u => u.id === id && lockEligible(u));
  if (!chosenSideTarget && !locked) return;
  match.groundOrder = null;
  if (locked) match.touchTargetId = locked.id;
}
