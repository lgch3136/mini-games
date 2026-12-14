import {lightShelter,roofReceiver,companyShadowVertex,companyShadowFragment} from "./eaves-light.mjs?v=eavespass1";
import {footTrack,bendLeg} from "./river-roles.mjs?v=courtface1";
import {spellVertex} from "./surface-impact.mjs?v=ink67b320cbdbc4";
const barVertex=`precision highp float;
in vec3 position;in vec4 anchor;in vec3 life;uniform vec4 playerRect;
uniform mat4 modelViewMatrix,projectionMatrix;out vec2 uv;flat out vec3 status;
void main(){
  if(life.x>=.9999&&life.z<.5){gl_Position=vec4(2.,2.,2.,1.);uv=vec2(0.);status=vec3(0.);return;}
  vec4 p=modelViewMatrix*vec4(anchor.xyz,1.);
  p.y+=life.y+.085;
  vec4 origin=projectionMatrix*p;
  vec2 centre=origin.xy/origin.w;
  float height=mix(.094,.158,life.z);
  vec2 halfBar=vec2(projectionMatrix[0][0]*.47,projectionMatrix[1][1]*height*.5)/origin.w;
  p.xy+=vec2(position.x*.94,(position.y-.5)*height);
  gl_Position=projectionMatrix*p;
  if(centre.x+halfBar.x>playerRect.x&&centre.x-halfBar.x<playerRect.z&&
     centre.y+halfBar.y>playerRect.y&&centre.y-halfBar.y<playerRect.w){
    float left=playerRect.x-halfBar.x-centre.x,right=playerRect.z+halfBar.x-centre.x;
    gl_Position.x+=(abs(left)<abs(right)?left:right)*gl_Position.w;
  }
  uv=vec2(position.x+.5,position.y);status=vec3(mod(anchor.w,2.),life.x,life.z);
}`;
const barFragment=`precision mediump float;
in vec2 uv;flat in vec3 status;out vec4 ink;
void main(){
  vec3 col=vec3(.12,.16,.18);
  if(uv.x>.035&&uv.x<.965&&uv.y>.20&&uv.y<.81&&uv.x<.035+.93*status.y){
    col=mix(vec3(.31,.81,.76),vec3(.96,.40,.46),status.x)*mix(.87,1.13,uv.y);
  }
  if(status.z>.5&&(uv.y>.73||uv.x<.07||uv.x>.93))col=vec3(1.,.82,.41);
  ink=vec4(col,1.);
}`;

