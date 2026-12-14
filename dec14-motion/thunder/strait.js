// Install only after the shared engine has bound its legacy drawing functions.
// Normal campaign, practice, scores and controls continue through that engine.
(()=>{
  const original=drawPassageLandmarks;
  drawPassageLandmarks=function(){
    if(!ConvoyTrial.active || Game.state==='menu')return original();
    StraitArt.ground();
    if(Game.player&&Game.state!=='over'){
      ctx.save();ctx.translate(Game.player.x,Game.player.y);StraitArt.wake('pilot');ctx.restore();
    }
  };
})();
