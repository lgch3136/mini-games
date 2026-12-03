// An evening sky, layered mountain silhouettes and an engraved brass astrolabe.
export function celestialCourt(T,scene){
  const accent={value:new T.Color()},sky={value:new T.Vector3()},aspect={value:1};
  const backdrop=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{skyTint:sky,screenAspect:aspect},depthWrite:false,depthTest:false,toneMapped:false,
    vertexShader:`varying vec2 plane;void main(){plane=uv;gl_Position=vec4(position.xy,.999,1.);}`,
    fragmentShader:`varying vec2 plane;uniform vec3 skyTint;uniform float screenAspect;
    float h(vec2 p){return fract(sin(dot(p,vec2(78.233,39.41)))*42158.731);}
    float hash1(float i){return fract(sin(i*74.49+3.7)*37832.233);}
    float noise1(float x){float i=floor(x),f=fract(x);return mix(hash1(i),hash1(i+1.),f*f*(3.-2.*f));}
    float ridge(float x,float seed){return .52*noise1(x*4.+seed)+.27*noise1(x*11.+seed)+.14*noise1(x*23.+seed)+.07*noise1(x*49.+seed);}
    void main(){
      vec2 uv=plane;
      vec2 p=vec2((uv.x-.62)*screenAspect,uv.y-.38);
      float glow=exp(-2.15*dot(p,p))*exp(-.58*abs(p.y));
      vec3 c=mix(vec3(.036,.073,.137),skyTint,glow*(.94-.28*uv.y)) + .017*uv.y;
      vec2 moon=vec2((uv.x-.865)*screenAspect,uv.y-.79);float mr=length(moon);
      float disc=1.-smoothstep(.027,.0285,mr),shade=1.-smoothstep(.0263,.028,length(moon-vec2(.009,.006)));
      c+=vec3(.41,.43,.36)*disc*(1.-shade)+vec3(.031,.055,.063)*exp(-mr*12.);
      float x=uv.x*screenAspect,cloud=noise1(uv.y*8.+noise1(x*2.)*1.1)+.45*noise1(uv.y*25.+noise1(x*3.)*1.75);
      c+=vec3(.047,.052,.065)*smoothstep(.7,1.25,cloud)*glow;
      vec2 cell=vec2(x,uv.y)*73.;vec2 id=floor(cell),star=fract(cell)-vec2(h(id),h(id+9.1));
      float d=length(star);c+=vec3(.56,.65,.64)*(1.-smoothstep(.012,.088,d))*step(.94,h(id+3.67))*smoothstep(.24,.62,uv.y);
      float far=.15+.17*ridge(x,6.),mid=.10+.14*ridge(x,17.),near=.030+.13*ridge(x,.2);
      float farMask=1.-smoothstep(far-.001,far+.002,uv.y);
      c=mix(c,mix(.53*skyTint,vec3(.11,.16,.21),.29),farMask);
      c+=vec3(.067,.088,.099)*exp(-abs(uv.y-far)*72.)*(.48+.52*glow);
      c=mix(c,mix(.29*skyTint,vec3(.068,.105,.137),.43),1.-smoothstep(mid-.0015,mid+.002,uv.y));
      c=mix(c,vec3(.038,.069,.087),1.-smoothstep(near-.001,near+.002,uv.y));
      c*=.87+.13*(1.-smoothstep(.53,1.03,length((uv-.5)*1.35)));
      c+=(h(floor(gl_FragCoord.xy))-.5)*.0043;
      gl_FragColor=vec4(c,1.);
    }`}));
  backdrop.frustumCulled=false;backdrop.renderOrder=-100;scene.add(backdrop);
  const metal=new T.MeshStandardMaterial({color:0xc7985b,metalness:.48,roughness:.42});
  const edge=new T.MeshStandardMaterial({color:0x796846,metalness:.35,roughness:.55});
  const basalt=new T.MeshStandardMaterial({color:0x182d3a,metalness:.24,roughness:.60});
  const stone=new T.MeshStandardMaterial({color:0x354953,metalness:.18,roughness:.67});
  function mesh(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o;}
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
    shader.uniforms.dialAccent=accent;
  };
  const surface=mesh(new T.CircleGeometry(1.068,85),stone,0,.009,0);surface.rotation.x=-Math.PI/2;surface.receiveShadow=true;
  const shadow=new T.ShaderMaterial({transparent:true,depthWrite:false,
    vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 v;void main(){float p=dot(v,v);gl_FragColor=vec4(.013,.024,.034,.40*(1.-smoothstep(.0,.95,p)));}'});
  const contact=mesh(new T.PlaneGeometry(1.36,.81),shadow,0,.016,.008);contact.rotation.x=-Math.PI/2;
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
  const key=new T.DirectionalLight(0xffe3be,2.65);key.position.set(-3.7,4.2,3.2);key.target.position.set(0,1,0);scene.add(key,key.target);
  key.castShadow=true;key.shadow.mapSize.set(512,512);
  Object.assign(key.shadow.camera,{left:-1.68,right:1.68,top:2,bottom:-1.72,near:.1,far:12});key.shadow.camera.updateProjectionMatrix();key.shadow.bias=-.00065;key.shadow.normalBias=.014;key.shadow.radius=2.0;
  const rimLight=new T.DirectionalLight(0xa3d8ff,2.65);rimLight.position.set(2.5,2.9,-2.6);scene.add(rimLight);
  const fill=new T.DirectionalLight(0xb8d1e7,.46);fill.position.set(2,.4,3);scene.add(fill);
  scene.add(new T.HemisphereLight(0xd1e1ee,0x483341,.82));
  const pulse=new T.PointLight(0xa4dfff,0,3.8,2);scene.add(pulse);
  const palettes=[[.19,.43,.56,0xe6b46e],[.14,.44,.60,0x83d4dd],[.31,.33,.56,0xbcabea],[.39,.32,.46,0xffb767],[.14,.43,.46,0xeab379]];
  return {set(id,ratio){const [r,g,b,colour]=palettes[id];sky.value.set(r,g,b);accent.value.setHex(colour);aspect.value=ratio;},
    keyDirection:key.position.clone().sub(key.target.position).normalize(),pulse,key};
}
