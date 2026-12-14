/* Skyport · all coordinates are game-space. The towers terminate at the same y as the resolver. */
const Skyport=(()=>{
    const circle=2*Math.PI,midnight='#163552',cream='#fff0ca'
    const still=matchMedia('(prefers-reduced-motion: reduce)')
    function shape(c,f,s,l=1){
        if(f){c.fillStyle=f;c.fill()}
        if(s){c.strokeStyle=s;c.lineWidth=l;c.stroke()}
    }
    function box(c,x,y,w,h,r,f,s,l) {
        c.beginPath();c.roundRect(x,y,w,h,r);shape(c,f,s,l)
    }
    function dot(c,x,y,r,f,s,l) {
        c.beginPath();c.arc(x,y,r,0,circle);shape(c,f,s,l)
    }
    function path(c,p,f,s,l){
        c.beginPath();for(const [x,y] of p)c.lineTo(x,y);if(f)c.closePath();shape(c,f,s,l)
    }
    function grad(c,u,v,a,b,...cols){
        const g=c.createLinearGradient(u,v,a,b)
        cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v))
        return g
    }
    function balloon(c,x,y,s) {
        c.save();c.translate(x,y);c.scale(s,s);c.globalAlpha=.61
        for(let j of [1,-1]){
            path(c,[[j*5,21],[j*5,29]],null,'#866657',1.4)
        }
        box(c,-5,27,10,7,1,'#966445');box(c,-6,26,12,2,1,'#f8ce82')
        for(let i=0;i<3;i++){
            const a=[24,16,6][i]
            c.beginPath();c.moveTo(0,-29)
            c.bezierCurveTo(a,-29,a*1.26,-9,a*.8,5)
            c.lineTo(a*.25,20);c.lineTo(-a*.25,20)
            c.lineTo(-a*.8,5);c.bezierCurveTo(-a*1.26,-9,-a,-29,0,-29);c.closePath()
            shape(c,i===1?'#ffefbf':grad(c,-20,0,24,0,'#ffd186','#ff9174','#c96059'))
        }
        box(c,-7,19,14,3,1,'#bc6044')
        c.restore()
    }
    function sky(c,w,h,gy,g){
        const d=g.dist, t=still.matches?0:g.time
        c.save()
        for(let i=0;i<2;i++){
            const x=((w*(i?.64:.94)-d*(i?.124:.29)+140)%(w+425)+(w+425))%(w+425)-140
            balloon(c,x,gy*(i?.27:.55)+Math.sin(t*.8+i)*4,i?.57:.9)
        }
        // A slower layer of weather vanes and masts sits above the motorised runway.
        for(let x=w*.68-(d*.55)%352-352;x<w+66;x+=352){
            c.save();c.translate(x,gy);c.globalAlpha=.61
            path(c,[[-3,0],[-2,-59],[1,-59],[3,0]],'#537582')
            dot(c,-.5,-61,3,'#e6a654')
            for(let j=0;j<5;j++){
                const dy=Math.sin(3*t+j*.42)*2.3+j*.7,dy2=Math.sin(3*t+(j+1)*.42)*2.3+(j+1)*.7
                path(c,[[j*7,-55+dy+j*.5],[(j+1)*7,-55+dy2+(j+1)*.5],[(j+1)*7,-43+dy2-(j+1)*.5],[j*7,-43+dy-j*.5]],j%2?cream:'#f56748')
            }
            c.restore()
        }
        c.restore()
    }
    let apron
    function ground(c,w,gy,d){
        if(!apron){
            apron=document.createElement('canvas');apron.width=288;apron.height=176
            const b=apron.getContext('2d');b.scale(2,2)
            box(b,0,0,144,88,0,grad(b,0,0,0,88,'#638798','#436776','#315065','#283e56'))
            box(b,0,0,144,15,0,'#8f482e')
            for(let i=-1;i<6;i++)path(b,[[i*24,2],[i*24+12,2],[i*24+5,13],[i*24-7,13]],'#fbc06b')
            box(b,0,0,144,3,0,'#fff1ad')
            box(b,0,14,144,6,0,'#172f46');box(b,0,20,144,3,0,'#87a5ae')
            box(b,0,25,144,63,0,'#172e4526')
            box(b,7,29,130,62,9,null,'#17364d',2)
            for(let x of [16,128]){
                dot(b,x,38,4,'#192e41');dot(b,x,37,3,'#afbec0')
                dot(b,x,77,4,'#192e41');dot(b,x,76,3,'#afbec0')
            }
            for(let j=0;j<6;j++){
                const x=29+j*14
                box(b,x,43,9,31,4,'#1f394e','#527382',1.5)
                box(b,x+1,43,7,8,3,'#122b43')
            }
        }
        for(let x=-(d%144);x<w+1;x+=144)c.drawImage(apron,x,gy,144.5,88)
    }
    // The single-channel obstacles are brass-capped air ducts rather than choice towers.
    function tube(c,x,y,w,h,upper){
        if(h<=1)return
        c.save();c.translate(x,upper?y+h:y)
        if(upper)c.scale(1,-1)
        c.beginPath();c.rect(0,0,w,h);c.clip()
        box(c,1,0,w-2,h+1,1,grad(c,0,0,w,0,'#11546b','#1c968d','#57cfb0','#1a978d','#106b78','#134457'),midnight,2)
        box(c,8,0,4,h,1,'#b8ffdf80');box(c,16,0,4,h,1,'#c2ffe44f');box(c,w-16,0,6,h,1,'#0828484c')
        for(let z=48;z<h;z+=88){
            box(c,1,z,w-2,6,1,'#14576c',midnight,1.5)
            box(c,1,z+1,w-2,2,1,'#8bc7b4')
            box(c,w*.5-13,z+19,26,52,13,'#11405a','#8eceb5',1.5)
            for(let y=28;y<64;y+=7)box(c,w*.5-8,z+y,16,4,2,'#5caaa8')
        }
        box(c,1,1,w-2,26,4,grad(c,0,0,w,0,'#dc8848','#ffecac','#dea259','#ca863d','#996240'),midnight,2)
        box(c,4,4,w-8,3,1,cream);box(c,3,21,w-6,4,1,'#af673a')
        for(let a of [9,w-9]){dot(c,a,14,4,midnight);dot(c,a,13,2.5,'#ecc397')}
        for(let j=0;j<3;j++){
            const u=w*.5-17+j*12
            path(c,[[u,19],[u+4,9],[u+11,9],[u+7,19]],'#77462d')
        }
        c.restore()
    }
    const panel=new Map()
    function plate(w,h) {
        const key=w+':'+h
        if(panel.has(key))return panel.get(key)
        const layer=document.createElement('canvas')
        layer.width=Math.ceil(2*w);layer.height=Math.ceil(2*h)
        const c=layer.getContext('2d');c.scale(2,2);c.lineJoin='round'
        const edge='#653344'
        box(c,1,1,w-2,h-2,4,grad(c,0,0,w,0,'#823d41','#e15f3d','#fb9662','#d85347','#853147'),edge,2.2)
        c.save(); c.beginPath();c.rect(2,2,w-4,h-4);c.clip()
        box(c,11,0,9,h,0,'#ffe59d65')
        box(c,w-24,0,14,h,0,'#88344588')
        for(let j=0;j<h;j+=26){
            box(c,0,j,w,2,0,'#a33f37ab')
            for(let x of [6,w-6]){
                dot(c,x,j+10,2.4,'#83353b');dot(c,x-.4,j+9,1.5,'#ffd080')
            }
        }
        if(h>42){
            for(let x of [15,w-15]){
                box(c,x-5,14,10,h-28,4,grad(c,x-5,0,x+5,0,'#da8b44','#ffefb5','#edb065','#95554b'),'#793b3b',1.2)
            }
            box(c,24,13,w-48,h-26,4,grad(c,0,15,0,h-15,'#563647','#374b61','#283553'),'#a34235',1.5)
            for(let y=20;y<h-19;y+=9)box(c,28,y,w-56,4,2,'#213149','#674e50')
        }
        for(let k=0;k<2;k++){
            c.save();if(k){c.translate(w,h);c.rotate(Math.PI)}
            const hh=Math.min(15,h*.33)
            box(c,-2,0,w+4,hh,2,grad(c,0,0,0,hh,'#ffeabc','#ffa354','#d24c3e'),edge,2)
            box(c,0,0,w,3,0,'#fff3ba')
            for(let x of [9,w-9]) {
                dot(c,x,hh/2,3.5,'#b24f35');dot(c,x,hh/2-1,2.2,'#fff2c4')
            }
            for(let i=0;i<3;i++){
                const x=w/2-17+i*12
                path(c,[[x-2,hh-3],[x+3,4],[x+10,4],[x+5,hh-3]],'#752f30')
            }
            c.restore()
        }
        c.restore()
        if(panel.size>=16)panel.clear()
        panel.set(key,layer);return layer
    }
    function turbine(c,x,y,time){
        c.save();c.translate(x,y)
        dot(c,0,0,24,'#c1753b','#67303b',2.2)
        dot(c,0,0,21,'#183748','#ffdda4',2)
        c.rotate(time*1.65)
        for(let i=0;i<5;i++){
            c.rotate(circle/5)
            c.beginPath();c.moveTo(1,0);c.bezierCurveTo(-1,-12,3,-20,12,-13)
            c.bezierCurveTo(13,-7,6,-6,2,-1)
            shape(c,'#75c1c1','#284863',1)
            path(c,[[1,0],[5,-10],[12,-13]],null,'#caece0',1)
        }
        dot(c,0,0,6,'#ffb050','#733c37',2);dot(c,-1,-1,2.6,'#fff9c6')
        c.restore()
    }
    function tower(c,x,y,w,h,g) {
        if(h<=0)return
        c.drawImage(plate(w,h),x,y,w,h)
        if(h>=82){
            const n=Math.max(1,Math.floor(h/132))
            for(let i=0;i<n;i++){
                const cy=y+(i+.5)*h/n
                turbine(c,x+w/2,cy,still.matches?0:g.time)
            }
        }
    }
    const lane=['#086c7b','#654c9a']
    function channel(c,x,w,hole,lit,route,safe){
        c.save()
        c.lineCap=c.lineJoin='round'
        const tones=lit?'#168a56':lane[route],cy=hole.cy,r=hole.r
        // Real upper and lower limits for the centre of the bird, 15 game units in from the metal.
        if(safe){
            c.fillStyle=lit?'#ccffaf5e':'#e1fcff33';c.fillRect(x,safe[0],w,safe[1]-safe[0])
            for(let j=0;j<2;j++){
                const y=safe[j],k=j?-1:1
                for(let dir of [1,-1]){
                    let u=x+(dir<0?w-4:4)
                    let p=[[u,y+8*k],[u,y],[u+9*dir,y]]
                    path(c,p,null,'#143c4e',4);path(c,p,null,lit?'#a0ffc6':'#fffdd1',2)
                }
            }
        }
        // Inward arrows mark the flight centre. No bar running across the opening.
        for(let u of [x-13,x-5]){
            path(c,[[u-3,cy-7],[u+3,cy],[u-3,cy+7]],null,midnight,5.5)
            path(c,[[u-3,cy-7],[u+3,cy],[u-3,cy+7]],null,lit?'#afffc2':cream,3)
        }
        for(let y of [cy-r,cy+r]){
            box(c,x+1,y-1,w-2,2,1,tones)
        }
        if(lit) {
            c.setLineDash([4,5])
            box(c,x+1,cy-r+2,w-2,2*r-4,6,null,'#acfdb1',3)
        }
        c.restore()
    }
    function sign(c,x,w,hole,lit,route,windowWidth) {
        if(x>=windowWidth-14)return
        const {label,cy,r}=hole,h=Math.max(15,Math.min(23,.41*r))
        const y=cy-r+3
        c.save(); c.textBaseline='middle';c.textAlign='center'
        c.font='850 '+Math.min(17,h*.73)+'px system-ui,sans-serif'
        const tw=Math.min(w+20,Math.max(52,c.measureText(label).width+20)),u=Math.min(x+w/2,windowWidth-4-tw/2)
        c.lineJoin='round'
        for(let j of [1,-1]){
            let a=u+j*(tw*.29)
            path(c,[[a,y-7],[a,y+5]],null,'#673f32',4)
            path(c,[[a,y-7],[a,y+5]],null,cream,1.5)
        }
        const tone=lit?'#146437':lane[route]
        box(c,u-tw/2,y+2,tw,h,6,'#132d4e95')
        box(c,u-tw/2,y,tw,h,6,tone,midnight,3.3)
        box(c,u-tw/2,y,tw,h,6,null,lit?'#a8ffac':'#fff7cd',1.8)
        path(c,[[u-5,y+h-1],[u,y+h+4],[u+5,y+h-1]],cream,midnight,1.2)
        c.fillStyle='#fffff8';c.fillText(label,u,y+h/2-.5,tw-10)
        c.restore()
    }
    function wake(c,g) {
        if(still.matches||g.state!=='playing'||g.practice)return
        c.save();c.translate(g.bird.x,g.bird.y);c.rotate(g.bird.rot*.5)
        c.lineCap='round'
        for(let i=0;i<3;i++){
            const x=-36-(g.dist*.8+11*i)%32,y=3+i*5
            c.globalAlpha=.69-(-36-x)/57
            path(c,[[x-19,y],[x,y+1]],null,'#fffee7',i===1?2.6:1.2)
        }
        c.restore()
    }
    function ready(c,w,h) {
        c.save();c.translate(w/2,h*.62)
        const a=Math.min(202,w*.74)
        for(let k of [1,-1]){
            c.save();c.scale(k,1)
            for(let j=0;j<3;j++)path(c,[[a/2-12,-9+j*8],[a/2+38-j*9,-11+j*8],[a/2+28-j*9,-3+j*8],[a/2-12,-2+j*8]],cream,midnight,2)
            c.restore()
        }
        box(c,-a/2,-19,a,41,17,'#a94b29',midnight,3)
        box(c,-a/2,-20,a,37,17,'#ffd16c',cream,2)
        for(let k of [-1,1])dot(c,k*(a/2-14),-2,3,'#b46730')
        c.textAlign='center';c.textBaseline='middle';c.fillStyle='#472822'
        c.font='900 17px system-ui';c.fillText('点击 / 空格 / ↑ 起飞',0,-2,a-46);c.restore()
    }
    return {sky,ground,tube,tower,channel,sign,wake,ready}
})()