// Static geometry for the three roles. Each vertex follows one articulated part.
// Both factions reuse these index buffers, changing only cloth dye at draw time.
function marchingModel(T,role,compact=false) {
  const position=[],normal=[],colour=[],binding=[],indices=[];
  const palette=new Map(),m=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),n=new T.Vector3(),up=new T.Vector3(0,1,0);
  const dark=0x293e49,steel=0x879e9d,light=0xc7d7cc,bronze=0xa9804a,gold=0xe2ba72,
    coat=0x488c89,hem=0x326664,teal=0x84c6b3,leather=0x795543,wood=0x8d6950,ink=0x39484a;
  function add(g,x,y,z,sx,sy,sz,c,part=0,dye=0,shine=.12,rotation=null) {
    const first=position.length/3;
    q.identity();if(rotation)q.copy(rotation);
    m.compose(new T.Vector3(x,y,z),q,new T.Vector3(sx,sy,sz));
    const inv=new T.Matrix3().getNormalMatrix(m),ps=g.attributes.position,ns=g.attributes.normal;
    let rgb=palette.get(c);if(!rgb){rgb=[(c>>16)/255,((c>>8)&255)/255,(c&255)/255];palette.set(c,rgb);}
    for(let i=0;i<ps.count;i++){
      v.fromBufferAttribute(ps,i).applyMatrix4(m);n.fromBufferAttribute(ns,i).applyMatrix3(inv).normalize();
      position.push(v.x,v.y,v.z);normal.push(n.x,n.y,n.z);colour.push(...rgb,dye);binding.push(part,shine);
    }
    if(g.index){for(const index of g.index.array)indices.push(first+index);}
    else for(let i=0;i<ps.count;i++)indices.push(first+i);
    g.dispose();
  }
  function oval(x,y,z,rx,ry,rz,c,part=0,dye=0,shine=.10) {
    const small=Math.max(rx,ry,rz)<.115;
    const around=compact?(small?5:6):(small?6:8),rows=compact?(small?2:3):(small?3:4);
    add(new T.SphereGeometry(1,around,rows),x,y,z,rx,ry,rz,c,part,dye,shine);
  }
  function box(x,y,z,sx,sy,sz,c,part=0,dye=0,shine=.12) {
    add(new T.BoxGeometry(1,1,1),x,y,z,sx,sy,sz,c,part,dye,shine);
  }
  const facets=sides=>compact?Math.min(sides,Math.max(5,Math.round(sides*.65))):sides;
  function shell(x,y,z,top,bottom,height,depth,c,part=0,dye=0,shine=.15,sides=10) {
    add(new T.CylinderGeometry(top,bottom,height,facets(sides)),x,y,z,1,1,depth,c,part,dye,shine);
  }
  function limb(a,b,thick,c,part=0,dye=0,shine=.2,taper=1,sides=7) {
    const axis=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),len=axis.length();if(!len)return;
    const turn=new T.Quaternion().setFromUnitVectors(up,axis.normalize());
    add(new T.CylinderGeometry(thick*taper,thick,len,facets(sides)),(a[0]+b[0])*.5,(a[1]+b[1])*.5,
      (a[2]+b[2])*.5,1,1,1,c,part,dye,shine,turn);
  }
  function plate(outline,depth,part,c,dye=0,shine=.2) {
    const vs=[],idx=[],count=outline.length,centre=outline.reduce((acc,p)=>acc.map((x,i)=>x+p[i]/count),[0,0,0]);
    vs.push(...centre.slice(0,2),centre[2]+depth);for(const pt of outline)vs.push(...pt);
    const area=outline.reduce((a,pt,i)=>{const next=outline[(i+1)%count];return a+pt[0]*next[1]-next[0]*pt[1];},0);
    for(let i=0;i<count;i++){const a=i+1,b=(i+1)%count+1;if(area*depth>=0)idx.push(0,a,b);else idx.push(0,b,a);}
    const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(vs,3));g.setIndex(idx);g.computeVertexNormals();
    add(g,0,0,0,1,1,1,c,part,dye,shine);
  }
  if(role<2) {
    // boots, greaves and trousers have separate ankle, shin and hip pivots
    for(const [i,side] of [-1,1].entries()){
      const x=side*.16,thigh=1+i,shin=3+i,shoe=5+i,arm=7+i;
      oval(x,.46,0,.123,.17,.127,hem,thigh,.75);
      shell(x,.273,.01,.092,.075,.22,.96,steel,shin,0,.43);
      shell(x,.205,.012,.089,.087,.035,1.02,bronze,shin,0,.36);
      oval(x,.102,.064,.112,.098,.189,dark,shoe);
      oval(x,.137,.118,.102,.056,.128,steel,shoe,0,.47);
      oval(side*.265,.927,-.012,.158,.124,.151,coat,arm,.91,.25);
      shell(side*.278,.899,.004,.148,.137,.046,.91,gold,arm,0,.53);
      const elbow=role===1?[side*.32,.70,side<0?.135:.035]:[side*.335,.675,.055];
      const grip=role===1?[side<0?-.035:.115,.79,side<0?.382:.102]:[side*.342,.762,.218];
      limb([side*.266,.886,0],elbow,.088,hem,arm,.65,.17,.86);
      limb(elbow,grip,.068,steel,arm,0,.37,.83);
      oval(...grip,.067,.071,.071,leather,arm);
    }
    shell(0,.527,0,.226,.29,.205,.79,hem,0,.80);
    shell(0,.458,0,.286,.29,.033,.78,bronze,0,0,.49);
    shell(0,.765,0,.281,.207,.35,.77,coat,0,.86,.23);
    for(let layer=0;layer<3;layer++){
      const y=.69+layer*.073;
      plate([[-.185,y+.038,.159],[0,y+.067,.20],[.185,y+.038,.159],[.145,y-.015,.16],[0,y-.036,.209],[-.145,y-.015,.16]],.023,0,layer===2?steel:hem,layer===2?.12:.55,.46);
    }
    shell(0,.604,0,.229,.231,.058,.84,leather);
    box(0,.606,.194,.084,.059,.024,gold,0,0,.7);
    for(const side of [-1,1]){
      const long=role===0?.325:.50;
      const hemY=long+.104,fold=side<0?coat:hem;
      plate([[side*.208,.955,-.114],[side*.012,.946,-.164],[side*.023,.542,-.241],
        [side*.151,long,-.263],[side*.257,hemY,-.204]],-.032,12,fold,.86,.09);
      plate([[side*.25,hemY+.053,-.218],[side*.151,long+.052,-.275],[side*.035,.518,-.258],
        [side*.151,long+.019,-.277],[side*.251,hemY+.021,-.22]],-.004,12,role===0?gold:teal,role===0?0:.67,.31);
    }
    if(role===1){
      limb([-.15,.55,-.245],[.155,1.064,-.205],.080,leather,0,0,.15,1.15,7);
      limb([.126,1.015,-.208],[.158,1.071,-.206],.092,bronze,0,0,.47,1.,7);
      for(const offset of [-.038,.048]){
        const x=.215+offset,h=1.24+offset;
        limb([x-.078,h-.165,-.207],[x,h,-.232],.013,wood,0,0,.12,1.,5);
        plate([[x-.064,h-.116,-.236],[x-.082,h-.036,-.23],[x-.009,h+.016,-.233],[x,h-.039,-.236]],-.008,0,light,0,.13);
      }
    }
    shell(0,1.008,.004,.141,.165,.085,.93,dark,9);
    oval(0,1.146,.021,.199,.184,.181,role===0?dark:0xa7775a,9);
    if(role===0){
      shell(0,1.174,.007,.226,.209,.10,.95,steel,9,0,.65);
      box(0,1.134,.181,.278,.042,.026,ink,9);
      box(0,1.153,.187,.036,.085,.029,bronze,9,0,.58);
      for(const side of [-1,1])plate([[side*.193,1.186,.061],[side*.109,1.165,.183],[side*.116,1.068,.174],[side*.191,1.10,.10]],.016,9,steel,0,.55);
    }else{
      for(const side of [-1,1]){
        oval(side*.093,1.160,.168,.046,.019,.024,0xd4af83,9,0,.14);
        oval(side*.081,1.166,.184,.023,.010,.012,ink,9,0,.23);
        limb([side*.036,1.184,.190],[side*.135,1.193,.154],.014,0x64472e,9,0,.12,.63,5);
      }
      oval(0,1.130,.194,.031,.044,.042,0xce986b,9,0,.19);
      plate([[-.164,1.11,.129],[.164,1.11,.129],[.106,1.012,.113],[0,.981,.14],[-.098,1.005,.126]],.058,9,hem,.8);
    }
    shell(0,1.231,-.005,.19,.242,.065,1.0,gold,9,0,.64);
    shell(0,1.303,-.015,.11,.232,.113,.97,role===0?coat:hem,9,.81,.48);
    oval(0,1.365,-.018,.122,.072,.125,steel,9,0,.53);
    limb([0,1.389,-.025],[0,1.510,-.115],.064,teal,9,.9,.18,.65);
    limb([0,1.49,-.108],[0,1.54,-.255],.051,coat,9,.88,.13,.18);
    // Readable regiments even at the standard overhead distance. Crests
    // ride the head pivot while the split embroidered train rides the cloth.
    const pearl=0xffe7ae,lapis=0x1e384b,silk=role===0?0xe6b452:0xe9edce;
    shell(0,1.229,-.006,.242,.25,.031,1.0,lapis,9,0,.58);
    shell(0,1.284,-.012,.187,.218,.024,.965,bronze,9,0,.63);
    shell(0,1.394,-.012,.084,.103,.050,.91,gold,9,0,.78);
    for(const side of [-1,1]){
      // Etched crown ribs with a tinted underside, swept ivory fletching for scouts.
      limb([side*.18,1.256,.127],[side*.086,1.38,.047],.014,gold,9,0,.66,.66,5);
      const end=[side*(role===0?.062:.243),role===0?1.517:1.578,role===0?-.40:-.32];
      limb([0,1.422,-.06],[side*.037,1.557,-.182],.054,silk,9,0,.28,.88,6);
      limb([side*.037,1.557,-.182],end,.048,silk,9,0,.31,.04,6);
      if(compact)continue;
      limb([side*.034,1.571,-.173],[end[0],end[1]+.015,end[2]],.023,pearl,9,0,.45,.08,5);
      limb([side*.155,1.239,-.196],[side*.078,1.37,-.108],.016,gold,9,0,.72,.72,5);
      for(let i=0;i<3;i++){
        const y=1.196-i*.047,dx=side*(.207-.013*i);
        plate([[dx,y+.036,-.083],[0,y+.036,-.238],[0,y-.04,-.239],[dx,y-.023,-.112]],-.022,9,i===2?gold:steel,0,.58);
      }
      plate([[side*.027,.899,-.216],[side*.167,.84,-.21],[side*.074,.61,-.27],[side*.037,.689,-.282]],-.009,12,role===0?gold:light,0,.53);
      plate([[side*.057,.844,-.231],[side*.138,.821,-.233],[side*.066,.688,-.284]],-.006,12,lapis,.54,.28);
      const arm=side<0?7:8;
      for(let i=0;i<2;i++)shell(side*(.279+i*.017),.889-i*.065,.004,.134,.141,.041,.95,i?gold:steel,arm,0,.62,8);
      limb([side*.259,.986,.063],[side*.168,.949,.167],.024,pearl,arm,0,.68,1,6);
      if(role===0)limb([side*.066,1.145,.213],[side*.109,1.154,.194],.011,0xffde8b,9,0,.87,1,5);
    }
    if(role===0){
      const panel=(h,w,z)=>[[-.333-w*.65,.784+h*.47,z],[-.332,.784+h*.61,z+.025],[-.332+w*.71,.784+h*.42,z],
        [-.332+w*.59,.784-h*.15,z],[-.332,.784-h*.59,z+.024],[-.332-w*.62,.784-h*.16,z]];
      plate(panel(.53,.31,.257),.065,7,gold,0,.67);
      plate(panel(.473,.255,.278),.068,7,coat,.84,.35);
      // Raised heraldry follows the shield arm when the spear carrier braces to strike.
      for(const side of [-1,1])plate([[-.332,.711,.348],[-.332+side*.096,.825,.318],
        [-.332+side*.085,.858,.319],[-.332,.771,.354]],.009,7,light,0,.54);
      oval(-.332,.798,.36,.062,.076,.036,bronze,7,0,.68);
      limb([.331,.424,.175],[.353,1.078,.275],.025,wood,8,0,.17);
      plate([[.35,1.068,.277],[.411,1.22,.297],[.367,1.458,.32],[.295,1.219,.307]],.031,8,light,0,.77);
    }else{
      // The stock, cams, nock, limbs and both hands share a shoulder-space sight line.
      limb([.15,.75,-.02],[.025,.807,.54],.046,wood,15,0,.23,.80);
      limb([.12,.797,.10],[.020,.827,.565],.016,steel,15,0,.74);
      box(.105,.743,.150,.056,.083,.063,bronze,15,0,.54);
      for(const side of [-1,1]){
        limb([.025,.81,.49],[.025+side*.20,.826,.435],.032,bronze,16,0,.48,.85);
        limb([.025+side*.20,.826,.435],[.025+side*.36,.843,.31],.025,wood,16,0,.23,.60);
        limb([.025+side*.36,.843,.31],[.025,.841,.41],.0095,light,17,0,.49,1,5);
      }
      limb([.025,.846,.16],[.025,.846,.60],.012,wood,18,0,.24);
      limb([.025,.846,.56],[.025,.846,.65],.030,light,18,0,.82,.06);

    }
  }else{
    box(0,.47,0,.82,.19,1.09,wood);box(0,.595,.03,.68,.085,1.01,bronze,0,0,.4);
    for(const side of [-1,1]) {
      box(side*.42,.49,0,.06,.22,1.08,dark);
      for(const z of [-.34,.34]){
        const x=side*.477,part=z>0?14:10;
        limb([x-side*.065,.302,z],[x+side*.065,.302,z],.286,dark,part,0,.24,1,12);
        limb([x,.302,z],[x+side*.076,.302,z],.239,wood,part,0,.22,1,12);
        const face=x+side*.081;
        for(let i=0;i<3;i++){
          const a=i*Math.PI/3,cy=Math.cos(a)*.207,sz=Math.sin(a)*.207;
          limb([face,.302-cy,z-sz],[face,.302+cy,z+sz],.019,gold,part,0,.5);
        }
        limb([face,.302,z],[face+side*.045,.302,z],.068,steel,part,0,.72,1,8);
      }
      box(side*.285,.702,-.09,.13,.18,.64,coat,11,.86,.25);
    }
    for(const side of [-1,1]){
      box(side*.405,.667,-.085,.035,.102,.69,gold,11,0,.65);
      box(side*.293,.803,-.093,.152,.026,.637,hem,11,.72,.47);
      for(const z of [-.327,.13])box(side*.29,.819,z,.162,.028,.065,gold,11,0,.64);
      if(!compact)for(let i=0;i<3;i++){
        const x=side*(.218+i*.042);
        limb([x,.772,-.29],[x,.778,.05],.014,light,11,0,.71,.85,5);
      }
    }
    for(let i=0;i<3;i++)limb([0,.809+i*.043,-.25+i*.241],[0,.82+i*.043,-.191+i*.241],.171-i*.006,i===1?bronze:gold,11,0,.72,1,12);
    shell(0,.73,0,.22,.27,.21,.94,steel,11,0,.55);
    limb([0,.788,-.35],[0,.948,.542],.163,steel,11,0,.62,.81,12);
    limb([0,.926,.424],[0,.962,.595],.146,gold,11,0,.65,1,12);
    limb([0,.966,.589],[0,.971,.609],.095,ink,11,0,.08,1,12);
    limb([-.33,.55,-.41],[-.33,1.38,-.41],.026,bronze);
    plate([[-.32,1.37,-.41],[.12,1.31,-.41],[.033,1.125,-.41],[.11,1.061,-.41],[-.32,1.106,-.41]],.015,12,teal,.89);
  }
  const g=new T.InstancedBufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(position,3));
  g.setAttribute("normal",compact?new T.Int8BufferAttribute(Int8Array.from(normal,v=>Math.round(v*127)),3,true):new T.Float32BufferAttribute(normal,3));
  g.setAttribute("dye",compact?new T.Uint8BufferAttribute(Uint8Array.from(colour,v=>Math.round(v*255)),4,true):new T.Float32BufferAttribute(colour,4));
  g.setAttribute("binding",new T.Float32BufferAttribute(binding,2));
  g.setIndex(indices);g.instanceCount=0;return g;
}

