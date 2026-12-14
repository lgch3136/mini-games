/* 月池双桥 · a transparent, cached deck over a painted pond.
   Water = solid, jade/wood = passable. All boundaries use the live tile map.
   No gameplay clocks, PRNG, input, collision or pickups are changed here. */
const Moonpond=(()=>{
  const pond=new Image();
  pond.src='moonpond.webp';
  const TAU=Math.PI*2;
  function rect(c,color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function path(c,color,pts,outline=false,width=1) {
    c.beginPath(); c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    if(outline){c.strokeStyle=color;c.lineWidth=width;c.stroke()}
    else {c.closePath();c.fillStyle=color;c.fill()}
  }
  function dot(c,color,x,y,r,ry=r){c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,ry,0,0,TAU);c.fill()}
  function halo(c,x,y,r,col){
    let g=c.createRadialGradient(x,y,.5,x,y,r);
    g.addColorStop(0,col+'ab');g.addColorStop(1,col+'00');dot(c,g,x,y,r)
  }
  function shade(c,y,h,...cols){let g=c.createLinearGradient(0,y,0,y+h);cols.forEach((a,k)=>g.addColorStop(k/(cols.length-1),a));return g}
  function water(c,t,fork) {
    c.save();
    if(pond.naturalWidth){c.save(); c.translate(880,0); c.scale(-1,1); c.drawImage(pond,0,0,880,704); c.restore()}
    else rect(c,'#062933',0,0,880,704);
    rect(c,shade(c,0,198,'#00151ed0','#02202e6b','#061e2200'),0,0,880,198);
    if(!fork){c.restore();return}
    // Reflections sit beneath the bridge so glints never touch a pickup.
    c.globalCompositeOperation='screen';
    for(let j=0;j<16;j++){
      const x=(j*239+73)%751+61, y=(j*157+86)%478+192, f=(t*.32+j*.39)%1;
      c.globalAlpha=.21*Math.sin(Math.PI*f);c.strokeStyle='#96ffed';c.lineWidth=1;
      c.beginPath();c.ellipse(x,y,5+f*23,2+f*8,-.15,.45*Math.PI,1.45*Math.PI);c.stroke()
    }
    for(let j=0;j<23;j++){
      let x=(j*271+130)%780+50+Math.sin(t*.87+j)*10, y=(j*157+73)%485+170+Math.sin(t+j)*4;
      c.globalAlpha=.48+.38*Math.sin(j+t*1.3);halo(c,x,y,6,'#ff9621');dot(c,'#ffe687',x,y,1.15)
    }
    c.restore()
  }
  function post(c,x,y,jade){
    c.save();c.translate(x,y);
    dot(c,'#07131ecf',0,4,6,4);
    rect(c,'#241725',-4,-7,8,12);rect(c,jade?'#26726c':'#862e25',-3,-5,6,9);
    rect(c,'#ffd996',-3,0,6,1);
    path(c,'#382136',[-6,-6,0,-11,6,-6,6,-3,-6,-3]);
    path(c,jade?'#b8f4d7':'#ffe6a0',[-5,-6,0,-10,5,-6,0,-4]);
    rect(c,'#f6b452',-5,-5,10,1);c.restore()
  }
  function brick(c,pen) {
    // Same 48px blast target as before. Only the patrol seal has black iron battens.
    c.save();
    rect(c,'#331824',.5,-2,47,49);
    for(let row=0;row<3;row++){
      let widths=row%2?[12,22,12]:[23,23],p=1;
      for(const w of widths){
        let y=-1+row*14;
        rect(c,shade(c,y,13,'#ffcb63',row===0?'#ef8533':'#dc6124','#a13423'),p+.6,y+.4,w-1,13.1);
        rect(c,'#fff1b5',p+2,y+1,w-4,1);rect(c,'#ffbf71',p+1,y+2,1,9);
        rect(c,'#ffa75270',p+4,y+5,w*.38,2.3);
        p+=w
      }
    }
    rect(c,'#672221',1,41,46,4);rect(c,'#bc5623',3,41,42,1.5);
    if(pen){
      for(const b of [6,34]){
        rect(c,'#281c2a',b,-3,8,48);rect(c,'#5e4947',b+2,-3,4,45);
        for(const j of [3,19,35])dot(c,'#ffe5a6',b+4,j,1.8)
      }
      path(c,'#57212a',[15,14,24,6,33,14,33,26,24,34,15,26]);
      path(c,'#ffe095',[18,16,24,12,30,16,24,15]);rect(c,'#fff6c9',23,17,2,7);dot(c,'#fff6c9',24,27,1)
    } else {
      path(c,'#84301b',[20,3,24,7,21,13,28,17,24,24,26,18,18,13,22,7]);
    } c.restore()
  }
  function deck(c,map,ox,oy){
    const ok=(x,y)=>map[y]?.[x]===0||map[y]?.[x]===2;
    const each=fn=>{for(let y=0;y<map.length;y++)for(let x=0;x<map[y].length;x++)if(ok(x,y)){
      c.save();c.translate(ox+48*x,oy+48*y);fn(x,y);c.restore()
    }};
    // Deck pilings, then continuous edging only on non-passable sides.
    each((x,y)=>{
      rect(c,'#00131e77',-4,8,57,56);rect(c,'#00131edb',-3,4,54,55);
      if(!ok(x,y+1)){
        rect(c,'#51232a',0,45,48,11);rect(c,'#a35130',0,47,48,4);
        for(const k of [5,38]){rect(c,'#45222b',k,50,6,12);rect(c,'#ce7542',k,51,2,7)}
      }
    });
    each((x,y)=>{
      const jade=y<=4&&x>=3, pen=y>=6;
      rect(c,jade?'#144349':'#572327',0,0,48,48);
      if(jade){
        const v=(x*3+y*7)%5;
        rect(c,shade(c,0,48,'#c7eed3',v%2?'#83bb9f':'#76b4a5','#437d7c'),.5,.5,47,47);
        path(c,'#c7e1b455',[1,1,42,1,22,18,2,24]);
        path(c,'#e7ffe7a1',[2,46,2,2,46,2],true,1.5);
        path(c,'#306c6e',[2,46,46,46,46,2],true,1.25);
        for(const x0 of [8,40])for(const y0 of [8,40]){
          c.save();c.translate(x0,y0);c.scale(x0===8?1:-1,y0===8?1:-1);
          path(c,'#366a6088',[7,-1,-1,-1,-1,7,3,7,3,3,7,3,7,-1],true,1.2);
          c.restore();
        }
        if(v===3)path(c,'#25615a66',[20,1,18,7,22,9,18,16],true);
        if(y===3&&!(x%2)){
          path(c,'#477d6f88',[17,24,24,17,31,24,24,31]);path(c,'#e3f6c9a0',[19,24,24,19,29,24,24,29])
        }
      }else{
        c.save();if(x===1||pen){c.translate(48,0);c.rotate(Math.PI/2)}
        for(let j=0;j<3;j++){
          const p=16*j, v=(j*7+x+y)%3;
          const col=pen?['#b25245','#bc5943','#c76350'][v]:['#c58247','#d59558','#c78945'][v];
          rect(c,shade(c,0,48,pen?'#d56f58':'#f0ac6c',col,pen?'#8d3933':'#a25434'),p+.5,0,15,47.5);
          rect(c,'#ffe59695',p+1,.5,1.5,46);
          rect(c,'#54251e44',p+13,0,1,48);
          path(c,'#632c263e',[p+6,1,p+6,13,p+4,18,p+5,27,p+8,31,p+7,43],true);
          if(v===1){dot(c,'#672f2952',p+8,22,2.7,6);dot(c,'#ed975e',p+8,22,1.5,4)}
          for(const n of [6,42]){dot(c,'#552d2a',p+8,n,1.6);dot(c,'#f9d792',p+7.7,n-.65,.8)}
        }
        c.restore()
      }
      for(let j=0;j<4;j++){
        if(ok(x+[0,1,0,-1][j],y+[-1,0,1,0][j]))continue;
        c.save();c.translate(24,24);c.rotate(j*Math.PI/2);c.translate(-24,-24);
        rect(c,'#211e24',-.5,-3,49,7);rect(c,jade?'#257f72':pen?'#97272b':'#943c27',0,-2,48,4);
        rect(c,jade?'#acffde':'#ffce77',0,-2,48,1.5);
        rect(c,'#f8b764',4,-2,3,4);rect(c,'#f5ad63',41,-2,3,4);
        c.restore()
      }
      if(pen&&y===8)for(let a=0;a<2;a++)path(c,'#ffe9a984',[13,26+a*9,24,19+a*9,35,26+a*9],true,3);
    });
    each((x,y)=>{
      const j=y<=4&&x>=3;
      if(!ok(x-1,y)&&!ok(x,y-1))post(c,1,0,j);
      if(!ok(x+1,y)&&!ok(x,y-1))post(c,47,0,j);
      if(!ok(x,y+1)&&!ok(x-1,y))post(c,0,48,j);
      if(!ok(x,y+1)&&!ok(x+1,y))post(c,47,48,j);
    });
    each((x,y)=>{if(map[y][x]===2)brick(c,y===6)})
  }
  function pagoda(c,x,y,lit,progress,noEnemy,t){
    c.save();c.translate(x,y);
    const color=lit?'#66fff0':'#ffb849', ink='#241626';
    halo(c,0,-21,lit?75:50,color);
    rect(c,ink,-24,-35,48,60);rect(c,'#9c281d',-22,-29,44,51);
    rect(c,shade(c,-22,50,lit?'#167f89':'#4c2126',lit?'#35cabc':'#8d352b',lit?'#bcfff1':'#cb7237'),-16,-22,32,45);
    rect(c,'#481b29',-1,-22,2,44);
    for(let j of [-1,1]){
      c.save();c.scale(j,1);
      rect(c,'#912523',17,-26,7,48);rect(c,'#ff7440',18,-26,2,48);
      for(let y of [-23,13]){rect(c,ink,15,y,11,6);rect(c,'#ffd582',16,y+1,9,3)}
      for(let y of [-12,-6,8,14])dot(c,'#ffd287',11,y,1.35);
      rect(c,ink,24,-28,1,12);
      halo(c,27,-13,10,color);dot(c,'#ac291d',27,-13,4,6);dot(c,'#ffca55',27,-13,2.7,4);rect(c,'#ffbf58',26,-7,2,4);
      c.restore()
    }
    rect(c,ink,-24,18,48,6);rect(c,'#ffd781',-23,18,46,2);rect(c,'#c57537',-22,21,44,1);
    // Swept tiled roof; four lit stones are the three letters and the patrol.
    path(c,ink,[-33,-41,-18,-42,0,-56,18,-42,33,-41,26,-33,-26,-33]);
    path(c,shade(c,-55,21,'#4ba497','#193d45','#0c222c'),[-33,-42,-16,-43,0,-55,17,-42,33,-42,24,-35,-25,-35]);
    for(let i=-3;i<=3;i++)path(c,'#82bbb2',[i*4,-50+Math.abs(i)*3,i*7,-37],true,1.25);
    path(c,'#ffce68',[-34,-43,-27,-38,27,-38,34,-43],true,2.4);
    path(c,'#ffc65a',[0,-62,5,-55,0,-50,-5,-55]);dot(c,'#fffad7',0,-56,1.8);
    rect(c,ink,-23,-36,46,13);rect(c,'#ebb462',-25,-24,50,2);
    for(let j=0;j<4;j++){
      let x=-16.5+j*11,on=j===3?noEnemy:progress>j;
      path(c,on?(j===3?'#8effec':'#ffee90'):'#81544b',[x,-34,x+4,-30,x,-26,x-4,-30]);
      if(on)halo(c,x,-30,6,color)
    }
    dot(c,ink,0,0,13);c.strokeStyle=color;c.lineWidth=1.5;c.stroke();
    if(lit){
      halo(c,0,0,17+2*Math.sin(t*6),color);const pts=[];
      for(let i=0;i<10;i++){let a=i*Math.PI/5-Math.PI/2,r=i%2===0?11:5;pts.push(Math.cos(a)*r,Math.sin(a)*r)}
      path(c,'#fffcd4',pts)
    }else{
      c.strokeStyle='#ffe69c';c.lineWidth=2.5;c.beginPath();c.arc(0,-2,4,Math.PI,TAU);c.stroke();
      rect(c,'#ffd269',-6.5,-2,13,9);rect(c,'#6f3928',-1.1,0,2.2,4)
    }
    c.restore()
  }
  function label(c,x,y,s,color){
    c.save();c.translate(x,y);c.font=innerWidth<550?'800 21px system-ui,sans-serif':'800 15px system-ui,sans-serif';c.textBaseline='middle';c.textAlign='center';
    const w=Math.ceil(c.measureText(s).width*.5)+18;
    const h=innerWidth<550?16:12;const pts=[-w+8,-h,w-8,-h,w,-1,w-8,h,-w+8,h,-w,0,-w+8,-h];
    path(c,'#062129',pts);path(c,color,pts,true,1.3);dot(c,'#ffd997',-w+7,0,2);dot(c,'#ffd997',w-7,0,2);
    c.fillStyle=color;c.fillText(s,0,0);c.restore()
  }
  function shadeHero(c,p){
    c.save();dot(c,'#15202ad9',p.px,p.py+14,18,7);c.strokeStyle='#fff7af';c.lineWidth=1.5;c.stroke();c.restore()
  }
  return {water,deck,pagoda,label,shadeHero}
})();
