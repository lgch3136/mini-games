// Two light fronts can cross the same receiver. The borrowed surface colour
// remains in the wake, so water, soil and bridge tiles react differently.
export const waveFragment=`
uniform vec4 fieldWaveA,fieldWaveB,waveDyeA,waveDyeB;
uniform vec2 waveAimA,waveAimB;
vec3 frontOn(vec3 surface,vec2 p,float wet,vec4 wave,vec4 dye,vec2 aim){
  if(wave.w<.002)return surface;
  vec2 offset=p-wave.xy;float rr=dot(offset,offset),reach=wave.z+dye.w*3.;
  if(rr>reach*reach)return surface;
  float r=sqrt(max(.0001,rr));vec2 radial=offset/r;
  // The wave splits on water. Its shorter second crest follows the same
  // wavefront; dry ground keeps a narrow warm edge with a soft occlusion wake.
  float branch=dot(radial,aim),crossing=dot(radial,vec2(-aim.y,aim.x));
  float bend=sin(4.7*crossing+1.13*branch+wave.z*2.)*.12;
  float d=(r-wave.z)/dye.w+bend*(.36+.64*wet);
  float first=exp(-2.7*d*d),second=exp(-4.7*(d+1.34)*(d+1.34));
  float filaments=.64+.36*smoothstep(-.65,.83,cos(14.*crossing+branch*4.+wave.z));
  float sector=mix(.27,1.,smoothstep(-.78,.80,branch));
  float power=wave.w*sector;
  vec3 waveColour=mix(dye.rgb,vec3(.96,.96,1.),.23*first);
  vec3 flash=waveColour*(first*filaments+(.15+.52*wet)*second)*power;
  vec3 shadow=surface*(1.-min(.22,power*.18*exp(-1.8*(d+.67)*(d+.67))));
  return shadow+(1.-clamp(shadow,0.,.95))*(1.-exp(-flash*(.77+.68*wet)));
}
vec3 surfaceWaves(vec3 colour,vec2 p,float wet){
  return frontOn(frontOn(colour,p,wet,fieldWaveA,waveDyeA,waveAimA),p,wet,fieldWaveB,waveDyeB,waveAimB);
}`;
export function groundWaves(T){
  const fields=[new T.Vector4(),new T.Vector4()],dyes=[new T.Vector4(),new T.Vector4()],aims=[new T.Vector2(),new T.Vector2()];
  const uniforms={fieldWaveA:{value:fields[0]},fieldWaveB:{value:fields[1]},waveDyeA:{value:dyes[0]},waveDyeB:{value:dyes[1]},waveAimA:{value:aims[0]},waveAimB:{value:aims[1]}};
  const entries=Array.from({length:18},()=>({end:-1}));
  const best=[null,null],rank=[0,0];let index=0;
  function add(e,slot,ink,time){
    const strike=e.type==="hit"&&e.damage>0,area=e.type==="burst"&&e.shape!=="line"&&e.radius>0;
    if(!ink||e.unknownOrigin||e.sceneryOnly||(!area&&!strike))return;
    const x=strike?(e.contactX??e.targetX):e.x,z=strike?(e.contactZ??e.targetZ):e.z;
    if(!Number.isFinite(x+z))return;
    const spell=slot>=0,wide=area&&e.radius>1.22;
    const reach=wide?Math.min(5.6,e.radius):area?.95:spell?(slot===2?2.30:1.42):.91;
    const originX=e.fromX??e.x,originZ=e.fromZ??e.z;
    const angle=Math.hypot(x-originX,z-originZ)>.12?Math.atan2(x-originX,z-originZ):e.face??0;
    const life=wide?.59:spell?.40:.26;
    Object.assign(entries[index++%entries.length],{x,z,dx:Math.sin(angle),dz:Math.cos(angle),ink,reach,life,
      start:time,end:time+life,strength:wide?1.40:spell?1.10:.82,priority:wide?1.39:spell?1.13:1});
  }
  function update(time,centre){
    best.fill(null);rank.fill(0);
    for(const p of entries){
      if(time<p.start||time>=p.end)continue;
      const age=(time-p.start)/p.life,dx=centre.x-p.x,dz=centre.z-p.z;
      const score=p.priority*(1-.72*age)/(1+.03*(dx*dx+dz*dz));
      if(score>rank[0]){best[1]=best[0];rank[1]=rank[0];best[0]=p;rank[0]=score;}
      else if(score>rank[1]){best[1]=p;rank[1]=score;}
    }
    for(let i=0;i<2;i++){
      const p=best[i];if(!p){fields[i].w=0;continue;}
      const u=(time-p.start)/p.life,r=p.reach*(.07+.93*(1-(1-u)*(1-u)));
      fields[i].set(p.x,p.z,r,p.strength*(1-u*u)*Math.min(1,.22+10*u));
      dyes[i].set(...p.ink,.052+.075*p.reach+.085*u);aims[i].set(p.dx,p.dz);
    }
  }
  function reset(){for(const p of entries)p.end=-1;for(const v of fields)v.w=0;index=0;}
  reset();return {uniforms,add,update,reset};
}
