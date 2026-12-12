// Distances are relative to the tracked upper-chest anchor, in the rig's
// metres. Fit the sweep over a whole stroke, never the instantaneous racket
// position: otherwise the camera twitches at the string-bed contacts.
export function openStage(stage,cast,bio) {
  if(!stage.width||!stage.height||!bio?.width)return null;
  const overlap=cast?Math.min(stage.bottom,cast.bottom)-Math.max(stage.top,cast.top):0;
  const pad=Math.max(7,.008*stage.width);
  const left=Math.max(stage.left,overlap>stage.height*.5?cast.right:stage.left)+pad;
  const right=Math.min(stage.right,bio.left)-pad;
  if(right-left<stage.width*.22)return null;
  return {anchor:((left+right)*.5-stage.left)/stage.width, room:(right-left)/stage.height};
}
// A hard max has a kink at each hand-off between the body, racket and
// shuttle. Round it outwards so a slow swipe doesn't jerk the lens.
function outerBlend(a,b,r) {
  const edge=Math.max(0,r-Math.abs(a-b));
  return Math.max(a,b)+edge*edge/(4*r);
}
function reach(c,s,up) {
  const body=Math.hypot(c*(.425-.070*up),s*.288)+s*.006;
  const bird=.183*c+.316*s+.101;
  const wrist=.13*c-.198*s+.087;
  const oval=.172-(.378+.365*up)*c+(.731-.04*up)*s;
  return outerBlend(outerBlend(body,bird,.046),outerBlend(wrist,oval,.035),.046);
}
function fit(c,s,up,room,base,out,portrait) {
  const left=reach(-c,-s,up),right=reach(c,s,up);
  const mid=(left-right)*.5, radius=(left+right)*.5;
  const half=outerBlend(base,radius/room,.041);
  const free=half*room-radius;
  const desired=(portrait?.015+.062*up:.064+.177*up)*c;
  // Ease toward the face on wide displays. tanh keeps both edges in bounds.
  out.x=mid+free*Math.tanh((desired-mid)/Math.max(.001,free));
  out.half=half;
}
// Blend the two safe compositions using the smooth anticipation of the toss.
// Signed yaw matters. When turned to see 67 the racket is on the other side.
export function framePractice(out,yaw,phase,room,base,portrait=false) {
  const c=Math.cos(yaw),s=Math.sin(yaw);
  fit(c,s,0,room,base,out,portrait);
  const x=out.x, half=out.half;
  if(phase>0){
    fit(c,s,1,room,base+.149,out,portrait);
    out.x=x+(out.x-x)*phase;
    out.half=half+(out.half-half)*phase;
  }
  out.drop=Math.max(0,out.half-base-.149*phase)*.62;
  return out;
}

function fullReach(c,s){
  // Same sweep about the standing foot, which does not follow the eye line.
  // Reserve a wedge for the planted foot and the elbow on the return.
  return outerBlend(.486,outerBlend(.229-.319*c+.745*s,.198-.697*c+.718*s,.046),.066);
}
// The full view normally stays perfectly still: leave it there until the
// sweep actually needs space. In narrow gaps pan first, then zoom back.
export function frameStanding(out,yaw,room,base) {
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const left=fullReach(-c,-s),right=fullReach(c,s);
  out.half=outerBlend(base,(left+right)*.5/room,.035);
  const limit=out.half*room;
  out.x=outerBlend(0,left-limit,.04)-outerBlend(0,right-limit,.04);
  return out;
}

// Give a tall phone a chest-up view instead of spending half the first
// screen above the hair. Fade out the lift for short or square stages.
export function mobilePortrait(aspect) {
  const t=Math.min(1,Math.max(0,(.955-aspect)/.326));
  return .047*t*t*(3-2*t);
}


// One source of truth for the upper camera and the projected rig tests.
export const portraitHeight=.546;
export function chestAim(phase,drop,aspect,portrait){
  return -.019+.056*phase-drop-(portrait?mobilePortrait(aspect):0);
}
export function chestScale(aspect){
  return Math.max(portraitHeight,.526/aspect);
}


// The loading portrait and the first live frame use the same optical
// centre. Distances are in actor space until the final CSS projection.
export const entryYaw=[.16,.21,.26,.21,.19,-.16,.25,-.038];
const closeLens=[.682,1.14,.744,.76,.714,.662,.81];
const baseScale=[1,.90,1,1,1,.76,1,.89];
export function daisSize(id,portrait){
  return baseScale[id]*(portrait?.92:1);
}
export function frameActor(out,id,near,aspect,pivot,stageRoom,yaw=entryYaw[id],phase=0){
  const portrait=pivot===.5;
  out.axis=pivot;
  out.dy=0;
  out.x=near?.015:0;
  out.drop=0;
  const span=portrait?1.19*daisSize(id,true):.93;
  const lens=near?(id===7?chestScale(aspect):closeLens[id]*Math.max(1,.94/aspect)):
    Math.max(id===5?1.20:id===7?1.25:id===1?1.34:portrait?1.58:1.55,span/aspect);
  out.half=lens;
  if(id!==7)return out;
  if(stageRoom||portrait){
    const room=portrait?aspect:stageRoom.room;
    if(near){
      framePractice(out,yaw,phase,room,lens,portrait);
      out.dy=chestAim(phase,out.drop,aspect,portrait);
    }else frameStanding(out,yaw,room,lens);
    if(!portrait)out.axis=stageRoom.anchor;
  }else if(near){
    out.x=.077+.17*phase;
    out.dy=chestAim(phase,0,aspect,false);
    out.half+=.149*phase;
  }
  return out;
}

// Bake generous vertical margins. On a thin phone the real lens widens
// to contain the racket; without this overscan a hard edge cuts the shirt.
export function plateView(id,near,aspect,pivot,stageRoom){
  const reference=frameActor({},id,near,1.5,.5,null);
  const actual=frameActor({},id,near,aspect,pivot,stageRoom);
  const scale=reference.half/actual.half;
  const x=actual.axis+(actual.x-reference.x)/(2*actual.half*aspect);
  const slope=near?.34:1.03;
  const y=.5+(actual.dy-reference.dy)*Math.cos(Math.atan(slope/6.25))/(2*actual.half);
  return {x,y,height:scale*(near?1.60:1.20)};
}
