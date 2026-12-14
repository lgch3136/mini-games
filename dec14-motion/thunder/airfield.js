// Lantern Strait. All geometry is scenery; the navigation cues are anchored
// at actual escort positions by the convoy renderer. One recycled tiled strip.
"use strict";
const StraitArt=(()=>{
  let deck, width, height;
  const period=672;
  function poly(c,color,...coords){
    c.fillStyle=color;c.beginPath();c.moveTo(coords[0],coords[1]);
    for(let i=2;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);
    c.closePath();c.fill();
  }
  function paint(c,w,h){
    let state=1931;
    function r(){state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;}
    function rect(color,...args){c.fillStyle=color;c.fillRect(...args);}
    function light(x,y,radius,rgb){
      const g=c.createRadialGradient(x,y,0,x,y,radius);
      g.addColorStop(0,rgb+'a6');g.addColorStop(.3,rgb+'3d');g.addColorStop(1,rgb+'00');
      rect(g,x-radius,y-radius,2*radius,2*radius);
    }
    function dot(x,y,size,color){c.fillStyle=color;c.beginPath();c.arc(x,y,size,0,Math.PI*2);c.fill();}
    function ink(color,alpha=1){
      c.strokeStyle=color;c.lineWidth=alpha;c.stroke();
    }
    const mid=w*.5,half=Math.min(176,Math.max(w*.195,98));
    const rail=mid-half,quay=rail-19;
    const lake=c.createLinearGradient(0,0,w,0);
    for(const [t,col] of [[0,'#102c45'],[.15,'#10516a'],[.3,'#0b243c'],[.65,'#091d31'],[.86,'#12576b'],[1,'#0b2940']])lake.addColorStop(t,col);
    rect(lake,0,0,w,h);
    for(let i=0;i<1450;i++){
      const x=r()*w,y=r()*h,l=4+r()*26;
      poly(c,i%4?'#6ccff111':'#00133626',x,y,x+l,y-2,x+l*.3,y+1.5);
    }
    function hangar(x,y,size,variant){
      c.save();c.translate(x,y);c.scale(size,size);
      poly(c,'#06172adc',6,21,30,0,121,0,146,24,146,107,127,140,6,140);
      poly(c,'#1b364b',0,14,18,0,125,0,136,15,136,104,118,128,0,128);
      rect('#294959',0,16,136,2);rect('#11243b',4,107,127,10);
      for(let i=0;i<7;i++)rect('#dd987e',14+i*14,112,6,1);
      rect('#101f35',28,25,99,78);rect('#426579',24,18,95,76);rect('#16374d',27,21,91,72);
      for(let j=0;j<2;j++){
        const y=30+j*30;
        rect('#435d6d',35,y,43,22);rect('#17364b',37,y+2,40,20);
        for(let k=0;k<5;k++)rect('#27485c',39+k*7,y+4,4,16);
      }
      for(let i=0;i<2;i++){
        const y=42+i*30;
        dot(97,y,14,'#5a7582');dot(97,y,13,'#122640');dot(97,y,9,'#2f4e5d');
        c.save();c.translate(97,y);
        for(let s=0;s<7;s++){c.rotate(Math.PI*2/7);poly(c,'#122d45',0,0,-1,-9,3,-11,3,-4);}
        dot(0,0,2,'#b4b5a6');c.restore();
      }
      for(let i=0;i<6;i++){rect('#3b6478',1,24+i*12,15,9);rect('#0a2034',3,25+i*12,12,6);}
      if(variant){
        for(let k=0;k<2;k++){
          const cx=44+k*18;rect('#163246',cx,16,14,84);rect('#567785',cx+2,16,10,83);
          for(let i=0;i<10;i++)rect('#2d4e65',cx+2,17+i*8,10,4);
        }
      }
      light(126,16,22,'#ff8a51');dot(126,16,2,'#ffd298');
      light(19,97,18,'#48d6ff');rect('#92f3ff',12,96,14,2);
      c.restore();
    }
    for(const side of [-1,1]){
      c.save();if(side===1){c.translate(w,0);c.scale(-1,1);}
      if(quay>20){
        const scale=Math.min(1.2,quay/207);
        const offset=side===1?84:5;
        for(const y of [40+offset,348+offset]){
          const edge=quay-17,base=Math.max(0,edge-137*scale);
          rect('#091b2b',base-23,y+7,156*scale+30,132*scale);
          rect('#365163',0,y+25,base+20,39);rect('#142d45',0,y+28,base+20,31);
          rect('#507485',0,y+48,base,1);
          for(let k=0;k<16;k++)rect('#6d6c5a',k*15,y+40,9,2);
          hangar(base-14,y,scale,y>300);
          for(let k=0;k<4;k++){
            const a=quay-65+k*13,b=y+164,cargo=k%2?'#365268':'#73444d';
            rect('#132338',a+3,b+5,12,28);rect(cargo,a,b,11,28);
            for(let j=0;j<4;j++)rect('#142d4255',a+1,b+3+j*6,10,3);
          }
          for(let j=0;j<27;j++)rect('#8af8fa26',edge-96+r()*22,y+161+r()*82,8+r()*18,1.5);
        }
        if(rail>180){
          const x=quay*.27,y=327+offset;
          dot(x,y,42,'#132238');dot(x,y,39,'#2c5066');dot(x,y,35,'#162e43');
          c.beginPath();c.arc(x,y,28,0,Math.PI*2);ink('#72909a',1.4);
          rect('#567486',x-12,y-15,5,30);rect('#567486',x+7,y-15,5,30);rect('#567486',x-10,y-2,21,5);
        }
      }
      rect('#051529',rail-19,0,24,h);rect('#244459',rail-13,0,11,h);rect('#011526',rail-9,0,5,h);
      for(let y=0;y<h;y+=42){
        rect('#375971',rail-20,y,24,8);rect('#132537',rail-19,y+6,24,5);
        if(y%84===0){rect('#116583',rail-12,y+11,6,16);rect('#51b6cb',rail-10,y+13,2,11);}
      }
      c.restore();
    }
    const strip=c.createLinearGradient(rail,0,w-rail,0);
    for(const [t,col] of [[0,'#1d3c52'],[.066,'#122c46'],[.33,'#0b1e36'],[.5,'#10263e'],[.67,'#0b1e36'],[.94,'#122c46'],[1,'#1d3c52']])strip.addColorStop(t,col);
    rect(strip,rail,0,half*2,h);
    for(let j=0;j<6;j++){
      const y=j*112;
      rect('#06162a7d',rail,y,half*2,1);rect('#45769224',rail,y+1,half*2,1);
      rect('#42617a59',mid-1,y+53,2,36);
      if(j%3===1)poly(c,'#4f759143',mid-25,y+28,mid,y+13,mid+25,y+28,mid,y+20);
    }
    for(const side of [-1,1]){
      const x=mid+half*side;
      c.save();c.translate(x,0);c.scale(-side,1);
      rect('#568298',0,0,1.5,h);rect('#223950',3,0,11,h);
      rect('#8db2ba7a',15,0,1.5,h);rect('#29526e5d',34,0,1,h);
      for(let y=0;y<h;y+=84){
        rect('#19263f',3,y+13,11,42);rect('#356584',5,y+16,7,36);
        rect('#5692a6',7,y+19,3,25);
        light(9,y+32,29,'#2cc7ff');rect('#c8f7ff',7,y+20,3,18);
        rect('#a3bace58',23,y+17,3,6);rect('#a3bace58',23,y+26,3,6);
      }
      for(let y=84;y<h;y+=336){
        for(let j=0;j<6;j++){const v=y+j*9;poly(c,'#657484',-12,v+7,-3,v,-3,v+4,-12,v+11);}
        for(let j=0;j<4;j++)rect('#34506780',43+5*j,y,3,22);
      }
      c.restore();
    }
    for(let i=0;i<5300;i++)rect(i%2?'#8dd5ff0d':'#00092424',r()*w,r()*h,1+r()*2,1+r());
  }
  function ground(){
    const w=Math.ceil(W),h=period;
    if(!deck||w!==width){
      width=w;height=h;deck=document.createElement("canvas");deck.width=w;deck.height=h;
      paint(deck.getContext("2d",{alpha:false}),w,h);
    }
    ctx.save();
    const y=reducedMotion.matches?0:Math.round(Game.time*76)%height;
    for(let v=y-height;v<H;v+=height)ctx.drawImage(deck,0,v);
    ctx.restore();
  }
  function glow(c,x,y,w,h,color){
    c.save();c.translate(x,y);c.scale(w,h);
    const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,color+'88');g.addColorStop(.6,color+'39');g.addColorStop(1,color+'00');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function wake(role){
    const cruiser=role==='cruiser',cargo=role==='cargo';
    const color=cruiser?'#d052e3':cargo?'#3cebc9':'#417eff';
    ctx.save();glow(ctx,0,0,cruiser?89:59,cruiser?40:45,color);
    if(cruiser){
      for(const dy of [-6,6]){
        const g=ctx.createLinearGradient(-104,0,-51,0);g.addColorStop(0,'#ff7a2400');g.addColorStop(.87,'#ff8252cc');g.addColorStop(1,'#ffe68d');
        poly(ctx,g,-105,dy,-48,dy-3,-48,dy+3);
      }
    }else if(cargo){
      for(const dx of [-9,9])poly(ctx,'#38fad960',dx-3,21,dx+3,21,dx,54);
    }
    ctx.restore();
  }
  function tag(x,y,label,color,hull=-1){
    ctx.save();ctx.translate(x,y);ctx.font='bold 12px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
    const s=Math.ceil(ctx.measureText(label).width/2)+7;
    ctx.fillStyle='#031324ed';ctx.strokeStyle=color+'8a';ctx.lineWidth=1;
    ctx.beginPath();ctx.roundRect(-s,-10,s*2,hull===-1?20:27,5);ctx.fill();ctx.stroke();
    ctx.fillStyle=color;ctx.fillText(label,0,0);
    if(hull!==-1)for(let k=0;k<3;k++){
      ctx.fillStyle=k<hull?color:'#552d43';ctx.fillRect(-19+14*k,9,10,4);
    }
    ctx.restore();
  }
  function cargo(ship,moving,counter,manual,num){
    const min=counter||!moving?102:74;
    // Keep a stable side over an entire traverse whenever the width allows.
    const side=ship.x+min+56<W?1:-1;
    const fit=ship.x+side*min;
    tag(fit-ship.x,-5,moving?'运输机':'运输机 · 固定待援','#88ffdc',ship.hull);
    if(counter)tag(fit-ship.x,26,(manual?'战机储能 ':'拦截反击 ')+num+'/3','#b5fff1',num);
  }
  function missile(e){
    ctx.save();ctx.translate(e.x,e.y);ctx.rotate(Math.atan2(e.vy,e.vx)+Math.PI/2);
    glow(ctx,0,3,18,24,'#ff6b18');
    const trail=ctx.createLinearGradient(0,8,0,39);trail.addColorStop(0,'#fffa91');trail.addColorStop(.25,'#ff7831');trail.addColorStop(1,'#ff3d1200');
    poly(ctx,trail,-4,6,4,6,0,39);
    const shell=[0,-12,6,-4,6,6,10,12,3,11,0,9,-3,11,-10,12,-6,6,-6,-4];
    ctx.lineJoin='round';poly(ctx,'#ff7a29',...shell);ctx.lineWidth=2;ctx.strokeStyle='#320e27';ctx.stroke();
    poly(ctx,'#fff5b7',0,-10,4,-4,3,3,-3,3,-4,-4);
    ctx.fillStyle='#fff9df';ctx.fillRect(-3,5,6,2);
    ctx.restore();
    ctx.save();ctx.textAlign='center';ctx.font='bold 10px monospace';ctx.lineWidth=3;ctx.strokeStyle='#300f22';ctx.fillStyle='#ffe4a8';
    const x=e.x>W-34?e.x-28:e.x+28;ctx.strokeText('1HP',x,e.y-5);ctx.fillText('1HP',x,e.y-5);ctx.restore();
  }
  return {ground,wake,cargo,missile,tag,glow};
})();
