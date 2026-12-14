"use strict";const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)");window.ArcadeAudio&&window.ChipMusic&&ChipMusic.setMuted(ArcadeAudio.muted);const $id=e=>document.getElementById(e),canvas=$id("game"),ctx=canvas.getContext("2d"),COLS=15,ROWS=11,CELL=48,OX=(880-COLS*CELL)/2,OY=704-ROWS*CELL-24,TAU=Math.PI*2,FIXED_STEP=1/60,DIFFS={easy:{enemySpeed:58,enemyCount:2,fuse:2.1,label:"\u521D\u7EA7"},medium:{enemySpeed:74,enemyCount:3,fuse:1.8,label:"\u4E2D\u7EA7"},hard:{enemySpeed:92,enemyCount:4,fuse:1.5,label:"\u9AD8\u7EA7"}},GameplayAtlas=new Image;GameplayAtlas.src="../../qa-bomber-chain-break-20261115-r1/english-word-bomber/assets/gameplay-atlas-v3.webp";const TerrainAtlas=new Image;TerrainAtlas.src="../../qa-bomber-chain-break-20261115-r1/english-word-bomber/assets/terrain-atlas-v1.webp";let terrainAtlasReady=!1;const clamp=(e,t,i)=>Math.max(t,Math.min(i,e));function gameRandom(){return Game.trial?(Game.trial.rng=Math.imul(Game.trial.rng,1664525)+1013904223>>>0,Game.trial.rng/4294967296):Math.random()}const rand=(e,t)=>e+gameRandom()*(t-e),shuffle=e=>{for(let t=e.length-1;t>0;t--){const i=Math.floor(gameRandom()*(t+1));[e[t],e[i]]=[e[i],e[t]]}return e};function drawAtlasCell(e,t,i,n,o,r,a=!1){if(!GameplayAtlas.complete||!GameplayAtlas.naturalWidth)return!1;const l=GameplayAtlas.naturalWidth/4,s=GameplayAtlas.naturalHeight/4;return ctx.save(),ctx.translate(i,n),ctx.scale(a?-1:1,1),ctx.drawImage(GameplayAtlas,t*l,e*s,l,s,-o/2,-r/2,o,r),ctx.restore(),!0}function wordBank(){const e=Game.difficulty==="hard"?"hard":Game.difficulty==="medium"?"medium":"easy";return(window.PROJECT_VOCAB&&PROJECT_VOCAB[e]||VOCAB[e]).filter(i=>i.en.length>=3&&i.en.length<=7)}const Game={contract:null,contractOffer:null,trial:null,opening:null,state:"menu",difficulty:"medium",score:0,lives:3,stage:1,round:1,time:0,shake:0,flash:0,grid:[],letters:[],portal:null,bombs:[],flames:[],enemies:[],pickups:[],particles:[],floaters:[],word:null,lastWord:"",player:null,exitClue:null,completionGuard:{granted:!1,ready:!1,active:!1},exitTimer:0,build:{speed:168,bombPower:2,bombMax:3},roundStarted:0,roundHits:0,medals:0,roundNames:["\u521D\u6674\u5EAD\u9662","\u56DE\u58F0\u56DE\u5ECA","\u8FFD\u730E\u5DE5\u574A","\u661F\u95E8\u5B88\u536B"],feedback:"",feedbackUntil:0};function newPlayer(){return{col:1,row:1,px:0,py:0,speed:Game.build.speed,bombPower:Game.build.bombPower,bombMax:Game.build.bombMax,kicking:!1,moving:!1,facing:"down",pendingDir:null,turnLock:0,inv:2,dieTimer:0}}const TERRAIN_PATTERNS=[()=>.62,(e,t)=>{const i=(COLS-1)/2,n=(ROWS-1)/2;return Math.abs(e-i)<1.6||Math.abs(t-n)<1.6?.08:.55},(e,t)=>{const i=(COLS-1)/2,n=(ROWS-1)/2,o=e%4===1||t%3===1;return Math.abs(e-i)<1||Math.abs(t-n)<1?o?.15:.7:o?.25:.5},(e,t)=>{const i=Math.abs(e-(COLS-1)/2),n=Math.abs(t-(ROWS-1)/2);return Math.max(i,n)>3?.68:.22},(e,t)=>(e+t)%4<2?.66:.12,(e,t)=>{const i=Math.sin(e*12.9898+t*78.233)*43758.5453;return i-Math.floor(i)>.38?.72:.1},e=>e%3===2?.74:.14,()=>.48];function buildStage(){Game.grid=[];for(let r=0;r<ROWS;r++){Game.grid[r]=[];for(let a=0;a<COLS;a++)r===0||a===0||r===ROWS-1||a===COLS-1||r%2===0&&a%2===0?Game.grid[r][a]=1:Game.grid[r][a]=0}const e=new Set(["1,1","2,1","1,2"]),t=TERRAIN_PATTERNS[Math.floor(gameRandom()*TERRAIN_PATTERNS.length)],i=gameRandom()<.5,n=gameRandom()<.5,o=rand(-.06,.06);for(let r=1;r<ROWS-1;r++)for(let a=1;a<COLS-1;a++){if(Game.grid[r][a]!==0||e.has(a+","+r))continue;const l=i?COLS-1-a:a,s=n?ROWS-1-r:r,c=clamp(t(l,s)+o,.05,.78);gameRandom()<c&&(Game.grid[r][a]=2)}for(const[r,a]of[[1,1],[2,1],[3,1],[3,2],[1,2],[1,3],[2,3]])Game.grid[a][r]=0}function letterRouteOrder(e,t){const i=e[0].length,n=e.length,o=(d,f)=>f*i+d,r=new Set,a=t.map((d,f)=>f),l=[];let s=o(1,1);const c=[[0,-1],[1,0],[0,1],[-1,0]];for(;a.length;){const d=Array(i*n).fill(null),f=Array(i*n).fill(-1);let u=0;const p=[{cell:s,bricks:0,steps:0,serial:u++}];for(d[s]=[0,0];p.length;){p.sort((w,y)=>w.bricks-y.bricks||w.steps-y.steps||w.serial-y.serial);const m=p.shift(),g=d[m.cell];if(m.bricks!==g[0]||m.steps!==g[1])continue;const A=m.cell%i,P=Math.floor(m.cell/i);for(const[w,y]of c){const x=A+w,k=P+y;if(x<0||k<0||x>=i||k>=n||e[k][x]===1)continue;const M=o(x,k),v=m.bricks+(e[k][x]===2&&!r.has(M)?1:0),S=m.steps+1,C=d[M];C&&(C[0]<v||C[0]===v&&C[1]<=S)||(d[M]=[v,S],f[M]=m.cell,p.push({cell:M,bricks:v,steps:S,serial:u++}))}}let h=-1,b=null;for(const m of a){const g=d[o(t[m].col,t[m].row)];g&&(!b||g[0]<b[0]||g[0]===b[0]&&g[1]<b[1])&&(h=m,b=g)}if(h<0)return t.map((m,g)=>g);const L=o(t[h].col,t[h].row);for(let m=L;m!==s;m=f[m]){const g=m%i,A=Math.floor(m/i);e[A][g]===2&&r.add(m)}l.push(h),a.splice(a.indexOf(h),1),s=L}return l}function placeLettersAndPortal(e=null){const t=wordBank();let i=e;if(!i)do i=t[Math.floor(gameRandom()*t.length)];while(i.en===Game.lastWord&&t.length>1);Game.lastWord=i.en,Game.word={en:i.en.toUpperCase(),zh:i.zh,progress:0},Game.letters=[],Game.portal=null;const n=[];for(let r=1;r<ROWS-1;r++)for(let a=1;a<COLS-1;a++)Game.grid[r][a]===2&&n.push({c:a,r});const o=Game.word.en.length;for(let r=ROWS-2;r>2&&n.length<o+1;r--)for(let a=COLS-2;a>2&&n.length<o+1;a--)Game.grid[r][a]===0&&(Game.grid[r][a]=2,n.push({c:a,r}));shuffle(n);for(let r=0;r<o&&n.length;r++){const a=n.pop();Game.grid[a.r][a.c]=2,Game.letters.push({col:a.c,row:a.r,letter:Game.word.en[r],index:r,taken:!1,hidden:!0})}if(n.length){const r=n.pop();Game.portal={col:r.c,row:r.r,open:!1,hidden:!0}}else for(let r=1;r<ROWS-1&&!Game.portal;r++)for(let a=1;a<COLS-1&&!Game.portal;a++)Game.grid[r][a]===0&&!(a===1&&r===1)&&(Game.portal={col:a,row:r,open:!1,hidden:!1});!Game.opening&&!Game.trial&&(letterRouteOrder(Game.grid,Game.letters).forEach((a,l)=>{Game.letters[a].index=l,Game.letters[a].letter=Game.word.en[l]}),Game.letters.sort((a,l)=>a.index-l.index))}function spawnEnemies(){Game.enemies=[];const e=DIFFS[Game.difficulty],t=Math.min(10,e.enemyCount+Math.floor((Game.stage-1)*1.2)+Math.floor(Game.round/3)),i=["blob","ghost","runner"];for(let n=0;n<t;n++){let o,r,a=0;do o=1+Math.floor(gameRandom()*(COLS-2)),r=1+Math.floor(gameRandom()*(ROWS-2)),a++;while(a<80&&(Game.grid[r][o]!==0||o<5&&r<5));if(Game.grid[r][o]!==0)continue;const l=Math.min(i.length,1+(Game.stage>1?1:0)+(Game.round>2?1:0)),s=i[Math.floor(gameRandom()*l)];Game.enemies.push({col:o,row:r,kind:s,px:OX+o*CELL+CELL/2,py:OY+r*CELL+CELL/2,speed:e.enemySpeed*(s==="runner"?1.35:s==="ghost"?.8:1)*(1+Math.min(.5,(Game.stage-1)*.06)+Game.round*.012),dir:null,moveT:0,phase:gameRandom()*TAU,dead:!1})}}function startOpening(e="intro"){setPauseView(!1),leaveTrial(),resetContract();const t=e==="junction";if(resetInput(),Game.opening={placed:0,chained:0,result:null},t&&(Game.opening.mode="junction"),Game.score=0,Game.lives=1,Game.stage=1,Game.round=1,Game.time=0,Game.shake=0,Game.flash=0,hitStopTimer=0,Game.build={speed:168,bombPower:2,bombMax:3},Game.medals=0,Game.grid=Array.from({length:ROWS},(i,n)=>Array.from({length:COLS},(o,r)=>r>=3&&r<=11&&n>=2&&n<=8?0:1)),Game.grid[3][5]=2,Game.grid[5][9]=2,Game.word={en:"GO",zh:"\u51FA\u53D1 \xB7 \u5148 G \u540E O\uFF0C\u53D6\u9F50\u8FDB\u95E8",progress:0},Game.letters=[{col:5,row:3,letter:"G",index:0,taken:!1,hidden:!0},{col:9,row:5,letter:"O",index:1,taken:!1,hidden:!0}],Game.portal={col:11,row:7,hidden:!1,open:!1},Game.enemies=[],Game.bombs=[],Game.flames=[],Game.pickups=[],Game.particles=[],Game.floaters=[],Game.exitClue=null,Game.completionGuard={granted:!1,ready:!1,active:!1},Game.player=newPlayer(),Object.assign(Game.player,{col:5,row:6,px:OX+5.5*CELL,py:OY+6.5*CELL,inv:0}),t){Game.grid=Array.from({length:ROWS},()=>Array(COLS).fill(1));const i=[[5,4],[4,4],[7,4],[5,6],[7,6],[9,6],[8,8]];for(let n=3;n<=7;n++)i.push([n,3]);for(let n=5;n<=9;n++)i.push([n,5]);for(let n=5;n<=11;n++)i.push([n,7]);for(const[n,o]of i)Game.grid[o][n]=0;Game.grid[3][7]=2,Game.grid[5][9]=2,Game.letters=[{col:7,row:3,letter:"G",index:0,taken:!1,hidden:!0},{col:9,row:5,letter:"O",index:1,taken:!1,hidden:!0}],Game.word.zh="\u5C94\u8DEF\u53D6\u820D \xB7 \u4E00\u5F39\u53CC\u5F00\uFF0C\u8FD8\u662F\u5206\u4E24\u6B21\u7A33\u62C6\uFF1F",Object.assign(Game.player,{col:5,row:7,px:OX+5.5*CELL,py:OY+7.5*CELL})}Game.exitTimer=0,Game.roundStarted=0,Game.roundHits=0,Game.feedback="",Game.feedbackUntil=0,$id("feedback").textContent="",$id("feedback").classList.remove("show"),Game.state="playing";for(const i of["menu","over","paused","supply","opening-result"])$id(i).classList.add("hidden");$id("word-bar").classList.remove("hidden"),$id("game-wrap").classList.add("opening-mode"),window.ChipMusic&&(ChipMusic.unlock(),ChipMusic.play("bomber-loop")),window.ArcadeAudio&&(ArcadeAudio.setBgmPaused(!1),ArcadeAudio.start()),updateHud(),showFeedback(t?"\u4E2D\u592E\u53EF\u4E00\u5F39\u53CC\u5F00\uFF0C\u4F46\u8981\u591A\u8D70\u4E00\u6B65\u62D0\u89D2\uFF1B\u4FA7\u8DEF\u53EF\u5206\u4E24\u6B21\u62C6":"\u81EA\u7531\u653E\u5F39 \xB7 \u53EF\u9010\u4E2A\u62C6\u7816\uFF0C\u4E5F\u53EF\u8BA9\u706B\u7130\u5F15\u7206\u53E6\u4E00\u679A"),accumulator=0,lastTime=performance.now(),render(),ensureLoop()}function finishOpening(e){if(!Game.opening||Game.opening.result)return;Game.opening.result={success:e,seconds:Game.time,placed:Game.opening.placed,chained:Game.opening.chained},resetInput(),Game.state="opening-result",Game.bombs=[],Game.flames=[],Game.pickups=[],Game.particles=[],Game.floaters=[],Game.exitTimer=0,Game.feedbackUntil=0,$id("feedback").textContent="",$id("feedback").classList.remove("show"),$id("word-bar").classList.add("hidden"),updateGuardHud(),window.ChipMusic&&ChipMusic.stop(),window.ArcadeAudio&&ArcadeAudio.setBgmPaused(!0),$id("opening-result-title").textContent=e?Game.opening.mode==="junction"?"\u5C94\u8DEF\u53D6\u820D\u5B8C\u6210":"\u53CC\u76EE\u6807\u5F00\u8DEF\u5B8C\u6210":"\u78B0\u5230\u706B\u7130\u4E86";const t=Game.opening.result;$id("opening-result-stats").textContent=`${t.seconds.toFixed(1)} \u79D2 \xB7 \u653E\u5F39 ${t.placed} \u679A \xB7 \u88AB\u8FDE\u9501\u5F15\u7206 ${t.chained} \u679A`,$id("opening-result-copy").textContent=e?"\u9010\u4E2A\u7A33\u62C6\u6216\u8FDE\u9501\u5F00\u8DEF\u90FD\u80FD\u5B8C\u6210\uFF1B\u8FD9\u6B21\u8BB0\u5F55\u53EA\u7559\u5728\u672C\u4F1A\u8BDD\u3002":"\u6311\u6218\u7ED3\u675F\u3002\u53EF\u4EE5\u91CD\u8BD5\u540C\u4E00\u5E03\u5C40\uFF0C\u6362\u4E00\u4E2A\u653E\u5F39\u65F6\u673A\u6216\u64A4\u79BB\u65B9\u5411\u3002",$id("opening-next-btn").classList[e&&Game.opening.mode!=="junction"?"remove":"add"]("hidden"),Game.opening.mode==="junction"&&e&&($id("opening-result-copy").textContent=t.placed===1?"\u4E00\u5F39\u53CC\u5F00\u5B8C\u6210\u3002\u7528\u66F4\u957F\u7684\u64A4\u79BB\u8DEF\u7EBF\u6362\u4E86\u4E00\u6B21\u653E\u5F39\uFF1B\u53EF\u91CD\u8BD5\u4FA7\u8DEF\u6BD4\u8F83\u3002":"\u5206\u6B65\u5F00\u8DEF\u4E5F\u80FD\u5B8C\u6210\u3002\u53EF\u91CD\u8BD5\u4E2D\u592E\u4E00\u5F39\u53CC\u5F00\uFF0C\u5148\u770B\u6E05\u62D0\u89D2\u518D\u653E\u5F39\u3002"),$id("opening-result").classList.remove("hidden")}function leaveOpening(){Game.opening&&(Game.opening=null,Game.bombs=[],Game.flames=[],Game.pickups=[],Game.particles=[],Game.floaters=[],Game.enemies=[],Game.letters=[],Game.word=null,Game.portal=null,Game.score=0,Game.medals=0,Game.exitTimer=0,Game.feedbackUntil=0,hitStopTimer=0,accumulator=0,lastTime=performance.now(),$id("feedback").textContent="",$id("feedback").classList.remove("show"),$id("opening-result").classList.add("hidden"),$id("game-wrap").classList.remove("opening-mode"))}function checkOpeningExit(){if(!Game.opening||Game.state!=="playing"||!Game.portal.open)return;const e=Game.player,t=Game.portal;if(e.col!==t.col||e.row!==t.row||Math.hypot(e.px-(OX+(t.col+.5)*CELL),e.py-(OY+(t.row+.5)*CELL))>=CELL*.5)return;const i=Game.flames.some(n=>n.col===e.col&&n.row===e.row&&Math.abs(e.px-(OX+(n.col+.5)*CELL))<CELL*.38&&Math.abs(e.py-(OY+(n.row+.5)*CELL))<CELL*.38);finishOpening(!i)}const MAP_TRIAL_GRID=["111111111111111","100002002000001","101010121010121","100020020002201","101010101210121","102000202020201","101010121010101","102020000200001","101210101210101","120220020200201","111111111111111"],trialFireSources=new Set,trialPointerTypes=new Map,trialBlurredPointers=new Set;function pressTrialPointer(e){const t="pointer:"+e.pointerId,i=e.pointerType||"unknown";for(const n of trialBlurredPointers)(n===t||e.isPrimary===!0&&trialPointerTypes.get(n)===i)&&(trialFireSources.delete(n),trialPointerTypes.delete(n),trialBlurredPointers.delete(n));return trialPointerTypes.set(t,i),trialFirePress(t)}function releaseTrialPointer(e){const t="pointer:"+e.pointerId;trialFireSources.delete(t),trialPointerTypes.delete(t),trialBlurredPointers.delete(t)}function trialAreaSize(){const e=$id("game-wrap"),t=e.getBoundingClientRect?.(),i=window.getComputedStyle?.(e),n=i?["borderLeftWidth","borderRightWidth","borderTopWidth","borderBottomWidth"].map(o=>parseFloat(i[o])):[];return t&&Number.isFinite(t.width)&&Number.isFinite(t.height)&&n.length===4&&n.every(Number.isFinite)?{width:Math.max(0,t.width-n[0]-n[1]),height:Math.max(0,t.height-n[2]-n[3])}:{width:Number.isFinite(e.clientWidth)?Math.max(0,e.clientWidth):0,height:Number.isFinite(e.clientHeight)?Math.max(0,e.clientHeight):0}}function trialAreaFits(){const e=trialAreaSize();return e.width>=900&&e.height>=650}function updateTrialAreaNotice(){const e=trialAreaSize(),t=e.width>=900&&e.height>=650,i=`${Math.floor(e.width)} \xD7 ${Math.floor(e.height)}`,n=t?`\u4EC5\u684C\u9762\u5B9E\u9A8C \xB7 \u5F53\u524D\u6E38\u620F\u533A\u57DF ${i} CSS\u50CF\u7D20\uFF1B\u6700\u4F4E900 \xD7 650\u3002\u624B\u673A\u6682\u4E0D\u9002\u914D\u3002`:`\u6B64\u5B9E\u9A8C\u6682\u4E0D\u9002\u914D\u624B\u673A\u3002\u5F53\u524D\u6E38\u620F\u533A\u57DF ${i} CSS\u50CF\u7D20\uFF0C\u81F3\u5C11\u9700900 \xD7 650\uFF1B\u8BF7\u6269\u5927\u7A97\u53E3\u3002\u666E\u901A\u5C40\u548C\u524D\u4E24\u5C0F\u5173\u4E0D\u53D7\u9650\u5236\u3002`;for(const o of["trial-area-choice","trial-area-result"])$id(o).textContent=n;$id("trial-area-pause").textContent=Game.trial?n:"";for(const o of["trial-timed","trial-delayed","trial-quick","trial-retry"])$id(o).disabled=!t;return $id("trial-area-pause").classList[Game.trial?"remove":"add"]("hidden"),$id("resume-btn").disabled=!!(Game.trial&&!t),$id("pause-view-btn").disabled=!!(Game.trial&&!t),t}function enforceTrialArea(){const e=updateTrialAreaNotice();return!Game.trial||e?e:((Game.state==="playing"||Game.state==="dying")&&togglePause(),Game.state==="paused"&&setPauseView(!1),!1)}function chooseTrial(){["menu","trial-result"].includes(Game.state)&&(leaveTrial(),resetInput(),Game.state="trial-choice",$id("menu").classList.add("hidden"),$id("trial-choice").classList.remove("hidden"),updateTrialAreaNotice(),$id(trialAreaFits()?"trial-timed":"trial-choice-menu").focus({preventScroll:!0}))}function startTrial(e){if(!["timed","delayed","quick"].includes(e)||!updateTrialAreaNotice())return!1;setPauseView(!1),leaveOpening(),leaveTrial(),resetContract(),resetInput(),Game.trial={device:e,rng:273,placed:0,result:null},Game.score=0,Game.lives=1,Game.stage=1,Game.round=1,Game.time=0,Game.shake=0,Game.flash=0,hitStopTimer=0,Game.build={speed:168,bombPower:e==="quick"?3:2,bombMax:e!=="timed"?1:3},Game.medals=0,Game.grid=MAP_TRIAL_GRID.map(t=>[...t].map(Number)),Game.word={en:"MAP",zh:"\u5730\u56FE \xB7 \u6309 M \u2192 A \u2192 P \u53D6\u9F50\uFF0C\u6E05\u654C\u56DE\u95E8",progress:0},Game.letters=[[5,1,"M"],[4,3,"A"],[2,5,"P"]].map(([t,i,n],o)=>({col:t,row:i,letter:n,index:o,hidden:!0,taken:!1})),Game.portal={col:1,row:1,hidden:!1,open:!1},Game.enemies=[[7,8,4.618517307418433],[1,8,.7272920140373805]].map(([t,i,n])=>({col:t,row:i,kind:"blob",px:OX+(t+.5)*CELL,py:OY+(i+.5)*CELL,speed:58.696,dir:null,moveT:0,phase:n,dead:!1})),Game.bombs=[],Game.flames=[],Game.pickups=[],Game.particles=[],Game.floaters=[],Game.exitClue=null,Game.completionGuard={granted:!1,ready:!1,active:!1},Game.player=newPlayer(),Object.assign(Game.player,{px:OX+1.5*CELL,py:OY+1.5*CELL,inv:0}),Game.exitTimer=0,Game.roundStarted=0,Game.roundHits=0,Game.feedback="",Game.feedbackUntil=0,Game.resumeState=null,Game.state="playing";for(const t of["menu","over","paused","supply","opening-result","trial-result","trial-choice"])$id(t).classList.add("hidden");return $id("word-bar").classList.remove("hidden"),$id("game-wrap").classList.add("trial-mode"),window.ChipMusic&&(ChipMusic.unlock(),ChipMusic.play("bomber-loop")),window.ArcadeAudio&&(ArcadeAudio.setBgmPaused(!1),ArcadeAudio.start()),updateHud(),updateTrialHud(),updateTrialAreaNotice(),showFeedback(e==="quick"?"\u5FEB\u5F15\u7EBF\u91CD\u5F39\uFF1A\u706B\u529B3\uFF0C1.2\u79D2\u7206\u70B8\uFF1B\u5148\u9009\u9000\u8DEF\u518D\u653E\u5F39":e==="delayed"?"\u5355\u5F39\uFF1A\u653E\u7F6E\u540E\u5148\u64A4\u79BB\uFF0C2.1\u79D2\u540E\u65B0\u6309\u5F15\u7206\uFF1B4.2\u79D2\u81EA\u52A8\u7206":"\u4E09\u679A\u5B9A\u65F6\uFF1A\u53EF\u540C\u65F6\u94FA\u5F39\uFF0C\u6BCF\u679A2.1\u79D2\u540E\u7206\u70B8"),accumulator=0,lastTime=performance.now(),render(),ensureLoop(),!0}function trialFirePress(e){const t=trialFireSources.size===0;if(trialFireSources.add(e),!t||Game.state!=="playing"||!Game.trial)return!1;if(!trialAreaFits())return enforceTrialArea(),!1;if(Game.trial.device==="delayed"&&Game.bombs.length){const n=Game.bombs[0];return n.armedIn>1e-9?(showFeedback("\u521A\u624D\u6309\u5F97\u592A\u65E9\uFF0C\u672A\u6392\u961F\uFF1B\u770B\u4E0A\u65B9\u72B6\u6001\uFF0C\u677E\u5F00\u540E\u518D\u6309"),!1):(n.fuse=0,showFeedback("\u5DF2\u5F15\u7206 \xB7 \u706B\u7130\u4ECD\u4F1A\u4F24\u5230\u81EA\u5DF1"),updateTrialHud(),!0)}const i=Game.bombs.length;return dropBomb(),Game.bombs.length===i?showFeedback("\u5F53\u524D\u4F4D\u7F6E\u6216\u5BB9\u91CF\u5DF2\u6EE1 \xB7 \u79FB\u52A8\u540E\u91CD\u65B0\u6309"):Game.trial.device==="delayed"&&($id("feedback").textContent="",$id("feedback").classList.remove("show")),Game.bombs.length>i}function trialBuildText(){return Game.trial.device==="quick"?"\u5FEB\u5F15\u7EBF\u91CD\u5F39 \xB7 \u706B\u529B3 / \u5BB9\u91CF1 \xB7 1.2\u79D2\u540E\u7206\u70B8":Game.trial.device==="delayed"?"\u5EF6\u65F6\u5355\u5F39 \xB7 \u706B\u529B2 / \u5BB9\u91CF1 \xB7 2.1\u79D2\u53EF\u5F15\u7206 / 4.2\u79D2\u81EA\u52A8\u7206":"\u4E09\u679A\u5B9A\u65F6 \xB7 \u706B\u529B2 / \u5BB9\u91CF3 \xB7 \u6BCF\u679A2.1\u79D2\u540E\u7206\u70B8"}function updateTrialHud(){if(!Game.trial)return;const e=Game.bombs[0],t=Game.trial.device==="delayed";let i="J / \u7A7A\u683C / \u{1F4A3} \xB7 \u653E\u7F6E",n=t?"\u5355\u5F39\u7A7A\u95F2 \xB7 \u653E\u7F6E\u4E0E\u5F15\u7206\u90FD\u987B\u677E\u5F00\u540E\u65B0\u6309":Game.trial.device==="quick"?`\u5728\u573A ${Game.bombs.length}/1 \xB7 1.2\u79D2\u5FEB\u5F15\u7EBF\uFF0C\u5148\u7559\u9000\u8DEF`:`\u5728\u573A ${Game.bombs.length}/3 \xB7 \u53EF\u5E76\u884C\u653E\u7F6E`;t&&e&&(i=e.armedIn>1e-9?"\u51C6\u5907\u4E2D \xB7 \u4E0D\u6392\u961F":"J / \u7A7A\u683C / \u{1F4A3} \xB7 \u5F15\u7206",n=e.armedIn>1e-9?`\u51C6\u5907 ${Math.max(0,e.armedIn).toFixed(1)}\u79D2 \xB7 \u81EA\u52A8\u7206\u5012\u6570 ${Math.max(0,e.fuse).toFixed(1)}\u79D2`:`\u53EF\u5F15\u7206 \xB7 \u6700\u8FDF ${Math.max(0,e.fuse).toFixed(1)}\u79D2\u540E\u81EA\u52A8\u7206`),$id("trial-action").textContent=i,$id("trial-status").textContent=n+" \xB7 \u706B\u7130\u8FDE\u9501\u53EF\u63D0\u524D\u7206",$id("bomb-btn").textContent=t&&e?e.armedIn>1e-9?"\u51C6\u5907":"\u5F15\u7206":"\u{1F4A3}"}function trialFlameHit(){const e=Game.player;return Game.flames.some(t=>t.col===e.col&&t.row===e.row&&Math.abs(e.px-(OX+(t.col+.5)*CELL))<CELL*.38&&Math.abs(e.py-(OY+(t.row+.5)*CELL))<CELL*.38)}function checkTrialExit(){if(!Game.trial||Game.state!=="playing"||!Game.portal.open)return;const e=Game.player,t=Game.portal;e.col===t.col&&e.row===t.row&&Math.hypot(e.px-(OX+(t.col+.5)*CELL),e.py-(OY+(t.row+.5)*CELL))<CELL*.5&&finishTrial(!trialFlameHit(),trialFlameHit()?"\u706B\u7130":"")}function finishTrial(e,t=""){if(!Game.trial||Game.trial.result)return;Game.trial.result={success:e,cause:t,seconds:Game.time,placed:Game.trial.placed,letters:Game.word.progress,enemies:Game.enemies.filter(n=>!n.dead).length},e||(Game.lives=0),resetInput(),Game.state="trial-result",Game.resumeState=null,Game.bombs=[],Game.flames=[],Game.pickups=[],Game.particles=[],Game.floaters=[],Game.exitTimer=0,Game.feedbackUntil=0,hitStopTimer=0,$id("feedback").textContent="",$id("feedback").classList.remove("show"),$id("word-bar").classList.add("hidden"),updateGuardHud(),window.ChipMusic&&ChipMusic.stop(),window.ArcadeAudio&&ArcadeAudio.setBgmPaused(!0);const i=Game.trial.result;$id("trial-result-title").textContent=e?"MAP \u8BD5\u70BC\u5B8C\u6210":`\u78B0\u5230${t}\u4E86 \xB7 \u672C\u6B21\u7ED3\u675F`,$id("trial-result-stats").textContent=`${Game.trial.device==="quick"?"\u5FEB\u5F15\u7EBF\u91CD\u5F39":Game.trial.device==="delayed"?"\u5EF6\u65F6\u5355\u5F39":"\u4E09\u679A\u5B9A\u65F6"} \xB7 ${i.seconds.toFixed(1)}\u79D2 \xB7 \u653E\u5F39${i.placed}\u679A \xB7 MAP ${i.letters}/3 \xB7 \u5269\u654C${i.enemies}`,$id("trial-result-copy").textContent=e?"\u5DF2\u53D6\u9F50 MAP\u3001\u6E05\u4E24\u654C\u5E76\u56DE\u95E8\u3002\u65F6\u95F4\u4EC5\u63CF\u8FF0\u672C\u6B21\u8FC7\u7A0B\uFF0C\u6CA1\u6709\u901F\u5EA6\u5956\u52B1\u6216\u661F\u7EA7\u3002":"\u4E00\u547D\u8BD5\u70BC\uFF0C\u65E0\u91CD\u751F\u6216\u8865\u7ED9\u3002\u53EF\u4FDD\u6301\u88C5\u7F6E\u91CD\u8BD5\uFF0C\u6216\u660E\u786E\u6362\u88C5\u7F6E\u4ECE\u5934\u5F00\u59CB\u3002",$id("trial-result").classList.remove("hidden"),updateTrialAreaNotice(),$id(trialAreaFits()?"trial-retry":"trial-result-menu").focus({preventScroll:!0})}function leaveTrial(){$id("trial-choice").classList.add("hidden"),Game.trial&&(Game.trial=null,Game.resumeState=null,Game.bombs=[],Game.flames=[],Game.pickups=[],Game.particles=[],Game.floaters=[],Game.enemies=[],Game.letters=[],Game.word=null,Game.portal=null,Game.score=0,Game.medals=0,Game.exitTimer=0,Game.feedbackUntil=0,hitStopTimer=0,accumulator=0,lastTime=performance.now(),$id("feedback").textContent="",$id("feedback").classList.remove("show"),$id("trial-result").classList.add("hidden"),$id("game-wrap").classList.remove("trial-mode"),$id("bomb-btn").textContent="\u{1F4A3}",$id("trial-action").textContent="",$id("trial-status").textContent="",$id("trial-area-pause").classList.add("hidden"),$id("trial-area-pause").textContent="",$id("resume-btn").disabled=!1,$id("pause-view-btn").disabled=!1)}
/** First ordinary medium round: a stone gate, two optional approaches. */
// Mid-level opening. A physical pickup and one mutually exclusive score token.
// Only patrol contact can spend a ward. Flame checks keep their own original rules.
function forkUnclaimed(){
 return isGateFork() && gateBreach && !gateBreach.ward && !gateBreach.G && !gateBreach.A;
}
function collectForkWard(p){
 if(!forkUnclaimed() || p.col!==6 || p.row!==2 || Game.exitTimer>0)return;
 gateBreach.ward="ready";
 burst(OX+6.5*CELL,OY+2.5*CELL,"#8ef5df",12);
 showFeedback("青盾到手 · 抵一次巡逻，不防火焰");
 if(window.ArcadeAudio)ArcadeAudio.play("confirm",.15,1.16);
}
function wardAbsorbs(p){
 if(!isGateFork()||!gateBreach)return false;
 if(gateBreach.ward==="ready"){
   gateBreach.ward="used";gateBreach.grace=Game.time+1.05;
   burst(p.px,p.py,"#7dfad4",15);showFeedback("青盾破碎 · 快离开巡逻线");
   floatText("挡住",p.px,p.py-28,"#9dffd9");
   return true;
 }
 return Game.time<(gateBreach.grace||0);
}
function gateSigil(x,y,size,ward){
 const c=ctx;c.save();c.translate(x,y);c.scale(size,size);
 c.beginPath();c.moveTo(0,-13);c.lineTo(12,-8);c.lineTo(10,4);c.quadraticCurveTo(9,10,0,16);
 c.quadraticCurveTo(-9,10,-10,4);c.lineTo(-12,-8);c.closePath();
 c.lineWidth=5;c.strokeStyle="#12373c";c.stroke();c.lineWidth=2;
 c.fillStyle=ward?"#187e7a":"#427070";c.fill();
 c.strokeStyle="#b2ffdf";c.stroke();c.beginPath();c.moveTo(-6,0);c.lineTo(-1,5);c.lineTo(7,-5);
 c.lineWidth=3;c.stroke();c.restore();
}
function forkPlaque(x,y,label,tint){Moonpond.label(ctx,x,y,label,tint)}
function drawForkChoice(){
 if(!forkUnclaimed())return;
 const c=ctx,x=OX+6.5*CELL,y=OY+2.5*CELL,a=OX+7.5*CELL,b=OY+5.5*CELL;
 c.save();
 const pulse=reducedMotion.matches?0:Math.sin(Game.time*3.6);
 c.fillStyle="#092829";c.beginPath();c.ellipse(x,y+12,15,5,0,0,TAU);c.fill();
 gateSigil(x,y-3+pulse*1.6,1,true);
 forkPlaque(x,OY+1.5*CELL,"青盾 · 挡一次巡逻","#9ff7e4");
 c.lineWidth=3;c.strokeStyle="#ffe397";c.beginPath();c.arc(a,b,16,0,TAU);c.stroke();
 for(const dx of [-5,5]){c.fillStyle="#593210";c.fillRect(a+dx-4,b-8,8,16);c.fillStyle="#ffe397";c.fillRect(a+dx-3,b-7,6,14)}
 forkPlaque(a,OY+6.5*CELL,"双开 · 额外 60 分","#ffdc85");
 c.restore();
}
function drawCarriedWard(){
 if(!isGateFork()||!gateBreach||!Game.player)return;
 const p=Game.player;
 if(gateBreach.ward==="ready")gateSigil(p.px-17,p.py-17,.64,true);
 else if(gateBreach.grace>Game.time){
   ctx.save();ctx.beginPath();ctx.lineWidth=3;ctx.strokeStyle="#a6ffe5";
   ctx.arc(p.px,p.py,22,-Math.PI/2,TAU*(gateBreach.grace-Game.time)/1.05-Math.PI/2);ctx.stroke();ctx.restore();
 }
}
function drawStarLocks(e){
 const c=ctx,x=OX+(e.col+.5)*CELL,y=OY+(e.row+.5)*CELL;
 c.save();
 c.fillStyle="#392634";c.strokeStyle=e.open?"#91f3e4":"#ffd383";c.lineWidth=2;
 c.beginPath();c.moveTo(x-22,y-24);c.lineTo(x-22,y-34);c.lineTo(x,y-43);
 c.lineTo(x+22,y-34);c.lineTo(x+22,y-24);c.closePath();c.fill();c.stroke();
 c.strokeStyle="#ffe5a7";c.lineWidth=2;
 c.beginPath();c.moveTo(x-22,y+18);c.lineTo(x-22,y-21);c.moveTo(x+22,y+18);c.lineTo(x+22,y-21);c.stroke();
 c.fillStyle="#fbd88f";c.beginPath();c.moveTo(x,y-41);c.lineTo(x+4,y-37);c.lineTo(x,y-34);c.lineTo(x-4,y-37);c.closePath();c.fill();
 for(let j=0;j<4;j++){
   const on=j===3?!Game.enemies.some(g=>!g.dead):Game.word.progress>j;
   c.fillStyle=on?(j===3?"#93eee5":"#fff0ac"):"#968477";c.fillRect(x-20+j*11,y-32,7,5);
 }
 c.restore();
}