const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const weaponState={aim:0,recoil:0,reload:0};
export function weaponPose(action,role,out=weaponState){
  out.aim=out.recoil=out.reload=0;if(!action)return out;
  const wind=Math.max(.025,action.windup),t=action.elapsed-wind;
  const after=Math.max(0,t)/Math.max(.04,action.recover??(action.duration-wind));
  if(t<0){
    const p=smooth(action.elapsed/wind);
    out.aim=role===1?smooth(p/.84):p*(1-.52*smooth((p-.65)/.35));
    if(role===0)out.recoil=.86*smooth((p-.67)/.33);
  }else{
    out.aim=role===1?1-smooth(t/.043):.48*(1-smooth(after/.65));
    out.recoil=role===1?smooth(t/.032)*(1-smooth((t-.036)/.15)):(.86+.14*smooth(after/.12))*(1-smooth((after-.13)/.87));
    if(role===1)out.reload=after<.70?-1:Math.sin(Math.PI*smooth((after-.70)/.30));
  }
  return out;
}
const soldierVertex=`precision highp float;
  in vec3 position,normal;in vec4 dye,anchor,bearing,feetA,feetB,weapon;in vec2 binding;
  uniform mat4 modelViewMatrix,projectionMatrix;
  in vec4 roof;
  out vec3 cloth,worldPoint,worldNormal;out float finish,hitFlash;
  flat out vec4 caster;
  vec3 pitch(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
  vec3 yaw(vec3 p,float s,float c){return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}
  void hinge(inout vec3 p,inout vec3 n,vec3 pivot,float a){p=pivot+pitch(p-pivot,a);n=pitch(n,a);}
  void main(){
    vec3 p=position,n=normal;int part=int(binding.x+.25);
    float swing=bearing.z,march=feetA.w,wheel=feetB.w;
    if(part>=1&&part<=6){
      bool right=part==2||part==4||part==6;
      float x=right?.16:-.16;vec3 leg=right?feetB.xyz:feetA.xyz;
      if(part>=5)hinge(p,n,vec3(x,.09,0.),leg.z-leg.x-leg.y);
      if(part>=3)hinge(p,n,vec3(x,.32,0.),leg.y);
      hinge(p,n,vec3(x,.58,0.),leg.x);
    }else if(part==10||part==14){
      hinge(p,n,vec3(0.,.302,part==14?.34:-.34),wheel);
    }else{
      if((part==7||part==8||part>=15)&&weapon.w>.5){
        float brace=weapon.x,kick=weapon.y,load=weapon.z;
        if(part==16||part==17){float tip=smoothstep(.07,.36,abs(p.x-.025));p.z-=tip*.075*brace;}
        if(part==17){float center=1.-clamp(abs(p.x-.025)/.36,0.,1.);p.z-=.255*center*brace;}
        if(part==18){p.z-=.11*brace;if(load<.0)p=vec3(.08,.75,.10);}
        hinge(p,n,vec3(.05,.86,.015),-.36*brace+.13*kick+.25*max(load,0.)+.12*march*(1.-brace));
        p.z+=.07*brace-.14*kick;p.y+=.09*brace-.025*kick;
        if(part==8){p.z-=.065*max(load,0.);p.y-=.035*max(load,0.);}
      }else if(part==7||part==8){
        float side=part==7?-1.:1.;float drive=side*march*.32;
        drive+=part==8?.80*weapon.x+1.05*weapon.y:-.19*weapon.x+.20*weapon.y;
        hinge(p,n,vec3(side*.27,.94,0.),drive);
        p.z+=(part==8?.23:-.07)*weapon.y;
      }else if(part==11){p.z-=swing*.15;p.y-=swing*.034;}
      else if(part==12){
        float loose=clamp((.93-p.y)*1.90,0.,1.);
        p.z-=loose*(.052*abs(march)+.082*march*sign(p.x)+.042*swing);
        p.x+=.040*loose*march;n.z-=.10*march*sign(p.x)*loose;
      }
      if(part!=11){
        float bend=part==9?.52:1.;p.z+=bend*(.045*weapon.x-.055*weapon.y*weapon.w);p.y-=bend*.025*weapon.x;p.x-=march*.041*bend;p.y+=march*march*.011*bend;
      }
    }
    p.y+=min(wheel,0.); // Walking legs share the pelvis drop; wheel rotation is non-negative.
    float scale=anchor.w>=2.?1.27:1.;
    vec3 world=anchor.xyz+yaw(p*scale,bearing.x,bearing.y);
    vec3 normalW=normalize(yaw(n,bearing.x,bearing.y));
    float value=dot(dye.rgb,vec3(.24,.61,.15));
    vec3 enemy=vec3(value*1.26+.12,value*.60+.017,value*.55+.041);
    cloth=mix(dye.rgb,enemy,dye.a*mod(anchor.w,2.));
    if(anchor.w>=2.)cloth=mix(cloth,vec3(value*1.25+.10,value*.93+.04,value*.5),.38*(1.-dye.a));
    worldPoint=world;worldNormal=normalW;finish=binding.y;hitFlash=bearing.w;caster=roof;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(world,1.);
  }`;
