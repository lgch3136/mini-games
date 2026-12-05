// View only: upper-body transform around a fixed waist; never feeds combat.
const rise=[0,.56,.93,1,.86,.56,.26,0];
const transfer=[0,0,0,0,.24,.65,1,.48];
export function linHeavyPoseCue(f,role,{live=false,overridden=false}={}){
  const a=f.action;
  if(!live||overridden||f.c?.id!=="lin"||f.y!==0||f.hp<=0||f.down||f.stun||f.state!=="attack"||
    a?.name!=="punch"||!Number.isInteger(a.frame)||a.frame<0||!Number.isInteger(a.spec?.startup)||
    a.spec.startup<2||!(a.spec.active>=1)||!(a.spec.recovery>=1)) return null;
  if(a.frame<a.spec.startup&&(role==="punch/load"||role==="punch/commit")){
    const i=Math.round(a.frame*7/(a.spec.startup-1));
    const back=rise[i], forward=transfer[i];
    return {phase:i<4?"load":"commit",shear:.22*back-.24*forward,height:1-.23*back-.07*forward};
  }
  const k=a.frame-a.spec.startup-a.spec.active;
  if(!a.connected&&k>=0&&k<Math.min(13,a.spec.recovery)&&
     (role==="punch/return/whiff"||role==="punch/return/whiff-late"||role==="punch/return"||role==="punch/settle")){
    const t=k/Math.min(13,a.spec.recovery), fold=t<.23?.58+.42*t/.23:1-(t-.23)/.77;
    return {phase:"miss",shear:.23*fold,height:1-.18*fold};
  }
  return null;
}