function isGateFork(){return Game.difficulty==="medium"&&Game.stage===1&&Game.round===1&&!Game.opening&&!Game.trial&&!Game.contract}
const gateBreachAddress={G:[7,4],A:[9,5],patrol:[11,6]};
let gateBreach=null;
function forkBrickKind(col,row){
 for(const label of Object.keys(gateBreachAddress)){
   const [x,y]=gateBreachAddress[label];if(col===x&&row===y)return label;
 }
 return "";
}
function bombPlacementCell(player){
 return [Math.round((player.px-OX-CELL/2)/CELL),Math.round((player.py-OY-CELL/2)/CELL)];
}
function currentGateBlast(){
 if(!isGateFork()||Game.state!=="playing"||Game.exitTimer>0||Game.player.dieTimer>0)return [];
 const p=Game.player,[x,y]=bombPlacementCell(p);
 if(Game.grid[y]?.[x]!==0||Game.bombs.length>=p.bombMax||Game.bombs.some(b=>b.col===x&&b.row===y))return [];
 return blastPreview({col:x,row:y,power:p.bombPower}).flatMap(v=>{
   const kind=Game.grid[v.row]?.[v.col]===2&&forkBrickKind(v.col,v.row);return kind?[{...v,kind}]:[];
 });
}
// Show nearby non-blast turns only when this placement really opens the patrol gate.
function patrolTurnPockets(){
 const aims=currentGateBlast();
 if(!aims.some(v=>v.kind==="patrol"))return [];
 const p=Game.player,[sx,sy]=bombPlacementCell(p),key=(x,y)=>y*100+x;
 const blocked=new Set([...Game.bombs,...Game.flames,...Game.enemies.filter(e=>!e.dead)].map(e=>key(e.col,e.row)));
 const blast=new Set(blastPreview({col:sx,row:sy,power:p.bombPower}).map(e=>key(e.col,e.row)));
 // Never offer a destination already forecast to be hit by another active bomb.
 for(const b of Game.bombs)for(const v of blastPreview(b))blast.add(key(v.col,v.row));
 const seen=new Set([key(sx,sy)]), queue=[{x:sx,y:sy,path:[]}], exits=[];
 for(let head=0;head<queue.length;head++){
   const {x,y,path}=queue[head];
   if(path.length>=3)continue;
   for(const [dx,dy] of [[1,0],[-1,0],[0,-1],[0,1]]){
     const nx=x+dx,ny=y+dy,k=key(nx,ny);
     if(seen.has(k)||blocked.has(k)||Game.grid[ny]?.[nx]!==0)continue;
     seen.add(k);
     const next=[...path,{col:nx,row:ny}];
     if(!blast.has(k)){exits.push(next);continue;}
     queue.push({x:nx,y:ny,path:next});
   }
 }
 return exits.slice(0,2);
}
function drawPatrolTurns(){
 const paths=patrolTurnPockets();if(!paths.length)return;
 const [sx,sy]=bombPlacementCell(Game.player),c=ctx;
 c.save();c.lineCap="round";c.lineJoin="round";c.setLineDash([4,5]);
 for(const path of paths){
   c.beginPath();c.moveTo(OX+(sx+.5)*CELL,OY+(sy+.5)*CELL);
   for(const v of path)c.lineTo(OX+(v.col+.5)*CELL,OY+(v.row+.5)*CELL);
   c.strokeStyle="#2c2630";c.lineWidth=4;c.stroke();
   c.strokeStyle="#f2d3ef";c.lineWidth=1.5;c.stroke();
   c.setLineDash([]);
   const v=path.at(-1),x=OX+(v.col+.5)*CELL,y=OY+(v.row+.5)*CELL;
   c.fillStyle="#2c2630";c.fillRect(x-6,y-6,12,12);
   c.strokeStyle="#f2d3ef";c.lineWidth=2;c.strokeRect(x-4,y-4,8,8);
   c.setLineDash([4,5]);
 }
 c.restore();
}
function gatePlacementCaption(){
 const aims=currentGateBlast();
 if(aims.some(v=>v.kind==="patrol"))return patrolTurnPockets().length?" · 会开巡逻口 · 虚线外避火，仍要避怪":" · 这一炸会开巡逻口";
 if(aims.some(v=>v.kind==="G")&&aims.some(v=>v.kind==="A"))return gateBreach?.ward?" · 一炸可拆 G/A · 已取青盾":" · 一炸双开 +60 · 放弃青盾";
 return "";
}
function drawGateBlast(){
 const aims=currentGateBlast();if(!aims.length)return;
 const c=ctx,p=Game.player,[sx,sy]=bombPlacementCell(p);
 const x0=OX+sx*CELL,y0=OY+sy*CELL;
 c.save();
 // Repeat the target mark at feet and arrival, never paint a deceptive "safe" floor area.
 for(const v of aims){
   const x=OX+v.col*CELL,y=OY+v.row*CELL,warning=v.kind==="patrol";
   c.fillStyle="#392c33";c.fillRect(x+3,y+3,CELL-6,4);c.fillRect(x+3,y+CELL-7,CELL-6,4);
   c.fillStyle=warning?"#ffb1a1":"#ffdf97";
   for(const side of [false,true]){
     const yy=y+(side?CELL-6:4),xx=x+4;
     c.fillRect(xx,yy,11,2);c.fillRect(x+CELL-15,yy,11,2);
     c.fillRect(xx,yy+(side?-5:0),2,6);c.fillRect(x+CELL-6,yy+(side?-5:0),2,6);
   }
 }
 const danger=aims.some(v=>v.kind==="patrol"),double=aims.some(v=>v.kind==="G")&&aims.some(v=>v.kind==="A");
 c.fillStyle="#362b30";c.fillRect(x0+10,y0+CELL-11,28,7);
 c.fillStyle=danger?"#ffb1a1":"#ffdf97";
 if(danger){for(const off of [-8,-1,6])c.fillRect(x0+24+off,y0+CELL-10,2,4);}
 else if(double){for(const off of [-8,3])c.fillRect(x0+24+off,y0+CELL-9,5,3);}
 else c.fillRect(x0+21,y0+CELL-9,6,3);
 c.restore();
}
function noteGateBlast(bricks){
 if(!isGateFork()||!gateBreach)return;
 if(bricks.includes("patrol")&&gateBreach.patrol===null){
   gateBreach.patrol=!(gateBreach.G||bricks.includes("G"))||!(gateBreach.A||bricks.includes("A"))?"early":"after";
 }
 if(bricks.includes("G") && bricks.includes("A") && !gateBreach.G && !gateBreach.A && !gateBreach.ward){
   gateBreach.dualCredit=60; addRunScore(60); updateScoreHud();
   floatText("双开 +60", OX+7.5*CELL, OY+5.2*CELL, "#ffdb8b");
   showFeedback("一炸双开 +60 · 青盾已关闭");
 }
 if(bricks.includes("G"))gateBreach.G=true;
 if(bricks.includes("A"))gateBreach.A=true;
 if(bricks.includes("G")&&bricks.includes("A"))gateBreach.paired=true;
}
function gateBreachRecap(){
 if(!isGateFork()||!gateBreach)return "";
 const b=gateBreach,parts=[];
 if(b.G&&b.A)parts.push(b.paired?"一炸开 G/A":"分两次开 G/A");
 if(b.patrol==="early")parts.push("G/A 未拆齐先开巡逻口");
 else if(b.patrol==="after")parts.push("拆齐 G/A 后开巡逻口");
 if(b.dualCredit)parts.push("双开奖励 +60");
 if(b.ward)parts.push(b.ward==="used"?"青盾挡下巡逻一次":"绕道取盾 · 未用");
 if(b.intercept)parts.push(b.intercept==="narrow"?"窄伏截获巡逻 · 额外 +80":"横封截获巡逻");
 return parts.join(" · ");
}
function gateInterceptSource(bomb){
 if(!isGateFork()||Game.grid[6]?.[11]!==0)return null;
 return GATE_TRAPS.find(t=>t.col===bomb.col&&t.row===bomb.row)?.style??null;
}
function gateInterceptBonus(enemy,flame){
 if(!gateBreach||gateBreach.intercept||!gatePatrolExposed(enemy)||!flame||!flame.forkIntercept)return 0;
 const trap=GATE_TRAPS.find(t=>t.style===flame.forkIntercept);
 if(!trap?.cover.some(([x,y])=>x===flame.col&&y===flame.row))return 0;
 gateBreach.intercept=trap.style;
 return trap.style==="narrow"?80:0;
}
function buildGateFork(){
  gateBreach={G:false,A:false,paired:false,patrol:null,intercept:null};
  const g=Array.from({length:ROWS},()=>Array(COLS).fill(1));
  const row=(y,left,right)=>{for(let x=left;x<=right;x++)g[y][x]=0};
  for(const y of [1,2,3,4,5])g[y][1]=0;
  for(const y of [3,4,5])g[y][3]=0;
  row(3,3,12); row(5,1,13); row(7,11,11);
  for(const [x,y] of [[6,2],[8,2],[12,4],[11,8]])g[y][x]=0;
  g[4][7]=2; g[5][9]=2;g[6][11]=2;
  Game.grid=g;
  Game.word={en:"GAP",zh:"缺口",progress:0};
  Game.lastWord="gap";
  Game.letters=[[7,4,"G",true],[9,5,"A",true],[12,5,"P",false]].map(([col,row,letter,hidden],index)=>({col,row,letter,hidden,index,taken:false}));
  Game.portal={col:13,row:5,open:false,hidden:false};
  const col=11,r=7;
  Game.enemies=[{col,row:r,kind:"blob",px:OX+(col+.5)*CELL,py:OY+(r+.5)*CELL,speed:DIFFS.medium.enemySpeed*(1+Game.round*.012),dir:null,moveT:0,phase:0,dead:false}];
}
/** Material and near-object legibility for the authored normal first round only. */
function paintGateFloorRead(c,x,y,col,row){
  if(row===5&&col>=3&&col<=8){
    // Continuous recessed horizontal board seams: the long straight run, not an arrow.
    c.fillStyle="#503e35";c.fillRect(x,y+8,CELL,1);c.fillRect(x,y+39,CELL,1);
    c.fillStyle="#b68a63";c.fillRect(x,y+10,CELL,1);c.fillRect(x,y+37,CELL,1);
  }
  const upper=row===3&&col>=3&&col<=12||row===4&&(col===3||col===12)||row===2&&(col===6||col===8);
  if(upper){
    c.fillStyle=(col+row)&1?"#657978":"#6b807d";c.fillRect(x,y,CELL,CELL);
    // Skirting follows actual open neighboring tile edges, including the shallow pockets.
    const d=[[0,-1,x,y+3,CELL,3],[0,1,x,y+42,CELL,3],[-1,0,x+3,y,3,CELL],[1,0,x+42,y,3,CELL]];
    c.fillStyle="#9caba0";
    for(const [dx,dy,a,b,w,h] of d)if(Game.grid[row+dy]?.[col+dx]!==0)c.fillRect(a,b,w,h);
    c.fillStyle="#536864";c.fillRect(x+18,y+23,12,2);
  }
  if(col===11&&row>=6&&row<=8){
    // Physical patrol gallery, not an estimate of where the enemy will go after the door opens.
    c.fillStyle="#695049";c.fillRect(x,y,CELL,CELL);
    c.fillStyle="#9b6c56";c.fillRect(x+4,y,3,CELL);c.fillRect(x+41,y,3,CELL);
    c.fillStyle="#b68560";for(const u of [12,35])c.fillRect(x+12,y+u,24,2);
  }
}
function paintPatrolMouth(c,x,y){
  c.fillStyle="#41291f";c.fillRect(x,y,CELL,CELL);
  c.fillStyle="#e48a42";c.fillRect(x+3,y+3,42,42);
  c.fillStyle="#ffb665";c.fillRect(x+4,y+4,40,4);
  c.fillStyle="#873f27";c.fillRect(x+4,y+17,40,2);c.fillRect(x+4,y+31,40,2);
  c.fillStyle="#402e2b";c.fillRect(x+10,y+5,5,38);c.fillRect(x+33,y+5,5,38);
  c.fillStyle="#e6bc76";for(const a of [11,34]){c.fillRect(x+a,y+9,3,3);c.fillRect(x+a,y+36,3,3);}
}
function drawGatePortalRead(c,portal){
  const x=OX+(portal.col+.5)*CELL,y=OY+(portal.row+.5)*CELL;
  c.save();c.translate(x,y);
  c.fillStyle="#412b23";c.fillRect(-23,-23,46,46);
  c.fillStyle=portal.open?"#f3a35e":"#bd6b40";
  c.fillRect(-21,-21,42,42);
  c.fillStyle=portal.open?"#7c5231":"#40353a";c.fillRect(-17,-17,34,34);
  for(const v of [-19,17]){c.fillStyle="#ffe0a5";c.fillRect(v,-20,2,4);c.fillRect(v,16,2,4);}
  if(portal.open){
    c.strokeStyle="#fff1a5";c.lineWidth=2;c.strokeRect(-13,-13,26,26);
    c.fillStyle="#fff1a5";c.beginPath();
    for(let i=0;i<10;i++){const t=i*Math.PI/5-Math.PI/2,r=i%2===0?12:5;const a=Math.cos(t)*r,b=Math.sin(t)*r;if(i)c.lineTo(a,b);else c.moveTo(a,b);}
    c.closePath();c.fill();
  }else{
    c.strokeStyle="#ad9b85";c.lineWidth=2;c.strokeRect(-12,-12,24,24);
    c.beginPath();c.arc(0,-3,5,Math.PI,0);c.stroke();
    c.fillStyle="#b7a690";c.fillRect(-7,-2,14,10);
    c.fillStyle="#3b3030";c.fillRect(-1,0,2,4);
  }
  c.restore();
}
/** Contact footprint only for the live patrol in the exposed first-round corridor.
 * The cell clip matches updatePlayer's same-cell contact test. The lane is not a safe-zone map. */
