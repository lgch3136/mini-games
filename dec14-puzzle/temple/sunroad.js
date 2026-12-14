/* 日轮古道. Adds to the existing instanced batches. Visuals are a pure
   function of world metres and the renderer's interpolated time; no game RNG.
   x is lateral, y up, +z toward the runner. The playable width stays ±3.15. */
const ink='#12333b', jade='#177569', ochre='#dd873b', brass='#f6bb60', ivory='#ffdf9a';
function seed(x){const n=Math.sin(7.05+x*73.17)*7142.83; return n-Math.floor(n)}
function count(r){return r.batches.rock.count+r.batches.cube.count+r.batches.pole.count+r.batches.box.count}
function rosette(r,x,y,z,a,side){
  // A raised sun over the keystone. A copper boss surrounded by carved rays.
  r.batches.pole.add(x,y,z,a*.86,.14,a*.86,ink,Math.PI*.33,0,0);
  r.batches.pole.add(x,y+.05,z+.09,a*.63,.13,a*.63,brass,Math.PI*.33,0,0);
  r.rock(x,y+.115,z+.174,a*.39,a*.34,a*.32,'#ff942b');
  for(let n=0;n<10;n++){
    const p=n*Math.PI/5,u=.49*a,l=Math.cos(p)*u;
    r.batches.cube.add(x+Math.sin(p)*u,y+l*.87,z-l*.49,.087*a,(n%2?.18:.32)*a,.09, n%2?'#ce7c39':'#ffd683',-.53,0,-p)
  }
  r.cube(x,y-a*.37,z-.3,a*.66,.4,.48,side===1?'#38756b':'#337763')
}
function palms(r,x,y,z,m,a){
  // Clumps of tapered leaves rather than a ring of spheres.
  const side=Math.sign(x);
  r.rock(x,y,z,a*.62,a*.75,a*.72,'#25483e');
  for(let j=0;j<9;j++){
    const p=j*2.4+m,L=(.50+seed(j+m)*.48)*a;
    const hx=Math.sin(p),hz=Math.cos(p),rise=(.15+(j%3)*.17)*a;
    const col=['#268862','#4db474','#146253','#2a946d','#91bc62'][j%5];
    r.batches.rock.add(x+hx*L*.51,y+rise*.52,z+hz*L*.51,.33*a,Math.max(.12,a*.17),L*1.38,col,-Math.atan2(rise,L),p,0);
    if(j%3===2&&a>.99)r.batches.rock.add(x+hx*L,y+rise*.77,z+hz*L,.19*a,.14*a,L*.65,'#52a759',.6,p,0)
  }
  if(m%2===0){
    for(let j=-1;j<2;j++){
      r.rock(x+j*.16*a,y+(.49+.13*(j===0))*a,z+.14*a,.19*a,.33*a,.22*a,j?'#f45438':'#ffbd45',.26*j)
    }
  }
}
function bank(r,side,z,k,phase){
  const t=r.time, x=v=>side*v;
  const moss=phase===1?'#2c6f75':'#376f59';
  // Waterfall mouths and stone shelves end outside the rail.
  if(phase!==2){
    for(let i=0;i<6;i++){
      const h=seed(i*7+k),d=x(5.28+i*.8),p=z+h*1.72;
      r.rock(d,-1.14+h*.4,p,1.43,1.06+h,2.26,moss,side*h);
      r.rock(d,-.62+h*.5,p,1.42,.46+h*.22,1.81,i%2?'#4c9762':'#397558',side*h)
    }
    palms(r,x(7.42),.43,z-.42,k+side,1.87);
    palms(r,x(6.94),.36,z+2.39,2*k+side+1,1.17);
    palms(r,x(4.82),-.28,z+2.44,2*k+side-1,.83);
    palms(r,x(7.76),.3,z-2.54,k+1,1.4);
    if((k+side)%3!==0){
      const a=x(7.9),l=2.55+seed(k+side)*1.3;
      // A slender trunk leaning away from the track.
      r.rod([a,0,z+.88],[a+side*.25,l*.58,z+.98],.29,'#70472d');
      r.rod([a+side*.25,l*.58,z+.98],[a-side*.13,l,z+1.16],.22,'#995830');
      palms(r,a-side*.13,l,z+1.16,2*k+1,1.96)
    }
    for(let i=0;i<3;i++){
      let a=4.4+i*.22,d=z+2.6;
      r.cube(x(a),-1.84,d,.25,3.6,.13,['#267d8b','#45afaf','#74cfc6'][i]);
      r.cube(x(a),-3.36+((t*2.1+i*.71)%3.02),d+.09,.04,.58,.03,'#bae8d7');
      r.rock(x(a),-3.47,d+.37,.84,.21,.92,'#a2dece')
    }
  }else{
    for(let i=0;i<5;i++){
      const a=x(5.3+i*.55);
      r.batches.rock.add(a,1.16,z+1.74,.61,.62+seed(i+k)*3,.72,i%2?'#3a8e97':'#7abfc1',0,.43,-(i-2)*.33)
    }
  }
  if(phase===0){
    const front=((k+side)%3===0)?-1.6:1.6;
    rosette(r,x(5.19),2.74,z+front+.46,1.02,side);
    for(const f of [-1.6,1.6]){
      // Recessed lintels, hanging vines, two-tone column fluting.
      r.cube(x(5.19),2.4,z+f,.94,.22,.82,'#b28b55');
      r.cube(x(5.19),2.53,z+f,.96,.085,.84,'#d8b977');
      for(const a of [4.18,6.18]){
        for(let b of [.26,1.49])r.cube(x(a),b,z+f,a<5?.48:.5,.075,a<5?.42:.65,ochre);
        let i=seed(k*16+side+a+f);
        let y=2.28+i*.25,d=z+f+.43;
        r.rock(x(a),y,d-.36,.82,.28,.87,'#438656');
        r.cube(x(a),y-.29,d,.036,.72,.05,'#236447');
        for(let j=0;j<4;j++)r.rock(x(a)+.064*(j%2?1:-1),y-.18*j,d+.03,.19,.25,.1,j%2?'#4f9d51':'#1d714e')
      }
    }
    // Cloth pennants carry the same mark as the fork signs.
    const bx=x(3.94);
    r.cube(bx,1.73,z+.95,.5,.93,.04,'#a22a26');
    r.box(bx,1.82,z+.99,.26,.26,.04,'#ffc455',0,0,Math.PI/4);
    r.cube(bx,1.37,z+.99,.49,.046,.04,brass)
  }
}
function tiki(r,s,z,k){
  const x=3.41*s,t=r.time*5+k;
  r.cube(x,.02,z,.37,1.58,.4,'#205158');
  r.cube(x,.68,z,.47,.15,.47,ochre);
  r.cube(x,.79,z,.41,.14,.43,ink);
  r.cube(x,.87,z,.5,.06,.47,brass);
  r.rock(x,.98,z,.32,.43,.31,'#ff6720');
  r.batches.rock.add(x+.042*Math.sin(t),1.14,z+.035,.23,.42+.12*Math.sin(t*1.5),.16,'#ffcc53',0,0,.17*Math.sin(t));
  r.rock(x,1.09,z+.095,.125,.28,.12,'#fff4ac')
}
export function riverScene(r,depth){
  const base=count(r);
  const offset=r.distance*depth;
  // Only evaluate visible 64m chunks; still the same instanced pools.
  const start=Math.floor((offset-15)/(64*depth)),end=Math.ceil((offset+r.visibleZ*depth+6)/(64*depth));
  for(let k=start;k<=end;k++){
    const z=offset-64*k*depth,phase=Math.max(0,Math.floor(64*k/480))%3;
    if(z < -(r.camera.top+4)/.6-4.5||z > (3.8-r.camera.bottom)/.6+4.1)continue;
    for(const s of [-1,1]){
      bank(r,s,z,k,phase);
      tiki(r,s,z-5.4,k);
      for(let n=0;n<9;n++){
        const x=4.3+seed(k*11+n+s)*5.1,a=seed(k*9+n-s);
        r.cube(s*x,-3.645,z+3.42+a*7.6,.24+a*.75,.016,.04+.06*Math.sin(.8+r.time+n)**2,n%2?'#69c5bb':'#2caaba',.09*Math.sin(n+r.time))
      }
    }
  }
  return count(r)-base
}
export function paving(r,lane,b,w,metres,phase){
  // Segments are supplied by road() AFTER clipping out every actual gap.
  if(w<.18||phase===2)return;
  const k=Math.floor(metres/5);
  const x=2.1*lane;
  if(lane){
    r.cube(x+lane*.90,.044,b,.082,.013,w-.032,phase?'#684637':'#707e68');
    r.cube(x+lane*.84,.044,b,.027,.013,w-.032,phase?'#e6a96d':'#c99a5c');
    if(k%2===0&&w>.54){
      r.cube(x+lane*.88,.064,b,.165,.03,.165,'#ab6f39',.785);
      r.cube(x+lane*.88,.085,b,.082,.018,.082,'#ffcb75',.785)
    }
  }
  if(phase===0&&w>.48){
    // Scattered stone flecks and broken corners, not full-width lane stripes.
    const n=seed(k+lane*19),s=n>.5?1:-1;
    r.cube(x+s*.59,.043,b+n*.12-.13,.1+n*.19,.012,.024,'#a99c75',n*.5);
    if(k%3===0)r.cube(x+s*.71,.044,b-.15,.053,.015,.051,'#bca57e',.4)
  }
}
export function guardian(r,x,z,kind,h,d){
  const front=z+d*.5;
  if(kind==='#'){
    // A solid carved mask: unlike the lintel, this wall reaches the floor.
    r.cube(x,h*.53,front+.103,1.26,1.46,.105,'#17424b');
    r.cube(x,h*.53,front+.159,1.13,1.32,.05,'#286566');
    for(const s of [-1,1]){
      r.box(x+s*.27,h*.69,front+.202,.61,.18,.11,'#72ada0',0,0,s*.22);
      r.box(x+s*.28,h*.605,front+.175,.42,.17,.13,'#122932',0,0,s*.17);
      r.box(x+s*.28,h*.61,front+.246,.25,.075,.04,'#ff8a48',0,0,s*.17);
      r.cube(x+s*.45,h*.435,front+.19,.18,.40,.08,ink);
      r.box(x+s*.71,h*.60,front+.078,.15,.44,.14,ochre);
      r.cube(x+s*.70,h*.17,front+.08,.23,.13,.12,'#bf944d');
    }
    r.box(x,h*.55,front+.26,.18,.31,.15,brass);
    r.cube(x,h*.428,front+.2,.62,.24,.09,ink);
    for(const v of [-1,0,1])r.cube(x+v*.19,h*.428,front+.263,.09,.14,.05,'#90bf9d');
    r.cube(x,h+.096,z,1.71,.064,d+.06,'#246961');
    r.cube(x,h+.133,z,1.34,.04,.11,'#b37a36');
    r.cube(x,h+.155,z,.31,.06,.31,brass,.785);
    r.box(x,h*.803,front+.175,.24,.24,.07,brass,0,0,.785)
  }else if(kind==='J'){
    r.cube(x,.36,front+.065,1.17,.54,.05,'#8e341b');
    for(const p of [-1,1])r.rod([x+.29*p,.24,front+.106],[x,.53,front+.106],.116,'#fff694');
    for(const p of [-1,1])r.cube(x+p*.7,.67,front+.092,.17,.15,.055,'#ffcb56')
  }else if(kind==='S'){
    // Coloured wedge on the lintel only. Leave the centre physically empty.
    for(const p of [-1,1]){
      r.rod([x+.29*p,1.7,front+.095],[x,1.32,front+.095],.12,'#c8ffff');
      r.cube(x+.875*p,.42,front+.028,.17,.08,.07,'#83ebeb');
      r.cube(x+.875*p,1.88,front+.062,.18,.22,.12,'#6cd1cb')
    }
  }else if(kind==='O'){
    for(const s of [-1,1])r.cube(x,-.21,z+s*d*.5,1.8,.34,.08,'#752b23')
  }
}
export function forkLanterns(r,x,z,color){
  r.cube(x,.015,z,1.93,.1,1.0,ink);
  for(let s of [-1,1]){
    r.cube(x+.877*s,.49,z-.6,.085,.85,.11,ink);
    r.cube(x+.877*s,.9,z-.6,.13,.115,.12,color);
    r.cube(x+.877*s,1.56,z-.6,.085,1.28,.11,'#bf7942')
  }
  r.cube(x,2.25,z-.6,1.95,.13,.28,'#734f36');
  r.cube(x,2.33,z-.6,1.87,.045,.24,color)
}
