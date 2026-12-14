// A two-channel pinball cabinet. Only the surround and enamel artwork are static.
const pi=Math.PI, dark='#0a1428', brass='#dda561', paper='#ffedc6'
function paint(c,fill,stroke,width=1){
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function box(c,x,y,w,h,r,f,s,l){c.beginPath();c.roundRect(x,y,w,h,r);paint(c,f,s,l)}
function dot(c,x,y,r,f,s,l){c.beginPath();c.arc(x,y,r,0,2*pi);paint(c,f,s,l)}
function line(c,p,s,l,f){c.beginPath();for(const [x,y] of p)c.lineTo(x,y);if(f)c.closePath();paint(c,f,s,l)}
function grad(c,y,h,...cols){
    const g=c.createLinearGradient(0,y,0,y+h)
    cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col))
    return g
}
function mascot(c,dog) {
    c.save(); c.translate(dog?515:205,89);c.lineJoin='round';c.lineCap='round'
    const fur=dog?'#db9056':'#66ccbc', edge='#122032',light=dog?'#ffe9ae':'#d6ffea'
    // Moulded enamel badges in the header, deliberately away from the first collision row.
    for(let j of [1,-1]){
        c.save(); c.scale(j,1)
        if(dog){
            c.beginPath();c.moveTo(7,-11);c.bezierCurveTo(20,-19,32,13,17,10);c.lineTo(10,6);c.closePath()
            paint(c,'#ac5c39',edge,2)
        }else{
            line(c,[[1,-10],[15,-17],[16,3],[8,1]],edge,2,fur)
            line(c,[[6,-8],[13,-13],[13,-4]],null,0,'#d78060')
        }
        c.restore()
    }
    c.beginPath();c.ellipse(0,1,16,14,0,0,2*pi);paint(c,fur,edge,1.5)
    if(dog) {
        c.beginPath();c.ellipse(7,-2,7,9,-.35,0,2*pi);paint(c,'#9c522f')
    }else{
        for(let i of [-1,0,1])line(c,[[4*i,-11],[6*i,-7]],'#20847e',2)
    }
    for(let j of [1,-1]){
        dot(c,j*6,-1,3.2,light);dot(c,j*6,-.5,2.3,edge);dot(c,j*6+1,-1,1,'#fff')
        dot(c,j*4,6,6,light)
        if(!dog) for(let k of [0,1])line(c,[[j*11,4+k*3],[j*19,2+k*7]],light,1.25)
    }
    line(c,[[-3,3],[0,6],[3,3]],edge,1.8,edge)
    if(dog)box(c,-2,7,4,6,2,'#ec6c67',edge)
    else line(c,[[-4,8],[-2,9],[0,7],[2,9],[4,8]],edge,1.3)
    c.restore()
}
function cabinet() {
    const canvas=document.createElement('canvas')
    canvas.width=720;canvas.height=580
    const c=canvas.getContext('2d')
    c.textAlign='center';c.lineJoin='round'
    c.fillStyle=grad(c,0,580,'#303855','#10192b','#243554');c.fillRect(0,0,720,580)
    box(c,3,3,714,574,16,null,'#9c7147',2)
    box(c,7,7,706,566,13,null,'#070e20',2)
    box(c,14,50,692,512,12,'#060e1a','#714d35',4)
    box(c,18,54,684,504,6,grad(c,54,504,'#182945','#0d192e','#081122','#182946'),brass,1.8)
    box(c,20,56,680,500,5,null,'#ffedd152')
    // Offset, low-contrast sunburst. No luminous dots on the ball's flight path.
    c.save();c.beginPath();c.rect(19,55,682,500);c.clip()
    c.translate(360,290)
    for(let i=0;i<36;i++){
        c.rotate(pi/18)
        line(c,[[0,0],[490,0],[490,38]],null,0,'#82bcec06')
    }
    for(let r of [84,129,250,254,258,312,320])dot(c,0,0,r,null,'#88b0cd13')
    c.restore()
    for(let i=0;i<2;i++){
        const warm=!!i,metal=warm?'#f3b06c':'#75d9cb',shade=warm?'#8a5135':'#236763'
        c.save()
        if(i){c.translate(720,0);c.scale(-1,1)}
        for(let y of [17,563]){
            dot(c,17,y,5,'#8e6948',dark,1.6);dot(c,17,y-1,4,'#d0a570');line(c,[[15,y+1],[19,y-3]],'#624332',1.3)
        }
        box(c,36,15,108,22,4,'#101929','#AF7E50')
        for(let j=0;j<10;j++)box(c,43+j*10,19,4,14,2,'#293c54','#0a1320')
        for(let j=0;j<3;j++) {
            let x=50+j*7
            line(c,[[x,298],[x,133],[x+56,77],[x+90,77]],'#81abe236',1.7)
            line(c,[[x,316],[x,359],[x+63,414],[x+130,414]],'#81abe236',1.7)
        }
        for(let j=0;j<5;j++)line(c,[[36,173+j*43],[44,182+j*43],[36,191+j*43]],shade,2.5)
        for(let j=0;j<3;j++) {
            let y=77+j*4
            line(c,[[120+j*12,y],[164,y],[178,y-10]],shade,2)
            line(c,[[290-j*12,y],[246,y],[232,y-10]],shade,2)
        }
        line(c,[[105,128],[128,107],[282,107],[305,128],[305,313],[285,336],[125,336],[105,313]],shade,2,'#091527')
        line(c,[[110,130],[130,112],[280,112],[300,130],[300,310],[282,330],[128,330],[110,310]],'#8bacb830',1)
        for(let j=0;j<3;j++){
            let y=148+j*70
            line(c,[[116,y-18],[116,y+18]],shade,2)
            line(c,[[294,y-18],[294,y+18]],shade,2)
        }
        dot(c,205,89,25,'#112942',shade,2);dot(c,205,89,21,null,metal)
        for(let j=0;j<6;j++){let y=63+j*83;box(c,8,y,7,78,3,grad(c,y,78,'#a6784c','#ffdfa3','#9b774f','#6a422e'),dark)}
        for(let j=0;j<48;j++){
            let y=67+j*10
            line(c,[[26,y],[j%4?29:33,y]],'#758eac84',1)
        }
        c.restore()
        mascot(c,warm)
        c.font='800 13px system-ui';c.fillStyle=metal
        c.fillText(warm?'DOG':'CAT',warm?460:150,103);c.fillText(warm?'狗':'猫',warm?570:260,103)
    }
    // Central register: no rectangular surfaces resembling bricks.
    c.fillStyle='#63849b';c.font='bold 10px system-ui';c.fillText('R E L A Y',360,104)
    line(c,[[360,116],[360,335]],'#34516b',2)
    for(let j of [-1,1]){
        c.save();c.translate(360,0);c.scale(j,1)
        line(c,[[55,358],[182,358],[217,390],[289,390]],'#58729255',2)
        line(c,[[45,367],[175,367],[210,399],[272,399]],'#58729255',1)
        c.restore()
    }
    return canvas
}
let cache
function target(c,e,current) {
    const {x,y,w,h,side}=e,aim=current===e
    const col=side?'#ffcf81':'#75eacc',shade=side?'#d47930':'#219982'
    c.save();c.translate(x,y);c.lineJoin='round'
    if(e.gone){
        box(c,1,0,w-2,h,8,'#0b192b','#23374d',1)
        c.fillStyle=e.skipped?'#596778':'#6f9ba2';c.font='bold 18px system-ui'
        c.fillText(e.letter+(e.skipped?' ·':' ✓'),w/2,29)
    }else{
        if(aim){c.shadowBlur=16;c.shadowColor=col}
        box(c,0,0,w,h,7,aim?shade:'#142139',aim?paper:'#617894',1.4)
        c.shadowBlur=0
        box(c,2,1,w-4,h-5,6,grad(c,0,h,...(aim?[side?'#fff2ad':'#c6ffeb',col,shade]:['#39506d','#253753','#21324f'])))
        line(c,[[7,3],[w-7,3]],aim?'#fffae4':'#6b7f9c',1.6)
        c.fillStyle=aim?'#07192c':'#b1c7de';c.font='900 28px system-ui';c.fillText(e.letter,w/2,31)
        if(aim){
            c.font='bold 12px system-ui';c.fillText('目标',23,26)
            for(let j of [0,6])line(c,[[w-18+j,13],[w-25+j,21],[w-18+j,29]],'#103647',2.5)
        }else for(let k of [10,w-10]) {
            dot(c,k,21,3,'#122038','#658198');line(c,[[k-2,21],[k+2,21]],'#68889b')
        }
    }
    c.restore()
}
function tail(c,trail,color,t) {
    c.save(); c.lineCap=c.lineJoin='round'
    for(let i=1;i<trail.length;i++){
        const a=trail[i-1],b=trail[i],r=Math.max(0,1-(t-b.t)/.22)
        if(r<=0)continue
        c.globalAlpha=.75*r
        line(c,[[a.x,a.y],[b.x,b.y]],color,2+8*r)
        c.globalAlpha=.69*r*r
        line(c,[[a.x,a.y],[b.x,b.y]],'#fffce1',.5+3*r)
    }
    c.restore()
}
export function table(c,g,current,headline,trail,flight){
    cache??=cabinet(); c.drawImage(cache,0,0)
    c.textAlign='center';c.fillStyle=paper;c.font='bold 15px system-ui';c.fillText(headline,360,32,400)
    for(let j=0;j<6;j++){
        const col=j%2?'#f0ac61':'#75d9cb',y=139+35*j
        const live=current&&g.step===j
        dot(c,360,y,13,'#12253d',j<=g.step?col:'#34516b',live?2.5:1.2)
        c.fillStyle=live?paper:j<g.step?col:'#56778d';c.font='bold 14px system-ui'
        c.fillText('CDAOTG'[j],360,y+5)
    }
    tail(c,trail,flight?.color||'#ba91ff',g.time)
    if(flight) {
        const x=flight.side==='left'?18:702
        c.save(); c.translate(x,flight.y);if(x===702)c.scale(-1,1)
        c.shadowBlur=15;c.shadowColor=flight.color
        box(c,-10,-23,10,46,3,flight.color);c.shadowBlur=0
        for(let d of [-1,1])line(c,[[1,17*d],[10,10*d],[10,4*d]],flight.color,2)
        c.restore()
    }
    for(let e of g.targets)target(c,e,current)
    // Mask nothing on the live ball. Only draw a short impact ripple where the paddle actually met it.
    if(g.contact){
        const {x,y,ttl}=g.contact,life=Math.max(0,1-(.7-ttl)/.38)
        if(life>0) {
            c.save();c.globalAlpha=life
            for(let j of [-1,1])for(let i=0;i<3;i++){
                let a=(.22+i*.23)*j,R=11+(1-life)*29
                line(c,[[x+R*Math.cos(a)*j,y-R*Math.abs(Math.sin(a))],[x+(R+8)*Math.cos(a)*j,y-(R+8)*Math.abs(Math.sin(a))]],'#caffeb',2)
            }
            c.restore()
        }
    }
}
export function bat(c,p){
    c.save()
    const x=p.x-p.w/2,y=p.y,w=p.w
    box(c,x,y,w,13,6,grad(c,y,13,'#ecf4ff','#92bce7','#365379'),paper)
    box(c,p.x-17,y,34,13,4,grad(c,y,13,'#ebffd8','#93ffc4','#2cce96'),'#286251')
    for(let j of [-1,1])for(let i=0;i<3;i++){
        let x=p.x+j*(50+i*4)
        line(c,[[x,y+3],[x,y+10]],'#244366',1.7)
    }
    c.restore()
}
export function orb(c,g,flight){
    const {x,y,r}=g.ball
    c.save()
    c.translate(x,y)
    const color=flight?.color||'#ffed99'
    const halo=c.createRadialGradient(0,0,5,0,0,23)
    halo.addColorStop(0,color+'bd');halo.addColorStop(.29,color+'53');halo.addColorStop(1,color+'00')
    dot(c,0,0,23,halo)
    dot(c,0,0,r+.9,dark)
    dot(c,0,0,r,grad(c,-r,2*r,'#ffffff','#fffcec',color),color,1.6)
    dot(c,-2,-2,3.5,'#fff')
    if(g.phase==='ready') {
        for(let i of [-1,1])line(c,[[16*i,-6],[12*i,0],[16*i,6]],color,2)
    }
    c.restore()
}
