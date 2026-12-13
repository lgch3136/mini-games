// Portrait sculpt. Units here are local to the head, with y=0 on the eye line.
// A loft around the cranium, facial relief and continuous smile and lid shapes
// share the same section function, including the nose in a full profile view.
const {sin,cos,sqrt,abs,exp,pow,PI}=Math, TAU=2*PI;
const sat=t=>Math.max(0,Math.min(1,t)), mix=(a,b,t)=>a+(b-a)*t;
const ease=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t);};
const gauss=(x,y)=>{const d=x*x+y*y;return d>42?0:exp(-d);};
export const faceUnit=.000867, irisRadius=20.57;
// A little animation-style compression below the eye line. Apply the
// same deformation to anchored detail and the skin to keep every profile.
// A sagittal slice in head units. The first column is measured above
// the eye line, the second is a forward displacement. Use a cubic tangent
// shared by adjoining parts of the nose so the highlights turn cleanly.
const bridge=[
  [-161,0],[-150,1.51],[-142,7.53],[-138,11.27],[-133,18.5],[-128,21.2],
  [-123,18.68],[-118,11.72],[-113,5.76],[-108,2.27],[-103,1.16],
  [-98,1.91],[-92,4.01],[-85,6.91],[-78,7.96],[-70,6.25],
  [-58,2.59],[-42,-1.08],[-25,-2.51],[-14,-1.73],[4,-.61],[31,0]
];
function meridian(rows,h){
  let lo=0,hi=rows.length-1;
  while(hi-lo>1){const j=(lo+hi)>>1;if(rows[j][0]>h)hi=j;else lo=j;}
  const a=rows[lo-1]||rows[lo],b=rows[lo],c=rows[hi],d=rows[hi+1]||rows[hi];
  const span=c[0]-b[0],t=sat((h-b[0])/span);
  const p=(c[1]-a[1])/(c[0]-a[0]),q=(d[1]-b[1])/(d[0]-b[0]);
  return mix(b[1],c[1],t*t*(3-2*t))+span*t*(1-t)*((1-t)*p-t*q);
}
const nasalSoftness=[
 [-181,0],[-171,1.34],[-162,4.91],[-153,8.31],[-147,9.84],[-141,9.51],[-135,9.26],[-130,7.31],
 [-125,4.83],[-119,2.34],[-113,.92],[-108,.8],[-103,3.06],[-96,8.51],[-90,11.74],[-84,12.21],
 [-78,11.91],[-71,9.76],[-65,6.81],[-52,2.68],[-35,.14],[-21,0]
];
const mandible=[
  [-322,50.1],[-313,47.37],[-301,40.21],[-290,35.39],[-276,31.84],
  [-264,28.07],[-253,24.82],[-244,21.33],[-234,15.33],[-225,8.61],
  [-216,3.63],[-208,1.42],[-194,.36],[-178,1.24],[-168,.41],[-159,-1.91],
  [-151,-1.54],[-141,.32],[-120,.04],[-109,0]
];
// Sagittal contour at the back of the head, before the hair thickness.
// Displace a full sector rather than the centre of the last few rings.
// This makes the nape flow into the neck without a ledge behind the ear.
const rearContour=[
  [-309,120.9],[-306,74.3],[-299,41.1],[-285,-12.01],[-260,-104.5],
  [-245,-134.7],[-231,-158.6],[-202,-194.9],[-167,-241.3],[-117,-288.8],
  [-80,-309.7],[-46,-321.2],[0,-332.7],[45,-336.4],[88,-334.71],[130,-324.6],
  [173,-307.8],[208,-280.3],[239,-247.6],[264,-199.57],[284,-145.44],
  [293,-92.61],[295,-29.1]
];
// An editable half-cage for the soft tissue of the nose. Each row runs
// from the midline to the cheek, each column from the radix to the
// philtrum in 10-unit steps. A cubic B-spline keeps second derivatives
// continuous, separating the soft tip from the reflected edge of the ala.
const noseCage=[
  [222,221,217,214,211,209,206,204,203,202],
  [226,225,221,217,214,211,208,206,204,203],
  [231,230,226,221,217,213,210,208,205,203],
  [237,235,231,225,220,215,212,209,207,205],
  [245,243,237,230,224,219,215,212,209,207],
  [255,253,246,236,228,224,220,215,212,210],
  [268,266,256,242,234,229,223,219,216,213],
  [279,276,265,250,247,243,228,222,219,216],
  [283,281,271,254,255,253,236,225,221,218],
  [284,283,273,257,255,255,237,226,222,219],
  [283,281,266,246,243,247,235,223,221,217],
  [274,273,256,241,237,235,227,220,217,215],
  [254,251,248,241,235,230,224,218,214,211],
  [250,249,246,241,235,228,221,215,210,207],
  [255,253,249,243,237,230,220,213,207,202],
  [258,256,251,245,238,230,219,211,205,199]
];
function cubic4(a,b,c,d,t){
  const r=1-t;
  return (r*r*r*a+(4-6*t*t+3*t*t*t)*b+(4-6*r*r+3*r*r*r)*c+t*t*t*d)/6;
}
function noseDepth(x,y){
  const a=x*.1,b=-y*.1-2;
  const m=a|0,n=b|0;
  function slice(row){
    const q=noseCage[row];
    return cubic4(q[m?m-1:1],q[m],q[m+1],q[m+2],a-m);
  }
  return cubic4(slice(n-1),slice(n),slice(n+1),slice(n+2),b-n);
}
const point=(x,y,z)=>{
  // Keep the eye line fixed. Turn into the cheek more gradually, with the
  // widest part of the jaw lower, and leave room below the curved smile.
  const chin=ease(0,-283,y),jaw=gauss(0,(y+225)/62);
  const span=1+(.0107*gauss(0,(y-35)/129)+.0393*gauss(0,(y+86)/73))*ease(89,185,abs(x))
    +.0116*gauss(0,(y+132)/69)*ease(77,164,abs(x))
    -jaw*(.014+.004*ease(72,154,abs(x)))
    +.055*gauss(0,(y+190)/81)*ease(65,147,abs(x))
    +.006*gauss(0,(y+245)/54)*ease(64,137,abs(x))
    -.006*gauss(0,(y+294)/24)*ease(12,60,abs(x))
    +ease(84,187,abs(x))*(.0448*gauss(0,(y-38.)/98)+.0197*gauss(0,(y+141.)/76.));
  // All lip rows must see the same vertical map, including the return
  // inside the mouth. Finish the blend well behind the innermost row.
  const front=ease(56,144,z);
  const below=3.09*ease(0,-112,y)+7.31*ease(-117,-243,y)+2.07*ease(-199,-306,y)
    +front*(6.6*gauss(0,(y+177)/45)*(1-ease(52,139,abs(x)))-2.69*gauss(x/65,(y+122)/27));
  const above=5.28*ease(35,165,y)-9.31*ease(195,338,y);
  // The same sagittal correction acts on both sides of the lip seal,
  // brackets and teeth. It also rounds the profile of the nose without
  // moving the eye corners or pushing two isolated nostrils out in front.
  let depth=z+9.36*chin;
  if(z>140&&y>-305&&y<228){
    const u=ease(140,203,z),a=abs(x);
    let curve=0;
    curve+=4.37*gauss((sqrt(x*x+18*18)-65)/73,(y-68)/44);
    if(y<48&&y>-195){
      curve+=2.04*gauss(x/32,(y+65)/21)-2.47*gauss(x/29,(y+21)/12);
      curve+=1.79*gauss(x/34,(y+109.2)/20.27)+.21*gauss((a-42)/19,(y+101)/14);
      curve-=2.07*gauss(x/32,(y+134.67)/10.49);
    }
    if(y<-74){
      curve-=1.67*gauss(x/52,(y+149.12)/13.27);
      curve+=2.22*gauss(x/52,(y+212.61)/19.94)+3.43*gauss(x/39,(y+225.22)/24);
    }
    depth+=curve*u*ease(-305,-257,y)*ease(228,183,y);
  }
  // Only the front half of the face carries the eye, nose and mouth.
  // Rear skin and hair still follow the complete head and nape silhouette.
  if(z<=21 && y>=-109.){
    return [span*x*faceUnit,.143+(y+above-below)*faceUnit,depth*faceUnit];
  }
  const cheek=gauss((abs(x)-137)/61,(y+141)/109);
  const oval=1+(-0.24)*(.055*gauss(0,(y+201)/71)*ease(72,148,abs(x))+.021*gauss((abs(x)-153)/62,(y+96)/84));
  const lowerThird=front*(1-ease(94,145,abs(x)));
  // Return the player's slight, closed smile below the nose. Full smiles
  // retain the rise at the corners. The same map carries the braces.
  const roll=lowerThird*(9.84*gauss(0,(y+182.)/62.6)-3.89*gauss(0,(y+127.)/30.16)
    -4.91*gauss((abs(x)-87.)/31.,(y+166.)/53.42));
  const nasal=front*.34*(1.04)*(3.77*gauss((abs(x)-40)/36.,(y+107.)/29.)+3.42*gauss(x/37.,(y+123.)/22.5));
  const dy=roll+nasal-.65*ease(-193,-312,y)-(1.19)*2.71*gauss((abs(x)-83)/33.,(y+169)/34.)*front;
  if(y>-163 && y<-66 && z>186){
    const height=y+above-below+dy, wing=abs(x);
    // Roll the alar base back into the face. Lift the bridge between
    // the alae so the contour is visible from either side, too.
    depth+=(0.95)*front*(-5.63*gauss(x/35.7,(height+128.1)/10.03)-3.41*gauss((wing-39.6)/24.,(height+116.9)/8.26)
      +6.94*gauss((wing-47.21)/18.38,(height+102.57)/14.26)+4.66*gauss(x/28.4,(height+108.4)/17.3));
  }
  if(y>-163&&y<-61&&z>160){
    depth-=front*(1.09*gauss(x/29.,(y+126.)/8.)
      +2.81*gauss((abs(x)-64.5)/10.6,(y+103.9)/18.03));
  }
  const xLip=x*(1+.047*front*gauss(0,(y+179)/47)*(1-ease(85,137,abs(x)))-(1.05)*.068*front*gauss(x/105,(y+98.)/37.));
  const level=y+above-below+dy;
  const a=abs(x);
  let sagittal=depth+4.67*cheek*front;
  if(level>-161&&level<31&&z>134){
    const under=ease(-111,-138,level),w=31.37+2.74*under+12.27*ease(-66,-16,level);
    // Steer the soft tissue at the nostrils separately from the bridge.
    const upper=gauss((a-42.34)/17.6,(level+91.71)/22.04);
    const wing=gauss((a-40.17)/21.37,(level+119.84)/14.3);
    const blend=meridian(bridge,level)*gauss(x/w,0);
    sagittal+=(1.053)*ease(134,205,z)*(blend-3.14*upper+1.28*wing
       -3.17*gauss((a-49.3)/22.8,(level+104.78)/12.7));
  }
  if(level<-109){
    // The forward arc broadens under both canines. Carry the dental
    // arch with the lip loops and return it gently into the lower jaw.
    const sweep=meridian(mandible,level);
    const width=68.+40.*ease(-207,-291,level);
    const round=gauss(x/width,0);
    const carriage=ease(-224,-314,level);
    sagittal+=(1.002)*sweep*mix(ease(42,163,z)*round,mix(.46,.93,round),carriage);
    sagittal-=ease(-109,-136,level)*4.1*gauss((a-119.)/44.,(level+210)/64)*front;
  }
  if(level>-42&&z>21){
    // Round the forehead into a gently receding hairline. Do not make
    // the brow ridge do the visual work of a change in camera angle.
    const turn=gauss((sqrt(x*x+32.*32.)-47.)/112.,(level-61.)/42.);
    const sweep=ease(53,243,level);
    sagittal+=(.91)*(3.03*turn-25.4*sweep)*ease(23,199,z);
  }
  // The soft pad beneath each lower lid continues into a round cheek,
  // without pulling the outer canthus forward.
  sagittal+=(0.61)*front*(3.02*gauss((a-114.)/66.,(level+119.)/73.)
    -4.35*gauss((a-102.)/54.,(level+4.)/20.));
  if(z>87&&level>-255&&level<-71){
    // Carry the corner of the mouth round the sides of the smile. Both
    // dental and lip vertices cross the same curved volume here.
    const smile=gauss((sqrt(x*x+10.*10.)-102.57)/49.,(level+175.41)/42.);
    const nook=gauss((a-99.43)/23.55,(level+164.5)/25.2);
    const arch=gauss((a-81.41)/34.,(level+166.48)/21.93);
    const bend=gauss((a-116.)/61.,(level+151.7)/67.);
    const amount=ease(-255,-217,level)*ease(-71,-101,level)*ease(87,177,z);
    sagittal-=amount*(0.69)*(11.86*smile+1.18*nook+3.05*arch+2.02*bend);
    sagittal-=amount*(2.39*gauss(x/66.,(level+156.3)/15.)+2.22*gauss(x/56.,(level+207.4)/15.));
  }
  if(z>171&&level>-163&&level<-28){
    const apex=gauss(x/25.,(level+126.47)/11.73);
    const cap=gauss(x/32.,(level+116.3)/11.1);
    sagittal+=ease(171,222,z)*(1.17)*(1.45*apex+2.26*cap+2.28*gauss(x/37.,(level+99.2)/26.)-1.87*gauss(x/32.,(level+69.1)/16.));
  }
  // The chin sweeps gently forward rather than ending in a vertical ledge.
  if(level<-152){
    const lift=gauss((a-94.)/53.,(level+271.)/49.28);
    sagittal+=ease(-152,-202,level)*(.81)*(5.91*gauss(x/60.,(level+248)/54.)+4.57*lift)*ease(37,169,z);
  }
  if(level>-96&&level<175&&z>131){
    // Lateral corner and inner tear duct are behind the bright arc
    // of the cornea. Roll the brow over them to frame the eye in profile.
    sagittal+=ease(-96,-73,level)*ease(175,120,level)*(.81)*ease(131,183,z)*(-7.11*gauss((a-49.35)/23.,(level+12.8)/23.54)
      +2.41*gauss((a-92.)/28.,(level+2.)/14.2)
      -9.51*gauss((a-143.)/36.,(level+8.)/27.1)
      +1.28*gauss((a-72.8)/60.,(level-43.)/28.2));
  }
  // Soften the saddle, let the rounded tip turn a little later, and
  // leave a shallow groove between the button and the alar wing.
  if(z>164&&level<-27.&&level>-181.){
    const ridge=gauss(x/27.9,(level+75.7)/22.31);
    const middle=gauss(x/27.,(level+98.5)/19.81);
    const bend=gauss(x/27.,(level+125.56)/12.3);
    const ala=gauss((a-40.74)/23.67,(level+108.11)/16.73);
    const ridgeLine=gauss((a-25.9)/10.54,(level+103.44+.534*(a-33.))/15.);
    const roll=-4.63*ridge+.87*middle+4.36*bend+5.71*ala-3.1*ridgeLine;
    sagittal+=(1.33)*roll*ease(164,219,z);
  }
  if(level<-144&&z>21){
    // Meet the advancing chin with a rounder transition beneath the
    // lower lip, preserving the line between them in a profile view.
    const seal=ease(-144,-178,level)*gauss(x/78.,(level+182.)/55.);
    const ledge=gauss(x/91.,(level+264)/34.63);
    const turn=gauss(x/81.,(level+290)/26.72);
    sagittal+=(1.36)*ease(21,159,z)*(5.12*seal-2.71*ledge+6.13*turn);
  }
  if(level>-181&&level<-21&&z>158){
    const lift=meridian(nasalSoftness,level);
    const soft=gauss(x/((31.74+8.53*ease(-70,-28,level)+14.9*ease(-119,-155,level))),0);
    const bevel=gauss((a-35.)/16.81,(level+125.)/11.76);
    const wing=gauss((a-49.)/18.63,(level+103.)/19.42);
    const saddle=gauss((a-23.)/12.,(level+96.74)/19.71);
    sagittal+=ease(158,219,z)*(lift*soft-2.31*bevel+2.16*wing+1.61*saddle);
  }
  if(level<-181&&z>40){
    const chinPad=gauss(x/(91.),(level+247.5)/40.12);
    const round=gauss(x/(69.11),(level+318.37)/25.76);
    const low=gauss(x/72.,(level+269.8)/23.25);
    const jowl=gauss((a-101.)/41.,(level+248.)/42.);
    sagittal+=ease(-181,-229,level)*ease(40,145,z)*(6.44*chinPad+9.42*round+2.3*low-2.19*jowl);
  }
  if(level>-203&&level<196&&z>115){
    // Recede from the outside of the cheekbone into the socket on both
    // sides. The central area of each iris remains clear in profile.
    const temple=gauss((a-154.)/52.74,(level+21.53)/42.);
    const blink=gauss((a-94.)/24.3,(level+1.7)/12.9);
    const orbit=gauss((a-121.)/52.,(level-4.)/22.82);
    const brow=gauss((sqrt(x*x+29.*29.)-72.)/101.8,(level-103.17)/47.37);
    const high=gauss((a-132.54)/53.,(level+82.71)/58.);
    const softRise=gauss((a-98.31)/53.24,(level+28.9-.00327*(a-94.)**2)/10.4);
    const facePlane=gauss((a-92.41)/55.,(level+54.)/27.74);
    const cleft=gauss((sqrt(x*x+12.*12.)-101.32)/70.,(level+68.)/16.);
    const profile=(4.21*blink-3.92*orbit-5.13*temple)+(5.61*brow-7.53*high-1.37*cleft);
    sagittal+=(profile+(2.46*softRise-2.34*facePlane))*ease(115,176,z)*ease(-203,-142,level)*ease(196,124,level);
  }
  // Ease the round tip into the smiling cheek without distorting
  // the lid rolls or the vermilion border. Preserve a concave nostril.
  const facialX=span*oval*xLip;
  if(z>161&&level<-32&&level>-158&&abs(facialX)<77){
    const p=abs(facialX),cage=noseDepth(p,level);
    // Rolled alae. The septum continues below the soft tip, with
    // narrow grooves at the junction with the cheek and the philtrum.
    const alar=gauss((p-43.77)/18.73,(level+104.29)/18.3);
    const cleft=gauss((p-30.69-.21*(level+97.))/9.77,(level+92.7)/15.61);
    const arch=(p-35.62)/18.;
    const scoop=gauss(arch,(level+119.67+4.96*arch*arch-.87*arch)/6.31);
    const rim=gauss((p-48.11)/14.63,(level+113.2)/13.32);
    const fold=gauss((p-64.71+.0176*(level+101.)**2)/6.7,(level+101.)/18.);
    const crown=gauss(p/29.3,(level+94.)/17.2);
    const middle=gauss(p/15.1,(level+128.)/12.31);
    const platform=gauss((p-16.)/12.,(level+119.81)/11.7);
    const under=gauss((p-45.6)/19.,(level+126.46)/6.11);
    const form=cage+3.51*alar-1.34*cleft-1.92*scoop-3.11*fold
      +(0.57)*(5.57*rim-1.82*under)+(0.661)*(.48*crown+2.31*platform)+2.74*middle;
    const solid=ease(161,206,z)*ease(-32,-58,level)*ease(-158,-131,level)*ease(77,57,p);
    // Soften the bridge in three-quarter view. Keep the ala and
    // profile attached to the upper lip at the base of the nose.
    const tip=gauss(p/33.5,(level+98.)/31.);
    sagittal=mix(sagittal,form-6.73*tip,solid);
  }
  if(level<-128&&z>67){
    const lip=gauss(x/86.,(level+182.61)/30.3);
    const outer=gauss((a-103.21)/40.41,(level+172.12)/34.);
    const turn=gauss(x/71.,(level+278.)/32.12);
    const pad=gauss(x/68.,(level+252.)/19.1);
    const bottom=gauss(x/111.,(level+309.)/23.16);
    const rest=gauss(x/63.,(level+224.61)/24.1);
    sagittal+=(3.21*lip+1.8*outer+(.63*turn-2.14*pad+.88*rest)-6.35*bottom*(1.23))
      *ease(67,172,z)*ease(-128,-161,level);
  }
  return [facialX*faceUnit,.143+level*faceUnit,sagittal*faceUnit];
};
// Height, half-width, forehead and occipital depths. The back turns
// in above the jaw, leaving room for the neck to turn underneath.
const contour=[
 [-309,.02,121,120.9],[-306,25.1,141,93],[-299,52.8,158,59],
 [-285,80.3,182,25],[-260,115.1,197,-22],[-231,143.3,202,-79],
 [-202,162.3,205,-135],[-167,176.3,207,-181],[-117,191.4,211,-222],
 [-80,198,210,-242],[-46,198,209,-267],[0,202,208,-286],
 [45,205,212,-287],[88,205,210,-290],[130,203,211,-280],
 [173,193,209,-271],[208,177,191,-256],[239,157,161,-226],
 [264,121,129,-188],[284,70,87,-137],[293,33,29,-89],[295,.05,-29,-29.1]
];
function section(y) {
  let k=0;while(k<contour.length-2&&y>contour[k+1][0])k++;
  const a=contour[Math.max(0,k-1)],b=contour[k],c=contour[k+1],d=contour[Math.min(k+2,contour.length-1)];
  const h=c[0]-b[0],t=sat((y-b[0])/h),w=t*(1-t),r=t*t*(3-2*t);
  function value(j){
    const lo=(c[j]-a[j])/(c[0]-a[0]),hi=(d[j]-b[j])/(d[0]-b[0]);
    return mix(b[j],c[j],r)+w*h*((1-t)*lo-t*hi);
  }
  return [value(1),value(2),value(3)];
}
function vault(y,f,c) {
  const k=.459*ease(-267,-100,y)*(1-ease(54,206,y));
  const curve=c+k*(1-c)*ease(0,.67,c);
  const sweep=gauss(0,(y-19.)/228.);
  const back=meridian(rearContour,y)-8.1*sweep*ease(294,232,y);
  const seat=f[2]-back;
  const recess=seat*ease(.33,-.969,c);
  return mix(f[2],f[1],.5+.5*curve)-recess;
}
// The nostril is a hollow in the alar base, continuous with the nose.
function nares(x,y) {
  const u=(Math.abs(x)-39.83)/16.21;
  const v=(y+109.17-.68*u+3.21*u*u+.32*u*u*u)/(3.02-.33*Math.max(-1,Math.min(1,u)));
  return u*u+v*v;
}
function relief(x,y,s) {
  const a=abs(x);
  const d=sqrt(x*x+9.81*9.81)-88.54,dy=y-.068*d;
  const orbital=-8.53*gauss(d/64,(dy+1)/40)+4.36*gauss(d/67,(y-54)/31)
    +4.4*gauss(d/39,(dy+1.3)/21)-1.02*gauss(d/45,(dy-20)/9)+1.29*gauss(d/43,(dy-28)/13);
  const lid=(4.29+6.15*s)*gauss((a-91)/52.1,(dy+26.1-4.23*s)/13.83)-2.56*gauss(d/50.11,(dy+39.1-3.71*s)/10.7);
  const cheek=(19.75+13.25*s)*(1.015)*gauss((a-125)/73,(y+94-17.6*s)/68.8)+(3.79+8.61*s)*gauss((a-146)/57,(y+119)/73);
  // The wing rolls under and turns away from the cheek before it
  // joins the septum. Give the soft tip its own lower centre in profile.
  const root=14.47*gauss(x/47.88,(y+41)/80.6)+11.9*gauss(x/32,(y+78)/50);
  const apex=22.87*gauss(x/42.69,(y+99.86)/31.84)+12.3*gauss(x/28.91,(y+106.67)/17.14);
  const wing=22.37*gauss((a-46.37)/24.81,(y+101.34)/22.86)
    -.94*gauss((a-39.12)/14.8,(y+111.27)/5.64)-1.04*exp(-nares(x,y));
  const plane=(a-66.19+.00916*(y+101.)**2)/10.17;
  const turn=-3.41*gauss(plane,(y+102.29)/19.11)+1.43*gauss((a-52.36)/15.12,(y+114.62-.12*(a-54))/8.91);
  const nose=root+apex+wing+turn+1.29*gauss(x/23.61,(y+118.34)/15.77)
     -2.05*gauss(x/23.39,(y+129.6)/11.5)+.475*gauss(x/22.7,(y+104.39)/18.52);
  const muzzle=(18.98-3.61*s)*gauss(x/65,(y+174.7)/45.51)+4.32*(1-.6*s)*gauss(x/45,(y+200)/17)-2.21*gauss(x/42,(y+134.4)/11.93)-.249*gauss(x/10.3,(y+135)/18)
    +9.02*gauss(x/64,(y+156.4)/18.7)+8.27*gauss(x/62,(y+208.66)/20.6)-3.36*gauss(x/52,(y+230)/15)
    +4.66*gauss(x/46,(y+151.2)/28.2)-1.37*gauss(x/53,(y+190)/31);
  const relaxed=(1-s)*(-2.27*gauss((a-85)/15,(y+162)/21)+3.16*gauss(x/47,(y+158.97)/13.33)+1.62*gauss(x/47,(y+203.6)/14.9)
     -1.13*gauss((a-36.)/25.8,(y+105.73)/25.41)+.79*gauss((a-34.)/32.9,(y+138.)/24.61));
  const furrow=(a-104+(y+145)*.386+.00831*(y+145)**2);
  const dimple=-s*((x<0?6.58:5.59)*gauss((a-104.3)/11.95,(y+158)/22.34)+6.28*gauss(furrow/9.67,(y+136.7)/32.75));
  return orbital+cheek+lid+nose+muzzle+dimple*(1-.32*0.807)+relaxed+0.807*(
    4.41*gauss((a-138)/49,(y+84-12*s)/59)-3.81*gauss(x/56,(y+108)/44));
}
function surface(x,y,s){
  const f=section(y),c=sqrt(Math.max(0,1-(x/f[0])**2));
  return vault(y,f,c)+relief(x,y,s)*ease(0,.6,c);
}
function anchored(x,y,s,h,...extras){return [...point(x,y,surface(x,y,s)+h),...extras];}
function curve(values,u){
  const j=Math.min(values.length-2,Math.floor(sat(u)*(values.length-1)));
  const t=sat(u)*(values.length-1)-j,lo=values[j],hi=values[j+1];
  return mix(lo,hi,t*t*(3-2*t))+.5*t*(1-t)*
    ((1-t)*(hi-values[Math.max(0,j-1)])-t*(values[Math.min(values.length-1,j+2)]-lo));
}
// The lower pole opens into a weighted neck. The numbers below are
// editable control vertices, not vertex samples. Each knot stores x, y,
// z (tenths of a sculpt unit), from the midline round one side to the
// nape. Mirror at the sagittal plane with continuous first derivatives.
const jawControl=new Int16Array([
  0,-4992,1163,209,-4962,1147,426,-4877,1098,624,-4769,1019,822,-4585,905,1002,-4392,763,1163,-4249,618,1292,-4106,412,1353,-4001,149,1439,-3948,-49,1477,-3927,-287,1482,-3909,-498,1443,-3907,-721,1378,-3911,-926,1289,-3905,-1110,1153,-3900,-1284,1000,-3894,-1430,826,-3890,-1560,629,-3886,-1669,433,-3885,-1744,214,-3887,-1793,0,-3888,-1810,
  0,-4730,1132,211,-4702,1116,423,-4625,1069,616,-4529,988,804,-4372,870,972,-4214,724,1110,-4090,549,1232,-3965,344,1335,-3875,157,1392,-3829,-64,1424,-3808,-288,1425,-3783,-499,1391,-3778,-711,1326,-3772,-913,1232,-3757,-1096,1112,-3743,-1268,972,-3730,-1416,803,-3719,-1544,615,-3709,-1649,421,-3705,-1724,210,-3708,-1776,0,-3710,-1794,
  0,-4337,1064,205,-4325,1046,415,-4284,995,605,-4222,920,791,-4113,814,960,-3996,685,1104,-3905,535,1232,-3812,353,1313,-3738,142,1376,-3687,-73,1418,-3652,-293,1422,-3619,-496,1382,-3593,-712,1315,-3574,-914,1226,-3561,-1097,1102,-3555,-1270,959,-3549,-1417,791,-3546,-1547,605,-3544,-1654,416,-3541,-1727,206,-3538,-1772,0,-3536,-1787,
  0,-4040,1021,195,-4033,1004,391,-4011,958,573,-3970,887,747,-3901,792,907,-3822,668,1041,-3754,518,1151,-3684,328,1241,-3621,137,1311,-3572,-51,1360,-3531,-247,1368,-3493,-443,1330,-3457,-652,1269,-3426,-858,1190,-3404,-1046,1086,-3392,-1226,955,-3382,-1383,792,-3375,-1519,610,-3370,-1631,418,-3366,-1709,209,-3361,-1757,0,-3358,-1774,
  0,-3792,960,170,-3789,946,341,-3775,905,501,-3751,841,651,-3709,752,790,-3660,638,914,-3613,498,1026,-3561,337,1124,-3510,165,1208,-3464,-3,1270,-3421,-177,1292,-3380,-364,1270,-3338,-570,1225,-3297,-778,1158,-3264,-976,1066,-3240,-1165,953,-3222,-1335,797,-3207,-1480,618,-3197,-1599,425,-3189,-1684,214,-3183,-1738,0,-3181,-1757,
  0,-3565,919,129,-3563,907,267,-3558,872,403,-3546,818,534,-3527,748,661,-3503,654,779,-3476,537,891,-3442,397,1002,-3403,245,1101,-3362,88,1172,-3319,-78,1210,-3270,-261,1211,-3222,-464,1184,-3173,-681,1136,-3128,-892,1056,-3093,-1094,955,-3066,-1280,810,-3044,-1438,632,-3028,-1567,436,-3016,-1662,221,-3010,-1722,0,-3008,-1744,
  0,-3364,954,97,-3364,942,204,-3362,911,318,-3360,866,432,-3354,801,545,-3348,721,654,-3339,623,762,-3325,508,874,-3301,373,985,-3265,221,1073,-3220,60,1129,-3171,-122,1155,-3114,-333,1150,-3057,-559,1119,-3002,-788,1053,-2957,-1009,963,-2921,-1215,828,-2893,-1393,651,-2871,-1536,452,-2856,-1642,230,-2848,-1709,0,-2845,-1733,
  0,-3220,1103,81,-3219,1093,171,-3219,1064,268,-3223,1023,368,-3226,963,469,-3226,881,568,-3221,780,667,-3212,667,771,-3200,551,880,-3178,415,981,-3139,244,1060,-3078,52,1110,-3017,-163,1131,-2953,-408,1114,-2890,-659,1062,-2838,-906,981,-2796,-1139,853,-2762,-1342,678,-2736,-1505,472,-2718,-1625,241,-2707,-1700,0,-2703,-1727,
  0,-3193,1330,79,-3193,1321,164,-3190,1296,252,-3187,1258,342,-3181,1203,432,-3174,1128,521,-3162,1027,610,-3149,902,705,-3130,758,807,-3100,618,914,-3054,474,1006,-3005,275,1081,-2933,30,1120,-2861,-229,1122,-2796,-509,1082,-2738,-786,1013,-2692,-1051,882,-2655,-1285,709,-2626,-1472,495,-2605,-1608,254,-2591,-1692,0,-2586,-1721,
  0,-3208,1635,81,-3207,1627,165,-3202,1604,252,-3193,1567,339,-3182,1514,426,-3165,1441,510,-3150,1348,592,-3134,1225,679,-3110,1075,776,-3076,885,881,-3021,682,989,-2924,501,1081,-2858,259,1136,-2785,-37,1143,-2714,-342,1116,-2656,-655,1053,-2608,-954,920,-2568,-1223,740,-2537,-1437,521,-2513,-1590,267,-2497,-1683,0,-2491,-1715,
  0,-3211,2029,80,-3209,2022,162,-3203,2001,246,-3194,1965,334,-3178,1914,422,-3162,1847,515,-3132,1757,598,-3117,1633,682,-3094,1474,781,-3047,1279,887,-2996,1026,1014,-2920,748,1137,-2785,473,1199,-2716,164,1199,-2645,-174,1162,-2587,-519,1104,-2539,-858,967,-2499,-1160,770,-2465,-1400,548,-2439,-1571,280,-2421,-1674,0,-2415,-1709,
  0,-3109,2318,76,-3107,2311,154,-3102,2292,236,-3093,2260,323,-3081,2214,415,-3062,2151,511,-3045,2072,605,-3041,1950,695,-3028,1800,804,-2986,1592,909,-2915,1314,1058,-2846,1017,1217,-2759,691,1294,-2646,345,1284,-2587,-14,1229,-2525,-392,1160,-2482,-766,1024,-2441,-1100,800,-2408,-1366,574,-2380,-1554,292,-2361,-1666,0,-2354,-1703,
  0,-2822,2491,73,-2822,2485,149,-2817,2467,227,-2817,2437,314,-2805,2394,402,-2810,2337,511,-2768,2265,597,-2818,2161,669,-2863,2025,799,-2835,1829,913,-2790,1528,1089,-2724,1201,1290,-2663,874,1362,-2596,507,1371,-2526,120,1303,-2472,-279,1222,-2429,-686,1086,-2394,-1048,831,-2360,-1336,598,-2332,-1539,304,-2312,-1660,0,-2305,-1699,
  0,-2554,2491,84,-2553,2485,172,-2550,2463,263,-2551,2429,363,-2545,2375,467,-2550,2311,591,-2524,2212,711,-2533,2096,732,-2675,2036,821,-2706,1890,941,-2680,1629,1093,-2638,1325,1345,-2586,993,1411,-2529,630,1448,-2474,226,1375,-2419,-191,1279,-2382,-622,1151,-2350,-1007,864,-2319,-1312,620,-2292,-1530,316,-2272,-1658,0,-2266,-1699,
  0,-2393,2463,96,-2386,2455,196,-2383,2427,300,-2381,2380,412,-2380,2315,536,-2372,2227,670,-2364,2118,807,-2370,1997,881,-2446,1931,911,-2562,1867,1018,-2573,1668,1123,-2551,1397,1375,-2510,1080,1466,-2467,712,1497,-2418,298,1447,-2369,-130,1327,-2336,-576,1214,-2310,-978,899,-2282,-1297,638,-2258,-1527,327,-2239,-1661,0,-2233,-1704,
  0,-2369,2484,97,-2360,2478,198,-2354,2447,303,-2354,2395,417,-2345,2322,539,-2343,2233,680,-2310,2113,830,-2279,1977,957,-2304,1861,1012,-2398,1799,1093,-2465,1667,1185,-2458,1428,1406,-2434,1127,1515,-2398,761,1539,-2363,339,1506,-2319,-95,1375,-2291,-549,1266,-2271,-964,935,-2247,-1293,653,-2227,-1532,338,-2211,-1671,0,-2205,-1715,
  0,-2293,2497,100,-2280,2489,204,-2272,2454,313,-2271,2394,430,-2263,2314,558,-2255,2215,697,-2221,2095,844,-2202,1971,988,-2214,1843,1093,-2266,1738,1169,-2355,1637,1256,-2369,1428,1446,-2357,1142,1558,-2331,778,1577,-2306,353,1552,-2269,-84,1420,-2244,-539,1309,-2231,-964,970,-2212,-1301,667,-2196,-1546,348,-2183,-1688,0,-2179,-1733,
  0,-2245,2517,101,-2229,2509,206,-2219,2471,315,-2218,2407,433,-2207,2322,559,-2200,2220,697,-2154,2103,852,-2120,1974,1008,-2139,1841,1133,-2174,1720,1238,-2254,1602,1329,-2284,1416,1492,-2280,1138,1597,-2264,776,1614,-2248,347,1588,-2220,-92,1464,-2200,-549,1338,-2192,-981,999,-2179,-1324,684,-2169,-1574,357,-2160,-1717,0,-2157,-1763,
  0,-2179,2543,102,-2159,2531,208,-2148,2489,318,-2147,2422,436,-2135,2333,565,-2126,2226,703,-2079,2111,859,-2049,1980,1022,-2077,1844,1162,-2107,1712,1283,-2178,1586,1386,-2212,1403,1529,-2214,1128,1633,-2202,758,1648,-2193,324,1620,-2169,-115,1504,-2150,-569,1364,-2147,-1008,1021,-2137,-1356,701,-2131,-1609,364,-2124,-1754,0,-2122,-1800,
  0,-2140,2560,102,-2119,2547,208,-2107,2505,319,-2106,2436,437,-2093,2347,566,-2085,2238,705,-2034,2122,862,-1993,1983,1036,-2007,1853,1184,-2039,1715,1325,-2109,1576,1434,-2145,1394,1561,-2150,1114,1667,-2143,738,1678,-2140,295,1646,-2118,-141,1545,-2098,-589,1382,-2099,-1038,1038,-2092,-1389,719,-2089,-1646,369,-2085,-1791,0,-2084,-1838,
  0,-2091,2579,103,-2069,2563,209,-2056,2519,321,-2055,2450,439,-2042,2360,569,-2036,2248,709,-1983,2133,864,-1945,1983,1046,-1958,1861,1200,-1982,1722,1353,-2057,1583,1480,-2082,1390,1589,-2085,1110,1699,-2081,713,1706,-2086,255,1665,-2069,-178,1582,-2049,-627,1374,-2056,-1089,1070,-2052,-1446,736,-2054,-1702,380,-2052,-1844,0,-2053,-1892,
  0,-2047,2585,103,-2024,2565,210,-2011,2522,322,-2010,2454,441,-1997,2366,571,-1992,2254,710,-1938,2145,865,-1897,1984,1054,-1907,1870,1214,-1927,1728,1373,-2015,1597,1508,-2040,1401,1607,-2030,1125,1726,-2033,687,1728,-2034,216,1688,-2026,-223,1594,-2009,-698,1368,-2014,-1162,1108,-2012,-1530,742,-2014,-1786,393,-2013,-1930,0,-2014,-1979,
  0,-1998,2573,104,-1975,2553,211,-1961,2512,323,-1961,2447,442,-1949,2363,573,-1945,2253,712,-1893,2151,865,-1854,1987,1060,-1864,1878,1224,-1880,1742,1392,-1966,1606,1530,-1985,1406,1637,-1983,1111,1750,-1984,661,1751,-1984,188,1715,-1980,-276,1597,-1973,-770,1384,-1974,-1230,1115,-1973,-1604,749,-1974,-1866,394,-1973,-2016,0,-1973,-2065,
  0,-1953,2547,104,-1931,2529,211,-1918,2493,323,-1918,2432,443,-1906,2353,573,-1906,2249,711,-1853,2156,865,-1808,1991,1065,-1815,1889,1236,-1829,1752,1408,-1925,1626,1558,-1945,1423,1652,-1926,1133,1779,-1933,639,1769,-1933,144,1743,-1934,-312,1604,-1927,-831,1401,-1931,-1304,1153,-1930,-1688,757,-1932,-1950,408,-1932,-2097,0,-1933,-2148,
  0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0
]);
export function sculptPaul({T,head,show,grid,oval,pipe,skin,lit}){
  function patch(n,m,draw,ink,kind=2,gloss=.15,flip=false,blink=false,wrap=false){
    const total=(n+Number(!wrap))*(m+1);
    const poses=show?Array.from({length:blink?3:1},()=>new Float32Array(3*total)):null;
    let ptr=0;
    const shape=grid(head,n,m,(u,v)=>{
      if(!show)return draw(u,v,.67,0);
      const base=draw(u,v,0,0);
      if(kind===11&&(Math.abs(base[6])>938||base[7]>277||Math.abs(base[6])>340)){ptr+=3;return base;}
      const grin=draw(u,v,1,0);
      for(let j=0;j<3;j++)poses[0][ptr+j]=grin[j]-base[j];
      if(blink){
        const closed=draw(u,v,0,1),both=draw(u,v,1,1);
        for(let j=0;j<3;j++){
          poses[1][ptr+j]=closed[j]-base[j];
          poses[2][ptr+j]=both[j]-closed[j]-grin[j]+base[j];
        }
      }
      ptr+=3;
      // Sample the palette on the smiling surface. Its coordinates remain
      // attached to the same vertices when the lips close.
      if(kind===11){base[6]=grin[6];base[7]=grin[7];}
      return base;
    },ink,kind,gloss,flip,wrap);
    if(show)shape.geometry.userData.portraitDeltas=poses;
    else if(blink)shape.geometry.userData.lidSide=1;
    return shape;
  }
  // A single closed skin runs from the crown to the chin, including the
  // vermilion border and the inner surface behind the teeth. Parameterise
  // the loops by distance from the mouth so even an open smile has no seam.
  const segments=show?376:66,corner=TAU*(show?60:10)/segments;
  const span=Math.sin(corner-.58*Math.sin(corner));
  const rows=show?[0,26,51,68,76,84,101,126,216,252,291]:[0,6,10,14,16,18,22,27,44,51,60];
  const levels=[-309,-259,-209,-183,-175,-167,-141,-91,61,161,295];
  function latitude(v){
    const row=Math.round(v*rows[10]);
    let k=0;
    while(row>rows[k+1]&&k<9)k++;
    return mix(levels[k],levels[k+1],(row-rows[k])/(rows[k+1]-rows[k]));
  }
  function mouth(t,s){
    const x=t*(81.96+16.17*s)+.85*s,q=abs(t),arch=Math.max(0,1-q*q);
    const bow=3.44*exp(-(((q-.234)/.221)**2))-2.56*exp(-((q/.128)**2));
    // At rest the lips meet near the edge of the incisors. The new
    // opening therefore reveals enamel first and the wire later, with
    // the upper arch sitting still even in the narrowest parting.
    const corner=4.33*ease(.65,1.04,q);
    const rest=.283*bow+4.36*(3.46)*(1.-.366*q*q)+corner*.68-.75*gauss((q-.68)/.18,0);
    const tuck=corner*(0.844)+(0.72)*(.631*gauss((q-.71)/.22,0)-1.33*arch);
    const mid=-186.67+6.51*s+q*q*(15.64-.84*s)+(1-s)*4.08*ease(.64,1.09,q)
      -(1.64*s+1.14*(1-s))*t+mix(rest,tuck,s);
    const upper=mid+arch**.553*(.0076+22.2424*s+bow*s*.856+.44*s*q-(2.84)*s-1.1*s*(0.72));
    const lower=mid-arch**.513*(.0076+29.0024*s+.915*s*sin(t*PI)+1.27*s*q-1.77*s*(1.326));
    return {x,upper,lower,q,arch};
  }
  // Reuse a loft section across a row and trigonometry across a column.
  // Only the cheek and smile loops change height with the expression.
  const meridians=Array.from({length:segments},(_,i)=>{
    const a=i/segments*TAU,theta=a-.58*sin(a);
    return [cos(theta),sin(theta)];
  });
  const mirrorRow=[new Array(segments/2),new Array(segments/2)];
  let lastV=-1,ref,ring;
  const face=patch(segments,rows[10],(u,v,s)=>{
    if(v!==lastV){lastV=v;ref=latitude(v);ring=section(ref);}
    const d=ref+175,r=abs(d);
    const col=Math.round(u*segments),column=meridians[col],ca=column[0],sa=column[1];
    // Use symmetry only beyond the moving cheek. The corners of the
    // smile, their dimples and the actual dental arch stay asymmetric.
    const reflected=show&&(ca<=0 || ref>8);
    if(reflected && col>segments/2){
      const q=mirrorRow[s][segments-col];
      return [-q[0],q[1],q[2],q[3],q[4],q[5],-q[6],q[7]];
    }
    let f=ring,y=ref,c=ca,x=sa*f[0],ridge=0,lip=0,crease=0,inside=0;
    if(ca>.04&&r<84){
      const t=sa/span,q=abs(t);
      // At the corner the two rows meet. A small return into the cheek
      // avoids a pinched edge as the camera moves round to the side.
      const weight=ease(1.80,.981,q);
      if(weight>0){
        const m=mouth(Math.max(-1,Math.min(1,t)),s);
        const upper=d>0,edge=upper?m.upper:m.lower,sign=upper?1:-1;
        const h=Math.max(.0001,m.arch)**.512;
        const offset=r-8;
        const release=ease(79,17,r);
        const seal=ease(1.059,.955,q);
        if(offset<=0){
          const f=r/8;
          y=mix(ref,mix(.5*(m.upper+m.lower),edge,mix(f,sin(.5*PI*f),s))+sign*.78*f*ease(.96,1.06,q),weight);
          ridge=(-(5.33+17.6*s)*m.arch*(1-f**3.98)+5.28*h*f**3.51)*seal-(0.847)*(1-s)*m.arch*2.39*f**4;
          inside=(1-ease(.8,1,f))*seal;
          lip=seal;
        }else{
          y=mix(ref,edge+sign*(offset+.65*ease(.96,1.06,q)),weight*release);
          const bow=gauss((q-.253)/.144,(offset-11.)/8.);
          const Cupid=gauss(q/.144,(offset-7.68)/4.09);
          const roll=(upper?7.81:8.53)*gauss(0,(offset-(upper?7.36:9.86))/(upper?13.69:12.73))
            +(upper?1.31*bow+1.027*Cupid:.61*gauss(q/.376,(offset-8.26)/6.61))
            -(1-s)*(0.847)*1.66*gauss(q/.619,offset/4.7);
          ridge=h*roll*seal*(1.-.17*(1.-s));
          const distance=offset/(upper?19.84:26.72);
          lip=(1-ease(.451,1.243,distance))*(.357+.643*h)*seal;
        }
        f=section(y);
        const radius=f[0];
        // Interpolate widths at a fixed height on the *posed* cheek.
        // Fading x using the original row makes the last two lip columns
        // cross below a wide grin. The one-sided tangent at the corner
        // returns smoothly to the natural circumference on either side.
        const stretch=78.69+19.44*s+2.21*(1-s);
        const back=weight*ease(83,35,abs(y+175));
        x=sa*radius+back*(Math.max(-1,Math.min(1,t))*(stretch-radius*span)+.85*s);
        x=Math.min(radius*.999,Math.max(-radius*.999,x));
        c=sqrt(Math.max(0,1-(x/radius)**2));
        crease=ease(.71,1.011,q)*ease(1.237,1.004,q)*gauss(0,r/19.88)*s;
      }
    }
    if(lip>0)lip*=1-(1-s)*.713*ease(.583,1.015,abs(sa/span))*(1-inside);
    const a=abs(x),front=ease(0,.60,c);
    const z=vault(y,f,c)+(front?front*relief(x,y,s):0)+ridge-.97*crease;
    // A smiling sample supplies the displacement and the two paint
    // coordinates. Avoid evaluating the entire skin palette twice.
    const earBed=gauss((z+51.)/68.,(y+82.)/68.)*ease(139,184,a);
    const seat=gauss((z+19.)/35.,(y+92.)/48.9)*ease(141,177,a);
    const anchor=x-Math.sign(x)*(22.9*earBed+.78*11.27*seat)
      +Math.sign(x)*ease(137,174,a)*(gauss((z+13.)/42.,(y+158.)/39.)*9.06
        -7.21*gauss((z+32.)/37.,(y+96.)/39.));
    // Keep the rear sentinel on its own side of the skull. Crossing
    // zero would project the centre of the mouth along the ear in profile.
    const paintX=c<-.29?(x<0?-1000:1000):x+Math.sign(x)*149*ease(.49,-.26,c);
    if(s===1){
      const p=[...point(anchor,y,z),1,1,1,paintX,y];
      if(reflected)mirrorRow[1][col]=p;
      return p;
    }
    const glow=front*gauss((a-121)/54,(y+94-22*s)/56);
    const warm=front*(gauss(x/45,(y+107)/30)+.34*gauss(x/105,(y+181)/57));
    const fold=gauss((a-100+(y+149)*.61)/12,(y+143)/35);
    const shadow=front*(.302*gauss((a-87)/54,(y-5)/27)+.165*gauss((a-87)/51,(y+14-.085*(a-85))/7)+.136*gauss((a-87)/54,(y-20)/12)
      +.143*gauss(x/32,(y+120.3)/11.32)+.084*fold+.118*gauss(x/65,(y+202)/30)
      +.27*gauss((a-91)/53,(y-50)/17))+.26*ease(135,255,y)+.23*(1-ease(-309,-235,y));
    const peach=.204*glow+.168*warm;
    const upper=d>0;
    const mouthLight=1-.207*crease;
    const hollow=front*ease(1.82,.182,nares(x,y))*.144;
    let red=mix(1-.69*shadow+.044*glow,upper?.359:.659,lip)*mouthLight;
    let green=mix(.99-1.12*shadow-peach,upper?.102:.176,lip)*mouthLight;
    let blue=mix(.99-1.07*shadow-.75*peach,upper?.117:.235,lip)*mouthLight;
    const inner=.084+(.686*ease(.04,.80,d/8)+.733*ease(-.27,-.854,d/8))*ease(1.,.35,abs(sa/span));
    // Recess the temporal bone behind the tragus. The ear bowl sits
    // outside it, including when the head is seen almost edge-on.
    const sideTone=1-.273*earBed;
    const sample=[...point(anchor,y,z),mix(mix(red,(upper?.593:.681)*inner,inside),.095,hollow)*sideTone,
      mix(mix(green,.159*inner,inside),.052,hollow)*sideTone,
      mix(mix(blue,.158*inner,inside),.075,hollow)*sideTone,paintX,y];
    if(reflected)mirrorRow[0][col]=sample;
    return sample;
  },skin,11,.18,false,false,true);
  if(show){
    // The jaw and throat share the cheek vertices. A tensor product
    // spline leaves room for the final smile and a smooth collar blend.
    const g=face.geometry;
    const pos=g.attributes.position.array,offset=g.userData.portraitDeltas[0];
    const sideCount=21,pitch=3*(sideCount+1),slice=new Float64Array(pitch);
    for(let j=0;j<60;j++){
      const v=j/3.0,l=(v|0)*pitch,b=v-(v|0);
      for(let p=0;p<pitch;p++){
        const t=l+p;
        slice[p]=cubic4(jawControl[t],jawControl[t+pitch],
          jawControl[t+2*pitch],jawControl[t+3*pitch],b);
      }
      for(let i=0;i<segments;i++){
        const t=3*(segments*j+i),sign=i<=segments/2?1:-1;
        const u=Math.min(i,segments-i)*2/segments;
        const aft=ease(.787,1.604,PI*u);
        const blend=Math.max(ease(32+16*aft,41+19*aft,j),ease(48,60,j));
        if(blend>=1)continue;
        const s=sideCount*u,k=Math.min(sideCount-1,s|0),a=s-k;
        const tail=k===sideCount-1;
        for(let d=0;d<3;d++){
          const p=3*k+d,m=d?1:-1;
          const x=cubic4(k?slice[p-3]:slice[p+3]*m,slice[p],
            slice[p+3],tail?slice[p]*m:slice[p+6],a);
          const q=(d===1?.143:0)+x*(d===0?sign:1)*faceUnit*.1;
          pos[t+d]=mix(q,pos[t+d],blend);
          const spread=ease(.87,2.03,PI*u);
          offset[t+d]*=ease(28+21*spread,39+13*spread,j);
        }
      }
    }
    // Curve the submental plane into the throat. The low point of
    // the chin sits forward of the jaw hinge and rolls into the cheek.
    for(let j=10;j<=48;j++)for(let i=0;i<segments;i++){
      const t=3*(j*segments+i);
      const a=Math.min(i,segments-i);
      if(a>=101)continue;
      const falloff=ease(10,16,j)*ease(48,37,j)*ease(101,60,a);
      const scale=faceUnit*falloff*1.0;
      const round=gauss(a/56,(j-28.8)/4.31);
      const hollow=gauss(a/49,(j-19.3)/4.46);
      const edge=gauss((a-60)/33,(j-32)/6.);
      pos[t+1]+=scale*(7.21*hollow-2.98*round+3.55*edge);
      pos[t+2]+=scale*(2.36*hollow-2.67*edge-5.28*gauss(a/44,(j-30.6)/3.32)
        +2.34*gauss(a/38,(j-35.2)/2.88));
      pos[t]*=1+falloff*.025*gauss((a-53)/32.,(j-36)/6.71);
    }
    // Smooth the transition from the underside of the ear into the neck.
    // Filter on a meridian in millimetres of the sculpt, so the narrow
    // rows returning into the mouth cannot cause a horizontal crease.
    const sideRow=new Float32Array(3*104);
    for(let i=0;i<segments;i++){
      const u=Math.min(i,segments-i);
      if(u<94)continue;
      for(let j=0;j<104;j++){
        const idx=3*(j*segments+i);for(let k=0;k<3;k++)sideRow[3*j+k]=pos[idx+k];
      }
      for(let j=29;j<=82;j++){
        const idx=3*(j*segments+i), y=sideRow[3*j+1];
        const a=ease(94,119,u)*ease(185,151,u)
          *ease(28,48,j)*ease(82,65,j);
        if(a<.001)continue;
        let sum=0,sx=0,sz=0;
        for(let m=1;m<=17;m++){
          const j0=3*(j-m),j1=3*(j+m);
          const w=gauss(0,(sideRow[j1+1]-sideRow[j0+1])/(faceUnit*36.7));
          const t=sat((y-sideRow[j0+1])/Math.max(.00000001,sideRow[j1+1]-sideRow[j0+1]));
          sum+=w;sx+=w*mix(sideRow[j0],sideRow[j1],t);sz+=w*mix(sideRow[j0+2],sideRow[j1+2],t);
        }
        pos[idx]=mix(sideRow[j*3],sx/sum,a);
        pos[idx+2]=mix(sideRow[j*3+2],sz/sum,a);
      }
    }
    g.computeVertexNormals();

    const blends=new Float32Array(g.attributes.position.count);
    for(let j=0;j<30;j++){
      for(let i=0;i<segments;i++){
        const a=TAU*i/segments;
        const anchor=(.5-.5*cos(a));
        blends[j*segments+i]=ease(30-3.74*anchor,6.1+2.1*anchor,j);
      }
    }
    g.setAttribute("hipBlend",new T.BufferAttribute(blends,1));
  }

  // Width of the temporal surface at the anterior attachment, measured
  // every twenty sculpt units. This chart is symmetric around the head.
  const temple=[
    [213,213,213,213,213,213,212,211,209],
    [206,208,210,210,211,211,211,210,209],
    [203,204,205,205,205,205,206,207,207],
    [199,200,199,198,197,197,199,202,204],
    [196,196,193,191,188,187,191,197,202],
    [195,194,191,186,181,179,184,195,202],
    [193,192,189,184,177,173,179,192,202],
    [189,189,187,183,178,175,181,192,201],
    [182,185,185,184,183,183,189,196,199],
    [173,178,181,183,186,190,195,198,197],
    [161,168,174,178,183,189,193,194,192],
    [143,154,161,167,173,178,183,184,182],
    [118,133,144,151,157,163,167,170,170],
    [98,114,127,134,140,144,146,146,144]
  ];
  function templeX(y,z){
    const a=Math.max(1.01,Math.min(6.99,(z+130.)*.05));
    const b=Math.max(1.01,Math.min(10.99,(30.-y)*.05));
    const m=a|0,n=b|0;
    function layer(j){
      const v=temple[j];return cubic4(v[m-1],v[m],v[m+1],v[m+2],a-m);
    }
    return cubic4(layer(n-1),layer(n),layer(n+1),layer(n+2),b-n);
  }
  for(const side of [-1,1]){
    // Fold a single, closed auricle around the hollow of the concha.
    // A stroke is a chain of circular cross sections on the oval chart.
    // Its two ends meet the surrounding surface with a rounded cap.
    function fold(points,w){
      const path=[];
      for(let i=0;i<points.length-1;i++){
        const [x,y]=points[i],dx=points[i+1][0]-x,dy=points[i+1][1]-y;
        path.push([x,y,dx,dy,1/(dx*dx+dy*dy)]);
      }
      return (x,y)=>{
        let d=2;
        for(let i=0;i<path.length;i++){
          const a=path[i],u=x-a[0],v=y-a[1],s=sat((u*a[2]+v*a[3])*a[4]);
          const px=u-s*a[2],py=v-s*a[3];
          d=Math.min(d,px*px+py*py);
        }
        return exp(-d/(w*w));
      };
    }
    // The back of the helix follows the contour of the head. The lower
    // two folds narrow and open out onto the free lobule below the concha.
    const arch=fold([[-.504,.213],[-.536,.413],[-.414,.596],[-.241,.751],[-.06,.811],
      [.147,.814],[.302,.782],[.491,.682],[.645,.527],[.759,.339],[.811,.131],
      [.792,-.061],[.715,-.251],[.569,-.434],[.467,-.514],[.286,-.614],[.187,-.676]],.123);
    const branch=fold([[-.092,-.412],[.126,-.341],[.249,-.237],[.298,-.14],[.304,.014],
      [.24,.134],[.094,.239],[-.017,.313],[-.104,.43]],.107);
    const upper=fold([[.177,.194],[.269,.297],[.303,.362],[.321,.469]],.141);
    const bridge=fold([[-.466,.401],[-.373,.262],[-.238,.137],[-.109,.102],[.004,.119]],.086);
    const tragus=fold([[-.539,-.217],[-.487,-.153],[-.468,-.08],[-.528,-.041]],.128);
    const well=fold([[-.299,-.263],[-.21,-.117],[-.273,-.021]],.144);
    const scapha=fold([[-.183,.592],[.054,.611],[.287,.548],[.448,.437],[.552,.251],[.56,.073],
      [.532,-.117],[.426,-.23],[.313,-.348],[.278,-.473]],.112);
    const earPoint=(u,v)=>{
      const a=u*TAU,c=cos(v*PI),r=Math.max(.0009,sin(v*PI));
      const p=r*sin(a),q=r*cos(a);
      const front=ease(-.17,.395,c),below=ease(-.186,-.945,q);
      const roll=arch(p,q),bowl=gauss((p+.043)/.331,(q+.115)/.276);
      const cleft=well(p,q),back=scapha(p,q),fork=upper(p,q),stem=bridge(p,q);
      const flare=gauss((p-.084)/.237,(q-.429)/.173);
      const inner=branch(p,q),bud=tragus(p,q);
      const lobe=gauss((p+.137)/.494,(q+.742)/.311);
      const pad=gauss((p+.043)/.179,(q+.407)/.121);
      const slit=gauss((p+.28)/.122,(q+.149)/.141);
      const gate=gauss((p+.54)/.28,(q-.347)/.478);
      const notch=gauss((p+.292)/.151,(q+.414)/.118);
      const base=gauss((p+.621)/.316,(q+.088)/.537);
      const cusp=gauss((p+.216)/.349,(q+.612)/.291)*front;
      const relief=(0.981)*(14.82*roll-7.04*back+10.67*inner+5.49*fork+11.42*stem+
        (0.644)*18.93*bud+8.31*pad-(0.935)*(6.63*cleft+5.31*bowl+7.14*slit+3.21*flare+6.17*notch));
      const turn=roll*front;
      const bump=(relief+6.73*gate+7.03*base+7.32*lobe)*front;
      const lilt=.97+.043*q+.023*below;
      const inset=ease(.371,-.469,c);
      const x=202.88+(0.61)+(0.78)*8.88*q+(0.971)*(51.03*p*lilt+11.08*below)
        +27.44*c+.912*bump-(0.546)*(9.8*cusp+8.13*below+4.2*notch)
        -inset*(17.43*below+11.6*base+3.91*gate+2.81);

      const z=-64.74+(1.77)-(0.969)*(58.81*p*(1+.031*q)+12.64*q)
        +14.33*c+.357*bump+6.74*gate+5.14*base
        +(1.31)*below*(18.51-6.23*p)+5.21*lobe+(1.-inset)*4.81*bud;
      const y=-101.81+(0.0)+(1.014)*89.71*q+3.88*p-4.43*lobe+1.58*gate+1.27*roll;
      // Anatomical colour is anchored to the fold. The light itself
      // travels over the surface with the two warm and cool edge lights.
      const pale=.134*roll+.157*inner+.083*fork+.14*stem+.192*bud+.154*lobe+.137*pad;
      const shade=.204*back+.109*flare+.179*notch+.148*bowl+.154*cleft+.201*slit;
      const tone=mix(.547+.071*below,Math.max(.129,.677+(0.979)*(pale-shade)),front);
      const baseTint=1.-.116*gate-.085*base-.146*inset-.077*cusp;
      const red=(.084+.977*tone)*baseTint;
      const green=(.036+.161*tone+.689*tone*tone)*baseTint;
      const blue=(.037+.112*tone+.601*tone*tone)*baseTint*baseTint;
      // Turn the face of the inner bowl toward the camera with the
      // helix wrapping behind it, then settle the root into the cheek.
      const junction=ease(-.29,-.77,p)*gauss(0,(q+.067)/.698);
      const bar=gauss((p+.566)/.178,(q+.085)/.371);
      const trag=gauss((p+.524)/.147,(q+.157)/.196);
      const bowlBottom=gauss((p+.073)/.297,(q+.247)/.263);
      const temple=gauss((p+.46)/.367,(q-.351)/.31);
      const transition=ease(-.26,-.74,q);
      const turnOut=ease(-.61,-.31,p)*ease(.876,.314,p);
      const heel=gauss((p+.249)/.49,(q+.723)/.288);
      const X=x-junction*(12.76+4.47*gate)
        -(0.697)*7.36*turnOut*bowlBottom*front+(0.476)*(10.23*bar+9.21*trag)*front
        -7.01*stem*front+4.33*gate*front-(0.835)*(8.62*transition+8.71*cusp)
        +3.6*turn;
      const Y=y+(3.11*heel+2.4*transition-1.49*temple)
        -4.11*bar*front-.89*gate+1.81*back*front;
      const Z=-60.6-62.62*p*(1.+.03*q)-9.87*q+11.37*c
        +below*(14.39-3.7*p)+4.3*base+5.6*heel+2.78*gate
        +(.173*bump+2.81*turn+2.29*bud*front);
      const headX=templeX(Y,Z);
      const join=ease(.031,-.552,p);
      const upperBridge=.72*stem+1.01*bar*front;
      const forward=p+.657+.069*(q+.01)+.113*temple-.117*notch;
      const margin=ease(-.126,.387,forward);
      const edge=gauss((p+.314)/.149,(q+.399)/.134);
      const floor=(12.6*c+(6.1*upperBridge+8.66*trag*front+5.43*gate)+4.1*notch)*front-4.;
      const helix=margin*(floor+8.4*c-6.82*edge)
        -7.72*(1.-margin)-inset*(7.3+14.41*below);
      const earX=mix(X,headX+helix,join);
      const meld=1.-ease(0.,14.,earX-headX);
      const tint=(1.-.158*inset-.064*fork-.144*bud*front-.064*stem*front-.112*cleft*front);
      const tone0=red*tint, tone1=green*tint*tint, tone2=blue*tint*tint;
      return [side*earX*faceUnit,.143+Y*faceUnit,Z*faceUnit,
        mix(tone0,.764,meld),mix(tone1,.586,meld),mix(tone2,.498,meld),side*(211+39.4*p),Y];
    };
    grid(head,show?84:18,show?57:12,earPoint,0xec996d,12,.08,side<0,true);
    eyes(side);
  }
  smile();
  crop();

  function eyes(side){
    // The medial and lateral corners were fitted independently. The iris
    // shares both gaze axes with its partner, even when a lid is half shut.
    // Arcs start in the small, rounded inner corner and finish in the
    // shadow under the lateral fold. Separate cheek and lid controls keep
    // the lower boundary full when Paul relaxes his mouth.
    const upperRim=[-14.36,.28,8.43,13.15,15.03,14.28,10.41,4.73,-2.36];
    const lowerRim=[-14.36,-18.37,-18.27,-17.84,-16.47,-13.91,-10.79,-7.02,-2.36];
    function shape(u,s,b){
      const q=u-.962*u*exp(-u/.052);
      const x=side*(49.16+87.71*q-5.21*sin(TAU*q));
      const arc=Math.max(0,sin(PI*u));
      const turn=side*(.463-1.23*arc)+s*(.35-.49*u);
      const cheek=pow(arc,.73)*(1.+.163*cos(TAU*(u-.23))-.08*sin(TAU*u*2.));
      const soften=sin(2*PI*u)*(.71+.41*u);
      const high=turn+curve(upperRim,u)+arc*((-0.13)-2.66*s)+.143*soften;
      const low=turn+curve(lowerRim,u)+cheek*3.86*s*(0.925)+(0.52)*.64*arc-.31*soften;
      const seam=turn-14.36+12.*u+arc*(-3.93+10.39*s);
      return {x,arc,upper:mix(high,seam,b),lower:mix(low,seam,b)};
    }

    // The globe already uses both UV channels for the moving iris.
    // Store the local aperture across the other two channels. Occlusion
    // follows the lids even while the player looks around.
    patch(show?50:17,show?14:5,(u,v,s,b)=>{
      const {x,arc,upper,lower}=shape(u,s,b),y=mix(lower,upper,v);
      const bulge=arc*(1.51+(1.13)*3.81*sin(PI*v))*(1-.94*b);
      return anchored(x,y,s,1.42+bulge,u,v,arc,(x-side*(89.37))/irisRadius,(y+(1.53))/irisRadius);
    },0xffffff,8,.28,side<0,true);

    patch(show?50:17,show?6:3,(u,v,s,b)=>{
      const {x,upper,arc}=shape(u,s,b);
      const taper=pow(arc,.634),w=(4.52+2.79*u-1.69*b)*taper;
      const dye=(.54+.594*v+.183*u+2.51*ease(.57,.962,v)+2.36*ease(.68,1.,u)+.76*ease(.233,.0,u))*(1.09);
      return anchored(x+side*ease(.78,1,u)*.73,upper+(v-.13)*w,s,2.08+1.83*arc*(1-b)+sin(v*PI),dye,dye,dye);
    },0x492517,6,.065,side<0,true);
    if(show){
      // Upper-lid shading is evaluated on the skin using the animated
      // aperture. A second strip here would catch a bright edge on blinks.
      // The lower lid turns into the cheek and covers the sclera at both
      // canthi. The catchlights stay on the cornea, never on the eyelid.
      patch(50,6,(u,v,s,b)=>{
        const {x,lower,upper,arc}=shape(u,s,b),glow=v*(1-b),tip=1-arc;
        const t=mix(-.38,-8.35,Math.sqrt(arc))*(1-glow);
        const y=lower+t+(1.14+2.04*tip)*glow*Math.min(1,5*arc);
        const h=1.75+1.61*arc*(1-b)+.36*tip;
        const warmth=ease(.13,.91,v),shadow=.74+.27*arc;
        return anchored(x,y,s,-1.17+(h+1.17)*ease(.0,.9,v)*(1-b),
          mix(.99,.358*shadow*(0.93),warmth),mix(.933,.154*shadow*(0.93),warmth),mix(.819,.108*shadow*(0.93),warmth));
      },skin,2,.08,side<0,true);
      for(let i=0;i<28;i++){
        patch(5,1,(u,v,s,b)=>{
          const t=.157+.74*(i+.5)/28,{x,upper,arc}=shape(t,s,b);
          const d=(1.41+1.96*sin(i*35))*(.7+.6*arc);
          return anchored(x+side*(t*4.36*u+.91*v*(1-u)),upper+arc*(u*u*(d+7.43)+1.51),s,
            2.79+(1-b)*(3.11*arc+(18.72*u-7.4*u*u)*sqrt(arc)*(1.092))-2*b*u, .661,.683,.636);
        },0x61331d,6,.065,side>0,true);
      }
    }
    // The brow is a set of fine irregular tapered strokes instead of a solid
    // dark strip. At battle distance it collapses into a single soft arch.
    function brow(t,s){
      // Short hairs rise at the glabella and taper horizontally outside.
      const arch=sin(PI*t*.913);
      return 39.19+17.98*arch-18.24*t*t*t+1.44*gauss((t-.626)/.213,0)
        +1.13*(1-t)*(1-s)+1.38*t*s-.772*side+(2.61)*(t-.5)+(2.1);
    }
    if(!show)patch(16,3,(u,v,s)=>{
      const w=pow(sin(PI*u),.6);
      return anchored(side*(35+114*u),brow(u,s)+(v-.5)*w*(19-9*u),s,1.9);
    },0x8a5940,6,.09,side<0);
    else for(let j=0;j<246;j++){
      const swirl=sin(j*17.131+.08*side),scatter=sin(j*29.6321+.32*side);
      const gate=(j+1.)/247,top=j%3===1;
      const lo=.023+(.794+.049*scatter)*pow(gate,1.111)+.028*swirl;
      const hi=lo+.056+.122*lo+.016*cos(j*2.124)+.013*sin(j*5.126);
      const hue=[0x956b51,0x96664b,0x785039,0x62432e,0x976551,0x71412d][j%6];
      const density=(.641+.123*sin(j*18.34)+.166*cos(j*3.766));
      patch(5,1,(u,v,s)=>{
        const t=mix(lo,hi,u),under=1.-ease(.0,.46,t),fade=1.54*(1.-ease(.03,.28,t));
        const w=.742+.258*pow(Math.max(0,sin(PI*t)),.52);
        const individual=((10.04-3.47*t)*sin(j*2.399963+.197*side+.122*scatter)+1.82*scatter+2.76*swirl);
        const rake=(9.24*under-3.96*t+(top?-4.33:3.47))*(u-.5)*1.231;
        const turn=(3.13+1.33*cos(j*8.7))*sin(PI*u);
        const offset=w*(individual+rake+turn)*(1.-.38*t*t)-1.34;
        const span=Math.max(0,sin(PI*u))**.578*density*(1.-.93*ease(.51,.973,t));
        const x=side*(26.23+137.31*t+(v-.5)*(.292+0.817*.949*under)*span);
        const softened=1.-.609*ease(.817,1.,t);
        const crest=1.67*ease(.42,.72,t)-.66*ease(.72,.99,t);
        const y=brow(t,s)+offset+crest+(v-.5)*span*(1.031-.663*under)*softened;
        const tip=1.-ease(.68,.99,t)*.339;
        const value=(1.02)*(1.0+.307*ease(.54,.98,t)+.157*fade);
        return anchored(x,y,s,(.911+.27*cos(j)+.52*sin(PI*u))*tip,value,value,value);
      },hue,6,.09,side>0);
    }
  }

  function smile(){
    // Incisors, brackets and wire are seated in the upper jaw. Opening
    // the lips exposes the same arch instead of stretching each tooth.
    function bite(t,v,s,h){
      const {x,upper,lower,arch}=mouth(t,1);
      const top=upper-8.088*arch+1.493*gauss(t/.17,0);
      const base=lower+(upper-lower)*(.196+.191*t*t)+(1.49)*(3.07+1.49*t*t)-(0.844)*3.64*ease(.47,.86,abs(t));
      const bevel=.48*h;
      const tuck=6.92*ease(.55,.785,abs(t))+2.26*ease(.322,.774,abs(t))*(0.91);
      const seat=.81*(8.79-4.23*ease(.094,.571,abs(t))-3.38*ease(.63,.827,abs(t)));
      return anchored(x,mix(base,top,v)+(2.41)*arch,1,.23-9.7*arch+bevel-tuck+seat-(1.01)*1.43*arch);
    }
    if(!show){
      patch(18,3,(u,v,s)=>bite((u*2-1)*.82,v,s,4.9),0xeeb891,6,.12);
      return;
    }
    // The front teeth follow an arch. Rounded corners retain dark occlusion
    // between them and a band of shadow below. Keep the bite open on a grin.
    const edges=[-.824,-.703,-.501,-.273,.009,.28,.498,.702,.824];
    for(let k=0;k<8;k++){
      const a=edges[k],b=edges[k+1],middle=(a+b)/2;
      const height=[.104,.058,.021,.034,.024,.027,.042,.042][k];
      const skew=[.093,.045,.03,-.017,.025,-.021,-.057,-.073][k];
      const enamel=[.744,.826,.949,1.,.964,.932,.887,.763][k];
      patch(23,20,(u,v,s)=>{
        const edgeU=Math.min(u,1-u),edgeV=Math.min(v,1-v);
        const polish=gauss((u-.27)/.22,(v-.24)/.42);
        const cap=sin(u*PI),edge=1-cap;
        const t=mix(a+.0018,b-.0018,u),w=.047+.134*edge**1.41*(1-v)**3;
        const lustre=gauss((u-.316)/.116,(v-.273)/.147);
        const shade=(.388+.249*cap+.085*(1-v)-.118*v*v-.178*t*t+.061*lustre)*.631*enamel;
        const gum=ease(.64+.14*cap,.971,v);
        return [...bite(t,w+v*(1-w)-.042*edge*v**3+height+skew*(u-.5),s,3.52+1.29*cap+.61*sin(PI*v)-1.19*ease(.173,0.,edgeU)-.91*ease(.166,0.,edgeV)),
          mix(shade,.301,gum)+.039*polish,mix(.946*shade,.092,gum)+.036*polish,mix(.954*shade,.068,gum)+.034*polish];
      },0xffe2c5,6,.142);
      // A tiny bevel catches the light along the silver brackets. The
      // shadow under a bracket is warm, not a line across the gums.
      patch(8,7,(u,v,s)=>{
        const edge=(1-sin(v*PI))**3;
        const t=middle+(u-.5)*.088*(1-.475*edge);
        const light=gauss((u-.24)/.173,(v-.748)/.194);
        const edgeLight=gauss((u-.774)/.159,(v-.253)/.123);
        const gleam=.237+.204*sin(u*PI)+.854*sin(v*PI)+.136*v+.153*cos(k)+(1.22)*((1.38)*6.86*light+1.91*edgeLight);
        return [...bite(t,.349-.142*(0.731)+v*.284*(0.731)+.016*sin(k)-.049*(-0.96),s,8.09+2.87*sin(PI*u)),gleam,gleam,gleam];
      },0xc3cdd1,4,.327);
      patch(6,4,(u,v,s)=>{
        const t=middle+(u-.5)*.027;
        const shade=.183+.294*sin(u*PI)+.591*v;
        return [...bite(t,.303+v*.103-.049*(-0.96),s,10.72+.42*sin(PI*u)),shade,shade,shade];
      },0x6e827b,4,.285);
    }
    patch(84,5,(u,v,s)=>{
      const tint=.476+.75*sin(PI*v)+.171*sin(PI*17.*u);
      return [...bite((u*2-1)*.807,.3218+.0614*v-.049*(-0.96),s,11.26+.647*sin(PI*v)),tint,tint,tint];
    },0xcfc2b4,4,.365);
  }
  function crop(){
    // Short taper. Root curves follow the skull. The hairline recedes from
    // the forehead towards the ears and turns in below the occipital bone.
    let state=7637;
    const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
    // Elevation of the haircut as a function of longitude on the head.
    // One meridian equals 1/376 turn. Use the same skin as the face,
    // including the rounded mastoid and the spline around the nape.
    const cut=[
      [0,221.3],[11,219.3],[23,215.2],[35,207.6],[47,199.3],[60,192.9],
      [72,181.1],[81,166.2],[89,155.8],[96,144.9],[101,131.4],
      [105,118.2],[109,97.4],[111,76.2],[112.7,23.9],[113.8,-12.3],
      [115.8,-59.2],[116.4,-87.7],[118.8,-58.3],[121,-44.7],[125,-37.4],
      [129,-31.6],[133,-37.1],[136,-55.3],[138.7,-79.3],
      [140.6,-103.1],[143.1,-128.1],[145.3,-147.4],[146.5,-158.1],
      [149.5,-182.6],[153.8,-209.8],[157.2,-228.7],[161.4,-244.9],
      [165.7,-255.5],[169.9,-261.7],[174,-263.2],[181,-264.2],[188,-269.8]
    ];
    const cols=show?214:56,bands=show?46:17;
    // A barber's guide around the profile. Only the elevated part
    // of the lock approaches the guide; the roots stay on the scalp.
    const arc=[[-99,181],[157,179],[183,181],[210,177],[231,173],
      [250,168],[268,159],[291,144],[309,129],[328,110],[345,83],[359,39],[386,-5]];
    function shape(x,y,z){
      const cover=ease(69,179,y),clip=ease(86,213,abs(x)),tip=ease(221,357,y);
      const back=ease(-121,-254,z);
      const push=back*(12.83*gauss(0,(y-165.)/82.)
        -12.6*gauss(0,(y+141.)/72.)+18.44*gauss(0,(y+219.)/34.)
        -3.74*gauss(0,(y-15.)/86.)+(0.74)*18.71*gauss(0,(y+218.)/42.)+3.73*gauss(0,(y-58)/96.));
      const high=ease(145.,303.,y),left=ease(14.,-162.,x);
      const right=gauss((x-128)/92,(y-291)/81);
      const swirl=gauss((z+222)/90,(y-306)/71);
      const skew=-ease(33.,185.,y)*(9.4-3.31*tip-8.75*left*high);
      const clipTop=gauss(0,(y-329)/78)*gauss(0,(x-86)/116);
      const next=gauss(0,(x+97)/103)*gauss(0,(y-278)/111);
      const taperY=y+(1.09)*high*(3.91*next-8.8*clipTop-8.11*back-6.73*left+2.91)+(0.835)*21.4*right+(0.963)*14.4*swirl+5.66*gauss((x+104)/91,(y-328)/58)
        -(1.02)*5.61*gauss((x-154)/82,(y-273)/103);
      const sweep=gauss((z+104)/183,(y-321)/72);
      const full=gauss((x+1.)/179,(y-268.)/81.);
      const roll=ease(-121.,-242.,z);
      const collar=ease(-251.,-204.,y)*ease(-31.,-99.,z);
      const nape=(9.*gauss(0,(y+192.)/32.)-14.*gauss(0,(y+224.)/24.))*collar;
      const templeBlend=ease(113.,216.,abs(x));
      const lift=gauss((z+102)/141,(y-318)/51)*7.71;
      const crownBack=gauss((z+257)/94,(y-271)/61)*13.71;
      const rise=taperY+lift-crownBack+(0.821)*(3.41*sweep-9.1*gauss((z+159)/113,(y-337)/41)+6.81*gauss((z+40)/71,(y-316)/47))
        +(6.91*gauss((z-88)/51,(y-318)/29)-4.73*gauss((x+67)/122,(y-293)/73));
      const length=meridian(arc,rise);
      const sep=z-length;
      const carve=(sep+sqrt(sep*sep+31.))*(0.893)*.395;
      const loft=38.67*full+9.11*gauss((x+9)/177,(y-212.)/73.);
      const crown=(8.51*gauss((x-42)/103,(y-299.)/76.)+4.46*gauss((x+109)/69,(y-285)/79))*ease(25,162,abs(x));
      const taper=ease(-81.,-227.,z)*ease(-174.,-43.,y)*ease(245.,119.,y);
      const out=x+skew+Math.sign(x)*(crown-8.07*clip*gauss(0,(y-174)/108));
      const frontTuck=ease(23.,111.,z)*ease(174.,239.,y)*ease(359.,302.,y);
      const lowCut=ease(-59.,-127.,z)*gauss((abs(x)-154)/57,(y+187.)/36.);
      const finish=z-push-13.17*lowCut-8.73*frontTuck+(6.57*back*gauss(0,(y-72.)/147.))-carve*cover*ease(49,159,z)-(0.38)*loft*roll
        +(nape+3.27*taper)-(1.41)*gauss((z-87.)/127,(y-227)/68.)*11.9;
      return [out*faceUnit,.143+rise*faceUnit,finish*faceUnit];
    }
    const surface=face.geometry.attributes.position.array;
    const skullNormal=face.geometry.attributes.normal.array;
    const last=rows[10];
    function onSkin(u,level,v=0){
      u-=Math.floor(u);
      const at=u*segments,idx=Math.floor(at),off=idx*3;
      const lo=3*segments,step=idx===segments-1?3-lo:3,f=at-idx;
      const coord=(j,d)=>mix(surface[lo*j+off+d],surface[lo*j+off+d+step],f);
      let i=0,j=last;
      const h=.143+level*faceUnit;
      while(j>i+1){
        const mid=(i+j)>>1;
        if(coord(mid,1)<h)i=mid;else j=mid;
      }
      const y0=coord(i,1),t=v===1?1:sat((h-y0)/Math.max(1e-7,coord(j,1)-y0));
      const X=mix(coord(i,0),coord(j,0),t)/faceUnit;
      const Z=mix(coord(i,2),coord(j,2),t)/faceUnit;
      // Interpolate the underlying skin normal at the root as well as
      // the position, especially where the temple turns into the ear.
      const axis=d=>{
        const p=lo*i+off+d,q=lo*j+off+d;
        return mix(mix(skullNormal[p],skullNormal[p+step],f),mix(skullNormal[q],skullNormal[q+step],f),t);
      };
      return [X,Z,axis(0),axis(1),axis(2)];
    }

    const scalp=grid(head,cols,bands,(u,v)=>{
      const a=TAU*u,s=(u>.5?1-u:u)*376;
      const ear=ease(102,126,s)*ease(153,144,s);
      const neck=ease(143,152,s);
      const arch=meridian(cut,s)+1.94*sin(a*6.)*ease(109,28,s)
        +.72*sin(a*11)+1.25*cos(15*a)+.8*cos(39*a);
      const h0=arch-((0.72)*5.74+(0.94)*20.5*gauss((s-82.)/22.,0))*ease(114,98,s)+(0.473)*(8.8*gauss((s-77.)/29,0)-8.2*ease(51,8,s)+3.54*sin(a*4.2))+(1.09)*(12.48*gauss((s-81)/21,0)+8.96*gauss((s-38.)/21,0))+2.1*sin(a*4.3)-(0.94)*8.82*ease(10,67,s)*ease(104,82,s)*(.54+.47*sin(a))+(2.5)*gauss((s-87)/32,0);
      const lat=Math.asin(Math.min(.99,h0/293));
      const angle=lat+(PI*.5-lat)*v;
      const level=Math.min(292.,293*sin(angle));
      const [X,Z,nx,ny,nz]=onSkin(u,level,v);
      const rise=(angle-lat)*284;
      const crest=ease(99,273,level);
      const short=ease(-175,68,level);
      const fore=ease(-2,161,Z);
      const back=ease(-73,-241,Z);
      const side=ease(82,216,abs(X));
      const blend=ease(-.5,67-32*fore,rise);
      const plume=(1.61*sin(a*17-7*v)+2.31*sin(a*8+7*v)+.77*cos(a*28))*sin(v*PI);
      const depth=(2.41+short*(13.12+14.81*side)+crest*(14.56-4.9*side)+plume);
      const ht=blend*(.58+.42*crest);
      const rear=gauss((Z+193)/129,(level-258)/78);
      const X1=X+(3.24+2.49*ear+blend*((1.04)*depth-8.1*ear*(1-short)))*X/209;
      const Y1=level+ht*((27.3+plume)*crest+15.7*rear
        +3.55*gauss((X-41)/93,(level-251)/59)+5.43*fore);
      const Z1=Z+.011*(Z+29)
        +blend*((0.51)*fore*(12.1+13.72*crest)+(Z+29)*.061*crest
          -(1.265)*(10.26*short*back+8.13*rear)+.44*plume);
      const occ=ease(-101,-262,Z)*ease(-278,-198,level);
      const hill=gauss(0,(level-215.)/71.);
      const tuft=gauss(0,(level-283.)/33.);
      const backPush=24.1*gauss(0,(level+72.)/212.)+16.4*gauss(0,(level+174.)/108.)
        +9.11*gauss(0,(level-92.)/52.)-23.2*hill-8.6*gauss(0,(level-217.)/34.);
      const corner=gauss(0,(level-241.)/29.);
      const capHeight=gauss((X-8)/126,(Z+109)/151)*ease(198,285,level)*(0.961);
      const deep=ease(-2,89,rise);
      const border=(1-ease(0,17,rise));
      const volume=1.-.015*side*deep-.0078*border;
      const out=X1*volume-5.72*capHeight;
      const up=Y1+deep*(10.14*capHeight+1.87*tuft-3.72*hill*back);
      const behind=occ*backPush+(0.86)*ease(39,142,Z)*(13+12*corner+7.12*tuft);
      const end=Z1-behind*deep-(Z+24)*.024*border+3.79*fore*crest*blend;
      const velvet=(1-ease(-1.,28+29*ear+18*neck,rise))*(.49+.51*(1-ease(-7,193,level)));
      const spot=.91+.11*cos(23*a+v*7)+.127*sin(a*31+3.1*v);
      const shell=shape(out,up,end);
      const rim=1.-ease(0.,58.,rise);
      const topEdge=ease(-11.,98.,Z)*ease(69.,158.,level);
      const aboveEar=ease(46.,101.,s)*ease(124.,109.,s);
      const behindEar=ease(-30.,-104.,Z)*ease(-18.,-97.,level)*ease(-244.,-208.,level);
      const trim=ease(35.,6.,rise)*behindEar;
      const turn=ease(-94.,12.,Z)*ease(82.,161.,level);
      const round=ease(-71.,168.,level)*ease(112.,182.,X);
      const point=ease(121.,169.,level)*ease(293.,184.,level);
      const crown=gauss((level-264.)/49.,(Z-86.)/94.);
      shell[0]+=faceUnit*(-(1.23)*round*8.41*gauss(0,(level-144.)/71.)*ease(4.,102.,rise)
         +6.12*ease(-64.,-136.,X)*gauss(0,(level-84.)/81.)
         -4.93*gauss((X-159.)/62.,(level-268.)/53.));
      shell[1]+=faceUnit*(topEdge*rim*(level-(shell[1]-.143)/faceUnit)
         -(1.2)*9.18*gauss((X+89.)/128.,(level-273.)/69.)
         -(1.2)*6.17*ease(-184.,-276.,Z)*gauss(0,(level-283.)/34.)
         -(1.2)*4.11*gauss((X-125.)/77.,(level-241.)/81.));
      shell[2]+=faceUnit*(-(0.729)*3.56*behindEar+6.3*ease(-99.,-253.,Z)*gauss(0,(level+107.)/89.)
         -(1.27)*6.3*crown*deep+(1.27)*5.49*gauss((level-248.)/34.,(Z-112.)/63.)*deep
         -.573*turn*point*deep);
      const contact=(shell[0]/faceUnit-X)*nx+((shell[1]-.143)/faceUnit-level)*ny+(shell[2]/faceUnit-Z)*nz;
      const reach=1.-ease(52.,113.,rise);
      const target=(0.89)*(.93+1.31*topEdge+.141*rise)*reach;
      const delta=target-contact;
      const correcting=(.5*delta+.5*sqrt(delta*delta+.029))*reach;
      const tuck=trim*.88*Math.max(0,contact-1.3-.142*rise);
      const follow=faceUnit*(correcting-tuck);
      shell[0]+=nx*follow;shell[1]+=ny*follow;shell[2]+=nz*follow;
      const taper=velvet*(1.-.637*topEdge)+.062*rim;
      return [...shell,spot,taper,.22,sin(a),-v-1];
    },0x12141b,9,.072,false,true);
    const anchors=scalp.geometry.attributes.position.array;
    const strands=grid(head,3,1,()=>[0,0,0],0x12141b,9,.12);
    const count=show?10500:270,levels=show?4:2;
    const temples=show?4700:0,wisps=show?3004:0;
    const sections=count*levels+temples*2+wisps*4;
    const vertices=2*(sections+count+temples+wisps);

    function stream(size,Type=Float32Array){
      const array=new Type(size);
      return {array,length:0,push(a,b,c){
        array[this.length++]=a;array[this.length++]=b;
        if(c!==undefined)array[this.length++]=c;
      }};
    }
    const pos=stream(vertices*3),uv=stream(vertices*2),col=stream(vertices*3),norm=stream(vertices*3);
    const index=vertices>=65536?new Uint32Array(6*sections):new Uint16Array(6*sections);
    let ix=0;
    function quad(a,b,c,d,e,f){
      index[ix++]=a;index[ix++]=b;index[ix++]=c;index[ix++]=d;index[ix++]=e;index[ix++]=f;
    }
    // Distribute locks by area, not angular spacing. Upper temporal
    // planes are fuller. The low fade gets its own short fibres below.
    const areas=new Float32Array(cols*bands),sqr=x=>x*x;
    let sum=0;
    for(let r=0,k=0;r<bands;r++)for(let j=0;j<cols;j++,k++){
      const l=3*k,m=j===cols-1?l-3*j:l+3,n=l+3*cols;
      const ax=anchors[m]-anchors[l],ay=anchors[m+1]-anchors[l+1],az=anchors[m+2]-anchors[l+2];
      const bx=anchors[n]-anchors[l],by=anchors[n+1]-anchors[l+1],bz=anchors[n+2]-anchors[l+2];
      const area=sqrt(sqr(ay*bz-az*by)+sqr(az*bx-ax*bz)+sqr(ax*by-ay*bx));
      const y=(anchors[l+1]-.143)/faceUnit,z=anchors[l+2]/faceUnit;
      areas[k]=sum+=area*(.53+.45*ease(-45,167,y)+.41*ease(42,151,z));
    }
    function between(l,m,i,j,f,g,axis){
      return mix(mix(anchors[l+axis],anchors[m+axis],f),mix(anchors[i+axis],anchors[j+axis],f),g);
    }
    function lock(u,v,group,steps,down,fly){
      const row=sat(v)*(bands-.001),r=row|0;
      const cl=(u-Math.floor(u))*cols,c=cl|0;
      const l=3*(r*cols+c),m=c===cols-1?l-3*c:l+3,i=l+3*cols,j=m+3*cols;
      const dx=cl-c,dy=row-r;
      const x=between(l,m,i,j,dx,dy,0)/faceUnit;
      const y=(between(l,m,i,j,dx,dy,1)-.143)/faceUnit;
      const z=between(l,m,i,j,dx,dy,2)/faceUnit;
      // A smooth ellipsoidal guide suppresses the scalp's small ripples.
      // At the nape it turns under and into the neck.
      let nx=x/235,ny=(y-19)/316,nz=(z+72)/257;
      const q=1/sqrt(nx*nx+ny*ny+nz*nz);nx*=q;ny*=q;nz*=q;
      const upper=ease(78,238,y),cape=ease(-151,-235,y);
      const ear=ease(136,212,abs(x))*(1-ease(-9,161,y))*ease(-184,-76,z);
      const fadeBack=ease(-131,-219,y)*ease(-70,-182,z);
      const ridge=ease(151,261,y),fore=ease(60,135,z);
      const sides=ease(106,179,abs(x)),occ=ease(-110,-234,z);
      const base=v*(270+403*(1-fore)+112*occ);
      const softEdge=ease(134.,167.,abs(x))*ease(-129.,-181.,y)*ease(-222.,-201.,z)*ease(.081,.0,v);
      const root=(1-ease(.0,78.,base))*(1-.613*upper);
      const margin=fore*ease(139,212,y)*(1.-ease(41,114,base));
      const eave=(.59+.41*sin(x*.121+z*.038))*(.83+.18*cos(x*.053+y*.039));
      const shade=(1-ease(.0,79.,base))*(.29+.71*(1-ease(-8,193,y)));
      // The part swirls off-centre in the back third of the crown.
      const whirl=ease(64,249,y)*(1-ease(73,157,z));
      const sx=x+33,sz=z+189,mag=1/sqrt(sx*sx+sz*sz+4100);
      const spin=.672*whirl+.114*fore;
      const pushing=sin(x*.026+y*.021+z*.006)+.64*sin(x*.065-y*.043+z*.048);
      let tx=1.26*(sx+sz*spin)*mag*whirl
        +(1-whirl)*(.58*x/237+.29*fore-.19*occ)+.23*pushing;
      let ty=-1.1+.646*ridge+.13*cos(x*.081+z*.056);
      let tz=1.36*(sz-sx*spin)*mag*whirl
        +(1-whirl)*(.11+.279*sides-.45*occ-.34*cape)+.2*cos(y*.035-.043*z);
      // New short growth travels from the crown towards the temple,
      // then follows the curve behind the ear as it turns into the nape.
      tz+=(0.93)*(ear*(.17+.31*ease(-94.,21.,z)+.219*sin(z*.043))+.24*sides*ease(76.,208.,y)-.31*occ);
      const dot=nx*tx+ny*ty+nz*tz;
      tx-=dot*nx;ty-=dot*ny;tz-=dot*nz;
      const len=1/Math.max(.001,sqrt(tx*tx+ty*ty+tz*tz));tx*=len;ty*=len;tz*=len;
      const wx=ty*nz-tz*ny,wy=tz*nx-tx*nz,wz=tx*ny-ty*nx;
      const bend=(rnd()-.5)*.391+.187*sin(.053*x+.042*y+.019*z)+.16*margin*sin(x*.057);
      const width0=(down?1.03:fly?.891:3.5+.94*rnd())*(.78+.22*upper)*(1.153);
      const size=(.891+.29*rnd())*(1+.071*pushing);
      const tape=sides*(1-ease(-23,132,y))*(1-ease(.066,.247,v));
      const low=Math.max(.14,1.-.35*root-.54*cape-.233*tape);
      const over=ease(126,278,y);
      const loose=(fly?1:.129)*over;
      const comb=ease(.01,.133,v)*(1-.73*upper);
      const length0=margin*(0.71)*(7.9+12.4*eave)+Math.min(8.+upper*6.+base*.863,(down?17.9+10.4*rnd():39.7+26.8*upper)*size*low)*(1.-.283*fadeBack);
      const lift=(down?2.6:6.11+(0.813)*12.97*upper+3.67*occ+(0.993)*3.41*ear)*low*size;
      const rise=margin*(0.63)*(0.86)*(6.+4.12*eave)+Math.min(base*.372+2.37,lift)*(.799+.414*rnd())*(.859)+ear*(down?2.73:1.2);
      const droop=.41+.59*rnd()-.44*fly;
      const turn=(.18*sin(.057*x-.036*z-.049*y)+.147*(rnd()-.5))*length0;
      const lamp=.176*(rnd()-.5);
      const key=.67+.64*rnd();
      // A dark, broader guide and light, curling filaments diverge towards
      // each tip. Each ribbon is tapered and has its own cylindrical highlight.
      for(let member=0;member<group;member++){
        const guide=member===0&&!down&&!fly,base=pos.length/3;
        const jitter=guide?0:rnd()-.5;
        const off=width0*(guide?0:(rnd()-.5)*2.62);
        const stagger=(guide?0:rnd()-.5)*length0*.226;
        const length=length0*(guide?1:.891+.317*rnd())*(1.-(1.27)*.76*softEdge);
        const high=rise*(1.-.39*fadeBack)*(guide?.971:.83+.272*rnd())+(fly?1.45+(0.91)*3.24*rnd():0);
        const width=width0*(1.-(1.08)*.273*margin)*(guide?1.127:down||fly?.72+.84*rnd():.177+.329*rnd())*(1.13)*(1.-.55*margin-.28*tape);
        const hue=key*(guide?.543:down?.814:fly?.937:1.129)*(.534+.87*rnd());
        const level=turn+width0*.871*jitter;
        const drift=(jitter*.112+bend+margin*(.46*sin(x*.079)+.15))*length*1.0;
        const frizz=width0*(guide?.08:.374)*(.19+.71*rnd());
        const phase=rnd()*TAU;
        const spring=lamp+.095*jitter;
        const tilt=droop+(rnd()-.5)*.391;
        const lean=.077+.091*rnd();
        for(let k=0;k<=steps;k++){
          const t=k/steps,arch=4*t*(1-t),w0=sin(phase+t*8.4);
          const travel=stagger+t*length;
          const cross=off+level*t*(1.34-t)+drift*t*t+frizz*w0;
          const height=high*(t*(1.26-tilt*.34)+arch*.423-.412*margin*t*t)
            -.00126*travel*travel-(guide?.67:.86)+loose*t*t*9.12*(1.32)
            +.89*ear*arch-.91*fadeBack*t;
          const fall=fore*upper*high*.14*t*t;
          const cx=x+nx*height+wx*cross+tx*travel+arch*t*2.6*upper;
          const under=ease(-141.,-185.,y)*ease(-222.,-204.,z)*ease(-218.,-195.,y)*ease(-77.,-115.,z);
          const cy=y+ny*height+wy*cross+ty*travel-fall;
          const cz=z+nz*height+wz*cross+tz*travel-(0.729)*7.4*t*under;
          const span=width*(.012+.988*(1.-t**1.76))*(.82+.17*arch);
          const flex=spring+.145*w0+.26*(t-.47);
          const rake=.33*t-.131+.17*cos(phase+3.76*t);
          const tint=hue*(.47+.82*t+.32*arch);
          const velvet=(shade*(.431+.272*t+.172*rnd())+.091*tape*t+.099*ear*t)*(0.91)*.771;
          for(let edge=-1;edge<=1;edge+=2){
            const a=edge*span,f=flex+edge*lean;
            pos.push(faceUnit*(cx+a*wx),.143+faceUnit*(cy+a*wy),faceUnit*(cz+a*wz));
            norm.push(nx+wx*f+tx*rake,ny+wy*f+ty*rake,nz+wz*f+tz*rake);
            uv.push(edge,t);
            col.push(tint,velvet,guide?.19:fly?1.42:1.);
          }
          if(k){const b=base+k*2;quad(b-2,b-1,b,b,b-1,b+1);}
        }
      }
    }
    function comb(n,tuft,steps,fly){
      const end=n/tuft;
      let cell=0;
      for(let g=0;g<end;g++){
        const a=(g+rnd())*sum/end;
        while(cell<areas.length-1&&areas[cell]<a)cell++;
        lock((cell%cols+rnd())/cols,((cell/cols|0)+rnd())/bands,tuft,steps,false,fly);
      }
    }
    comb(count,show?7:3,levels,false);
    for(let i=0;i<temples;i++){
      const a=rnd(),angle=a*TAU;
      const depth=.316-.239*ease(.26,.87,cos(angle));
      const growth=(i%3===0?a:(i%2?.28+a*.11:.61+a*.11));
      lock(growth,rnd()**1.327*depth,1,2,true,false);
    }
    comb(wisps-(show?832:0),1,4,true);
    // Groups of fine, combed-down tips follow the forehead curvature.
    // Let a narrow highlight travel down the outside of the turn.
    if(show)for(let i=0;i<208;i++){
      const n=(i+.5)/160;
      // Place the finishing hairs on the actual edge. Near the ear the
      // skin turns in rapidly; brushing on the scalp chart prevents flyaways.
      if(i>=160){
        const x0=(i%2?-1:1)*(115.7+Math.floor((i-160)*.5)*2.95);
        for(let h=0;h<4;h++)lock((x0+1.94*(rnd()-.5))/376,.011+.028*rnd(),1,4,true,false);
        continue;
      }
      const s0=(n-.5)*228.8;
      const s=abs(s0),u=s0/376,side=Math.sign(s0);
      const angle=TAU*u,temple=ease(93.,115.,s);
      const base=meridian(cut,s)-(0.72)*3.61-(0.94)*7.83*gauss((s-78.)/23.,0);

      const swoop=sin(.221*s0+.73*cos(.12*s0));
      const top=16.+11.*rnd();
      const sweep=(1.27)*(3.3+5.86*swoop+side*.079*s)*1.79;
      const fall=(5.82+(11.13+5.92*swoop)*rnd())*(1.23);
      const roll=2.92+5.23*rnd();
      const twist=(rnd()-.5)*.72;
      const limit=1.-.56*temple;
      for(let k=0;k<4;k++){
        const root=pos.length/3;
        const offset=2.26*(rnd()-.5),speed=.91+.39*rnd(),shift=3.17*(rnd()-.5);
        const width=limit*(k===0?1.71:.401+.527*rnd())*.718;
        const tint=.52+.91*rnd();
        for(let j=0;j<=4;j++){
          const t=j*.25,arch=4*t*(1.-t),f=t*t*(1.82-.82*t);
          const slide=(sweep*f+(shift-1.6*side-3.1*swoop+2.0)*arch)*limit;
          const a=(s0+offset+slide+1.05*arch*swoop)*TAU/376;
          const y=base+top*(1.-t)-fall*speed*t;
          const [X,Z,hx,hy,hz]=onSkin(a/TAU,y);
          const offsetN=1.29+roll*arch*(1.02+.41*speed)+2.63*t;
          const dia=width*(1.-.97*t**1.173);
          const inv=1/sqrt(hx*hx+hz*hz+.0001),nx=hx*inv,nz=hz*inv;
          const grey=(.291+.487*t+.149*arch)*tint;
          const hue=(.041+.094*k)*(.59+.54*t)+.099*temple*t+.117*t*t;
          for(let m=-1;m<=1;m+=2){
            const x=X+nx*offsetN+nz*dia*m;
            const z=Z+nz*offsetN-nx*dia*m;
            pos.push(faceUnit*x,.143+faceUnit*y,faceUnit*z);
            const g=m*.183+twist+.29*sin(4.8*t+angle);
            norm.push(nx+g*nz,.157+.39*t,nz-g*nx);
            uv.push(m,t);
            col.push(grey,hue,.79);
          }
          if(j){const b=root+j*2;quad(b-2,b,b-1,b-1,b,b+1);}
        }
      }
    }

    const g=strands.geometry;
    for(const [name,data,d] of [["position",pos,3],["color",col,3],["normal",norm,3],["uv",uv,2]])g.setAttribute(name,new T.BufferAttribute(data.array,d));
    if(ix!==index.length||pos.length!==pos.array.length)throw Error('短发网格数量异常');
    g.setIndex(new T.BufferAttribute(index,1));
  }
}
