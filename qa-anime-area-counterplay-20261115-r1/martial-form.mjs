import {cutCostume,patternTools} from "./pattern-room.mjs?v=courtface1";
import {mountInk,expression} from "./portrait-ink.mjs?v=courtface1";
import {bindImpact} from "./surface-impact.mjs?v=ink67b320cbdbc4";
// A fixed-UV skull and bind-pose limbs for the martial artist. Both gallery
// and field figures share the retargeted skeleton and keep the painted gi.
const paintURL=new URL("./assets/fighter-paint.webp",import.meta.url).href;
const fieldPaintURL=new URL("./assets/fighter-field.webp",import.meta.url).href;
const PI=Math.PI;
const skull=[
 [.798,.006,.025,-.027],[.805,.018,.031,-.041],[.815,.029,.033,-.050],
 [.828,.038,.034,-.057],[.838,.042,.033,-.064],[.851,.044,.032,-.067],
 [.865,.046,.039,-.069],[.879,.048,.041,-.070],[.893,.049,.038,-.067],
 [.906,.043,.029,-.058],[.917,.027,.012,-.043],[.921,.003,-.010,-.018]];
const white=[1,1,1],solidUV=[.994,.017];
const smooth=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
const skin="#de9e70",light="#e5ad7c",band="#293251";
// Reuse the sixteen joint centres, except the ankles. A tall boot bends
// just above the heel, not at the top of its shaft. No scan is loaded.
export async function fullFighter(T,paint,primed){
  const height=2.53;
  const anchors=[[0,.470,0],[0,.501,0],[0,.685,0],[0,.807,0],
    [-.1124316,.751,0],[-.1296859,.651,0],[-.174772,.547,.013],
    [.1124316,.751,0],[.1306991,.651,0],[.1742654,.547,.013],
    [-.044,.492,0],[-.097771,.256,0],[-.116,.065,.002],
    [.044,.492,0],[.0886525,.256,0],[.107,.065,.002]
  ].map(p=>new T.Vector3(...p).multiplyScalar(height));
  const study={id:3,height,anchors,fourViews:false};
  const fighter=await fighterSculpt(T,study,true,paint,primed);
  return {...study,fighter,geometry:fighter.geometry,map:fighter.map};
}
export async function fighterSculpt(T,study,exhibit,paint,primed){
  const img=primed?await primed:new Image();
  if(!primed){img.src=paint||(exhibit?paintURL:fieldPaintURL);await img.decode();}
  const map=new T.Texture(img);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;map.needsUpdate=true;
  const v=(x,y,z)=>new T.Vector3(x,y,z),vec=a=>new T.Vector3(...a);
  const P=[],C=[],U=[],I=[],W=[],F=[],faces=[],seams=[];
  const rgbCache=new Map();
  const rgb=c=>{if(typeof c!=="string")return c;if(!rgbCache.has(c))rgbCache.set(c,new T.Color(c).toArray());return rgbCache.get(c);};
  let joint=3,surface=1;
  function vertex(p,col,uv=solidUV,blend=null){
    P.push(p.x*study.height,p.y*study.height,p.z*study.height);
    F.push(surface);C.push(...rgb(col));U.push(...uv);
    const b=blend||[joint,joint,1];I.push(b[0],b[1],0,0);W.push(b[2],1-b[2],0,0);
  }
  function shell(rings,sides,point,reverse=false){
    const start=P.length/3;
    for(let i=0;i<=rings;i++){
      const offset=P.length/3;
      for(let j=0;j<=sides;j++)point(i/rings,j/sides,i,j);
      seams.push([offset,offset+sides]);
    }
    for(let r=0;r<rings;r++)for(let j=0;j<sides;j++){
      const a=start+r*(sides+1)+j,b=a+sides+1;
      if(reverse)faces.push(a,b,a+1,a+1,b,b+1);else faces.push(a,a+1,b,a+1,b+1,b);
    }
  }
  // Rounded cross sections follow a spline. Different radii make a lock a
  // blade, a finger a phalanx, and a rolled cuff a sleeve with a real lip.
  function tube(points,radii,col,options={}){
    const curve=new T.CatmullRomCurve3(points.map(vec),false,"centripetal");
    const count=options.count||Math.max(exhibit?6:4,(points.length-1)*(exhibit?4:1));
    const ref=vec(options.ref||[0,0,1]),n=options.sides||(exhibit?14:7);
    const first=P.length/3;
    shell(count,n,(t,h)=>{
      const p=curve.getPoint(t),axis=curve.getTangent(t).normalize();
      const u=ref.clone().addScaledVector(axis,-ref.dot(axis)).normalize(),w=axis.clone().cross(u);
      const at=t*(radii.length-1),k=Math.min(radii.length-2,Math.floor(at)),f=at-k;
      const a=2*PI*h;
      const width=radii[k][0]*(1-f)+radii[k+1][0]*f,depth=radii[k][1]*(1-f)+radii[k+1][1]*f;
      const ridge=options.lock?1+.065*Math.cos(3*a+.68*t)+.025*Math.cos(5*a):1;
      p.addScaledVector(u,width*Math.cos(a)*ridge).addScaledVector(w,depth*Math.sin(a)*ridge);
      const uv=options.lock?[(720.5+h*259)/1024,1-(8.5+t*359)/1024]:solidUV;
      vertex(p,typeof col==="function"?col(t,a):col,uv,options.weights?.(t,p));
    });
    // Close the lock roots and the fingertips. The tips never expose a
    // hollow cross-section when the carousel is rotated behind the model.
    for(const end of [0,1]){
      const k=first+(end?count*(n+1):0),mid=P.length/3;
      const p=vec(points[end?points.length-1:0]);
      if(!end&&options.lock)p.lerp(vec(points[1]),-.164);
      vertex(p,typeof col==="function"?col(end,0):col,options.lock?[.8,.811]:solidUV,options.weights?.(end,p));
      for(let i=0;i<n;i++)if(end)faces.push(k+i,k+i+1,mid);else faces.push(k+i+1,k+i,mid);
    }
  }
  function oval(center,size,col,bone=joint){
    const old=joint;joint=bone;
    shell(exhibit?12:5,exhibit?22:8,(t,h)=>{
      const b=(t-.5)*PI,a=(h-.5)*2*PI,r=Math.max(.001,Math.cos(b));
      vertex(v(center[0]+size[0]*Math.sin(a)*r,center[1]+size[1]*Math.sin(b),center[2]+size[2]*Math.cos(a)*r),col);
    });joint=old;
  }
  function profile(rows,y){
    let k=0;while(k<rows.length-2&&rows[k+1][0]<y)k++;
    const a=rows[Math.max(0,k-1)],b=rows[k],c=rows[k+1],d=rows[Math.min(rows.length-1,k+2)];
    const span=c[0]-b[0],t=Math.max(0,Math.min(1,(y-b[0])/span));
    return b.slice(1).map((lo,j)=>{
      const i=j+1,hi=c[i];
      const d0=(hi-a[i])/(c[0]-a[0]),d1=(d[i]-lo)/(d[0]-b[0]);
      return lo+(hi-lo)*t*t*(3-2*t)+span*t*(1-t)*((1-t)*d0-t*d1);
    });
  }
  // Lower jaw, cheek pads, the bridge/tip of the nose and the eye sockets
  // have depth even at ninety degrees. The portrait is registered only once.
  shell(exhibit?90:18,exhibit?130:28,(t,h)=>{
    const y=.798+t*.123,a=(h-.5)*2*PI,s=Math.sin(a),f=Math.cos(a);
    const [r,front,back]=profile(skull,y),x=r*s;
    let z=(front+back)/2+(front-back)*f/2;
    if(f>0){
      const bump=(xx,yy,wx,wy)=>Math.exp(-( ((x-xx)/wx)**2 )-( ((y-yy)/wy)**2 ));
      z+=f*(.0094*bump(0,.8358,.0089,.0066)+.0062*bump(0,.844,.0068,.016)
          +.0038*bump(.024,.842,.010,.009)+.0038*bump(-.024,.842,.010,.009)
          -.003*bump(.016,.852,.013,.005)-.003*bump(-.016,.852,.013,.005)
          +.0028*bump(.001,.825,.016,.006)+.0032*bump(.000,.809,.014,.008));
    }
    vertex(v(x,y,z),white,[(.5+639*h)/1024,1-(.5+383*(1-t))/1024]);
  });
  // The neck blends to the upper chest, including its back. Both ends tuck
  // inside the overlapping shell, even in the windup of a two-handed cast.
  surface=0;
  shell(exhibit?19:5,exhibit?44:12,(t,h)=>{
    const a=(h-.5)*2*PI,y=.762+.061*t;
    const [w,d,cz]=profile([[.762,.049,.041,-.022],[.778,.041,.036,-.022],
      [.794,.031,.033,-.025],[.809,.029,.03,-.024],[.823,.027,.029,-.024]],y);
    const c=Math.cos(a),s=Math.sin(a),tendon=Math.exp(-((Math.abs(s)-.62)**2)/.014);
    const shade=.93-.27*smooth(.787,.814,y)+.04*tendon;
    vertex(v(w*s,y,cz+c*(d+.0015*tendon)),rgb(skin).map(x=>x*shade),solidUV,[2,3,1-smooth(.787,.816,y)]);
  });
  for(const sign of [-1,1]){
    // A continuous folded cup turns through the helix and closes behind the
    // ear. Use a warm occlusion tint only in the concha, not a second drawing.
    shell(exhibit?38:10,exhibit?48:14,(t,h)=>{
      const a=h*2*PI,r=Math.max(.001,Math.sin(PI*t)),p=r*Math.sin(a),q=r*Math.cos(a);
      const bump=(x,y,w,d)=>Math.exp(-(((p-x)/w)**2+((q-y)/d)**2));
      const helix=Math.exp(-(((r-.79)/.17)**2));
      const bowl=bump(.03,-.04,.47,.43),lobe=bump(-.04,-.69,.54,.37);
      const ridge=bump(.21+.31*q-.38*q*q,-.01,.17,.60)+.71*bump(.025,.41+.24*p,.40,.17);
      const gate=bump(-.38,-.24,.22,.19),face=t<.5;
      const u=.0121*p*(1+.14*q)+.00231*q;
      const d=face?(.0049+.0035*helix+.0023*ridge-.0035*bowl+.0026*lobe+.0032*gate)*smooth(1.02,.86,r):-.0065*smooth(1.015,.58,r);
      const albedo=face?.827+.214*helix-.544*bowl+.18*ridge+.115*lobe:.764;
      const raw=rgb('#eca372');
      // Increasing u runs towards the rear, positive q runs up.
      vertex(v(sign*(.046+.54*u+.841*d),.845+.017*q+.0006*p,-.014-.828*u+.56*d),
        [raw[0]*(.29+.747*albedo),raw[1]*albedo**1.34,raw[2]*albedo**1.46]);
    },sign<0);
  }
  // Hair has a low nape, open temples, and swept, unequal silhouette locks.
  surface=2;
  shell(exhibit?28:7,exhibit?60:16,(t,h)=>{
    const a=(h-.5)*2*PI,front=Math.cos(a);
    // Follow the superior helix rather than passing a straight line through it.
    const overEar=Math.exp(-(((Math.abs(a)-1.61)/.323)**2));
    const hairline=.849+.031*front-.003*Math.sin(a*3)-.002*Math.cos(5*a)+.0195*overEar;
    const y=hairline+(.934-hairline)*t;
    const [rx,zf,zb]=profile(skull,Math.min(.916,y));
    const roof=1-smooth(.913,.934,y),r=roof*rx;
    const center=(zf+zb)/2;const depth=(zf-zb)*roof/2;
    const fur=(-.001+.006*smooth(0,.053,t)+.005*smooth(.025,.48,t))*roof;
    vertex(v((r+fur)*Math.sin(a),y,center+(depth+fur)*front),white,
      [(720.5+259*h)/1024,1-(8.5+359*t)/1024]);
  });
  const locks=[
    // from the crown to the large ascending and lateral fan
    [[-.010,.906,-.024],[-.019,.945,-.027],[-.026,.981,-.036],[-.049,1.001,-.041],.024,.031],
    [[-.024,.903,-.018],[-.046,.937,-.025],[-.074,.965,-.032],[-.106,.968,-.041],.026,.031],
    [[-.033,.897,-.014],[-.063,.908,-.023],[-.098,.921,-.035],[-.126,.914,-.041],.021,.025],
    [[-.038,.886,-.031],[-.075,.884,-.044],[-.111,.885,-.059],[-.132,.876,-.061],.018,.023],
    [[-.031,.867,-.040],[-.063,.857,-.062],[-.09,.851,-.065],[-.109,.842,-.069],.014,.022],
    [[.019,.901,-.030],[.045,.911,-.056],[.085,.914,-.073],[.117,.903,-.078],.020,.030],
    [[.034,.894,-.028],[.059,.889,-.052],[.094,.887,-.078],[.128,.873,-.079],.021,.025],
    [[.032,.882,-.042],[.061,.867,-.068],[.087,.859,-.090],[.106,.843,-.094],.016,.020],
    [[.020,.871,-.056],[.038,.848,-.075],[.065,.835,-.093],[.079,.827,-.101],.012,.016],
    [[-.002,.886,-.056],[-.013,.875,-.082],[-.022,.857,-.104],[-.032,.844,-.116],.014,.022],
    // Frontal bangs are separate from the brow. Their tips overlap at the roots only.
    [[.020,.917,.005],[.006,.909,.030],[-.005,.885,.045],[-.007,.856,.044],.013,.017],
    [[.033,.913,.002],[.037,.898,.023],[.032,.877,.036],[.020,.863,.042],.012,.015],
    [[-.007,.918,.005],[-.025,.905,.028],[-.034,.885,.031],[-.031,.865,.036],.013,.018],
    [[-.033,.905,-.001],[-.047,.891,.011],[-.049,.871,.014],[-.041,.848,.012],.010,.015],
    [[.034,.899,-.001],[.049,.888,.007],[.051,.871,.006],[.045,.855,.009],.009,.014],
    [[-.011,.911,-.056],[-.028,.923,-.083],[-.044,.930,-.110],[-.054,.925,-.143],.018,.021],
    [[.008,.898,-.061],[.023,.900,-.092],[.033,.892,-.119],[.035,.880,-.148],.017,.022],
    [[-.008,.877,-.061],[-.019,.866,-.083],[-.020,.851,-.106],[-.017,.830,-.123],.014,.017],
    [[.005,.913,-.046],[.012,.940,-.058],[.022,.960,-.067],[.037,.971,-.068],.014,.026]];
  for(const [a,b,c,d,width,depth] of locks){
    tube([a,b,c,d],[[width*.64,depth*.71],[width,depth],[width*.61,depth*.6],[.00038,.00055]],white,
      {ref:[0,0,1],sides:exhibit?22:7,count:exhibit?19:5,lock:true});
  }
  // The gi and sleeve are separate pieces of clothing, as on the reference.
  // No triangle connects the moving biceps to a stationary rib.
  surface=3;joint=2;
  const tunic=[
    [.597,.074,.070,-.056],[.610,.078,.070,-.059],[.627,.081,.065,-.066],
    [.651,.087,.067,-.074],[.683,.094,.070,-.080],[.709,.098,.066,-.086],
    [.732,.103,.057,-.086],[.750,.102,.045,-.083],[.763,.092,.031,-.082],
    [.776,.068,.019,-.077],[.789,.041,.012,-.068],[.799,.026,.011,-.058]];
  const collarY=c=>.7688-.0102*c+.0066*(1.-c*c);
  function tunicPoint(y,a,standOff=0){
    const t=(y-.597)/.202;
    const [rx,f,b]=profile(tunic,y),c=Math.cos(a),x=rx*Math.sin(a);
    // Leave real depth in the overlapping gi lapel with a soft diagonal fold.
    const left=Math.exp(-Math.pow((x+(y-.690)*.67)/.007,2));
    const fold=.0018*Math.cos(17*a+27*y)*Math.sin(PI*t)**2+
      .0022*Math.sin(11*a+18*y)*Math.exp(-(((y-.644)/.023)**2));
    const z=(f+b)/2+((f-b)/2+fold)*c+.0033*left*Math.max(0,c)*smooth(.619,.66,y);
    const opening=smooth(.76,.799,y);
    const turn=y-.006*opening*(1+c);
    const top=smooth(.985,1,t);
    return v(x*(1-.27*top)+Math.sin(a)*standOff,turn+standOff*.66,-.023+(z+.023)*(1-.28*top)+c*standOff);
  }
  shell(exhibit?76:13,exhibit?96:22,(t,h)=>{
    const y=.597+t*.202,a=(h-.5)*2*PI,c=Math.cos(a);
    const skinBand=smooth(.77+.018*(1-c)*.50,.786+.01*(1-c)*.5,y);
    const jawShadow=1-.207*skinBand;
    let coord=[(9.5+699*h)/1024,1-(524.5+383*(1-t))/1024];
    // The small rectangular shoulder inset on the original vest atlas is
    // inside the collar. Clamp the sample as it turns towards each sleeve.
    if(c>-.18&&y>.752){
      const limit=.235-.019*smooth(.752,.789,y);
      coord[0]=(9.5+699*(.5+Math.min(limit,Math.abs(h-.5))*Math.sign(h-.5)))/1024;
    }
    const round=smooth(.766,.789,y)*smooth(.25,-.11,c);
    // Fade into a continuous strip on the upper back of the collar. Keep
    // the printed crest down on the shoulder blades.
    coord[1]=Math.min(coord[1],1-(535+12*round)/1024);
    const weight=smooth(collarY(c)-.0003,collarY(c)+.0062,y)*smooth(.95,.54,c);
    surface=3+(exhibit?weight:0);
    vertex(tunicPoint(y,a),[jawShadow,jawShadow,jawShadow],coord,[1,2,1-smooth(.603,.666,y)]);
  });
  surface=3;
  if(exhibit){
    // Cut the ribbing to the real contour of the chest and shoulder.
    // From behind, the curved hem covers the straight edge of the atlas.
    shell(16,124,(t,h)=>{
      const a=PI*2*h,c=Math.cos(a),p=collarY(c);
      const y=p+(t-.52)*(.0117-.006*smooth(.41,.98,c));
      const point=tunicPoint(y,a,.00053+.00154*Math.sin(t*PI)**.51);
      const stripe=.85+.12*Math.sin(t*PI)-.18*Math.exp(-(((t-.184)/.048)**2))+.062*Math.sin(a*42.);
      vertex(point,rgb("#343a54").map(x=>x*stripe));
    });
  }
  for(const side of [-1,1]){
    // A rolled, double-stitched neckline follows the painted wrap.
    const line=[];
    for(let i=0;i<11;i++){
      const t=i/10,y=.686+.078*t,x=side*(.003+.048*t);
      const [rx,f,b]=profile(tunic,y);
      if(Math.abs(x)>rx*.97)break;
      line.push([x,y,(f+b)/2+.5*(f-b)*Math.sqrt(1-(x/rx)**2)+.0019]);
    }
    tube(line,line.map(()=>[.0026,.0020]),"#ac4924",{sides:6,count:exhibit?22:10});
    tube(line.map(([x,y,z])=>[x+.0022*side,y,z+.0006]),line.map(()=>[.0015,.0012]),"#fc9951",{sides:6,count:exhibit?22:10});
    const upper=side<0?4:7;
    // Turn the armhole from a horizontal short sleeve to the vertical
    // armhole at the shoulder. The inside travels with the gi, the lower
    // rings follow the upper arm. The hidden edge dives under the lapel.
    const cap=[
      [0,.123,.700,-.010,.030,.004,.036,.00],
      [.04,.123,.701,-.010,.0315,.004,.037,.00],
      [.17,.120,.712,-.014,.033,.008,.039,.01],
      [.25,.119,.716,-.015,.035,.009,.040,.04],
      [.30,.118,.717,-.015,.036,.009,.041,.06],
      [.36,.117,.721,-.016,.035,.011,.041,.086],
      [.50,.111,.730,-.017,.035,.025,.044,.22],
      [.62,.104,.733,-.019,.029,.036,.047,.44],
      [.76,.091,.732,-.020,.022,.042,.050,.66],
      [.88,.075,.728,-.022,.013,.047,.048,.91],
      [1,.051,.732,-.023,.005,.044,.042,1]
    ];
    function sleeve(lo,hi,outer){
      shell(exhibit?(outer?34:10):(outer?9:3),exhibit?52:16,(t,h)=>{
        const a=(h-.5)*2*PI,l=Math.sin(a),c=Math.cos(a),f=l*side;
        const [cx,cy,cz,rx,ry,rz,blend]=profile(cap,lo+(hi-lo)*t);
        // A cubic spline can overshoot the endpoints of a joint influence.
        const w=Math.min(1,Math.max(0,blend));
        const tuck=Math.exp(-(((f+.29)/.54)**2)-(((t-.49)/.34)**2));
        const wrinkle=.0011*Math.sin(6*a+4*t)+.00175*tuck*Math.cos(13*a-5*t);
        const fold=outer?wrinkle*(.28+.72*Math.sin(t*PI))+.00145*(1-smooth(0,.16,t)):0;
        const uv=[((outer?163:461)+255*h)/1024,1-(414+76*(1-t))/1024];
        // A sloping deltoid bridges the collar and the outer cap. Lower
        // the crown inboard of the arm; leave the edge of the undershirt
        // intact so the two hems remain nested during the forward punch.
        const slope=outer?smooth(.04,.51,t)*(1-smooth(.49,1,t))*Math.max(f,0)**1.42:0;
        const shade=.974+.061*f-.23*tuck+.054*Math.sin(t*20+a)*tuck+.036*slope;
        const orange=outer?1:0;
        vertex(v(side*cx+(rx+fold*(1-w))*l,cy+(ry+fold*w)*f-.0052*slope,cz+(rz+fold)*c),[shade,shade*(1-.255*orange),shade*(1-.517*orange)],uv,[upper,2,1-w]);
      });
    }
    sleeve(0,.30,false);sleeve(.283,1,true);
    if(exhibit){
      // Turn both cuff openings under themselves. In a low camera view
      // neither the orange cap nor the undershirt is a single paper edge.
      for(const outer of [false,true]){
        const first=outer?.283:0;
        const [cx,cy,cz,rx,ry,rz,blend]=profile(cap,first);
        shell(9,56,(t,h)=>{
          const a=2*PI*(h-.5),f=Math.sin(a),c=Math.cos(a);
          const edge=outer?.00147:0;
          const k=edge-.0061*smooth(.12,1,t)+.00093*Math.sin(2*PI*t);
          const hem=.005*t*t-.00135*Math.sin(PI*t);
          const b=[upper,2,1-blend];
          const pa=v(side*cx+(rx+k)*f,cy+ry*f*side+hem,cz+(rz+k)*c);
          vertex(pa,rgb(outer?'#ce4c18':'#20223c').map(x=>x*(1.13-.68*t)),solidUV,b);
        },true);
      }
    }
  }
  surface=0;
  for(const side of [-1,1]){
    const upper=side<0?4:7,fore=upper+1,hand=upper+2;
    const mirror=pts=>pts.map(([x,y,z])=>[side*x,y,z]);
    // Front and rear radii define biceps, olecranon, brachioradialis and radial styloid separately.
    const rows=[
     [.727,.119,-.016,.024,.031],[.712,.120,-.015,.025,.033],[.696,.124,-.011,.028,.036],
     [.676,.128,-.007,.030,.038],[.660,.130,-.004,.026,.031],[.650,.131,-.004,.021,.024],
     [.641,.137,-.001,.025,.028],[.627,.144,.002,.029,.035],[.609,.152,.006,.030,.034],
     [.588,.160,.010,.025,.029],[.569,.169,.012,.019,.023],[.550,.175,.013,.015,.018],[.541,.176,.013,.014,.016]
    ].reverse();
    shell(exhibit?50:12,exhibit?38:11,(t,h)=>{
      const y=rows[0][0]+t*(rows.at(-1)[0]-rows[0][0]), [cx,cz,rx,rz]=profile(rows,y);
      const a=(h-.5)*2*PI,bicep=Math.exp(-( ((y-.682)/.019)**2 )),tricep=Math.exp(-( ((y-.681)/.032)**2 ));
      const forearm=Math.exp(-( ((y-.620)/.026)**2 )),f=Math.cos(a),l=Math.sin(a)*side;
      const line=bicep*Math.exp(-( ((l-.53)/.22)**2 ))*Math.max(0,f);
      const p=v(side*cx+rx*Math.sin(a)*(1+.055*forearm),y,cz+rz*f+
        .005*bicep*Math.max(0,f)**2+.003*forearm*Math.max(0,f*l)-.004*tricep*Math.max(0,-f)**2-.0016*line);
      vertex(p,white,[(736.5+270*(side<0?1-h:h))/1024,1-(524.5+374*(1-t))/1024],[upper,fore,smooth(.637,.666,y)]);
    });
    joint=fore;
    const cuff=mirror([[.165,.577,.011],[.166,.575,.011],[.170,.566,.012],[.174,.552,.013],[.175,.549,.013]]);
    tube(cuff,[[.024,.021],[.027,.024],[.025,.021],[.022,.019],[.020,.018]],(t,a)=>{
      const crease=.5+.5*Math.cos(t*PI*7+.8*Math.sin(a*2));
      return new T.Color(band).lerp(new T.Color("#43557a"),.44*crease).toArray();
    },{sides:exhibit?28:10,count:exhibit?17:4});
    joint=hand;
    // Thumb side is forward in the bind pose. Four knuckles step down toward
    // the little finger; each proximal phalanx turns at its own joint.
    const pos=(out,down,front)=>[side*(.175+out),.548-down,.013+front];
    tube([pos(0,0,0),pos(.002,.010,0),pos(.004,.024,0),pos(.003,.030,0)],
      [[.014,.013],[.018,.016],[.020,.016],[.017,.013]],skin,{ref:[0,0,1],sides:exhibit?24:9});
    for(let finger=0;finger<4;finger++){
      const z=.015-finger*.0094,short=finger*.0014,r=.0057-finger*.00038;
      tube([pos(.008,.017,z),pos(.013,.028-short,z),pos(.009,.036-short,z),pos(-.001,.036-short,z),pos(-.006,.030-short,z)],
        [[r*.88,r],[r*1.13,r],[r,r*.95],[r*.82,r*.87],[r*.49,r*.60]],light,{ref:[0,0,1],sides:exhibit?12:6});
    }
    tube([pos(-.002,.012,.014),pos(-.007,.017,.021),pos(-.012,.024,.017),pos(-.012,.028,.007),pos(-.009,.029,.001)],
      [[.008,.007],[.008,.007],[.0072,.0068],[.006,.0059],[.0032,.0042]],skin,{ref:[1,0,0],sides:exhibit?14:6});
    if(exhibit)oval(pos(-.014,.027,.005),[.0015,.0034,.0043],"#eec2a0",hand);
  }
  // Wrap a bank of narrow tension folds around both sides of the belt.
  if(exhibit){
    const {sin,cos,exp}=Math;
    surface=3;joint=1;
    const dye=(hex,k)=>rgb(hex).map(c=>c*k);
    const loop=(fn,r,ink,bone=1)=>{
      const count=62,pts=Array.from({length:count+1},(_,j)=>fn(j/count*2*PI));
      tube(pts,pts.map(()=>[r,r]),ink,{ref:[0,1,0],count:count+2,sides:8,weights:(t,p)=>typeof bone==='number'?[bone,bone,1]:bone(t,p)});
    };
    const wrapPoint=(t,a,offset=0)=>{
      const f=cos(a),l=sin(a),w=.0007*sin(35*t+2*f+.55*l)+.00084*cos(27*t-4*l)+.00043*sin(62*t+5*l);
      const crown=.00132*cos(t*PI*2)+.0019*exp(-(((t-.055)/.041)**2))+.0016*exp(-(((t-.94)/.042)**2));
      const r=.0815+.0029*t+w+crown+offset,m=.0663+.0022*t+crown+w+offset;
      return [r*l,.583+.043*t-.0045*f+.0027*l+.0014*sin(a*3-3*t),.002+m*f+.0051*Math.max(0,f)**6-.003*Math.max(0,-f)**7];
    };
    shell(40,108,(t,h)=>{
      const a=2*PI*h,k=.786+.13*cos(34*t-4*sin(a))+.074*sin(51*t+6*cos(a))+.044*sin(a*7+t*18);
      vertex(vec(wrapPoint(t,a)),dye("#2b365f",k));
    });
    for(const [t,r,col] of [[.015,.0026,"#20233e"],[.055,.00064,"#42486b"],[.27,.00052,"#1e243c"],[.936,.0009,"#414b6e"],[.993,.0027,"#1a2037"]]){
      loop(a=>wrapPoint(t,a,.00023),r,col);
    }
    // The hanging ends have turned edges. A little taper towards their
    // roots lets them tuck into a compact knot, clear of both legs.
    for(const side of [-1,1]){
      const coords=(t,u,reverse=0)=>{
        const x=side*(.0084+.028*t+.004*sin(t*4)+(.0092+.006*t)*u);
        const y=.601-t*(.143+.01*side)+u*.0039*t;
        const z=.083+.008*t+.0094*sin(3*t-.7*side)+.0024*cos(u*5+2*t)-u*u*.0029+reverse;
        return [x,y,z];
      };
      const sashInk=(t,u)=>dye('#272d53',.87+.16*cos(u*4+t*2.2)-.31*exp(-((t/.19)**2)));
      // A closed elliptical cross-section turns the highlight over the edge.
      shell(29,32,(t,h)=>{
        const a=h*PI*2,u=sin(a);
        vertex(vec(coords(t,u,.0024*cos(a))),sashInk(t,u));
      },side>0);
      const seam=(fn,r,col)=>{
        const pts=Array.from({length:16},(_,n)=>fn(n/15));
        tube(pts,pts.map(()=>[r,r]),col,{ref:[0,0,1],sides:7,count:27});
      };
      for(const u of [-.84,.84])seam(t=>coords(t,u,.0014),.00053,'#484767');
      seam(t=>coords(1,t*2-1),.00245,'#1e213d');
      seam(t=>coords(.978,t*2-1,.0023),.00054,'#45496e');
    }
    oval([0,.601,.079],[.017,.014,.014],"#212849");
    for(let j=-1;j<=1;j++){
      const pts=[[j*.0048-.004,.587,.081],[j*.005,.597,.092],[j*.005+.003,.608,.091],[j*.005+.005,.615,.076]];
      tube(pts,pts.map(()=>[.0037,.0046]),j?'#2d3255':'#323a5e',{ref:[1,0,0],sides:10});
    }
  }
  const extras=[];
  if(exhibit){
    surface=3;
    // Join boots, trousers and the belt ends to the same material and
    // skeleton. Preserve the circular normals of each separate welt.
    function sew(shape,origin,size,dye,gloss,bone){
      const start=P.length/3,{position,normal,tint}=shape.attributes;
      const color=new T.Color(dye),point=v(),tmp=[1,1,1];
      for(let i=0;i<position.count;i++){
        point.fromBufferAttribute(position,i).multiply(size).add(origin);
        const [b,j,w]=typeof bone==='function'?bone(point.x,point.y,point.z):[bone,bone,1];
        const a=Math.min(1,Math.max(0,w)),k=tint?.getX(i)??1;
        tmp[0]=color.r*k;tmp[1]=color.g*k;tmp[2]=color.b*k;
        vertex(point.multiplyScalar(.001),tmp,solidUV,[b,j,a]);
      }
      for(const k of shape.index.array)faces.push(k+start);
      extras.push([start,normal.array]);shape.dispose();
    }
    cutCostume(T,3,study.anchors,study.height,{sew,v,...patternTools(T,sew,true)});
  }
  // Keep the jaw rooted at the collar. Widen the cheekbones and temporal
  // plane with the hair roots so side locks continue to meet the ear.
  for(let i=0;i<F.length;i++){
    if(I[i*4]!==3)continue;
    const j=3*i,u=smooth(.794,.823,P[j+1]/study.height);
    P[j]*=1+.142*u;P[j+2]*=1+.096*u;
    P[j+1]+=(P[j+1]-.798*study.height)*.070*u;
  }
  // The hand, thumb and fingernails grow together away from the
  // wrist. The turned-back wristband still meets the base of the palm.
  if(exhibit)for(let i=0;i<F.length;i++){
    const b=I[4*i];if(b!==6&&b!==9)continue;
    const j=i*3,anchor=study.anchors[b],d=(anchor.y-P[j+1])/study.height;
    const size=1+.273*smooth(-.005,.016,d);
    P[j]=anchor.x+(P[j]-anchor.x)*size;
    P[j+2]=anchor.z+(P[j+2]-anchor.z)*size;
    P[j+1]=anchor.y+(P[j+1]-anchor.y)*1.238;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute("position",new T.Float32BufferAttribute(P,3));
  geometry.setAttribute("uv",new T.Float32BufferAttribute(U,2));
  geometry.setAttribute("fighterSurface",new T.Float32BufferAttribute(F,1));
  geometry.setAttribute("color",new T.Float32BufferAttribute(C,3));
  geometry.setAttribute("skinIndex",new T.Uint8BufferAttribute(I,4));
  geometry.setAttribute("skinWeight",new T.Float32BufferAttribute(W,4));
  geometry.setIndex(faces);geometry.computeVertexNormals();
  const normals=geometry.attributes.normal;
  for(const [start,data] of extras)normals.array.set(data,start*3);
  for(const [a,b] of seams){
    const n=v().fromBufferAttribute(normals,a).add(v().fromBufferAttribute(normals,b)).normalize();
    normals.setXYZ(a,n.x,n.y,n.z);normals.setXYZ(b,n.x,n.y,n.z);
  }
  geometry.computeBoundingSphere();geometry.userData.sharedStudy=true;
  if(exhibit)return {geometry,map,height:study.height,full:true};
  // Retain the field figure's belt and legs. Apply this cut only after the new
  // geometry and its fixed atlas have both loaded successfully.
  const body=study.geometry,idx=body.index.array,rest=body.attributes.studyRest,si=body.attributes.skinIndex;
  const keep=[];
  for(let j=0;j<idx.length;j+=3){
    let y=0,arm=0;
    for(let k=j;k<j+3;k++){y+=rest.getY(idx[k])/3;const b=si.getX(idx[k]);if(b>=4&&b<=9)arm++;}
    if(y>.604||arm>=2)continue;
    keep.push(idx[j],idx[j+1],idx[j+2]);
  }
  body.setIndex(keep);
  return {geometry,map,height:study.height};
}
export function mountFighter(T,sculpt,rig){
  const m=new T.MeshStandardMaterial({map:sculpt.map,vertexColors:true,roughness:.83,metalness:0,side:T.DoubleSide});
  m.userData.studyFigure=true;m.userData.expression=expression(T);
  m.customProgramCacheKey=()=>"martial-head-"+sculpt.height;
  m.userData.impactUniform={value:0};
  m.userData.fieldContact={value:new T.Vector3(0,1,0)};
  m.onBeforeCompile=shader=>{
    shader.vertexShader="attribute float fighterSurface;varying float fighterFinish;varying vec3 fighterNormal;\n"+shader.vertexShader.replace("#include <project_vertex>",
      "#include <project_vertex>\nfighterFinish=fighterSurface;fighterNormal=inverseTransformDirection(normalize(transformedNormal),viewMatrix);");
    shader.fragmentShader="varying float fighterFinish;varying vec3 fighterNormal;\n"+shader.fragmentShader.replace("#include <tonemapping_fragment>",`
      vec3 n=normalize(fighterNormal);float lift=smoothstep(-.53,.80,dot(n,normalize(vec3(-.46,.73,.45))));
      vec3 wrap=mix(vec3(.68,.68,.77),vec3(1.06,1.025,1.),lift);
      vec3 pigment=mix(diffuseColor.rgb,vec3(.592,.288,.169),clamp(fighterFinish-3.,0.,1.));
      vec3 brushed=pigment*wrap;
      float hair=1.-step(.45,abs(fighterFinish-2.));
      brushed+=hair*vec3(.021,.026,.044)*pow(max(0.,dot(n,normalize(vec3(.24,.70,-.65)))),4.);
      float sideLight=pow(1.-abs(clamp(dot(normal,normalize(vViewPosition)),-1.,1.)),3.);
      brushed+=hair*vec3(.027,.034,.057)*sideLight*smoothstep(-.37,.69,n.y+.5*n.x);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,brushed,.76+.24*max(0.,fighterFinish-3.));
      vec3 dyeBeforeCast=gl_FragColor.rgb;
      #include <tonemapping_fragment>`);
    mountInk(shader,m,3,sculpt.height);
    bindImpact(shader,m);
    // The core can burn white while black hair and facial ink stay readable.
    // Retain the moving rim on a turning surface, including on the far hand.
    shader.fragmentShader=shader.fragmentShader.replace("#include <tonemapping_fragment>",`
      float rim=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.);
      float clothResponse=step(2.5,fighterFinish);
      float response=mix(mix(.30,.52,clothResponse),.09,hair)+(.13+.09*hair)*rim;
      gl_FragColor.rgb=mix(dyeBeforeCast,gl_FragColor.rgb,response);
      #include <tonemapping_fragment>`);

  };
  const mesh=new T.SkinnedMesh(sculpt.geometry,m);mesh.name="悟空 · 固定五官与拳架";
  mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;
  if(rig)mesh.bind(rig,new T.Matrix4());return mesh;
}
