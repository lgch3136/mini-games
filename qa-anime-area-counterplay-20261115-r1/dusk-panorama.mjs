// One continuous painting for the exhibition. Coordinates run across the
// entire view. The 3-D camera can rotate independently of the distant horizon.

  function hash(i,seed){
    let v=Math.imul(i^seed,0x45d9f3b);
    v=Math.imul(v^(v>>>16),0x45d9f3b);return ((v^(v>>>16))>>>0)/4294967296;
  }
  function noise(x,seed){
    const i=Math.floor(x),f=x-i,t=f*f*(3-2*f);
    return (1-t)*hash(i,seed)+t*hash(i+1,seed);
  }
export function paintDusk(image,ratio){
    const w=Math.max(384,Math.min(1536,Math.round(830*ratio)));
    const h=Math.max(300,Math.min(1024,Math.round(w/ratio)));
    if(image.width===w&&image.height===h)return;
    image.width=w;image.height=h;
    const ctx=image.getContext("2d",{alpha:false});
    const gradient=(y1,y2,stops)=>{
      const g=ctx.createLinearGradient(0,y1,0,y2);
      for(const [at,color] of stops)g.addColorStop(at,color);return g;
    };
    ctx.fillStyle=gradient(0,h,[[0,"#14192d"],[.30,"#25314b"],[.61,"#474e6a"],[.80,"#8b8190"],[1,"#c3a599"]]);
    ctx.fillRect(0,0,w,h);
    const haze=ctx.createRadialGradient(w*.60,h*.74,0,w*.60,h*.74,h*.90);
    haze.addColorStop(0,"rgba(252,196,157,.31)");haze.addColorStop(.55,"rgba(185,149,151,.08)");
    haze.addColorStop(1,"rgba(132,117,137,0)");ctx.fillStyle=haze;ctx.fillRect(0,0,w,h);
    // Cirrus is a series of closed, tapered brush strokes. Both ends have
    // zero thickness and fade out before reaching the edge of a stroke.
    for(let j=0;j<21;j++){
      const cx=w*hash(j,412),cy=h*(.36+.36*hash(j,177));
      const reach=h*(.10+.28*hash(j,613)),thick=h*(.008+.017*hash(j,311));
      ctx.save();ctx.translate(cx,cy);ctx.rotate(-.055-.044*hash(j,66));ctx.scale(reach,thick);
      const mist=ctx.createRadialGradient(-.13,0,0,0,0,1);
      mist.addColorStop(0,"rgba(255,213,186,.061)");mist.addColorStop(.48,"rgba(238,207,195,.029)");
      mist.addColorStop(1,"rgba(214,193,199,0)");ctx.fillStyle=mist;ctx.fillRect(-1,-1,2,2);ctx.restore();
    }
    for(let j=0;j<Math.min(205,90*ratio);j++){
      const x=hash(j,105)*w,y=hash(j,149)*h*.59,r=(.38+hash(j,173)*.76)*h/760;
      ctx.fillStyle="rgba(244,232,206,"+((.20+.52*hash(j,405))*(1-y/h))+" )";
      ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill();
    }
    const moonX=.872*w,moonY=h*.249,moonR=h*.025;
    ctx.save();ctx.translate(moonX,moonY);ctx.rotate(-.49);ctx.beginPath();ctx.arc(0,0,moonR,Math.PI*.39,Math.PI*1.39);
    ctx.bezierCurveTo(-moonR*.58,-moonR*.20,-moonR*.18,moonR*.64,moonR*Math.cos(Math.PI*.39),moonR*Math.sin(Math.PI*.39));
    ctx.fillStyle="#ebd9bd";ctx.fill();ctx.restore();
    const ranges=[
      [.719,.105,9,"#79788a","#9c8e96"],[.778,.120,74,"#596379","#758094"],
      [.842,.138,132,"#404d65","#48596e"],[.929,.169,281,"#2f3c51","#28384a"],
      [1.025,.132,322,"#202e3e","#1a2937"]
    ];
    for(const [base,depth,seed,light,dark] of ranges){
      const ridge=x=>{
        const u=x/h;return h*(base-depth*(.54*noise(3.15*u,seed)+.26*noise(7.9*u,seed+1)+.14*noise(17*u,seed+2)+.06*noise(42*u,seed+3)));
      };
      ctx.beginPath();ctx.moveTo(-2,h+2);for(let x=-2;x<=w+2;x+=2)ctx.lineTo(x,ridge(x));
      ctx.lineTo(w+2,h+2);ctx.closePath();ctx.fillStyle=gradient(h*(base-depth),h*base,[[0,light],[1,dark]]);ctx.fill();
      // Thin lit slopes end inside their own mountain face.
      ctx.save();ctx.clip();
      for(let x=8;x<w-8;x+=7){
        const y=ridge(x);if(y>ridge(x-5)||y>=ridge(x+5))continue;
        const run=h*(.020+.048*hash(x,seed)),fall=h*(.020+.066*hash(x,seed+41));
        ctx.beginPath();ctx.moveTo(x,y);ctx.bezierCurveTo(x-run*.23,y+fall*.25,x-run*.45,y+fall*.72,x-run,y+fall);
        ctx.lineTo(x-run*.79,y+fall*.33);ctx.lineTo(x-run*.24,y+fall*.11);ctx.closePath();
        ctx.fillStyle="rgba(222,201,192,.074)";ctx.fill();
      }
      ctx.strokeStyle="rgba(224,202,186,.085)";
      for(let j=0;j<32*ratio;j++){
        const x=w*hash(j,seed+80),y=ridge(x),drop=h*(.011+.034*hash(j,seed+90));
        ctx.lineWidth=.7+hash(j,seed+20);ctx.beginPath();ctx.moveTo(x,y+.4);
        ctx.bezierCurveTo(x-drop*.13,y+drop*.26,x-drop*.47,y+drop*.63,x-drop*.53,y+drop);ctx.stroke();
      }ctx.restore();
    }
    const veil=ctx.createLinearGradient(0,0,w,0);veil.addColorStop(0,"rgba(11,18,32,.37)");veil.addColorStop(.53,"rgba(15,23,39,0)");veil.addColorStop(1,"rgba(15,23,39,.10)");
    ctx.fillStyle=veil;ctx.fillRect(0,0,w,h);
}

export function duskPanorama(T){
  let texture=null,aspect=0;
  const image=document.createElement("canvas");
  function paint(ratio){
    if(texture&&Math.abs(ratio-aspect)<.003)return texture;
    aspect=ratio;
    // A resized canvas needs fresh GPU storage. Reusing the old, wider texture
    // can leave part of the previous horizon visible at the right-hand edge.
    texture?.dispose();paintDusk(image,ratio);
    texture=new T.CanvasTexture(image);texture.colorSpace=T.NoColorSpace;
    texture.generateMipmaps=false;texture.minFilter=texture.magFilter=T.LinearFilter;
    return texture;
  }
  return {paint,sleep(){texture?.dispose();texture=null;aspect=0;image.width=image.height=1;}};
}
