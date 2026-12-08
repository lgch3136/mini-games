// Atlas columns are basic attack, Q, E and R. Each row belongs to one hero.
export function skillIcon(node,hero,slot){
  const x=((slot+1)*100/3)+"%",y=(hero*100/6)+"%";
  node.classList.add("hero-technique");
  node.style.setProperty("--icon-x",x);node.style.setProperty("--icon-y",y);
  node.style.backgroundPosition=x+" "+y;
}
