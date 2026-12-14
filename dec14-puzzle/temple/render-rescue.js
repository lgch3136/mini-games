import {vista,lamps,stone as stoneMask,ranger} from "./vistas.js";
import { forkSign } from "./fork-choice.js";
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const themes=[
 ["#bedbd0","#426f66","#203f35","#c1b089","#f4d598","#ebc46c"],
 ["#99cccd","#3d747e","#1a4b60","#a5896b","#daca9d","#7fe7da"],
 ["#586678","#364552","#172a39","#7f8583","#c3c7ae","#9beaf0"]
];
const action={left:"←",right:"→",jump:"↑",slide:"↓"};
const depths={O:8,J:3.6,S:3.6,"#":5};
export function selectTempleRenderer(canvas, make3D){
  try {const renderer=make3D(); canvas.dataset.renderMode="webgl"; return renderer}
  catch(error){
    // A canvas that claimed a failed GPU context may not allow a second context.
    // Keep the original canvas for the game's existing focus and input handlers.
    const layer=canvas.ownerDocument.createElement("canvas");
    layer.setAttribute("aria-hidden","true");
    layer.style.cssText="display:block;position:absolute;inset:0;width:100%;height:100%;pointer-events:none";
    const renderer=new Temple2D(canvas,layer);
    canvas.before(layer);
    canvas.style.opacity="0";
    canvas.dataset.renderMode="canvas2d";
    const status=canvas.ownerDocument.getElementById("renderer-mode");
    if(status) status.hidden=false;
    console.warn("Temple Dash: 3D unavailable; using compatible renderer.", error.message);
    return renderer;
  }
}
class Temple2D{
  constructor(input,layer){
    this.input=input;this.canvas=layer;this.ctx=layer.getContext("2d",{alpha:false});
    if(!this.ctx)throw Error("No WebGL or Canvas 2D context");
    this.lastFrame=0;this.width=this.height=0;
  }
  async load(){this.resize()}
  resize(){
    const r=this.input.getBoundingClientRect(),d=Math.min(globalThis.devicePixelRatio||1,1.5);
    if(!r.width||!r.height||r.width===this.width&&r.height===this.height&&d===this.dpr)return;
    this.width=r.width;this.height=r.height;this.dpr=d;
    this.canvas.width=Math.round(r.width*d);this.canvas.height=Math.round(r.height*d);
  }
  diagnostics(){return {mode:"canvas2d",viewport:[this.canvas.width,this.canvas.height]}}
  render(world,alpha=1){
    if(!this.width)this.resize();
    const w=this.width,h=this.height,c=this.ctx;
    if(!w||!h)return;
    c.setTransform(this.dpr,0,0,this.dpr,0,0);
    const d=lerp(world.previousDistance,world.distance,alpha),phase=Math.floor(Math.max(0,d)/480)%3;
    const [sky,far,deep,stone,edge,accent]=themes[phase],mid=w*.5, size=Math.min(w,h*1.28);
    const base=h*.71,range=148, horizon=h*.25;
    function proj(l,z){const scale=1/(1+Math.max(-18,z)*.021);return [mid+l*size*.215*scale,horizon+(base-horizon)*scale,scale]}
    function poly(points,color){c.fillStyle=color;c.beginPath();for(let i=0;i<points.length;i++)i?c.lineTo(...points[i]):c.moveTo(...points[i]);c.closePath();c.fill()}
    function road(l,z,a,b,color){
      const p=proj(l-a,z),q=proj(l+a,z),r=proj(l+a,b),s=proj(l-a,b);
      poly([p.slice(0,2),q.slice(0,2),r.slice(0,2),s.slice(0,2)],color)
    }
    function text(str,x,y,sz,color="#fff7d7"){
      c.fillStyle=color;c.font="700 "+Math.round(sz)+"px system-ui, sans-serif";c.textAlign="center";c.textBaseline="middle";c.fillText(str,x,y)
    }
    function line(x,y,X,Y,width,color){c.strokeStyle=color;c.lineWidth=width;c.lineCap="round";c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
    function orb(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
    const bg=c.createLinearGradient(0,0,0,h);bg.addColorStop(0,sky);bg.addColorStop(.58,far);bg.addColorStop(1,deep);c.fillStyle=bg;c.fillRect(0,0,w,h);
    for(let layer=0;layer<2;layer++){
      const pts=[[0,h]];
      for(let i=0;i<=12;i++){const x=i*w/12;pts.push([x,h*(.39+layer*.08)-Math.abs(Math.sin(i*1.17+layer*1.23))*.19*h]);}
      pts.push([w,h]);poly(pts,layer?deep:far)
    }
    vista(c,w,h,phase);
    const gaps=[[],[],[]];
    for(const row of world.rows)if(row.kind==="hazards"&&row.z-d>-23&&row.z-d<range+5)for(let j=0;j<3;j++)if(row.layout[j]==="O")gaps[j].push(row.z-d);
    for(let j=0;j<3;j++){
      let segments=[[-18,range]];
      for(const gap of gaps[j])segments=segments.flatMap(([a,b])=>gap+depths.O/2<=a||gap-depths.O/2>=b?[[a,b]]:[...(gap-depths.O/2>a?[[a,gap-depths.O/2]]:[]),...(gap+depths.O/2<b?[[gap+depths.O/2,b]]:[])]);
      for(const [a,b] of segments){road(j-1,a,.497,b,stone);for(const side of [-1,1]){road(j-1+side*.488,a,.012,b,edge);road(j-1+side*.47,a,.007,b,"#726647")}}
    }
    for(let z=Math.floor((d+range)/10)*10;z>d-18;z-=10){
      const dz=z-d;
      for(let j=0;j<3;j++)if(!gaps[j].some(g=>Math.abs(g-dz)<=4.3)){road(j-1,dz,.468,dz+.27,"#29262238");road(j-1,dz+.27,.468,dz+.46,"#ffe3a25c");road(j-1+(z%30===0?.3:-.22),dz+2,.043,dz+2.21,"#62473740")}
      for(const side of [-1,1]){
        const [x,y,k]=proj(side*1.68,dz),u=Math.min(w,h)*.11*k;
        const entry=proj(side*1.48,dz);
        // Project a buttress back to the nearest stone edge, so no lamp floats.
        if(phase===0){
          poly([[entry[0],y+.195*u],[x+side*.13*u,y+.53*u],[x+side*.13*u,y],[entry[0],y]],"#15404b");
          line(entry[0],y,x+side*.13*u,y,u*.115,"#866447");line(entry[0],y-u*.045,x+side*.13*u,y-u*.045,u*.045,"#edcc8d");
        }
        if(phase===1){line(x,y+u,x,y-u*.72,u*.18,stone);line(x-u*.62,y-u*.58,x+u*.62,y-u*.58,u*.12,accent)}
        else if(phase===2){line(x,y,x,y-u*.85,u*.25,far);orb(x,y-u*.72,u*.11,accent)}
        else lamps(c,x,y,u,z/10,world.time,side);
      }
    }
    if(world.rhythm){
      // Draw the timing line and the incoming plates in the same projection.
      // The existing audio-time engine owns judgments, chords and hold logic.
      const hitZ=.28*26;
      road(0,hitZ,1.49,hitZ+.63,"#ffe2a2");
      const b=proj(1.54,hitZ);text("拍",b[0],b[1],Math.max(12,size*.026),"#ffe2a2");
    }
    const things=[];
    let nextLetter=null;
    for(const i of world.items)if(i.type==="letter"&&!i.taken&&i.z>=d-3&&(!nextLetter||i.z<nextLetter.z))nextLetter=i;
    for(const r of world.rows)if(r.z-d>=-18&&r.z-d<=range)things.push([r.z-d,r,false]);
    for(const i of world.items)if(!i.taken&&i.z-d>=-6&&i.z-d<=range)things.push([i.z-d,i,true]);
    things.sort((a,b)=>b[0]-a[0]);
    for(const [z,r,item] of things){
      if(item){
        const [x,y,k]=proj(r.lane,z),u=size*k*.018,dy=y-(r.h+.3)*size*k*.065;
        if(r.type==="letter"){orb(x,dy,u*1.2,"#103f44");text((r===nextLetter?world.word?.en?.[world.word?.progress]?.toUpperCase():null)??"✦",x,dy,u*1.3,"#b6ffff")}
        else if(r.type==="coin"){orb(x,dy,u*.64,"#ffe49b");orb(x,dy,u*.32,"#c78747")}
        else {poly([[x-u,dy],[x,dy-u],[x+u,dy],[x,dy+u]],r.type==="relic"?"#dfaeff":"#81f2ca")}
      } else if(r.kind==="fork"){
        for(let j=0;j<3;j++){
          const [x,y,k]=proj(j-1,z),u=size*k*.059,L=Math.max(8,Math.min(size*.025,u*.63));
          const sign=forkSign(world,j);
          road(j-1,z-1.5,.45,z+2,sign.color);
          line(x,y,x,y-u*1.4,u*.09,edge);
          c.fillStyle="#132d37";c.fillRect(x-u*1.04,y-u*2.40,u*2.08,u*1.53);
          c.strokeStyle=sign.color;c.lineWidth=Math.max(.7,u*.04);
          c.strokeRect(x-u*1.04,y-u*2.40,u*2.08,u*1.53);
          text(sign.name,x,y-u*1.97,L,sign.color);
          if(z<70)text(sign.hint,x,y-u*1.37,Math.max(6,L*.70));
        }
      } else if(r.kind==="rhythm"){
        const n=r.note, [x,y,k]=proj(n.lane,z),u=size*k*.039;
        const col=n.status==="miss"?"#bf8584":n.status==="hit"?"#a7e8cc":n.actions.includes("jump")?"#ffca78":n.actions.includes("slide")?"#a7cbff":"#9ceedd";
        if(n.hold)road(n.lane,z,.29,z+n.hold*26,col);
        c.fillStyle="#203338";c.fillRect(x-u*1.1,y-u*1.6,u*2.2,u*1.43);
        text(n.actions.map(a=>action[a]).join("+"),x,y-u*.89,u*1.2,col);
      } else if(r.kind==="hazards"){
        for(let j=0;j<3;j++){
          const g=r.layout[j];if(!depths[g])continue;
          const [x,y,k]=proj(j-1,z),u=size*k*.08;
          if(g==="O"){for(const side of [-1,1])road(j-1,z+side*depths.O/2,.46,z+side*depths.O/2+.45,"#ffe2ad")}
          else if(g==="J"){c.fillStyle="#bb7749";c.fillRect(x-u,y-u*.40,u*2,u*.4);line(x-u,y-u*.4,x+u,y-u*.4,u*.07,"#ffcc7e");for(const side of [-1,1]){line(x+side*.72*u,y-.37*u,x+side*.72*u,y,.10*u,"#643e29");line(x+side*.23*u,y-.10*u,x,y-.31*u,u*.069,"#fff1bd")}}
          else if(g==="S"){for(const side of [-1,1])line(x+side*u,y,x+side*u,y-u*1.40,u*.13,"#d6a771");c.fillStyle="#315969";c.fillRect(x-u,y-u*1.4,u*2,u*.55);text("↓",x,y-u*1.14,u*.47,"#d4f7ff")}
          else stoneMask(c,x,y,u);
        }
      }
    }
    const p=world.player, [x,y]=proj(lerp(p.px,p.x,alpha),0), u=size*.036;
    const py=y-lerp(p.ph,p.h,alpha)*size*.10,slide=lerp(p.previousPose,p.pose,alpha),sway=Math.sin(p.gait)*u*.30*(1-slide);
    if(p.inv>0&&Math.floor(world.time*14)%2)c.globalAlpha=.58;
    const coat="#ffe097", boot="#183640", body=py-u*(1.21-slide*.67);
    c.fillStyle="#10222985";c.beginPath();c.ellipse(x,y+u*.10,u*.64,u*.16,0,0,Math.PI*2);c.fill();
    for(const side of [-1,1]){
      const fx=x+side*u*.32,fy=py-u*.08+side*sway*.4;
      line(x+side*u*.15,body,fx,fy,u*.23,boot);line(fx-u*.22,fy,fx+u*.12,fy,u*.16,"#d4efe1")
    }
    ranger(c,x,body,u,slide,p.gait);c.globalAlpha=1;
    this.lastFrame++;
  }
}