const soldierFragment=`precision highp float;
  in vec3 cloth,worldPoint,worldNormal;in float finish,hitFlash;flat in vec4 caster;
  uniform vec3 cameraPosition;out vec4 ink;
  ${roofReceiver}
  ${spellVertex}
  void main(){
    vec3 n=normalize(worldNormal),eye=normalize(cameraPosition-worldPoint);
    vec3 sun=normalize(vec3(-13.,30.,10.)),halfV=normalize(sun+eye);
    float visibility=roofSun(worldPoint,caster),metal=smoothstep(.21,.73,finish);
    float sky=clamp(.5+.5*n.y,0.,1.),ndl=max(0.,dot(n,sun));
    vec3 indirect=mix(vec3(.44,.375,.33),vec3(.58,.69,.82),sky);
    vec3 body=cloth*(indirect*(.78+.22*visibility)+vec3(.61,.51,.36)*ndl*visibility);
    float ndh=max(0.,dot(n,halfV)),rim=pow(1.-max(0.,dot(n,eye)),3.);
    body+=visibility*(.08+.60*metal)*pow(ndh,mix(12.,58.,metal))*vec3(1.,.85,.61);
    body+=(.035+.16*metal)*rim*(.36+.64*sky)*vec3(.52,.73,.88);
    vec3 spill=spellAt(worldPoint,n)*(.12+.56*cloth);
    if(metal>.015)spill+=metal*spellSheen(worldPoint,n,eye,.32+.61*metal)*.68;
    float edge=smoothstep(.04,.81,dot(n,vec3(.62,.31,-.71)))*rim;
    body+=edge*vec3(.12,.23,.32)*(.61+.58*metal);
    body+=metal*vec3(.135,.118,.077)*smoothstep(.72,.93,ndh)*visibility;
    body+=spill/(1.+.85*max(spill.r,max(spill.g,spill.b)));
    ink=vec4(clamp(mix(body,vec3(1.,.88,.72),hitFlash*.31),0.,1.),1.);
  }`;

