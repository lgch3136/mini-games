// Stroke geometry is evaluated for the existing pooled ribbon batch. All
// distances are relative to its recorded socket/contact and travel direction.
export const spellChoreography=`
vec3 gather(vec3 a,vec3 d,vec3 w,vec3 v,float u,float k,float t,int m,float r){
  float h=k*1.04719755,e=smoothstep(0.,1.,t),s=sin(3.14159*u);
  // Inhale, coil and release. The six strands share the existing draw call.
  float odd=mod(k,2.)*2.-1.,halfTurn=3.14159*u;
  vec3 ring=w*cos(h)+v*sin(h);
  if(m==21||m==23){
    float sweep=(u-.52)*2.5+.16*t+.038*k;
    float scale=m==21?.80:.95+.21*e;
    return a+r*scale*(w*sin(sweep)*(.85+.065*k)+v*(cos(sweep)-.66+.12*k-.23*e)+d*(.46-.092*k)*(1.-e));
  }
  if(m==22)return a+r*(w*odd*(.24+.34*s)+v*(.16*floor(k*.5)-.16)+d*(u-1.)*(1.8-1.42*e));
  if(m==1||m==10||m==16){
    float side=mod(k,2.)*2.-1.,row=floor(k*.5)-1.;
    float cut=(m==10?1.18:m==16?.83:1.);
    return a+r*(w*side*(.69-.52*e+.17*s)+v*(row*.38+cut*s*.23)+d*cut*(u-1.)*(1.72-.71*e));}
  if(m==4||m==18){
    float p=h+u*3.95+(m==4?1.:-1.)*7.2*t;
    return a+r*((cos(p)*w+sin(p)*d)*(.21+.62*e+.11*s)+v*(.05+.41*(1.-e)*(u-.5)+.11*odd));}
  if(m==5||m==19){
    float angle=h+(u-.5)*.94;
    return a+r*((cos(angle)*w*(m==5?.68:1.)+v*sin(angle))*(.32+.77*e)+d*(.35*s+.3*e));}
  if(m==20){
    vec3 crossbar=k<3.?w:v;
    return a+r*(crossbar*(u-.5)*(2.12-1.22*e)+d*(.28*s-.46+.51*e)
      +.11*(mod(k,3.)-1.)*(k<3.?v:w));}
  if(m==11){
    float p=h+u*4.4-6.*t;
    return a+r*((cos(p)*w+sin(p)*v)*(.33+.64*(1.-e))*(.38+.68*s)
       +d*((u-.44)*.88+.16*sin(t*5.+h)));}
  if(m==15){
    float p=h+halfTurn+5.2*t;
    return a+r*((w*cos(p)+v*sin(p)*cos(h)+d*sin(h)*sin(p))*(.24+.53*e)+d*.15);}
  if(m==8){
    float p=h+odd*(u*3.9+5.*t);
    return a+r*((cos(p)*w+sin(p)*v)*(.33+.43*s)+w*odd*(1.-e)*.83+d*.32*(u-.5));}
  if(m==0||m==2){float p=h+u*5.4+t*(m==0?6.2:-4.1);
    return a+r*(.44+.48*e)*((cos(p)*w+sin(p)*v*cos(h)+sin(p)*d*sin(h))*(.65+.35*s)-d*(1.-u)*.22);}
  if(m==6||m==7){float p=h+u*3.4-t*4.6;
    return a+r*((w*cos(p)+v*sin(p))*(1.32-.91*e)*(.65+.35*u)+d*(u-.5)*.53);}
  if(m==12||m==13||m==14){float p=h+u*2.6;
    return a+r*((cos(p)*w+sin(p)*v)*(.28+.27*s)*(1.-.48*e)-d*(1.-u)*(.63+.60*e));}
  if(m==17){float p=h+u*3.5;return a+r*((w*cos(p)+v*sin(p))*(.6-.42*e)+d*(u-.5)*.27);}
  if(m==3){float p=h+u*2.2;
    return a+r*((cos(p)*w+sin(p)*v)*(1.18-.91*e)*(.43+.57*u)-d*(1.-u)*.73);}
  float p=h+u*3.9+2.5*t;
  return a+r*(.93-.62*t)*(.64+.36*u)*(cos(p)*w+sin(p)*v)+d*r*(u-.55)*(.4+.09*k);
}
vec3 touch(vec3 a,vec3 d,vec3 w,vec3 v,float u,float k,float t,int m,float r){
  float h=k*1.04719755,s=sin(u*3.14159),open=1.-(1.-t)*(1.-t);
  if(m==21||m==23){
    float split=m==21?.49:1.,p=h+.38*s+.32*t;
    vec3 vane=w*cos(p)+v*sin(p);
    return a+r*(vane*(.09+open*(.41+split*1.24*u))+d*(.34-.99*u*u)*open+v*.27*s);
  }
  if(m==2){
    float p=h+u*3.54+t*4.4;
    return a+r*((w*cos(p)+d*sin(p))*(.3+.63*open+.16*s)+v*(u*1.44-.51+t*.49));}
  if(m==20||m==11){
    float skew=m==20?0.:t*2.7;
    vec3 dir=m==20?(mod(k,2.)>.5?w:v)*(k<2.?-1.:1.):w*cos(h+skew)+v*sin(h+skew);
    return a+r*(dir*(.13+(.28+1.21*u)*open)+d*(.31-.49*s+.25*mod(k,2.)));}
  if(m==18||m==12||m==14){
    float p=h-u*(m==18?.52:1.07)+t*1.68;
    return a+r*((w*cos(p)+v*sin(p))*(.16+open*(.46+.72*u))-d*(.18+.55*s)*t);}
  if(m<=2){float p=h+u*2.8+2.5*t;
    return a+r*((cos(p)*w+sin(p)*v)*(.14+open*(.33+.79*u))+d*(s*.21-.21*u+t*.24));}
  if(m<=5){float p=h+u*2.45;
    return a+r*((w*cos(p)+v*sin(p))*(.22+open*(.38+.63*mod(k,2.)))+d*(.69*open-.34*u));}
  if(m<=8){float signK=mod(k,2.)<.5?-1.:1.,p=h+(u*3.45+t*4.8)*signK;
    float radius=m==6?(.21+u)*(1.-.84*t):(.14+open*(.31+.74*u));
    return a+r*((cos(p)*w+sin(p)*v)*radius+d*(s*.33*signK-.16*t));}
  if(m<=11){float p=h+.25*sin(k*17.);vec3 ray=cos(p)*w+sin(p)*v;
    return a+r*(ray*(.07+open*(.24+1.04*u))+d*(u*(m==11?.95:.56)*open-.22*s));}
  if(m<=14){float p=h+u*(mod(k,2.)<.5?.83:-1.22)+.27*t;
    return a+r*((cos(p)*w+sin(p)*v)*(.19+open*(.26+.82*u))+d*(.22-.67*u*u)*open);}
  if(m==15){float p=h+u*1.65-t*.62;
    return a+r*((cos(p)*w+sin(p)*v)*(.13+open*(.21+.79*u))+d*(.40*open-.25*u*u));}
  if(m==17){float p=h+u*1.1;return a+r*((w*cos(p)+v*sin(p))*(.14+.47*open)+d*(u-.5)*.23);}
  if(m>=18){float p=h+u*(m==18?2.48:1.10);
    vec3 spoke=m==20?normalize(w*cos(h)+v*sin(h)*1.6):cos(p)*w+sin(p)*v;
    return a+r*(spoke*(.15+open*(.29+.92*u))+d*.43*open*(1.-u));}
  return a+r*(w*cos(h)+v*sin(h))*(.16+open*(.3+.65*u));
}`;
export const strokeSurface=`
vec4 strokeInk(vec3 hue,vec3 film,vec4 flow,vec2 profile){
  float u=flow.x,k=flow.y,t=flow.z,d=abs(film.x),aa=clamp(fwidth(d),.03,.40);
  float m=profile.x,phase=profile.y;
  float soft=1.-smoothstep(.42,1.+aa,d),core=1.-smoothstep(.07,.33+aa,d);
  float filament=.5+.5*cos(6.28318*(u*(m==17.?1.5:2.1)+k*.165-t*(phase>2.5?1.2:.76)));
  float tooth=smoothstep(.44,.87,filament);
  vec3 edge=hue*.52;
  if(m==6.||m==8.)edge=mix(hue*.41,vec3(.68,.135,.52),k/7.);
  if(m>=18.)edge=mix(hue*.58,vec3(.51,.72,.94),tooth*.33);
  if(m==8.)edge=mix(vec3(.07,.27,.92),vec3(.95,.12,.38),mod(k,2.));
  if(m==11.)edge=mix(hue*.47,vec3(.12,.73,1.),tooth);
  if(m==15.)edge=mix(vec3(.07,.68,.89),vec3(.95,.65,.28),mod(k,2.));
  if(m==21.)edge=mix(vec3(.99,.39,.06),vec3(1.,.92,.55),tooth);
  if(m==22.)edge=mix(vec3(.05,.52,.94),vec3(.45,1.,.89),tooth);
  if(m==23.)edge=mix(vec3(.92,.06,.015),vec3(1.,.72,.11),tooth);
  vec3 color=mix(edge,hue,.18+.62*soft);
  float spark=1.-smoothstep(.018,.11,abs(u-fract(.29*k+t*1.45)));
  color+=edge*(.22+.34*tooth)*spark*soft;
  float white=phase==0.?(.26+.39*t):phase==2.?(.84-.48*t):(.45+.29*tooth);
  color=mix(color,mix(hue,vec3(1.,.98,.89),.91),core*white);
  float endSoft=phase==3.?mix(.25,1.,u):1.;
  return vec4(color,film.y*film.z*soft*(.67+.33*core)*(.86+.14*tooth)*endSoft);
}`;
