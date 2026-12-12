// Shared world-space illumination for the floor, models and batched troops.
// Shadow blockers are selected only from the same visible units as the renderer.
// A finite segment source is sampled at the closest point, never its midpoint.
export function followLight(T,height){
  const follow=new T.Vector4(0,0,0,0),key=new T.Vector3(),occluders=Array.from({length:5},()=>new T.Vector4(0,0,0,0));
  const rank=new Float32Array(occluders.length);
  const bounds=new T.Vector4();
  const uniforms={lightBounds:{value:bounds},heroLantern:{value:follow},lanternKey:{value:key},casters:{value:occluders}};
  let prior=-1,hero=-1;
  function reset(){bounds.set(1,1,-1,-1);follow.set(0,0,0,0);key.set(0,0,0);for(const v of occluders)v.w=0;prior=-1;hero=-1;}
  function update(view,lights,visible){
    const now=view.poseTime??view.time,dt=Math.max(0,now-prior);
    const player=view.units.find(u=>u.id===view.playerId);
    if(!player||player.dead||player.sceneryOnly||player.unknownOrigin||view.rehearsal||!Number.isFinite(now+player.x+player.z)){
      follow.w=0;hero=-1;
    }else{
      // A short inertial lag during a stride. Teleport, respawn, seeking or a
      // changed observer invalidate the history immediately.
      const face=player.face??0,dx=player.x+.15*Math.sin(face),dz=player.z+.15*Math.cos(face);
      const cut=hero!==player.id||now<prior||dt>.3||Math.hypot(dx-follow.x,dz-follow.z)>1.24;
      const k=cut?1:1-Math.exp(-dt*16);
      follow.x+=(dx-follow.x)*k;follow.z+=(dz-follow.z)*k;
      follow.y=height(follow.x,follow.z);hero=player.id;
      const a=player.action;
      const power=a?.kind==="skill"?1.0:a?.kind==="attack"?.44:0;
      follow.w+=(.86+.035*Math.sin(2.6*now)+.39*power-follow.w)*(cut?1:1-Math.exp(-dt*(power?19:7)));
      key.set(1,.855,.60);
    }
    prior=now;rank.fill(0);
    for(const o of occluders)o.w=0;
    // Conservative extent of every active segment in map coordinates.
    bounds.set(1e6,1e6,-1e6,-1e6);
    for(const l of lights){
      if(l.score<.012)break;
      bounds.x=Math.min(bounds.x,l.x+Math.min(0,l.sx)-l.radius);
      bounds.y=Math.min(bounds.y,l.z+Math.min(0,l.sz)-l.radius);
      bounds.z=Math.max(bounds.z,l.x+Math.max(0,l.sx)+l.radius);
      bounds.w=Math.max(bounds.w,l.z+Math.max(0,l.sz)+l.radius);
    }
    if(bounds.x>bounds.z)return;
    for(const u of view.units){
      if(u.dead||u.hp<=0||u.sceneryOnly||u.unknownOrigin||!Number.isFinite(u.x+u.z)||visible&&!visible(u))continue;
      const r=u.kind==="tower"?.83:u.kind==="keeper"?.78:u.kind==="camp"?.54:u.kind==="hero"?.36:u.kind==="minion"?.235:0;
      if(!r)continue;
      let best=0;
      for(let i=0;i<2;i++){
        const l=lights[i];if(l.score<.012)break;
        const dx=u.x-l.x,dz=u.z-l.z,t=Math.min(1,Math.max(0,(dx*l.sx+dz*l.sz)/Math.max(.001,l.sx*l.sx+l.sz*l.sz)));
        const dist2=(dx-t*l.sx)**2+(dz-t*l.sz)**2;
        if(dist2>l.radius*l.radius||dist2<r*r*.62)continue;
        best=Math.max(best,r*l.score/(.65+dist2));
      }
      let j=0;for(let i=1;i<rank.length;i++)if(rank[i]<rank[j])j=i;
      if(best<=rank[j])continue;
      rank[j]=best;occluders[j].set(u.x,height(u.x,u.z),u.z,r);
    }
  }
  reset();return {uniforms,reset,update};
}
export const keyShader=`
uniform highp vec4 heroLantern;
uniform vec3 lanternKey;
uniform highp vec4 lightBounds;
bool hasLocalCast(vec3 p){
  return all(greaterThanEqual(p.xz,lightBounds.xy)) && all(lessThanEqual(p.xz,lightBounds.zw));
}
float followFall(vec3 p){
  vec2 axis=p.xz-heroLantern.xz+vec2(.21,.16)*(p.y-heroLantern.y);
  axis.y*=.87;
  float gain=max(0.,1.-dot(axis,axis)*.118);
  return heroLantern.w*gain*gain;
}
vec3 portraitLight(vec3 p,vec3 n){
  float f=followFall(p);if(f<.0001)return vec3(0.);
  vec3 key=normalize(heroLantern.xyz+vec3(-1.34,3.74,-.88)-p);
  float front=max(0.,dot(n,key)),cool=max(0.,dot(n,vec3(.78,.27,-.55)));
  return f*(lanternKey*(.036+.395*front*front)+vec3(.083,.185,.31)*cool*cool);
}
`;
export const groundShadows=`
uniform highp vec4 casters[5];
float localVisibility(vec3 p,vec4 lamp,vec4 span){
  if(lamp.w<=0.)return 1.;
  vec3 beam=p-lamp.xyz;
  vec3 ray=span.xyz*clamp(dot(beam,span.xyz)*span.w,0.,1.)-beam;
  if(dot(ray,ray)*lamp.w>=1.)return 1.;
  float r2=max(dot(ray.xz,ray.xz),.001),transmit=1.;
  for(int i=0;i<5;i++){
    vec4 c=casters[i];if(c.w<.01)continue;
    vec2 d=c.xz-p.xz;float t=dot(d,ray.xz)/r2;
    if(t<=0.||t>.975)continue;
    float across=length(d-ray.xz*t),y=p.y+t*ray.y-c.y;
    float width=c.w*(.78+.22*smoothstep(.0,.45,y));
    float edge=.062+.29*t;
    float hit=(1.-smoothstep(width-edge,width+edge,across))*
      (1.-smoothstep(2.9*c.w,4.15*c.w,y))*smoothstep(.0,.16,t)*(1.-smoothstep(.78,.978,t));
    transmit=min(transmit,1.-.79*hit);
  }
  return transmit;
}
vec3 floorRadiance(vec3 p,vec3 n,out float visibility){
  if(!hasLocalCast(p)){visibility=1.;return portraitLight(p,n)*.61;}
  float a=localVisibility(p,spellPointA,spellSpanA),b=localVisibility(p,spellPointB,spellSpanB);
  visibility=min(a,b);
  return a*lightAtSurface(p,n,spellPointA,spellSpanA,spellTintA)+b*lightAtSurface(p,n,spellPointB,spellSpanB,spellTintB)
    +lightAtSurface(p,n,spellPointC,spellSpanC,spellTintC)+lightAtSurface(p,n,spellPointD,spellSpanD,spellTintD)
    +portraitLight(p,n)*.61;
}
`;
