import {articulate} from "./river-figure.mjs?v=gloaming1";
import {footballGeometry} from "./guest-props.mjs?v=overture3";

export function guestFigure(T,id,team,ground,showroom=false,poseOnly=false){
  const child=id===5,root=new T.Group(),body=new T.Group(),hip=new T.Group(),head=new T.Group();
  root.add(body);body.add(hip);hip.add(head);
  const scale=child?.76:1.04;
  body.scale.setScalar(scale);hip.position.y=.82;head.position.set(0,child?.87:.90,.008);
  const materials=new Map(),v=(x,y,z)=>new T.Vector3(x,y,z);
  function material(color){
    if(!materials.has(color))materials.set(color,new T.MeshStandardMaterial({color,roughness:.64}));return materials.get(color);
  }
  function part(parent,g,tint,kind=1,gloss=.17){
    g.userData.figureFinish=kind;g.userData.fieldGloss=gloss;
    const m=new T.Mesh(g,material(tint));parent.add(m);return m;
  }
  function oval(parent,pos,size,color,kind=1,gloss=.17){
    const m=part(parent,new T.SphereGeometry(1,showroom?28:18,showroom?17:11),color,kind,gloss);m.position.set(...pos);m.scale.set(...size);return m;
  }
  function pipe(parent,path,radius,color,kind=1,gloss=.17){
    const curve=new T.CatmullRomCurve3(path.map(p=>v(...p)));
    return part(parent,new T.TubeGeometry(curve,Math.max(6,path.length*(showroom?3:2)),radius,showroom?7:5,false),color,kind,gloss);
  }
  // Profiles are drawn around the front axis. Optional dye follows the skin through animation.
  function profile(parent,rows,color,kind=1,dye=null,gloss=.18,steps=showroom?48:30){
    if(parent===head&&!child){
      // Resample both radial sections and their centre. This keeps the cheek
      // and temple continuous through the turn into profile.
      const refine=showroom?4:2,end=rows.length-1,source=rows;
      steps=showroom?72:36;
      rows=Array.from({length:end*refine+1},(_,j)=>{
        const i=Math.floor(j/refine),t=j/refine-i;
        return source[i].map((b,k)=>{
          const a=source[Math.max(0,i-1)][k],c=source[Math.min(i+1,end)][k],d=source[Math.min(i+2,end)][k];
          return b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*(b-c)+d-a)));
        });
      });
    }
    const p=[],rgb=[],ix=[],pigment=new T.Color();
    for(let j=0;j<rows.length;j++)for(let i=0;i<steps;i++){
      const [y,rx,rz,z=0,x=0]=rows[j],a=i*2*Math.PI/steps,s=Math.sin(a),c=Math.cos(a);
      p.push(x+rx*s,y,z+rz*c);if(dye){pigment.setHex(dye(y,s,c));rgb.push(pigment.r,pigment.g,pigment.b);}
      if(j){const k=(j-1)*steps+i,n=(j-1)*steps+(i+1)%steps;ix.push(k,n,k+steps,n,n+steps,k+steps);}
    }
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setIndex(ix);
    if(dye)g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();return part(parent,g,color,kind,gloss);
  }
  function patch(parent,points,color,kind=1,gloss=.16){
    const p=[],ix=[],mid=points.reduce((sum,a)=>sum.add(v(...a)),v(0,0,0)).divideScalar(points.length);
    mid.z+=.006;p.push(mid.x,mid.y,mid.z);
    for(const a of points)p.push(...a);
    for(let j=0;j<points.length;j++)ix.push(0,j+1,(j+1)%points.length+1);
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();
    if(g.attributes.normal.getZ(0)<0){ix.reverse();g.setIndex(ix);g.computeVertexNormals();}return part(parent,g,color,kind,gloss);
  }
  function strand(a,b,c,width,color){
    const path=new T.QuadraticBezierCurve3(v(...a),v(...b),v(...c)),tangent=new T.Vector3(),right=new T.Vector3(),face=v(0,.16,1),out=new T.Vector3(),p=[],rgb=[],ix=[];
    const sides=9,segments=showroom?10:6;
    for(let i=0;i<=segments;i++){
      const t=i/segments,at=path.getPoint(t);path.getTangent(t,tangent);right.crossVectors(face,tangent).normalize();out.crossVectors(tangent,right).normalize();
      const w=.0009+width*(.65+.45*Math.sin(Math.PI*t))*(1-t*t);
      for(let j=0;j<sides;j++){
        const a=j*2*Math.PI/sides,f=Math.cos(a),k=Math.sin(a);
        const pt=at.clone().addScaledVector(right,k*w).addScaledVector(out,(f>=0?.50:.26)*f*w);
        p.push(pt.x,pt.y,pt.z);const val=.74+.26*Math.max(0,f)+.11*t;rgb.push(val,val,val*1.07);
        if(i){const l=(i-1)*sides+j,n=(i-1)*sides+(j+1)%sides;ix.push(l,l+sides,n,n,l+sides,n+sides);}
      }
    }
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.setIndex(ix);g.computeVertexNormals();part(head,g,color,3,.27);
  }

  const skin=0xffcd9f,navy=team?0x3f466b:0x254c82,lapel=team?0x4f5179:0x365e92;
  const silver=0xaab2b9,shadowSilver=0x76818b,red=0xa62f3a,ink=0x27232c,white=0xf6efdc;
  const arms=[],legs=[];
  for(const s of [-1,1]){
    const arm=new T.Group(),leg=new T.Group();arms.push(arm);legs.push(leg);hip.add(arm,leg);
    arm.position.set(s*(child?.253:.322),child?.63:.69,0);leg.position.set(s*(child?.135:.159),.022,0);
    if(child){
      profile(arm,[[-.55,.066,.076,.029],[-.515,.078,.077,.015],[-.34,.085,.096,0],[-.29,.101,.105,0],[-.13,.111,.117,-.004],[-.035,.110,.122,0],[.028,.069,.085,0]],navy);
      profile(arm,[[-.562,.062,.075,.033],[-.542,.075,.076,.027],[-.520,.074,.076,.020]],white);
      oval(arm,[0,-.595,.041],[.062,.066,.056],skin,2,.24);
      for(let k=0;k<4;k++){
        const x=s*(k-1.5)*.024,end=-.651+.008*Math.abs(k-1);
        oval(arm,[x,end,.060],[.016,.036-.003*Math.abs(k-1),.028],skin,2,.24);
        oval(arm,[x,end+.002,.085],[.009,.012,.003],0xf4c49f,2,.24);
      }
      oval(arm,[-s*.052,-.590,.083],[.028,.049,.031],skin,2,.26);
      profile(leg,[[-.65,.063,.082,.006],[-.51,.070,.081,0],[-.38,.078,.090,.002],[-.22,.098,.111,0],[.032,.090,.11,0]],skin,2);
      profile(leg,[[-.337,.109,.117,.008],[-.311,.118,.122,0],[-.212,.121,.134,-.005],[-.045,.138,.149,-.012],[.055,.121,.144,0]],0x475766);
      profile(leg,[[-.692,.077,.086,.027],[-.63,.081,.085,.010],[-.581,.080,.087,.003]],0xecece4);
      oval(leg,[0,-.714,.081],[.109,.082,.206],0xcd4142);
      oval(leg,[0,-.757,.091],[.115,.043,.217],0xe5ddcb);
      for(let k=0;k<3;k++)pipe(leg,[[-.057,-.661-k*.009,.073+k*.026],[0,-.644-k*.012,.081+k*.027],[.058,-.661-k*.009,.070+k*.026]],.007,white);
    }else{
      profile(arm,[[-.57,.068,.077,.031],[-.53,.081,.091,.025],[-.40,.093,.106,.015],[-.32,.077,.083,-.016],[-.24,.091,.107,0],[-.15,.118,.135,.009],[-.055,.145,.145,-.008],[.014,.129,.138,-.010],[.069,.074,.089,-.006]],0xffffff,4,(y,x)=>y<-.08+.085*Math.abs(x)&&y>-.47+.13*s*x?red:silver,.57);
      oval(arm,[0,-.617,.046],[.069,.104,.065],silver,4,.61);
      for(let k=0;k<4;k++)oval(arm,[(k-1.5)*.027,-.692+.009*Math.abs(k-1),.061],[.017,.060-.006*Math.abs(k-1),.022],silver,4,.60);
      oval(arm,[-s*.061,-.616,.084],[.027,.056,.031],silver,4,.61);
      profile(leg,[[-.693,.077,.086,.025],[-.60,.078,.095,.006],[-.49,.103,.111,-.019],[-.409,.100,.107,-.020],[-.35,.086,.096,.018],[-.29,.114,.129,.010],[-.24,.136,.138,.007]],0xffffff,4,(y,x,z)=>y>-.30+.19*(s*x)-.06*z?red:silver,.55);
      oval(leg,[0,-.717,.089],[.104,.084,.203],silver,4,.58);
      oval(leg,[0,-.754,.10],[.107,.035,.198],shadowSilver,4,.39);
    }
  }
  let board=null,displayBall=null;
  if(child){
    profile(hip,[[-.04,.195,.126,0],[.075,.246,.150,-.008],[.32,.235,.148,0],[.53,.259,.170,.005],[.643,.246,.130,-.003],[.693,.14,.099,0]],navy);
    profile(hip,[[.620,.095,.099,0],[.816,.085,.092,.012]],skin,2);
    // Cut the shirt and lapels directly on the convex jacket surface.
    const coatDepth=(x,y)=>Math.sqrt(Math.max(.04,1-(x/.255)**2))*(y>.65?.143:.179)+.011;
    const cut=(pts,depth=0)=>pts.map(([x,y])=>[x,y,coatDepth(x,y)+depth]);
    patch(hip,cut([[-.147,.665],[-.106,.579],[0,.321],[.105,.573],[.147,.665],[0,.708]],.006),white);
    for(const side of [-1,1])patch(hip,cut([[side*.13,.674],[side*.009,.645],[side*.057,.562],[side*.151,.642]],.016),0xe1e3e2);
    for(const s of [-1,1]){
      patch(hip,cut([[s*.123,.68],[s*.212,.606],[s*.155,.562],[s*.188,.543],[s*.017,.323]],.013),lapel);
      pipe(hip,cut([[s*.128,.665],[s*.163,.62],[s*.185,.607]],.017),.0032,0x7291aa);
      pipe(hip,[[s*.176,.218,.115],[s*.146,.213,.14],[s*.103,.204,.151]],.007,0x7892aa);
      const bow=oval(hip,[s*.061,.620,.205],[.074,.051,.024],0xcb3541);bow.rotation.z=s*.31;
      pipe(hip,[[s*.026,.614,.231],[s*.066,.620,.230],[s*.105,.636,.223]],.005,0x9b273b);
    }
    oval(hip,[0,.616,.193],[.030,.037,.023],0xb82b3b);
    for(const h of [.30,.153])oval(hip,[.036,h,.156],[.013,.014,.009],0xbda572,4,.68);
    oval(arms[0],[0,-.520,.043],[.082,.033,.087],0x45485a);
    oval(arms[0],[-.008,-.514,.116],[.043,.042,.012],0xb9c9cb,4,.76);
    oval(arms[0],[-.008,-.513,.126],[.029,.028,.007],0x315570,5,.56);
    profile(head,[[-.134,.024,.048,.080],[-.108,.098,.090,.088],[-.054,.182,.151,.067],[.017,.254,.200,.043],[.101,.290,.232,.016],[.21,.303,.250,0],[.315,.287,.235,-.008],[.40,.241,.211,-.013],[.465,.141,.152,-.019],[.48,.018,.036,-.020]],skin,2,null,.25);
    for(const s of [-1,1]){
      oval(head,[s*.277,.105,.018],[.048,.070,.044],skin,2);
      oval(head,[s*.309,.109,.033],[.012,.040,.022],0xdc9e7f,2);
      const glass=new T.Group();head.add(glass);glass.position.set(s*.132,.146,.235);glass.rotation.y=s*.36;
      oval(glass,[0,.001,-.010],[.080,.061,.022],ink);
      oval(glass,[0,-.003,-.003],[.075,.053,.025],0xfffae8,5);
      oval(glass,[-s*.005,0,.020],[.034,.047,.009],0x315880,5);
      oval(glass,[-s*.006,-.006,.027],[.023,.035,.004],0x152e47,5);
      oval(glass,[-.010,.016,.033],[.009,.012,.002],0xfff7df,5);
      pipe(glass,[[-s*.075,.024,.008],[-s*.028,.050,.014],[s*.035,.054,.012],[s*.081,.028,.004]],.0047,0x342c37,3);
      for(const layer of glass.children)if(layer.isMesh)layer.geometry.userData.lidSide=s;
      const loop=[];for(let j=0;j<=36;j++){const a=j/36*2*Math.PI;loop.push([.130*Math.cos(a),.101*Math.sin(a),.034]);}
      pipe(glass,loop,.0103,0x293747,4,.64);
      pipe(head,[[s*.247,.162,.198],[s*.275,.170,.142],[s*.303,.136,.023]],.0096,0x343945,4,.60);
      pipe(head,[[s*.055,.222,.232],[s*.12,.240,.224],[s*.197,.238,.178]],.009,0x402c31);
    }
    pipe(head,[[-.030,.148,.277],[-.013,.165,.287],[.012,.165,.287],[.029,.148,.277]],.009,0x3b454b,4,.63);
    oval(head,[0,.088,.251],[.028,.040,.034],skin,2);
    pipe(head,[[-.058,-.043,.218],[0,-.055,.224],[.060,-.035,.206]],.0058,0x815347);
    const crown=[],hairIx=[],hairTint=[];
    for(let row=0;row<=12;row++)for(let j=0;j<48;j++){
      const a=j*Math.PI/24,c=Math.cos(a),v=row/12,front=Math.max(0,c);
      const edge=1.90-.61*front+.045*Math.sin(3*a),ph=.014+(edge-.014)*v;
      crown.push(.316*Math.sin(ph)*Math.sin(a),.194+.324*Math.cos(ph),-.008+.269*Math.sin(ph)*c);
      const gloss=.72+.20*(1-v)+.07*Math.cos(4*a);hairTint.push(gloss,gloss,gloss*1.08);
      if(row){const k=(row-1)*48+j,n=(row-1)*48+(j+1)%48;hairIx.push(k,k+48,n,n,k+48,n+48);}
    }
    const cap=new T.BufferGeometry();cap.setAttribute("position",new T.Float32BufferAttribute(crown,3));
    cap.setAttribute("color",new T.Float32BufferAttribute(hairTint,3));cap.setIndex(hairIx);cap.computeVertexNormals();part(head,cap,0x302d38,3,.27);
    for(let i=0;i<12;i++){const a=i*2*Math.PI/12,s=Math.sin(a),c=Math.cos(a),front=Math.max(0,c);
      strand([s*.17,.418,.12*c],[s*.28,.36,.224*c],[s*.299-.027,.077+.108*front+.028*Math.sin(i*2),.211*c-.018],.076,0x2e2935);}
    strand([.124,.456,.130],[.128,.360,.326],[-.101,.148,.269],.100,0x322c35);
    strand([-.016,.445,.155],[-.124,.339,.298],[-.228,.198,.206],.074,0x312937);
    strand([.09,.439,-.101],[.195,.52,-.174],[.274,.571,-.180],.057,0x2e2835);
    strand([.087,.444,-.092],[.206,.473,-.194],[.285,.450,-.227],.059,0x352e38);
    strand([-.025,.459,-.042],[-.086,.530,.003],[-.196,.557,.11],.052,0x342b35);
  }else{
    function torsoDimensions(y){
      const u=(y+.108)/.945,waist=Math.exp(-((u-.40)**2)/.032),chest=Math.exp(-((u-.72)**2)/.028);
      return [.220+.102*chest-.035*waist-.080*Math.max(0,(u-.82)/.18),.153+.047*chest-.026*waist];
    }
    // Sew the red insignia to matching parametric boundaries, including around the back.
    // The original suit has two silver inlets in the red chest, a narrow
    // central stem beneath the neck, a pointed waist, and silver shoulder caps.
    const belt=a=>.225+.055*Math.abs(Math.sin(a))-.023*Math.exp(-((Math.sin(a)/.09)**2));
    const chestBottom=a=>.412+.083*Math.sin(a)**2-.031*Math.exp(-((Math.sin(a)/.11)**2));
    function chestTop(a){
      const x=Math.abs(Math.sin(a));
      return .646+.177*Math.exp(-((x/.105)**2))-.147*Math.exp(-(((x-.29)/.19)**2))
        +.142*Math.exp(-(((x-.74)/.22)**2));
    }
    const bands=[[()=>.134,belt,red],[belt,chestBottom,silver],[chestBottom,chestTop,red],[chestTop,()=>.826,silver]];
    function surface(a,y){
      const [rx,rz]=torsoDimensions(y),u=Math.sin(a),c=Math.cos(a);
      const pec=.022*Math.exp(-(((y-.55)/.108)**2)-(((Math.abs(u)-.44)/.37)**2))*Math.max(0,c);
      return [rx*u,y,(rz+pec)*c];
    }
    for(const [lo,hi,tint] of bands){
      const pos=[],ix=[],norm=[],cols=[],segments=showroom?128:64;
      for(let r=0;r<=7;r++)for(let i=0;i<segments;i++){
        const a=i*2*Math.PI/segments,si=Math.sin(a),co=Math.cos(a),y=lo(a)+(hi(a)-lo(a))*r/7;
        const pt=surface(a,y),top=surface(a,y+.0005),bottom=surface(a,y-.0005),right=surface(a+.001,y),left=surface(a-.001,y);
        pos.push(...pt);
        const tangent=v(...right).sub(v(...left)),vertical=v(...top).sub(v(...bottom));
        const normal=tangent.cross(vertical).normalize();norm.push(normal.x,normal.y,normal.z);const weave=.91+.08*Math.abs(co);cols.push(weave,weave,weave);
        if(r){const k=(r-1)*segments+i,n=(r-1)*segments+(i+1)%segments;ix.push(k,n,k+segments,n,n+segments,k+segments);}
      }
      const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));g.setAttribute("normal",new T.Float32BufferAttribute(norm,3));
      g.setAttribute("color",new T.Float32BufferAttribute(cols,3));g.setIndex(ix);part(hip,g,tint,tint===red?1:4,tint===red?.22:.43);
    }
    // The suit forks at the crotch. Attach the bottom edge to the moving thighs
    // and the top edge to the pelvis using the same skeleton as the rest of the figure.
    for(const [j,leg] of legs.entries()){
      const side=j?1:-1,segments=showroom?56:32,pos=[],blend=[],ix=[];
      const [wide,depth]=torsoDimensions(.134);
      for(let r=0;r<=9;r++)for(let i=0;i<segments;i++){
        const t=r/9,a=i*2*Math.PI/segments,si=Math.sin(a),co=Math.cos(a);
        const f=t*t*(3-2*t),bottomX=.136*si,topX=wide*Math.max(0,si)-Math.abs(leg.position.x);
        const inner=Math.max(0,-si),lift=.100*inner*Math.sin(Math.PI*t);
        pos.push(side*(bottomX+(topX-bottomX)*f),-.24+(.134-leg.position.y+.24)*t+lift,
          (.138*co+.007)*(1-f)+depth*co*f);
        blend.push(f);
        if(r){const k=(r-1)*segments+i,n=(r-1)*segments+(i+1)%segments;
          if(side>0)ix.push(k,n,k+segments,n,n+segments,k+segments);
          else ix.push(k,k+segments,n,n,k+segments,n+segments);}
      }
      const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pos,3));
      g.setAttribute("hipBlend",new T.Float32BufferAttribute(blend,1));g.setIndex(ix);g.computeVertexNormals();part(leg,g,red,1,.22);
    }
    profile(hip,[[.732,.12,.113,0],[.825,.103,.103,-.005],[.92,.13,.127,.005]],red,1,null,.25);
    // An inset, silver-rimmed Color Timer attached to the curved suit front.
    const timerY=.573,timerZ=surface(0,timerY)[2];
    oval(hip,[0,timerY,timerZ+.006],[.059,.061,.018],0x596d7b,4,.63);
    oval(hip,[0,timerY,timerZ+.018],[.053,.055,.019],0xc4d3d9,4,.71);
    for(const [radius,z,width,dye] of [[.059,.012,.0038,0x4a5c6c],[.049,.027,.0048,0xe1eaf1],[.042,.037,.003,0x42779a]]){
      const band=part(hip,new T.TorusGeometry(radius,width,showroom?8:5,showroom?40:22),dye,4,.81);
      band.position.set(0,timerY,timerZ+z);
    }
    for(const side of [-1,1]){
      const seam=[];
      for(let i=0;i<=16;i++){
        const t=side*(.18+i*.075);
        const p=surface(t,chestBottom(t));seam.push([p[0]*1.009,p[1],p[2]*1.009]);
      }
      pipe(hip,seam,.004,0x99afbe,4,.65);
    }
    oval(hip,[0,timerY,timerZ+.031],[.041,.044,.022],0x3298d9,5,.85);
    oval(hip,[-.010,timerY+.014,timerZ+.050],[.012,.013,.004],0xc2f6ff,7,.65);
    profile(head,[[-.089,.047,.079,.056],[-.059,.112,.116,.052],[-.005,.160,.150,.043],[.064,.192,.182,.025],[.15,.223,.202,.011],[.24,.230,.202,0],[.34,.213,.195,-.012],[.431,.164,.167,-.020],[.496,.077,.095,-.030],[.51,.019,.035,-.030]],silver,4,null,.66);
    const crest=[],ridge=[];
    for(const [z,y,w] of [[-.228,.218,.014],[-.213,.345,.029],[-.159,.455,.035],[-.065,.517,.039],[.018,.520,.039],[.102,.459,.035],[.165,.369,.028],[.197,.267,.020],[.205,.214,.006]]){
      const base=crest.length/3;crest.push(-w,y,z,0,y+.065,z+.006,w,y,z);
      if(base)ridge.push(base-3,base,base-2,base,base+1,base-2,base-2,base+1,base-1,base+1,base+2,base-1);
    }
    const crestGeo=new T.BufferGeometry();crestGeo.setAttribute("position",new T.Float32BufferAttribute(crest,3));crestGeo.setIndex(ridge);crestGeo.computeVertexNormals();part(head,crestGeo,0x97a8ba,4,.52);
    for(const s of [-1,1]){
      const eye=new T.Group();head.add(eye);eye.position.set(s*.116,.171,.160);eye.rotation.y=s*.59;eye.rotation.z=s*.30;
      const socket=oval(eye,[0,0,0],[.116,.067,.030],0x546374,4,.62);
      // The C-type mask has domed pale lenses, an inset socket, and a fine reflector lattice.
      const lens=oval(eye,[0,.003,.013],[.105,.056,.030],0xffeabd,7,.83);
      function lensY(x,y){return y*(.98+.18*s*x)+.047*(1-x*x);}
      for(const part of [socket,lens]){
        const p=part.geometry.attributes.position;
        for(let i=0;i<p.count;i++)p.setY(i,lensY(p.getX(i),p.getY(i)));
        part.geometry.computeVertexNormals();
      }
      // An eyelid bevel follows the cornea all the way into the temple.
      const rim=[];
      for(let i=0;i<=30;i++){
        const a=i/30*Math.PI*2,x=Math.cos(a),y=Math.sin(a);
        rim.push([.109*x,lensY(x,y)*.061,.011-.008*x*x]);
      }
      pipe(eye,rim,.0056,0xadc1d1,4,.81);
      pipe(head,[[s*.021,.231,.204],[s*.081,.248,.187],[s*.155,.26,.156],[s*.201,.234,.094]],.0087,0xb9c9d6,4,.74);
      if(showroom){
        const vertices=[],ix=[];
        for(let row=-3;row<=3;row++)for(let col=-6;col<=6;col++){
          const u=(col+(row%2)*.5)/7,v=row/4,rr=u*u+v*v;
          if(rr>.80)continue;
          const i=vertices.length/3;
          for(const [du,dv] of [[-.026,0],[0,-.032],[.026,0],[0,.032]]){
            const x=u+du,y=v+dv;vertices.push(x*.104,.003+lensY(x,y)*.056,.014+.030*Math.sqrt(1-x*x-y*y));
          }
          ix.push(i,i+1,i+2,i,i+2,i+3);
        }
        const reflector=new T.BufferGeometry();reflector.setAttribute("position",new T.Float32BufferAttribute(vertices,3));reflector.setIndex(ix);reflector.computeVertexNormals();part(eye,reflector,0xe2cc9f,5,.54);
      }
      pipe(head,[[s*.052,.200,.207],[s*.106,.247,.191],[s*.168,.248,.148],[s*.207,.215,.096]],.007,0xaebbc9,4,.62);
      pipe(head,[[s*.053,.109,.212],[s*.105,.083,.201],[s*.166,.088,.161],[s*.193,.112,.125]],.006,0x8d9aa7,4,.50);
      for(let k=0;k<3;k++)pipe(head,[[s*.244,.133-k*.018,-.037],[s*.251,.139-k*.018,-.012],[s*.253,.129-k*.018,.014]],.0045,0x687b8c,4,.50);
      oval(head,[s*.222,.108,-.012],[.036,.073,.057],shadowSilver,4,.68);
      oval(head,[s*.249,.106,-.008],[.014,.047,.032],0x8b98a4,4,.53);
      for(let j=0;j<3;j++)pipe(head,[[s*.252,.087+j*.015,-.023],[s*.258,.089+j*.015,.008]],.0035,0x475762);
      pipe(head,[[s*.189,.099,.103],[s*.159,.054,.156],[s*.135,.021,.161]],.006,0x9da9b5,4);
    }
    // Sculpt one tapered bridge from the brow into the muzzle, with a flattened
    // lower edge. The mouth is an inset lip flange in the mask.
    profile(head,[[.056,.014,.009,.207],[.072,.032,.021,.209],[.096,.036,.030,.213],[.134,.025,.029,.209],[.190,.018,.020,.202],[.230,.009,.009,.201]],0xb9c3cb,4,null,.55,showroom?36:22);
    patch(head,[[-.095,.038,.194],[-.057,.030,.220],[0,.028,.232],[.057,.030,.220],[.095,.038,.194],[.064,.014,.213],[0,.008,.228],[-.064,.014,.213]],0x626c74,4,.35);
    pipe(head,[[-.093,.038,.196],[-.046,.034,.227],[0,.031,.236],[.046,.034,.227],[.093,.038,.196]],.0056,0xc0c9cf,4,.53);
    patch(head,[[-.067,.017,.215],[-.035,-.007,.225],[0,-.011,.227],[.035,-.007,.225],[.067,.017,.215],[.026,.007,.232],[-.026,.007,.232]],0xd6dde0,4,.53);

  }

  const wristHeight=-.61;
  const rig=articulate(T,{root,body,hip,head,arms,legs,blinks:child,poseOnly},2,new Set(),[],null);
  if(!child)rig.skin.material.defines={...rig.skin.material.defines,CLASSIC_ULTRA:1};
  // The real foot and wrist are the launch locations, also in the exhibition camera.
  const footSocket=new T.Object3D();footSocket.position.set(0,-.025,.17);rig.feet[1].ankle.add(footSocket);
  const watchSocket=new T.Object3D();watchSocket.position.set(0,-.18,.092);rig.joints[0].add(watchSocket);
  const handSocket=rig.effectPalm;
  const beamSocket=new T.Object3D();beamSocket.position.set(0,-.153,.090);rig.joints[1].add(beamSocket);
  for(const m of materials.values())m.dispose();
  if(child){
    board=new T.Group();board.name="滑板";root.add(board);board.visible=false;
    const deck=new T.Shape();deck.absellipse(0,0,.19,.41,0,Math.PI*2,false);
    const plank=new T.ExtrudeGeometry(deck,{depth:.038,bevelEnabled:true,bevelThickness:.012,bevelSize:.014,bevelSegments:1,curveSegments:10});plank.rotateX(Math.PI/2);
    board.add(new T.Mesh(plank,new T.MeshStandardMaterial({color:0x30658a,roughness:.52})));
    const wheelGeometry=new T.CylinderGeometry(.060,.06,.047,12);wheelGeometry.rotateZ(Math.PI/2);
    const wheels=new T.InstancedMesh(wheelGeometry,new T.MeshStandardMaterial({color:0xe4a452,roughness:.52}),4);
    for(let j=0;j<4;j++)wheels.setMatrixAt(j,new T.Matrix4().makeTranslation((j%2?1:-1)*.147,-.052,(j<2?1:-1)*.228));
    board.add(wheels);
    displayBall=new T.Mesh(footballGeometry(T,.142),new T.MeshStandardMaterial({vertexColors:true,roughness:.62}));displayBall.castShadow=true;displayBall.visible=false;root.add(displayBall);
  }
  const ring=new T.Mesh(new T.RingGeometry(.53,.58,40),new T.MeshBasicMaterial({color:0x98d7db,transparent:true,opacity:.58,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.y=.026;root.add(ring);
  const anchors=arms.map(a=>a.position.clone()),legRoots=legs.map(a=>a.position.clone()),down=v(0,-1,0),forward=new T.Vector3(),pole=new T.Vector3(),joint=new T.Vector3(),local=new T.Vector3(),q=new T.Quaternion(),r=new T.Quaternion();
  const settle=x=>Math.min(1,Math.max(0,x)),smooth=x=>{x=settle(x);return x*x*(3-2*x);};
  let currentSlot=-1;
  function reach(which,x,y,z,ex,ey,ez,weight){
    const arm=arms[which],elbow=rig.joints[which],l1=-elbow.position.y,l2=-wristHeight-l1;
    local.set(x,y,z).sub(arm.position);const len=Math.min(l1+l2-.001,Math.max(.04,local.length()));
    forward.copy(local).normalize();pole.set(ex,ey,ez);pole.addScaledVector(forward,-pole.dot(forward)).normalize();
    const along=(l1*l1-l2*l2+len*len)/(2*len);
    joint.copy(forward).multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,l1*l1-along*along)));
    q.setFromUnitVectors(down,local.copy(joint).normalize());arm.quaternion.slerp(q,weight);
    local.copy(forward).multiplyScalar(len).sub(joint).normalize().applyQuaternion(q.invert());
    r.setFromUnitVectors(down,local);elbow.quaternion.slerp(r,weight);
  }
  function animate(time,moving,attack,face,action,phase=0,w=0,actor={},clock=time){
    body.rotation.y=face||0;currentSlot=action?.kind==="skill"?action.skillIndex:-1;
    const ride=child&&!!actor&&!actor.dead&&actor.skateUntil>clock,weight=ride?0:settle(w||0),breath=Math.sin(time*1.85+id);
    hip.position.set(-Math.sin(phase)*.027*weight,.825+.008*breath*(1-weight)-weight*(.050+.026*Math.cos(phase*2-1.57)),0);
    hip.rotation.set((child?.082:.035)+(child?.115:.078)*weight,.065*Math.cos(phase)*weight,-.030*Math.sin(phase)*weight);
    head.rotation.set(-hip.rotation.x*.62,.055*Math.sin(time*.72+id),-.013*breath);
    for(let j=0;j<2;j++){
      const s=j?1:-1;arms[j].position.copy(anchors[j]);arms[j].rotation.set(-.19+(.34-s*(child?.50:.59)*Math.cos(phase+.42))*weight,0,s*.14);
      legs[j].position.copy(legRoots[j]);legs[j].rotation.set(s*Math.sin(phase)*.47*weight,0,s*.05);
    }
    rig.pose(phase,weight,action,time);
    if(child)rig.plant(phase,weight,action,ground,false);
    const at=action?.elapsed||0,wind=action?.windup||.25,rec=action?.recover||.32;
    const charge=action?smooth(at/wind):0,fade=action?1-smooth((at-wind)/rec):0,drive=action?smooth((at-wind*.75)/(.25*wind+.05))*fade:0;
    const attackPose=action?.kind==="attack";
    if(child){
      if(ride||currentSlot===1){
        hip.rotation.y=-.47;hip.position.y-=.061;head.rotation.y=.38;arms[0].rotation.z=-.72;arms[1].rotation.z=.58;
        legs[0].rotation.x=-.135;legs[1].rotation.x=.16;rig.joints[2].rotation.x=.23;rig.joints[3].rotation.x=.33;
      }
      if(currentSlot===0||attackPose){
        legs[1].rotation.x+=.82*charge*fade-1.87*drive;rig.joints[3].rotation.x+=.80*charge*fade-.72*drive;
        hip.rotation.y+=.39*charge*fade-.78*drive;arms[0].rotation.z-=.69*fade;arms[1].rotation.z+=.40*fade;
      }
      if(currentSlot===2){reach(0,-.04,.56,.47,-1,-.6,.2,charge*fade);reach(1,-.095,.47,.39,1,-.76,.16,charge*fade);head.rotation.x-=.064*fade;}
      board.visible=ride||currentSlot===1;board.position.set(0,.104,0);board.rotation.y=body.rotation.y-.38;
      body.position.y=board.visible?.108:0;
      if(displayBall){displayBall.visible=!!showroom&&(!action||currentSlot===0&&at<wind);displayBall.position.set(.175,.143,.24);displayBall.rotation.y=time*.51;}
    }else{
      const brace=smooth(at/(wind*.54))*fade,fire=smooth((at/wind-.45)/.55)*fade;
      hip.position.y-=(currentSlot===1?.123:.087)*brace-.037*fire;
      hip.rotation.x+=.112*fire;head.rotation.x-=.067*fire;
      if(currentSlot===2){const lift=smooth(at/(wind*.62))*(1-smooth((at-wind-rec*.41)/(rec*.59)));
        reach(0,.140,.522,.307,-.92,-.42,.67,lift);reach(1,.070,.754,.322,.10,-1,.37,lift);head.rotation.x-=.052*lift;hip.rotation.y-=.16*lift;}
      else if(currentSlot===1){reach(0,-.14,.62,.45,-1,-.5,0,charge*fade);reach(1,.145,.62,.45,1,-.5,0,charge*fade);}
      else if(currentSlot===0||attackPose){
        const disc=currentSlot===0;
        reach(0,-.11-.21*fire,.48-.15*fire,.33-.29*fire,-1,-.56,-.13,brace);
        reach(1,disc?-.05+.43*fire:.32-.24*fire,disc?.77-.17*fire:.35+.15*fire,
          (disc?.34:.16)+fire*(disc?.17:.52),.92,-.58,.08,brace);
        hip.rotation.y+=.42*brace-.81*fire;head.rotation.y-=.28*brace-.50*fire;
      }
      rig.plant(phase,weight,action,ground,false);
    }
  }
  function exhibit(time){
    const sway=Math.sin(time*.86);head.rotation.y+=.10*sway;
    if(child){reach(1,.14,.75,.274,.8,-.8,0,.91);arms[0].rotation.z=-.18;}
    else{reach(0,.12,.39,.27,-.7,-.8,.10,.66);reach(1,.17,.62,.33,.66,-.8,0,.62);}
  }
  return {displayBall,g:root,body,hip,head,arms,legs,soles:rig.feet.map(f=>f.ankle),plantsFeet:true,teamRing:ring,
    get castPalm(){return child?(currentSlot===2?watchSocket:footSocket):currentSlot===2?beamSocket:handSocket;},effectPalm:handSocket,
    exhibitReach:reach,plantExhibit:()=>rig.plant(0,0,null,null,false),
    animate,exhibit,setBlink:rig.setBlink,disposeSkin:rig.dispose};
}
