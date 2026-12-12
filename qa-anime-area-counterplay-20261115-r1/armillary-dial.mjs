// The plasterwork is fixed. Two engraved metal rotors turn inside its bearings.
const turn = Math.PI * 2;
const outerPeriod = 48000, innerPeriod = 70000;
export function dialGeometry(width,height,pivot){
  const portrait=pivot===.5;
  return {x:width*pivot,y:height*(portrait?.43:.478),r:Math.min(height*.494,width*(portrait?.53:.268)),floor:height*.925};
}
function engrave(canvas,outer,diameter,density){
  const pixels=Math.ceil(diameter*density);
  canvas.width=canvas.height=pixels;
  // Static artwork is read once when the first 3D frame is presented.
  // Retain it in software while the compositor only animates its transform.
  const g=canvas.getContext("2d",{willReadFrequently:true});
  g.setTransform(pixels/2.16,0,0,pixels/2.16,pixels/2,pixels/2);
  function ring(radius,width,ink,start=0,end=turn){
    g.beginPath();g.arc(0,0,radius,start,end);g.lineWidth=width;g.strokeStyle=ink;g.stroke();
  }
  function polygon(points,color){
    g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=color;g.fill();
  }
  function tick(x,y,X,Y,ink,width){
    g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.lineWidth=width;g.strokeStyle=ink;g.stroke();
  }
  if(outer){
    // Recessed enamel sectors separated by machined brass bridges.
    for(let sector=0;sector<12;sector++){
      const a=sector*turn/12;
      ring(.982,.028,"#192c38",a+.052,a+.437);
      ring(.991,.0046,"#e0b977",a+.052,a+.437);
      ring(.970,.0038,"#614f3c",a+.052,a+.437);
      ring(.982,.012,sector%3?"#4b6871":"#77928b",a+.070,a+.418);
      for(let f=0;f<10;f++){
        const t=a+f*turn/120;
        g.save();g.rotate(t);const deep=f===0?.035:f===5?.025:.014;
        tick(.964-deep,0,.964,0,"#352e29",f===0?.008:.0048);
        tick(.964-deep,.003,.962,.003,"#f3d6a4",.0024);g.restore();
      }
      g.save();g.rotate(a);
      polygon([[.937,0],[.966,-.019],[1.010,-.014],[1.024,0],[1.010,.014],[.966,.019]],"#322f30");
      polygon([[.940,0],[.967,-.014],[1.006,-.010],[1.016,0]],"#f8dfab");
      polygon([[.940,0],[.968,.014],[1.006,.010],[1.016,0]],"#a57b4d");
      if(sector%3===0){
        polygon([[.953,0],[.973,-.011],[1.001,0],[.973,.011]],"#182e37");
        polygon([[.958,0],[.974,-.007],[.991,0],[.974,.007]],sector===0?"#ffca83":"#8addd3");
      }
      g.restore();
    }
  }else{
    ring(.906,.006,"#94856d");ring(.888,.0028,"#d6bd805d");
    for(let i=0;i<8;i++){
      const a=i*turn/8;
      ring(.900,.016,"#203944",a+.045,a+.34);
      ring(.907,.0038,"#cbac7a",a+.045,a+.34);
      for(let j=0;j<6;j++){
        g.save();g.rotate(a+.06+j*.048);
        tick(.893,0,.903,0,"#a4c8be",.0028);g.restore();
      }
      g.save();g.rotate(a);
      const active=i===0||i===3||i===6;
      polygon([[.919,-.020],[.918,.020],[active?.837:.866,0]],"#403e38");
      polygon([[.912,-.014],[.908,.004],[active?.846:.877,0]],active?"#f1d291":"#b4beae");
      if(active){
        polygon([[.907,-.013],[.906,.013],[.872,0]],"#31575c");
        tick(.872,0,.901,-.007,"#8ce5d6",.0038);
      }
      g.restore();
    }
  }
}
function lightStamp(){
  const tile=document.createElement("canvas");tile.width=tile.height=96;
  const g=tile.getContext("2d"),halo=g.createRadialGradient(48,48,0,48,48,48);
  for(const [offset,ink] of [[0,"#fff3d5"],[.075,"#ffeabbdb"],[.23,"#ffe0a567"],[.52,"#ffc48620"],[1,"#ffba7900"]])halo.addColorStop(offset,ink);
  g.fillStyle=halo;g.fillRect(0,0,96,96);return tile;
}
export function hasPaint(canvas,x,y){
  if(canvas.width<3||canvas.height<3)return false;
  const g=canvas.getContext("2d");
  if(!g||g.isContextLost?.())return false;
  try {
    const patch=g.getImageData(Math.floor(x)-1,Math.floor(y)-1,3,3).data;
    for(let i=3;i<patch.length;i+=4)if(patch[i])return true;
    return false;
  } catch {
    // Browsers with canvas readback disabled can still display the artwork.
    return true;
  }
}
export function armillaryDial(view){
  const aperture=document.createElement("div"),bearing=document.createElement("div");
  aperture.className="dial-aperture";aperture.setAttribute("aria-hidden","true");
  bearing.className="dial-bearing";aperture.append(bearing);view.insertBefore(aperture,view.querySelector(".sky-stars"));
  const rotors=[true,false].map(outer=>{
    const canvas=document.createElement("canvas");canvas.className="dial-wheel "+(outer?"dial-limb":"dial-vernier");
    bearing.append(canvas);return canvas;
  });
  const stamp=lightStamp();
  let key="",running=false,speed=1,animations=[];
  const stoppedAt=[0,0];
  function resize(w,h,pivot){
    const {x,y,r}=dialGeometry(w,h,pivot),side=2.16*r;
    // The wheels are transparent square surfaces, even where the brass
    // occupies only a few pixels. Bound them independently of phone DPR.
    const density=Math.min(Math.max(1.3,devicePixelRatio||1),2048/Math.max(1,side));
    const next=[w,h,pivot,density].join("/");
    if(next===key)return;key=next;
    Object.assign(bearing.style,{left:(x-side*.5)+"px",top:(y-side*.5)+"px",width:side+"px",height:side+"px"});
    rotors.forEach((c,i)=>engrave(c,i===0,side,density));
    if(!animations.length)animations=rotors.map((c,i)=>{
      const start=i?-13:7,finish=start+(i?-360:360);
      const a=c.animate([{transform:"rotate("+start+"deg)"},{transform:"rotate("+finish+"deg)"}],{duration:i?innerPeriod:outerPeriod,iterations:Infinity,easing:"linear",fill:"both"});
      a.playbackRate=speed;a.currentTime=stoppedAt[i];if(!running)a.pause();return a;
    });
  }
  function run(on,quiet){
    const nextSpeed=quiet?.65:1;
    if(nextSpeed!==speed){speed=nextSpeed;for(const a of animations)a.updatePlaybackRate(speed);}
    if(running===on)return;running=on;
    for(const a of animations){if(on)a.play();else a.pause();}
  }
  function illuminate(g,w,h,pivot,phase,quiet){
    if(!animations.length)return;
    const {x,y,r,floor}=dialGeometry(w,h,pivot);
    const theta=((animations[0].currentTime||0)/outerPeriod+7/360)*turn;
    const hot=!quiet&&(phase==="release"||phase==="contact");
    g.save();g.globalCompositeOperation="screen";
    // Only a fitting passing the fixed upper-left key light throws a strong specular.
    for(let i=0;!quiet&&i<12;i++){
      const angle=theta+i*turn/12,c=Math.cos(angle),s=Math.sin(angle);
      const glint=Math.pow(Math.max(0,c*-.80+s*-.60),5);
      const xx=x+c*r*.977,yy=y+s*r*.977;
      if(yy>floor-r*.03||glint<.06)continue;
      const span=r*(hot?.25:.18);
      g.globalAlpha=glint*.9;g.drawImage(stamp,xx-span/2,yy-span*.19,span,span*.38);
      g.globalAlpha=glint*.62;g.drawImage(stamp,xx-span*.075,yy-span*.33,span*.15,span*.66);
    }
    // A pair of moving, foreshortened reflections stays on the stone below the lip.
    g.save();g.beginPath();g.rect(0,floor,w,h-floor);g.clip();
    for(const offset of [0,Math.PI]){
      const angle=(quiet?.35:theta)+offset,xx=x+Math.cos(angle)*r*.82,yy=floor+r*(.11+.074*Math.sin(angle));
      const width=r*(.36+.12*Math.cos(angle));
      g.globalAlpha=hot?.60:.34;g.drawImage(stamp,xx-width/2,yy-r*.039,width,r*.078);
      g.globalAlpha=hot?.44:.20;g.drawImage(stamp,xx-width*.36,yy-r*.009,width*.72,r*.018);
    }
    g.restore();g.restore();
  }
  function release(){
    if(!animations.length)return;
    animations.forEach((a,i)=>{
      stoppedAt[i]=a.currentTime||0;a.cancel();
      rotors[i].width=1;rotors[i].height=1;
    });
    animations=[];key="";
  }
  function checkArtwork(){
    // The two inlaid lozenges at three o'clock are opaque irrespective
    // of rotation, which lives in CSS and never touches the backing store.
    if(!animations.length)return;
    for(const [i,c] of rotors.entries()){
      const x=c.width*(.5+(i?.889:.977)/2.16);
      if(!hasPaint(c,x,c.height/2)){key="";break;}
    }
  }
  return {resize,run,illuminate,release,checkArtwork,invalidate(){key="";}};
}

