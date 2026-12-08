// Stroke geometry is evaluated for the existing pooled ribbon batch. All
// distances are relative to its recorded socket/contact and travel direction.
export const spellChoreography=`
vec3 gather(vec3 a,vec3 d,vec3 w,vec3 v,float u,float k,float t,int m,float r){
  float h=k*1.04719755,e=smoothstep(0.,1.,t),s=sin(3.14159*u);
  if(m==0||m==2){float p=h+u*5.4+t*(m==0?6.2:-4.1);
    return a+r*(.44+.48*e)*((cos(p)*w+sin(p)*v*cos(h)+sin(p)*d*sin(h))*(.65+.35*s)-d*(1.-u)*.22);}
  if(m==6||m==7||m==8){float p=h+u*3.4-t*4.6;
    return a+r*((w*cos(p)+v*sin(p))*(1.32-.91*e)*(.65+.35*u)+d*(u-.5)*.53);}
  if(m==12||m==13||m==14){float p=h+u*2.6;
    return a+r*((cos(p)*w+sin(p)*v)*(.28+.27*s)*(1.-.48*e)-d*(1.-u)*(.63+.60*e));}
  if(m==17){float p=h+u*3.5;return a+r*((w*cos(p)+v*sin(p))*(.6-.42*e)+d*(u-.5)*.27);}
  if(m==3||m==11||m==20){float p=h+u*2.2;
    return a+r*((cos(p)*w+sin(p)*v)*(1.18-.91*e)*(.43+.57*u)-d*(1.-u)*.73);}
  float p=h+u*3.9+2.5*t;
  return a+r*(.93-.62*t)*(.64+.36*u)*(cos(p)*w+sin(p)*v)+d*r*(u-.55)*(.4+.09*k);
}
vec3 touch(vec3 a,vec3 d,vec3 w,vec3 v,float u,float k,float t,int m,float r){
  float h=k*1.04719755,s=sin(u*3.14159),open=1.-(1.-t)*(1.-t);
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
  vec3 color=mix(edge,hue,.3+.65*soft);
  float white=phase==0.?(.26+.39*t):phase==2.?(.84-.48*t):(.45+.29*tooth);
  color=mix(color,mix(hue,vec3(1.,.98,.89),.91),core*white);
  float endSoft=phase==3.?mix(.25,1.,u):1.;
  return vec4(color,film.y*film.z*soft*(.67+.33*core)*(.86+.14*tooth)*endSoft);
}`;
