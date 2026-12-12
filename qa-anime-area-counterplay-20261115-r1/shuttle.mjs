// Local +Z is the forward direction. One cork, two lashings and individually
// overlapping vanes. The trajectory owns attitude, independent of camera angle.
export function shuttleGeometry(T,size=1,hot=false){
  const p=[],c=[],idx=[],tone=new T.Color(),tau=Math.PI*2;
  function vert(x,y,z,ink,shade=1){p.push(size*x,size*y,size*z);tone.setHex(ink);c.push(tone.r*shade,tone.g*shade,tone.b*shade);}
  function quad(a,b,c,d){idx.push(a,b,c,c,b,d);}
  const band=hot?0xff4c1a:0x199aa9;
  function lathe(rows){
    const n=18,base=p.length/3;
    for(const [j,[z,r,ink]] of rows.entries())for(let i=0;i<n;i++){
      const a=i*tau/n,k=base+j*n+i,q=base+j*n+(i+1)%n;
      vert(r*Math.cos(a),r*Math.sin(a),z,ink);
      if(j)quad(k-n,q-n,k,q);
    }
  }
  lathe([[-.086,.001,0xbecbd3],[-.078,.082,0xfff8db],[-.044,.083,band],[-.017,.085,band],[-.011,.086,0xfff3df],[.029,.081,0xfffbea],[.061,.060,0xffffff],[.083,.031,0xffffff],[.089,.001,0xfffbe6]]);
  for(const [y,r] of [[-.15,.106],[-.195,.128]])lathe([[y-.009,r+.003,0xffd782],[y+.008,r,0xfffae2]]);
  for(let i=0;i<14;i++){
    const offset=p.length/3;
    for(const [j,[z,r,w]] of [[-.058,.067,.012],[-.163,.107,.024],[-.23,.137,.21],[-.389,.193,.228],[-.452,.214,.155],[-.47,.21,.035]].entries()){
      for(let b=0;b<3;b++){
        const a=(i+.12*j)*tau/14+(b-1)*w,k=offset+j*3+b,rf=r+.005*(b===1);
        vert(rf*Math.cos(a),rf*Math.sin(a),z,b===1?0xfffdea:hot?0xffb844:0xbdeaff,b===0?.7:1);
        if(j&&b)quad(k-4,k-1,k-3,k);
      }
    }
  }
  const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(p,3));g.setAttribute("color",new T.Float32BufferAttribute(c,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
