import {castMesh,clamp,mix,sections} from "./cast-mesh.mjs?v=solstice1";
import {sculptFace} from "./cast-faces.mjs?v=solstice1";
import {bindLitSurface} from "./surface-impact.mjs?v=ink67b320cbdbc4";

const cuts={
  0:{h:2.43,waist:.505,shoulder:.757,jaw:.797,head:.15,r:.069,d:.067,width:.107,leg:.066,skin:0xf5bc90,coat:0xe07a32,trouser:0xd87b35,trim:0x303443,boot:0x30374a},
  2:{h:2.57,waist:.529,shoulder:.785,jaw:.817,head:.136,r:.061,d:.061,width:.104,leg:.060,skin:0xf0c6b7,coat:0x353446,trouser:0x353446,trim:0x454255,boot:0x322c3a},
  3:{h:2.52,waist:.485,shoulder:.738,jaw:.771,head:.147,r:.071,d:.068,width:.132,leg:.075,skin:0xe4a177,coat:0xec8136,trouser:0xe48535,trim:0x34477d,boot:0x324571},
  4:{h:2.47,waist:.506,shoulder:.747,jaw:.780,head:.164,r:.071,d:.065,width:.103,leg:.063,skin:0xeab491,coat:0xbc393a,trouser:0x516a8d,trim:0xa93639,boot:0xbb884f},
  5:{h:1.70,waist:.426,shoulder:.624,jaw:.658,head:.264,r:.122,d:.102,width:.105,leg:.064,skin:0xf4c9aa,coat:0x384c77,trouser:0x727582,trim:0xb94447,boot:0xb64b42}
};
const tau=Math.PI*2;
const shade=(a,b,t)=>[a,b,clamp(t)];
export function sculptStudy(T,id,detail){
  const s=cuts[id];if(!s)return null;
  const g=castMesh(T,s.h,detail),{vec,loft,oval,patch,tube,grid,point}=g;
  const child=id===5,gi=id===3,open=id===4,teacher=id===2,ninja=id===0;
  const w=s.waist,S=s.shoulder,shoulder=s.width,hip=s.leg*.72,knee=w*.495,ankle=child?.077:gi?.105:.068;
  const elbow=S-(child?.096:.133),wrist=elbow-(child?.109:.129);
  const armX=(side,y)=>side*sections([[wrist,.160],[elbow,.135],[S,shoulder*.92]],y)[0];
  const legX=(side,y)=>side*sections([[0,s.leg*1.38],[knee,s.leg*1.17],[w*.93,hip]],y)[0];
  const joints=[[0,w,0],[0,w-.012,0],[0,S-.077,.002],[0,s.jaw+.040,0]];
  for(const side of [-1,1])joints.push([armX(side,S),S,.001],[armX(side,elbow),elbow,-.003],[armX(side,wrist),wrist,.009]);
  for(const side of [-1,1])joints.push([side*hip,w*.92,0],[legX(side,knee),knee,.008],[legX(side,ankle),ankle,0]);
  const anchors=joints.map(p=>vec(...p).multiplyScalar(s.h));
  const torso=[
    [w-.044,.079,.051,0,-.002],[w-.036,.087,.056],[w-.012,.084,.055],[w+.030,.079,.051],
    [mix(w,S,.38),gi?.098:.087,gi?.065:.054],[mix(w,S,.61),shoulder*.99,gi?.075:.061],
    [mix(w,S,.78),shoulder*1.09,gi?.076:.060],[S-.015,shoulder*1.04,.051],[S+.006,shoulder*.72,.042],[S+.013,.039,.031]
  ];
  function coreBind(y){return shade(1,2,(y-w-.006)/(.66*(S-w)));}
  function chest(x,y,z=.002){const [rx,rz]=sections(torso,y);return vec(x,y,rz*Math.sqrt(Math.max(.025,1-(x/rx)**2))+z);}
  function ribLine(points,r,col,mat=0){tube(points.map(p=>chest(...p)),r,col,coreBind,mat);}
  function fabric(p,a,v){const f=.5+.5*Math.sin(7*a+v*5)*Math.sin(3*a-v*8);const bias=.0016*Math.sin(5*a+v*8);p.x+=Math.sin(a)*bias;p.z+=Math.cos(a)*bias;return .95+.055*f;}
  // Cut all front, rear and yoke panels on ONE contour. Adjacent panels
  // share the same position and their height-dependent skin weights.
  const yoke=mix(w,S,.62),ringY=[...new Set([...torso.map(row=>row[0]),yoke])].sort((a,b)=>a-b);
  const openRows=gi?[[w-.044,0],[w+.010,0],[S-.101,.010],[S-.055,.037],[S+.013,.053]]:
    child?[[w-.044,.014],[w+.016,.012],[S-.104,.009],[S-.037,.039],[S+.013,.038]]:
    [[w-.044,.044],[w+.014,.042],[S-.101,.038],[S-.030,.059],[S+.013,.041]];
  function radius(y){return sections(torso,y);}
  function cutAngle(y){const [rx]=radius(y);return Math.asin(Math.min(.95,sections(openRows,y)[0]/rx));}
  function bodyPanel(ys,lo,hi,ink,finish){
    grid(detail?40:22,ys.length-1,(u,v,i,j)=>{
      const y=ys[j],[rx,rz]=radius(y),a=mix(lo(y),hi(y),u),wave=(.0007*Math.cos(9*a+y*30)+.0007*Math.sin(6*a-y*29))*(1-.65*Math.max(0,Math.cos(a)));
      point(vec((rx+wave)*Math.sin(a),y,(rz+wave)*Math.cos(a)),ink,coreBind(y),finish,.976+.024*Math.cos(6*a+y*13));
    });
  }
  if(ninja){
    bodyPanel(ringY.filter(y=>y<=yoke),()=>0,()=>tau,s.coat,0);
    bodyPanel(ringY.filter(y=>y>=yoke),()=>0,()=>tau,s.trim,0);
  }else if(teacher){bodyPanel(ringY,()=>0,()=>tau,s.coat,0);}
  else{
    bodyPanel(ringY,cutAngle,y=>tau-cutAngle(y),s.coat,0);
    bodyPanel(ringY,y=>-cutAngle(y),cutAngle,open?s.skin:child?0xe7dfd1:s.trim,open?1:0);
  }
  loft([[S-.017,.044,.037],[S+.022,.038,.034],[s.jaw+.021,.029,.032]],s.skin,2,1);
  if(ninja){
    const y0=mix(w,S,.52);

    loft([[S-.006,.053,.043],[S+.008,.057,.047],[s.jaw+.003,.048,.043],[s.jaw+.010,.045,.041]],0x373c48,2);
    ribLine([[0,w-.036,.006],[0,w+.034,.006],[0,y0,.009],[0,S-.027,.011],[0,S+.009,.010]],.0028,0x4a3a38);
    for(const side of [-1,1]){
      ribLine([[side*.064,w+.047],[side*.049,w+.029],[side*.037,w+.010]],.0027,0x473e40);
      ribLine([[side*.060,y0-.004],[side*.086,y0+.012],[side*.096,y0+.032]],.0020,0xc3b6a1);
    }
    oval([.003,S-.013,.064],[.0036,.009,.003],0xa8b1af,2,4,10,6);
  }
  if(teacher){
    loft([[S-.014,.070,.048],[S+.016,.071,.052],[s.jaw+.025,.060,.049],[s.jaw+.040,.055,.047]],0x403c51,2,0,30,fabric);
    ribLine([[-.065,w-.034],[-.033,w+.018],[.013,S-.105],[.050,S-.031],[.044,S+.001]],.0019,0x565166);
    for(const side of [-1,1])ribLine([[side*.075,w+.037],[side*.057,w+.018],[side*.046,w+.001]],.0020,0x282736);
  }
  if(gi||open||child){
    const collar=gi?.014:.009;

    for(const side of [-1,1]){
      const ys=[w-.034,w+.018,mix(w,S,.40),mix(w,S,.63),S-.018,S+.009];
      const seam=ys.map(y=>chest(side*sections(openRows,y)[0],y,.0022));
      tube(seam,collar*.28,gi?0xc4672f:open?0x972d38:0x354563,coreBind);
      if(child||gi){
        const line=child?[[.037,S+.008],[.064,S-.018],[.047,S-.040],[.051,S-.049],[.012,S-.098]]:
          [[.043,S+.009],[.057,S-.016],[.034,S-.058],[.010,S-.105]];
        const points=line.map(([x,y])=>chest(side*x,y,.012));tube(points,gi?.0040:.0032,gi?0xf19a48:0x5b6b8b,2);
      }
    }
    if(open){
      for(const side of [-1,1])for(const off of [0,.026])ribLine([[side*.009,w+.103+off],[side*.037,w+.105+off],[side*.049,w+.109+off]],.0012,0xcc9a7c);
      ribLine([[-.040,S-.094],[-.013,S-.130],[.029,S-.169]],.00175,0xc18c78);
      ribLine([[.036,S-.095],[.011,S-.130],[-.027,S-.160]],.00175,0xc18c78);
      for(let j=0;j<3;j++){const y=w+.025+j*.050;const v=chest(.047,y,.011);oval(v.toArray(),[.0045,.0045,.002],0xc6a35e,2,4,9,5);}
    }
    if(child){
      for(const side of [-1,1]){
        const v=chest(side*.023,S-.032,.021);
        oval(v.toArray(),[.023,.016,.008],s.trim,2,0,12,7,side*.25);
      }
      oval(chest(0,S-.032,.032).toArray(),[.009,.010,.007],0x97343c,2);
      for(let k=0;k<2;k++)oval(chest(-.010,w+.009+k*.038,.012).toArray(),[.005,.006,.0026],0xa98d5c,2,4,10,5);
    }
    if(gi){
      for(const side of [-1,1]){
        const v=chest(side*.081,S-.056,.011);
        if(side<0){
          oval(v.toArray(),[.021,.022,.004],0xeadfbd,2,0,20,8);
          const strokes=[[[-.78,.27],[-.86,-.04]],[[-.53,.74],[-.54,-.70]],[[-.34,.29],[-.24,.08]],[[-.20,.62],[.71,.62]],[[.17,.59],[.02,.09]],[[-.16,.34],[.52,.34],[.44,.09]],[[-.22,.08],[.77,.08]],[[-.14,-.12],[-.14,-.65]], [[-.12,-.13],[.59,-.13],[.59,-.65],[-.13,-.65]]];
          for(const stroke of strokes)tube(stroke.map(([x,y])=>[v.x+x*.019,v.y+y*.021,v.z+.0057]),.00105,0x322c32,2,0,5);
        }
      }
      loft([[w-.016,.090,.062],[w+.022,.089,.063],[w+.038,.084,.058]],s.trim,1);
      for(let i=0;i<3;i++)ribLine([[-.06,w-.008+i*.012,.011],[0,w-.006+i*.012,.013],[.06,w-.001+i*.012,.011]],.0019,0x4d6698);
    }
  }
  for(const side of [-1,1]){
    const shoulderBone=side<0?4:7,fore=shoulderBone+1,hand=shoulderBone+2;
    const top=side<0?10:13,shin=top+1,shoe=top+2;
    const armBind=y=>shade(fore,shoulderBone,(y-elbow+.024)/.054);
    const legBind=y=>shade(shin,top,(y-knee+.032)/.072);
    const ringArm=(y,xr,zr,z=0)=>[y,xr,zr,armX(side,y),z];
    const ringLeg=(y,xr,zr,z=0)=>[y,xr,zr,legX(side,y),z];
    const bare=open||gi;
    const armShape=[ringArm(wrist-.004,.020,.020,.009),ringArm(wrist+.023,.024,.023,.008),
      ringArm(elbow-.042,gi?.037:.030,.031,.001),ringArm(elbow-.009,.027,.028,-.002),
      ringArm(elbow+.024,gi?.040:.032,.034,.002),ringArm(S-.034,gi?.045:.034,gi?.047:.037),
      ringArm(S-.006,gi?.043:.035,.038),ringArm(S+.011,.020,.024)];
    function sleeve(start,end,colour,kind){
      const levels=[start,...armShape.map(row=>row[0]).filter(y=>y>start&&y<end),end];
      const rows=levels.map(y=>[y,...sections(armShape,y)]);
      loft(rows,colour,armBind,kind,detail?24:14,kind===1?null:fabric);
    }
    if(ninja){
      sleeve(wrist-.004,elbow-.025,s.trim,0);sleeve(elbow-.025,S-.057,s.coat,0);sleeve(S-.057,S+.011,s.trim,0);
      if(side<0){const x=armX(side,S-.037);oval([x+side*.023,S-.038,.027],[.006,.013,.012],0xb34937,shoulderBone,0,14,7);}
    }else if(gi){
      sleeve(wrist-.004,S-.040,s.skin,1);sleeve(S-.040,S+.011,s.coat,0);
    }else sleeve(wrist-.004,S+.011,bare?s.skin:s.coat,bare?1:0);
    if(!teacher){
      const width=gi?.052:child?.034:.036;
      oval([armX(side,S)*.99,S-.013,.001],[width*.99,.038,width*.99],gi?s.coat:ninja?s.trim:open?s.skin:s.coat,
        shade(2,shoulderBone,.78),open?1:0,detail?22:12,detail?12:8);
    }
    if(gi){
      loft([ringArm(S-.046,.041,.044),ringArm(S-.035,.049,.052),ringArm(S-.010,.056,.046),ringArm(S+.007,.024,.027)],s.coat,shoulderBone,0,25,fabric);
      loft([ringArm(wrist-.004,.025,.025,.011),ringArm(wrist+.033,.030,.029,.010)],s.trim,fore);
    }
    const hx=armX(side,wrist),hy=wrist-.021,hz=.012;
    oval([hx,hy,hz],[.023,child?.029:.034,.0145],s.skin,hand,1);
    for(let j=0;j<4;j++){
      const fx=hx+(j-1.5)*.0094,base=hy-.014,reach=[.028,.033,.031,.025][j]*(child?.82:1);
      g.curlAt(p=>vec(0,Math.max(0,base-p.y)*.48,Math.max(0,base-p.y)*.51));
      tube([[fx,base,hz],[fx+side*.0015,base-reach*.43,hz+.002],[fx+side*.0010,base-reach*.79,hz+.006],[fx-side*.001,base-reach,hz+.013]], [.0059,.0051,.0049,.0026],s.skin,hand,1,detail?9:6);
      g.curlAt(null);
    }
    tube([[hx-side*.015,hy+.006,hz],[hx-side*.025,hy-.004,hz+.008],[hx-side*.026,hy-.018,hz+.014],[hx-side*.019,hy-.024,hz+.017]],[.010,.008,.0057,.0036],s.skin,hand,1,detail?10:7);
    const hem=open||child?knee-.004:gi?ankle+.048:ninja?ankle+.084:ankle+.014;
    if(open||child){
      loft([ringLeg(ankle-.006,.024,.027),ringLeg(ankle+.048,.030,.032),
        ringLeg(knee-.071,.036,.038),ringLeg(hem+.006,.034,.035,.005)],s.skin,legBind,1);
    }
    const wide=gi?.079:child?.058:.061,lower=gi?.043:ninja?.044:child?.043:open?.046:.034;
    loft([ringLeg(hem-.004,lower,.038),ringLeg(hem+.006,lower+.006,.045),
      ringLeg(mix(hem,w,.22),wide*.81,wide*.83),ringLeg(mix(hem,w,.47),wide*.89,wide*.94,.006),
      ringLeg(Math.min(mix(hem,w,.72),w-.113),wide*.99,wide*.98),ringLeg(w-.106,wide,wide*.98)],
      s.trouser,legBind,0,detail?28:16,fabric);
    // Join the crotch to each thigh. Above the fork the two patches are the
    // left and right halves of a single pelvis with the same waist perimeter.
    const fork=w-.106,join=w+.002,shapes=detail?28:17;
    grid(shapes,8,(u,v)=>{
      const a=u*tau,c=Math.cos(a),sn=Math.sin(a),blend=v*v*(3-2*v);
      const bx=side*(Math.abs(legX(side,fork))+wide*sn),tx=side*.086*Math.max(0,sn);
      const upperDepth=.061*c,lowerDepth=wide*.98*c;
      const y=mix(fork,join,v)+.011*Math.max(0,-sn)*Math.sin(v*Math.PI);
      point(vec(mix(bx,tx,blend),y,mix(lowerDepth,upperDepth,blend)),s.trouser,shade(top,1,blend),0,.945+.045*Math.max(0,c));
    },side<0,true);
    if(detail){
      for(const [y0,y1,offset,ink] of [[hem+.022,mix(hem,w,.33),.62,.78],[mix(hem,w,.37),mix(hem,w,.72),-.63,.83]]){
        const radius=wide*.82;const crease=[];
        for(let j=0;j<=5;j++){const v=j/5,y=mix(y0,y1,v),u=offset+.12*Math.sin(Math.PI*v);
          crease.push([legX(side,y)+u*radius,y,.81*radius*Math.sqrt(1-u*u)]);}
        const colour=new T.Color(s.trouser).multiplyScalar(ink).getHex();
        tube(crease,[.0003,.0011,.0014,.0012,.0008,.0002],colour,legBind,0,5);
      }
    }
    if(open||child){
      const cuff=child?0x858595:0xc1cbd3;
      loft([ringLeg(hem-.010,lower+.005,.043),ringLeg(hem+.014,lower+.008,.047)],cuff,legBind);
    }
    const sx=legX(side,ankle),closed=teacher||gi||child;
    if(ninja||gi||child){
      const high=ninja?hem-.004:gi?hem+.014:ankle+.067;
      loft([ringLeg(ankle-.015,.024,.029),ringLeg(high-.008,.035,.039),ringLeg(high,.031,.034)],gi?s.boot:child?0xe6dcc9:0xc4ad90,shin);
      if(detail)for(let j=0;j<(ninja?5:3);j++){
        const y=mix(ankle+.008,high-.009,j/(ninja?5:3)),r=mix(.028,.035,(y-ankle)/(high-ankle)),x=legX(side,y);
        tube([[x-r*.86,y,.016],[x-r*.40,y+.003,r*.88],[x+r*.40,y+.007,r*.86],[x+r*.88,y+.008,.014]],.00175,gi?0xc76843:child?0x9898a3:0x938476,shin,0,5);
      }
    }
    const fw=child?.045:.034,fl=child?.076:.066,heel=child?.029:.027;
    loft([[.003,fw*.83,fl*.91,sx,.021],[.007,fw,fl,sx,.021],[.017,fw*1.02,fl,sx,.022],[.023,fw*.96,fl*.99,sx,.021]],child?0xe5dccc:open?0x9a7049:0x292d39,shoe,0,detail?26:16);
    loft([[.019,fw*.96,fl*.97,sx,.020],[.034,fw*.97,fl*.91,sx,.022],[.044,fw*.88,fl*.74,sx,.015],[ankle-.003,fw*.70,heel*1.3,sx,0],[ankle+.007,fw*.62,heel*1.05,sx,.001]],closed?s.boot:s.skin,shoe,closed?0:1,detail?26:16);
    if(ninja||open){
      const topZ=.033;for(const direction of [-1,1]){
        tube([[sx+direction*fw*.95,.029,topZ-.014],[sx+direction*fw*.65,.042,topZ+.006],[sx,.047,topZ+.020]],open?.0045:.011,s.boot,shoe,0,8);
      }
      if(ninja)loft([[ankle-.021,.027,.032,sx,0],[ankle+.009,.027,.031,sx,0]],s.boot,shoe);
    }
    if(child||gi)for(let i=0;i<3;i++)tube([[sx-fw*.53,.042+i*.004,.047-i*.008],[sx,.048+i*.005,.043-i*.008],[sx+fw*.51,.043+i*.005,.043-i*.008]],.0025,child?0xeadac3:0xd6ad55,shoe,0,6);
  }
  if(ninja){
    oval([.073,w-.020,-.051],[.024,.038,.020],0x5c574d,1);
    loft([[w-.020,.088,.061],[w-.007,.090,.061]],0x504c49,1);
  }
  sculptFace(g,id,s.jaw,s.head,s.r,s.d);
  return {id,height:s.h,geometry:g.bake(),anchors};
}
export function castMaterial(T){
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.79,metalness:.025,side:T.DoubleSide});
  m.userData.studyFigure=true;m.userData.studySun={value:new T.Vector3(-.37,.75,.51)};m.userData.impactUniform={value:0};m.userData.fieldContact={value:new T.Vector3(0,1,0)};
  m.customProgramCacheKey=()=>"sculpted-cast-v1";
  m.onBeforeCompile=s=>{
    const u=m.userData;s.uniforms.atelierSun=u.studySun;s.uniforms.hitLight=u.impactUniform;s.uniforms.hitVector=u.fieldContact;
    s.vertexShader="attribute float castFinish;varying float finishKind;varying vec3 actorNormal,viewNormal;\n"+s.vertexShader.replace("#include <project_vertex>","#include <project_vertex>\nfinishKind=castFinish;actorNormal=normalize(mat3(modelMatrix)*objectNormal);viewNormal=normalize(normalMatrix*objectNormal);");
    s.fragmentShader="uniform vec3 atelierSun,hitVector;uniform float hitLight;varying float finishKind;varying vec3 actorNormal,viewNormal;\n"+s.fragmentShader.replace("#include <tonemapping_fragment>",`
      vec3 N=normalize(actorNormal),V=normalize(viewNormal),key=normalize(atelierSun);
      float nl=dot(N,key);float tone=smoothstep(-.23,.23,nl);
      vec3 graphic=diffuseColor.rgb*mix(vec3(.53,.55,.69),vec3(1.12,1.06,1.0),tone);
      float skin=1.-smoothstep(.05,.42,abs(finishKind-1.));
      graphic+=diffuseColor.rgb*skin*vec3(.13,.026,.013)*(1.-abs(tone*2.-1.));
      float finishGlint=smoothstep(.5,.98,dot(N,normalize(key+vec3(.15,.22,.85))));
      float rim=pow(1.-abs(V.z),3.)*smoothstep(-.3,.52,dot(N,vec3(-.65,.49,-.45)));
      gl_FragColor.rgb=mix(gl_FragColor.rgb,graphic,.68)+vec3(.42,.51,.68)*rim*.039;
      gl_FragColor.rgb+=vec3(1.,.91,.79)*pow(finishGlint,finishKind>2.8?11.:5.)*(finishKind>3.5?.094:finishKind>2.8?.040:finishKind>1.6?.012:.006);
      gl_FragColor.rgb+=hitLight*smoothstep(-.2,.8,dot(N,normalize(hitVector)))*(vec3(.08,.046,.031)+sqrt(diffuseColor.rgb)*vec3(.41,.27,.15));
      #include <tonemapping_fragment>`);
    if(u.spellField)bindLitSurface(s,u.spellField,"study");
  };return m;
}
