// A watercolour cutout diorama. The shore, dock and shoals are cached on resize / room change.
const tau=Math.PI*2
function oval(c,x,y,w,h,col,a=0,border='',sw=1) {
    c.beginPath(); c.ellipse(x,y,w,h,a,0,tau); c.fillStyle=col;c.fill()
    if (border){c.strokeStyle=border;c.lineWidth=sw;c.stroke()}
}
function poly(c,points,col,edge,width=1) {
    c.beginPath();for(let [x,y] of points)c.lineTo(x,y)
    if(col){c.closePath();c.fillStyle=col;c.fill()}
    if(edge){c.lineWidth=width;c.strokeStyle=edge;c.stroke()}
}
function blue(c,y,h,...cols){
    let g=c.createLinearGradient(0,y,0,y+h)
    cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g
}
function frond(c,x,y,r,start,kind) {
    c.save(); c.translate(x,y);c.rotate(start);c.scale(r,r)
    const light=['#ace369','#68c456','#53d499','#cca33c'][kind],dark=['#36843d','#23744d','#118b79','#cd5d32'][kind]
    c.beginPath();c.moveTo(-.08,0);c.bezierCurveTo(.24,-.38,.74,-.38,1,.07)
    c.bezierCurveTo(.59,.27,.24,.23,-.08,0)
    c.fillStyle=dark;c.fill()
    c.beginPath();c.moveTo(-.06,0);c.bezierCurveTo(.23,-.39,.75,-.39,1,.07)
    c.quadraticCurveTo(.5,-.13,-.06,0)
    c.fillStyle=light;c.fill();c.restore()
}
function flora(c,x,y,r,random) {
    oval(c,x+4,y+9,r*.95,.75*r,'#05463755')
    for(let j=0;j<10;j++)frond(c,x,y,r*(.87-.026*j+.21*random()),j*2.4+x,Math.floor(3*random()))
    for(let i=0;i<3;i++){
        let a=.32+r*i*2.4,u=x+Math.cos(a)*r*.39,v=y+Math.sin(a)*r*.34
        oval(c,u,v+2,.13*r,.115*r,'#984f28')
        oval(c,u,v,.14*r,.13*r,'#ff7651')
        oval(c,u-.04*r,v-.04*r,.082*r,.07*r,'#ffd061')
    }
}
function beach(c,rand) {
    const g=new Path2D('M-30 -30H84Q97 4 88 26Q100 49 67 80 C46 101 68 122 37 153 Q29 162 12 163 Q23 210 -30 225Z')
    c.lineJoin='round'
    for(let [sw,col] of [[48,'#91ffed44'],[29,'#d7ffef77'],[20,'#fdfff5'],[14,'#c0cf99'],[9,'#e6ba75']]){
        c.strokeStyle=col;c.lineWidth=sw;c.stroke(g)
    }
    c.fillStyle=blue(c,10,180,'#ffedb7','#ffda94','#f6c782');c.fill(g)
    for(let i=0;i<70;i++) {
        let x=rand()*110,y=rand()*173
        if(x<89-y*.45) oval(c,x,y,rand()*2+.7,rand()+.45,i%3?'#cd904455':'#fff5c6',rand())
    }
    for(let [x,y,r] of [[14,114,13],[52,38,9],[44,54,6],[7,101,8],[36,85,5]]){
        oval(c,x,y+3,r,r*.85,'#815948');oval(c,x,y,r,r*.82,'#ab9273');oval(c,x-3,y-4,r*.75,r*.49,'#d0b58d')
    }
    c.save();c.translate(54,78);let star=[]
    for(let i=0;i<10;i++){let r=i%2?4:11;star.push([Math.cos(i*.628)*r,Math.sin(i*.628)*r])}
    poly(c,star,'#ee7344','#ca512d',2);oval(c,-1,-1,2,2,'#ffc578');c.restore()
    flora(c,11,59,39,rand);flora(c,52,4,35,rand);flora(c,6,7,44,rand)
}
function jetty(c){
    c.save();c.translate(-8,0);c.rotate(-.08)
    c.fillStyle='#02344850';c.fillRect(0,7,83,55)
    for(let i=0;i<7;i++){
        const x=i*11.5
        c.fillStyle='#64442d';c.fillRect(x,-2,12,55)
        c.fillStyle=i%3?'#c48349':'#d2965a';c.fillRect(x,-4,11,52)
        c.fillStyle='#f4c97c';c.fillRect(x,-4,2,52);c.fillRect(x,-4,10,2)
        c.fillStyle='#8d512c55';c.fillRect(x+7,6+i*2,2,21)
    }
    for(let x of [17,72])for(let y of [-1,46]){
        oval(c,x,y+3,6,6,'#603622');oval(c,x,y-1,6,5,'#fbd593');oval(c,x,y-1,4,3,'#b06a36');oval(c,x,y-1,2,1.5,'#ebc275')
    }
    oval(c,43,23,14,14,'#b76934')
    for(let i=0;i<8;i++){
        c.beginPath();c.arc(43,22,10,i*tau/8,(i+1)*tau/8+.03)
        c.strokeStyle=i%2?'#fff4d4':'#ec4a35';c.lineWidth=6;c.stroke()
    }
    c.translate(46,107);c.rotate(-.27)
    const p=new Path2D('M0 -42 Q32 -16 13 34 Q0 40 -13 34 Q-32 -16 0 -42Z')
    c.lineWidth=6;c.strokeStyle='#0f4f6777';c.stroke(p)
    c.fillStyle='#f0603a';c.fill(p);c.scale(.76,.86);c.fillStyle='#fff4cd';c.fill(p)
    c.scale(.87,.91);c.fillStyle='#844627';c.fill(p)
    for(let j of [-18,0,21]){c.fillStyle='#efb368';c.fillRect(-17,j,34,6)}
    c.rotate(.57);c.fillStyle='#6d3c26';c.fillRect(0,-42,4,87);c.fillStyle='#efb96c';c.fillRect(1,-42,2,87)
    oval(c,2,37,6,12,'#e9a152',0,'#744425',1.8)
    c.restore()
}
function school(c,x,y,angle,scale,deep){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale)
    c.globalAlpha=deep?.15:.38
    for (let [x,y,s] of [[0,0,1],[14,10,.74],[-4,14,.85],[16,-11,.6],[31,3,.78]]){
        c.save();c.translate(x,y);c.scale(s,s)
        oval(c,0,0,7,3,'#073650')
        poly(c,[[-5,0],[-11,-4],[-10,3]],'#073650'); c.restore()
    }
    c.restore()
}
export function lagoon(v,room) {
    const c=v.back, {width:w,height:h,ox:x,oy:y,cell:a,dpr}=v
    const W=a*room.cols,H=a*room.rows,stage=room.word.en
    const bay=stage==='bay',eel=stage==='eel'
    let n=bay?679:eel?334:54,rand=()=>((n=Math.imul(n,1664525)+1013904223)>>>0)/4294967296
    c.save(); c.setTransform(dpr,0,0,dpr,0,0)
    c.fillStyle=blue(c,0,h,...(eel?['#118294','#276397','#4395ae']:bay?['#00b090','#098a87','#45c6ba']:['#3bcdbe','#118ca4','#38c2ae']))
    c.fillRect(0,0,w,h)
    for(let i=0;i<350;i++){
        let u=rand()*w,v=rand()*h
        if(u>x-8&&u<x+W+8&&v>y-8&&v<y+H+8)continue
        oval(c,u,v,rand()*13+3,rand()*1.9+.4,i%4?'#eafff656':'#01528937',.1*Math.sin(u))
    }
    for(let i=0;i<2;i++){
        c.save()
        if(i){c.translate(w,h);c.rotate(Math.PI)}
        c.scale(Math.min(1,(x-5)/112,h/452),Math.min(1,(x-5)/112,h/452))
        beach(c,rand);c.restore()
    }
    if(x>49){
        const k=Math.min(1,(x-5)/100,h/435)
        c.save();c.translate(0,h*.49);c.scale(k,k);jetty(c);c.restore()
        school(c,w-.54*x,h*.34,2.4,k,false)
        c.save();c.translate(w,h*.096);c.scale(-k,k)
        flora(c,4,9,37,rand);flora(c,31,-36,38,rand)
        c.restore()
        c.save();c.translate(0,h);c.scale(k,-k);flora(c,50,5,39,rand);flora(c,-5,20,52,rand);c.restore()
    }
    c.translate(x,y);c.lineJoin='round'
    c.beginPath();c.roundRect(0,0,W,H,10)
    for(const [s,col] of [[14,'#03586569'],[10,'#fff8cc'],[7,'#865537'],[5,'#e8ba6e']]){
        c.lineWidth=s;c.strokeStyle=col;c.stroke()
    }
    c.strokeStyle='#aa5c31';c.lineWidth=4;c.setLineDash([2,9]);c.stroke();c.setLineDash([])
    c.clip()
    c.fillStyle=blue(c,0,H,...(eel?['#4ca8c4','#2c6da0','#285992','#3893b6']:bay?['#45bea7','#087b80','#046f7a','#149899']:['#39bcbc','#118596','#0a6d88','#1c999f']))
    c.fillRect(0,0,W,H)
    for(let j=0;j<2;j++){
        c.save(); if(j){c.translate(W,H);c.rotate(Math.PI)}
        c.scale(a,a);c.rotate(j?0:-.01)
        const p=new Path2D('M-1 -1H6 Q5.2 1.5 3.5 1.5Q2 1.65 1.9 2.6Q1.6 4.2 -1 5.5Z')
        for(let [s,col] of [[2.3,'#8cffde1c'],[1.5,'#aeffe231'],[1.45,'#5bc9c3'],[.5,'#baede184'],[.45,'#68d9c5']]){
            c.strokeStyle=col;c.lineWidth=s;c.stroke(p)
        }
        c.fillStyle='#7fe1c4';c.fill(p)
        for(let i=0;i<18;i++)oval(c,rand()*2.5,rand()*.7,.13,.07,'#308d835c',rand())
        c.restore()
    }
    for(let i=0;i<83;i++){
        let u=rand()*W,v=rand()*H,q=rand()*a*.88
        c.beginPath();c.moveTo(u,v);c.bezierCurveTo(u+q*.36,v-4,u+q*.68,v+3,u+q,v)
        c.lineWidth=rand()*1.5+.4;c.strokeStyle=i%3?'#c7fff52b':'#03516b26';c.stroke()
    }
    school(c,a*2,a*7,-.34,a*.037,true);school(c,a*13,a*3.5,2.51,.031*a,true)
    c.fillStyle='#cefafa15'
    for(let i=0;i<room.cols;i++)for(let j=0;j<room.rows;j++)if((i+j)%2)c.fillRect(i*a,j*a,a,a)
    if(v.logicGrid){
        c.beginPath();for(let i=1;i<room.cols;i++){c.moveTo(i*a,0);c.lineTo(i*a,H)}
        for(let i=1;i<room.rows;i++){c.moveTo(0,i*a);c.lineTo(W,i*a)}
        c.strokeStyle='#003e5980';c.lineWidth=1;c.stroke()
        for(let i=1;i<room.cols;i++)for(let j=1;j<room.rows;j++)oval(c,i*a,j*a,.85,.85,'#cbfff998')
    }
    c.restore()
}
export function pearl(c,room,tile){
    const live=room.cursor===tile.id
    c.save();c.translate(tile.x+.5,tile.y+.5);c.scale(.01,.01)
    oval(c,0,6,46,42,'#0c395caa')
    oval(c,0,0,43,43,blue(c,-37,75,...(live?['#fff99e','#ffd04f','#ff8138']:['#e6fcff','#a3e1eb','#6db6d0'])),0,live?'#ffeec8':'#2e677f',live?5:4)
    oval(c,0,0,37,37,'#ffffff1c',0,live?'#ce6420':'#f4ffff',2)
    if(live){
        for(let i=0;i<4;i++){
            c.save();c.rotate((i+.5)*Math.PI/2);poly(c,[[44,0],[50,6],[59,0],[50,-6]],'#fff29c','#aa5928',2);c.restore()
        }
    }
    c.fillStyle=live?'#5d280e':'#0c4c66';c.textAlign='center';c.textBaseline='middle';c.font='900 61px system-ui,sans-serif'
    c.fillText(tile.label.toUpperCase(),0,1,59);oval(c,-24,-19,4,7,'#ffffffa3',.58)
    c.restore()
}
export function orderBadges(c,room){
    c.save()
    for(let tile of room.tiles){
        const repeated=room.word.en==='eel'&&tile.id<2, live=room.cursor===tile.id
        if(live&&!repeated)continue
        c.save();c.translate(tile.x+.5,tile.y+.5);c.scale(.01,.01)
        c.translate(repeated?29:33,repeated?-29:29)
        oval(c,0,0,repeated?23:16,repeated?23:16,live?'#8c2619':'#092e4d',0,'#fff8dc',3)
        c.fillStyle='#fffde9';c.textAlign='center';c.textBaseline='middle';c.font='900 '+(repeated?35:24)+'px system-ui,sans-serif'
        c.fillText(String(tile.id+1),0,0);c.restore()
    }
    c.restore()
}
export function reefSnake(c,trail,room,age) {
    c.save();c.lineJoin=c.lineCap='round'
    const path=new Path2D()
    // Clip soft turns to the occupied squares; leave the empty centre of a U visibly open.
    path.moveTo(trail[0].x,trail[0].y)
    for(let j=1;j<trail.length-1;j++) {
        const p=trail[j],q=trail[j+1],u=trail[j-1]
        path.lineTo(p.x+.29*(u.x-p.x),p.y+.29*(u.y-p.y))
        path.quadraticCurveTo(p.x,p.y,p.x+.29*(q.x-p.x),p.y+.29*(q.y-p.y))
    }
    path.lineTo(trail.at(-1).x,trail.at(-1).y)
    let last=0
    for(let [w,col,y] of [[.8,'#01314f88',.1],[.76,'#103949',0],[.65,'#5a942f',0],[.55,'#9edf43',-.045],[.31,'#c5ee57',-.09],[.095,'#f8ffac',-.184]]){
        c.translate(0,y-last);last=y;c.lineWidth=w;c.strokeStyle=col;c.stroke(path)
    }
    c.translate(0,-last)
    for(let j=1;j<trail.length-1;j++){
        const p=trail[j]
        c.save();c.translate(p.x,p.y)
        c.rotate(Math.atan2(trail[j-1].y-trail[j+1].y,trail[j-1].x-trail[j+1].x))
        poly(c,[[-.17,0],[0,-.22],[.16,0],[0,.22]],'#64a935')
        poly(c,[[-.07,0],[0,-.11],[.08,0],[0,.11]],'#fff598');c.restore()
    }
    c.translate(trail[0].x,trail[0].y);c.rotate(room.direction*Math.PI/2);c.scale(.01,.01)
    const b=Math.max(0,1-age/.18); c.scale(1+.06*b,1-.03*b)
    poly(c,[[28,0],[50,-3],[56,-9],[54,0],[56,9],[49,3],[28,3]],'#ff7471','#92283d',2)
    oval(c,-6,2,47,46,'#123e35')
    oval(c,-5,0,45,42,blue(c,-35,64,'#fafe98','#9fdd46','#7fb638'))
    oval(c,19,0,23,30,'#eaf889')
    for(let j of [-1,1]){
        oval(c,3,j*26,19,17,'#fffee4',0,'#214c35',4);oval(c,8,j*26,10,11,'#092d39')
        oval(c,12,j*26-4,4.5,4,'#fff');oval(c,30,j*8,4,3,'#52702b');oval(c,-23,j*27,6,5,'#f19850')
    }
    c.restore()
}
