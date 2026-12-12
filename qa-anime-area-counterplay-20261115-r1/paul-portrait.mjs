// Portrait sculpt. Units here are local to the head, with y=0 on the eye line.
// A loft around the cranium, facial relief and continuous smile and lid shapes
// share the same section function, including the nose in a full profile view.
const {sin,cos,sqrt,abs,exp,pow,PI}=Math, TAU=2*PI;
const sat=t=>Math.max(0,Math.min(1,t)), mix=(a,b,t)=>a+(b-a)*t;
const ease=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t);};
const gauss=(x,y)=>{const d=x*x+y*y;return d>42?0:exp(-d);};
export const faceUnit=.000867, irisRadius=23.43;
// A little animation-style compression below the eye line. Apply the
// same deformation to anchored detail and the skin to keep every profile.
const point=(x,y,z)=>{
  // Keep the eye line fixed. Turn into the cheek more gradually, with the
  // widest part of the jaw lower, and leave room below the curved smile.
  const chin=ease(0,-283,y),jaw=gauss(0,(y+225)/62);
  const span=1+(.0107*gauss(0,(y-35)/129)+.0393*gauss(0,(y+86)/73))*ease(89,185,abs(x))
    -.0171*gauss(0,(y+139)/65)*ease(77,164,abs(x))
    -jaw*(.013+.003*ease(72,154,abs(x)))
    +.057*gauss(0,(y+210)/78)*ease(65,147,abs(x))
    +.012*gauss(0,(y+245)/55)*ease(64,137,abs(x))
    -.092*gauss(0,(y+294)/24)*ease(7,59,abs(x));
  // All lip rows must see the same vertical map, including the return
  // inside the mouth. Finish the blend well behind the innermost row.
  const front=ease(56,144,z);
  const below=3.09*ease(0,-112,y)+7.73*ease(-117,-243,y)+6.02*ease(-200,-304,y)
    +front*(6.6*gauss(0,(y+177)/45)*(1-ease(52,139,abs(x)))-2.69*gauss(x/65,(y+122)/27));
  const above=5.28*ease(35,165,y)-9.31*ease(195,338,y);
  // The same sagittal correction acts on both sides of the lip seal,
  // brackets and teeth. It also rounds the profile of the nose without
  // moving the eye corners or pushing two isolated nostrils out in front.
  let depth=z+9.36*chin;
  if(z>140&&y>-274&&y<195){
    const u=ease(140,203,z),a=abs(x);
    let curve=0;
    if(y>5)curve+=4.37*gauss((a-64)/73,(y-68)/44);
    if(y<28&&y>-166){
      curve+=2.19*gauss(x/32,(y+65)/21)-2.47*gauss(x/29,(y+21)/12);
      curve-=3.45*gauss(x/51,(y+97.4)/13.62)+2.56*gauss((a-42)/19,(y+101)/14);
      curve-=4.01*gauss(x/28,(y+132.55)/12.7);
    }
    if(y<-94){
      curve-=4.43*gauss(x/52,(y+149.12)/12.83);
      curve+=2.83*gauss(x/52,(y+212.61)/19.94)+2.24*gauss(x/39,(y+225.22)/24);
    }
    depth+=curve*u;
  }
  return [span*x*faceUnit,.143+(y+above-below)*faceUnit,depth*faceUnit];
};
// Height, half-width, forehead and occipital depths. The back turns
// in above the jaw, leaving room for the neck to turn underneath.
const contour=[
 [-309,.02,121,120.9],[-306,25.1,141,93],[-299,52.8,158,59],
 [-285,81.93,181,25],[-260,115.4,195,-22],[-231,143.4,202,-79],
 [-202,161.4,205,-135],[-167,176.3,207,-181],[-117,191.4,211,-222],
 [-80,198,210,-242],[-46,198,209,-267],[0,199,208,-286],
 [45,204,212,-287],[88,205,210,-290],[130,203,211,-280],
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
  return mix(f[2],f[1],.5+.5*curve);
}
// The nostril is a hollow in the alar base, continuous with the nose.
function nares(x,y) {
  const u=(Math.abs(x)-41.44)/17.65;
  const v=(y+113.22-1.71*u+5.37*u*u+1.34*u*u*u)/(4.11-.39*Math.max(-1,Math.min(1,u)));
  return u*u+v*v;
}
function relief(x,y,s) {
  const a=abs(x);
  const d=a-88,dy=y-.068*d;
  const orbital=-8.53*gauss(d/64,(dy+1)/40)+4.36*gauss(d/67,(y-54)/31)
    +4.4*gauss(d/39,(dy+1.3)/21)-1.02*gauss(d/45,(dy-20)/9)+1.29*gauss(d/43,(dy-28)/13);
  const lid=(4.12+7.04*s)*gauss((a-92)/47,(dy+26.4-5*s)/16.9)-1.08*gauss(d/47,(dy+40-5*s)/14.7);
  const cheek=(20.08+12.69*s)*gauss((a-125)/73,(y+94-17.6*s)/68.8)+(3.79+8.61*s)*gauss((a-146)/57,(y+119)/73);
  // The wing rolls under and turns away from the cheek before it
  // joins the septum. Give the soft tip its own lower centre in profile.
  const root=14.71*gauss(x/47.88,(y+44)/81.7)+11.9*gauss(x/32,(y+78)/50);
  const apex=24.59*gauss(x/47.66,(y+104.14)/34.1)+13.02*gauss(x/29.9,(y+118.9)/19.83);
  const wing=28.96*gauss((a-46.85)/26.98,(y+98.37)/22.46)
    -3.79*gauss((a-41.83)/19.86,(y+113.3)/8.92)-2.56*exp(-nares(x,y));
  const plane=(a-66.96+.009*(y+98.)**2)/9.2;
  const turn=-4.89*gauss(plane,(y+97.03)/20.63)+2.34*gauss((a-52.36)/15.12,(y+114.62-.12*(a-54))/8.91);
  const nose=root+apex+wing+turn+1.29*gauss(x/23.61,(y+118.34)/15.77)
     -2.05*gauss(x/23.39,(y+129.6)/11.5)+.475*gauss(x/22.7,(y+104.39)/18.52);
  const muzzle=(18.98-3.61*s)*gauss(x/65,(y+174.7)/45.51)+4.32*(1-.6*s)*gauss(x/45,(y+200)/17)-5.47*gauss(x/42,(y+134.4)/11.93)-1.97*gauss(x/10.3,(y+135)/18)
    +9.02*gauss(x/64,(y+156.4)/18.7)+8.27*gauss(x/62,(y+208.66)/20.6)-3.36*gauss(x/52,(y+230)/15)
    +4.66*gauss(x/46,(y+151.2)/28.2)-1.37*gauss(x/53,(y+190)/31);
  const relaxed=(1-s)*(-2.27*gauss((a-85)/15,(y+162)/21)+3.16*gauss(x/47,(y+158.97)/13.33)+1.62*gauss(x/47,(y+203.6)/14.9)
     -3.46*gauss((a-36.)/25.8,(y+105.73)/25.41)+3.33*gauss((a-34.)/32.9,(y+138.)/24.61));
  const furrow=(a-104+(y+145)*.386+.00831*(y+145)**2);
  const dimple=-s*((x<0?6.58:5.59)*gauss((a-104.3)/11.95,(y+158)/22.34)+6.28*gauss(furrow/9.67,(y+136.7)/32.75));
  return orbital+cheek+lid+nose+muzzle+dimple+relaxed;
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
export function sculptPaul({T,head,show,grid,oval,pipe,skin,lit}){
  function patch(n,m,draw,ink,kind=2,gloss=.15,flip=false,blink=false,wrap=false){
    const total=(n+Number(!wrap))*(m+1);
    const poses=show?Array.from({length:blink?3:1},()=>new Float32Array(3*total)):null;
    let ptr=0;
    const shape=grid(head,n,m,(u,v)=>{
      if(!show)return draw(u,v,.67,0);
      const base=draw(u,v,0,0);
      if(kind===11&&(Math.abs(base[6])>938||base[7]>277)){ptr+=3;return base;}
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
    const mid=-188.65+8.49*s+q*q*(13.63+1.17*s)+(1-s)*7.21*ease(.64,1.09,q)-(1.64*s+1.14*(1-s))*t+.39*(1-s)*bow;
    const upper=mid+arch**.553*(.0076+22.2424*s+bow*s+.44*s*q);
    const lower=mid-arch**.513*(.0076+29.0024*s+.915*s*sin(t*PI)+1.27*s*q);
    return {x,upper,lower,q,arch};
  }
  // Reuse a loft section across a row and trigonometry across a column.
  // Only the cheek and smile loops change height with the expression.
  const meridians=Array.from({length:segments},(_,i)=>{
    const a=i/segments*TAU,theta=a-.58*sin(a);
    return [cos(theta),sin(theta)];
  });
  let lastV=-1,ref,ring;
  patch(segments,rows[10],(u,v,s)=>{
    if(v!==lastV){lastV=v;ref=latitude(v);ring=section(ref);}
    const d=ref+175,r=abs(d);
    const column=meridians[Math.round(u*segments)],ca=column[0],sa=column[1];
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
          y=mix(ref,mix(.5*(m.upper+m.lower),edge,mix(f,sin(.5*PI*f),s))+sign*.71*f*ease(.96,1.06,q),weight);
          ridge=(-(14.83+8.10*s)*m.arch*(1-f**3.98)+5.05*h*f**3.44)*seal;
          inside=(1-ease(.8,1,f))*seal;
          lip=seal;
        }else{
          y=mix(ref,edge+sign*(offset+.65*ease(.96,1.06,q)),weight*release);
          const roll=(upper?6.84:6.38)*gauss(0,(offset-(upper?7.33:9.18))/(upper?14.18:14.83));
          ridge=h*roll*seal*(1.-0.138*(1.-s));
          const distance=offset/(upper?19.84:26.72);
          lip=(1-ease(.451,1.243,distance))*(.357+.643*h)*seal;
        }
        f=section(y);
        const radius=f[0];
        // Interpolate widths at a fixed height on the *posed* cheek.
        // Fading x using the original row makes the last two lip columns
        // cross below a wide grin. The one-sided tangent at the corner
        // returns smoothly to the natural circumference on either side.
        const stretch=78.69+19.44*s;
        const back=weight*ease(83,35,abs(y+175));
        x=sa*radius+back*(Math.max(-1,Math.min(1,t))*(stretch-radius*span)+.85*s);
        x=Math.min(radius*.999,Math.max(-radius*.999,x));
        c=sqrt(Math.max(0,1-(x/radius)**2));
        crease=ease(.71,1.011,q)*ease(1.237,1.004,q)*gauss(0,r/19.88)*s;
      }
    }
    if(lip>0)lip*=1-(1-s)*.713*ease(.583,1.015,abs(sa/span))*(1-inside);
    const a=abs(x),front=ease(0,.60,c);
    const z=vault(y,f,c)+(front?front*relief(x,y,s):0)+ridge-1.62*crease;
    // A smiling sample supplies the displacement and the two paint
    // coordinates. Avoid evaluating the entire skin palette twice.
    const earBed=gauss((z+42.)/70.,(y+62.)/73.)*ease(145,182,a);
    const anchor=x-Math.sign(x)*22.7*earBed;
    // Keep the rear sentinel on its own side of the skull. Crossing
    // zero would project the centre of the mouth along the ear in profile.
    const paintX=c<-.29?(x<0?-1000:1000):x+Math.sign(x)*149*ease(.49,-.26,c);
    if(s===1)return [...point(anchor,y,z),1,1,1,paintX,y];
    const glow=front*gauss((a-121)/54,(y+94-22*s)/56);
    const warm=front*(gauss(x/45,(y+107)/30)+.34*gauss(x/105,(y+181)/57));
    const fold=gauss((a-100+(y+149)*.61)/12,(y+143)/35);
    const shadow=front*(.302*gauss((a-87)/54,(y-5)/27)+.165*gauss((a-87)/51,(y+14-.085*(a-85))/7)+.136*gauss((a-87)/54,(y-20)/12)
      +.143*gauss(x/32,(y+120.3)/11.32)+.084*fold+.118*gauss(x/65,(y+202)/30)
      +.27*gauss((a-91)/53,(y-50)/17))+.26*ease(135,255,y)+.23*(1-ease(-309,-235,y));
    const peach=.204*glow+.168*warm;
    const upper=d>0;
    const mouthLight=1-.351*crease;
    const hollow=front*ease(1.82,.182,nares(x,y))*.901;
    let red=mix(1-.69*shadow+.044*glow,upper?.359:.659,lip)*mouthLight;
    let green=mix(.99-1.12*shadow-peach,upper?.102:.176,lip)*mouthLight;
    let blue=mix(.99-1.07*shadow-.75*peach,upper?.117:.235,lip)*mouthLight;
    const inner=.084+(.686*ease(.04,.80,d/8)+.733*ease(-.27,-.854,d/8))*ease(1.,.35,abs(sa/span));
    // Recess the temporal bone behind the tragus. The ear bowl sits
    // outside it, including when the head is seen almost edge-on.
    const sideTone=1-.273*earBed;
    return [...point(anchor,y,z),mix(mix(red,(upper?.593:.681)*inner,inside),.095,hollow)*sideTone,
      mix(mix(green,.159*inner,inside),.052,hollow)*sideTone,
      mix(mix(blue,.158*inner,inside),.075,hollow)*sideTone,paintX,y];
  },skin,11,.18,false,false,true);
  for(const side of [-1,1]){
    // Oblique concha. A single folded disk continues around the helix and
    // back into the mastoid; neither profile sees a flat circular end cap.
    const earPoint=(u,v)=>{
      const t=u*TAU,front=v<=.5;
      const r=Math.max(.001,Math.sin(v*PI)),cs=cos(t),ss=sin(t);
      const p=r*ss,q=r*cs;
      const along=69.8*p*(.977+.142*q-.017*Math.sin(6*q))+10.96*q-.57*q*q;
      const bowl=gauss((p+.073)/.304,(q+.124)/.312);
      const fold=exp(-(((r-.810-.053*ss)/.156)**2));
      const rim=exp(-(((r-.886)/.118)**2));
      const anti=exp(-(((p-.343-.093*q+1.23*q*q)/.161)**2))*gauss(0,(q+.011)/.534);
      const ledge=gauss((p+.074)/.437,(q-.328-.307*p)/.137);
      const tragus=gauss((p+.424)/.204,(q+.119)/.189);
      const lobe=gauss((p+.064)/.553,(q+.673)/.421);
      // The helix runs into the lobe where the rim becomes smooth and
      // fleshy. Return the edge into the cheek at the front of the ear.
      const join=ease(-.47,-.10,p)*ease(-1,-.58,q);
      const roll=ease(-.84,-.413,q);
      const d=front?
        (14.81+20.53*fold*roll*(.988+.13*q)+4.55*rim*roll-21.46*bowl+19.54*anti+23.62*ledge+21.74*lobe+39.15*tragus)*ease(1.01,.721+.152*roll,r)
        :(-14.51-10*gauss(p/.62,q/.78)+17.04*lobe)*ease(1.01,.73,r);
      const tip=gauss((p+.316)/.54,(q+.774)/.299);
      const x=side*(192.6+.525*along+.666*d+2.58*ease(-.36,-.979,q)+1.11*tip-2.5*(1-join)*ease(-.28,-.88,p)),
        z=-63.34-.921*along+.748*d+8.54*ease(-.36,-.968,q)+5.91*tip+13*ease(-.34,-.96,p);
      const y=-61.28+85.58*q+1.86*p-1.18*Math.sin(t*3)*r*roll+1.77*tip+.536*lobe
        -4.13*ease(-.67,-1,q)*ease(.47,-.65,p);
      const shade=front?.455+.328*fold*roll-.36*bowl+.321*anti+.352*ledge+.365*tragus+.413*lobe:.66;
      return [...point(x,y,z),shade+.203,.065+shade*shade,.051+shade*shade,side*(211+.59*along),y];
    };
    grid(head,show?84:18,show?57:12,earPoint,0xea996a,12,.08,side<0,true);
    eyes(side);
  }
  smile();
  crop();

  function eyes(side){
    // The medial and lateral corners were fitted independently. The iris
    // shares both gaze axes with its partner, even when a lid is half shut.
    const top=[-4.78,4.89,10.88,13.62,13.91,12.37,9.59,5.31,-2.44];
    const bottom=[-4.78,-9.88,-11.73,-12.22,-12.17,-11.02,-8.51,-4.97,-2.44];
    function shape(u,s,b){
      const x=side*(49.81+94.47*u-1.63*sin(2*PI*u)),arc=sin(PI*u);
      const tilt=side*.65+.37*(1-u)-side*arc*.32-4.29+3.26*u;
      const high=tilt+curve(top,u)+arc*(2.69-2.94*s);
      const low=tilt+curve(bottom,u)-arc*(3.42-4.89*s);
      const seam=tilt-4.78+2.34*u+arc*(-3.03+10.53*s);
      return {x,arc,upper:mix(high,seam,b),lower:mix(low,seam,b)};
    }
    patch(show?50:17,show?14:5,(u,v,s,b)=>{
      const {x,arc,upper,lower}=shape(u,s,b),y=mix(lower,upper,v);
      const tone=.019+.105*arc**.89-.084*v**2*arc-.027*(1-v)**3*arc;
      const canthus=.021*ease(.874,1,u)+.034*ease(.108,.0,u);
      const bulge=arc*(1.27+2.84*sin(v*PI))*(1-.94*b);
      return anchored(x,y,s,1.38+bulge,tone+.041*(1-arc)+canthus,tone*.918+canthus*.343,tone*.877+canthus*.185,(x-side*92.48)/irisRadius,(y+4.04)/irisRadius);
    },0xfff6ef,8,.28,side<0,true);
    patch(show?50:17,show?6:3,(u,v,s,b)=>{
      const {x,upper,arc}=shape(u,s,b);
      const taper=pow(arc,.547),w=(5.29+5.21*u-3.96*b)*taper;
      const dye=.174+.419*v+.095*u+1.75*ease(.48,.93,v)+2.51*ease(.74,1.,u)+1.21*ease(.16,.0,u);
      return anchored(x+side*ease(.78,1,u)*.57,upper+(v-.238)*w,s,2.08+1.83*arc*(1-b)+sin(v*PI),dye,dye,dye);
    },0x492517,6,.065,side<0,true);
    if(show){
      // Upper-lid shading is evaluated on the skin using the animated
      // aperture. A second strip here would catch a bright edge on blinks.
      // The lower lid turns into the cheek and covers the sclera at both
      // canthi. The catchlights stay on the cornea, never on the eyelid.
      patch(50,6,(u,v,s,b)=>{
        const {x,lower,upper,arc}=shape(u,s,b),glow=v*(1-b),tip=1-arc;
        const t=mix(-.51,-6.34,Math.sqrt(arc))*(1-glow);
        const y=lower+t+(1.44+3.61*tip)*glow*Math.min(1,5*arc);
        const h=1.77+1.55*arc*(1-b)+.44*tip;
        const warmth=ease(.22,.86,v),shadow=.69+.32*arc;
        return anchored(x,y,s,-1.17+(h+1.17)*ease(.0,.9,v)*(1-b),
          mix(.91,.691*shadow,warmth),mix(.94,.54*shadow,warmth),mix(.83,.533*shadow,warmth));
      },skin,2,.08,side<0,true);
      for(let i=0;i<28;i++){
        patch(5,1,(u,v,s,b)=>{
          const t=.135+.835*(i+.5)/28,{x,upper,arc}=shape(t,s,b),d=2.88+3.17*sin(i*35);
          return anchored(x+side*(t*3*u+1.06*v*(1-u)),upper+arc*(u*(d+4)+.83),s,
            1.7+(1-b)*(2.12*arc+2.52*u)-2*b*u, .87,.86,.88);
        },0x61331d,6,.065,side>0,true);
      }
    }
    // The brow is a set of fine irregular tapered strokes instead of a solid
    // dark strip. At battle distance it collapses into a single soft arch.
    function brow(t,s){
      return 45.97+8.65*sin(PI*t)+3.62*(1-t)*(1-s)-17.39*t*t+11.23*t*s-side*.68;
    }
    if(!show)patch(16,3,(u,v,s)=>{
      const w=pow(sin(PI*u),.6);
      return anchored(side*(35+114*u),brow(u,s)+(v-.5)*w*(19-9*u),s,1.9);
    },0x8a5940,6,.09,side<0);
    else for(let j=0;j<246;j++){
      const lo=Math.max(0,(j+.49+.45*sin(j*28.11)+8.44*sin(j*7.61))/296),hi=lo+.081+.074*lo+.047*cos(j*2.15);
      const hue=[0x51392b,0x84624c,0x62402d,0x5c3c2e,0x91674e][j%5];
      patch(5,1,(u,v,s)=>{
        const t=mix(lo,hi,u),w=Math.max(0,sin(PI*t))**.47;
        const offset=w*((8.34-16.43*t)*((u-.5)*1.39)+(11.42-4.48*t)*sin(j*27.07)+3.23*cos(j*15.01)+1.54*sin(PI*u)+1.49*sin(j*4.59));
        const x=side*(33.08+119.91*t+(v-.5)*(.984-.291*t)*sin(PI*u));
        return anchored(x,brow(t,s)+offset,s,1.34+.34*cos(j));
      },hue,6,.09,side>0);
    }
  }

  function smile(){
    // Incisors, brackets and wire are seated in the upper jaw. Opening
    // the lips exposes the same arch instead of stretching each tooth.
    function bite(t,v,s,h){
      const {x,upper,lower,arch}=mouth(t,1);
      const top=upper-9.114*arch+2.09*exp(-((t/.17)**2)),base=lower+(upper-lower)*(.276+.198*t*t);
      return anchored(x,mix(base,top,v),1,.23-9.7*arch+.48*h-6.92*ease(.55,.785,abs(t)));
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
      const height=[.102,.054,.009,.017,-.015,.016,.035,.019][k];
      const skew=[.11,.03,.06,-.028,.024,-.039,-.04,-.07][k];
      const enamel=[.69,.89,.968,1.,.971,.935,.898,.721][k];
      patch(13,11,(u,v,s)=>{
        const cap=sin(u*PI),edge=1-cap;
        const t=mix(a+.001,b-.001,u),w=.061+.074*edge*(1-v)**3;
        const shade=(.42+.209*cap+.113*(1-v)-.261*v**2-.271*t*t)*.602*enamel;
        const gum=ease(.61+.19*cap,.982,v);
        return [...bite(t,w+v*(1-w)-.056*edge*v**3+height+skew*(u-.5),s,3.6+1.37*cap+.49*sin(PI*v)),
          mix(shade,.284,gum),mix(shade,.097,gum),mix(shade,.083,gum)];
      },0xffe2c5,6,.142);
      // A tiny bevel catches the light along the silver brackets. The
      // shadow under a bracket is warm, not a line across the gums.
      patch(8,7,(u,v,s)=>{
        const edge=(1-sin(v*PI))**3;
        const t=middle+(u-.5)*.132*(1-.277*edge);
        const light=gauss((u-.24)/.173,(v-.80)/.157);
        const gleam=.2+.226*sin(u*PI)+.91*sin(v*PI)+.12*v+.16*cos(k)+2.6*light;
        return [...bite(t,.377+v*.387+.027*sin(k),s,8.1+2.44*sin(PI*u)),gleam,gleam,gleam];
      },0xc3cdd1,4,.327);
      patch(6,4,(u,v,s)=>{
        const t=middle+(u-.5)*.059;
        const shade=.17+.283*sin(u*PI)+.277*v;
        return [...bite(t,.472+v*.219,s,10.56+.41*sin(PI*u)),shade,shade,shade];
      },0x427e7b,4,.285);
    }
    patch(84,5,(u,v,s)=>{
      const tint=.41+1.25*sin(PI*v);
      return [...bite((u*2-1)*.823,.549+.067*v,s,11.25+.63*sin(PI*v)),tint,tint,tint];
    },0xcfc2b4,4,.365);
  }
  function crop(){
    // Short taper. Root curves follow the skull. The hairline recedes from
    // the forehead towards the ears and turns in below the occipital bone.
    let state=7637;
    const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
    function edge(a){
      const t=abs(Math.atan2(sin(a),cos(a)));
      return 198.55-32.1*ease(.086,.71,t)-91.67*ease(.49,1.181,t)-111*ease(.915,1.299,t)
        +69*ease(1.282,1.629,t)-180*ease(1.621,2.464,t)-76*ease(2.24,2.94,t)
        +2.77*sin(3*a)+.92*sin(9*a)+1.81*cos(13*a)+1.32*cos(33*a)+.76*sin(69*a);
    }
    // The crown and nape share the full height of the skull. Keep the
    // meridian well-defined even below the ears on the shortest cut.
    const latitude=y=>Math.asin(2*sat((y+309)/604)-1);
    const baseLayer=(a,v,d=0)=>{
      const e=edge(a),k=Math.max(-.293,Math.min(1,v)),angle=mix(latitude(e),PI/2,k);
      const y=-7+302*sin(angle),f=section(y),hi=ease(50,230,y),front=ease(.31,.95,cos(a));
      const ly=k<0||k>1?0:sin(PI*k);
      const r=2.3+(7.16+hi*4.03)*ease(.0,.21,k)+d+(.79*sin(25*a+v*7)+.57*sin(61*a-v*17)+hi*(2.72*sin(13*a+v*4)+2.27*cos(a*8+11*v)))*ly;
      const width=14.69*ease(0,.208,k)*ease(-27,98,y)*(1-.65*front);
      const crown=5.68*ease(137,281,y);
      const x=sin(a)*(f[0]+(r+width)*cos(angle)+crown*sin((1-k)*PI))+2.15*ease(186,295,y);
      const h=y+(r+1.66*ease(213,292,y))*sin(angle)+3.11*ease(160,266,y)*(1-ease(282,296,y))+(3.21*sin(11*a+v)+2.27*cos(a*6+v*8))*ly;
      const z=vault(y,f,cos(a))+cos(a)*r*cos(angle)+front*hi*(1-k)*(15.6+6.61*cos(6*a))*ease(-.022,.139,k);
      return [x,h,z,angle];
    };
    grid(head,show?214:56,show?46:17,(u,v)=>{
      const a=u*TAU,p=baseLayer(a,v),rim=(1-ease(-.02,.35,v))*(1-ease(65,210,p[1]));
      const base=.77+.12*sin(a*37-v*12)+.14*cos(a*91+v*31)+8.64*(1-ease(0,.18,v))*ease(.64,.94,cos(a));
      return [...point(...p),base+26.3*rim,base+14.4*rim,base+8.12*rim,u*TAU*7.3,v];
    },0x0e1016,9,.07,false,true);
    const strands=grid(head,3,1,()=>[0,0,0],0x12141b,9,.12);
    const count=show?8116:270,levels=show?4:2;
    const temples=show?5350:0,wisps=show?2850:0,bunches=show?358:0;
    const sections=count*levels+temples*2+wisps*4+bunches*25;
    const vertices=2*(sections+count+temples+wisps+5*bunches);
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
    for(let i=0;i<count;i++){
      // Three fine hairs and a broader ribbon share a follicle group, but
      // have slightly different tips. The exposed upward tips break the rim.
      const group=i>>2,base0=(group*.3274511+sin(group*13.3)*.14+1)%1;
      const isLock=i%4===0,down=i<count*.174;
      const a=(group*2.3999632)%TAU+(rnd()-.5)*.06;
      const base=down?.024+.124*rnd():.002+.951*base0+.022*rnd();
      const [x,y,z,ang]=baseLayer(a,base),top=ease(81,237,y),front=ease(-.21,.88,cos(a));
      const rim=(1-ease(.005,.18,base))*(1-top),crown=ease(.44,1,base);
      const A=sin(a),B=cos(a),C=cos(ang),D=sin(ang);
      const nx=A*C,ny=D,nz=B*C;
      const skew=.28*sin(13*a+base*12)+.242*sin(37*a+base*32)+.223*cos(a)+.44*(rnd()-.5);
      const lift=(2.15+rnd()*4.1+top*(2.79+9.97*rnd()+3.48*cos(a*11+base*5)+3.44*cos(a*9-base*5))+1.73*crown)*(isLock?.81:1.19);
      const length=(17+top*26+14*rnd()+6*crown)*(down?(isLock?.27:.52):1.);
      const width=(show?(isLock?3.34:.716):8)*(1+.75*rnd())*(.94+.44*top)*(down?.41:1);
      const tint=.36+1.19*rnd()+.14*sin(a*67);
      const root=pos.length/3;
      const lean=down?-1:1,arc=.27+.51*rnd();
      const orient=1.26*(rnd()-.5);
      for(let j=0;j<=levels;j++){
        const t=j/levels,v=base+lean*t*.1;
        const s=sin(t*PI),tl=lean*length*t;
        const h=.092+lift*(1.13*t+.41*s)-2.57*t*t+2*s*top;
        const forward=front*top*(9+8*ease(.39,.05,base))*t*t;
        const side=length*(skew*t+.185*arc*s+.21*top*B*t);
        let cx=x+nx*h-tl*A*D+B*side;
        let cy=y+ny*h+tl*C+top*arc*3.52*s;
        let cz=z+nz*h-tl*B*D-A*side+forward;
        // Along the short fade, stay above the varying scalp radius. A
        // straight tangent from the root would re-enter the temple.
        if(top<1 && v>=0){
          const local=baseLayer(a+side*.00484,base+tl/(286*(PI/2-latitude(edge(a)))),h+1.38);
          cx=mix(local[0],cx,top);cy=mix(local[1],cy,top);cz=mix(local[2],cz,top);
        }
        const w=width*(.012+.988*(1-t**1.55)),sx=B*cos(orient)+nx*sin(orient),sz=-A*cos(orient)+nz*sin(orient);
        const bright=tint*(.53+.76*t)*(isLock?.78:1),fade=rim*(.92+.71*bright);
        for(const sign of [-1,1]){
          pos.push(...point(cx+sx*w*sign,cy+ny*sin(orient)*w*sign,cz+sz*w*sign));
          uv.push(a*7.3+.021*sign,v);
          norm.push(nx+.24*B*sign,ny+.064,nz-.24*A*sign);
          col.push(bright+fade,bright*.94+.54*fade,bright+.29*fade);
        }
        if(j){const k=root+j*2;if(down)quad(k-2,k,k-1,k-1,k,k+1);else quad(k-2,k-1,k,k-1,k+1,k);}
      }
    }
    // Fine, tapered temple hairs follow the grain down behind the ears.
    // Use a low-discrepancy sequence, so no bare islands form between tufts.
    for(let i=0;i<temples;i++){
      const a=.62+(TAU-1.24)*((i*.618033989)%1);
      const v0=(rnd()**1.24)*.61+.003;
      const w=.0018+.0054*rnd(),phase=sin(11*a+7*v0);
      const da=.041*sin(a)+.018*phase+.038*(rnd()-.5),dv=.032+.071*rnd(),light=1.4*rnd()+.16;
      const root=pos.length/3;
      for(let j=0;j<=2;j++){
        const t=j/2,A=a+da*t,v=v0+t*dv;
        const [x,y,z,phi]=baseLayer(A,v,1.08+1.66*t+.21*phase);
        const sa=sin(A),ca=cos(A),s=sin(phi),c=cos(phi);
        const width=(1-.988*t)*w*223;
        const tint=(.51+.52*t)*light+.65*(1-ease(.0,.22,v));
        for(const side of [-1,1]){
          pos.push(...point(x+side*width*ca,y,z-side*width*sa));
          norm.push(c*sa+.093*side*ca,s,c*ca-.093*side*sa);
          uv.push(A*7.3+side*.012,v);
          col.push(tint,tint*.945,tint*.966);
        }
        if(j){const k=root+j*2;quad(k-2,k-1,k,k-1,k+1,k);}
      }
    }
    // Transition from the short, dense cap to fine separated hairs. Project
    // the tips on the skull, including past the rim, to avoid a cut edge.
    for(let i=0;i<wisps;i++){
      const temple=i>1360,sign=(i&1)?-1:1;
      const a=sign*(temple?(.796+1.51*rnd()):(.93*rnd()));
      const v0=.008+.099*rnd(),taper=gauss((Math.abs(a)-1.214)/.093,0);
      const da=(temple?(-.057*sign):.096*cos(16*a)+.043*cos(39*a)-.048)+.084*(rnd()-.5);
      const length=temple?(4.82+17.1*rnd()+25.1*taper*(.27+.73*rnd())):(5.05+23.11*rnd()+5.7*gauss(a/.52,0)+2.48*cos(20*a));
      const width=(.31+.67*rnd())*(temple?.71:.83),tone=(.2+1.31*rnd());
      const root=pos.length/3,steps=4;
      for(let j=0;j<=steps;j++){
        const t=j/steps,A=a+da*t+.012*sin(PI*t+2*a),e=edge(A);
        const v=mix(v0,-length/(296*(PI/2-latitude(e))),t);
        const [x,y,z,phi]=baseLayer(A,v,.57+sin(t*PI)*(temple?1.74:4.17));
        const sa=sin(A),ca=cos(A),s=sin(phi),c=cos(phi);
        const r=width*(1-t**1.52)*(.92+.22*sin(t*PI));
        const hue=tone+.64*t,pale=temple?(.22+.96*t*t)*(1+taper*.59):(.65*t+1.91*t*t);
        for(const dir of [-1,1]){
          pos.push(...point(x+dir*r*ca,y,z-dir*r*sa));
          norm.push(c*sa+.21*dir*ca,s,c*ca-.21*dir*sa);
          uv.push(A*7.3+dir*.011,v);
          col.push(hue+10.8*pale,hue*.91+6.85*pale,hue+4.04*pale);
        }
        if(j){const k=root+j*2;quad(k-2,k,k-1,k-1,k,k+1);}
      }
    }
    // Forward comb on the crown. Fan a dark underlock into four fine
    // lifted tips, using the same local curve for root, parting and glint.
    for(let i=0;i<bunches;i++){
      const a=(rnd()*2-1)*1.251,origin=.084+.687*rnd();
      const turn=.153*sin(a*11+origin*5)+.064*sin(a*32)+.062;
      const depth=.067+.141*rnd();
      const loft=(13.49+21.35*rnd()+5.16*sin(17*a))*(1-.52*ease(.72,1.25,abs(a)));
      for(let j=0;j<5;j++){
        const root=pos.length/3,hue=.374+1.117*rnd();
        const width=j?.47+.882*rnd():3.72+2.1*rnd();
        const fringe=gauss((a-.092)/.715,(origin-.178)/.152);
        const reach=Math.min(origin+.026+.049*fringe,depth*(j?.94+.37*rnd():1)+.081*fringe);
        const spread=.079*(rnd()-.5);
        const start=origin+.026*(rnd()-.5);
        for(let k=0;k<=5;k++){
          const t=k*.2;
          const ang=a+turn*t+spread*(.36+1.11*t)+.069*sin(t*PI);
          const ca=cos(ang),sa=sin(ang),v=start-reach*t;
          const h=(loft+(j?2.163:0))*(.74*sin(PI*t)+.699*t);
          const [x,y,z,phi]=baseLayer(ang,v,h);
          // The short forelock first stands proud of the forehead then bends
          // forward. Its silhouette is visible across a true side view.
          const lift=(31.61+.62*loft+7.47*sin(ang*23))*fringe*t*t*ease(0,.95,t);
          const sweep=lift*(.77+.18*sin(ang*18));
          const w=width*(.013+.987*(1-t**1.6));
          const tint=(j?1.19:.64)*hue*(.65+.82*t);
          for(const edge of [-1,1]){
            pos.push(...point(x+edge*w*ca,y-.159*lift,z+sweep-edge*w*sa));
            const band=edge*.27-.32*sin(PI*t);
            norm.push(cos(phi)*sa+band*ca,sin(phi)+.15*cos(PI*t),cos(phi)*ca-band*sa);
            uv.push(ang*7.3+edge*.012,v);
            col.push(tint,tint*.971,tint*.954);
          }
          if(k){const l=root+2*k;quad(l-2,l,l-1,l-1,l,l+1);}
        }
      }
    }
    const g=strands.geometry;
    for(const [name,data,d] of [["position",pos,3],["color",col,3],["normal",norm,3],["uv",uv,2]])g.setAttribute(name,new T.BufferAttribute(data.array,d));
    if(ix!==index.length||pos.length!==pos.array.length)throw Error('短发网格数量异常');
    g.setIndex(new T.BufferAttribute(index,1));
  }
}
