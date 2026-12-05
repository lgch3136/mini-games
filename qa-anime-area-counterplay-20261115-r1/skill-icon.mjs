export function skillIcon(node,hero,slot){
  const guest=hero>=5;
  const cell=guest?(hero-5)*4+(slot<0?0:slot+1):slot<0?(hero===1?4:0):1+hero*3+slot;
  const x=cell%4*100/3,y=Math.floor(cell/4)*100/(guest?1:3);
  node.classList.toggle("guest-glyph",guest);
  node.style.backgroundPosition=x+"% "+y+"%";
  node.style.setProperty("--icon-x",x+"%");node.style.setProperty("--icon-y",y+"%");
}