// The authored guard sweeps the lower mouth, with a brief traffic crossing at P.
const GATE_PATROL_NODES=Object.freeze([[11,8],[11,7],[11,6],[11,5],[12,5],[11,5],[10,5],[11,5],[11,6],[11,7]]);
function gatePatrolExposed(t){return isGateFork()&&Game.grid[6]?.[11]===0&&t?.kind==="blob";}
function gatePatrolHeading(enemy,isBlocked=cellBlocked){
 const path=GATE_PATROL_NODES, n=path.length;
 const here=i=>path[i]?.[0]===enemy.col&&path[i]?.[1]===enemy.row;
 if(here(enemy.forkNext)){enemy.forkCursor=enemy.forkNext;enemy.forkNext=null;}
 if(!here(enemy.forkCursor))enemy.forkCursor=path.findIndex((_,i)=>here(i));
 const at=enemy.forkCursor;if(at<0)return null;
 const delta=i=>[path[i][0]-enemy.col,path[i][1]-enemy.row];
 const heading=enemy.forkWay===-1?-1:1;
 if(enemy.forkNext!=null&&!isBlocked(...path[enemy.forkNext]))return delta(enemy.forkNext);
 for(const way of [heading,-heading]){
  const next=(at+way+n)%n;
  if(isBlocked(...path[next]))continue;
  enemy.forkNext=next;enemy.forkWay=way;return delta(next);
 }
 enemy.forkNext=null;return null;
}
// Baseboards belong to the tile layout, not a promise of a safe tile or countdown.
function drawGatePassingRails(){
 if(!isGateFork()||Game.grid[6]?.[11]!==0||Game.enemies.length===0)return;
 const c=ctx;
 c.save(); c.lineWidth=1.8; c.strokeStyle="#e1a178";
 const x=OX+10*CELL,y=OY+5*CELL;
 c.beginPath();c.moveTo(x+2,y+8);c.lineTo(x+3*CELL-2,y+8);
 c.moveTo(x+2,y+CELL-8);c.lineTo(x+CELL+12,y+CELL-8);c.lineTo(x+CELL+12,y+CELL*1.35);
 c.moveTo(x+3*CELL-2,y+CELL-8);c.lineTo(x+2*CELL-12,y+CELL-8);c.lineTo(x+2*CELL-12,y+CELL*1.35);
 c.stroke();
 c.restore();
}
// These are positions for two different ways of intercepting the same patrol.
const GATE_TRAPS=Object.freeze([
  {col:9,row:5,style:"wide",name:"横封",cover:[[10,5],[11,5]],escape:[[8,5],[7,5],[6,5]]},
  {col:12,row:4,style:"narrow",name:"窄伏",cover:[[12,5]],escape:[[12,3],[11,3]]}
]);
function gateTrapViews(){
  if(!isGateFork()||Game.grid[6]?.[11]!==0||!Game.enemies.some(gatePatrolExposed)||!Game.player)return [];
  const {bombPower,bombMax}=Game.player;
  return GATE_TRAPS.flatMap(trap=>{
    if(Game.grid[trap.row]?.[trap.col]!==0)return [];
    const ray=blastPreview({col:trap.col,row:trap.row,power:bombPower});
    const cover=trap.cover.filter(([x,y])=>ray.some(v=>v.col===x&&v.row===y));
    if(!cover.length)return [];
    const escape=trap.escape.findIndex(([x,y])=>!ray.some(v=>v.col===x&&v.row===y));
    const planned=trap.escape.slice(0,escape+1);
    const blocked=(x,y)=>Game.grid[y]?.[x]!==0||Game.bombs.some(b=>b.col===x&&b.row===y)||
      Game.flames.some(b=>b.col===x&&b.row===y);
    const ready=escape!==-1&&!blocked(trap.col,trap.row)&&!planned.some(([x,y])=>blocked(x,y))&&Game.bombs.length<bombMax;
    const foreign=Game.bombs.flatMap(blastPreview);
    const clear=ready&&!planned.some(([x,y])=>foreign.some(v=>v.col===x&&v.row===y));
    return [{...trap,cover,clear,retreat:clear?planned:[]}];
  });
}
// Show only the route currently being walked, not where the enemy will be after the fuse.
function gateObservedLeg(enemy){
 if(enemy.dead||!gatePatrolExposed(enemy)||Game.grid[enemy.row]?.[enemy.col]!==0)return null;
 const [dx,dy]=enemy.dir??[];
 const next=GATE_PATROL_NODES[enemy.forkNext];
 if(!next||Math.abs(dx)+Math.abs(dy)!==1||next[0]!==enemy.col+dx||next[1]!==enemy.row+dy)return null;
 if((enemy.row<5||enemy.row>7)||next[1]<5||next[1]>7||cellBlocked(...next))return null;
 const distToNext=(OX+(next[0]+.5)*CELL-enemy.px)*dx+(OY+(next[1]+.5)*CELL-enemy.py)*dy;
 if(!(distToNext>3&&distToNext<CELL-3))return null;
 // Keep the upper shaft badge on the far side of P; keep horizontal
 // chevrons below the crossing so they don't cover the north trap label.
 const upperVertical=dy!==0&&Math.min(enemy.row,next[1])===5;
 return {dx,dy,x:enemy.px+(upperVertical?-36:36)*Math.abs(dy),y:enemy.py+36*Math.abs(dx)};
}
function drawTileChevron(c,x,y,dx,dy,color,width=2){
 const px=-dy,py=dx;
 const path=()=>{c.beginPath();c.moveTo(x-4*dx+5*px,y-4*dy+5*py);c.lineTo(x+3*dx,y+3*dy);c.lineTo(x-4*dx-5*px,y-4*dy-5*py);};
 c.lineJoin="round";c.lineCap="round";
 path();c.strokeStyle="#211c24";c.lineWidth=width+2.6;c.stroke();
 path();c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
function drawGateTrapMarks(){
  if(!Game.player||!["playing","dying","paused"].includes(Game.state)||Game.exitTimer>0)return;
  const c=ctx, current=bombPlacementCell(Game.player);
  for(const trap of gateTrapViews()){
    const x=OX+trap.col*CELL,y=OY+trap.row*CELL,wide=trap.style==="wide";
    const active=Game.state==="playing"&&trap.clear&&trap.col===current[0]&&trap.row===current[1];
    c.save();
    c.fillStyle=wide?"#472d28":"#21383b";
    c.fillRect(x+5,y+CELL-15,CELL-10,12);
    c.fillStyle=wide?"#ffdb9d":"#cdebed";
    c.font="bold 11px sans-serif";c.textAlign="center";c.textBaseline="middle";
    c.fillText(trap.name,x+CELL/2,y+CELL-9);
    // Near the ground, away from the character and the letter gem.
    c.strokeStyle=wide?"#e6b075":"#b1dadd";c.lineWidth=1.5;
    for(const a of [7,CELL-7]){
      c.beginPath();c.moveTo(x+a,y+18);c.lineTo(x+a,y+11);c.lineTo(x+a+(a<12?5:-5),y+11);c.stroke();
    }
    if(active){
      let lastX=trap.col,lastY=trap.row;
      for(const [rx,ry] of trap.retreat){
        const dx=rx-lastX,dy=ry-lastY;
        drawTileChevron(c,OX+(rx+.5)*CELL,OY+(ry+.5)*CELL+9,dx,dy,"#e5edfa",1.6);
        lastX=rx;lastY=ry;
      }
      // Range only: do not mark the destination as safe or assert the guard will be hit.
      for(const [tx,ty] of trap.cover){
        const xx=OX+tx*CELL,yy=OY+ty*CELL;
        c.fillStyle="#211c24";c.fillRect(xx+7,yy+CELL-9,CELL-14,4);
        c.fillStyle=wide?"#ffc37d":"#b2e5ea";
        c.fillRect(xx+8,yy+CELL-8,CELL-16,2);
      }
    }
    c.restore();
  }
}
function gateTrapCaption(){
  const [x,y]=Game.player?bombPlacementCell(Game.player):[];
  const target=gateTrapViews().find(v=>v.col===x&&v.row===y);
  if(!target||!target.clear||Game.state!=="playing"||Game.exitTimer>0||Game.player.dieTimer>0)return "";
  return target.style==="wide"?" · 横封两格；放弹后向左跑出火线":" · 窄伏一格；截中巡逻 +80，放弹后向上再左";
}
// UI marker follows the observed leg. It is not a route, hit prediction or input assist.
function drawGatePatrolDirections(){
  if(Game.state!=="playing"||Game.exitTimer>0||!isGateFork()||Game.grid[6]?.[11]!==0)return;
  for(const enemy of Game.enemies){
    if(enemy.kind!=="blob")continue;
    const leg=gateObservedLeg(enemy);
    if(!leg)continue;
    const {x,y,dx,dy}=leg;
    ctx.save();
    ctx.fillStyle="#171923";
    ctx.beginPath();
    ctx.ellipse(x,y,dx?13:9,dy?13:9,0,0,TAU);
    ctx.fill();
    drawTileChevron(ctx,x+5*dx,y+5*dy,dx,dy,"#ffd36d",2.9);
    drawTileChevron(ctx,x-4*dx,y-4*dy,dx,dy,"#ffd36d",2.5);
    ctx.restore();
  }
}
function drawGatePatrolContact(){
  if(Game.state!=="playing"||Game.exitTimer>0)return;
  const fork=isGateFork()&&Game.grid[6]?.[11]===0;
  const bay=bayPracticePrior===null&&hasContractJunction(Game.contract?.item)&&Game.word.progress>=2;
  if(!fork&&!bay)return;
  const p=Game.player;
  for(const enemy of Game.enemies){
    if(enemy.dead||enemy.kind!=="blob"||Game.grid[enemy.row]?.[enemy.col]!==0)continue;
    const dx=p.col-enemy.col,dy=p.row-enemy.row;
    const adjacent=Math.abs(dx)+Math.abs(dy)===1;
    if(fork&&!(enemy.row===5||enemy.row===6&&enemy.col===11))continue;
    if(bay&&!adjacent&&(dx!==0||dy!==0))continue;
    const x=OX+enemy.col*CELL,y=OY+enemy.row*CELL;
    ctx.save();
    ctx.beginPath();ctx.rect(x,y,CELL,CELL);ctx.clip();
    ctx.strokeStyle="#2b202c";ctx.lineWidth=4;
    const rim=()=>{ctx.beginPath();ctx.arc(enemy.px,enemy.py,CELL*.6,0,TAU);};
    rim();ctx.stroke();
    ctx.strokeStyle="#fdb1a4";ctx.lineWidth=1.75;
    rim();ctx.stroke();
    // Two seam tick marks, on the foe side only: the body is already
    // advancing into this opening. This is not a cast, a prediction or contact yet.
    if(bay&&adjacent&&Game.grid[p.row]?.[p.col]===0&&enemy.dir?.[0]===dx&&enemy.dir[1]===dy&&
       Math.abs(enemy.px-p.px)+Math.abs(enemy.py-p.py)<CELL*1.65){
      const progress=(enemy.px-(x+CELL/2))*dx+(enemy.py-(y+CELL/2))*dy;
      // Collision's cell ownership advances on arrival at the destination centre,
      // so keep this seam visible while the body physically crosses it.
      if(progress>=CELL/2-13&&progress<CELL){
        const bx=x+CELL/2+dx*(CELL/2-3),by=y+CELL/2+dy*(CELL/2-3);
        ctx.fillStyle="#2b202c";
        ctx.fillRect(bx-(dx?2:12),by-(dy?2:12),dx?4:24,dy?4:24);
        ctx.fillStyle="#fdb1a4";
        for(const k of [-7,7])ctx.fillRect(bx+dy*k-(dx?1:3),by+dx*k-(dy?1:3),dx?2:6,dy?2:6);
      }
    }
    ctx.restore();
  }
}
function drawGatePatrolFoot(c,enemy){
  // Visible moving foe only, follows actual world coordinate; no future path or safety halo.
  if(enemy.dead||enemy.kind!=="blob")return;
  c.save();c.fillStyle="#331f27";c.beginPath();c.ellipse(0,13,17,7,0,0,TAU);c.fill();
  c.strokeStyle="#efa391";c.lineWidth=1.5;c.beginPath();
  c.ellipse(0,13,15.5,5.5,0,.25*Math.PI,.75*Math.PI);
  c.stroke();c.restore();
}

function paintGateMaterial(c,x,y,tile,i,j){
  if(tile===1){
    // Cold chiseled stone. The inset top, dark base and hardware all sit inside the cell.
    c.fillStyle="#111925";c.fillRect(x,y,CELL,CELL);
    c.fillStyle="#344053";c.fillRect(x+3,y+4,CELL-6,CELL-9);
    c.fillStyle="#586379";c.fillRect(x+4,y+5,CELL-8,4);
    c.fillStyle="#1b2636";c.fillRect(x+4,y+CELL-11,CELL-8,5);
    c.fillStyle="#49566c";c.fillRect(x+12+(i%2)*7,y+15,CELL-24,2);
  }else if(tile===2){
    if(i===11&&j===6){paintPatrolMouth(c,x,y);return;}
    // Warm brick bond distinct from the cold single blocks and flat walkable tiles.
    c.fillStyle="#8d4727";c.fillRect(x,y,CELL,CELL);
    c.fillStyle="#d78743";c.fillRect(x+3,y+4,CELL-6,36);
    c.fillStyle="#faa75c";c.fillRect(x+5,y+5,CELL-10,4);
    c.fillStyle="#773719";c.fillRect(x+3,y+21,CELL-6,2);c.fillRect(x+3,y+38,CELL-6,2);
    c.fillRect(x+17,y+8,2,13);c.fillRect(x+29,y+23,2,15);
  }else{
    c.fillStyle=(i+j)&1?"#865e48":"#8d654d";c.fillRect(x,y,CELL,CELL);
    c.fillStyle="#a47757";c.fillRect(x+2,y+2,CELL-4,2);
    c.fillStyle="#704e3e";c.fillRect(x,y+CELL-2,CELL,2);
    c.fillStyle="#775544";c.fillRect(x+10+(i*5+j*2)%8,y+24,3,2);
    paintGateFloorRead(c,x,y,i,j);
  }
}

function hasContractJunction(e){
 return Game.difficulty==="medium"&&Game.stage===1&&Game.round===2&&
  !Game.opening&&!Game.trial&&Game.contract?.status==="active"&&Game.contract.item===e&&/^[a-z]{4,6}$/i.test(e?.en??"")&&[4,6].includes(e.en.length);
}
function drawContractJunctionMarks(){
 if(!hasContractJunction(Game.contract?.item))return;
 const c=ctx,x=OX+2*CELL,y=OY+4*CELL;
 // Low-key tile paint: real wait pocket, not invulnerability or a guard icon.
 c.save();c.fillStyle="#76b9aa";c.fillRect(x+9,y+37,24,2);c.fillRect(x+33,y+27,2,12);
 // Floor rivets at actual lower-gallery turns. Neither block patrols nor imply immunity.
 if(Game.enemies.some(e=>!e.dead)&&Game.word.progress>=2){
  for(const col of [8,10]){
   if(Game.grid[7]?.[col]!==0||Game.grid[8]?.[col]!==0||Game.grid[7]?.[col+1]!==0)continue;
   const lx=OX+col*CELL,ly=OY+7*CELL;
   c.fillStyle="#497a78";
   c.fillRect(lx+27,ly+33,16,5);
   c.fillRect(lx+27,ly+38,5,CELL-22);
   c.fillStyle="#9bcec2";
   c.fillRect(lx+27,ly+CELL+11,5,5);
   c.fillRect(lx+27,ly+CELL+21,5,5);
  }
 }
 const bx=OX+5*CELL,by=OY+5*CELL;
 if(Game.grid[5][5]===2){c.fillStyle="#e5a468";c.fillRect(bx+9,by+8,30,2);c.fillRect(bx+9,by+37,30,2);}
 c.restore();
}
function buildContractJunction(e){
 const g=Array.from({length:ROWS},()=>Array(COLS).fill(1));
 const row=(y,l,r)=>{for(let x=l;x<=r;x++)g[y][x]=0};
 const col=(x,t,b)=>{for(let y=t;y<=b;y++)g[y][x]=0};
 col(1,1,9);row(3,1,6);col(5,3,9);row(9,1,3);col(3,6,9);row(6,3,5);row(9,4,5);row(7,5,13);
 for(const [x,y] of [[6,2],[2,4],[6,8],[8,8],[10,8],[12,8]])g[y][x]=0;
 g[5][5]=2;
 for(const x of [6,8,10])g[7][x]=2;
 const geometry=[[3,3],[5,7],[7,7],[9,7],[11,7],[12,7]];
 Game.grid=g; Game.word={en:e.en.toUpperCase(),zh:e.zh,progress:0}; Game.lastWord=e.en;
 Game.letters=Array.from(Game.word.en,(letter,index)=>({col:geometry[index][0],row:geometry[index][1],letter,index,taken:false,hidden:false}));
 Game.portal={col:13,row:7,hidden:false,open:false};
 Game.enemies=[[7,7],[9,7],[12,7]].map(([col,row])=>({col,row,kind:"blob",px:OX+(col+.5)*CELL,py:OY+(row+.5)*CELL,speed:DIFFS.medium.enemySpeed*(1+Game.round*.012),dir:null,moveT:0,phase:0,dead:false}));
}
function startRound(e=null){Game.lastOrdinaryDamage=null,clearChainCredit(),Game.exitClue=null,Game.completionGuard={granted:!1,ready:!1,active:!1},(isGateFork()?buildGateFork():hasContractJunction(e)?buildContractJunction(e):(buildStage(),placeLettersAndPortal(e),spawnEnemies())),Game.player=newPlayer(),Game.player.px=OX+1*CELL+CELL/2,Game.player.py=OY+1*CELL+CELL/2,Game.bombs=[],Game.flames=[],Game.pickups=[],Game.particles=[],Game.floaters=[],Game.exitTimer=0,Game.roundStarted=Game.time,Game.roundHits=0,updateHud(),showFeedback(`\u7B2C ${Game.stage}-${Game.round} \u8F6E \xB7 \u76EE\u6807: ${Game.word.en} (${Game.word.zh})`)}let bayPracticePrior=null;
function leaveBayPractice(){
 if(bayPracticePrior===null)return;
 Game.difficulty=bayPracticePrior;bayPracticePrior=null;
 $id("retry-btn").textContent="再来一局";
}
function startBayPractice(){
 if(bayPracticePrior===null&&Game.state!=="menu")return;
 const was=Game.difficulty;Game.difficulty="medium";
 const word=wordBank().find(o=>o.en.toUpperCase()==="TOUR");
 if(!word){Game.difficulty=was;$id("bay-practice").textContent="海湾退弯练习暂不可用";return;}
 if(bayPracticePrior===null)bayPracticePrior=was;
 Game.difficulty="medium";
 setPauseView(false);leaveTrial();leaveOpening();resetContract();resetInput();
 Object.assign(Game,{score:0,lives:3,stage:1,round:2,time:0,shake:0,flash:0,medals:0,lastWord:"",resumeState:null,
  chainHintShown:false,build:{speed:168,bombPower:2,bombMax:3},state:"contract"});
 hitStopTimer=0;accumulator=0;
 for(const id of ["menu","over","paused","supply"])$id(id).classList.add("hidden");
 $id("word-bar").classList.remove("hidden");
 window.ChipMusic&&ChipMusic.unlock();
 Game.contractOffer={items:[word],stars:1,recap:"海湾退弯练习 · TOUR 四字合同 · 只练 1-2，不计正局成绩。任选原版补给。"};
 chooseContract(0);
 render();
}
function finishBayPractice(ok){
 Game.state="over";resetInput();clearChainCredit();
 Game.exitTimer=0;Game.exitClue=null;Game.completionGuard.ready=false;Game.completionGuard.active=false;
 Game.contract.status=ok?"practice-complete":"practice-failed";
 updateGuardHud();window.ChipMusic&&ChipMusic.stop();window.ArcadeAudio&&ArcadeAudio.setBgmPaused(true);
 $id("word-bar").classList.add("hidden");$id("over").classList.remove("hidden");$id("over-record").classList.add("hidden");
 $id("over-record").textContent="";
 $id("over-kicker").textContent="海湾退弯练习 · 不计正局";
 $id("over-title").textContent=ok?"练习完成":"练习结束";
 $id("over-objective").textContent=ok?"已收齐 TOUR、清掉巡逻并进入星门。":"尚未撤离海湾。";
 $id("over-stats").textContent="";
 $id("over-recap").textContent=`TOUR ${Game.word.progress}/4 · 剩余巡逻 ${Game.enemies.length} · 余命 ${Game.lives} · 不计分、不解锁后续`;
 $id("retry-btn").textContent="重练海湾";
 $id("retry-btn").focus({preventScroll:true});
}
function addRunScore(amount){if(bayPracticePrior===null)Game.score+=amount;}
function startGame(){leaveBayPractice();setPauseView(!1),leaveTrial(),resetContract(),leaveOpening(),resetInput(),Game.chainHintShown=!1,Game.score=0,Game.lives=3,Game.stage=1,Game.round=1,Game.time=0,Game.shake=0,Game.flash=0,Game.build={speed:168,bombPower:2,bombMax:3},Game.medals=0,$id("supply").classList.add("hidden"),Game.state="playing",$id("menu").classList.add("hidden"),$id("over").classList.add("hidden"),$id("paused").classList.add("hidden"),$id("word-bar").classList.remove("hidden"),window.ChipMusic&&ChipMusic.play("bomber-loop"),window.ArcadeAudio&&(ArcadeAudio.setBgmPaused(!1),ArcadeAudio.start()),startRound(),accumulator=0,render(),ensureLoop()}function roundClear(){if(bayPracticePrior!==null){finishBayPractice(true);return;}if(Game.opening||Game.trial||Game.state==="supply"||Game.state==="contract")return;const e=Game.stage===1&&Game.round===1;let t="";Game.contract?.status==="active"&&Game.stage===1&&Game.round===2&&(Game.contract.status="settled",Game.score+=Game.contract.bonus,t=` \xB7 ${Game.contract.item.en.length}\u5B57\u5408\u7EA6\u5B8C\u6210\uFF1A\u989D\u5916 +${Game.contract.bonus} \u5206`);const i=Math.round(Game.time-Game.roundStarted),n=1+(Game.roundHits===0?1:0)+(i<=90?1:0);Game.medals+=n;const o=`${"\u2605".repeat(n)}${"\u2606".repeat(3-n)} \xB7 ${i} \u79D2 \xB7 ${Game.roundHits===0?"\u65E0\u4F24\u6E05\u573A":"\u6210\u529F\u64A4\u79BB"}`+t+(gateBreachRecap()?" · "+gateBreachRecap():"");Game.score+=n*100,Game.score+=500+Game.stage*100+Game.round*50,Game.round>=4?(Game.round=1,Game.stage++):Game.round++,Game.player.inv=1.5,!(e&&offerFirstContract(n,o))&&(startRound(),showRoundSupply(n,o))}function showRoundSupply(e,t){resetInput(),Game.state="supply",updateGuardHud(),$id("supply-medal").src="../../qa-bomber-chain-break-20261115-r1/shared/mobile-art/medal-"+["bronze","silver","gold"][e-1]+".webp",$id("supply-summary").textContent=t,$id("supply").classList.remove("hidden"),updateSupplyChoices(!0),window.ArcadeAudio&&ArcadeAudio.play("confirm",.3,1.2)}function contractPools(){const e=new Map;for(const t of wordBank()){const i=t.en.toLowerCase();/^[a-z]+$/.test(i)&&i!==Game.lastWord.toLowerCase()&&!e.has(i)&&e.set(i,t)}return[4,6].map(t=>[...e.values()].filter(i=>i.en.length===t))}function resetContract(){Game.contract=null,Game.contractOffer=null,$id("contract").classList.add("hidden")}function offerFirstContract(e,t){const i=contractPools();if(i.some(o=>!o.length))return!1;const n=i.map(o=>o[Math.floor(gameRandom()*o.length)]);return Game.contractOffer={items:n,stars:e,recap:t},resetInput(),Game.state="contract",updateGuardHud(),$id("contract-recap").textContent=t+` \xB7 \u5DF2\u7ED3\u7B97\uFF0C\u672C\u5C40 ${Game.score} \u5206`,n.forEach((o,r)=>{$id("contract-"+(r?"six":"four")+"-detail").textContent=`${o.en.toUpperCase()} \xB7 ${o.zh} \xB7 \u901A\u5173\u989D\u5916 +${r?100:0} \u5206`}),$id("contract").classList.remove("hidden"),$id("contract-four").focus({preventScroll:!0}),!0}function chooseContract(e){if(Game.opening||Game.trial||Game.state!=="contract"||!Game.contractOffer||![0,1].includes(e))return!1;const t=Game.contractOffer;return Game.contractOffer=null,Game.contract={item:t.items[e],bonus:e?100:0,status:"active"},$id("contract").classList.add("hidden"),startRound(Game.contract.item),showRoundSupply(t.stars,t.recap),!0}function loseLife(e="\u706B\u7130"){if(Game.trial){finishTrial(!1,e);return}if(Game.opening){finishOpening(!1);return}Game.lastOrdinaryDamage=e==="\u654C\u4EBA"?"enemy":e==="\u706B\u7130"?"flame":null;if(Game.completionGuard.ready=!1,Game.completionGuard.active=!1,Game.roundHits++,Game.lives--,updateHud(),Game.lives<=0){gameOver();return}Game.state="dying",Game.player.dieTimer=1.4,Game.shake=.4,window.ArcadeAudio&&ArcadeAudio.play("laser",.3,.5)}function gameOver(){if(bayPracticePrior!==null){finishBayPractice(false);return;}if(Game.trial){finishTrial(!1,"\u751F\u547D\u8017\u5C3D");return}if(Game.opening){finishOpening(!1);return}Game.contract?.status==="active"&&(Game.contract.status="failed"),Game.contractOffer=null,$id("contract").classList.add("hidden");const e=Game.medals;$id("run-medal").src="../../qa-bomber-chain-break-20261115-r1/shared/mobile-art/medal-"+(e>=12?"prism":e>=6?"gold":e>=2?"silver":"bronze")+".webp",Game.state="over",clearChainCredit(),Game.exitClue=null,updateGuardHud(),window.ChipMusic&&ChipMusic.stop(),window.ArcadeAudio&&ArcadeAudio.setBgmPaused(!0),$id("word-bar").classList.add("hidden"),$id("over").classList.remove("hidden");const t="qa-bomber-hazard-egress-20261121-r1:highscore-"+Game.difficulty;let i=0,n=0,o=!1,r=!1,a=!1;try{i=Number(bomberPreviewMemory.getItem(t)||0),n=i,o=Number.isFinite(n)&&n>=0,Game.score>i&&(i=Game.score,r=!0,bomberPreviewMemory.setItem(t,String(Game.score)))}catch{a=r}$id("over-kicker").textContent=`\u7B2C ${Game.stage}-${Game.round} \u8F6E \xB7 \u884C\u52A8\u7ED3\u675F`,$id("over-title").textContent="\u751F\u547D\u8017\u5C3D";const l=Game.word?Math.max(0,Game.word.en.length-Game.word.progress):0,s=Game.enemies.filter(f=>!f.dead).length,c=[];Game.word&&c.push(l?`\u8FD8\u5DEE ${l} \u4E2A\u5B57\u6BCD`:"\u5355\u8BCD\u5DF2\u96C6\u9F50"),c.push(s?`\u8FD8\u5269 ${s} \u4E2A\u654C\u4EBA`:"\u654C\u4EBA\u5DF2\u6E05\u7A7A"),Game.word&&!l&&!s&&c.push(!Game.portal||Game.portal.hidden?"\u661F\u95E8\u5C1A\u672A\u627E\u5230":Game.portal.open?"\u661F\u95E8\u5DF2\u5F00\u542F\uFF0C\u5C1A\u672A\u8FDB\u5165":"\u661F\u95E8\u5C1A\u672A\u5F00\u542F");const breach=gateBreachRecap();if(breach)c.push(breach);$id("over-objective").textContent=c.join(" \xB7 ");let d="";o?Game.score>n&&Game.score>0?d="\u65B0\u7EAA\u5F55\uFF01":Game.score===n&&Game.score>0&&(d="\u8FFD\u5E73\u6700\u9AD8\u5206"):d="\u5386\u53F2\u7EAA\u5F55\u6682\u4E0D\u53EF\u7528\uFF0C\u65E0\u6CD5\u6BD4\u8F83",a&&(d+=(d?" \xB7 ":"")+"\u672C\u6B21\u7EAA\u5F55\u672A\u4FDD\u5B58"),$id("over-record").textContent=d?d+" \xB7 \u672C\u8F6E\u4ECD\u672A\u901A\u5173":"",d?$id("over-record").classList.remove("hidden"):$id("over-record").classList.add("hidden"),$id("over-recap").textContent=`远征徽章 ${Game.medals} ★ · ${Game.lastOrdinaryDamage==="enemy"?"最后受伤：敌人接触 · 先让敌人离开交叉口，再穿过":Game.lastOrdinaryDamage==="flame"?"最后受伤：火焰 · 下次先找拐角，再放炸弹":"下次先找拐角，再放炸弹"}`+(Game.contract?.status==="failed"?" \xB7 \u5408\u7EA6\u672A\u5B8C\u6210\uFF0C\u65E0\u989D\u5916\u5206":""),$id("over-stats").innerHTML=`<div><span>\u672C\u5C40\u5F97\u5206</span><b>${Game.score}</b></div><div><span>${a?"\u672C\u6B21\u6700\u9AD8\uFF08\u672A\u4FDD\u5B58\uFF09":"本页最高纪录"}</span><b>${o||r?i:"\u6682\u4E0D\u53EF\u7528"}</b></div><div><span>\u672C\u8F6E\u76EE\u6807</span><b>${Game.word?Game.word.en:"-"}</b></div>`,window.ArcadeAudio&&ArcadeAudio.play("laser",.3,.45)}const input={up:!1,down:!1,left:!1,right:!1,bombQueued:!1,turnRequest:null,guardDown:!1},DIRS={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}},movementSources=Object.fromEntries(Object.keys(DIRS).map(e=>[e,new Set]));function setMovementSource(e,t,i){const n=movementSources[e];i?n.add(t):n.delete(t),input[e]=n.size>0,$id(e+"-btn").classList.toggle("active",input[e])}const KEYMAP={ArrowUp:"up",KeyW:"up",ArrowDown:"down",KeyS:"down",ArrowLeft:"left",KeyA:"left",ArrowRight:"right",KeyD:"right"};let pauseView=!1;const heldGameplayKeys=new Set,pausedKeyBlock=new Set,gameplayKey=e=>!!KEYMAP[e]||["Space","KeyJ","KeyE"].includes(e);function pauseControls(){return["pause-view-btn","resume-btn","pause-menu-btn"].map($id).filter(e=>!e.disabled)}function pausedButton(e){return pauseControls().some(t=>t===e||t.contains?.(e))}function pauseViewFits(){const e=canvas.getBoundingClientRect(),t=$id("pause-panel").getBoundingClientRect(),i=e.top+OY/704*e.height;return[e.left,e.right,e.top,e.width,e.height,t.left,t.right,t.top,t.bottom,t.width,t.height].every(Number.isFinite)&&e.width>0&&e.height>0&&t.width>0&&t.height>0&&t.left>=e.left+2&&t.right<=e.right-2&&t.top>=e.top+2&&t.bottom<=i-8}function setPauseView(e){Game.trial&&!trialAreaFits()&&(e=!1);const t=!!(e&&Game.state==="paused"&&renderedGrid!==Game.grid);return pauseView=!!(e&&Game.state==="paused"&&!t),$id("paused").classList[pauseView?"add":"remove"]("battlefield-view"),$id("game-wrap").classList[pauseView?"add":"remove"]("paused-battlefield-view"),$id("pause-title").textContent=pauseView?Game.resumeState==="dying"?"\u5DF2\u6682\u505C \xB7 \u53D7\u51FB\u7ED3\u7B97\u672A\u7ED3\u675F":"\u5DF2\u6682\u505C \xB7 \u4EC5\u67E5\u770B\uFF0C\u7EE7\u7EED\u540E\u5371\u9669\u6062\u590D":"\u6682\u505C\u4E2D",$id("pause-view-btn").textContent=pauseView?"\u8FD4\u56DE\u6682\u505C\u83DC\u5355":"\u67E5\u770B\u51BB\u7ED3\u6218\u573A",$id("pause-view-btn").setAttribute("aria-pressed",String(pauseView)),$id("pause-view-help").textContent=t?"\u672C\u5173\u753B\u9762\u5C1A\u672A\u7ED8\u5236\uFF0C\u6682\u4E0D\u80FD\u67E5\u770B\uFF1B\u53EF\u7EE7\u7EED\u6E38\u620F\u540E\u518D\u6682\u505C\u3002":"\u53EA\u67E5\u770B\u5F53\u524D\u753B\u9762\uFF0C\u4E0D\u663E\u793A\u989D\u5916\u8DEF\u7EBF\u6216\u9690\u85CF\u4FE1\u606F\u3002",pauseView&&!pauseViewFits()&&(setPauseView(!1),$id("pause-view-help").textContent="\u5F53\u524D\u7A7A\u95F4\u4E0D\u8DB3\u4EE5\u628A\u6309\u94AE\u653E\u5728\u68CB\u76D8\u5916\uFF1B\u8BF7\u653E\u5927\u7A97\u53E3\u540E\u67E5\u770B\u3002\u666E\u901A\u6682\u505C\u4ECD\u53EF\u4F7F\u7528\u3002"),pauseView}function resumePaused(){return Game.state!=="paused"||document.hidden?!1:Game.trial&&!trialAreaFits()?(enforceTrialArea(),!1):(resetInput(),setPauseView(!1),Game.state=Game.resumeState||"playing",refreshChainCredit(),refreshPickupOffer(),window.ChipMusic&&ChipMusic.resume(),window.ArcadeAudio&&(ArcadeAudio.setBgmPaused(!1),ArcadeAudio.start()),$id("paused").classList.add("hidden"),canvas.focus({preventScroll:!0}),accumulator=0,ensureLoop(),updateGuardHud(),!0)}window.addEventListener("keydown",e=>{if(Game.state==="paused"){(gameplayKey(e.code)||e.code==="Enter")&&pausedKeyBlock.add(e.code),Game.trial&&["Space","KeyJ"].includes(e.code)&&trialFireSources.add(e.code);const t=pausedButton(e.target||document.activeElement);if(e.code==="Tab"){e.preventDefault();const i=pauseControls(),n=i.indexOf(document.activeElement),o=n<0?e.shiftKey?i.length-1:0:(n+(e.shiftKey?i.length-1:1))%i.length;i[o].focus({preventScroll:!0})}else e.code==="KeyP"||e.code==="Escape"?(e.preventDefault(),e.repeat||resumePaused()):e.code==="Enter"?(!t||e.repeat)&&(e.preventDefault(),!t&&!e.repeat&&resumePaused()):e.code==="Space"?(!t||e.repeat)&&e.preventDefault():gameplayKey(e.code)?e.preventDefault():e.code==="KeyM"&&!e.repeat&&toggleMute();return}if(pausedKeyBlock.has(e.code)){if(e.repeat){e.preventDefault();return}pausedKeyBlock.delete(e.code),trialFireSources.delete(e.code),e.code==="KeyE"&&(input.guardDown=!1)}if(gameplayKey(e.code)&&heldGameplayKeys.add(e.code),KEYMAP[e.code]){e.preventDefault();const t=input[KEYMAP[e.code]];if(setMovementSource(KEYMAP[e.code],"key:"+e.code,!0),!t&&!e.repeat&&Game.state==="playing"){const i=DIRS[KEYMAP[e.code]];i&&(input.turnRequest=[i.x,i.y])}}if((e.code==="Space"||e.code==="KeyJ")&&!e.repeat&&!(["supply","contract","trial-choice","trial-result"].includes(Game.state)&&e.code==="Space")&&(e.preventDefault(),Game.trial?trialFirePress(e.code):Game.state==="playing"&&dropBomb()),e.code==="KeyE"){e.preventDefault();const t=input.guardDown;input.guardDown=!0,!t&&!e.repeat&&useCompletionGuard()}if(!e.repeat&&(e.code==="KeyP"||e.code==="Escape")&&togglePause(),e.code==="KeyM"&&!e.repeat&&toggleMute(),e.code==="Enter"){if(Game.state==="trial-choice"||Game.state==="trial-result")return;Game.state==="opening-result"?startOpening(Game.opening?.mode):Game.state==="menu"||Game.state==="over"?startGame():Game.state==="paused"&&togglePause()}}),window.addEventListener("keyup",e=>{heldGameplayKeys.delete(e.code),pausedKeyBlock.delete(e.code),trialFireSources.delete(e.code),KEYMAP[e.code]&&setMovementSource(KEYMAP[e.code],"key:"+e.code,!1),e.code==="KeyE"&&(input.guardDown=!1)});function togglePause(){if(Game.state==="playing"||Game.state==="dying"){for(const e of heldGameplayKeys)pausedKeyBlock.add(e);resetInput(),rafId&&cancelAnimationFrame(rafId),rafId=0,accumulator=0,Game.resumeState=Game.state,Game.state="paused",refreshChainCredit(),refreshPickupOffer(),window.ChipMusic&&ChipMusic.pause(),window.ArcadeAudio&&ArcadeAudio.setBgmPaused(!0),setPauseView(!1),$id("paused").classList.remove("hidden"),$id(Game.trial&&!trialAreaFits()?"pause-menu-btn":"resume-btn").focus({preventScroll:!0})}else Game.state==="paused"&&resumePaused();updateGuardHud()}function backToMenu(){leaveBayPractice();clearChainCredit(),setPauseView(!1),leaveTrial(),resetContract(),leaveOpening(),resetInput(),Game.state="menu",refreshPickupOffer(),Game.exitClue=null,Game.completionGuard.ready=!1,Game.completionGuard.active=!1,updateGuardHud(),window.ChipMusic&&ChipMusic.stop(),window.ArcadeAudio&&ArcadeAudio.setBgmPaused(!0),$id("paused").classList.add("hidden"),$id("supply").classList.add("hidden"),$id("over").classList.add("hidden"),$id("word-bar").classList.add("hidden"),$id("menu").classList.remove("hidden")}function dropBomb(){if(Game.trial&&!trialAreaFits()){enforceTrialArea();return}if(Game.trial&&(Game.state!=="playing"||Game.bombs.length>=(Game.trial.device!=="timed"?1:3)))return;const e=Game.player,[t,i]=bombPlacementCell(e);t<1||i<1||t>=COLS-1||i>=ROWS-1||Game.bombs.some(n=>n.col===t&&n.row===i)||Game.bombs.length>=e.bombMax||(Game.bombs.push({col:t,row:i,fuse:DIFFS[Game.opening||Game.trial?"easy":Game.difficulty].fuse,power:e.bombPower,ownerPass:1,forkIntercept:gateInterceptSource({col:t,row:i})}),Game.opening&&Game.opening.placed++,Game.trial&&(Game.trial.placed++,Game.trial.device==="quick"&&(Game.bombs[Game.bombs.length-1].fuse=1.2),Game.trial.device==="delayed"&&Object.assign(Game.bombs[Game.bombs.length-1],{delayed:!0,armedIn:2.1,fuse:4.2}),updateTrialHud()),!Game.opening&&!Game.trial&&!Game.chainHintShown&&(Game.chainHintShown=!0,showFeedback("\u6280\u5DE7\uFF1A\u63D0\u524D\u5F15\u7206\u53E6\u4E00\u679A\uFF0C\u7206\u70B8\u77AC\u95F4\u7834\u7816\u6216\u51FB\u6740\u654C\u4EBA\u989D\u5916 +50\uFF1B\u6BCF\u94FE\u6700\u591A +150\u3002\u6B8B\u7559\u706B\u7130\u51FB\u6740\u4E0D\u8BA1\u8FDE\u9501\u5956\u52B1\uFF0C\u5148\u7559\u9000\u8DEF")),window.ArcadeAudio&&ArcadeAudio.play("click",.18,.8))}function explodeBomb(e){Game.opening&&e.openingChained&&Game.opening.chained++;const t=Game.enemies.filter(l=>!l.dead).length;let i=0,n=!1;const bricks=[];const o=[{col:e.col,row:e.row,dir:"c"}],r=[[1,0],[-1,0],[0,1],[0,-1]];for(const[l,s]of r)for(let c=1;c<=e.power;c++){const d=e.col+l*c,f=e.row+s*c;if(d<0||f<0||d>=COLS||f>=ROWS)break;const u=Game.grid[f][d];if(u===1)break;if(o.push({col:d,row:f,dir:s===0?"h":"v",tip:c===e.power}),u===2){breakBrick(d,f),i++;const kind=isGateFork()&&forkBrickKind(d,f);if(kind)bricks.push(kind);break}const p=Game.bombs.find(h=>h.col===d&&h.row===f&&h!==e);p&&(Game.opening&&p.fuse>.06&&(p.openingChained=!0),!Game.opening&&!Game.trial&&p.fuse>.16&&!p.rewardChain&&(e.rewardChain||={paid:0},p.rewardChain=e.rewardChain,p.rewardLinked=!0),p.fuse=Math.min(p.fuse,.06))}if(bricks.length)noteGateBlast(bricks);for(const l of o){const flame={...l,life:.46,max:.46,forkIntercept:e.forkIntercept};Game.flames.push(flame);for(const s of Game.enemies)!s.dead&&s.col===l.col&&s.row===l.row&&killEnemy(s,flame);for(const s of Game.letters)s.hidden&&s.col===l.col&&s.row===l.row&&(s.hidden=!1);Game.portal&&Game.portal.hidden&&Game.portal.col===l.col&&Game.portal.row===l.row&&(Game.portal.hidden=!1,Game.exitClue=null,n=!0)}n&&!maybeOpenPortal()&&showFeedback("\u661F\u95E8\u5DF2\u627E\u5230 \xB7 "+nextGoalText()),updateMissionHud();const a=t-Game.enemies.filter(l=>!l.dead).length;if(!Game.trial&&a>=2){const l=a*75;addRunScore(l),updateScoreHud(),floatText("\u591A\u6740 \xD7"+a+(bayPracticePrior===null?"  +"+l:""),OX+e.col*CELL+CELL/2,OY+e.row*CELL,"#fde68a")}!Game.opening&&!Game.trial&&e.rewardLinked&&!e.rewardPaid&&e.rewardChain&&e.rewardChain.paid<3&&(i>0||a>0)&&(e.rewardPaid=!0,e.rewardChain.paid++,addRunScore(50),updateScoreHud(),(bayPracticePrior===null&&showChainCredit(i,a,e.rewardChain.paid))),Game.shake=Math.max(Game.shake,.3),Game.flash=Math.max(Game.flash,.12),window.ArcadeAudio&&ArcadeAudio.play("laser",.26,.62)}function breakBrick(e,t){Game.grid[t][e]=0,!Game.opening&&!Game.trial&&(addRunScore(10)),updateScoreHud();const i=OX+e*CELL+CELL/2,n=OY+t*CELL+CELL/2;for(let o=0;o<8;o++)Game.particles.push({x:i,y:n,vx:rand(-130,130),vy:rand(-170,30),life:rand(.3,.6),color:gameRandom()<.5?"#b98a4a":"#8a6435",size:rand(3,6)});if(capParticles(),!Game.opening&&!Game.trial&&gameRandom()<.14){const o=["bomb+","fire+","speed"],r=Game.player.bombMax>=6?o.slice(1):o;Game.pickups.push({col:e,row:t,kind:r[Math.floor(gameRandom()*r.length)],phase:gameRandom()*TAU})}}let hitStopTimer=0;function killEnemy(e,flame=null){const bonus=gateInterceptBonus(e,flame);e.dead=!0,Game.trial||(addRunScore(100+bonus)),updateScoreHud(),hitStopTimer=.06;const t=OX+e.col*CELL+CELL/2,i=OY+e.row*CELL+CELL/2;for(let n=0;n<12;n++)Game.particles.push({x:t,y:i,vx:rand(-150,150),vy:rand(-180,40),life:rand(.3,.55),color:"#9be7ff",size:rand(2.5,5)});if(capParticles(),floatText(Game.trial?"\u6E05\u9664":bonus?"窄伏 +180（奖 +80）":"+100",t,i,"#9be7ff"),window.ArcadeAudio&&ArcadeAudio.play("confirm",.16,1.35),updateMissionHud(),!maybeOpenPortal()&&Game.enemies.every(n=>n.dead)){const n=Game.word.en.length-Game.word.progress;showFeedback(n?`\u654C\u4EBA\u5DF2\u6E05\u9664 \xB7 \u8FD8\u5DEE ${n} \u4E2A\u5B57\u6BCD`:"\u654C\u4EBA\u5DF2\u6E05\u9664 \xB7 \u627E\u51FA\u4F20\u9001\u95E8")}}function cellBlocked(e,t,i=!1){return!!(e<0||t<0||e>=COLS||t>=ROWS||Game.grid[t][e]===1||Game.grid[t][e]===2&&!i||!i&&Game.bombs.some(n=>n.col===e&&n.row===t))}function moveEntity(e,t,i,n,o){const r=OX+e.col*CELL+CELL/2+t*CELL,a=OY+e.row*CELL+CELL/2+i*CELL,l=OX+e.col*CELL+CELL/2,s=OY+e.row*CELL+CELL/2;return Math.abs(e.px-l)<3&&Math.abs(e.py-s)<3?cellBlocked(e.col+t,e.row+i,o)?!1:(e.col+=t,e.row+=i,e.px+=t*n,e.py+=i*n,!0):(e.px+=Math.sign(l-e.px)*Math.min(Math.abs(l-e.px),n),e.py+=Math.sign(s-e.py)*Math.min(Math.abs(s-e.py),n),!1)}function closeOwnerBombPass(){const e=Game.player;for(const t of Game.bombs){if(!(t.ownerPass>0))continue;const i=Math.abs(e.px-(OX+t.col*CELL+CELL/2)),n=Math.abs(e.py-(OY+t.row*CELL+CELL/2)),o=CELL/2+15-6,r=CELL/2+15-10;i<o&&n<r||i<r&&n<o||(t.ownerPass=0)}}function updatePlayer(e){const t=Game.player;closeOwnerBombPass(),t.inv=Math.max(0,t.inv-e);let i=0,n=0;if(input.up&&(n-=1,t.facing="up"),input.down&&(n+=1,t.facing="down"),input.left&&(i-=1,t.facing="left"),input.right&&(i+=1,t.facing="right"),i&&n&&(i*=.7071,n*=.7071),t.moving=!!(i||n),t.moving){const o=t.speed*e,r=15;let a=t.px+i*o;if(i!==0){const l=a+Math.sign(i)*r,s=Math.floor((l-OX)/CELL),c=Math.floor((a-OX)/CELL);let d=!1;for(const f of[t.py-r+4,t.py+r-4]){const u=Math.floor((f-OY)/CELL);Game.grid[u]&&Game.grid[u][i>0,s]!==0&&(d=!0)}if(!d){for(const f of Game.bombs)if((f.ownerPass||0)<=0){const u=OX+f.col*CELL+CELL/2,p=OY+f.row*CELL+CELL/2;if(Math.abs(a-u)<CELL/2+r-6&&Math.abs(t.py-p)<CELL/2+r-10){d=!0;break}}}d||(t.px=a)}if(n!==0){const l=t.py+n*o,s=l+Math.sign(n)*r,c=Math.floor((s-OY)/CELL),d=Math.floor((l-OY)/CELL);let f=!1;for(const u of[t.px-r+4,t.px+r-4]){const p=Math.floor((u-OX)/CELL);Game.grid[c]&&Game.grid[c][p]!==0&&(f=!0)}if(!f){for(const u of Game.bombs)if((u.ownerPass||0)<=0){const p=OX+u.col*CELL+CELL/2,h=OY+u.row*CELL+CELL/2;if(Math.abs(t.px-p)<CELL/2+r-10&&Math.abs(l-h)<CELL/2+r-6){f=!0;break}}}f||(t.py=l)}}if(closeOwnerBombPass(),t.col=clamp(Math.floor((t.px-OX)/CELL),0,COLS-1),t.row=clamp(Math.floor((t.py-OY)/CELL),0,ROWS-1),!Game.opening&&!Game.trial&&Game.portal&&Game.portal.open&&t.col===Game.portal.col&&t.row===Game.portal.row){const o=OX+Game.portal.col*CELL+CELL/2,r=OY+Game.portal.row*CELL+CELL/2;if(Game.exitTimer<=0&&Math.hypot(t.px-o,t.py-r)<CELL*.5){Game.exitTimer=.7,Game.completionGuard.active=!1,Game.player.inv=1,updateGuardHud(),updateMissionHud(),showFeedback("\u4F20\u9001\u542F\u52A8 \xB7 \u524D\u5F80\u4E0B\u4E00\u8F6E"),burst(o,r,"#6ee7b7",28);return}}collectForkWard(t);for(let o=Game.pickups.length-1;o>=0;o--){const r=Game.pickups[o],a=OX+r.col*CELL+CELL/2,l=OY+r.row*CELL+CELL/2;Math.hypot(t.px-a,t.py-l)<CELL*.62&&(applyPickupUpgrade(r,t),Game.build={speed:t.speed,bombPower:t.bombPower,bombMax:t.bombMax},addRunScore(80),updateHud(),Game.pickups.splice(o,1),window.ArcadeAudio&&ArcadeAudio.play("confirm",.2,1.15))}for(const o of Game.flames)if(t.col===o.col&&t.row===o.row&&t.inv<=0){const r=OX+o.col*CELL+CELL/2,a=OY+o.row*CELL+CELL/2;if(Math.abs(t.px-r)<CELL*.38&&Math.abs(t.py-a)<CELL*.38){loseLife();return}}if(t.inv<=0){for(const o of Game.enemies)if(!o.dead&&o.col===t.col&&o.row===t.row&&Math.hypot(o.px-t.px,o.py-t.py)<CELL*.6){if(!wardAbsorbs(t))loseLife("\u654C\u4EBA");return}}}function crossesLiveFlame(e,t,i,n,o,r){if(!(o.life>0)||!(r>0))return!1;const a=OX+o.col*CELL+CELL/2,l=OY+o.row*CELL+CELL/2,s=CELL*.38;let c=0,d=Math.min(1,o.life/r);for(const[f,u,p]of[[e,i-e,a],[t,n-t,l]])if(u===0){if(Math.abs(f-p)>=s)return!1}else{const h=(p-s-f)/u,b=(p+s-f)/u;c=Math.max(c,Math.min(h,b)),d=Math.min(d,Math.max(h,b))}return d-c>1e-10}function updateEnemies(e){for(const t of Game.enemies){if(t.dead)continue;const i=t.px,n=t.py;let o=e;t.phase+=e;const r=OX+t.col*CELL+CELL/2,a=OY+t.row*CELL+CELL/2;if(Math.abs(t.px-r)<2.5&&Math.abs(t.py-a)<2.5){if(gatePatrolExposed(t)){t.dir=gatePatrolHeading(t)}else{let s=[[1,0],[-1,0],[0,1],[0,-1]].filter(([c,d])=>!cellBlocked(t.col+c,t.row+d,t.kind==="ghost"));if(t.kind==="blob"&&s.length>1&&!t.lastDir&&(t.lastDir=s[Math.floor(gameRandom()*s.length)]),t.kind==="blob"){const c=t.dir,d=c&&s.find(([f,u])=>f===c[0]&&u===c[1]);s=d&&gameRandom()<.8?[d]:s.filter(([f,u])=>!(c&&f===-c[0]&&u===-c[1])),s.length||(s=[[1,0],[-1,0],[0,1],[0,-1]].filter(([f,u])=>!cellBlocked(t.col+f,t.row+u)))}if(s.length){let c=null;if(t.kind!=="blob"&&gameRandom()<(t.kind==="runner"?.55:.35)){const d=Game.player;s.sort((f,u)=>{const p=Math.hypot(d.col-(t.col+f[0]),d.row-(t.row+f[1])),h=Math.hypot(d.col-(t.col+u[0]),d.row-(t.row+u[1]));return p-h}),c=s[0]}else c=s[Math.floor(gameRandom()*s.length)];t.dir=c}else t.dir=null}}if(t.dir){const s=t.speed*e,[c,d]=t.dir,f=OX+(t.col+c)*CELL+CELL/2,u=OY+(t.row+d)*CELL+CELL/2,p=f-t.px,h=u-t.py,b=Math.hypot(p,h);b<=s?(b>0&&t.speed>0&&(o=b/t.speed),t.px=f,t.py=u,t.col+=c,t.row+=d,t.kind==="ghost"&&Game.grid[t.row]&&Game.grid[t.row][t.col]):(t.px+=p/b*s,t.py+=h/b*s)}const hit=Game.flames.find(s=>crossesLiveFlame(i,n,t.px,t.py,s,o));if(hit)killEnemy(t,hit)}Game.enemies=Game.enemies.filter(t=>!t.dead)}function updateBombs(e){for(let t=Game.bombs.length-1;t>=0;t--){const i=Game.bombs[t];i.fuse-=e,i.delayed&&(i.armedIn=Math.max(0,i.armedIn-e)),i.fuse<=0&&(Game.bombs.splice(t,1),explodeBomb(i))}for(let t=Game.flames.length-1;t>=0;t--)Game.flames[t].life-=e,Game.flames[t].life<=0&&Game.flames.splice(t,1)}function updateLetters(e){const t=Game.player,i=Game.word,n=OX+t.col*CELL+CELL/2,o=OY+t.row*CELL+CELL/2;for(const r of Game.letters){if(r.taken||r.hidden)continue;const a=OX+r.col*CELL+CELL/2,l=OY+r.row*CELL+CELL/2;if(!(Math.hypot(t.px-a,t.py-l)>CELL*.6)){if(r.index!==i.progress){Game.time>(r.lastWrongAt||0)&&(showFeedback(`\u5148\u627E\u5B57\u6BCD\u300C${i.en[i.progress]}\u300D`),r.lastWrongAt=Game.time+1,window.ArcadeAudio&&ArcadeAudio.play("click",.14,.6));continue}r.taken=!0,i.progress++,!Game.opening&&!Game.trial&&(addRunScore(60));const s=OX+r.col*CELL+CELL/2,c=OY+r.row*CELL+CELL/2;if(floatText("\u2713 "+r.letter,s,c,"#86efac"),burst(s,c,"#86efac",10),window.ArcadeAudio&&ArcadeAudio.play("confirm",.2,1+i.progress*.06),updateHud(),i.progress>=i.en.length){if(grantCompletionGuard(),!maybeOpenPortal()){const d=Game.enemies.filter(f=>!f.dead).length;showFeedback(d?`\u5355\u8BCD\u5B8C\u6210 \xB7 \u8FD8\u5269 ${d} \u4E2A\u654C\u4EBA`:"\u5355\u8BCD\u5B8C\u6210 \xB7 \u627E\u51FA\u4F20\u9001\u95E8")}updateHud()}}}}function maybeOpenPortal(){if(!Game.portal||Game.portal.open||Game.portal.hidden||Game.word.progress<Game.word.en.length||Game.enemies.some(i=>!i.dead))return!1;Game.portal.open=!0,updateMissionHud(),!Game.opening&&!Game.trial&&(addRunScore(200+Game.word.en.length*30)),updateScoreHud(),showFeedback(Game.trial?"MAP \u53D6\u9F50\u3001\u654C\u4EBA\u5DF2\u6E05 \xB7 \u56DE\u5DE6\u4E0A\u661F\u95E8":Game.opening?"G / O \u53D6\u9F50 \xB7 \u8FDB\u5165\u53F3\u4E0B\u661F\u95E8":"\u{1F389} \u4E09\u9879\u76EE\u6807\u5B8C\u6210 \xB7 \u4F20\u9001\u95E8\u5F00\u542F\uFF01"),Game.flash=.35;const e=OX+Game.portal.col*CELL+CELL/2,t=OY+Game.portal.row*CELL+CELL/2;return burst(e,t,"#fbbf24",30),burst(e,t,"#6ee7b7",20),floatText("\u2B05 PORTAL OPEN \u27A1",440,OY+ROWS*CELL/2-40,"#fbbf24"),window.ArcadeAudio&&ArcadeAudio.play("confirm",.3,1.3),!0}function burst(e,t,i,n){for(let o=0;o<n;o++)Game.particles.push({x:e,y:t,vx:rand(-160,160),vy:rand(-180,60),life:rand(.25,.5),color:i,size:rand(2.5,5)});capParticles()}function capParticles(){Game.particles.length>160&&Game.particles.splice(0,Game.particles.length-160)}function floatText(e,t,i,n){Game.floaters.push({text:e,x:t,y:i,color:n,life:.9}),Game.floaters.length>32&&Game.floaters.splice(0,Game.floaters.length-32)}function update(e){if(hitStopTimer>0){hitStopTimer-=e;return}const t=e;if(Game.time+=t,Game.shake=Math.max(0,Game.shake-t*1.6),Game.flash=Math.max(0,Game.flash-t*2.2),Game.feedbackUntil=Math.max(0,Game.feedbackUntil-t),Game.feedbackUntil<=0&&$id("feedback").classList.remove("show"),Game.state==="dying"){if(Game.player.dieTimer-=t,updateBombs(t),updateParticles(t),Game.player.dieTimer<=0){Game.bombs=[],Game.flames=[],Game.enemies=Game.enemies.slice(0,Math.max(1,Math.floor(Game.enemies.length/2))),Game.player=newPlayer(),Game.player.px=OX+CELL+CELL/2,Game.player.py=OY+CELL+CELL/2,Game.state="playing",maybeOpenPortal(),updateHud();const i=Game.word.progress>=Game.word.en.length?"\u5355\u8BCD\u5DF2\u4FDD\u7559":"\u8BCD\u8FDB\u5EA6\u5DF2\u4FDD\u7559";showFeedback(`${Game.lastOrdinaryDamage==="enemy"?"敌人接触扣命 · ":Game.lastOrdinaryDamage==="flame"?"火焰扣命 · ":""}\u91CD\u751F \xB7 ${i} \xB7 ${nextGoalText()}`)}return}if(Game.state==="playing"){if(Game.exitTimer>0){Game.exitTimer-=t,updateParticles(t),Game.exitTimer<=0&&roundClear();return}updatePlayer(t),Game.state==="playing"&&(updateEnemies(t),updateBombs(t),updateLetters(t),checkOpeningExit(),checkTrialExit(),updateParticles(t),updateMissionHud(),updateGuardHud(),Game.trial&&updateTrialHud())}}function updateParticles(e){for(let t=Game.particles.length-1;t>=0;t--){const i=Game.particles[t];i.life-=e,i.x+=i.vx*e,i.y+=i.vy*e,i.vy+=420*e,i.life<=0&&Game.particles.splice(t,1)}for(let t=Game.floaters.length-1;t>=0;t--){const i=Game.floaters[t];i.life-=e,i.y-=34*e,i.life<=0&&Game.floaters.splice(t,1)}}const gridLayer=document.createElement("canvas");gridLayer.width=880,gridLayer.height=704;const gridContext=gridLayer.getContext("2d"),gridSnapshot=new Int8Array(COLS*ROWS).fill(-1);let lastGateMaterial=false;function drawGrid(){const e=TerrainAtlas.complete&&TerrainAtlas.naturalWidth===512&&TerrainAtlas.naturalHeight===256;const gate=isGateFork();let t=e!==terrainAtlasReady||gate!==lastGateMaterial;lastGateMaterial=gate;terrainAtlasReady=e;for(let i=0;i<ROWS;i++)for(let n=0;n<COLS;n++){const o=i*COLS+n;gridSnapshot[o]!==Game.grid[i][n]&&(gridSnapshot[o]=Game.grid[i][n],t=!0)}t&&(gridContext.clearRect(0,0,gridLayer.width,gridLayer.height),paintGrid(gridContext)),ctx.drawImage(gridLayer,0,0)}function paintGrid(e){if(lastGateMaterial)return Moonpond.deck(e,Game.grid,OX,OY);e.fillStyle="#111827",e.fillRect(OX,OY,COLS*CELL,ROWS*CELL);for(let t=0;t<ROWS;t++)for(let i=0;i<COLS;i++){const n=OX+i*CELL,o=OY+t*CELL,r=Game.grid[t][i];if(lastGateMaterial){paintGateMaterial(e,n,o,r,i,t);continue}if(terrainAtlasReady){const a=i*3+t*7+i*t%5&3,l=r===1?4+(a&1):r===2?6+(a&1):a;e.drawImage(TerrainAtlas,l%4*128,Math.floor(l/4)*128,128,128,n,o,CELL,CELL);continue}if(r===1)e.fillStyle="#111827",e.fillRect(n,o,CELL,CELL),e.fillStyle="#2b3748",e.fillRect(n+4,o+4,CELL-8,CELL-8),e.fillStyle="rgba(255,255,255,.14)",e.fillRect(n+4,o+4,CELL-8,5),e.fillStyle="rgba(0,0,0,.4)",e.fillRect(n+4,o+CELL-11,CELL-8,7);else if(r===2){const a=n+2,l=o+4,s=CELL-4,c=CELL-10;e.fillStyle="rgba(0,0,0,.22)",e.fillRect(a+3,l+c-2,s,7);const d=e.createLinearGradient(a,l,a,l+c);d.addColorStop(0,"#f97316"),d.addColorStop(.55,"#c2410c"),d.addColorStop(1,"#9a3412"),e.fillStyle=d,e.fillRect(a,l,s,c),e.fillStyle="#fb923c",e.beginPath(),e.moveTo(a,l),e.lineTo(a+s,l),e.lineTo(a+s-5,l+7),e.lineTo(a+5,l+7),e.closePath(),e.fill(),e.fillStyle="rgba(255,230,180,.5)",e.fillRect(a+5,l+8,s-10,2.5),e.strokeStyle="rgba(70,20,0,.5)",e.lineWidth=1.6,e.beginPath(),e.moveTo(a,l+c/2+4),e.lineTo(a+s,l+c/2+4),e.moveTo(a+s/2,l+9),e.lineTo(a+s/2,l+c/2+4),e.moveTo(a+s/4,l+c/2+4),e.lineTo(a+s/4,l+c),e.moveTo(a+s*.75,l+c/2+4),e.lineTo(a+s*.75,l+c),e.stroke(),e.strokeStyle="rgba(50,12,0,.65)",e.lineWidth=1.5,e.strokeRect(a+.5,l+.5,s-1,c-1)}else e.fillStyle=(t+i)%2===0?"#374457":"#303b4d",e.fillRect(n,o,CELL,CELL),e.fillStyle="rgba(255,255,255,.025)",e.fillRect(n+3,o+3,CELL-6,2)}}function drawPortal(){const e=Game.portal;if(!e||e.hidden)return;if(isGateFork()){Moonpond.pagoda(ctx,OX+(e.col+.5)*CELL,OY+(e.row+.5)*CELL,e.open,Game.word.progress,!Game.enemies.some(g=>!g.dead),reducedMotion.matches?0:Game.time);return;}const t=OX+e.col*CELL+CELL/2,i=OY+e.row*CELL+CELL/2;if(ctx.save(),ctx.translate(t,i),e.open){const n=Game.time*2.2;for(let o=3;o>=0;o--){ctx.globalAlpha=.85-o*.17,ctx.fillStyle=o%2===0?"#fbbf24":"#f97316",ctx.beginPath();const r=10+o*4+Math.sin(n+o)*2.5;ctx.arc(0,0,r,0,TAU),ctx.fill()}ctx.globalAlpha=1,ctx.fillStyle="#fff7cf",ctx.font="800 10px system-ui",ctx.textAlign="center",ctx.fillText("GO!",0,-24)}else ctx.strokeStyle="rgba(250,204,120,.4)",ctx.lineWidth=3,ctx.strokeRect(-13,-13,26,26),ctx.fillStyle="rgba(250,204,120,.25)",ctx.font="800 11px system-ui",ctx.textAlign="center",ctx.textBaseline="middle",ctx.fillText("?",0,1);ctx.restore()}function drawLetters(){for(const e of Game.letters){if(e.taken||e.hidden)continue;const t=OX+e.col*CELL+CELL/2,i=OY+e.row*CELL+CELL/2,n=e.index===Game.word.progress,o=Game.pickups.some(l=>l.col===e.col&&l.row===e.row),r=o?0:Math.sin(Game.time*3.4+e.index*1.2)*3;ctx.save(),ctx.translate(t,i+r),n&&(ctx.strokeStyle="rgba(110,231,183,.95)",ctx.lineWidth=2.5,ctx.setLineDash([7,5]),ctx.beginPath(),ctx.arc(0,0,21+Math.sin(Game.time*4)*2,0,TAU),ctx.stroke(),ctx.setLineDash([])),o&&ctx.translate(-5,-5);const a=ctx.createRadialGradient(-4,-6,2,0,0,17);n?(a.addColorStop(0,"#ffffff"),a.addColorStop(.5,"#6ee7b7"),a.addColorStop(1,"#059669")):(a.addColorStop(0,"#d1fae5"),a.addColorStop(.55,"#34d399"),a.addColorStop(1,"#065f46")),ctx.shadowColor=n?"rgba(110,231,183,.98)":"rgba(52,211,153,.5)",ctx.shadowBlur=o?0:n?16:7,ctx.fillStyle=a,ctx.beginPath(),ctx.arc(0,0,16,0,TAU),ctx.fill(),ctx.shadowBlur=0,ctx.strokeStyle="#ecfdf5",ctx.lineWidth=1.6,ctx.stroke(),ctx.fillStyle="#053b2c",ctx.font="900 19px ui-monospace, monospace",ctx.textAlign="center",ctx.textBaseline="middle",ctx.fillText(e.letter,0,1),ctx.fillStyle="#082f49",ctx.fillRect(o?-12:-9,11,18,10),ctx.fillStyle="#f8fafc",ctx.font="bold 9px sans-serif",ctx.textAlign="center",ctx.textBaseline="middle",ctx.fillText(n?"\u5148":String(e.index+1),o?-3:0,16),ctx.restore()}}function drawPickups(){const e={"bomb+":"\u{1F4A3}","fire+":"\u{1F525}",speed:"\u{1F45F}"},t={"bomb+":0,"fire+":2,speed:3};for(const i of Game.pickups){if(Game.letters.some(a=>!a.taken&&!a.hidden&&a.col===i.col&&a.row===i.row)){const a=OX+i.col*CELL+CELL/2+13,l=OY+i.row*CELL+CELL/2+13;ctx.save(),ctx.translate(a,l),ctx.fillStyle="rgba(30,22,8,.96)",ctx.strokeStyle="#fbbf24",ctx.lineWidth=1,ctx.beginPath(),ctx.roundRect(-9.5,-9.5,19,19,4),ctx.fill(),ctx.stroke(),drawAtlasCell(3,t[i.kind],0,0,18,18)||(ctx.fillStyle="#fff5cf",ctx.font="14px system-ui",ctx.textAlign="center",ctx.textBaseline="middle",ctx.fillText(e[i.kind],0,1)),ctx.restore();continue}const o=OX+i.col*CELL+CELL/2,r=OY+i.row*CELL+CELL/2+Math.sin(Game.time*3+i.phase)*3;drawAtlasCell(3,t[i.kind],o,r,38,38)||(ctx.save(),ctx.translate(o,r),ctx.fillStyle="rgba(30,22,8,.9)",ctx.strokeStyle="#fbbf24",ctx.lineWidth=2,ctx.beginPath(),ctx.roundRect(-15,-15,30,30,8),ctx.fill(),ctx.stroke(),ctx.font="16px system-ui",ctx.textAlign="center",ctx.textBaseline="middle",ctx.fillText(e[i.kind],0,1),ctx.restore())}}function drawBombs(){for(const e of Game.bombs){const t=OX+e.col*CELL+CELL/2,i=OY+e.row*CELL+CELL/2,n=1+Math.sin(Game.time*(e.fuse<.8?22:9))*.08;if(ctx.save(),ctx.translate(t,i-4),ctx.scale(n,1/n),drawAtlasCell(3,0,0,0,44,44)){ctx.restore();continue}ctx.fillStyle="#1c1917",ctx.beginPath(),ctx.arc(0,0,15,0,TAU),ctx.fill(),ctx.strokeStyle="#3f3f46",ctx.lineWidth=2,ctx.stroke();const o=e.fuse<.8?"#fff":"#fbbf24";ctx.fillStyle=o,ctx.beginPath(),ctx.arc(9,-14,e.fuse<.8?4.5:3,0,TAU),ctx.fill(),ctx.restore()}}function drawTrialBombStatus(){if(!(!Game.trial||Game.trial.device!=="delayed")){ctx.save(),ctx.textAlign="center",ctx.textBaseline="middle",ctx.font="bold 10px sans-serif";for(const e of Game.bombs){const t=OX+(e.col+.5)*CELL,i=OY+(e.row+.5)*CELL+14;ctx.fillStyle="#111827",ctx.fillRect(t-23,i-7,46,14),ctx.fillStyle=e.armedIn>1e-9?"#fde68a":"#fda4af",ctx.fillText(e.armedIn>1e-9?"\u51C6\u5907 "+e.armedIn.toFixed(1):"\u53EF\u5F15\u7206",t,i)}ctx.restore()}}function drawFlames(){const e=[{k:.58,colors:["#fff7d6","#ffd23e"]},{k:.78,colors:["#ffae2e","#f97316"]},{k:.98,colors:["#ea580c","rgba(198,40,10,.0)"]}];Math.floor(Game.time*14)%2&&(e[1].k=.74);for(const i of Game.flames){const n=OX+i.col*CELL+CELL/2,o=OY+i.row*CELL+CELL/2,r=i.life/i.max,a=!i.dir||i.dir==="c";ctx.save(),ctx.translate(n,o),ctx.globalAlpha=r*.96;for(const l of e){const s=CELL*.5*l.k;if(a){const c=ctx.createRadialGradient(0,0,1,0,0,s);c.addColorStop(0,l.colors[0]),c.addColorStop(1,l.colors[1]),ctx.fillStyle=c,ctx.beginPath(),ctx.arc(0,0,s,0,TAU),ctx.fill()}else{const c=i.dir==="h",d=s,f=CELL*.34*l.k;if(ctx.fillStyle=c?ctx.createLinearGradient(-d,0,d,0):ctx.createLinearGradient(0,-d,0,d),c){const u=ctx.createLinearGradient(-d,0,d,0);u.addColorStop(0,l.colors[1]),u.addColorStop(.5,l.colors[0]),u.addColorStop(1,l.colors[1]),ctx.fillStyle=u,ctx.beginPath(),i.tip?(ctx.moveTo(-d,-f),ctx.lineTo(d*.55,-f),ctx.arc(d*.55,0,f,Math.PI*1.5,Math.PI*.5),ctx.lineTo(-d,f),ctx.closePath(),ctx.fill()):(ctx.rect(-d,-f,d*2,f*2),ctx.fill())}else{const u=ctx.createLinearGradient(0,-d,0,d);u.addColorStop(0,l.colors[1]),u.addColorStop(.5,l.colors[0]),u.addColorStop(1,l.colors[1]),ctx.fillStyle=u,ctx.beginPath(),i.tip?(ctx.moveTo(-f,-d),ctx.lineTo(-f,d*.55),ctx.arc(0,d*.55,f,Math.PI,0),ctx.lineTo(f,-d),ctx.closePath(),ctx.fill()):(ctx.rect(-f,-d,f*2,d*2),ctx.fill())}}}ctx.restore()}}function enemyFacing(e){if(Game.state!=="playing"||Game.exitTimer>0||hitStopTimer>0||e.dead||!Number.isFinite(e.speed)||e.speed<=0||!Array.isArray(e.dir)||e.dir.length!==2)return null;const[t,i]=e.dir;if(!(Math.abs(t)===1&&i===0||t===0&&Math.abs(i)===1)||Game.grid[e.row]&&Game.grid[e.row][e.col]===2)return null;const n=OX+e.col*CELL+CELL/2,o=OY+e.row*CELL+CELL/2;if(!Number.isFinite(e.px)||!Number.isFinite(e.py)||Math.abs(e.px-n)<2.5&&Math.abs(e.py-o)<2.5)return null;const r=n+t*CELL-e.px,a=o+i*CELL-e.py;return Math.hypot(r,a)<=2.5?null:Math.abs(r)>=Math.abs(a)?[Math.sign(r),0]:[0,Math.sign(a)]}function drawEnemyFacing(e){const t=enemyFacing(e);if(!t)return;const[i,n]=t,o=Math.floor((e.px-15-OX)/CELL),r=Math.floor((e.px+15-OX)/CELL),a=Math.floor((e.py-15-OY)/CELL),l=Math.floor((e.py+15-OY)/CELL),s=c=>c.col>=o&&c.col<=r&&c.row>=a&&c.row<=l;for(let c=a;c<=l;c++)for(let d=o;d<=r;d++)if(Game.grid[c]&&Game.grid[c][d]===2)return;Game.letters.some(c=>!c.hidden&&!c.taken&&s(c))||Game.portal&&!Game.portal.hidden&&s(Game.portal)||Game.bombs.some(c=>blastPreview(c).some(s))||(ctx.save(),ctx.translate(i*10,n*10),ctx.rotate(Math.atan2(n,i)),ctx.fillStyle="#102333",ctx.beginPath(),ctx.ellipse(0,0,4.5,3.5,0,0,TAU),ctx.fill(),ctx.fillStyle="#fff4cf",ctx.beginPath(),ctx.ellipse(1,0,2.5,1.7,0,0,TAU),ctx.fill(),ctx.restore())}function drawEnemies(){for(const e of Game.enemies){const t=Game.grid[e.row]&&Game.grid[e.row][e.col]===2;if(t&&e.kind!=="ghost")continue;const i=e.px,n=e.py;ctx.save(),ctx.translate(i,n),t&&(ctx.globalAlpha=.45);if(isGateFork())drawGatePatrolFoot(ctx,e);const o=Math.sin(e.phase*6)*3,r={blob:0,ghost:1,runner:2}[e.kind];if(r!=null&&drawAtlasCell(2,r,0,o*.35,56,56)){drawEnemyFacing(e),ctx.restore();continue}if(e.kind==="blob")ctx.fillStyle="#7dd3fc",ctx.beginPath(),ctx.ellipse(0,3+o*.3,16,13-o*.5,0,0,TAU),ctx.fill(),ctx.fillStyle="#0c4a6e",ctx.beginPath(),ctx.arc(-5,-1,2.6,0,TAU),ctx.arc(5,-1,2.6,0,TAU),ctx.fill();else if(e.kind==="ghost"){ctx.globalAlpha*=.75,ctx.fillStyle="#c4b5fd",ctx.beginPath(),ctx.arc(0,-2,14,Math.PI,0),ctx.lineTo(14,10+o);for(let a=0;a<3;a++)ctx.arc(14-(a+.5)*9.3,10+o,4.6,0,Math.PI,a%2===0);ctx.closePath(),ctx.fill(),ctx.fillStyle="#4c1d95",ctx.beginPath(),ctx.arc(-5,-4,2.8,0,TAU),ctx.arc(5,-4,2.8,0,TAU),ctx.fill()}else ctx.fillStyle="#fca5a5",ctx.beginPath(),ctx.moveTo(0,-15+o*.4),ctx.lineTo(13,11),ctx.lineTo(-13,11),ctx.closePath(),ctx.fill(),ctx.fillStyle="#7f1d1d",ctx.beginPath(),ctx.arc(-4,0,2.4,0,TAU),ctx.arc(4,0,2.4,0,TAU),ctx.fill();drawEnemyFacing(e),ctx.restore()}}function drawPlayer(){const e=Game.player;if(!e)return;if(isGateFork())Moonpond.shadeHero(ctx,e);ctx.save(),e.inv>0&&Math.floor(Game.time*12)%2===0&&Game.state==="playing"&&(ctx.globalAlpha=isGateFork()?.73:.38),ctx.translate(e.px,e.py-4);const t=e.moving?Math.floor(Game.time*9)%4:0,i=e.facing==="left"||e.facing==="right";if(drawAtlasCell(i?1:0,t,0,-4,64,64,e.facing==="right")){ctx.restore();return}ctx.shadowColor="rgba(255,220,140,.8)",ctx.shadowBlur=10,ctx.fillStyle="#ffffff",ctx.beginPath(),ctx.arc(0,0,15,0,TAU),ctx.fill(),ctx.shadowBlur=0,ctx.strokeStyle="#1d4ed8",ctx.lineWidth=2.5,ctx.stroke(),ctx.fillStyle="#ffffff",ctx.beginPath(),ctx.arc(0,-1,15,Math.PI,0),ctx.fill(),ctx.strokeStyle="#f9a8d4",ctx.lineWidth=3,ctx.beginPath(),ctx.arc(0,-1,14.2,Math.PI*1.05,Math.PI*1.95),ctx.stroke(),ctx.strokeStyle="#ec4899",ctx.lineWidth=2.2,ctx.beginPath(),ctx.moveTo(0,-16),ctx.lineTo(0,-23),ctx.stroke(),ctx.fillStyle="#f472b6",ctx.shadowColor="rgba(244,114,182,.9)",ctx.shadowBlur=7,ctx.beginPath(),ctx.arc(0,-26,4.2,0,TAU),ctx.fill(),ctx.shadowBlur=0;const n={up:[0,-3],down:[0,3],left:[-3,0],right:[3,0]}[e.facing];ctx.fillStyle="#1c1917";const[o,r]=n,a=e.facing==="left"||e.facing==="right"?[0,5]:[5,0];ctx.beginPath(),ctx.arc(o-a[0],r-a[1]-1,2.4,0,TAU),ctx.arc(o+a[0],r+a[1]-1,2.4,0,TAU),ctx.fill(),ctx.restore()}function drawParticles(){for(const e of Game.particles)ctx.globalAlpha=clamp(e.life*2.4,0,1),ctx.fillStyle=e.color,ctx.fillRect(e.x-e.size/2,e.y-e.size/2,e.size,e.size);ctx.globalAlpha=1;for(const e of Game.floaters)ctx.globalAlpha=clamp(e.life*1.6,0,1),ctx.fillStyle=e.color,ctx.font="900 15px system-ui",ctx.textAlign="center",ctx.fillText(e.text,e.x,e.y);ctx.globalAlpha=1}let renderedGrid=null;function bombStockView(){const e=Game.player;if(!e)return null;const t=Math.min(e.bombMax,Game.trial?Game.trial.device!=="timed"?1:3:e.bombMax),i=Math.max(0,t-Game.bombs.length),n=Math.round((e.px-OX-CELL/2)/CELL),o=Math.round((e.py-OY-CELL/2)/CELL),r=Game.bombs.some(l=>l.col===n&&l.row===o);let a="";return Game.state==="playing"&&Game.trial?.device!=="delayed"&&(r?a=" \xB7 \u672C\u683C\u5DF2\u6709\u5F39\uFF0C\u5148\u6362\u683C":i||(a=" \xB7 \u5BB9\u91CF\u5360\u6EE1\uFF0C\u7B49\u7206\u70B8\u56DE\u8865")),{limit:t,available:i,occupied:r,hint:a}}function updateBombStock(){if(!Game.word)return;const e=bombStockView();if(!e)return;const i=(Game.trial?trialBuildText():Game.opening?"\u706B\u529B 2 \xB7 \u5BB9\u91CF 3 \xB7 \u5F15\u4FE1 2.1 \u79D2 \xB7 \u53D7\u4F24\u7ED3\u675F":`\u706B\u529B ${Game.build.bombPower} \xB7 \u5BB9\u91CF ${Game.build.bombMax} \xB7 \u5FBD\u7AE0 ${Game.medals}\u2605`).replace(/容量\s*\d+/,`\u53EF\u7528\u5F39 ${e.available}/${e.limit}`)+e.hint+gatePlacementCaption()+gateTrapCaption();$id("build-status").textContent!==i&&($id("build-status").textContent=i)}
function pickupChange(kind, player) {
  const field=kind==="bomb+"?"bombMax":kind==="fire+"?"bombPower":"speed";
  const label=kind==="bomb+"?"弹量":kind==="fire+"?"火力":"移速";
  const before=player[field];
  const after=Math.min(kind==="bomb+"?6:kind==="fire+"?8:224,before+(kind==="speed"?14:1));
  return {field,label,before,after};
}
function applyPickupUpgrade(pickup, player) {
  const {field,label,before,after}=pickupChange(pickup.kind,player);
  player[field]=after;
  showFeedback(after>before?`${label} ${before}→${after} · +80分`:`${label}已满 · +80分`);
}
function refreshPickupOffer() {
  let copy="";
  const p=Game.player;
  if(Game.state==="playing"&&p&&!Game.trial&&!Game.opening&&!Game.exitTimer&&Game.pickups.length){
    let best=null, dist2=Infinity;
    for(const item of Game.pickups){
      if(Math.abs(item.col-p.col)+Math.abs(item.row-p.row)>1)continue;
      const dx=p.px-OX-(item.col+.5)*CELL, dy=p.py-OY-(item.row+.5)*CELL;
      const d=dx*dx+dy*dy;
      if(d>=(CELL*.62)**2&&d<=(CELL*1.35)**2&&d<dist2){best=item;dist2=d}
    }
    if(best){
      const {label,before,after}=pickupChange(best.kind,p);
      copy=after>before?`拾取 · ${label} ${before}→${after} · +80分`:`拾取 · ${label}已满 · +80分`;
    }
  }
  const node=$id("pickup-offer");
  if(node.textContent!==copy)node.textContent=copy;
}
function render(){refreshChainCredit(),refreshPickupOffer(),updateBombStock(),ctx.setTransform(1,0,0,1,0,0),ctx.fillStyle="#0b1220",ctx.fillRect(0,0,880,704);const e=!reducedMotion.matches&&Game.shake>0?rand(-4,4)*Game.shake:0,t=!reducedMotion.matches&&Game.shake>0?rand(-3,3)*Game.shake:0;ctx.save(),ctx.translate(e,t),Game.state!=="menu"&&Game.state!=="trial-choice"&&(Moonpond.water(ctx,reducedMotion.matches?0:Game.time,isGateFork()),drawGrid(),drawForkChoice(),drawGatePassingRails(),drawGateTrapMarks(),drawPatrolTurns(),drawGateBlast(),drawGatePatrolContact(),drawContractJunctionMarks(),drawTacticalReadout(),drawPortal(),drawLetters(),drawPickups(),drawBombs(),drawTrialBombStatus(),drawEnemies(),drawGatePatrolDirections(),drawCarriedWard(),(Game.state!=="dying"||Math.floor(Game.time*10)%2===0)&&drawPlayer(),drawFlames(),drawParticles(),drawTrialProximity(),drawPlayerEgress()),ctx.restore(),!reducedMotion.matches&&Game.flash>0&&(ctx.fillStyle="rgba(255,220,140,"+Game.flash*.8+")",ctx.fillRect(0,0,880,704)),renderedGrid=["menu","trial-choice"].includes(Game.state)?null:Game.grid}let chainCreditText="",chainCreditUntil=0;
function refreshChainCredit(){
  const active=!Game.opening&&!Game.trial&&(Game.state==="playing"||Game.state==="dying")&&Game.time<chainCreditUntil;
  const text=active?chainCreditText:"";
  const badge=$id("chain-credit");
  if(badge.textContent!==text)badge.textContent=text;
}
function showChainCredit(bricks,kills,paid){
  const reason=bricks&&kills?"破砖并击敌":bricks?"破砖":"击敌";
  chainCreditText=paid>1?`连锁累计 +${paid*50}`:`连锁 +50 · ${reason}`;
  chainCreditUntil=Game.time+3;
}
function clearChainCredit(){chainCreditText="";chainCreditUntil=0;refreshChainCredit()}
function updateScoreHud(){const e=$id("score"),t=bayPracticePrior===null?String(Game.score):"练习 · 不计分";e.textContent!==t&&(e.textContent=t)}function updateHud(){updateScoreHud(),$id("lives").textContent=Game.lives,$id("stage").textContent=Game.stage,$id("round").textContent=Game.round;const e=Game.word;e&&(updateMissionHud(),$id("build-status").textContent=Game.trial?trialBuildText():Game.opening?"\u706B\u529B 2 \xB7 \u5BB9\u91CF 3 \xB7 \u5F15\u4FE1 2.1 \u79D2 \xB7 \u53D7\u4F24\u7ED3\u675F":`\u706B\u529B ${Game.build.bombPower} \xB7 \u5BB9\u91CF ${Game.build.bombMax} \xB7 \u5FBD\u7AE0 ${Game.medals}\u2605`,$id("wb-word").textContent=e.en.slice(0,e.progress)||"\u2014",$id("wb-next").textContent=e.progress<e.en.length?"\u4E0B\u4E00\u4E2A "+e.en[e.progress]:"\u5DF2\u96C6\u9F50",$id("wb-count").textContent=e.progress+"/"+e.en.length,$id("wb-zh").textContent=e.zh+(Game.contract?.status==="active"&&bayPracticePrior===null?` \xB7 ${e.en.length}\u5B57\u5408\u7EA6\uFF1A\u901A\u5173\u989D\u5916 +${Game.contract.bonus}`:"")),updateBombStock(),updateGuardHud()}function nextGoalText(){if(!Game.word)return"";if(Game.exitTimer>0)return"\u4F20\u9001\u4E2D";const e=Math.max(0,Game.word.en.length-Game.word.progress),t=Game.enemies.filter(n=>!n.dead).length,i=[];return e&&i.push(`\u8FD8\u5DEE ${e} \u4E2A\u5B57\u6BCD`),t&&i.push(`\u8FD8\u5269 ${t} \u4E2A\u654C\u4EBA`),i.length?i.join(" \xB7 "):!Game.portal||Game.portal.hidden?"\u627E\u51FA\u661F\u95E8":Game.portal.open?"\u8FDB\u5165\u661F\u95E8":"\u661F\u95E8\u5F85\u5F00\u542F"}function updateMissionHud(){const e=Game.word?`${Game.trial?"MAP \u6218\u672F\u8BD5\u70BC":Game.opening?Game.opening.mode==="junction"?"\u5C94\u8DEF\u53D6\u820D":"\u53CC\u76EE\u6807\u5F00\u8DEF":bayPracticePrior!==null?"海湾练习":isGateFork()?"月池双桥":Game.roundNames[(Game.round-1)%4]} \xB7 ${nextGoalText()}`:"",t=$id("mission");t.textContent!==e&&(t.textContent=e)}function grantCompletionGuard(){if(Game.opening||Game.trial)return!1;const e=Game.completionGuard;return Game.state!=="playing"||!Game.word||Game.word.progress!==Game.word.en.length||e.granted?!1:(e.granted=!0,e.ready=!0,updateGuardHud(),!0)}function useCompletionGuard(){if(Game.trial)return!1;const e=Game.completionGuard,t=Game.player;return Game.state!=="playing"||Game.exitTimer>0||!t||t.inv>0||!e.ready?!1:(e.ready=!1,e.active=!0,t.inv=2,updateGuardHud(),!0)}let exitChoicePress=null;function canTradeExitClue(){const e=Game.portal,t=Game.completionGuard;return!Game.opening&&!Game.trial&&Game.state==="playing"&&!document.hidden&&Game.exitTimer<=0&&Game.lives>0&&!!Game.player&&!!Game.word&&Game.word.progress===Game.word.en.length&&!Game.enemies.some(i=>!i.dead)&&!!e&&e.hidden&&!e.open&&Game.grid[e.row]?.[e.col]===2&&t.granted&&t.ready&&!t.active&&!Game.exitClue}function tradeExitClue(){return canTradeExitClue()?(Game.completionGuard.ready=!1,Game.exitClue={col:Game.portal.col,row:Game.portal.row},updateGuardHud(),!0):!1}function updateExitClueHud(){const e=Game.portal;Game.exitClue&&(!e||!e.hidden||e.open||Game.grid[Game.exitClue.row]?.[Game.exitClue.col]!==2)&&(Game.exitClue=null);const t=!Game.opening&&!Game.trial&&(canTradeExitClue()||Game.exitClue&&["playing","paused","dying"].includes(Game.state));$id("exit-choice").classList[t?"remove":"add"]("hidden"),$id("game-wrap").classList[t?"add":"remove"]("exit-choice-visible"),$id("exit-choice-btn").disabled=!canTradeExitClue(),$id("exit-choice-btn").textContent=Game.exitClue?"\u5DF2\u6362\u7EBF\u7D22 \xB7 \u672C\u5173\u77ED\u62A4\u5DF2\u653E\u5F03":"\u653E\u5F03\u672C\u5173\u77ED\u62A4 \u2192 \u6807\u8BB0\u85CF\u95E8\u7816",$id("exit-choice-note").textContent=Game.exitClue?"\u9752\u8272\u56DB\u89D2\uFF1D\u85CF\u95E8\u7816\uFF1B\u4ECD\u9700\u70B8\u5F00\uFF0C\u518D\u8D70\u8FDB\u95E8\u3002":"\u53EF\u4E0D\u9009\uFF0C\u4FDD\u7559 E \u76842\u79D2\u4FDD\u62A4\u3002\u4EA4\u6362\u4E0D\u6682\u505C\u3001\u4E0D\u4FDD\u62A4\uFF1B\u4ECD\u9700\u70B8\u7816\u8FDB\u95E8\u3002"}function updateGuardHud(){updateExitClueHud();const e=Game.completionGuard,t=Game.player;e.active&&(!t||t.inv<=0)&&(e.active=!1);const i=!Game.opening&&!Game.trial&&(Game.state==="playing"||Game.state==="paused"||Game.state==="dying"),n=$id("guard-control");i&&n.classList.contains("hidden")?n.classList.remove("hidden"):!i&&!n.classList.contains("hidden")&&n.classList.add("hidden");const o=Game.state!=="playing"||Game.exitTimer>0||!t||t.inv>0,r=$id("guard-btn"),a=!e.ready||o;r.disabled!==a&&(r.disabled=a);const l=e.ready?"E \xB7 \u4F7F\u7528\u77ED\u62A4":"E \xB7 \u8BCD\u5B8C\u6210\u77ED\u62A4";r.textContent!==l&&(r.textContent=l);let s="\u62FC\u5B8C\u6574\u8BCD\u540E\u83B7\u5F97\u4E00\u6B21";e.active?s=`${Game.state==="paused"?"\u77ED\u62A4\u6682\u505C":"\u77ED\u62A4\u4E2D"} \xB7 ${Math.max(0,t.inv).toFixed(1)} \u79D2`:e.ready?s=Game.exitTimer>0?"\u4F20\u9001\u4E2D \xB7 \u65E0\u9700\u4F7F\u7528":t&&t.inv>0?"\u5DF2\u6709\u4FDD\u62A4 \xB7 \u7ED3\u675F\u540E\u53EF\u7528":"\u53EF\u7528\u4E00\u6B21 \xB7 \u4FDD\u62A4 2 \u79D2":e.granted&&(s="\u672C\u8F6E\u5DF2\u65E0\u77ED\u62A4");const c=$id("guard-status");c.textContent!==s&&(c.textContent=s)}function showFeedback(e){Game.feedbackUntil=2.4;const t=$id("feedback");t.textContent=e,t.classList.add("show")}function blastPreview(e){const t=[{col:e.col,row:e.row}];for(const[i,n]of[[1,0],[-1,0],[0,1],[0,-1]])for(let o=1;o<=e.power;o++){const r=e.col+i*o,a=e.row+n*o;if(!Game.grid[a]||Game.grid[a][r]==null||Game.grid[a][r]===1||(t.push({col:r,row:a}),Game.grid[a][r]===2))break}return t}/* Canvas warning forecast only. The real bomb engine never reads the forecast. */
const WARNING_HORIZON=.7;
function imminentBlastForecast(grid,bombs){
  const result=Array(bombs.length).fill(null);
  if(!bombs.some(b=>b.fuse<=WARNING_HORIZON+1e-9))return result;
  const board=grid.map(row=>row.slice());
  const pending=bombs.map((b,index)=>({col:b.col,row:b.row,power:b.power,fuse:b.fuse,naturalFuse:b.fuse,index}));
  for(let step=1;step*FIXED_STEP<=WARNING_HORIZON+1e-9&&pending.length;step++){
    for(const b of pending)b.naturalFuse-=FIXED_STEP;
    for(let index=pending.length-1;index>=0;index--){
      const b=pending[index];
      b.fuse-=FIXED_STEP;
      if(b.fuse>0)continue;
      pending.splice(index,1);
      const cells=[{col:b.col,row:b.row}];
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
        for(let j=1;j<=b.power;j++){
          const col=b.col+dx*j,row=b.row+dy*j;
          const tile=board[row]?.[col];
          if(tile==null||tile===1)break;
          cells.push({col,row});
          if(tile===2){board[row][col]=0;break;}
          const reached=pending.find(q=>q.col===col&&q.row===row);
          if(reached&&reached.fuse>.06){reached.fuse=.06;}
        }
      }
      result[b.index]={t:step*FIXED_STEP,cells,linked:b.naturalFuse>0};
    }
  }
  return result;
}

