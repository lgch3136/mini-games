import {bindLitSurface} from "./surface-impact.mjs?v=stagecraft1";
import {duskPanorama} from "./dusk-panorama.mjs?v=overture3";
// An evening sky, layered mountain silhouettes and an engraved brass astrolabe.
export function celestialCourt(T,scene,field){
  const accent={value:new T.Color()},panorama=duskPanorama(T),skyMap={value:null};
  const clock={value:0},arrival={value:0},aspect={value:1},hue={value:new T.Color()},rimInk={value:new T.Vector3()};
  const stars={value:0},lastHue=new T.Color(),targetHue=new T.Color();
  let lastId=-1,lastTime=0,colourMix=1;
  const performanceLight={value:0},rimDirection={value:new T.Vector3()},keyDirection=new T.Vector3();
  const palettes=[0x76b6db,0x78d2de,0xb99ee9,0xeeb575,0xe9a779,0x77c1dd,0x92c7f1];
  const backdrop=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{skyMap,clock,arrival,aspect,hue,performanceLight,stars},depthWrite:false,depthTest:false,toneMapped:false,
    vertexShader:"varying vec2 plane;void main(){plane=uv;gl_Position=vec4(position.xy,.999,1.);}",
    fragmentShader:`varying vec2 plane;uniform sampler2D skyMap;uniform float clock,arrival,aspect,performanceLight,stars;uniform vec3 hue;
      void main(){
        vec3 base=texture2D(skyMap,plane).rgb;
        vec2 p=vec2((plane.x-.5)*aspect,plane.y);
        float path=p.x+.55*(1.-p.y)+.072*sin(p.y*4.1+clock*.21)+.13*sin(clock*.31);
        float shafts=.37*exp(-13.*(path+.45)*(path+.45))+.22*exp(-52.*(path+.10)*(path+.10));
        float wave=p.y-.48-.120*sin(p.x*3.0-clock*.18)-.062*cos(p.x*4.1+clock*.25);
        float fold=exp(-34.*abs(wave))+.42*exp(-12.*abs(wave+.058));
        float horizon=smoothstep(.23,.62,p.y);
        vec2 moon=p-vec2(.372*aspect,.752);
        vec3 light=hue*(shafts*horizon*(.32+.24*arrival)+fold*.100)
                  +vec3(.92,.62,.40)*exp(-4.3*length(moon))*.095;
        float v=p.x+.48*p.y+.090*sin(clock*.29)-.25;
        float veil=exp(-19.*abs(v+.055*sin(p.y*4.8+clock*.24)));
        float lace=.5+.5*cos(38.*v+3.*sin(4.*p.y+clock*.20));
        light+=mix(vec3(.57,.72,.96),hue,.42)*veil*(.035+.13*lace)*smoothstep(.24,.91,p.y);
        // Fine star dust lives in sky coordinates, so wide and portrait layouts share the same horizon.
        vec2 sky=vec2(p.x,p.y-.50);
        vec2 tile=sky*31.,cell=floor(tile);
        float hash=fract(sin(dot(cell,vec2(41.31,73.87)))*2631.79);
        vec2 seed=fract(vec2(hash*13.71,hash*31.19))*.74+.13;
        vec2 grain=fract(tile)-seed;
        float stellar=exp(-135.*dot(grain,grain))*smoothstep(.85,1.,hash);
        float starBreath=.58+.42*sin(clock*(.55+.35*hash)+37.*hash);
        light+=mix(vec3(.63,.72,.95),vec3(1.,.86,.62),hash)*stellar*starBreath*.54*smoothstep(.32,.67,p.y);
        float silkY=.68+.083*sin(3.4*p.x+.14*clock+stars*.21)+.037*sin(7.*p.x-.17*clock);
        float curtain=(p.y-silkY)*13.;
        float fringe=.5+.5*sin(p.x*36.+sin(p.x*7.-.29*clock)*2.+curtain*1.7);
        light+=mix(vec3(.42,.47,.75),hue,.44)*exp(-2.4*abs(curtain))*(.085+.12*fringe)*smoothstep(-.55,.03,p.x);
        float transit=fract(clock*.065+.32);
        vec2 streak=p-vec2((.83-1.18*transit)*aspect,.89-.22*transit);
        float beam=exp(-abs(streak.y-streak.x*.19/max(.5,aspect))*360.)*exp(-abs(streak.x)*36.)*smoothstep(.03,.25,transit)*(1.-smoothstep(.61,.88,transit));
        light+=vec3(.90,.83,.69)*beam*.48;
        light+=hue*.17*performanceLight*exp(-3.8*length(p-vec2(.19,.45)));
        gl_FragColor=vec4(base+light*(1.-base),1.);
      }`
  }));
  backdrop.frustumCulled=false;backdrop.renderOrder=-100;scene.add(backdrop);
  const metal=new T.MeshStandardMaterial({color:0xc7985b,metalness:.48,roughness:.42});
  const edge=new T.MeshStandardMaterial({color:0x796846,metalness:.35,roughness:.55});
  const basalt=new T.MeshStandardMaterial({color:0x182d3a,metalness:.24,roughness:.60});
  const stone=new T.MeshStandardMaterial({color:0x354953,metalness:.18,roughness:.67});
  const dais=new T.Group();scene.add(dais);
  function mesh(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);dais.add(o);return o;}
  const profile=[[.02,-.29],[.67,-.28],[.94,-.23],[1.04,-.162],[1.095,-.15],[1.14,-.095],[1.14,-.069],[1.095,-.048],[1.092,-.012],[1.067,.004]];
  const base=mesh(new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),72),basalt,0,0,0);
  base.receiveShadow=true;
  function rim(radius,tube,y,mat){const r=mesh(new T.TorusGeometry(radius,tube,7,85),mat,0,y,0);r.rotation.x=Math.PI/2;return r;}
  rim(1.131,.012,-.083,metal);rim(1.059,.008,.007,metal);rim(1.05,.014,-.160,edge);
  // Engraving modifies diffuse colour; standard direct lighting and cast shadows still reach the top.
  stone.onBeforeCompile=shader=>{
    shader.vertexShader="varying vec2 dialCoord;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\ndialCoord=position.xy;");
    shader.fragmentShader="varying vec2 dialCoord;uniform vec3 dialAccent;\n"+shader.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
      vec2 p=dialCoord;float r=length(p),a=atan(p.y,p.x);
      float aa=max(fwidth(r),.0014);
      float rings=min(min(abs(r-.994),abs(r-.931)),min(abs(r-.766),abs(r-.747)));
      float ink=1.-smoothstep(.0004,.0027+aa,rings);
      float ticks=abs(sin(a*48.))*r;
      ink=max(ink,(1.-smoothstep(.025,.09+fwidth(ticks),ticks))*smoothstep(.948,.951,r)*(1.-smoothstep(.981,.985,r)));
      float petal=(.48+.24*cos(a*4.))*(1.-.39*abs(sin(a*4.)));
      ink=max(ink,.45*(1.-smoothstep(.001,.007+aa,abs(r-petal))));
      float stratum=.5+.5*sin(18.*p.x+7.*p.y+2.*sin(p.y*5.));
      diffuseColor.rgb*=.83+.15*stratum;
      diffuseColor.rgb=mix(diffuseColor.rgb,dialAccent*.54+vec3(.07,.056,.033),ink*.78);`);
    shader.uniforms.courtPulse=performanceLight;shader.uniforms.dialClock=clock;shader.uniforms.dialArrival=arrival;
    shader.fragmentShader="uniform float dialClock,dialArrival,courtPulse;\n"+shader.fragmentShader.replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
      float sweep=.5+.5*cos(a-dialClock*.66);
      float lance=pow(sweep,15.)+.55*pow(.5+.5*cos(a+2.6-dialClock*.36),26.);
      float arcGlow=ink*(.10+.68*lance+.55*dialArrival);
      float blade=dot(p,vec2(.84,.54))-.82*sin(.37*dialClock);
      float reflection=exp(-12.*abs(blade))*(.57+.43*cos(18.*r-3.*a));
      totalEmissiveRadiance+=dialAccent*(arcGlow+.060*lance*smoothstep(.42,1.,r)+reflection*(.15+.24*ink)+courtPulse*ink*.64);`);
    shader.uniforms.dialAccent=accent;bindLitSurface(shader,field);
  };
  const surface=mesh(new T.CircleGeometry(1.068,85),stone,0,.009,0);surface.rotation.x=-Math.PI/2;surface.receiveShadow=true;
  const soles=[new T.Vector3(),new T.Vector3()];
  const shadow=new T.ShaderMaterial({transparent:true,depthWrite:false,
    uniforms:{leftSole:{value:soles[0]},rightSole:{value:soles[1]}},
    vertexShader:'varying vec2 at;void main(){at=(modelMatrix*vec4(position,1.)).xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 at;uniform vec3 leftSole,rightSole;
      float contact(vec3 sole){
        vec2 p=(at-sole.xz)/vec2(.109,.174);
        return .58*exp(-1.22*dot(p,p))*(1.-smoothstep(.04,.38,sole.y));
      }
      void main(){float base=.27*exp(-dot(at*vec2(2.7,4.0),at*vec2(2.7,4.0)));
        float ink=1.-(1.-base)*(1.-contact(leftSole))*(1.-contact(rightSole));
        gl_FragColor=vec4(.037,.041,.070,ink);}`});
  const contact=mesh(new T.PlaneGeometry(2.,1.66),shadow,0,.017,.008);contact.rotation.x=-Math.PI/2;
  // A fine celestial chart has open space around the face. One draw call for all markings.
  const marks=[],colours=[];
  function line(a,b,intensity){
    marks.push(...a,...b);
    for(let j=0;j<2;j++)colours.push(.64*intensity,.75*intensity,.74*intensity);
  }
  function chartArc(rad,lo,hi,light){
    const steps=Math.ceil((hi-lo)*rad*24);
    const coord=(t)=>[Math.cos(t)*rad,1.55+Math.sin(t)*rad,-1.28];
    for(let i=0;i<steps;i++)line(coord(lo+(hi-lo)*i/steps),coord(lo+(hi-lo)*(i+1)/steps),light);
  }
  chartArc(1.26,-.29,2.80,.62);chartArc(1.33,.20,2.35,.30);chartArc(1.51,.70,2.39,.24);
  for(let j=0;j<66;j++){const a=-.29+j*.047,r=j%5===0?1.306:1.278;line([1.26*Math.cos(a),1.55+1.26*Math.sin(a),-1.28],[r*Math.cos(a),1.55+r*Math.sin(a),-1.28],j%5===0?.72:.50);}
  for(const [x,y] of [[-.84,2.49],[1.13,2.09],[.40,2.77]]){
    line([x-.025,y,-1.26],[x+.025,y,-1.26],.89);
    line([x,y-.035,-1.26],[x,y+.035,-1.26],.89);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(marks,3));g.setAttribute('color',new T.Float32BufferAttribute(colours,3));
  const chart=new T.LineSegments(g,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.40,depthWrite:false}));scene.add(chart);
  const key=new T.DirectionalLight(0xffead6,2.65);key.position.set(-3.7,4.2,3.2);key.target.position.set(0,1,0);scene.add(key,key.target);
  key.castShadow=true;key.shadow.mapSize.set(512,512);
  Object.assign(key.shadow.camera,{left:-1.68,right:1.68,top:2,bottom:-1.72,near:.1,far:12});key.shadow.camera.updateProjectionMatrix();key.shadow.bias=-.00065;key.shadow.normalBias=.014;key.shadow.radius=2.0;
  const rimLight=new T.DirectionalLight(0xb8c7ff,2.10);rimLight.position.set(2.5,2.9,-2.6);scene.add(rimLight);
  const fill=new T.DirectionalLight(0xd9dced,.56);fill.position.set(2,.4,3);scene.add(fill);
  scene.add(new T.HemisphereLight(0xe1e3f2,0x896456,.78));

  // A small number of depth-tested flecks catches the light behind the figure.
  const dust=new T.BufferGeometry(),seeds=[];
  for(let i=0;i<54;i++)seeds.push((i*.6180339887)%1,(i*.41421356+.31)%1,(i*.73205081+.13)%1);
  dust.setAttribute("position",new T.Float32BufferAttribute(seeds,3));
  const dustInk=new T.ShaderMaterial({transparent:true,depthWrite:false,toneMapped:false,
    uniforms:{clock,hue,arrival,scale:{value:1}},vertexShader:`uniform float clock,arrival,scale;varying float shine;
      void main(){vec3 seed=position;float phase=6.283*seed.x+clock*(.23+.13*seed.z);
       vec3 p=vec3((seed.x-.5)*4.7+.19*sin(phase),.05+mod(seed.y*3.1+clock*(.038+.038*seed.z),3.1),-1.0+.34*seed.z);
       shine=pow(.5+.5*sin(phase*2.1+seed.y*11.),1.7)*(.45+.4*seed.z)+arrival*.20;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_PointSize=(1.7+4.2*shine)*scale;}`,
    fragmentShader:`varying float shine;uniform vec3 hue;void main(){vec2 q=abs(gl_PointCoord-.5)*2.;
       float star=exp(-3.0*dot(q,q))*(1.-smoothstep(.78,1.,length(q)));
       star+=.3*exp(-12.*min(q.x,q.y)-2.*max(q.x,q.y));gl_FragColor=vec4(mix(hue,vec3(1.,.91,.72),.58),shine*star);}`});
  const specks=new T.Points(dust,dustInk);specks.renderOrder=-3;specks.frustumCulled=false;scene.add(specks);
  // Both native figures and fitted costumes use these same two light directions.
  // The travelling reflection is shaded by the actual animated surface normals.
  function dress(material){
    if(!material?.isMeshStandardMaterial||material.userData.courtDressed)return;
    material.userData.courtDressed=true;
    if(material.userData.studySun)material.userData.studySun.value=keyDirection;
    const compile=material.onBeforeCompile,program=material.customProgramCacheKey();
    material.customProgramCacheKey=()=>program+"-court-prism";
    material.onBeforeCompile=function(shader,renderer){
      compile.call(this,shader,renderer);
      shader.uniforms.courtKey={value:keyDirection};shader.uniforms.courtRim=rimDirection;
      shader.uniforms.courtDye=hue;shader.uniforms.courtPulse=performanceLight;shader.uniforms.courtClock=clock;
      shader.vertexShader="varying vec3 courtNormal,courtPoint;\n"+shader.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
        courtNormal=normalMatrix*objectNormal;courtPoint=(modelMatrix*vec4(transformed,1.)).xyz;`);
      shader.fragmentShader="varying vec3 courtNormal,courtPoint;uniform vec3 courtKey,courtRim,courtDye;uniform float courtClock,courtPulse;\n"+shader.fragmentShader.replace("#include <tonemapping_fragment>",`
        {
        vec3 cn=normalize(courtNormal),ck=normalize(mat3(viewMatrix)*courtKey),cr=normalize(mat3(viewMatrix)*courtRim);
        vec3 ev=vec3(0.,0.,1.);
        float keySide=smoothstep(-.30,.58,dot(cn,ck)),faces=smoothstep(.04,.64,dot(cn,ev));
        float edge=pow(1.-clamp(dot(cn,ev),0.,1.),1.45)*smoothstep(-.30,.72,dot(cn,cr));
        float moving=dot(courtPoint,vec3(.63,.51,.24))-.77-.43*sin(courtClock*.48);
        float silk=exp(-7.8*abs(moving))*smoothstep(-.14,.75,dot(cn,ck));
        vec3 body=max(gl_FragColor.rgb,vec3(0.)),pigment=sqrt(clamp(diffuseColor.rgb,0.,1.));
        float value=dot(pigment,vec3(.23,.64,.13));
        vec3 shade=mix(vec3(.82,.86,.99),vec3(1.075,1.025,.96),keySide);
        vec3 returnLight=vec3(.13,.068,.049)*(1.-keySide)*faces*smoothstep(-.20,.68,-cn.y);
        gl_FragColor.rgb=body*shade+pigment*returnLight;
        gl_FragColor.rgb+=mix(vec3(.61,.78,1.),courtDye,.53)*edge*(.20+.46*value+.18*courtPulse);
        gl_FragColor.rgb+=vec3(1.,.76,.46)*silk*(.032+.10*value)*(.35+.65*faces);
        }
        #include <tonemapping_fragment>`);
    };
    material.needsUpdate=true;
  }
  const metals=[0xdabd88,0xa7cad7,0xb8a6cf,0xdeab76,0xdbb086,0xb1c9dc,0xbacdda];
  return {set(id,ratio,feet,time=0,entrance=0,scale=1,daisScale=1,energy=0){
      dais.scale.set(daisScale,1,daisScale);
      const phase=time*.58,turn=Math.sin(phase);
      clock.value=time;performanceLight.value=energy;arrival.value=entrance;aspect.value=ratio;
      if(id!==lastId){lastHue.copy(hue.value);targetHue.setHex(palettes[id]);colourMix=lastId<0?1:0;lastId=id;}
      const elapsed=Math.min(.12,Math.max(0,time-lastTime));lastTime=time;colourMix=Math.min(1,colourMix+elapsed*2.1);
      stars.value+=(id-stars.value)*(1-Math.exp(-elapsed*3));
      hue.value.copy(lastHue).lerp(targetHue,colourMix*colourMix*(3-2*colourMix));dustInk.uniforms.scale.value=scale;
      key.position.set(-3.3+1.04*turn,4.0+.46*Math.sin(phase*.7),2.9+.40*Math.cos(phase));
      keyDirection.copy(key.position).sub(key.target.position).normalize();
      rimLight.position.set(2.6+.4*Math.cos(phase),2.1+.45*turn,-2.1);
      rimDirection.value.copy(rimLight.position).sub(key.target.position).normalize();
      rimLight.color.copy(hue.value);rimLight.intensity=2.4+.42*turn+.78*entrance;
      rimInk.value.set(hue.value.r,hue.value.g,hue.value.b).multiplyScalar(.65+.19*turn+.65*entrance);
      chart.rotation.z=.022*Math.sin(time*.24);
      for(let j=0;j<2;j++){if(feet?.[j])feet[j].getWorldPosition(soles[j]);else soles[j].set(0,1,0);}
      skyMap.value=panorama.paint(ratio);accent.value.setHex(metals[id]);},
    sleep(){skyMap.value=null;panorama.sleep();},
    keyDirection,rimInk,key,dress};
}