export function laneCompany(T,scene,floor,markFighter,relief){
  const capacity=54,history=new Map(),scratch=[{},{}];
  const playerRect={value:new T.Vector4(-5,-5,-5,-5)};
  function attribute(n){return new T.InstancedBufferAttribute(new Float32Array(n*capacity),n).setUsage(T.DynamicDrawUsage);}
  function quad(){
    const g=new T.InstancedBufferGeometry();
    g.setAttribute("position",new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,1,0,.5,1,0],3));
    g.setIndex([0,1,2,1,3,2]);g.instanceCount=0;return g;
  }
  function batch(name,geometry,material,attrs){
    for(const [key,att] of Object.entries(attrs))geometry.setAttribute(key,att);
    const mesh=new T.Mesh(geometry,material);
    mesh.name=name;mesh.frustumCulled=false;mesh.visible=false;scene.add(mesh);
    return {mesh,attrs,used:0};
  }
  const roofAtlas={value:relief.texture};
  const armour=new T.RawShaderMaterial({vertexShader:soldierVertex,fragmentShader:soldierFragment,
    uniforms:{...scene.userData.battleLight?.uniforms,roofAtlas},glslVersion:T.GLSL3,side:T.DoubleSide});
  const ranks=["河卫 · 盾枪","河卫 · 弩手","河卫 · 炮车"].map(name=>batch(name,new T.InstancedBufferGeometry(),armour,
    {anchor:attribute(4),bearing:attribute(4),feetA:attribute(4),feetB:attribute(4),weapon:attribute(4),roof:attribute(4)}));
  if(markFighter)for(const rank of ranks)markFighter(rank.mesh);
  let economical=null;
  function setTier(tier){
    const compact=tier===2;
    if(compact===economical)return;
    economical=compact;
    ranks.forEach((rank,role)=>{
      const old=rank.mesh.geometry,next=marchingModel(T,role,compact);
      for(const [key,attr] of Object.entries(rank.attrs)){old.deleteAttribute(key);next.setAttribute(key,attr);}
      next.instanceCount=rank.used;rank.mesh.geometry=next;old.dispose();
    });
  }
  const common={anchor:attribute(4),life:attribute(3)};
  const bars=batch("兵线生命",quad(),new T.RawShaderMaterial({vertexShader:barVertex,fragmentShader:barFragment,
    uniforms:{playerRect},glslVersion:T.GLSL3,side:T.DoubleSide}),common);
  bars.mesh.renderOrder=3;
  const shadowAttrs={anchor:common.anchor,marchPose:attribute(4),slope:attribute(2),roof:attribute(4)};
  const contact=batch("兵线步态投影",quad(),new T.RawShaderMaterial({vertexShader:companyShadowVertex,fragmentShader:companyShadowFragment,uniforms:{roofAtlas},
    glslVersion:T.GLSL3,transparent:true,forceSinglePass:true,depthWrite:false,side:T.DoubleSide}),shadowAttrs);
  contact.mesh.renderOrder=1;
  let serial=0;
  function updateBatch(b){
    b.mesh.geometry.instanceCount=b.used;b.mesh.visible=b.used>0;
    if(b.used)for(const att of Object.values(b.attrs)){
      att.clearUpdateRanges();att.addUpdateRange(0,b.used*att.itemSize);att.needsUpdate=true;
    }
  }
  function draw(match,dt,visible){
    if(economical===null)setTier(1);
    for(const b of ranks)b.used=0;
    bars.used=0;serial++;
    for(const u of match.units){
      if(u.kind!=="minion"||u.dead||u.hp<=0||visible&&!visible(u.x,u.z))continue;
      if(bars.used>=capacity)break;
      const role=u.formation==="siege"?2:u.formation==="ranged"?1:0,b=ranks[role],row=b.used++;
      let s=history.get(u.id);
      if(!s){s={yaw:u.face||0,weight:0,stamp:serial};history.set(u.id,s);}
      const pace=match.time-(u.walkedAt??-1)<.08?(u.gaitScale??Math.min(1,(u.walkSpeed||0)/Math.max(.1,u.speed))):0;
      const step=Math.min(.18,Math.max(0,dt)),drive=1-Math.exp(-step*(pace>s.weight?19:13));
      s.weight+=(pace-s.weight)*drive;
      const yaw=u.action?.face??(pace>.08?u.walkFacing:u.face)??s.yaw;
      const angle=Math.atan2(Math.sin(yaw-s.yaw),Math.cos(yaw-s.yaw));
      const turn=step*(u.action?15:10.5);
      s.yaw+=Math.max(-turn,Math.min(turn,angle));s.stamp=serial;
      const stride=role===1?1.26:1.35,distance=u.walkDistance||0,phase=(u.gaitDistance??distance)/stride+u.id*.371;
      const impact=u.action?.kind==="attack"?u.action:null;
      let swing=0;
      if(impact){
        const progress=impact.elapsed/Math.max(.02,impact.windup);
        swing=progress<1?-.38*Math.sin(progress*Math.PI):Math.sin(Math.PI*Math.min(1,(impact.elapsed-impact.windup)/Math.max(.04,impact.recover)));
      }
      const timing=weaponPose(impact,role);
      b.attrs.weapon.setXYZW(row,timing.aim,timing.recoil,timing.reload,role===1?1:0);
      const flash=Math.max(0,1-(match.time-(u.lastImpactTime??-1))/.145);
      const floorY=floor(u.x,u.z)+.021,tint=u.team+(u.tideRam?2:0),a=b.attrs;
      a.anchor.setXYZW(row,u.x,floorY,u.z,tint);
      a.bearing.setXYZW(row,Math.sin(s.yaw),Math.cos(s.yaw),swing,flash);
      if(role<2)for(let side=0;side<2;side++){
        const leg=footTrack(scratch[side],phase+side*.5,stride,.43,role===1?.102:.115);
        const pelvisDrop=(.056+.020*Math.cos(4*Math.PI*phase-.45))*s.weight;
        bendLeg(leg,.49-pelvisDrop-leg.lift*s.weight,leg.z*s.weight,.26,.23);
        const part=side?a.feetB:a.feetA;
        part.setXYZW(row,leg.hip,leg.knee,leg.roll*s.weight,side?-pelvisDrop:Math.sin(phase*Math.PI*2)*s.weight);
      }else{
        a.feetA.setXYZW(row,0,0,0,0);a.feetB.setXYZW(row,0,0,0,distance/(u.tideRam?.302*1.27:.302));
      }
      const i=bars.used++;
      const near=lightShelter(match,u,floor),fort=near?.fort;
      const slot=fort?(fort.kind==="core"?3:fort.tier)+(fort.dead?4:0):-1;
      a.roof.setXYZW(row,fort?.x??0,near?.y??0,fort?.z??0,slot);
      shadowAttrs.roof.setXYZW(i,fort?.x??0,near?.y??0,fort?.z??0,slot);
      shadowAttrs.marchPose.setXYZW(i,Math.sin(s.yaw),Math.cos(s.yaw),Math.sin(phase*2*Math.PI)*s.weight,role);
      shadowAttrs.slope.setXY(i,(floor(u.x+.32,u.z)-floor(u.x-.32,u.z))/.64,(floor(u.x,u.z+.32)-floor(u.x,u.z-.32))/.64);
      common.anchor.setXYZW(i,u.x,floorY,u.z,tint);
      common.life.setXYZ(i,Math.min(1,Math.max(0,u.hp/u.maxHp)),u.tideRam?1.92:role===2?1.42:1.68,
        u.id===match.lastHitTargetId?1:0);
    }
    for(const [id,s] of history)if(s.stamp!==serial)history.delete(id);
    for(const b of ranks)updateBatch(b);
    contact.used=bars.used;updateBatch(contact);updateBatch(bars);
    return true;
  }
  function reset(){
    history.clear();for(const b of [...ranks,bars,contact]){b.used=0;b.mesh.geometry.instanceCount=0;b.mesh.visible=false;}
  }
  function protect(box,w,h){
    if(!box){playerRect.value.set(-5,-5,-5,-5);return;}
    playerRect.value.set(2*(box.left-1)/w-1,1-2*(box.bottom+1)/h,2*(box.right+1)/w-1,1-2*(box.top-1)/h);
  }
  return {start(){},ready:true,draw,reset,protect,setTier,dispose(){
    reset();for(const b of [...ranks,bars,contact]){b.mesh.removeFromParent();b.mesh.geometry.dispose();}
    armour.dispose();bars.mesh.material.dispose();contact.mesh.material.dispose();
  }};
}