function chainWarningTimes(){const e=Game.bombs,t=e.map(n=>Math.max(0,n.fuse)),i=e.map(blastPreview);for(let n=0;n<e.length;n++){let o=!1;for(let r=0;r<e.length;r++)for(let a=0;a<e.length;a++){if(r===a||!i[r].some(s=>s.col===e[a].col&&s.row===e[a].row))continue;const l=t[r]+.06;l<t[a]&&(t[a]=l,o=!0)}if(!o)break}return t}function supplyChoices(){const{bombPower:e,bombMax:t,speed:i}=Game.build,n=Game.lives;return{fire:{enabled:e<6||t<6,text:e<6?`\u706B\u529B ${e} \u2192 ${e+1}`:t<6?`\u5BB9\u91CF ${t} \u2192 ${t+1} \xB7 \u706B\u529B\u4FDD\u6301 ${e}`:`\u5BB9\u91CF\u5DF2\u6EE1 6 \xB7 \u672C\u9879\u4E0D\u518D\u63D0\u5347\u706B\u529B\uFF08\u5F53\u524D ${e}\uFF09`},speed:{enabled:i<224,text:i<224?`\u79FB\u52A8\u901F\u5EA6 ${i} \u2192 ${Math.min(224,i+14)}`:"\u901F\u5EA6\u5DF2\u6EE1 224"},heart:{enabled:n<5,text:n<5?`\u751F\u547D ${n} \u2192 ${Math.min(5,n+1)}`:"\u751F\u547D\u5DF2\u6EE1 5"}}}function supplyFocusTargets(){return["fire","speed","heart","continue"].map(e=>$id("supply-"+e)).filter(e=>!e.disabled&&!e.classList.contains("hidden"))}function updateSupplyChoices(e=!1){const t=supplyChoices();for(const o of["fire","speed","heart"])$id("supply-"+o).disabled=!t[o].enabled,$id("supply-"+o+"-detail").textContent=t[o].text;const i=!Object.values(t).some(o=>o.enabled),n=$id("supply-continue");n.disabled=!i,n.classList[i?"remove":"add"]("hidden"),$id("supply-note").textContent=i?"\u5F53\u524D\u8865\u7ED9\u5747\u5DF2\u6EE1\uFF0C\u4FDD\u7559\u73B0\u6709\u88C5\u5907\u7EE7\u7EED\u3002":"\u9009\u4E00\u9879\u5E26\u5165\u4E0B\u4E00\u7A0B\uFF1B\u5DF2\u6EE1\u9879\u76EE\u4E0D\u4F1A\u6D88\u8017\u672C\u6B21\u9009\u62E9\u3002",e&&supplyFocusTargets()[0]?.focus({preventScroll:!0})}function finishSupply(e){return Object.assign(Game.player,Game.build),Game.state="playing",Game.player.inv=2,window.ChipMusic&&ChipMusic.resume(),window.ArcadeAudio&&(ArcadeAudio.setBgmPaused(!1),ArcadeAudio.start()),$id("supply").classList.add("hidden"),updateHud(),showFeedback(e),$id("game").focus({preventScroll:!0}),accumulator=0,ensureLoop(),!0}function chooseSupply(e){if(Game.opening||Game.trial||Game.state!=="supply"||!["fire","speed","heart"].includes(e))return!1;const t=supplyChoices()[e];return t.enabled?(e==="fire"&&(Game.build.bombPower<6?Game.build.bombPower++:Game.build.bombMax=Math.min(6,Game.build.bombMax+1)),e==="speed"&&(Game.build.speed=Math.min(224,Game.build.speed+14)),e==="heart"&&(Game.lives=Math.min(5,Game.lives+1)),finishSupply(`${t.text} \xB7 \u5347\u7EA7\u4F1A\u5728\u6574\u6B21\u8FDC\u5F81\u4FDD\u7559`)):(updateSupplyChoices(),!1)}function continueFullSupply(){return Game.opening||Game.trial||Game.state!=="supply"||Object.values(supplyChoices()).some(e=>e.enabled)?!1:finishSupply("\u8865\u7ED9\u5DF2\u6EE1 \xB7 \u4FDD\u7559\u73B0\u6709\u88C5\u5907\u7EE7\u7EED")}/* Ordinary-game egress feedback mirrors visible blast cells; no simulation reads it. */
const playerEgress={grid:null,threat:false,leftAt:-Infinity,mode:""};
function updatePlayerEgress(line){
  const {player:p,grid,bombs,flames,time}=Game;
  const applicable=p&&!Game.opening&&!Game.trial&&!Game.exitTimer&&
    (Game.state==="playing"||(Game.state==="paused"&&Game.resumeState==="playing"));
  if(!applicable||playerEgress.grid!==grid||(!bombs.length&&!flames.length)){
    Object.assign(playerEgress,{grid,threat:false,leftAt:-Infinity,mode:""});
    if(!applicable||(!bombs.length&&!flames.length))return;
  }
  const live=flames.some(f=>f.life>0&&f.col===p.col&&f.row===p.row&&
    Math.abs(p.px-(OX+(f.col+.5)*CELL))<CELL*.38&&
    Math.abs(p.py-(OY+(f.row+.5)*CELL))<CELL*.38);
  const threat=live||line>0;
  if(playerEgress.threat&&!threat)playerEgress.leftAt=time;
  playerEgress.threat=threat;
  playerEgress.mode=live?"flame":line===2?"urgent":line===1?"line":
    time-playerEgress.leftAt<1.05?"left":"";
}
const egressLabels={
  line:["火线内 · 找拐角","#291b10","#fcd58b"],
  urgent:["火线将至 · 快撤","#351523","#ffb0bb"],
  flame:["脚下有残焰","#351523","#ffb0bb"],
  left:["已离开预警线","#142b2d","#b6e9df"]
};
function drawPlayerEgress(){
  const v=egressLabels[playerEgress.mode],p=Game.player;
  if(!v||!p)return;
  const w=108,h=20,x=clamp(p.px-w/2,OX+5,OX+COLS*CELL-w-5),
    y=clamp(p.py+18,OY+5,OY+ROWS*CELL-h-5);
  ctx.save();
  ctx.fillStyle=v[1];ctx.strokeStyle=v[2];ctx.lineWidth=1.5;
  ctx.fillRect(x,y,w,h);ctx.strokeRect(x+.75,y+.75,w-1.5,h-1.5);
  ctx.font="bold 13px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillStyle=v[2];ctx.fillText(v[0],x+w/2,y+h/2+.5);ctx.restore();
}
function drawTacticalReadout(){if(Game.opening||Game.trial){ctx.save(),ctx.textAlign="center",ctx.textBaseline="middle",ctx.font="bold 22px sans-serif";for(const n of Game.letters){if(!n.hidden||n.taken)continue;const o=OX+(n.col+.5)*CELL,r=OY+(n.row+.5)*CELL;ctx.fillStyle="#211807",ctx.fillRect(o-15,r-15,30,30),ctx.strokeStyle="#fde68a",ctx.lineWidth=2,ctx.strokeRect(o-15,r-15,30,30),ctx.fillStyle="#fff7cf",ctx.fillText(n.letter,o,r)}ctx.restore()}const e=Game.exitClue;if(!Game.opening&&!Game.trial&&e&&Game.portal?.hidden&&Game.grid[e.row]?.[e.col]===2){const n=OX+e.col*CELL+3,o=OY+e.row*CELL+3,r=CELL-6;ctx.save(),ctx.strokeStyle="#67e8f9",ctx.lineWidth=3,ctx.beginPath();for(const[a,l,s,c]of[[n,o,1,1],[n+r,o,-1,1],[n,o+r,1,-1],[n+r,o+r,-1,-1]])ctx.moveTo(a+s*9,l),ctx.lineTo(a,l),ctx.lineTo(a,l+c*9);ctx.stroke(),ctx.restore()}const provisional=Game.opening||Game.trial,t=provisional?chainWarningTimes():null,forecast=provisional?null:imminentBlastForecast(Game.grid,Game.bombs);let playerLine=0;for(const[n,o]of Game.bombs.entries()){const predicted=forecast?.[n],r=provisional?t[n]<.7&&t[n]<o.fuse:predicted?.linked,a=(provisional?t[n]<.7:!!predicted)||o.delayed&&o.armedIn<=1e-9;if(r){const l=OX+(o.col+.5)*CELL,s=OY+o.row*CELL+4;ctx.save(),ctx.font="bold 10px sans-serif",ctx.textAlign="center",ctx.textBaseline="top",ctx.fillStyle="#111827",ctx.fillRect(l-23,s,46,12),ctx.fillStyle="#fda4af",ctx.fillText("\u8FDE\u9501\u5C06\u81F3",l,s+1),ctx.restore()}ctx.fillStyle=a?"rgba(251,113,133,.3)":"rgba(251,191,36,.12)",ctx.strokeStyle=a?"#fb7185":"rgba(251,191,36,.55)",ctx.lineWidth=1.5;for(const l of predicted?.cells||blastPreview(o)){if(!provisional&&l.col===Game.player?.col&&l.row===Game.player.row)playerLine=Math.max(playerLine,a?2:1);const s=OX+l.col*CELL+5,c=OY+l.row*CELL+5;ctx.fillRect(s,c,CELL-10,CELL-10),ctx.strokeRect(s,c,CELL-10,CELL-10)}}updatePlayerEgress(playerLine);const i=Game.letters.find(n=>n.index===Game.word.progress&&!n.taken);if(i&&i.hidden&&Game.time-Game.roundStarted>8){ctx.strokeStyle="#a7f3d0",ctx.lineWidth=2,ctx.beginPath(),ctx.arc(OX+(i.col+.5)*CELL,OY+(i.row+.5)*CELL,16+Math.sin(Game.time*3)*2,0,TAU),ctx.stroke(),ctx.save(),ctx.font="bold 11px sans-serif",ctx.textAlign="center";const n=OX+(i.col+.5)*CELL,o=OY+i.row*CELL;ctx.fillStyle="#092f2a",ctx.fillRect(n-22,o,44,14),ctx.fillStyle="#d4fff1",ctx.fillText("\u4E0B\u4E00\u5B57",n,o+11),ctx.restore()}}function updateMuteButton(){const e=$id("mute-btn");e&&window.ArcadeAudio&&(e.textContent=ArcadeAudio.muted?"\u5DF2\u9759\u97F3":"\u58F0\u97F3")}function toggleMute(){window.ArcadeAudio&&(ArcadeAudio.toggle(),window.ChipMusic&&ChipMusic.setMuted(ArcadeAudio.muted),updateMuteButton())}updateMuteButton(),$id("opening-btn").addEventListener("click",()=>startOpening()),$id("opening-retry-btn").addEventListener("click",()=>startOpening(Game.opening?.mode));for(const e of["junction-btn","opening-next-btn"])$id(e).addEventListener("click",()=>startOpening("junction"));$id("opening-menu-btn").addEventListener("click",backToMenu),$id("guard-btn").addEventListener("click",useCompletionGuard),$id("exit-choice-btn").addEventListener("pointerdown",e=>{e.preventDefault(),exitChoicePress=e.button===0&&e.isPrimary!==!1&&canTradeExitClue()?Game.portal:null}),$id("exit-choice-btn").addEventListener("pointercancel",()=>{exitChoicePress=null}),$id("exit-choice-btn").addEventListener("click",e=>{const t=exitChoicePress;exitChoicePress=null,e.detail>0&&t===Game.portal&&tradeExitClue()}),$id("supply-fire").addEventListener("click",()=>chooseSupply("fire")),$id("supply-speed").addEventListener("click",()=>chooseSupply("speed")),$id("supply-heart").addEventListener("click",()=>chooseSupply("heart")),$id("supply-continue").addEventListener("click",continueFullSupply),window.addEventListener("keydown",e=>{if(Game.state!=="supply"||e.code!=="Tab")return;e.preventDefault();const t=supplyFocusTargets(),i=t.indexOf(document.activeElement),n=i<0?e.shiftKey?t.length-1:0:(i+(e.shiftKey?-1:1)+t.length)%t.length;t[n]?.focus({preventScroll:!0})}),$id("mute-btn")?.addEventListener("click",toggleMute),$id("pause-btn").addEventListener("click",togglePause),$id("start-btn").addEventListener("click",()=>{window.ChipMusic&&ChipMusic.unlock(),startGame()}),$id("bay-practice").addEventListener("click",startBayPractice),$id("retry-btn").addEventListener("click",()=>bayPracticePrior!==null?startBayPractice():startGame()),$id("menu-btn").addEventListener("click",backToMenu),$id("resume-btn").addEventListener("click",resumePaused),$id("pause-view-btn").addEventListener("click",()=>{Game.state==="paused"&&setPauseView(!pauseView)});const checkPausedViewBounds=()=>{pauseView&&!pauseViewFits()&&setPauseView(!0)};window.addEventListener("resize",checkPausedViewBounds),window.ResizeObserver&&new window.ResizeObserver(checkPausedViewBounds).observe($id("pause-panel")),$id("pause-menu-btn").addEventListener("click",backToMenu),document.querySelectorAll(".difficulty").forEach(e=>e.addEventListener("click",()=>{document.querySelectorAll(".difficulty").forEach(t=>t.classList.remove("selected")),e.classList.add("selected"),Game.difficulty=e.dataset.difficulty}));function bindHold(e,t){const i=$id(e),n=o=>setMovementSource(t,"pointer:"+e+":"+o.pointerId,!1);i.addEventListener("pointerdown",o=>{if(o.preventDefault(),Game.state!=="playing"||o.button!==0)return;const r="pointer:"+e+":"+o.pointerId;setMovementSource(t,r,!0);try{i.setPointerCapture(o.pointerId)}catch{}}),i.addEventListener("pointerup",n),i.addEventListener("pointercancel",n),i.addEventListener("lostpointercapture",n)}bindHold("up-btn","up"),bindHold("down-btn","down"),bindHold("left-btn","left"),bindHold("right-btn","right"),$id("bomb-btn").addEventListener("pointerdown",e=>{e.preventDefault();try{e.currentTarget.setPointerCapture(e.pointerId)}catch{}$id("bomb-btn").classList.add("active"),Game.trial?pressTrialPointer(e):Game.state==="playing"&&dropBomb()});for(const e of["pointerup","pointercancel","lostpointercapture"])$id("bomb-btn").addEventListener(e,releaseTrialPointer);$id("bomb-btn").addEventListener("pointerup",()=>$id("bomb-btn").classList.remove("active")),$id("bomb-btn").addEventListener("pointercancel",()=>$id("bomb-btn").classList.remove("active"));function resetInput(){exitChoicePress=null;for(const e of Object.keys(DIRS))movementSources[e].clear(),input[e]=!1,$id(e+"-btn").classList.remove("active");input.bombQueued=!1,input.turnRequest=null,Game.player&&(Game.player.pendingDir=null,Game.player.moving=!1),$id("bomb-btn").classList.remove("active")}function suspendInput(){for(const e of trialFireSources)e.startsWith("pointer:")?trialBlurredPointers.add(e):pausedKeyBlock.add(e);input.guardDown=!1,resetInput(),(Game.state==="playing"||Game.state==="dying")&&togglePause()}$id("bomb-btn").addEventListener("lostpointercapture",()=>$id("bomb-btn").classList.remove("active")),window.addEventListener("blur",suspendInput),window.addEventListener("pagehide",suspendInput),document.addEventListener("visibilitychange",()=>{document.hidden&&suspendInput()});let lastTime=performance.now(),accumulator=0,rafId=0;function ensureLoop(){rafId||document.hidden||(lastTime=performance.now(),rafId=requestAnimationFrame(frame))}function frame(e){if(Game.trial&&(Game.state==="playing"||Game.state==="dying")&&!trialAreaFits()){enforceTrialArea();return}rafId=0;const t=Math.max(0,Math.min(.1,(e-lastTime)/1e3));lastTime=e;let i=!1;if(Game.state==="playing"||Game.state==="dying")for(accumulator=Math.min(.1,accumulator+t);accumulator+1e-9>=FIXED_STEP&&(Game.state==="playing"||Game.state==="dying");)update(FIXED_STEP),accumulator=Math.max(0,accumulator-FIXED_STEP),i=!0;else accumulator=0;(i||Game.state!=="playing"&&Game.state!=="dying")&&render(),(Game.state==="playing"||Game.state==="dying")&&(rafId=requestAnimationFrame(frame))}render(),$id("contract-four").addEventListener("click",()=>chooseContract(0)),$id("contract-six").addEventListener("click",()=>chooseContract(1)),$id("contract-menu").addEventListener("click",backToMenu),window.addEventListener("keydown",e=>{if(Game.state!=="contract"||e.code!=="Tab")return;e.preventDefault();const t=["contract-four","contract-six","contract-menu"].map($id),i=t.indexOf(document.activeElement);t[(i+(e.shiftKey?t.length-1:1))%t.length].focus({preventScroll:!0})}),$id("trial-btn").addEventListener("click",chooseTrial),$id("trial-timed").addEventListener("click",()=>{Game.state==="trial-choice"&&startTrial("timed")}),$id("trial-delayed").addEventListener("click",()=>{Game.state==="trial-choice"&&startTrial("delayed")}),$id("trial-retry").addEventListener("click",()=>{Game.state==="trial-result"&&startTrial(Game.trial.device)}),$id("trial-change").addEventListener("click",chooseTrial);for(const e of["trial-choice-menu","trial-result-menu"])$id(e).addEventListener("click",backToMenu);window.addEventListener("keydown",e=>{if(!["trial-choice","trial-result"].includes(Game.state)||e.code!=="Tab")return;e.preventDefault();const i=(Game.state==="trial-choice"?["trial-timed","trial-delayed","trial-quick","trial-choice-menu"]:["trial-retry","trial-change","trial-result-menu"]).map($id).filter(o=>!o.disabled),n=i.indexOf(document.activeElement);i[(n+(e.shiftKey?i.length-1:1))%i.length].focus({preventScroll:!0})}),window.addEventListener("resize",enforceTrialArea),window.ResizeObserver&&new window.ResizeObserver(enforceTrialArea).observe($id("game-wrap")),updateTrialAreaNotice(),$id("trial-quick").addEventListener("click",()=>{Game.state==="trial-choice"&&startTrial("quick")});function trialEnemyProximity(e){if(!Game.trial||!Game.player||e.dead)return null;const t=Game.player,i=[[e.col,e.row,0]],n=new Set([`${e.col},${e.row}`]);for(let o=0;o<i.length;o++){const[r,a,l]=i[o];if(r===t.col&&a===t.row)return l;if(l!==3)for(const[s,c]of[[1,0],[-1,0],[0,1],[0,-1]]){const d=r+s,f=a+c,u=`${d},${f}`;!n.has(u)&&!cellBlocked(d,f,e.kind==="ghost")&&(n.add(u),i.push([d,f,l+1]))}}return null}function trialProximityBadge(e,t){const i=Game.player.px>e.px?-1:1;return{x:e.px+(t<=1?i*24:0),y:e.py-24}}function drawTrialProximity(){if(!(!Game.trial||!["playing","paused"].includes(Game.state)))for(const e of Game.enemies){const t=trialEnemyProximity(e);if(t===null)continue;const{x:i,y:n}=trialProximityBadge(e,t);ctx.save(),ctx.fillStyle=t<=1?"#ff6a55":"#ffd16b",ctx.strokeStyle="#142132",ctx.lineWidth=2,ctx.beginPath(),ctx.moveTo(i,n-7),ctx.lineTo(i+7,n+5),ctx.lineTo(i-7,n+5),ctx.closePath(),ctx.fill(),ctx.stroke(),ctx.fillStyle="#142132",ctx.font="bold 10px sans-serif",ctx.textAlign="center",ctx.textBaseline="middle",ctx.fillText("!",i,n+1),ctx.restore()}}
