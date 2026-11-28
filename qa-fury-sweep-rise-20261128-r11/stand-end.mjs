// Choose the new sheet once per fall. A late decode never pops the sprite mid-motion.
const ready = new WeakMap();
export function standEndCel(f,role,sheet){
  const down=f.down>0&&f.hp>0&&(f.c.id==="lin"||f.c.id==="mei");
  if(!down){ready.delete(f);return null;}
  if(!ready.has(f))ready.set(f,sheet?.decoded===true);
  return ready.get(f)&&role==="rise/recover" ? sheet : null;
}
