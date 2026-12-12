// Original court glyphs for the player, shared between loadout, lobby and HUD.
const courtMarks=[];
function courtBadge(slot){
  if(courtMarks[slot+1])return courtMarks[slot+1];
  const dye=["#f6d891","#ffb74a","#45ffef","#ff5a2f"][slot+1];
  const mark=[
    '<g transform="rotate(35 48 48)" stroke-linecap="round" stroke="#ffedd0"><ellipse cx="48" cy="33" rx="16" ry="21" fill="url(#mesh)" stroke-width="5"/><path d="M48 54V82" stroke-width="4"/><path d="M48 72V83" stroke="#ed613d" stroke-width="7"/></g>',
    '<path d="M1 77Q26 45 81 27Q42 52 1 77M3 54L48 36L18 51M13 89L66 49L57 62" fill="url(#hot)"/><g transform="translate(67 32) rotate(56)">'+bird()+'</g>',
    '<path d="M3 55L41 45L13 60M7 68L78 55Q57 79 7 68M21 38L51 25L43 36" fill="url(#hot)"/><path d="M17 61L39 31L61 24L57 39L84 46L83 54L42 54L28 63Z" fill="url(#hot)" stroke="#ecfff1" stroke-width="2.5"/><path stroke="#107e93" stroke-width="4" d="M56 35L43 47M63 40L53 48"/>',
    '<path d="M12 9L65 46L44 9L78 57L33 32L55 55Z" fill="url(#hot)"/><path d="M9 75L54 67L30 55L65 62L86 40L81 63L95 70L76 73L66 92L61 75Z" fill="#ffcf63"/><g transform="translate(57 48) rotate(136) scale(1.15)">'+bird()+'</g>'
  ][slot+1];
  function bird(){return '<path d="M-6 5L-17 27L-8 29L0 28L9 30L17 25L6 5Z" fill="#fff1ce"/><path stroke="'+dye+'" stroke-width="3" d="M-8 27L-2 6M0 28V6M8 27L2 6"/><circle cy="-3" r="9.5" fill="white"/><path stroke="#194365" stroke-width="3" d="M-8 5H8"/>';}
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><defs><radialGradient id="g" cx="62%" cy="43%" r="72%"><stop stop-color="'+dye+'"/><stop offset=".52" stop-color="#253653"/><stop offset="1" stop-color="#080e1a"/></radialGradient><linearGradient id="hot" x2=".9" y2=".3"><stop stop-color="'+dye+'"/><stop offset="1" stop-color="#ffffec"/></linearGradient><pattern id="mesh" width="6" height="6" patternUnits="userSpaceOnUse"><path stroke="'+dye+'" stroke-width="1.4" d="M0 6V0H6" fill="none"/></pattern></defs><rect width="96" height="96" fill="url(#g)"/><g fill="none" stroke="'+dye+'"><circle cx="48" cy="48" r="44" opacity=".52"/><path d="M3 36L44 10M47 90L86 67"/></g>'+mark+'<path fill="#fffad9" d="M22 16L24 23L31 25L24 26L22 33L20 26L14 25L20 23Z"/></svg>';
  return courtMarks[slot+1]='url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
}
export function skillIcon(node,hero,slot){
  const x=((slot+1)*100/3)+"%",y=(hero*100/6)+"%";
  node.classList.add("hero-technique");
  node.style.backgroundImage=hero===7?courtBadge(slot):"";
  node.style.backgroundSize=hero===7?"cover":"";
  node.style.setProperty("--icon-x",x);node.style.setProperty("--icon-y",y);
  node.style.backgroundPosition=hero===7?"center":x+" "+y;
}
