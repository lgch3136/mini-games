// The existing ribbons carry three strips per cast. Use the middle strip for
// the optical core and its local falloff; the other two carry the travelling edges.
export const laserVertex = `
vec4 laserPosition(vec3 start, vec3 stepToEnd, vec3 strip, float age,
                   float mode, float spread, float charge, out vec4 opticalUv) {
  float u=strip.x, across=strip.y, lane=strip.z;
  bool silver=mode>5.;
  float tail=smoothstep(silver?.57:.50,1.,age);
  float station=mix(tail,1.,u);
  vec4 eye=modelViewMatrix*vec4(start+stepToEnd*station,1.);
  vec3 dir=mat3(modelViewMatrix)*stepToEnd;
  float proj=length(dir.xy);
  vec2 side=proj>1e-5?vec2(-dir.y,dir.x)/proj:vec2(0.,1.);
  float endShape=.72+.28*sin(3.141593*station);
  float offset=0.,width=spread;
  if(lane>.5){
    float signSide=lane<1.5?-1.:1.;
    float sweep=station*11.3-age*12.5;
    offset=signSide*spread*(silver?.20+.021*sin(38.*station-8.*age):
                     .26*sin(sweep)+.12*sin(.54*sweep+.65))*endShape;
    width=spread*(silver?.049:.064)*(1.+.22*charge);
  }
  eye.xy+=side*(offset+across*width*endShape);
  opticalUv=vec4(station,across,lane,age);
  return projectionMatrix*eye;
}`;

export const laserFragment = `
vec4 laserPaint(vec4 coord,float mode,float charge) {
  float u=coord.x,y=coord.y,lane=coord.z,t=coord.w,d=abs(y);
  bool silver=mode>5.;
  float smoothEdge=clamp(fwidth(y),.006,.35);
  // Damage is instantaneous along these two skills. The thin leading ray
  // spans the full line on release; the thicker shell and packets catch up.
  float front=1.-pow(1.-min(1.,t*(silver?7.:4.8)),2.);
  float filled=1.-smoothstep(front-.085,front+.02,u);
  float tail=smoothstep(silver?.57:.50,1.,t);
  float ends=(1.-smoothstep(.975,1.,u))*mix(.35,1.,smoothstep(tail,tail+.025,u));
  float envelope=(1.-smoothstep(.46,1.,t))*ends;
  float packet=.5+.5*cos(24.*u-16.*t+.60*sin(8.*u-5.*t));
  vec3 cold=silver?vec3(.15,.45,1.):vec3(.055,.26,1.);
  vec3 corona=silver?mix(vec3(.27,.74,1.),vec3(.78,.51,1.),smoothstep(.08,.73,y)):
                     mix(vec3(.08,.86,1.),vec3(.055,.47,1.),.52+.40*sin(9.*u-6.*t));
  vec3 hot=silver?vec3(.95,.97,1.):vec3(.78,1.,1.);
  if(lane>.5){
    float edge=(1.-smoothstep(.17,1.+smoothEdge,d));
    float ion=pow(.5+.5*cos(49.*u-38.*t+lane*1.7),6.);
    float chase=silver?.49+.35*packet+.22*ion:pow(packet,2.)*.53+.26+.26*ion;
    return vec4(mix(corona,hot,.41),envelope*filled*edge*chase*(silver?.66:.77));
  }
  // A narrow, antialiased core inside two differently sized Gaussian lobes.
  float coreW=silver?.056:.090;
  float core=1.-smoothstep(coreW,coreW+max(smoothEdge,.035),d);
  float mid=exp2(-d*d*(silver?96.:49.));
  float soft=exp2(-d*d*(silver?9.:5.8))*(1.-smoothstep(.78,1.,d));
  float wake=filled*(.76+.24*packet);
  float narrow=core*(.62+.38*wake);
  float inner=mid*wake*(.62+.19*charge);
  float outer=soft*wake*(silver?.36:.47);
  vec3 radiance=hot*narrow+corona*inner+cold*outer;
  float strength=max(max(radiance.r,radiance.g),radiance.b);
  return vec4(radiance/max(.001,strength),envelope*min(1.,strength));
}`;

// A hand-sized glow is drawn into the same depth-tested quads as the emitter.
// Extending their support preserves the original high-detail core at its old size.
export const bloomFamilies = `
int bloomFamily(float packedHero){
  int k=int(floor(packedHero*8.+.5));
  if(k==0)return 1;
  if(k==16)return 2;
  if(k==18)return 3;
  if(k==26)return 4;
  if(k==50)return 5;
  return 0;
}
float bloomScale(float style,int family){
  if(family==0 || (style>3.5 && style<4.5))return 1.;
  return style>4.5?1.95:style<.5?2.85:2.65;
}`;

export const bloomFragment = `
vec4 softEmitter(vec2 st,int family,vec4 beat,float strength){
  float r2=dot(st,st),r=sqrt(r2);
  float gate=1.-smoothstep(.70,1.,r);
  if(gate<=0.)return vec4(0.);
  float t=clamp(beat.x,0.,1.);
  bool charge=beat.y<.5,contact=beat.y>4.5;
  float power=charge?.30+.70*t*t:contact?1.-smoothstep(.05,.92,t):1.-smoothstep(.26,1.,t);
  vec3 edge=vec3(.045,.42,.97),centre=vec3(.16,.83,1.);
  if(family==2){edge=vec3(.13,.16,.97);centre=vec3(.28,.58,1.);}
  if(family==3){
    vec2 axis=normalize(vec2(.95,.31));
    float split=smoothstep(-.28,.28,dot(st,axis));
    edge=mix(vec3(.16,.12,.94),vec3(.95,.06,.36),split);
    centre=mix(vec3(.43,.54,1.),vec3(1.,.30,.69),split);
  }
  if(family==4){edge=vec3(.075,.21,.99);centre=vec3(.18,.80,1.);}
  if(family==5){edge=vec3(.22,.40,.98);centre=vec3(.62,.86,1.);}
  float outer=exp2(-5.4*r2),inner=exp2(-21.*r2);
  float rays=0.;
  if(family>=3){
    vec2 p=vec2(.981*st.x+.194*st.y,-.194*st.x+.981*st.y);
    float slit=exp2(-19.*abs(p.y)-3.7*abs(p.x));
    float crossSlit=exp2(-24.*abs(p.x)-5.9*abs(p.y));
    rays=(slit+.46*crossSlit)*smoothstep(.10,.26,r);
  }
  float a=(.34*outer+.32*inner+.54*rays)*power*strength*gate;
  return vec4(mix(edge,centre,inner+.34*rays),clamp(a,0.,.88));
}`;
