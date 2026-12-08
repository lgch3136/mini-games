// Field-space receivers read the same projected geometry as the pagoda and the
// paving. A roof can shade a soldier's boots while his raised spear catches sun.
const grids=new WeakMap(),empty=[];
const cell=(x,z)=>Math.floor((x+48)/6)*32+Math.floor((z+48)/6);
export function lightShelter(match,u,ground){
  let grid=grids.get(match);
  if(!grid){
    grid=new Map();
    for(const fort of match.units)if(fort.kind==="tower"||fort.kind==="core"){
      const entry={fort,y:ground(fort.x,fort.z)};
      for(let i=Math.floor((fort.x+42)/6);i<=Math.floor((fort.x+54)/6);i++)
        for(let j=Math.floor((fort.z+42)/6);j<=Math.floor((fort.z+54)/6);j++){
          const key=i*32+j;
          if(!grid.has(key))grid.set(key,[]);
          grid.get(key).push(entry);
        }
    }
    grids.set(match,grid);
  }
  let best=null,dist=25;
  for(const e of grid.get(cell(u.x,u.z))||empty){
    const f=e.fort,dx=u.x-f.x,dz=u.z-f.z,d2=dx*dx+dz*dz;
    if(d2<dist && !(f.dead&&f.kind==="core")){best=e;dist=d2;}
  }
  return best;
}
export const roofReceiver=`
uniform sampler2D roofAtlas;
float roofSun(vec3 p,vec4 tower){
  if(tower.w<0.)return 1.;
  float kind=mod(tower.w,4.),scale=kind<.5?.87:kind<1.5?1.:kind<2.5?1.07:1.;
  vec3 local=(p-tower.xyz)/scale;
  vec2 cell=(local.xz+vec2(.4333333,-.3333333)*local.y-vec2(-2.75,-4.05))/7.;
  if(any(lessThan(cell,vec2(0.)))||any(greaterThan(cell,vec2(1.))))return 1.;
  vec2 uv=(vec2(mod(tower.w,4.),floor(tower.w/4.))*80.+.5+cell*79.)/vec2(320.,160.);
  vec2 field=texture(roofAtlas,uv).rg;
  return 1.-smoothstep(.065,.23,5.1*field.r-local.y)*field.g;
}`;

// Plane-space distances describe a soft cast shadow. The feet, torso, helmet
// and weapon use distinct heights, all projected away from the actual sun.
export const companyShadowVertex=`precision highp float;
in vec3 position;in vec4 anchor,marchPose,roof;in vec2 slope;
uniform mat4 projectionMatrix,modelViewMatrix;
out vec2 receiver;flat out vec4 gait;flat out vec4 caster;out vec3 worldPoint;
void main(){
  receiver=vec2(position.x*2.95+.27,(position.y-.5)*2.95-.22);
  float scale=anchor.w>=2.?1.27:1.;receiver*=scale;
  worldPoint=anchor.xyz+vec3(receiver.x,dot(slope,receiver)+.027,receiver.y);
  receiver/=scale;gait=marchPose;caster=roof;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(worldPoint,1.);
}`;
export const companyShadowFragment=`precision highp float;
in vec2 receiver;flat in vec4 gait;flat in vec4 caster;in vec3 worldPoint;out vec4 ink;
${roofReceiver}
float capsule(vec2 p,vec2 a,vec2 b,float r,float blur){
  vec2 d=b-a;float t=clamp(dot(p-a,d)/max(dot(d,d),.0001),0.,1.);
  return 1.-smoothstep(r-blur,r+blur,length(p-a-t*d));
}
vec2 sunProject(vec2 local,float y){
  return vec2(gait.y*local.x+gait.x*local.y,-gait.x*local.x+gait.y*local.y)+vec2(.433333,-.333333)*y;
}
void main(){
  vec2 p=receiver;float wave=gait.z;bool cart=gait.w>1.5;
  float shade=0.,heel=0.;
  if(cart){
    shade=capsule(p,sunProject(vec2(0.,-.26),.44),sunProject(vec2(0.,.31),.71),.35,.095);
    shade=max(shade,.85*capsule(p,sunProject(vec2(0.,.23),.78),sunProject(vec2(0.,.78),.91),.14,.074));
    heel=capsule(p,sunProject(vec2(-.27,-.22),0.),sunProject(vec2(.27,.22),0.),.25,.15);
  }else{
    vec2 hip=sunProject(vec2(0.),.56),chest=sunProject(vec2(0.,.015),.99),head=sunProject(vec2(0.,.015),1.24);
    vec2 l=sunProject(vec2(-.16,.065+.255*wave),.03),r=sunProject(vec2(.16,.065-.255*wave),.03);
    shade=max(capsule(p,l,hip,.102,.057),capsule(p,r,hip,.102,.057));
    shade=max(shade,capsule(p,hip,chest,.234,.072));
    shade=max(shade,capsule(p,head,head,.229,.078));
    vec2 hand=sunProject(vec2(.30,.22-.10*wave),.86);
    shade=max(shade,capsule(p,chest,hand,.108,.057));
    if(gait.w<.5)shade=max(shade,.84*capsule(p,hand,sunProject(vec2(.32,.55),1.53),.049,.047));
    else shade=max(shade,.86*capsule(p,sunProject(vec2(-.19,.33),.86),sunProject(vec2(.33,.36),.91),.071,.055));
    heel=max(capsule(p,l,l,.14,.083),capsule(p,r,r,.14,.083));
  }
  if(max(shade,heel)<.013)discard;
  float sun=roofSun(worldPoint,caster);
  float a=.39*sun*shade+.29*heel*(1.-.39*sun*shade);
  ink=vec4(.072,.12,.18,a);
}`;
