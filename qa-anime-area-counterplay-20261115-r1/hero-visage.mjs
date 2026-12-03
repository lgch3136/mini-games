// Face features are laid out on the same head surface that the jaw uses.
// The eye opening, eyelid, iris and expression share coordinates even in profile.
export function sculptPortrait(T,id,head,add){
  const human=[
    {jaw:.86,wide:1.01,skin:0xf3c3a0,ink:0x4a3532,hair:0x96632f,iris:0x47849a},
    null,{jaw:.78,wide:.96,skin:0xf1cbbc,ink:0x563a40,hair:0x736a70},
    {jaw:1.05,wide:1.05,skin:0xe6b187,ink:0x382c30,hair:0x272530,iris:0x302f35},
    {jaw:.78,wide:1.03,skin:0xf1bc93,ink:0x473333,hair:0x372d30,iris:0x332f30}
  ][id];
  const jaw=human.jaw,wide=human.wide;
  const bands=[[-.112,.053*jaw,.068,.066],[-.080,.102*jaw,.109,.064],[-.052,.155*jaw,.138,.054],
    [-.012,.190*jaw,.16,.043],[.035,.209*wide,.178,.033],[.086,.228*wide,.196,.024],
    [.137,.237*wide,.207,.015],[.190,.238*wide,.211,.008],[.251,.231*wide,.206,.004],
    [.310,.216,.192,-.003],[.360,.183,.169,-.012],[.410,.108,.107,-.021],[.434,.025,.027,-.030]];
  function section(y){
    let j=1;while(j<bands.length-1&&y>bands[j][0])j++;
    const l=bands[j-1],h=bands[j],u=Math.max(0,Math.min(1,(y-l[0])/(h[0]-l[0])));
    return [l[1]+(h[1]-l[1])*u,l[2]+(h[2]-l[2])*u,l[3]+(h[3]-l[3])*u];
  }
  function relief(x,y,front){
    const g=(cx,cy,wx,wy)=>Math.exp(-(((x-cx)/wx)**2+((y-cy)/wy)**2));
    return Math.pow(Math.max(0,front),1.35)*(
      .022*g(.128,.088,.060,.051)-.012*g(.093,.157,.055,.032)+.027*g(0,.133,.030,.075)
      +.045*g(.001,.082,.033,.025)+.011*g(.04,.006,.078,.040)+.006*g(.109,.217,.066,.022));
  }
  function faceZ(x,y){const [rx,rz,z]=section(y),c=Math.sqrt(Math.max(.009,1-(x/rx)**2));return z+rz*c+relief(Math.abs(x),y,c);}
  function skinMesh(points,indices,tint,gloss,colors){
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(indices);g.computeVertexNormals();g.userData.fieldGloss=gloss;return add(head,g,tint);
  }
  const p=[],c=[],ix=[],steps=23,segments=36;
  for(let k=0;k<=steps;k++){
    const y=-.112+.546*k/steps,[rx,rz,z]=section(y);
    for(let i=0;i<segments;i++){
      const theta=i/segments*Math.PI*2,s=Math.sin(theta),f=Math.cos(theta),x=rx*s;
      p.push(x,y,z+rz*f+relief(Math.abs(x),y,f));
      const cheek=Math.exp(-(((Math.abs(x)-.148)/.062)**2+((y-.095)/.048)**2))*Math.max(0,f);
      const jawShadow=(1-Math.max(0,Math.min(1,(y+.105)/.132)))*.18;
      c.push(1.-jawShadow,.992-cheek*.095-jawShadow,.965-cheek*.115-jawShadow*.76);
      if(k){const lo=(k-1)*segments+i,n=(k-1)*segments+(i+1)%segments;ix.push(lo,n,lo+segments,n,n+segments,lo+segments);}
    }
  }
  skinMesh(p,ix,human.skin,.265,c);
  // A strip bounded by two curves, resting just off the real cheek. Winding follows its side.
  function patch(side,x0,x1,lo,hi,tint,depth,bulge=0,gloss=.18){
    const ps=[],inds=[],nx=x1-x0<.04?8:15,ny=bulge>.002?4:2;
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny,x=side*(x0+(x1-x0)*u),y=lo(u)+(hi(u)-lo(u))*v;
      ps.push(x,y,faceZ(x,y)+depth+bulge*Math.sin(Math.PI*u)*Math.sin(Math.PI*v));
      if(i&&j){const a=(j-1)*(nx+1)+i-1,b=a+1,d=a+nx+1;
        if(side>0)inds.push(a,b,d,b,d+1,d);else inds.push(a,d,b,b,d,d+1);}
    }
    skinMesh(ps,inds,tint,gloss);
  }
  function stroke(points,width,tint,depth){
    const ps=[],inds=[];
    const curve=new T.CatmullRomCurve3(points.map(([x,y])=>new T.Vector3(x,y,0)));
    const samples=curve.getPoints(Math.max(8,points.length*3));
    for(let i=0;i<samples.length;i++){
      const t=i/(samples.length-1),a=samples[i],tangent=curve.getTangent(t),w=width*(.22+.78*Math.sin(Math.PI*t)**.62);
      for(const side of [-1,1]){
        const x=a.x-side*tangent.y*w,y=a.y+side*tangent.x*w;ps.push(x,y,faceZ(x,y)+depth);
      }
      if(i){const k=i*2-2;inds.push(k,k+2,k+1,k+1,k+2,k+3);}
    }
    skinMesh(ps,inds,tint,.17);
  }
  function eye(side){
    const luffy=id===4,goku=id===3,x0=.027,x1=luffy?.164:.175;
    const axis=t=>(goku?.132:luffy?.146:.142)+(goku?.039:luffy?.009:.028)*t;
    const curve=t=>Math.sin(Math.PI*Math.max(0,Math.min(1,t)))**.76;
    const top=t=>axis(t)+(luffy?.040:goku?.019:.031)*curve(t);
    const bot=t=>axis(t)-(luffy?.037:goku?.023:.027)*curve(t);
    patch(side,x0,x1,bot,top,0xfff7e3,.007,.004,.29);
    const irisX=.083,irisR=luffy?.016:goku?.023:.026,cy=axis((irisX-x0)/(x1-x0));
    function lens(cx,rx,cy,ry,tint,depth){
      const low=t=>Math.max(bot((cx+(2*t-1)*rx-x0)/(x1-x0))+.0005,cy-ry*Math.sqrt(Math.max(0,1-(2*t-1)**2)));
      const high=t=>Math.max(low(t),Math.min(top((cx+(2*t-1)*rx-x0)/(x1-x0))-.001,cy+ry*Math.sqrt(Math.max(0,1-(2*t-1)**2))));
      patch(side,cx-rx,cx+rx,low,high,tint,depth,.0008,.40);
    }
    lens(irisX,irisR,cy,irisR*1.16,human.iris,.014);
    if(id===0)lens(irisX,.013,cy+.002,.026,0x263a43,.016);
    lens(irisX-.006*side,.0047,cy+.012,.0055,0xfff8dc,.019);
    patch(side,x0-.001,x1,top,t=>top(t)+(.002+(goku?.009:.007)*curve(t)),human.ink,.019);
    patch(side,x0,x1,t=>bot(t)-(.0015+.003*curve(t)),bot,0x986652,.012);
    const brow=t=>top(t)+(goku?.012:.018)+.004*curve(t);
    patch(side,x0,x1+.003,brow,t=>brow(t)+(goku?.020:id===0?.013:.008)*curve(t),human.hair,.013);
    if(id===0)for(let i=0;i<3;i++)stroke([[.103*side,.087-.019*i],[.147*side,.085-.020*i],[.189*side,.098-.022*i]],.0036,0x80574a,.007);
    if(luffy&&side===1){
      stroke([[.110,.093],[.136,.085],[.159,.087]],.0028,0xa46256,.008);
      for(const x of [.125,.143])stroke([[x,.093],[x-.003,.081]],.0024,0x98564d,.009);
    }
  }
  if(id!==2){eye(-1);eye(1);}
  stroke([[-.011,.071],[.001,.066],[.018,.073]],.0029,0xa96f5b,.005);
  if(id===4){
    const lo=t=>-.014-.029*Math.sin(Math.PI*t),hi=t=>-.012+.021*(t-.3)**2+.002*Math.sin(Math.PI*t);
    patch(1,-.074,.077,lo,hi,0x843f45,.007,.002);
    patch(1,-.069,.072,t=>hi(t)-.009*Math.sin(Math.PI*t),hi,0xffebd2,.011);
  }else{
    const rise=id===2?.014:id===3?.006:.010;
    stroke([[-.052,.002],[-.022,-.003],[.013,-.003],[.052,rise]],id===3?.004:.0037,0x925e55,.006);
    stroke([[-.022,-.016],[.008,-.019],[.027,-.014]],.0025,0xffd7b9,.007);
  }
  head.scale.set(id===4?1.08:1.065,id===3?1.025:1.055,1.035);
}
