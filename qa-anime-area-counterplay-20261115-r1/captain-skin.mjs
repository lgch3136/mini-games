import {mountInk,expression} from "./portrait-ink.mjs?v=courtface1";
import {readTriangles} from "./hero-indices.mjs?v=courtface1";
import {bindImpact} from "./surface-impact.mjs?v=ink67b320cbdbc4";

// The authoring mesh is already unwrapped and smoothed. No camera-relative
// portrait blending, normal generation or three-view registration at runtime.
export function readCaptain(T,data) {
  const d=new DataView(data),height=d.getFloat32(4,true),anchors=[];
  const count=d.getUint32(200,true),faces=d.getUint32(204,true);
  const index=readTriangles(d,count,faces,208+16*count);
  for(let i=0;i<16;i++)anchors.push(new T.Vector3().fromArray(new Float32Array(data,8+i*12,3)).multiplyScalar(height));
  let offset=208;
  function unpack(rows,cols,scale) {
    const out=new Float32Array(rows*cols);
    for(let k=0;k<cols;k++){let v=0;for(let i=0;i<rows;i++){v+=d.getInt16(offset,true);offset+=2;out[i*cols+k]=v/scale;}}
    return out;
  }
  const rest=unpack(count,3,24000),positions=rest.map(x=>x*height);
  const normals=new Int8Array(count*3);
  for(let axis=0;axis<3;axis++)for(let i=0;i<count;i++)normals[i*3+axis]=d.getInt8(offset++);
  const uv=unpack(count,2,32767),joints=new Uint8Array(count*4),weights=new Uint8Array(count*4);
  for(let k=0;k<2;k++)for(let i=0;i<count;i++)joints[4*i+k]=d.getUint8(offset++);
  for(let i=0;i<count;i++){weights[4*i]=d.getUint8(offset++);weights[4*i+1]=255-weights[4*i];}
  const g=new T.BufferGeometry();
  g.setIndex(new T.BufferAttribute(index,1));g.setAttribute("position",new T.BufferAttribute(positions,3));
  g.setAttribute("studyRest",new T.BufferAttribute(rest,3));g.setAttribute("uv",new T.BufferAttribute(uv,2));
  g.setAttribute("normal",new T.BufferAttribute(normals,3,true));g.setAttribute("skinIndex",new T.BufferAttribute(joints,4));
  g.setAttribute("skinWeight",new T.BufferAttribute(weights,4,true));
  g.computeBoundingSphere();g.userData.sharedStudy=true;
  return {geometry:g,anchors,height,captain:true};
}
export function captainMaterial(T,study) {
  const mat=new T.MeshStandardMaterial({map:study.map,vertexColors:!!study.geometry.attributes.color,roughness:.82,metalness:.015,side:T.DoubleSide});
  mat.userData.expression=expression(T);
  mat.userData.studyFigure=true;mat.userData.impactUniform={value:0};mat.userData.fieldContact={value:new T.Vector3(0,1,0)};
  const portraitAtlas=study.id!==4;
  mat.customProgramCacheKey=()=>"portrait-relief-"+study.id+"-"+study.height;
  mat.onBeforeCompile=shader=>{
    // The three fitted heads have separate UV islands for skin, hair and hardware.
    // Keep the ship captain's independently unwrapped texture in its own material family.
    const islands=portraitAtlas?`float sheet=(1.-vMapUv.y)*2304.;
      float hair=max(step(511.,sheet)*(1.-step(724.,sheet)),step(.751,vMapUv.x)*(1.-step(246.,sheet)));
      float skin=(1.-step(320.,sheet))*(1.-step(.75,vMapUv.x));
      float steel=step(325.,sheet)*(1.-step(432.,sheet))*(1.-step(.375,vMapUv.x));
      steel=max(steel,step(447.,sheet)*(1.-step(473.,sheet))*step(.275,vMapUv.x)*(1.-step(.321,vMapUv.x)));
      `:`float sheet=(1.-vMapUv.y)*1792.;
      float hair=step(878.,sheet)*(1.-step(895.,sheet))*step(.106,vMapUv.x)*(1.-step(.211,vMapUv.x));
      float steel=.0;float skin=(1.-step(210.,sheet))*(1.-step(.75,vMapUv.x));`;
    shader.fragmentShader=shader.fragmentShader.replace("#include <map_fragment>",`
      vec4 wovenBase=diffuseColor;
      #include <map_fragment>
      if(vMapUv.x<0.)diffuseColor=wovenBase;
      float materialCut=1.-step(-1.5,vMapUv.x);
      vec2 knitCoord=vec2(dressFit.x+.56*dressFit.z,dressFit.y-.36*dressFit.z)*vec2(141.,202.);
      vec2 fibreLimit=fwidth(knitCoord);
      float warpDetail=1.-smoothstep(.28,.67,max(fibreLimit.x,fibreLimit.y));
      if(materialCut>.5){
        vec2 k=knitCoord*6.2831853;
        float micro=(.066*sin(k.y)*cos(k.x)+.041*sin(k.x+.5*k.y))*warpDetail;
        float grain=.028*sin(k.x*.111+.6*cos(k.y*.06))+.013*sin(k.y*.376);
        diffuseColor.rgb*=1.+micro+grain;
      }
      #if POSE_ID == 4
        float sy=(1.-vMapUv.y)*1792.;
        float px=vMapUv.x*1024.;
        bool underside=(px>768. && sy>399. && sy<514.);
        bool brim=(px<=768. && sy>=774. && sy<=879.);
        bool crown=(px>768. && sy<256.);
        vec2 strawCoord=vec2(atan(dressFit.x,dressFit.z+.034)*27.,(crown?sy*.113:sy*.227));
        vec2 sd=fwidth(strawCoord);
        if(underside||brim||crown){
          float th=strawCoord.x;float cr=strawCoord.y+.066*sin(th*.26);
          float crossing=cos(6.283*(th+.45*floor(cr)));
          float twill=cos(6.283*cr)*(.69+.31*crossing);
          float ridge=(1.-smoothstep(.22,.64,sd.y))*(.21*twill-.27*smoothstep(.72,.99,fract(cr)));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.67,.369,.121),.42);
          diffuseColor.rgb*=(1.+ridge+.093*crossing*(1.-smoothstep(.29,.76,sd.x)))*(underside?.71:1.);
        }
      #endif
      #if POSE_ID == 0 || POSE_ID == 2 || POSE_ID == 5
        if(vMapUv.x>.751&&(1.-vMapUv.y)<.104){
          vec2 fibre=vMapUv*vec2(260.,85.);
          diffuseColor.rgb*=(1.+.039*cos(6.28*fibre.x+sin(fibre.y*2.6)));
          #if POSE_ID == 0
            diffuseColor.rgb*=vec3(1.11,1.06,.76);
          #endif
        }
      #endif
    `);
    shader.fragmentShader=shader.fragmentShader.replace("#include <roughnessmap_fragment>","#include <roughnessmap_fragment>\n"+islands+
      "if(vMapUv.x<0.){skin=0.;hair=0.;steel=smoothstep(.36,.77,vMapUv.y);}roughnessFactor=clamp(.84-.32*hair-.48*steel-.13*skin,.28,.89);");
    shader.vertexShader="varying vec3 dressFit;\n"+shader.vertexShader.replace("#include <project_vertex>","#include <project_vertex>\ndressFit=position.xyz;");
    shader.fragmentShader="varying vec3 dressFit;\n"+shader.fragmentShader.replace("#include <tonemapping_fragment>",`
      vec3 n=inverseTransformDirection(normalize(normal),viewMatrix);float key=smoothstep(-.45,.8,dot(n,normalize(vec3(-.42,.72,.52))));
      vec3 dyed=diffuseColor.rgb*mix(vec3(.65,.71,.82),vec3(1.10,1.045,.98),key);
      vec3 cameraRay=normalize(vViewPosition),viewN=normalize(normal);
      float grazing=pow(clamp(1.-abs(dot(viewN,cameraRay)),0.,1.),2.8);
      float back=smoothstep(-.08,.69,dot(n,normalize(vec3(.55,.39,-.65))));
      vec3 reflection=reflect(-cameraRay,viewN);
      vec2 twill=vMapUv.x < -1.5?(dressFit.xy+vec2(.38,-.40)*dressFit.z):vMapUv;
      float thread=dot(twill,vMapUv.x < -1.5?vec2(108.,-144.):vec2(211.,-303.));
      float weave=(1.-smoothstep(.19,.54,fwidth(thread)))*sin(thread*6.283);
      float weftMask=(1.-max(skin,max(hair,steel)))*max(step(0.,vMapUv.x),step(vMapUv.x,-1.5));
      dyed*=1.+.064*weave*weftMask;
      gl_FragColor.rgb=mix(gl_FragColor.rgb,dyed,.31);
      float roll=dot(n,normalize(vec3(-.32,.63,.70)));
      float fibre=pow(max(0.,1.-abs(roll-.71)),7.);
      vec3 glints=vec3(.096,.111,.151)*(.32+.68*key)*hair*fibre;
      glints+=steel*(vec3(.20,.24,.31)*smoothstep(.29,.46,reflection.y)+vec3(.46,.33,.18)*smoothstep(.87,.978,reflection.z));
      glints+=pow(clamp(1.-abs(dot(viewN,cameraRay)),0.,1.),3.)*(.027+.037*weftMask)*vec3(.54,.74,1.);
      gl_FragColor.rgb+=glints*(1.-clamp(gl_FragColor.rgb,0.,1.));
      gl_FragColor.rgb+=grazing*back*(1.-.43*weftMask)*(vec3(.058,.089,.125)*(.34+hair+steel)+vec3(.080,.033,.022)*skin);
      #include <tonemapping_fragment>`);
    mountInk(shader,mat,study.id,study.height);
    bindImpact(shader,mat);
  };
  return mat;
}
