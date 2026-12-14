"use strict";const qaMemory=(()=>{const values=new Map();return {getItem:key=>values.get(String(key))??null,setItem:(key,value)=>{values.set(String(key),String(value));}}})();const $id=e=>document.getElementById(e),canvas=$id("game"),ctx=canvas.getContext("2d",{alpha:!1}),wrap=$id("game-wrap"),StageBackground=new Image;StageBackground.src=Nocturne.scene();let W=560,H=640;const TAU=Math.PI*2,HIT_Y=520,NOTE_SPEED_BASE=300,COUNT_IN_BEATS=4,JUDGE={perfect:.045,great:.09,good:.14};function judgeWindows(){const e=DIFFS[Game.difficulty].judgeMul;return{perfect:JUDGE.perfect*e,great:JUDGE.great*e,good:JUDGE.good*e}}const DIFFS={easy:{harmony:0,judgeMul:1.18,label:"\u521D\u7EA7"},medium:{harmony:1,judgeMul:1,label:"\u4E2D\u7EA7"},hard:{harmony:2,judgeMul:.88,label:"\u9AD8\u7EA7"}},SCROLL_STEPS=[.5,.75,1,1.25,1.5,1.75,2,2.25,2.5,3],CAPSULE_COMBO=15,CAPSULE_MAX=5,CHROMATIC_NAMES=["C","C\u266F","D","D\u266F","E","F","F\u266F","G","G\u266F","A","A\u266F","B"],SCALE_SEMITONES=[0,2,4,5,7,9,11];function degreeMidi(e,t=60){const n=(e%7+7)%7;return t+SCALE_SEMITONES[n]+Math.floor(e/7)*12}const midiFrequency=e=>440*2**((e-69)/12),midiName=e=>Number.isFinite(e)?`${CHROMATIC_NAMES[(e%12+12)%12]}${Math.floor(e/12)-1}`:"KS";let LANES=7;const O2_BLUE="#43a6ff",O2_WHITE="#eef6ff",O2_GOLD="#ffc94d",KEY_COLORS=Nocturne.colors,LANE_MODES={4:{keys:["KeyD","KeyF","KeyJ","KeyK"],labels:["D","F","J","K"],degrees:[0,2,4,6]},5:{keys:["KeyD","KeyF","Space","KeyJ","KeyK"],labels:["D","F","\u2423","J","K"],degrees:[0,2,3,4,6]},7:{keys:["KeyS","KeyD","KeyF","Space","KeyJ","KeyK","KeyL"],labels:["S","D","F","\u2423","J","K","L"],degrees:[0,1,2,3,4,5,6]}};for(const e of Object.values(LANE_MODES))e.colors=e.keys.map(t=>KEY_COLORS[t]),e.notes=e.degrees.map(()=>"KS");const laneCfg=()=>LANE_MODES[LANES],LANE_KEYS=()=>laneCfg().keys,LANE_LABEL=()=>laneCfg().labels,laneKeyLabel=e=>LANE_LABEL()[e]==="\u2423"?"\u7A7A\u683C":LANE_LABEL()[e]||"?",LANE_COLORS=()=>laneCfg().colors,LANE_NOTES=()=>laneCfg().notes;function degreeToLane(e){const t=laneCfg().degrees;let n=0;for(let o=1;o<t.length;o++)Math.abs(t[o]-e)<Math.abs(t[n]-e)&&(n=o);return n}const CANON_ROOTS=[0,4,5,2,3,0,3,4],JOY_THEME=[[2,1],[2,1],[3,1],[4,1],[4,1],[3,1],[2,1],[1,1],[0,1],[0,1],[1,1],[2,1],[2,1.5],[1,.5],[1,2],[2,1],[2,1],[3,1],[4,1],[4,1],[3,1],[2,1],[1,1],[0,1],[0,1],[1,1],[2,1],[1,1.5],[0,.5],[0,2],[1,1],[1,1],[2,1],[0,1],[1,1],[2,.5],[3,.5],[2,1],[0,1],[1,1],[2,.5],[3,.5],[2,1],[1,1],[0,1],[1,1],[4,2],[2,1],[2,1],[3,1],[4,1],[4,1],[3,1],[2,1],[1,1],[0,1],[0,1],[1,1],[2,1],[1,1.5],[0,.5],[0,2]],CANON_FULL=[[0,2],[6,2],[5,2],[4,2],[3,2],[2,2],[3,2],[5,2],[2,2],[4,2],[0,2],[2,2],[5,2],[0,2],[5,2],[6,2],[2,2],[1,2],[0,2],[6,2],[5,2],[4,2],[5,2],[6,1],[6,1],[0,.5],[6,.5],[0,.5],[0,.5],[6,.5],[4,.5],[1,.5],[2,.5],[0,.5],[0,.5],[6,.5],[5,.5],[6,.5],[2,.5],[4,.5],[5,.5],[3,.5],[2,.5],[1,.5],[3,.5],[2,.5],[1,.5],[0,.5],[6,.5],[5,.5],[4,.5],[3,.5],[2,.5],[1,.5],[3,.5],[2,.5],[1,.5],[0,1],[null,7],[6,2],[5,2],[4,2],[3,2],[2,2],[3,2],[2,2],[4,2],[1,1],[1,1],[0,1],[0,1],[6,1],[6,1],[5,1],[5,1],[4,1],[4,1],[3,1],[3,1],[4,1],[4,1],[5,1],[5,1],[1,2],[0,2],[6,2],[5,2],[4,2],[3,2],[4,2],[2,2],[3,1.5],[3,.5],[3,.5],[4,.5],[3,.5],[2,.5],[1,1.5],[1,.5],[1,.5],[2,.5],[1,.5],[0,.5],[6,1.5],[4,1.5],[3,2],[6,.5],[5,.5],[4,1],[6,3],[5,3],[2,3],[6,1],[5,1],[4,1],[5,1],[1,2],[5,2],[4,1],[4,1],[5,1],[2,1],[1,1],[3,1],[0,1],[2,1],[6,1],[1,1],[5,1],[0,1],[4,1],[6,1],[3,1],[5,1],[6,1],[4,1],[5,1],[2,1],[3,4]],TWINKLE_THEME=[[0,1],[0,1],[4,1],[4,1],[5,1],[5,1],[4,2],[3,1],[3,1],[2,1],[2,1],[1,1],[1,1],[0,2],[4,1],[4,1],[3,1],[3,1],[2,1],[2,1],[1,2],[4,1],[4,1],[3,1],[3,1],[2,1],[2,1],[1,2],[0,.5],[2,.5],[4,1],[0,.5],[2,.5],[4,1],[5,.5],[4,.5],[3,.5],[2,.5],[1,1],[0,1],[3,.5],[5,.5],[3,.5],[2,.5],[2,.5],[4,.5],[2,.5],[1,.5],[1,.5],[3,.5],[1,.5],[0,.5],[0,2]],MARY_THEME=[[2,1],[1,1],[0,1],[1,1],[2,1],[2,1],[2,2],[1,1],[1,1],[1,2],[2,1],[4,1],[4,2],[2,1],[1,1],[0,1],[1,1],[2,1],[2,1],[2,1],[2,1],[1,1],[1,1],[2,1],[1,1],[0,4]],FRERE_THEME=[[0,1],[1,1],[2,1],[0,1],[0,1],[1,1],[2,1],[0,1],[2,1],[3,1],[4,2],[2,1],[3,1],[4,2],[4,.5],[5,.5],[4,.5],[3,.5],[2,1],[0,1],[4,.5],[5,.5],[4,.5],[3,.5],[2,1],[0,1],[0,1],[4,1],[0,2],[0,1],[4,1],[0,2]],JINGLE_THEME=[[2,1],[2,1],[2,2],[2,1],[2,1],[2,2],[2,1],[4,1],[0,1],[1,1],[2,4],[3,1],[3,1],[3,1],[3,1],[3,1],[2,1],[2,1],[2,1],[2,1],[1,1],[1,1],[2,1],[1,2],[4,2],[2,1],[2,1],[2,2],[2,1],[2,1],[2,2],[2,1],[4,1],[0,1],[1,1],[2,4],[3,1],[3,1],[3,1],[3,1],[3,1],[2,1],[2,1],[2,1],[4,1],[4,1],[3,1],[1,1],[0,4]],LONDON_THEME=[[4,1],[5,1],[4,1],[3,1],[2,1],[3,1],[4,2],[1,1],[2,1],[3,2],[2,1],[3,1],[4,2],[4,1],[5,1],[4,1],[3,1],[2,1],[3,1],[4,2],[1,1],[4,1],[2,1],[0,1],[0,4]];function varyPhrase(e,t){return e.flatMap(([n,o])=>{if(n==null)return[[null,o]];if(t==="turn"&&o>=2){const s=n===6?5:n+1;return[[n,o*.25],[s,o*.25],[n,o*.5]]}return(t==="drive"||t==="finale")&&o>=1?[[n,o*.5],[n,o*.5]]:t==="pulse"&&o>=1.5?[[n,o*.5],[n,o*.5]]:[[n,o]]})}const tagSection=(e,t,n)=>n.map(([o,s])=>[o,s,{name:e,texture:t}]),scoreSection=(e,t,n)=>tagSection(e,t,varyPhrase(n,t)),publicScore=(e,t,n,o,s,r)=>({id:e,title:t,composer:n,bpm:o,key:s,exact:e,chords:[0,3,4,0],source:"BeatNote \xB7 Public Domain",sourceUrl:`https://beatnoteplay.com/sheet-music/${r}/`,melody:[...scoreSection("\u4E3B\u9898\u5448\u793A","theme",JOY_THEME),...scoreSection("\u8282\u594F\u63A8\u8FDB","drive",JOY_THEME),...scoreSection("\u7EC8\u7AE0\u518D\u73B0","finale",JOY_THEME)]}),EXACT_TEMPOS={joy:[[0,100]],canon:[[0,60]],twinkle:[[0,60],[72,68],[124,72]],mary:[[0,100]],frere:[[0,120]],jingle:[[0,120]],london:[[0,108]],mazurka160:[[0,160]],etude160:[[0,160]],presto180:[[0,180]],moonlight44:[[0,44]],gymnopedie60:[[0,60]],nocturne60:[[0,60]],entertainer60:[[0,60]],furElise72:[[0,72]],maple100:[[0,100]],turkish120:[[0,120]],k545132:[[0,132]],etude144:[[0,144]],prelude145:[[0,145]]};function scoreSecondsAt(e,t){const n=EXACT_TEMPOS[e.exact]||[[0,e.bpm]];let o=0;for(let s=0;s<n.length;s++){const[r,i]=n[s],c=n[s+1]?.[0]??t;if(t<=r||(o+=(Math.min(t,c)-r)*60/i,t<=c))break}return o}function scoreBpmAt(e,t){let n=e.bpm;for(const[o,s]of EXACT_TEMPOS[e.exact]||[]){if(t<o)break;n=s}return Math.round(n)}const SONGS=[{id:"joy",title:"\u6B22\u4E50\u9882",composer:"\u8D1D\u591A\u82AC",bpm:100,key:"C Major",exact:"joy",chords:[0,4,0,4,3,0,4,0],source:"Mutopia \xB7 Public Domain",sourceUrl:"https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=528",melody:[...scoreSection("\u4E3B\u9898\u5448\u793A","theme",JOY_THEME),...scoreSection("\u548C\u58F0\u53D8\u594F","pulse",JOY_THEME),...scoreSection("\u7EC8\u7AE0\u518D\u73B0","finale",JOY_THEME)]},{id:"canon",title:"\u5361\u519C\u8FDB\u884C\u66F2",composer:"\u5E15\u8D6B\u8D1D\u5C14",bpm:60,key:"D Major",exact:"canon",chords:CANON_ROOTS,source:"Mutopia \xB7 CC BY 3.0",sourceUrl:"https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=1700",melody:[...tagSection("\u4E3B\u9898\u5448\u793A","theme",CANON_FULL.slice(0,24)),...tagSection("\u516B\u5206\u97F3\u7B26\u53D8\u594F","pulse",CANON_FULL.slice(24,59)),...tagSection("\u4E8C\u58F0\u90E8\u63A8\u8FDB","harmony",CANON_FULL.slice(59,94)),...tagSection("\u5FEB\u901F\u6A21\u8FDB","drive",CANON_FULL.slice(94,118)),...tagSection("\u9AD8\u6F6E\u4E0E\u5C3E\u58F0","finale",CANON_FULL.slice(118))]},{id:"twinkle",title:"\u5C0F\u661F\u661F\u53D8\u594F",composer:"\u83AB\u624E\u7279\u4E3B\u9898",bpm:60,key:"C Major",exact:"twinkle",chords:[0,3,0,4,3,0,4,0,0,3,4,0],source:"Mutopia \xB7 Public Domain",sourceUrl:"https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=2236",melody:[...scoreSection("\u539F\u59CB\u4E3B\u9898","theme",TWINKLE_THEME),...scoreSection("\u5206\u89E3\u548C\u5F26","pulse",TWINKLE_THEME),...scoreSection("\u88C5\u9970\u97F3\u53D8\u594F","turn",TWINKLE_THEME),...scoreSection("\u5FEB\u901F\u7EC8\u7AE0","finale",TWINKLE_THEME)]},{id:"mary",title:"\u739B\u4E3D\u6709\u53EA\u5C0F\u7F8A\u7F94",composer:"\u4F20\u7EDF\u7AE5\u8C23",bpm:100,key:"C Major",exact:"mary",chords:[0,4,0,4,0,3,4,0],source:"BeatNote \xB7 Public Domain",sourceUrl:"https://beatnoteplay.com/en/sheet-music/mary-lamb/",melody:["theme","pulse","turn","drive","finale"].flatMap((e,t)=>scoreSection(["\u539F\u59CB\u4E3B\u9898","\u5206\u89E3\u53D8\u594F","\u88C5\u9970\u53D8\u594F","\u8282\u594F\u63A8\u8FDB","\u7EC8\u7AE0\u518D\u73B0"][t],e,MARY_THEME))},{id:"frere",title:"\u4E24\u53EA\u8001\u864E",composer:"\u6CD5\u56FD\u4F20\u7EDF\u65CB\u5F8B",bpm:120,key:"C Major",exact:"frere",chords:[0,0,4,4,0,0,4,0],source:"Wikimedia Commons \xB7 Public Domain",sourceUrl:"https://commons.wikimedia.org/wiki/File:Fr%C3%A8re_Jacques.mid",melody:["theme","pulse","turn","drive","finale"].flatMap((e,t)=>scoreSection(["\u8F6E\u5531\u4E3B\u9898","\u5206\u89E3\u53D8\u594F","\u88C5\u9970\u53D8\u594F","\u8282\u594F\u63A8\u8FDB","\u53CC\u58F0\u90E8\u7EC8\u7AE0"][t],e,FRERE_THEME))},{id:"jingle",title:"\u94C3\u513F\u54CD\u53EE\u5F53",composer:"\u8A79\u59C6\u65AF\xB7\u76AE\u5C14\u5E9E\u7279",bpm:120,key:"C Major",exact:"jingle",chords:[0,0,0,4,3,0,4,4],source:"BeatNote \xB7 Public Domain",sourceUrl:"https://beatnoteplay.com/en/sheet-music/jingle-bells/",melody:["theme","pulse","turn","drive","finale"].flatMap((e,t)=>scoreSection(["\u4E3B\u9898\u5448\u793A","\u94C3\u58F0\u53D8\u594F","\u88C5\u9970\u53D8\u594F","\u8282\u594F\u63A8\u8FDB","\u8282\u65E5\u7EC8\u7AE0"][t],e,JINGLE_THEME))},{id:"london",title:"\u4F26\u6566\u6865",composer:"\u82F1\u56FD\u4F20\u7EDF\u7AE5\u8C23",bpm:108,key:"C Major",exact:"london",chords:[0,3,4,0,0,3,4,0],source:"BeatNote \xB7 Public Domain",sourceUrl:"https://beatnoteplay.com/en/sheet-music/london-bridge/",melody:["theme","pulse","turn","drive","finale"].flatMap((e,t)=>scoreSection(["\u4E3B\u9898\u5448\u793A","\u5206\u89E3\u53D8\u594F","\u88C5\u9970\u53D8\u594F","\u8282\u594F\u63A8\u8FDB","\u7EC8\u7AE0\u518D\u73B0"][t],e,LONDON_THEME))},{id:"mazurka160",title:"\u9A6C\u7956\u5361 Op.7 No.2",composer:"\u8096\u90A6",bpm:160,key:"A Minor",exact:"mazurka160",chords:[5,0,4,0],source:"BeatNote \xB7 Public Domain",sourceUrl:"https://beatnoteplay.com/sheet-music/chopin-mazurka-op07-no2/",melody:LONDON_THEME},{id:"etude160",title:"\u7EC3\u4E60\u66F2 Op.25 No.4",composer:"\u8096\u90A6",bpm:160,key:"A Minor",exact:"etude160",chords:[5,0,4,0],source:"BeatNote \xB7 Public Domain",sourceUrl:"https://beatnoteplay.com/sheet-music/chopin-etude-25-4/",melody:JINGLE_THEME},{id:"presto180",title:"\u6025\u677F\u9A6C\u7956\u5361 Op.7 No.5",composer:"\u8096\u90A6",bpm:180,key:"C Major",exact:"presto180",chords:[0,4,0,4],source:"BeatNote \xB7 Public Domain",sourceUrl:"https://beatnoteplay.com/sheet-music/chopin-mazurka-op07-no5/",melody:FRERE_THEME},{id:"moonlight44",title:"\u6708\u5149\u594F\u9E23\u66F2 \xB7 \u7B2C\u4E00\u4E50\u7AE0",composer:"\u8D1D\u591A\u82AC",bpm:44,key:"C# Minor",exact:"moonlight44",chords:[5,2,3,4],source:"BeatNote \xB7 Public Domain",sourceUrl:"https://beatnoteplay.com/sheet-music/sonata-no-14-moonlight-1st-movement-adagio-sos-beethoven/",melody:CANON_FULL},{id:"gymnopedie60",title:"\u7B2C\u4E00\u53F7\u5409\u8BFA\u4F69\u8482",composer:"\u57C3\u91CC\u514B\xB7\u8428\u8482",bpm:60,key:"D Major",exact:"gymnopedie60",chords:[0,3,4,0],source:"BeatNote \xB7 Public Domain",sourceUrl:"https://beatnoteplay.com/sheet-music/gymnopedie-no-1-satie/",melody:TWINKLE_THEME},{id:"nocturne60",title:"\u591C\u66F2 Op.9 No.2",composer:"\u8096\u90A6",bpm:60,key:"Eb Major",exact:"nocturne60",chords:[0,3,4,0],source:"BeatNote \xB7 Public Domain",sourceUrl:"https://beatnoteplay.com/sheet-music/nocturne-op9-no2-chopin/",melody:LONDON_THEME},{id:"entertainer60",title:"\u6F14\u827A\u4EBA",composer:"\u65AF\u79D1\u7279\xB7\u4E54\u666E\u6797",bpm:60,key:"C Major",exact:"entertainer60",chords:[0,4,0,4],source:"BeatNote \xB7 Public Domain",sourceUrl:"https://beatnoteplay.com/sheet-music/the-entertainer-joplin/",melody:JINGLE_THEME},{id:"furElise72",title:"\u81F4\u7231\u4E3D\u4E1D",composer:"\u8D1D\u591A\u82AC",bpm:72,key:"A Minor",exact:"furElise72",chords:[5,0,4,0],source:"BeatNote \xB7 Public Domain",sourceUrl:"https://beatnoteplay.com/sheet-music/fur-elise-woo59/",melody:JOY_THEME},{id:"maple100",title:"\u67AB\u53F6\u62C9\u683C",composer:"\u65AF\u79D1\u7279\xB7\u4E54\u666E\u6797",bpm:100,key:"Ab Major",exact:"maple100",chords:[5,0,4,0],source:"BeatNote \xB7 Public Domain",sourceUrl:"https://beatnoteplay.com/sheet-music/maple-leaf-rag-joplin/",melody:MARY_THEME},{id:"turkish120",title:"\u571F\u8033\u5176\u8FDB\u884C\u66F2",composer:"\u83AB\u624E\u7279",bpm:120,key:"A Minor",exact:"turkish120",chords:[5,0,4,0],source:"BeatNote \xB7 Public Domain",sourceUrl:"https://beatnoteplay.com/sheet-music/sonate-opus-kv-331-rondo-alla-turca-mozart/",melody:FRERE_THEME},{id:"k545132",title:"\u94A2\u7434\u594F\u9E23\u66F2 K.545 \xB7 \u7B2C\u4E00\u4E50\u7AE0",composer:"\u83AB\u624E\u7279",bpm:132,key:"C Major",exact:"k545132",chords:[0,4,0,4],source:"BeatNote \xB7 Public Domain",sourceUrl:"https://beatnoteplay.com/sheet-music/sonata-no-16-k545-1st-movement-mozart/",melody:JOY_THEME},{id:"etude144",title:"\u7EC3\u4E60\u66F2 Op.10 No.2",composer:"\u8096\u90A6",bpm:144,key:"A Minor",exact:"etude144",chords:[5,0,4,0],source:"BeatNote \xB7 Public Domain",sourceUrl:"https://beatnoteplay.com/sheet-music/chopin-etude-10-2/",melody:JINGLE_THEME},{id:"prelude145",title:"\u524D\u594F\u66F2 BWV 847",composer:"\u5DF4\u8D6B",bpm:145,key:"C Minor",exact:"prelude145",chords:[0,3,4,0],source:"BeatNote \xB7 Public Domain",sourceUrl:"https://beatnoteplay.com/sheet-music/prelude-bwv-847-bach/",melody:LONDON_THEME},publicScore("prelude84672","\u5E73\u5747\u5F8B\u524D\u594F\u66F2 BWV 846","\u5DF4\u8D6B",72,"C Major","prelude-bwv-846-bach"),publicScore("clair48","\u6708\u5149","\u5FB7\u5F6A\u897F",48,"Db Major","suite-bergamasque-clair-de-lune-debussy"),publicScore("gnossienne102","\u7B2C\u4E00\u53F7\u8BFA\u897F\u5B89\u821E\u66F2","\u57C3\u91CC\u514B\xB7\u8428\u8482",102,"F Minor","satie-gnossienne-1"),publicScore("brahmsLullaby72","\u6447\u7BEE\u66F2","\u52C3\u62C9\u59C6\u65AF",72,"Eb Major","wiegenlied-brahms"),publicScore("schubertLullaby72","\u6447\u7BEE\u66F2 D.498","\u8212\u4F2F\u7279",72,"Ab Major","wiegenlied-schubert"),publicScore("nocturne116","\u591C\u66F2 Op.9 No.1","\u8096\u90A6",116,"Bb Minor","nocturne-op9-no1-chopin"),publicScore("waltz120","\u5706\u821E\u66F2 Op.64 No.2","\u8096\u90A6",120,"C# Minor","waltz-op64-no2-chopin"),publicScore("tristesse72","\u79BB\u522B\u66F2 Op.10 No.3","\u8096\u90A6",72,"E Major","chopin-etude-10-3"),publicScore("suffocation42","\u524D\u594F\u66F2 Op.28 No.4","\u8096\u90A6",42,"E Minor","prelude-op-28-no-4-suffocation-chopin"),publicScore("arabesque120","\u7B2C\u4E00\u53F7\u963F\u62C9\u4F2F\u98CE\u683C\u66F2","\u5FB7\u5F6A\u897F",120,"E Major","premiere-arabesque-debussy"),publicScore("minuet126","G \u5927\u8C03\u5C0F\u6B65\u821E\u66F2","\u5DF4\u8D6B\u66F2\u96C6",126,"G Major","minuet-in-g-major-bwv-anh-114-bach"),publicScore("invention72a","\u4E8C\u90E8\u521B\u610F\u66F2 No.2","\u5DF4\u8D6B",72,"C Minor","invention-2-bach"),publicScore("invention72b","\u4E8C\u90E8\u521B\u610F\u66F2 No.4","\u5DF4\u8D6B",72,"D Minor","invention-4-bach"),publicScore("pathetique40","\u60B2\u6006\u594F\u9E23\u66F2 \xB7 \u7B2C\u4E8C\u4E50\u7AE0","\u8D1D\u591A\u82AC",40,"Ab Major","beethoven-pathetique-op13-2"),publicScore("pathetique208","\u60B2\u6006\u594F\u9E23\u66F2 \xB7 \u7B2C\u4E09\u4E50\u7AE0","\u8D1D\u591A\u82AC",208,"C Minor","beethoven-pathetique-op13-3"),publicScore("moonlight154","\u6708\u5149\u594F\u9E23\u66F2 \xB7 \u7B2C\u4E09\u4E50\u7AE0","\u8D1D\u591A\u82AC",154,"C# Minor","beethoven-sonata-14-3"),publicScore("tempest116","\u66B4\u98CE\u96E8\u594F\u9E23\u66F2 \xB7 \u7B2C\u4E09\u4E50\u7AE0","\u8D1D\u591A\u82AC",116,"D Minor","beethoven-tempest-op31-2-3"),publicScore("appassionata144","\u70ED\u60C5\u594F\u9E23\u66F2 \xB7 \u7B2C\u4E09\u4E50\u7AE0","\u8D1D\u591A\u82AC",144,"F Minor","sonata-no-23-appassionata-3rd-movement-allegro-beethoven"),publicScore("liebestraum152","\u7231\u4E4B\u68A6 No.3","\u674E\u65AF\u7279",152,"Ab Major","liebestraum-no-3-liszt"),publicScore("campanella97","\u949F","\u674E\u65AF\u7279",97,"G# Minor","la-campanella-liszt")],CHART_TIERS=[{label:"\u7B80\u5355 \xB7 Lv 1\u20133",max:3},{label:"\u4E2D\u7B49 \xB7 Lv 4\u20136",max:6},{label:"\u56F0\u96BE \xB7 Lv 7\u20139",max:9},{label:"\u6781\u9650 \xB7 Lv 10+",max:1/0}];function chartStats(e){const t=e.exact&&window.WORD_BEAT_SCORES?.[e.exact];if(!t)return{average:e.bpm/60,peak:e.bpm/60,level:Math.max(1,Math.round(e.bpm/60))};const n=t.repeat||1,o=[];for(let a=0;a<n;a++){const l=a*t.beats;t.key.forEach(([u])=>o.push(scoreSecondsAt(e,l+u)))}o.sort((a,l)=>a-l);let s=0,r=0;for(let a=0;a<o.length;a++){for(;o[a]-o[r]>2;)r++;s=Math.max(s,(a-r+1)/2)}const i=Math.max(.001,scoreSecondsAt(e,t.beats*n)),c=o.length/i;return{average:c,peak:s,level:Math.max(1,Math.round((c+s)/2))}}const chartTierIndex=e=>CHART_TIERS.findIndex(t=>e<=t.max);for(const e of SONGS){const t=e.exact&&window.WORD_BEAT_SCORES?.[e.exact];e.beats=t?t.beats*(t.repeat||1):e.melody.reduce((n,[,o])=>n+o,0),e.duration=Math.round(COUNT_IN_BEATS*60/e.bpm+(t?scoreSecondsAt(e,e.beats):e.beats*60/e.bpm)),e.chart=chartStats(e)}function buildSongMenu(){$id("song-select").replaceChildren(...CHART_TIERS.map((t,n)=>{const o=document.createElement("optgroup");return o.label=t.label,SONGS.filter(s=>chartTierIndex(s.chart.level)===n).sort((s,r)=>s.chart.level-r.chart.level||s.bpm-r.bpm).forEach(s=>{const r=document.createElement("option");r.value=s.id,r.textContent=`${s.title} \xB7 ${s.bpm} BPM \xB7 Lv ${s.chart.level}`,o.append(r)}),o}))}buildSongMenu();function formatDuration(e){const t=Number.isFinite(e)?Math.max(0,Math.floor(e)):0;return`${Math.floor(t/60)}:${String(t%60).padStart(2,"0")}`}const currentSong=()=>SONGS.find(e=>e.id===Game.songId)||SONGS[0],clamp=(e,t,n)=>Math.max(t,Math.min(n,e)),rand=(e,t)=>e+Math.random()*(t-e),safe=(e,t)=>e==null||typeof e=="number"&&!isFinite(e)?t??"":e;function wordBank(){const t=(window.PROJECT_VOCAB&&PROJECT_VOCAB[Game.difficulty]||VOCAB[Game.difficulty]||[]).filter(n=>n&&n.en&&n.en.length>=3&&n.en.length<=8&&n.zh);return t.length?t:[{en:"rhythm",zh:"\u8282\u594F"}]}const Game={state:"menu",build:"qa-wordbeat-full-section-20261120-r1",phraseId:"",phraseRun:null,phraseTempo:1,session:"song",timingOffset:0,timingErrors:[],laneMistakes:[0,0,0,0,0,0,0],completed:!1,difficulty:"medium",keyMode:window.matchMedia?.("(pointer:coarse)").matches?4:7,scrollMul:1.25,songId:"joy",section:0,currentSection:"",score:0,lives:100,capsules:0,combo:0,maxCombo:0,comboAt:-1/0,counts:{perfect:0,great:0,good:0,miss:0},level:1,wordsDone:0,time:0,shakeX:0,word:null,lastWord:"",notes:[],activeHolds:[null,null,null,null,null,null,null],autoEvents:[],autoIndex:0,pianoReady:!1,actx:null,master:null,audioStart:0,phraseStartAt:0,songEndAt:1/0,backingStep:0,feedback:"",feedbackUntil:0,flashLane:[0,0,0,0,0,0,0],heldLane:[0,0,0,0,0,0,0],judgement:null,pulses:[],bgPulse:0,particles:[],floaters:[],muted:!1,bpm:104},audioTransports=new WeakMap,masterEnvelopes=new WeakMap,MASTER_VOLUME=.72,MUTE_FADE_SECONDS=.012;function requestAudioState(e){const t=Game.actx;if(!t||t.state==="closed")return;let n=audioTransports.get(t);return n||(n={desired:e,pending:null},audioTransports.set(t,n)),n.desired=e,n.pending?.desired==="running"&&(e==="running"&&(t.state==="suspended"||t.state==="interrupted")||e==="suspended"&&t.state==="running")&&(n.pending=null),n.pending?.desired==="suspended"&&e==="running"&&t.state==="suspended"&&(n.pending=null),reconcileAudioState(t,n)}function reconcileAudioState(e,t){if(Game.actx!==e||e.state==="closed"||t.pending||e.state===t.desired)return;const n=t.desired;if(n==="running"&&e.state!=="suspended"&&e.state!=="interrupted")return;const o=n==="running"?"resume":"suspend";if(typeof e[o]!="function")return;const s={desired:n};t.pending=s;let r;try{r=e[o]()}catch{t.pending===s&&(t.pending=null);return}const i=()=>{t.pending===s&&(t.pending=null),t.desired!==n&&reconcileAudioState(e,t)};return s.promise=Promise.resolve(r).then(i,i),s.promise}const auditionBuses=new WeakMap(), auditionMix=Object.freeze({cue:1.42,backing:.84,key:1.40,empty:.66});
let auditionEnabled=false;
function setAuditionMix(on){
  auditionEnabled=on;
  const buses=auditionBuses.get(Game.actx);
  if(!buses)return;
  const t=Game.actx.currentTime;
  for(const [name,bus] of Object.entries(buses)){
    bus.gain.cancelScheduledValues?.(t);
    bus.gain.setValueAtTime(auditionEnabled?auditionMix[name]:1,t);
  }
}
function startAuditionBuses(context,master){
  const buses={};
  for(const [name,level] of Object.entries(auditionMix)){
    const bus=context.createGain();
    bus.gain.value=auditionEnabled?level:1;
    bus.connect(master);buses[name]=bus;
  }
  auditionBuses.set(context,buses);
}
function auditionDestination(name){
  return auditionEnabled && Game.phraseRun?.reviewSpan && name ? auditionBuses.get(Game.actx)?.[name]||Game.master : Game.master;
}
function duckAuditionBacking(at){
  if(!auditionEnabled||!Game.phraseRun?.reviewSpan)return;
  const gain=auditionBuses.get(Game.actx)?.backing.gain;
  if(!gain||typeof gain.cancelAndHoldAtTime!=="function")return;
  gain.cancelAndHoldAtTime(at);
  gain.linearRampToValueAtTime(auditionMix.backing*.83,at+.018);
  gain.linearRampToValueAtTime(auditionMix.backing,at+.135);
}
for(const id of ["audio-layer-result"])$id(id).addEventListener("change",e=>{
  if(Game.state==="menu"||Game.state==="over"){
    if(liveReviewTicket && auditionEnabled!==(e.target.value==="clarity")){
      liveReviewTicket=null;
      liveReviewStatus("已切换混音；若要录这一档，请重新点留样。");
    }
    setAuditionMix(e.target.value==="clarity");
  }
  for(const v of ["audio-layer-result"])$id(v).value=auditionEnabled?"clarity":"original";
});
function ensureAudioClock(){if(!Game.actx||Game.actx.state==="closed"){const e=window.AudioContext||window.webkitAudioContext;if(typeof e!="function")throw new Error("audio-unsupported");const t=new e;try{const n=t.createGain(),o=t.createDynamicsCompressor();n.gain.value=Game.muted?0:MASTER_VOLUME,o.threshold.value=-12,o.knee.value=8,o.ratio.value=6,n.connect(o),o.connect(t.destination),liveReviewOutput.set(t,o),Game.actx=t,Game.master=n,startAuditionBuses(t,n),noiseBuf=null}catch(n){try{Promise.resolve(t.close?.()).catch(()=>{})}catch{}throw n}}return syncMasterMute(!0),requestAudioState("running"),loadPianoSamples(),Game.actx}function syncMasterMute(e=!1){const t=Game.actx,n=Game.master;if(!t||!n||t.state==="closed")return;const o=t.currentTime,s=n.gain,r=masterEnvelopes.get(n),i=r?o>=r.end?r.to:r.from+(r.to-r.from)*clamp((o-r.start)/(r.end-r.start),0,1):s.value,c=Game.muted?0:MASTER_VOLUME,a=e||t.state!=="running"?o:o+MUTE_FADE_SECONDS;s.cancelScheduledValues?.(o),s.setValueAtTime(a===o?c:i,o),a!==o&&s.linearRampToValueAtTime(c,a),masterEnvelopes.set(n,{from:a===o?c:i,to:c,start:o,end:a})}let sfxCtx=null,noiseBuf=null;const audioVoices=new Map;function trackVoice(e,t){audioVoices.set(e,t),e.onended=()=>{e.disconnect();for(const n of t)n.disconnect();audioVoices.delete(e)}}function stopVoices(){for(const[e,t]of audioVoices){e.onended=null;try{e.stop()}catch{}e.disconnect();for(const n of t)n.disconnect()}audioVoices.clear()}function initSfx(){ensureAudioClock(),sfxCtx=Game.actx}function playTone(e,t,n,o,s="sine",bus){const r=Game.actx.createOscillator(),i=Game.actx.createGain();r.type=s,r.frequency.setValueAtTime(e,t),i.gain.setValueAtTime(1e-4,t),i.gain.linearRampToValueAtTime(o,t+.006),i.gain.exponentialRampToValueAtTime(Math.max(2e-4,o*.22),t+Math.min(.1,n*.45)),i.gain.exponentialRampToValueAtTime(1e-4,t+n),r.connect(i),i.connect(auditionDestination(bus)),trackVoice(r,[i]),r.start(t),r.stop(t+n+.02)}const PIANO_SAMPLE_SOURCES=[[36,"https://tonejs.github.io/audio/salamander/C2.mp3"],[48,"https://tonejs.github.io/audio/salamander/C3.mp3"],[60,"https://tonejs.github.io/audio/salamander/C4.mp3"],[72,"https://tonejs.github.io/audio/salamander/C5.mp3"],[84,"https://tonejs.github.io/audio/salamander/C6.mp3"],[96,"https://tonejs.github.io/audio/salamander/C7.mp3"]];let pianoBuffers=[],pianoLoading=null;function loadPianoSamples(){return!Game.actx||pianoLoading||(pianoLoading=Promise.all(PIANO_SAMPLE_SOURCES.map(async([e,t])=>{const n=await fetch(t);if(!n.ok)throw new Error("piano sample "+n.status);return{midi:e,buffer:await Game.actx.decodeAudioData(await n.arrayBuffer())}})).then(e=>(pianoBuffers=e,Game.pianoReady=!0,e)).catch(e=>(console.warn("Piano samples unavailable; using synth fallback.",e),[]))),pianoLoading}function playPianoMidi(e,t,n,o,bus){const s=t+clamp(n,.11,3.2);if(pianoBuffers.length){const i=pianoBuffers.reduce((l,u)=>Math.abs(u.midi-e)<Math.abs(l.midi-e)?u:l),c=Game.actx.createBufferSource(),a=Game.actx.createGain();c.buffer=i.buffer,c.playbackRate.setValueAtTime(2**((e-i.midi)/12),t),a.gain.setValueAtTime(1e-4,t),a.gain.linearRampToValueAtTime(o,t+.008),a.gain.exponentialRampToValueAtTime(Math.max(2e-4,o*.38),Math.min(s-.02,t+.34)),a.gain.exponentialRampToValueAtTime(1e-4,s),c.connect(a),a.connect(auditionDestination(bus)),trackVoice(c,[a]),c.start(t),c.stop(s+.08);return}const r=midiFrequency(e);playTone(r,t,n,o,"triangle",bus),playTone(r*2,t,Math.min(n,.32),o*.18,"sine",bus),playTone(r*3,t,Math.min(n,.2),o*.06,"sine",bus)}function playPianoChord(e,t,n,o,bus){const s=[...new Set(e)].slice(0,6),r=o/Math.sqrt(Math.max(1,s.length));s.forEach(i=>playPianoMidi(i,t,n,r,bus))}// In the optional clarity mix, an off-chart tap acknowledges the key
// without playing a melody pitch or ducking the backing track.
function playAuditionEmptyTap(at){
  const click=sfxCtx.createOscillator();
  const level=sfxCtx.createGain();
  click.type="sine";
  click.frequency.setValueAtTime(275,at);
  click.frequency.exponentialRampToValueAtTime(135,at+.025);
  level.gain.setValueAtTime(.0001,at);
  level.gain.linearRampToValueAtTime(.039,at+.003);
  level.gain.exponentialRampToValueAtTime(.0001,at+.046);
  click.connect(level);
  level.connect(auditionDestination("empty"));
  click.onended=()=>{click.disconnect();level.disconnect();};
  click.start(at);
  click.stop(at+.052);
}
function tapSound(e,t,n=.34,o=null){if(!sfxCtx||Game.muted)return;
 if(!o&&auditionEnabled&&Game.phraseRun?.reviewSpan){playAuditionEmptyTap(sfxCtx.currentTime);return;}
 const s=sfxCtx.currentTime,r=laneCfg(),i=o?.degree??r.degrees[t??0]??0,c=clamp(n,.18,1.45),a=o?.pitches?.length?[...o.pitches]:[degreeMidi(i)];for(const l of o?.voicing||[])a.push(degreeMidi(l,48));o&&duckAuditionBacking(s);playPianoChord(a,s,c,e?.16:.1,o?"key":undefined)}function noteSoundDuration(e){return e.endAt?e.endAt-e.hitAt+.08:e.soundDuration?clamp(e.soundDuration*.72,.09,.42):clamp((e.beatLength||.75)*60/Game.bpm*.72,.09,.42)}function getNoiseBuffer(){if(noiseBuf)return noiseBuf;const e=Math.ceil(sfxCtx.sampleRate*.18);noiseBuf=sfxCtx.createBuffer(1,e,sfxCtx.sampleRate);const t=noiseBuf.getChannelData(0);for(let n=0;n<e;n++)t[n]=Math.random()*2-1;return noiseBuf}function missSound(){if(!sfxCtx||Game.muted)return;const e=sfxCtx.currentTime,t=sfxCtx.createBufferSource();t.buffer=getNoiseBuffer();const n=sfxCtx.createBiquadFilter();n.type="lowpass",n.frequency.value=500;const o=sfxCtx.createGain();o.gain.setValueAtTime(.075,e),o.gain.exponentialRampToValueAtTime(1e-4,e+.12),t.connect(n),n.connect(o),o.connect(Game.master),trackVoice(t,[n,o]),t.start(e)}function scheduleBackingBeat(){if(!Game.actx||Game.state!=="playing")return;const e=Game.actx.currentTime,t=e+.12,n=Game.phraseRun?.beatSeconds||60/Game.bpm;for(;Game.backingStep<COUNT_IN_BEATS&&Game.audioStart+Game.backingStep*n<t;){const o=Game.audioStart+Game.backingStep*n;!Game.muted&&o>=e-.01&&playTone(Game.backingStep===COUNT_IN_BEATS-1?1046.5:783.99,o,.055,.035,"sine","cue"),Game.backingStep++}for(;Game.autoIndex<Game.autoEvents.length;){const o=Game.autoEvents[Game.autoIndex],s=Game.audioStart+o.hitAt;if(s>=t)break;!Game.muted&&s>=e-.01&&playPianoChord(o.pitches,s,o.duration,o.volume||.075,"backing"),Game.autoIndex++}}function scoreChordRoot(e,t){const n=e.chordBeats||4;return e.chords[Math.floor(t/n)%e.chords.length]}function chooseWord(){const e=wordBank();let t;do t=e[Math.floor(Math.random()*e.length)];while(t&&t.en===Game.lastWord&&e.length>1);t=t||e[0],Game.lastWord=t.en,Game.word={en:t.en.toUpperCase(),zh:t.zh,progress:0}}function assignPlayableLanes(e,t){const n=[...e].sort((s,r)=>s.hitAt-r.hitAt),o=Array(t).fill(-1/0);for(let s=0;s<n.length;){let r=s+1;for(;r<n.length&&Math.abs(n[r].hitAt-n[s].hitAt)<.001;)r++;const i=n.slice(s,r),c=new Set,a=[];for(const l of i)o[l.lane]<=l.hitAt&&!c.has(l.lane)?c.add(l.lane):a.push(l);for(const l of a){const u=Array.from({length:t},(f,g)=>g).filter(f=>o[f]<=l.hitAt&&!c.has(f)).sort((f,g)=>Math.abs(f-l.lane)-Math.abs(g-l.lane)||f-g);if(!u.length)throw new RangeError(`No playable lane at ${l.hitAt}s (${t}K)`);l.lane=u[0],c.add(l.lane)}for(const l of i)l.endAt!=null&&(o[l.lane]=Math.max(o[l.lane],l.endAt));s=r}}function appendExactKeynotes(n,o,c,lanes,u,l){const m=o.repeat||1;let p=null,h=Math.min(1,lanes-1),y=1;const A=M=>{if(p==null)return p=M,h;let k=M===p?y:clamp(Math.round((M-p)/2),-2,2);k||(k=M>p?1:-1);let v=h+k;return v<0||v>=lanes?(y=v<0?1:-1,v=h+y):M===p&&(y*=-1),p=M,h=clamp(v,0,lanes-1),h},w=M=>{let k=o.sections?.[0]?.[1]||"\u539F\u8C31";for(const[v,E]of o.sections||[]){if(M<v)break;k=E}return k};for(let M=0;M<m;M++){const k=M*o.beats;o.key.forEach(([v,E,$],C)=>{const L=k+v,I=c+scoreSecondsAt(n,L),T=Math.max(...$),O=A(T),R=E>=1.75?E-.25:0,P=u(T,I,{lane:O,pitches:$,sampleId:`${n.id}:${M}:${C}`,endAt:R?c+scoreSecondsAt(n,L+R):null,soundDuration:scoreSecondsAt(n,L+E)-scoreSecondsAt(n,L),beatLength:E,sourceBeat:L,bpm:scoreBpmAt(n,L),section:w(L),texture:"keysound"});P&&l.push(P)})}}
function buildChart(e,t){e||chooseWord(),t?Game.notes=Game.notes.filter(m=>!m.judged||m.holding):(Game.notes=[],Game.pulses=[]),Game.autoEvents=[],Game.autoIndex=0;const n=currentSong(),o=n.exact&&window.WORD_BEAT_SCORES?.[n.exact];Game.bpm=n.bpm;const s=60/n.bpm,r=DIFFS[Game.difficulty],c=(t?Math.ceil((now()/s+.75)/4)*4:COUNT_IN_BEATS)*s;Game.phraseStartAt=c;const a=[],l=[],u=(m,p,h={})=>{const y=h.lane??degreeToLane(m);if(a.some(w=>w.lane===y&&Math.abs(w.hitAt-p)<.001))return null;const A={lane:y,degree:m,hitAt:p,letter:null,judged:!1,isLetter:!1,...h};return a.push(A),A};let f=0,g=0;if(o){const m=o.repeat||1;appendExactKeynotes(n,o,c,LANES,u,l);for(let M=0;M<m;M++){const k=M*o.beats;o.auto.forEach(([v,E,$])=>{const C=k+v,L=scoreSecondsAt(n,C+E)-scoreSecondsAt(n,C);Game.autoEvents.push({hitAt:c+scoreSecondsAt(n,C),duration:clamp(L*.88,.1,3.2),pitches:$,volume:.09})})}f=o.beats*m,g=scoreSecondsAt(n,f)}else{n.melody.forEach(([m,p,h],y)=>{if(m==null){f+=p;return}const A=c+f*s,w=p>=1.75?p-.25:0,M=scoreChordRoot(n,f),k=h?.texture==="theme"?8:h?.texture==="drive"||h?.texture==="finale"?2:4,v=Math.abs(f%k)<.001?[M,M+2,M+4]:null,E=u(m,A,{pitches:[degreeMidi(m)],endAt:w?A+w*s:null,beatLength:p,section:h?.name||"\u4E3B\u9898",texture:h?.texture||"theme",voicing:v});E&&l.push(E);const $=Math.abs(f%4)<.001;if(r.harmony>=1&&$&&u(M,A,{pitches:[degreeMidi(M,48)],harmony:!0,section:h?.name,texture:h?.texture}),r.harmony>=2&&$&&u((M+4)%7,A,{pitches:[degreeMidi(M+4,48)],harmony:!0,section:h?.name,texture:h?.texture}),r.harmony>=2&&p>=1){const C=(M+2+y%2*2)%7;u(C,A+s*.5,{pitches:[degreeMidi(C,48)],harmony:!0,section:h?.name,texture:h?.texture})}f+=p}),g=f*s;for(let m=0;m<f;m+=1){const p=scoreChordRoot(n,m),h=Math.floor(m)%4,y=[p,p+4,p+2,p+4][h],A=h===0?[degreeMidi(p,36),degreeMidi(p,48)]:[degreeMidi(y,48)];Game.autoEvents.push({hitAt:c+m*s,duration:s*.74,pitches:A,volume:.065})}}const d=Game.word.progress,b=[...Game.word.en].slice(d),S=l.filter(m=>m.hitAt<=c+s*32),x=S.length>=b.length?S:l;b.forEach((m,p)=>{const h=Math.min(x.length-1,Math.floor((p+1)*x.length/(b.length+1))),y=x[h];y.letter=m,y.index=d+p,y.isLetter=!0}),assignPlayableLanes(a,LANES),Game.notes.push(...a),Game.notes.sort((m,p)=>m.hitAt-p.hitAt),pendingNotes=null,Game.autoEvents.sort((m,p)=>m.hitAt-p.hitAt),Game.songEndAt=c+g+s*.5,Game.currentSection=l[0]?.section||"\u4E3B\u9898",updateHud(),showFeedback(`${n.title} \xB7 ${formatDuration(n.duration)} \xB7 ${safe(Game.word.en)} (${safe(Game.word.zh)})`)}function phraseChoices(e=currentSong()){const t=e.exact&&window.WORD_BEAT_SCORES?.[e.exact];if(!t?.sections?.length)return[];const n=t.beats*(t.repeat||1);return t.sections.map(([o,s],r,i)=>{const c=i[r+1]?.[0]??n,a=Array.from({length:t.repeat||1},(l,u)=>u).some(l=>t.key.some(([u])=>u+l*t.beats>=o&&u+l*t.beats<c));return{id:String(r),name:s,beat:o,start:scoreSecondsAt(e,o),end:scoreSecondsAt(e,c),playable:a}}).filter(o=>o.end>o.start)}// Same source note generator, collision solver, inclusive tail expansion and shift as startup.
let phraseLaneCountMemo=null;
function phraseMenuLaneCounts(){
 const song=currentSong(),score=song.exact&&window.WORD_BEAT_SCORES?.[song.exact],lanes=Game.keyMode,shift=$id("phrase-lane-shift").checked===true?1:0;
 const phrase=phraseChoices(song).find(p=>p.id===Game.phraseId&&p.playable);
 if(!score||!phrase)return null;
 const key=JSON.stringify([song.id,phrase.id,lanes,shift]);
 if(phraseLaneCountMemo?.key===key)return phraseLaneCountMemo.counts;
 let counts=null;
 try{
  const notes=[],lead=COUNT_IN_BEATS*(60/song.bpm);
  appendExactKeynotes(song,score,lead,lanes,(degree,hitAt,properties)=>{
   if(notes.some(note=>note.lane===properties.lane&&Math.abs(note.hitAt-hitAt)<.001))return null;
   return {lane:properties.lane,hitAt,endAt:properties.endAt};
  },notes);
  assignPlayableLanes(notes,lanes);
  const [start,end]=phraseBounds(phrase,lead,notes);
  counts=Array(lanes).fill(0);
  for(const note of notes)if(note.hitAt>=start-1e-7&&note.hitAt<end-1e-7)counts[(note.lane+shift)%lanes]++;
 }catch{} // An unavailable forecast never creates a false warning or gate.
 phraseLaneCountMemo={key,counts};
 return counts;
}
function isMenuEmptyFocus(counts=phraseMenuLaneCounts()){
 const lane=Number($id("phrase-focus-lane").value);
 return counts?.[lane]===0;
}
function syncPhraseLaneNoteCount(){
 const select=$id("phrase-focus-lane"), counts=phraseMenuLaneCounts(), lane=Number(select.value);
 for(const option of select.querySelectorAll("option")){
  const idx=Number(option.value);
  if(idx>=0)option.textContent=`只练第 ${idx+1} 轨（${laneKeyLabel(idx)}）${counts?` · ${counts[idx]} 音`:""}`;
 }
 const warning=$id("phrase-lane-count");
 warning.hidden=!counts||lane<0||!Number.isInteger(lane)||lane>=counts.length;
 warning.textContent=warning.hidden?"":counts[lane]===0?`${laneKeyLabel(lane)} 轨本段没有音符。请另选有音轨，或明确选「全部轨道」。`:`${laneKeyLabel(lane)} 轨本段 ${counts[lane]} 个音符（连练前）。`;
 $id("start-btn").disabled=isMenuEmptyFocus(counts);
}
function syncPhraseMenu(){const e=$id("phrase-select"),t=phraseChoices(),n=document.createElement("option");n.value="",n.textContent="\u6574\u66F2 \xB7 \u4F7F\u7528\u4E0A\u65B9\u6F14\u51FA\u6A21\u5F0F";const o=t.map(i=>{const c=document.createElement("option");return c.value=i.id,c.disabled=!i.playable,c.textContent=`${i.name} \xB7 ${formatDuration(i.end-i.start)}${i.playable?"":" \xB7 \u7EAF\u4F34\u594F\uFF08\u4E0D\u53EF\u7EC3\uFF09"}`,c});e.replaceChildren(n,...o),t.some(i=>i.id===Game.phraseId&&i.playable)||(Game.phraseId=""),e.value=Game.phraseId,$id("session-select").disabled=Game.phraseId!=="",$id("phrase-tempo").disabled=Game.phraseId==="",$id("phrase-lane-shift").disabled=Game.phraseId==="";const s=$id("phrase-focus-lane"),r=s.value;s.replaceChildren(...[-1,...Array.from({length:Game.keyMode},(i,c)=>c)].map(i=>{const c=document.createElement("option");return c.value=String(i),c.textContent=i<0?"\u5168\u90E8\u8F68\u9053 \xB7 \u539F\u73A9\u6CD5":`\u53EA\u7EC3\u7B2C ${i+1} \u8F68\uFF08${laneKeyLabel(i)}\uFF09`,c})),s.value=Number(r)>=-1&&Number(r)<Game.keyMode?r:"-1",s.disabled=Game.phraseId==="",syncPhraseLoopOption(),syncPhraseLaneNoteCount(),$id("phrase-tempo").value=String(Game.phraseTempo),$id("start-btn").textContent=Game.phraseId!==""?"\u5F00\u59CB\u6BB5\u843D\u7EC3\u4E60":"\u5F00\u59CB\u6F14\u594F"}const phraseRouteSource=new WeakMap;
function phraseBounds(e,n,notes){
 let o=n+e.start,s=n+e.end;
 for(let d=0;d<=notes.length;d++){
  const b=o,S=s;
  for(const x of notes)x.endAt>o+1e-7&&x.hitAt<o-1e-7&&(o=x.hitAt),x.hitAt<s-1e-7&&x.endAt>s+1e-7&&(s=x.endAt);
  if(o===b&&s===S)break;
  if(d===notes.length)throw new RangeError("Cannot find complete phrase hold boundary");
 }
 return [o,s];
}
function selectPhraseChart(e){const n=Game.phraseStartAt,routeNotes=Game.notes,[o,s]=phraseBounds(e,n,routeNotes);const r=Game.notes.filter(d=>d.hitAt>=o-1e-7&&d.hitAt<s-1e-7);if(!r.length)throw new RangeError("This section contains accompaniment only");const i=Game.autoEvents.filter(d=>d.hitAt<s-1e-7&&d.hitAt+d.duration>o+1e-7),c=Math.min(o,...i.map(d=>d.hitAt)),a=Math.max(s,...i.map(d=>d.hitAt+d.duration),...r.map(d=>Math.max(d.endAt||d.hitAt,d.hitAt+(d.soundDuration||0)))),l=r[0].bpm||scoreBpmAt(currentSong(),e.beat),u=60/l,f=COUNT_IN_BEATS*u,g=f-c;Game.notes=r.map(d=>({...d,hitAt:d.hitAt+g,endAt:d.endAt==null?d.endAt:d.endAt+g})),Game.autoEvents=i.map(d=>({...d,hitAt:d.hitAt+g})),pendingNotes=null,Game.phraseStartAt=f,Game.songEndAt=a+g+u*.5,Game.bpm=l,Game.currentSection=r[0].section||e.name,Game.phraseRun={...e,beatSeconds:u,shift:g,sourceStart:o,sourceEnd:s,contentStart:c,contentEnd:a,duration:a-c},Game.phraseRun.laneShift=$id("phrase-lane-shift").checked===!0?1:0,Game.phraseRun.laneShift&&Game.notes.forEach(d=>{d.lane=(d.lane+1)%LANES}),applyPhraseTempo(),applyPhraseLaneFocus(),applyPhraseFocusLoop(),Game.phraseRun.focusLane>=0&&phraseRouteSource.set(Game.phraseRun,{start:n,notes:routeNotes,lanes:LANES}),$id("word-bar").classList.add("hidden"),updateHud(),showFeedback(`${e.name}${phraseFocusLabel(Game.phraseRun)} \xB7 ${Game.phraseRun.laneShift?"\u6362\u624B\u8C31":"\u539F\u8C31"} \xB7 ${Math.round(Game.phraseRun.tempo*100)}% \u539F\u901F \xB7 \u56DB\u62CD\u9884\u5907\u540E\u5F00\u59CB \xB7 \u542B\u5B8C\u6574\u5F15\u5165\u4E0E\u5C3E\u97F3 \xB7 \u4E0D\u8BA1\u7EAA\u5F55`)}function partitionPhraseLane(e,t,n){if(!Number.isInteger(t)||t<0||t>=n)return{focused:e,backing:[],lane:-1};const o=e.filter(s=>s.lane===t);return o.length?{focused:o,backing:e.filter(s=>s.lane!==t),lane:t}:{focused:e,backing:[],lane:-1}}function applyPhraseLaneFocus(focus=Number($id("phrase-focus-lane").value)){if(!Game.phraseRun)return;const e=focus,t=partitionPhraseLane(Game.notes,e,LANES);if(Game.phraseRun.focusLane=t.lane,Game.phraseRun.focusEmpty=e>=0&&t.lane<0,!(t.lane<0)){Game.notes=t.focused;for(const n of t.backing){const o=n.pitches?.length?[...n.pitches]:[degreeMidi(n.degree||0)];for(const s of n.voicing||[])o.push(degreeMidi(s,48));Game.autoEvents.push({hitAt:n.hitAt,duration:clamp(noteSoundDuration(n),.18,1.45),pitches:o,volume:.1})}Game.autoEvents.sort((n,o)=>n.hitAt-o.hitAt),pendingNotes=null}}function phraseFocusLabel(e){return e.focusLoop?` \xB7 \u5355\u8F68 ${laneKeyLabel(e.focusLane)} \xB7 ${e.focusLoop.count}\u97F3\xD73\u904D`:e.focusLane>=0?` \xB7 \u5355\u8F68 ${laneKeyLabel(e.focusLane)}`:e.focusEmpty?" \xB7 \u8BE5\u8F68\u65E0\u97F3\u7B26\uFF0C\u5DF2\u56DE\u5168\u8F68":""}function syncPhraseLoopOption(){const e=Game.phraseId!==""&&Number($id("phrase-focus-lane").value)>=0;$id("phrase-focus-loop").disabled=!e}function applyPhraseFocusLoop(){const e=Game.phraseRun;if(!e||e.focusLane<0||$id("phrase-focus-loop").checked!==!0)return;const t=WordBeatFocusLoop.arrange(Game.notes,Game.autoEvents,e.beatSeconds,Game.phraseStartAt,{lateHitAllowance:judgeWindows().good+Math.max(0,Game.timingOffset),noteDuration:noteSoundDuration});t&&(Game.notes=t.notes,Game.autoEvents=t.autoEvents,Game.autoIndex=0,pendingNotes=null,e.originalDuration=e.duration,e.focusLoop={count:t.count,repeats:t.repeats,starts:t.starts,ends:t.ends,sourceHead:t.sourceHead,sourceTail:t.sourceTail,contentStart:t.contentStart,contentEnd:t.contentEnd,span:t.span,stride:t.stride},e.duration=t.duration,Game.songEndAt=t.endAt)}function phraseLoopSummary(){return Game.phraseRun?.focusLoop?[1,2,3].map(t=>{const n=Game.notes.filter(i=>i.loopPass===t),o=n.filter(i=>i.missed).length,s=n.filter(i=>i.holdBroken).length,r=n.filter(i=>i.judged&&!i.missed&&!i.holdBroken&&(!i.endAt||i.holdComplete)).length;return`\u7B2C${t}\u904D\uFF1A\u5B8C\u6574${r}/${n.length}\u97F3\u3001\u6F0F\u5934${o}\u3001\u65AD\u6761${s}`}).join("\uFF1B")+"\u3002":""}function applyPhraseTempo(){if(!Game.phraseRun)return;const e=[.5,.75,1].includes(Game.phraseTempo)?Game.phraseTempo:1;if(Game.phraseRun.tempo=e,e!==1){for(const t of Game.notes)t.hitAt/=e,t.endAt!=null&&(t.endAt/=e),t.soundDuration!=null&&(t.soundDuration/=e),t.bpm!=null&&(t.bpm*=e);for(const t of Game.autoEvents)t.hitAt/=e,t.duration/=e;Game.phraseStartAt/=e,Game.songEndAt/=e,Game.bpm*=e,Game.phraseRun.beatSeconds/=e,Game.phraseRun.duration/=e}}function raisePhraseTempo(){Game.state!=="over"||!Game.phraseRun||Game.phraseRun.tempo>=1||(Game.phraseTempo=Game.phraseRun.tempo===.5?.75:1,syncPhraseMenu(),startGame(),canvas.focus?.({preventScroll:!0}))}let slowerRetryOrigin=null;function lowerPhraseTempo(){const e=Game.phraseRun;Game.state!=="over"||!Game.completed||!e||audioAction||document.hidden||![.75,1].includes(e.tempo)||Game.phraseId!==e.id||(slowerRetryOrigin=Game.phraseTempo,Game.phraseTempo=e.tempo===1?.75:.5,syncPhraseMenu(),startGame(),Game.state==="playing"&&canvas.focus?.({preventScroll:!0}))}let nextPhraseOrigin=null;function phraseContinuation(){
 const e=Game.phraseRun;
 if(!e||failurePractice?.phase==="active")return {next:null,skipped:0,label:"",switchTrack:false};
 const t=phraseChoices(),n=t.findIndex(o=>o.id===e.id);
 const remaining=n<0?[]:t.slice(n+1).filter(o=>o.playable);
 if(e.focusLane<0)return {next:remaining[0]||null,skipped:0,label:"",switchTrack:false};
 const source=phraseRouteSource.get(e),label=laneKeyLabel(e.focusLane);
 if(!source)return {next:remaining[0]||null,skipped:remaining.length,label,switchTrack:remaining.length>0};
 const eligible=remaining.findIndex(segment=>{
  const [start,end]=phraseBounds(segment,source.start,source.notes);
  return source.notes.some(note=>note.hitAt>=start-1e-7&&note.hitAt<end-1e-7&&(note.lane+e.laneShift)%source.lanes===e.focusLane);
 });
 return {next:eligible<0?remaining[0]||null:remaining[eligible],skipped:eligible<0?remaining.length:eligible,label,switchTrack:eligible<0&&remaining.length>0};
}
function advancePhrase(){const e=Game.phraseRun;if(Game.state!=="over"||!Game.completed||!e||audioAction||document.hidden||Game.phraseId!==e.id||![.5,.75,1].includes(e.tempo))return;const {next:t,switchTrack}=phraseContinuation();t&&(nextPhraseOrigin={id:Game.phraseId,tempo:Game.phraseTempo},Game.phraseId=t.id,Game.phraseTempo=e.tempo,syncPhraseMenu(),beginAudioAction(switchTrack?"next-phrase-all":"start"),Game.state==="playing"&&canvas.focus?.({preventScroll:!0}))}function phraseStatus(){const e=Game.phraseRun,t=now();return e.focusLoop&&t>=Game.phraseStartAt?`${e.name} \xB7 ${WordBeatFocusLoop.phase(e.focusLoop,t)} \xB7 ${Math.round(e.tempo*100)}% \xB7 \u4E0D\u8BA1\u7EAA\u5F55`:t<Game.phraseStartAt?`${e.name}${phraseFocusLabel(e)}${e.laneShift?" \xB7 \u6362\u624B\u8C31":""} \xB7 ${Math.round(e.tempo*100)}% \xB7 \u9884\u5907\u62CD ${Math.min(4,Math.max(1,4-Math.floor(Math.max(0,t)/e.beatSeconds)))}`:`${e.name}${phraseFocusLabel(e)}${e.laneShift?" \xB7 \u6362\u624B\u8C31":""} \xB7 ${Math.round(e.tempo*100)}% \xB7 ${formatDuration(Math.max(0,t-Game.phraseStartAt))}/${formatDuration(e.duration)} \xB7 \u7EC3\u4E60\u4E0D\u8BA1\u7EAA\u5F55`}let challengeSettings=null,failurePractice=null;function captureChallengeSettings(){return Object.freeze({build:Game.build,songId:Game.songId,session:Game.session,keyMode:Game.keyMode,difficulty:Game.difficulty,scrollMul:Game.scrollMul,timingOffset:Game.timingOffset})}function sameChallengeSettings(e){return e&&["build","songId","session","keyMode","difficulty","scrollMul","timingOffset"].every(t=>Game[t]===e[t])}function restoreChallengeSettings(e){for(const t of["songId","session","keyMode","difficulty","scrollMul","timingOffset"])Game[t]=e[t];LANES=Game.keyMode,$id("song-select").value=Game.songId,$id("session-select").value=Game.session,$id("speed-select").value=String(Game.scrollMul),$id("timing-offset").value=Math.round(Game.timingOffset*1e3),$id("timing-offset-value").textContent=`${Math.round(Game.timingOffset*1e3)} ms`,document.querySelectorAll(".seg-btn[data-keys]").forEach(t=>t.classList.toggle("selected",Number(t.dataset.keys)===Game.keyMode)),document.querySelectorAll(".difficulty").forEach(t=>t.classList.toggle("selected",t.dataset.difficulty===Game.difficulty)),syncLaneLabel()}function clearFailurePractice(){failurePractice?.phase==="active"&&(restoreChallengeSettings(failurePractice.origin),Game.phraseId=""),failurePractice=null,challengeSettings=null,$id("failure-phrase").classList.add("hidden")}function phraseAtPosition(e,t){if(!e||!Number.isFinite(t)||t<0)return null;const n=phraseChoices(e);if(n.some(s=>!Number.isFinite(s.start)||!Number.isFinite(s.end)))return null;const o=n.filter(s=>t>=s.start&&t<s.end);return o.length===1&&o[0].playable?o[0]:null}function freezeFailurePractice(){if(failurePractice=null,!challengeSettings||!sameChallengeSettings(challengeSettings))return;const e=SONGS.find(o=>o.id===challengeSettings.songId),t=now()-Game.phraseStartAt,n=phraseAtPosition(e,t);n&&(failurePractice=Object.freeze({origin:challengeSettings,position:t,phraseId:n.id,name:n.name,duration:n.end-n.start,phase:"offered"}))}function retryFailurePhrase(){const e=failurePractice;if(Game.state!=="over"||!e||e.phase!=="offered"||Game.phraseRun||Game.completed||Game.lives>0||Game.session!=="song"||!sameChallengeSettings(e.origin))return;const t=phraseAtPosition(SONGS.find(n=>n.id===e.origin.songId),e.position);if(!t||t.id!==e.phraseId){clearFailurePractice();return}restoreChallengeSettings(e.origin),failurePractice=Object.freeze({...e,phase:"active"}),Game.phraseId=e.phraseId,syncPhraseMenu(),startGame(),canvas.focus?.({preventScroll:!0})}let phraseProgress=null,activePhraseProgress=null;const phraseResultCache=new WeakMap;function resetPhraseProgress(){phraseProgress=null,activePhraseProgress=null}function beginPhraseProgress(){const e=Game.phraseRun;if(!e){resetPhraseProgress();return}const t=JSON.stringify([Game.build,Game.songId,e.id,e.tempo,e.focusLane,!!e.focusLoop,Game.keyMode,Game.difficulty,Game.scrollMul,Game.timingOffset,Game.session,Game.notes.map(n=>[n.lane,n.hitAt,n.endAt??null])]);phraseProgress?.key!==t&&(phraseProgress={key:t,attempts:0,previous:null}),activePhraseProgress={run:e,key:t}}function phrasePracticeFeedback(){const e=Game.phraseRun;if(!e||Game.state!=="over"||!Game.completed||activePhraseProgress?.run!==e||activePhraseProgress.key!==phraseProgress?.key)return null;if(phraseResultCache.has(e))return phraseResultCache.get(e);if(!totalNotes())return null;const n={miss:Game.counts.miss,maxCombo:Game.maxCombo},o=phraseProgress.previous,s=++phraseProgress.attempts;let r=`\u672C\u6B21\u8FDE\u7EED\u6BB5\u7EC3\u7B2C ${s} \u6B21 \xB7 \u9996\u6B21\u4F5C\u4E3A\u5BF9\u7167`;if(o){const d=n.miss-o.miss;r=`\u672C\u6B21\u8FDE\u7EED\u6BB5\u7EC3\u7B2C ${s} \u6B21 \xB7 `+(d<0?`\u6BD4\u4E0A\u6B21\u5C11 ${-d} \u6B21 MISS`:d>0?`\u6BD4\u4E0A\u6B21\u591A ${d} \u6B21 MISS`:"MISS \u4E0E\u4E0A\u6B21\u6301\u5E73");const b=n.maxCombo-o.maxCombo;b>0&&(r+=` \xB7 \u6700\u957F\u8FDE\u51FB\u589E\u52A0 ${b}`)}let i;if(n.miss>0){const d=Game.laneMistakes.slice(0,Game.keyMode),b=Math.max(0,...d),S=d.indexOf(b);i=b>0?`\u4E0B\u4E00\u904D\u5148\u51CF\u5C11\u4E00\u6B21\u7B2C ${S+1} \u8F68\uFF08${laneKeyLabel(S)}\uFF09\u7684\u5931\u8BEF\uFF08\u672C\u6B21 ${b} \u6B21\uFF09\uFF1B\u957F\u6761\u6309\u5230\u5C3E\u7AEF\u3002`:"\u4E0B\u4E00\u904D\u5148\u5C11\u4E00\u6B21 MISS\uFF0C\u4FDD\u6301\u5F53\u524D\u901F\u5EA6\u7EC3\u4E60\u3002"}else{const d=Game.counts.perfect+Game.counts.great+Game.counts.good;i=d>=12&&Game.counts.perfect/d>=.85?e.tempo<1?"\u8FD9\u4E00\u904D\u6CA1\u6709 MISS\uFF0C\u4E14\u81F3\u5C11 85% \u4E3A PERFECT\u3002\u53EF\u4EE5\u70B9\u4E0B\u65B9\u63D0\u901F\u6309\u94AE\u6311\u6218\u4E0B\u4E00\u6863\uFF0C\u4E5F\u53EF\u4EE5\u4FDD\u6301\u5F53\u524D\u901F\u5EA6\u518D\u7A33\u4E00\u904D\u3002":"\u8FD9\u4E00\u904D\u539F\u901F\u6CA1\u6709 MISS\uFF0C\u4E14\u81F3\u5C11 85% \u4E3A PERFECT\u3002\u53EF\u4EE5\u56DE\u6574\u66F2\u6311\u6218\uFF0C\u4E5F\u53EF\u4EE5\u518D\u7A33\u4E00\u904D\u3002":"\u8FD9\u4E00\u904D\u6CA1\u6709 MISS\u3002\u4E0B\u4E00\u904D\u4FDD\u6301\u901F\u5EA6\uFF0C\u8BD5\u7740\u8BA9\u66F4\u591A\u547D\u4E2D\u843D\u5728\u5224\u5B9A\u7EBF\u4E0A\u3002"}const c=Game.timingErrors.filter(Number.isFinite).slice().sort((d,b)=>d-b),a=c.length?c[Math.floor(c.length/2)]:0,l=c.map(d=>Math.abs(d-a)).sort((d,b)=>d-b),u=l[Math.floor(l.length/2)]||0,f=c.length>=12&&u<65&&Math.abs(a)>25?`\u6700\u8FD1 ${c.length} \u6B21\u547D\u4E2D\u7A33\u5B9A${a>0?"\u504F\u665A":"\u504F\u65E9"} ${Math.abs(a)} ms\uFF1B\u4E0B\u4E00\u904D\u8BD5\u7740${a>0?"\u7A0D\u65E9":"\u7A0D\u665A"}\u843D\u952E\u3002`:c.length<12?"\u547D\u4E2D\u6837\u672C\u4E0D\u8DB3 12 \u6B21\uFF0C\u6682\u4E0D\u5224\u65AD\u7A33\u5B9A\u65E9\u665A\u3002":"\u672C\u6BB5\u672A\u663E\u793A\u7A33\u5B9A\u504F\u65E9\u6216\u504F\u665A\uFF0C\u5148\u4FDD\u6301\u8282\u594F\u3002",g=Object.freeze({progress:r,goal:i,timing:f,attempt:s,miss:n.miss});return phraseProgress.previous=n,phraseResultCache.set(e,g),g}// Finish the same section and lane at the same speed, without the 3-pass clip.
function setFocusedSectionAction(show){
 const button=$id("phrase-section-btn");button.classList.toggle("hidden",!show);button.disabled=!show;
 if(show)button.textContent=`同速练完整段 · ${laneKeyLabel(Game.phraseRun.focusLane)} 轨`;
}
function playFocusedSection(){
 const run=Game.phraseRun;
 if(Game.state!=="over"||!Game.completed||!run?.focusLoop||run.focusLane<0||
  run.id!==Game.phraseId||document.hidden||audioAction)return;
 // The existing audio gate may fail, be retried, or be cancelled. No
 // setting is changed until the ordinary start transaction commits.
 beginAudioAction("focus-section");
}
// Verified meter for the actual owner's played theme only, never infer 4/4
// from the generic fallback. This doesn't observe or grade extra key presses.
const JOY_THEME_SOURCE=Object.freeze({song:"joy",phrase:"0",beatsPerBar:4,lastBeat:64});
let twoBarOffer=null,twoBarListening=null,twoBarTimer=0,twoBarComparison=null;
let requestedSolo=false,scoreNotes=[],reviewCursor=null,reviewFrame=0;
// Capture the actual playable notes, after 4K lane assignment. Do not
// infer hand placement from pitch: repeated notes alternate hands.
function drawReviewMap(p) {
  const rail=$id("beat-rail"), song=currentSong(), span=p.end-p.start;
  rail.replaceChildren();
  scoreNotes=Game.notes.filter(n=>n.lane===p.lane&&n.sourceBeat>=p.startBeat&&n.sourceBeat<p.endBeat)
    .map(n=>{
      const lost=!!(n.missed||n.holdBroken);
      const second=scoreSecondsAt(song,n.sourceBeat)-p.start;
      const dot=document.createElement("span");
      if(n.endAt>n.hitAt){
        // Hit-time units include tempo. The eight-beat ruler is always in source time.
        const tail=document.createElement("span");
        tail.className="held-length";
        tail.style.left=100*second/span+"%";
        tail.style.width=100*Math.min(span-second,(n.endAt-n.hitAt)*p.tempo)/span+"%";
        rail.append(tail);
      }
      dot.className="beat-dot"+(lost?" lost":n.reviewSaved?" saved":"");
      dot.style.left=100*second/span+"%";
      const name="第 "+(Math.floor(n.sourceBeat/4)+1)+" 小节第 "+(n.sourceBeat%4+1)+" 拍 · "+(n.reviewSaved?"胶囊补救":n.missed?"漏音":n.holdBroken?"断条":"命中")+(n.endAt>n.hitAt?" · 长按":"");
      dot.title=name;rail.append(dot);
      return {dot,name,second,pitches:[...n.pitches],duration:noteSoundDuration(n)};
    });
  $id("saved-key").hidden=!rail.querySelector(".saved");
  rail.setAttribute("aria-label",p.laneLabel+" 轨："+scoreNotes.map(n=>n.name).join("；"));
  reviewCursor=document.createElement("i");reviewCursor.className="play-marker";
  reviewCursor.hidden=true;rail.append(reviewCursor);
}
function updateReviewMap(ticket) {
  if(twoBarListening!==ticket||!reviewCursor)return;
  const elapsed=(ticket.context.currentTime-ticket.lead)*ticket.tempo;
  reviewCursor.hidden=elapsed<0;
  reviewCursor.style.left=100*clamp(elapsed/ticket.span,0,1)+"%";
  for(const n of scoreNotes)n.dot.classList.toggle("current",elapsed>=n.second&&elapsed-n.second<.19);
  reviewFrame=requestAnimationFrame(()=>updateReviewMap(ticket));
}
function resetReviewMap(){
  cancelAnimationFrame(reviewFrame);
  if(reviewCursor)reviewCursor.hidden=true;
  for(const n of scoreNotes)n.dot.classList.remove("current");
}

function alternateTwoBarTempo(tempo){
  return tempo===1?.75:tempo===.75?1:null;
}
function sameReviewSpan(a,b){
  return !!a&&!!b&&["song","phrase","lane","startBeat","endBeat","keyMode","difficulty","offset","scroll"].every(key=>a[key]===b[key]);
}
function twoBarAttempt(counts,timingErrors){
  const offsets=timingErrors.filter(Number.isFinite).sort((a,b)=>a-b),n=offsets.length;
  const median=n?Math.round((offsets[Math.floor((n-1)/2)]+offsets[Math.floor(n/2)])/2):null;
  return {miss:counts.miss,matched:n,median};
}
function twoBarAttemptLine(r){
  if(!r)return "尚未跟打";
  const timing=r.median==null?"无命中，不判断拍点":r.median===0?"卡在拍点":`命中中位${r.median<0?"偏早":"偏晚"} ${Math.abs(r.median)} ms`;
  return `MISS ${r.miss} · 命中 ${r.matched} · ${timing}`;
}
function updateTwoBarComparison(p,run){
  const block=$id("two-bar-comparison"), alt=$id("two-bar-toggle-tempo");
  const target=alternateTwoBarTempo(p.tempo);
  alt.hidden=target===null;
  if(target!==null)alt.textContent=target===1?"同一段回原速 · 100%":"同一段放慢 · 75%";
  if(!run?.reviewSpan||!sameReviewSpan(twoBarComparison?.offer,p))twoBarComparison={offer:p,attempts:new Map};
  if(run?.reviewSpan&&Game.completed)twoBarComparison.attempts.set(p.tempo,twoBarAttempt(Game.counts,Game.timingErrors));
  const attempts=twoBarComparison.attempts;
  block.hidden=!(attempts.has(.75)||attempts.has(1));
  if(!block.hidden){
    $id("two-bar-compare-75").textContent="75%："+twoBarAttemptLine(attempts.get(.75));
    $id("two-bar-compare-100").textContent="100%："+twoBarAttemptLine(attempts.get(1));
  }
}
function takeAlternateTwoBar(p){
  const tempo=alternateTwoBarTempo(p?.tempo);
  if(!twoBarMatches(p)||tempo===null)return null;
  return Object.freeze({...p,tempo});
}
const twoBarClock=s=>`${Math.floor(s/60)}:${(s%60).toFixed(1).padStart(4,"0")}`;
function suggestTwoBars(run){
  const spec=JOY_THEME_SOURCE, song=currentSong();
  if(song.id!==spec.song||run?.id!==spec.phrase||run.focusLoop||run.focusLane>=0||run.laneShift||
    run.sourceEnd-run.sourceStart<scoreSecondsAt(song,spec.lastBeat)-.01||Game.keyMode!==4)return null;
  const score=window.WORD_BEAT_SCORES?.joy;
  if(!score||score.beats!==spec.lastBeat||score.sections?.[0]?.[0]!==0||score.sections?.[1]?.[0]!==64)return null;
  const notes=Game.notes.filter(n=>Number.isFinite(n.sourceBeat)&&n.sourceBeat<spec.lastBeat);
  const counts=Array(4).fill(0);
  for(const n of notes)if(n.missed||n.holdBroken)counts[n.lane]++;
  const peak=Math.max(...counts);
  if(!peak)return null;
  const lane=counts.indexOf(peak),pairs=[];
  const holdCrosses=beat=>score.key.some(([at,len])=>len>=1.75&&at<beat&&at+len-.25>beat+1e-7);
  for(let beat=0;beat+8<=spec.lastBeat;beat+=4){
    if(holdCrosses(beat)||holdCrosses(beat+8))continue;
    const own=notes.filter(n=>n.lane===lane&&n.sourceBeat>=beat&&n.sourceBeat<beat+8);
    const lost=own.filter(n=>n.missed||n.holdBroken).length;
    if(lost)pairs.push({beat,lost,total:own.length});
  }
  pairs.sort((a,b)=>b.lost-a.lost||(b.lost/b.total-a.lost/a.total)||a.beat-b.beat);
  const best=pairs[0];
  if(!best)return null;
  const start=scoreSecondsAt(song,best.beat),end=scoreSecondsAt(song,best.beat+8);
  return Object.freeze({song:song.id,phrase:run.id,tempo:run.tempo,lane,laneLabel:laneKeyLabel(lane),
    startBeat:best.beat,endBeat:best.beat+8,start,end,
    runName:run.name,firstBar:best.beat/4+1,lastBar:best.beat/4+2,
    lost:best.lost,laneLost:peak,total:best.total,keyMode:Game.keyMode,difficulty:Game.difficulty,offset:Game.timingOffset,scroll:Game.scrollMul});
}
function twoBarMatches(p){
  return !!p&&p.song===Game.songId&&p.phrase===Game.phraseId&&p.tempo===Game.phraseTempo&&
    p.keyMode===Game.keyMode&&p.difficulty===Game.difficulty&&p.offset===Game.timingOffset&&p.scroll===Game.scrollMul;
}
function showTwoBarOffer(run){
  twoBarOffer=run?.reviewSpan || (run&&Game.completed?suggestTwoBars(run):null);
  const show=twoBarMatches(twoBarOffer),panel=$id("two-bar-actions");
  panel.hidden=!show;
  $id("over").classList.toggle("two-bar-result",show);
  if(!show)return;
  const p=twoBarOffer,pi=`${Math.round(p.tempo*100)}%`;
  $id("two-bar-title").textContent=`${p.laneLabel} 轨 · 第 ${p.firstBar}–${p.lastBar} 小节`;
  $id("two-bar-note").textContent=`原谱 ${twoBarClock(p.start)}–${twoBarClock(p.end)} · ${pi} 时 ${((p.end-p.start)/p.tempo).toFixed(1)} 秒 · 原次此轨本段 ${p.laneLost} 次失误，这两小节 ${p.lost} 次`;
  $id("two-bar-retry").textContent=run.reviewSpan?"再练这两小节":"练这两小节";
  $id("two-bar-status").textContent="只判这条轨，其他轨作伴奏。";
  drawReviewMap(p);
  updateTwoBarComparison(p,run);
  syncTwoBarListen();
  $id("two-bar-retry").focus?.({preventScroll:true});
}
function syncTwoBarListen(){
  for(const solo of [true,false]){
    const button=$id(solo?"two-bar-solo":"two-bar-listen");
    const active=twoBarListening?.solo===solo;
    button.disabled=!!twoBarListening&&!active;
    button.setAttribute("aria-pressed",String(active));
    button.textContent=active?"停止重听":(Game.muted?"开声 · ":"")+(solo?"单听 "+(twoBarOffer?.laneLabel||"本")+" 轨":"重听全谱");
  }
}
function stopTwoBarListen(message){
  if(!twoBarListening)return;
  clearTimeout(twoBarTimer);twoBarTimer=0;twoBarListening=null;resetReviewMap();
  stopVoices();requestAudioState("suspended");syncTwoBarListen();
  $id("two-bar-status").textContent=message||"已停止重听。";
}
function listenTwoBarEvents(p){
  const song=currentSong(),score=window.WORD_BEAT_SCORES.joy;
  const heard=[];
  const put=([at,len,pitches],key)=>{
    if(at<p.startBeat||at>=p.endBeat)return;
    const local=(scoreSecondsAt(song,at)-p.start)/p.tempo;
    const native=(scoreSecondsAt(song,at+len)-scoreSecondsAt(song,at));
    const sound=key?(len>=1.75?(native-.25*60/song.bpm)/p.tempo+.08:clamp((native/p.tempo)*.72,.09,.42)):clamp(native*.88,.1,3.2)/p.tempo;
    const time=Math.min(sound,(p.end-p.start)/p.tempo-local-.08);
    if(time>=.11)heard.push({at:local,duration:time,pitches:[...pitches],volume:key ? .16 : .09,kind:key?"melody":"backing"});
  };
  score.key.forEach(x=>put(x,true));score.auto.forEach(x=>put(x,false));
  return heard.sort((a,b)=>a.at-b.at);
}
function commitTwoBarListen(){
  const p=twoBarOffer;
  if(Game.state!=="over"||!twoBarMatches(p)||document.hidden){requestAudioState("suspended");return;}
  if(Game.muted)toggleMute();
  if(Game.muted)return;
  const t=Game.actx, lead=t.currentTime+.06, length=(p.end-p.start)/p.tempo;
  const ticket={end:lead+length,context:t,lead,tempo:p.tempo,span:p.end-p.start,solo:requestedSolo};
  twoBarListening=ticket;syncTwoBarListen();
  $id("two-bar-status").textContent=ticket.solo?
    "单听 "+p.laneLabel+" 轨 · 等光标经过音点，空拍不按。":"全谱示范 · 光标仍只标 "+p.laneLabel+" 轨。";
  if(ticket.solo){
    for(const note of scoreNotes){
      const at=note.second/p.tempo;
      playPianoChord(note.pitches,lead+at,Math.min(clamp(note.duration,.18,1.45),length-at),.20);
    }
  }else{
    for(const event of listenTwoBarEvents(p))playPianoChord(event.pitches,lead+event.at,event.duration,event.volume);
  }
  updateReviewMap(ticket);
  const done=()=>{
    if(twoBarListening!==ticket)return;
    if(document.hidden){stopTwoBarListen();return;}
    if(t.currentTime+0.012>=ticket.end){stopTwoBarListen("两小节重听完毕，可以跟打。");return;}
    twoBarTimer=setTimeout(done,Math.min(240,Math.max(24,1000*(ticket.end-t.currentTime))));
  };
  twoBarTimer=setTimeout(done,(length+.08)*1000);
  $id(ticket.solo?"two-bar-solo":"two-bar-listen").focus?.({preventScroll:true});
}
function selectTwoBarChart(p){
  const sourceBase=Game.phraseStartAt;
  const lo=sourceBase+p.start,hi=sourceBase+p.end;
  const source=Game.notes.filter(n=>n.sourceBeat>=p.startBeat&&n.sourceBeat<p.endBeat);
  // Exact half-open measure boundaries. Hold-splitting was excluded in the selector.
  if(!source.some(n=>n.lane===p.lane))throw RangeError("Review lane has no source notes");
  const period=60/scoreBpmAt(currentSong(),p.startBeat),pre=COUNT_IN_BEATS*period,shift=pre-lo;
  Game.notes=source.map(n=>({...n,hitAt:n.hitAt+shift,endAt:n.endAt==null?null:n.endAt+shift}));
  Game.autoEvents=Game.autoEvents.filter(n=>n.hitAt>=lo-1e-7&&n.hitAt<hi-1e-7)
    .map(n=>({...n,hitAt:n.hitAt+shift,duration:Math.min(n.duration,hi-n.hitAt)}));
  pendingNotes=null;
  Game.phraseStartAt=pre;Game.songEndAt=pre+(hi-lo);Game.bpm=60/period;
  Game.phraseRun={id:p.phrase,beat:p.startBeat,name:`第 ${p.firstBar}–${p.lastBar} 小节`,
    beatSeconds:period,shift,sourceStart:lo,sourceEnd:hi,contentStart:lo,contentEnd:hi,
    duration:hi-lo,laneShift:0,reviewSpan:p};
  Game.currentSection=p.runName;
  applyPhraseTempo();
  applyPhraseLaneFocus(p.lane);
  $id("word-bar").classList.add("hidden");
  updateHud();
  showFeedback(`${Game.phraseRun.name} · ${p.laneLabel} 轨 · 四拍预备`);
}
for(const solo of [true,false])$id(solo?"two-bar-solo":"two-bar-listen").addEventListener("click",()=>{
  requestedSolo=solo;
  if(document.hidden||Game.state!=="over"||audioAction||!twoBarMatches(twoBarOffer))return;
  pauseLiveSamples();
  if(twoBarListening)stopTwoBarListen();
  else beginAudioAction("two-bar-listen");
});
$id("two-bar-retry").addEventListener("click",()=>{
  if(document.hidden||Game.state!=="over"||audioAction||!twoBarMatches(twoBarOffer))return;
  pauseLiveSamples();
  beginAudioAction("two-bar-retry");
});

$id("two-bar-toggle-tempo").addEventListener("click",()=>{
  if(document.hidden||Game.state!=="over"||audioAction||!takeAlternateTwoBar(twoBarOffer))return;
  pauseLiveSamples();
  beginAudioAction("two-bar-alternate");
});

// Optional playback comparison. Existing compressor -> original destination
// remains untouched. This opt-in branch copies only the live app's own mix.
const liveReviewOutput=new WeakMap();
let liveReviewTicket=null,liveReviewRun=null;
const liveReviewURLs=new Map();
const liveReviewTakes=new Map();
function comparableLiveTakes(a,b){
 if(!a||!b)return null;
 if(!sameReviewSpan(a.span,b.span)||a.span.tempo!==b.span.tempo)return "段落、轨道或设置不同";
 if(a.total!==a.events.length||b.total!==b.events.length)return "按键记录不全";
 if(a.misses!==b.misses||a.events.length!==b.events.length)return "按法或漏键数不同";
 if(a.events.some((e,i)=>e.kind!==b.events[i].kind||e.beat!==b.events[i].beat))return "命中的谱点或空按顺序不同";
 if(!a.events.some(e=>e.kind==="hit"))return "两段都没录到命中声";
 if(a.events.some((e,i)=>Math.abs(e.at-b.events[i].at)>40))return "两次按键时刻相差超过 40 毫秒";
 return "";
}
function showLiveTakeComparison(){
 const flag=$id("live-review-comparison");
 const result=comparableLiveTakes(liveReviewTakes.get("a"),liveReviewTakes.get("b"));
 flag.hidden=result===null;
 flag.textContent=result===null?"":result?
   `两段可单听，暂不宜直接比混音：${result}。`:
   "同一谱段，两次按法接近，可以对比四拍、伴奏和键音。";
}
function recordLiveJudge(lane,when,note=null){
 const r=liveReviewRun,p=Game.phraseRun?.reviewSpan;
 if(!r||!p||Game.muted||lane!==p.lane||r.events.length>=64)return;
 r.events.push({kind:note?"hit":"empty",at:Math.round((when-Game.phraseStartAt)*1000),
   beat:note?note.sourceBeat:null});
}
function pauseLiveSamples(){
  for(const mix of ["a","b"])$id("live-review-player-"+mix).pause();
}
for(const mix of ["a","b"])$id("live-review-player-"+mix).addEventListener("play",()=>{
  $id("live-review-player-"+(mix==="a"?"b":"a")).pause();
  if(twoBarListening)stopTwoBarListen();
});

function liveReviewStatus(s){$id("live-review-status").textContent=s;}
function clearLiveReviewFile(mix){
  const prev=liveReviewURLs.get(mix);
  if(prev)URL.revokeObjectURL(prev);
  liveReviewURLs.delete(mix);liveReviewTakes.delete(mix);showLiveTakeComparison();
  const player=$id("live-review-player-"+mix);
  player.pause();player.removeAttribute("src");player.load();
  $id("live-review-row-"+mix).hidden=true;
}
function stopLiveReview(keep=false){
  const r=liveReviewRun;
  if(!r)return;
  liveReviewRun=null;
  r.canSave=keep&&r.realLaneKeys>0&&!document.hidden;
  if(r.canSave){
    r.take={span:r.span,events:r.events.slice(),total:r.realLaneKeys,misses:Game.counts.miss};
  }
  if(r.recorder.state!=="inactive")r.recorder.stop();
}
function beginLiveReview(p){
  stopLiveReview(false);
  const ticket=liveReviewTicket;liveReviewTicket=null;
  if(!ticket)return;
  if(p!==ticket.offer||ticket.mix!==(auditionEnabled?"b":"a")||Game.muted||!liveReviewOutput.has(Game.actx)){
    liveReviewStatus("未录制：请保持声音开启，并使用刚才选中的同一组两小节。");return;
  }
  const compressor=liveReviewOutput.get(Game.actx), parts=[];
  let output, recorder;
  const dispose=()=>{
    if(output){
      try{compressor.disconnect(output);}catch{}
      for(const track of output.stream.getTracks())track.stop();
    }
  };
  try{
    output=Game.actx.createMediaStreamDestination();compressor.connect(output);
    recorder=new MediaRecorder(output.stream);
    const run={recorder,mix:ticket.mix,realLaneKeys:0,canSave:false,span:p,events:[],label:`欢乐颂-4K-${Math.round(p.tempo*100)}pct-第${p.firstBar}-${p.lastBar}小节`};
    recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};
    recorder.onstop=()=>{
      dispose();
      if(!run.canSave||!parts.length){
        liveReviewStatus("未生成：这次没有录到可用的实际跟打操作。");return;
      }
      const mime=recorder.mimeType||parts[0].type, blob=new Blob(parts,{type:mime});
      const mix=run.mix, name=mix.toUpperCase();
      clearLiveReviewFile(mix);
      const url=URL.createObjectURL(blob);liveReviewURLs.set(mix,url);
      const link=$id("live-review-file-"+mix);
      link.href=url;
      link.download=`${run.label}-${name}.${mime.includes("mp4")?"m4a":mime.includes("ogg")?"ogg":"webm"}`;
      $id("live-review-player-"+mix).src=url;
      $id("live-review-summary-"+mix).textContent=`${name} · 第 ${p.firstBar}–${p.lastBar} 小节 · ${p.laneLabel} 轨 · ${Math.round(p.tempo*100)}% · 实键 ${run.realLaneKeys} 次`;
      $id("live-review-row-"+mix).hidden=false;
      liveReviewTakes.set(mix,run.take);showLiveTakeComparison();
      liveReviewStatus(`已保留 ${name} 的本次跟打。A / B 各留最近一次，刷新后消失。`);
    };
    recorder.onerror=()=>{liveReviewRun=null;dispose();liveReviewStatus("浏览器本次无法录音，听感未验证。");};
    recorder.start();
    liveReviewRun=run;
    liveReviewStatus("正在留样当前两小节。只录本页声音，不录麦克风。");
  }catch{
    dispose();liveReviewStatus("此浏览器无法留样，听感未验证。");
  }
}
$id("live-review-arm").addEventListener("click",()=>{
  if(Game.state!=="over"||document.hidden||typeof MediaRecorder!=="function"||typeof Game.actx?.createMediaStreamDestination!=="function")return;
  if(!twoBarMatches(twoBarOffer))return;
  if(Game.muted){liveReviewStatus("先开启声音，再为下一次练习留样。");return;}
  const mix=auditionEnabled?"b":"a";
  liveReviewTicket={offer:twoBarOffer,mix};
  liveReviewStatus(`已准备留样 ${mix.toUpperCase()}。点「练这两小节」开始。`);
});
window.addEventListener("keydown",e=>{
  const r=liveReviewRun, p=Game.phraseRun?.reviewSpan;
  if(r&&p&&e.isTrusted&&!e.repeat&&Game.state==="playing"&&!Game.muted&&
    e.code===LANE_KEYS()[p.lane]&&now()>=Game.phraseStartAt-.17&&now()<Game.songEndAt)r.realLaneKeys++;
});
window.addEventListener("pagehide",()=>{liveReviewTicket=null;stopLiveReview(false);clearLiveReviewFile("a");clearLiveReviewFile("b");});
if(typeof MediaRecorder!=="function"){
  $id("live-review-arm").disabled=true;
  liveReviewStatus("此浏览器没有可用的页面音轨录制功能。");
}

function showPhraseResult(){setFocusedSectionAction(!!Game.phraseRun.focusLoop);const e=Game.phraseRun,t=totalNotes(),n=t?Math.round((Game.counts.perfect+Game.counts.great*.7+Game.counts.good*.35)/t*100):0;$id("over-kicker").textContent=`${e.name}${phraseFocusLabel(e)}${e.laneShift?" \xB7 \u6362\u624B\u8C31":""} \xB7 ${Math.round(e.tempo*100)}% \u6BB5\u7EC3 \xB7 \u51C6\u786E\u7387 ${n}%`,$id("over-title").textContent=e.focusLoop?"\u5C0F\u53E5\u4E09\u904D\u7ED3\u675F\uFF0C\u518D\u7EC3\u6216\u56DE\u6574\u6BB5":"\u672C\u6BB5\u7ED3\u675F\uFF0C\u9009\u62E9\u518D\u7EC3\u6216\u56DE\u6574\u66F2",$id("over-stats").innerHTML=`<div><span>\u672C\u6BB5\u7EC3\u4E60\u5206</span><b>${Game.score}</b></div><div><span>\u6700\u9AD8\u8FDE\u51FB</span><b>${Game.maxCombo}</b></div><div><span>PERFECT</span><b>${Game.counts.perfect}</b></div><div><span>MISS</span><b>${Game.counts.miss}</b></div>`,$id("mastery-medal").hidden=!0,$id("result-stars").textContent="\u4E0D\u53D1\u6574\u66F2\u5956\u7AE0 \xB7 \u4E0D\u4FDD\u5B58\u6210\u7EE9",$id("result-timing").textContent=`\u539F\u8C31 ${Math.round(e.tempo*100)}% \u901F\u5EA6\uFF0C\u97F3\u9AD8\u4E0E\u6BEB\u79D2\u5224\u5B9A\u4E0D\u53D8\uFF1B\u5931\u8BEF\u4E0D\u7ED3\u675F\uFF0C\u4E0D\u4FDD\u5B58\u7EC3\u4E60\u6210\u7EE9\u3002`,$id("result-advice").textContent=failurePractice?.phase==="active"?"\u518D\u7EC3\u4F1A\u4ECE\u672C\u6BB5\u56DB\u62CD\u9884\u5907\u5F00\u59CB\uFF1B\u300C\u4ECE\u5934\u91CD\u8BD5\u539F\u6311\u6218\u300D\u6062\u590D\u539F\u66F2\u76EE\u4E0E\u8BBE\u7F6E\uFF0C\u4EE5\u6EE1\u751F\u547D\u3001\u96F6\u5206\u91CD\u65B0\u5F00\u59CB\uFF0C\u4E0D\u7EED\u63A5\u65E7\u5C40\u3002":"\u91CD\u8BD5\u4F1A\u4ECE\u672C\u6BB5\u56DB\u62CD\u9884\u5907\u5F00\u59CB\uFF1B\u56DE\u6574\u66F2\u4FDD\u7559\u539F\u66F2\u76EE\u4E0E\u6F14\u51FA\u8BBE\u7F6E\u3002";const o=phrasePracticeFeedback();o&&($id("result-timing").textContent=o.progress+"\u3002"+o.timing+" \u4EC5\u672C\u6B21\u8FDE\u7EED\u6BB5\u7EC3\u6BD4\u8F83\uFF0C\u8FD4\u56DE\u9009\u66F2\u6216\u6362\u8BBE\u7F6E\u5373\u91CD\u7F6E\uFF0C\u4E0D\u4FDD\u5B58\u3002",$id("result-advice").textContent=o.goal+" "+$id("result-advice").textContent);const s=phrasePressRecap();s&&($id("result-advice").textContent=s+" "+$id("result-advice").textContent),e.focusLoop&&($id("result-advice").textContent=phraseLoopSummary()+"\u8FD9\u53EA\u662F\u4E00\u6BB5\u5C0F\u53E5\uFF0C\u672A\u6F14\u594F\u8BE5\u6BB5\u5176\u4F59\u97F3\u7B26\uFF1B点「同速练完整段」继续当前轨道，不换曲、不提速\u3002 "+$id("result-advice").textContent);const {next:r,skipped:skip,label:track,switchTrack:all}=phraseContinuation();
 if(skip>0)$id("result-advice").textContent=(all?`后续乐段没有 ${track} 轨音符。可重练本段，或明确选择改练全轨。`:r?`接着练 ${track} 轨会跳过 ${skip} 个没有该轨音符的乐段，直接到「${r.name}」。`:`后续乐段没有 ${track} 轨音符。可重练本段，或回整曲。`)+" "+$id("result-advice").textContent;
 $id("phrase-next-btn").classList.toggle("hidden",!r),$id("phrase-next-btn").disabled=!r,$id("phrase-next-btn").textContent=r?(all?`改练全轨 · ${r.name}`:skip?`同速练 ${r.name} · ${track} 轨（跳过 ${skip} 段）`:`同速练下一段 · ${r.name}`):"\u5DF2\u5230\u6700\u540E\u4E00\u6BB5",$id("phrase-full-btn").textContent=failurePractice?.phase==="active"?"\u4ECE\u5934\u91CD\u8BD5\u539F\u6311\u6218":"\u4ECE\u5934\u56DE\u6574\u66F2",$id("retry-btn").textContent=`\u6309 ${Math.round(e.tempo*100)}% \u518D\u7EC3`,$id("phrase-slower-btn").classList.toggle("hidden",e.tempo<=.5),$id("phrase-slower-btn").disabled=e.tempo<=.5,$id("phrase-slower-btn").textContent=e.tempo===1?"\u964D\u5230 75% \u518D\u7EC3":"\u964D\u5230 50% \u518D\u7EC3",$id("phrase-faster-btn").classList.toggle("hidden",e.tempo>=1),$id("phrase-faster-btn").textContent=e.tempo===.5?"\u63D0\u5230 75% \u518D\u7EC3":"\u56DE 100% \u539F\u901F\u7EC3",$id("practice-retry").classList.add("hidden"),$id("phrase-full-btn").classList.remove("hidden"),$id("retry-btn").focus?.({preventScroll:!0});
 if(e.reviewSpan){
   $id("retry-btn").textContent="同速重练完整主题";
   for(const id of ["phrase-next-btn","phrase-faster-btn","phrase-slower-btn"])$id(id).classList.add("hidden");
   $id("result-advice").textContent="这两小节不计纪录。慢速找到按键节奏后，可在同一轨回原速试一次。";
 }
 showTwoBarOffer(e);
}function returnToWholeSong(){Game.phraseRun&&(clearFailurePractice(),Game.phraseId="",Game.phraseRun=null,syncPhraseMenu(),startGame())}let audioAction=null,audioActionSerial=0;const audioInert=new Map;let audioReturnFocus=null;function hideAudioGate(){$id("audio-gate").classList.add("hidden");for(const[e,t]of audioInert)e.inert=t;audioInert.clear(),audioReturnFocus?.focus?.({preventScroll:!0}),audioReturnFocus=null}function cancelAudioAction(){nextPhraseOrigin!==null&&(Game.phraseId=nextPhraseOrigin.id,Game.phraseTempo=nextPhraseOrigin.tempo,nextPhraseOrigin=null,syncPhraseMenu()),slowerRetryOrigin!==null&&(Game.phraseTempo=slowerRetryOrigin,slowerRetryOrigin=null,syncPhraseMenu()),audioAction&&(audioAction=null,audioActionSerial++,hideAudioGate(),requestAudioState("suspended"))}function audioGateStatus(e){$id("audio-gate-status").textContent=e}function beginAudioAction(e){if(e!=="two-bar-listen")stopTwoBarListen();const t={id:++audioActionSerial,kind:e,context:null,watched:null};if(audioAction=t,!audioInert.size){audioReturnFocus=document.activeElement;for(const n of wrap.children)n!==$id("audio-gate")&&(audioInert.set(n,!!n.inert),n.inert=!0)}$id("audio-gate").classList.remove("hidden"),$id("audio-gate-title").textContent=e==="resume"?"\u7B49\u5F85\u58F0\u97F3\u6062\u590D":"\u51C6\u5907\u58F0\u97F3",audioGateStatus("\u4E50\u8C31\u5C1A\u672A\u8BA1\u65F6\u3002\u82E5\u6CA1\u6709\u5F00\u59CB\uFF0C\u8BF7\u70B9\u300C\u91CD\u8BD5\u58F0\u97F3\u300D\uFF0C\u4E5F\u53EF\u8FD4\u56DE\u9009\u66F2\u3002"),$id("audio-retry").focus?.({preventScroll:!0});try{if(e==="resume"&&(!Game.actx||Game.actx.state==="closed"))throw new Error("audio-closed");t.context=ensureAudioClock()}catch(n){audioGateStatus(n.message==="audio-closed"?"\u58F0\u97F3\u8BBE\u5907\u5DF2\u5173\u95ED\uFF0C\u8FD9\u4E00\u5C40\u65E0\u6CD5\u7EE7\u7EED\u3002\u8BF7\u8FD4\u56DE\u9009\u66F2\u91CD\u65B0\u5F00\u59CB\u3002":"\u58F0\u97F3\u6682\u4E0D\u53EF\u7528\uFF0C\u4E50\u8C31\u6CA1\u6709\u5F00\u59CB\u3002\u8BF7\u91CD\u8BD5\u58F0\u97F3\uFF0C\u6216\u8FD4\u56DE\u9009\u66F2\u540E\u68C0\u67E5\u6D4F\u89C8\u5668\u58F0\u97F3\u8BBE\u7F6E\u3002");return}checkAudioAction(t)}function checkAudioAction(e){if(audioAction!==e||e.id!==audioActionSerial)return;if(document.hidden){cancelAudioAction();return}const t=e.context;if(t!==Game.actx){cancelAudioAction();return}const n=audioTransports.get(t)?.pending;if(t.state==="running"&&n?.desired!=="suspended"){audioAction=null,hideAudioGate(),e.kind==="two-bar-listen"?commitTwoBarListen():e.kind!=="resume"?commitStartGame(e.kind):(Game.audioStart+=t.currentTime-Game.pauseStartedAt,Game.regripUntil=judgeNow()+.5,Game.state="playing",$id("paused").classList.add("hidden"),ensureLoop());return}n?.promise&&e.watched!==n.promise?(e.watched=n.promise,n.promise.then(()=>checkAudioAction(e))):audioGateStatus("\u58F0\u97F3\u5C1A\u672A\u5C31\u7EEA\uFF0C\u4E50\u8C31\u6CA1\u6709\u5F00\u59CB\u8BA1\u65F6\u3002\u8BF7\u70B9\u300C\u91CD\u8BD5\u58F0\u97F3\u300D\uFF0C\u6216\u8FD4\u56DE\u9009\u66F2\u3002")}$id("audio-retry").addEventListener("click",()=>{audioAction&&beginAudioAction(audioAction.kind)}),$id("audio-menu").addEventListener("click",backToMenu);function startGame(){pauseLiveSamples();if(Game.state==="menu"&&isMenuEmptyFocus()){syncPhraseLaneNoteCount();return}beginAudioAction("start")}function commitStartGame(kind){
 const alternate=kind==="two-bar-alternate";
 const clip=kind==="two-bar-retry"||alternate?twoBarOffer:kind==="pause-retry"?Game.phraseRun?.reviewSpan:null;
 let review=alternate?takeAlternateTwoBar(clip):twoBarMatches(clip)?clip:null;
 if(alternate){
   if(!review||Game.state!=="over"){requestAudioState("suspended");return;}
   Game.phraseTempo=review.tempo;$id("phrase-tempo").value=String(review.tempo);
   if(liveReviewTicket){liveReviewTicket=null;liveReviewStatus("已换速度，未启动旧留样。练完后可为这个速度留样。");}
 }
 if(!review)twoBarComparison=null;
 twoBarOffer=null;$id("two-bar-actions").hidden=true;$id("over").classList.remove("two-bar-result");

 if(kind==="focus-section")$id("phrase-focus-loop").checked=false;
 if(kind==="next-phrase-all"){$id("phrase-focus-lane").value="-1";syncPhraseLoopOption();}
 setFocusedSectionAction(false);
 nextPhraseOrigin=null,slowerRetryOrigin=null;const e=failurePractice?.phase==="active"&&sameChallengeSettings(failurePractice.origin)&&Game.phraseId===failurePractice.phraseId;e||clearFailurePractice();const t=phraseChoices().find(n=>n.id===Game.phraseId&&n.playable);e&&!t&&(clearFailurePractice(),syncPhraseMenu()),challengeSettings=!t&&Game.phraseId===""&&Game.session==="song"?captureChallengeSettings():null,Game.phraseRun=null,$id("failure-phrase").classList.add("hidden"),$id("over-record").classList.add("hidden"),$id("phrase-next-btn").classList.add("hidden"),$id("phrase-next-btn").disabled=!0,$id("phrase-full-btn").classList.add("hidden"),$id("phrase-faster-btn").classList.add("hidden"),$id("phrase-slower-btn").classList.add("hidden"),$id("phrase-slower-btn").disabled=!0,stopVoices(),sfxCtx=Game.actx,LANES=Game.keyMode||7,Game.scrollMul=Game.scrollMul||1.25,Game.score=0,Game.lives=100,Game.combo=0,Game.maxCombo=0,Game.comboAt=-1/0,Game.capsules=0,Game.timingErrors=[],Game.laneMistakes.fill(0),Game.completed=!1,Game.particles.length=Game.floaters.length=Game.pulses.length=0,Game.counts={perfect:0,great:0,good:0,miss:0},Game.level=1,Game.wordsDone=0,Game.time=0,Game.section=0,Game.currentSection="",Game.flashLane.fill(0),Game.heldLane.fill(0),Game.judgement=null,Game.activeHolds.fill(null),keyboardLanes.clear(),pointerLanes.clear(),Game.state="playing",$id("menu").classList.add("hidden"),$id("over").classList.add("hidden"),$id("paused").classList.add("hidden"),$id("word-bar").classList.remove("hidden"),buildChart(),review?selectTwoBarChart(review):t&&selectPhraseChart(t),review?(activePhraseProgress=null):beginPhraseProgress(),Game.audioStart=Game.actx.currentTime+.45,Game.backingStep=0,Game.autoIndex=0,ensureLoop();beginLiveReview(kind==="two-bar-retry"?review:null);if(kind==="pause-retry"||kind==="two-bar-retry"||alternate)canvas.focus?.({preventScroll:true});}function nextChart(){Game.level++,Game.section++,Game.wordsDone++;const e=500+Game.maxCombo*10;Game.score+=e,Game.lives=Math.min(100,Game.lives+12),updateHud(),buildChart(!1,!0),floatText("+"+e+" \u8FDE\u7EED!",W/2,H*.3,"#fde68a")}function now(){return Game.actx?Game.actx.currentTime-Game.audioStart:0}function judgeNow(){return now()-Game.timingOffset}function capsuleSound(e){if(!sfxCtx||Game.muted)return;const t=sfxCtx.currentTime;playTone(e?783.99:523.25,t,.18,.05,"sine"),playTone(e?1046.5:659.25,t+.04,.22,.035,"triangle")}function advanceCombo(){Game.combo++,Game.maxCombo=Math.max(Game.maxCombo,Game.combo),Game.comboAt=Game.time,Game.combo%CAPSULE_COMBO===0&&Game.capsules<CAPSULE_MAX&&(Game.capsules++,capsuleSound(!0),floatText("\u{1F48A} CAPSULE +1",W/2,H*.24,"#67e8f9"),showFeedback(`${Game.combo} \u8FDE\u51FB \xB7 \u5BB9\u9519\u80F6\u56CA +1`))}let pendingNotes=null,pendingIndex=0;function firstPendingIndex(){for(pendingNotes!==Game.notes&&(pendingNotes=Game.notes,pendingIndex=0);pendingIndex<Game.notes.length&&Game.notes[pendingIndex].judged;)pendingIndex++;return pendingIndex}function firstPendingNote(){return Game.notes[firstPendingIndex()]}function*visibleNotes(e,t){const n=e-.2,o=e+(HIT_Y-15)/t;for(const i of Game.activeHolds)i?.holding&&i.hitAt<n&&(yield i);let s=0,r=Game.notes.length;for(;s<r;){const i=s+r>>>1;Game.notes[i].hitAt<n?s=i+1:r=i}for(let i=s;i<Game.notes.length;i++){const c=Game.notes[i];if(c.hitAt>o)break;yield c}}function recordPhrasePressError(e,t){const n=Game.phraseRun;if(!n||Game.state!=="playing"||!t||!["early","late","lane"].includes(e))return;const o=n.pressErrors||={early:0,late:0,lane:0,seen:new WeakMap},s=o.seen.get(t)||new Set;s.has(e)||(s.add(e),o.seen.set(t,s),o[e]++)}function phrasePressRecap(){const e=Game.phraseRun;if(!e||Game.state!=="over"||!Game.completed)return"";const t=e.pressErrors;if(!t||!(t.early+t.late+t.lane))return"";const n=Math.max(t.early,t.late,t.lane),o=["early","late","lane"].filter(r=>t[r]===n),s=o.length>1?"\u4E0B\u4E00\u904D\u53EA\u6311\u4E00\u79CD\u9519\u8BEF\u6765\u51CF\u5C11\uFF0C\u4FDD\u6301\u5F53\u524D\u901F\u5EA6\u3002":{early:"\u4E0B\u4E00\u904D\u5148\u5C11\u4E00\u6B21\u62A2\u6309\uFF1A\u7B49\u97F3\u7B26\u5E95\u8FB9\u5230\u5224\u5B9A\u7EBF\u518D\u843D\u952E\u3002",late:"\u4E0B\u4E00\u904D\u5148\u5C11\u4E00\u6B21\u8FDF\u6309\uFF1A\u63D0\u524D\u770B\u4E0B\u4E00\u4E2A\u97F3\u7B26\uFF0C\u843D\u7EBF\u5C31\u6309\u3002",lane:"\u4E0B\u4E00\u904D\u5148\u5C11\u4E00\u6B21\u9519\u8F68\uFF1A\u5148\u770B\u6E05\u8F68\u9053\u5BF9\u5E94\u7684\u952E\uFF0C\u518D\u8DDF\u8282\u62CD\u3002"}[o[0]];return`\u7A7A\u6309\u590D\u76D8\uFF1A\u8FC7\u65E9 ${t.early} \xB7 \u8FC7\u665A ${t.late} \xB7 \u9519\u8F68 ${t.lane}\u3002\u540C\u4E00\u97F3\u7B26\u540C\u7C7B\u53EA\u8BB0\u4E00\u6B21\uFF0C\u53EF\u4E0E MISS \u91CD\u5408\u3002${s}`}function coachUnmatchedPress(e,t,n){if(!Game.phraseRun||Game.state!=="playing")return;const o=Game.notes.filter(u=>(!u.judged||u.missed)&&Math.abs(u.hitAt-t)<=.45),s=o.filter(u=>u.lane===e).sort((u,f)=>Math.abs(u.hitAt-t)-Math.abs(f.hitAt-t))[0],r=o.filter(u=>!u.judged&&Math.abs(u.hitAt-t)<=n.good).sort((u,f)=>Math.abs(u.hitAt-t)-Math.abs(f.hitAt-t))[0];let i,c,a,l;if(r&&r.lane!==e&&(!s||Math.abs(s.hitAt-t)>n.good))a="lane",l=r,i="\u6362\u4E00\u4E2A\u952E",c=`\u8FD9\u4E00\u62CD\u6309 ${laneKeyLabel(r.lane)} \xB7 \u4F60\u6309\u4E86 ${laneKeyLabel(e)}`;else if(s){const u=Math.round((t-s.hitAt)*1e3);a=u<0?"early":"late",l=s,i=u<0?"\u7B49\u5230\u5224\u5B9A\u7EBF":"\u4E0B\u4E00\u62CD\u63D0\u524D\u4E00\u70B9",c=`${laneKeyLabel(e)} \xB7 ${u<0?"\u65E9":"\u665A"}\u4E86 ${Math.abs(u)}ms \xB7 \u672A\u547D\u4E2D`}else return;recordPhrasePressError(a,l),Game.judgement={text:i,timing:c,color:"#fbbf24",until:Game.time+.8}}function judgeHit(e){if(e==null||e<0||e>=LANES||(Game.flashLane[e]=1,Game.state!=="playing"))return;const t=judgeNow(),n=judgeWindows();let o=null,s=1/0;for(let u=firstPendingIndex();u<Game.notes.length;u++){const f=Game.notes[u];if(f.hitAt>t+.3)break;if(f.judged||f.lane!==e)continue;const g=Math.abs(f.hitAt-t);g<s&&(s=g,o=f)}if(!o||s>n.good){recordLiveJudge(e,t),coachUnmatchedPress(e,t,n),tapSound(!1,e);return}const r=Game.activeHolds[e];if(o.endAt&&r){if(t<r.endAt-.035){recordLiveJudge(e,t);tapSound(!1,e);return}completeHold(e)}o.judged=!0;recordLiveJudge(e,t,o);const i=Math.round((t-o.hitAt)*1e3);Game.timingErrors.push(i),Game.timingErrors.length>256&&Game.timingErrors.shift();let c,a;s<=n.perfect?(c="PERFECT",a=300,Game.counts.perfect++):s<=n.great?(c="GREAT",a=200,Game.counts.great++):(c="GOOD",a=100,Game.counts.good++),Game.judgement={text:c,color:c==="PERFECT"?O2_GOLD:c==="GREAT"?"#86efac":O2_BLUE,timing:Math.abs(i)<=2?"JUST 0ms":`${i<0?"EARLY":"LATE"} ${i>0?"+":""}${i}ms`,until:Game.time+.48},advanceCombo();const l=1+Math.min(1,Game.combo/50);Game.score+=Math.round(a*l),Game.lives=Math.min(100,Game.lives+(c==="PERFECT"?2:c==="GREAT"?1:0)),Game.bgPulse=Math.min(1,Game.bgPulse+.18),Game.pulses.push({lane:e,t:Game.time,color:LANE_COLORS()[e]}),floatText(c,laneX(e)+laneW()/2,HIT_Y-46,c==="PERFECT"?"#fde68a":c==="GREAT"?"#86efac":"#93c5fd"),burst(laneX(e)+laneW()/2,HIT_Y,LANE_COLORS()[e],c==="PERFECT"?10:6),o.endAt&&(o.holding=!0,Game.activeHolds[e]=o),tapSound(c!=="GOOD",e,noteSoundDuration(o),o),o.isLetter&&o.index===Game.word.progress&&(Game.word.progress++,Game.score+=80,updateHud(),Game.word.progress>=Game.word.en.length&&!Game.word.complete&&(Game.word.complete=!0,Game.score+=200,floatText(`${Game.word.en} \xB7 +200`,W/2,H*.22,"#fde68a"))),updateHud()}function breakHold(e,t="interrupted"){const n=Game.activeHolds[e];n&&(n.holding=!1,n.holdBroken=!0,Game.activeHolds[e]=null,Game.combo=0,Game.lives-=6,Game.counts.miss++,Game.laneMistakes[e]++,Game.judgement={text:`${laneKeyLabel(e)} \xB7 \u65AD\u6761`,timing:`\u7B2C ${e+1} \u8F68 \xB7 ${t==="resume-expired"?"\u6062\u590D\u540E\u672A\u7EED\u6309":"\u5C3E\u7AEF\u524D\u4E2D\u65AD"}`,style:"hold-break",color:"#ff6688",until:Game.time+.52},missSound(),updateHud(),Game.lives<=0&&Game.session!=="practice"&&!Game.phraseRun?gameOver():Game.lives=Math.max(1,Game.lives))}function completeHold(e){const t=Game.activeHolds[e];t&&(t.regrip=!1,t.holding=!1,t.holdComplete=!0,Game.activeHolds[e]=null,Game.score+=120,Game.bgPulse=Math.min(1,Game.bgPulse+.24),burst(laneX(e)+laneW()/2,HIT_Y-4,LANE_COLORS()[e],12),floatText("HOLD +120",laneX(e)+laneW()/2,HIT_Y-58,"#fde68a"),updateHud())}function updateHolds(){if(Game.state!=="playing")return;const e=judgeNow();for(let t=0;t<LANES;t++){const n=Game.activeHolds[t];if(n){if(n.regrip){if(!Game.heldLane[t]){if(e<Game.regripUntil)continue;breakHold(t,"resume-expired");continue}e>=Game.regripUntil&&(n.regrip=!1)}e>=n.endAt-.035?completeHold(t):Game.heldLane[t]||breakHold(t)}}}function scanMisses(){if(Game.state!=="playing")return;const e=judgeNow(),t=judgeWindows();let n=!1;for(let s=firstPendingIndex();s<Game.notes.length;s++){const r=Game.notes[s];if(!r.judged)if(r.hitAt<e-t.good){if(r.judged=!0,n=!0,Game.capsules>0){r.reviewSaved=true;Game.capsules--,Game.counts.good++,advanceCombo(),Game.score+=Math.round(100*(1+Math.min(1,Game.combo/50))),Game.judgement={text:"CAPSULE SAVE",timing:"MISS \u2192 GOOD",color:"#67e8f9",until:Game.time+.52},capsuleSound(!1),floatText("\u{1F48A} MISS \u2192 GOOD",laneX(r.lane)+laneW()/2,HIT_Y-58,"#67e8f9");continue}if(r.missed=!0,Game.counts.miss++,Game.laneMistakes[r.lane]++,Game.combo=0,Game.lives-=r.isLetter?8:4,Game.judgement={text:"MISS",color:"#ff6688",until:Game.time+.42},missSound(),Game.lives<=0&&Game.session!=="practice"&&!Game.phraseRun){gameOver();return}Game.lives=Math.max(1,Game.lives)}else break}if(n&&updateHud(),n&&Game.notes.length>240&&(Game.notes=Game.notes.filter(s=>!s.judged||s.hitAt>e-2)),!!!firstPendingNote()&&(Game.phraseRun?now():e)>Game.songEndAt){if(Game.phraseRun||Game.session!=="endless"){Game.completed=!0,gameOver();return}Game.word.progress<Game.word.en.length?(buildChart(!0,!0),showFeedback(`\u8FD8\u5DEE ${Game.word.en.length-Game.word.progress} \u4E2A\u5B57\u6BCD \xB7 \u7EE7\u7EED!`)):nextChart()}}function gameOver(){if(Game.state!=="playing")return;stopLiveReview(true);const e=Game.session==="song"&&!Game.phraseRun&&Game.phraseId===""&&!Game.completed&&Game.lives<=0;if(e&&freezeFailurePractice(),Game.state="over",Game.lives=Math.max(0,Game.lives),stopVoices(),Game.heldLane.fill(0),keyboardLanes.clear(),pointerLanes.clear(),requestAudioState("suspended"),Game.activeHolds.fill(null),$id("word-bar").classList.add("hidden"),$id("over").classList.remove("hidden"),$id("over").scrollTop=0,$id("failure-phrase").classList.add("hidden"),$id("over-record").classList.add("hidden"),Game.phraseRun){showPhraseResult();return}const t=`qa-wordbeat-lane-continuity-20261120-r1-highscore-${Game.songId}-${Game.keyMode}-${Game.difficulty}-${Game.session}`;let n=0,o=0,s=!1,r=!1;try{n=Number(qaMemory.getItem(t)||0),o=n,s=Game.score>n,r=Number.isFinite(n)&&n>=0,Game.score>n&&(n=Game.score,qaMemory.setItem(t,String(Game.score)))}catch{}const i=totalNotes(),c=i?Math.round((Game.counts.perfect+Game.counts.great*.7+Game.counts.good*.35)/i*100):0,a={song:"\u4E00\u66F2\u6311\u6218",practice:"\u5B8C\u6574\u7EC3\u4E60",endless:"\u8FDE\u7EED\u5DE1\u6F14"}[Game.session];$id("over-kicker").textContent=`\u7B2C${Game.level}\u8C31 \xB7 ${a} \xB7 BPM ${Game.bpm} \xB7 \u51C6\u786E\u7387 ${safe(c,0)}%`,$id("over-title").textContent=e?"\u672C\u66F2\u672A\u5B8C\u6210 \xB7 \u751F\u547D\u8017\u5C3D":Game.completed?"\u5B8C\u6574\u6F14\u51FA\uFF0C\u843D\u4E0B\u6700\u540E\u4E00\u62CD":Game.score>=n?"\u7559\u4E0B\u4E86\u65B0\u7684\u7EAA\u5F55":"\u518D\u6765\u4E00\u6B21\uFF0C\u4F1A\u66F4\u4ECE\u5BB9",e&&($id("over-record").textContent=r?s?`\u5237\u65B0\u672C\u6A21\u5F0F\u7EAA\u5F55 \xB7 ${safe(Game.score,0)} \u5206\uFF08\u539F\u7EAA\u5F55 ${safe(o,0)} \u5206\uFF09`:`\u672C\u5C40 ${safe(Game.score,0)} \u5206 \xB7 \u672C\u6A21\u5F0F\u6700\u9AD8 ${safe(n,0)} \u5206`:`\u672C\u5C40 ${safe(Game.score,0)} \u5206 \xB7 \u6700\u9AD8\u7EAA\u5F55\u6682\u4E0D\u53EF\u8BFB\u53D6`,$id("over-record").classList.remove("hidden"),failurePractice?.phase==="offered"&&($id("failure-phrase-btn").textContent=`\u7EC3\u521A\u624D\u6240\u5728\u6BB5 \xB7 ${failurePractice.name} \xB7 ${formatDuration(failurePractice.duration)}`,$id("failure-phrase").classList.remove("hidden"))),$id("over-stats").innerHTML=`<div><span>\u672C\u5C40\u5F97\u5206</span><b>${safe(Game.score,0)}</b></div><div><span>\u6700\u9AD8\u8FDE\u51FB</span><b>${safe(Game.maxCombo,0)}</b></div><div><span>PERFECT</span><b>${safe(Game.counts.perfect,0)}</b></div><div><span>MISS</span><b>${safe(Game.counts.miss,0)}</b></div>`;const l=performanceRecap();$id("mastery-medal").hidden=l.stars===0,$id("mastery-medal").src=`../../qa-wordbeat-phase-readability-20261117-r1/shared/mobile-art/medal-${["bronze","bronze","silver","gold"][l.stars]}.webp`,$id("mastery-medal").alt=`${l.stars} \u661F\u5B8C\u6210\u5956\u7AE0`,$id("result-stars").textContent="\u2605".repeat(l.stars)+"\u2606".repeat(3-l.stars),$id("result-advice").textContent=l.advice,$id("result-timing").textContent=l.samples>=12?`\u6700\u8FD1 ${l.samples} \u6B21\u547D\u4E2D \xB7 ${l.bias>0?"\u504F\u665A":"\u504F\u65E9"}\u4E2D\u4F4D\u6570 ${Math.abs(l.bias)} ms`:"\u518D\u591A\u6F14\u594F\u51E0\u62CD\uFF0C\u5C31\u80FD\u770B\u5230\u7A33\u5B9A\u7684\u65F6\u5DEE\u5206\u6790",$id("retry-btn").textContent=Game.completed?"\u540C\u66F2\u518D\u594F":"\u518D\u8BD5\u8FD9\u9996\u66F2\u76EE",$id("practice-retry").classList.toggle("hidden",Game.completed||Game.session==="practice");try{const u=`qa-wordbeat-lane-continuity-20261120-r1-mastery-${Game.songId}-${Game.keyMode}-${Game.difficulty}-${Game.session}`;qaMemory.setItem(u,String(Math.max(Math.max(0,Math.min(3,Number(qaMemory.getItem(u))||0)),l.stars)))}catch{}$id("retry-btn").focus?.({preventScroll:!0})}function performanceRecap(){const e=totalNotes(),t=e?(Game.counts.perfect+Game.counts.great*.7+Game.counts.good*.35)/e*100:0,n=Game.timingErrors.filter(Number.isFinite).slice().sort((a,l)=>a-l),o=n.length?n[Math.floor(n.length/2)]:0,s=n.map(a=>Math.abs(a-o)).sort((a,l)=>a-l),r=s[Math.floor(s.length/2)]||0,i=Game.completed?1+ +(t>=85)+ +(t>=95):0;let c="\u5148\u7528 4K \u4E0E\u5BBD\u5224\u5B9A\uFF0C\u76EF\u4F4F\u53D1\u5149\u5224\u5B9A\u7EBF\uFF1B\u957F\u6761\u9700\u8981\u4E00\u76F4\u6309\u5230\u5C3E\u7AEF\u3002";if(n.length>=12&&r<65&&Math.abs(o)>25)c=`\u4F60\u8FD9\u6B21\u7A33\u5B9A${o>0?"\u504F\u665A":"\u504F\u65E9"}\u3002\u5728\u9009\u66F2\u9875\u628A\u8282\u62CD\u6821\u51C6\u5C1D\u8BD5\u8C03\u5230 ${Math.round(clamp(Game.timingOffset*1e3+o,-200,200))} ms\uFF0C\u518D\u542C\u4E00\u8F6E\u786E\u8BA4\u3002`;else if(Game.laneMistakes.some(Boolean)){const a=Game.laneMistakes.indexOf(Math.max(...Game.laneMistakes)),l=Game.session==="practice"?Game.completed?"\u5DF2\u5B8C\u6210\u6574\u66F2\u7EC3\u4E60\u3002\u9009\u62E9\u300C\u540C\u66F2\u518D\u594F\u300D\uFF0C\u7EE7\u7EED\u7EC3\u7A33\u8FD9\u4E00\u8F68\u4E0E\u957F\u6761\u3002":"\u7EE7\u7EED\u7EC3\u4E60\u8FD9\u9996\u66F2\u76EE\uFF0C\u5148\u7EC3\u7A33\u8FD9\u4E00\u8F68\u4E0E\u957F\u6761\u3002":Game.completed?"\u5DF2\u5B8C\u6210\u6574\u66F2\u3002\u53EF\u5728\u9009\u66F2\u9875\u5207\u6362\u300C\u5B8C\u6574\u7EC3\u4E60\u300D\uFF0C\u7EE7\u7EED\u7EC3\u7A33\u8FD9\u4E00\u8F68\u4E0E\u957F\u6761\u3002":"\u8BD5\u8BD5\u300C\u5B8C\u6574\u7EC3\u4E60\u300D\uFF0C\u5148\u7EC3\u7A33\u8FD9\u4E00\u8F68\u4E0E\u957F\u6761\u3002";c=`\u7B2C ${a+1} \u8F68\uFF08${laneKeyLabel(a)}\uFF09\u5931\u8BEF\u6700\u591A\uFF08${Game.laneMistakes[a]} \u6B21\uFF09\u3002${l}`}else t>=95&&e>=12&&(c="\u8282\u62CD\u975E\u5E38\u7A33\u5B9A\u3002\u4E0B\u4E00\u6B21\u53EF\u4EE5\u589E\u52A0\u952E\u6570\uFF0C\u6216\u9009\u9AD8\u4E00\u7EA7\u5BC6\u5EA6\u7684\u66F2\u76EE\u6311\u6218\u5168\u8FDE\u3002");return{accuracy:t,stars:i,bias:o,samples:n.length,advice:c}}function totalNotes(){return Game.counts.perfect+Game.counts.great+Game.counts.good+Game.counts.miss}const keyboardLanes=new Set;window.addEventListener("keydown",e=>{if(audioAction){if(e.code==="Escape"&&!e.repeat&&(e.preventDefault(),backToMenu()),e.code==="Tab"){e.preventDefault();const n=$id("audio-retry"),o=$id("audio-menu");(document.activeElement===n?o:n).focus?.()}return}if(e.isComposing||e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target?.tagName)||e.target?.isContentEditable)return;const t=LANE_KEYS().indexOf(e.code);if(t>=0){if(Game.state!=="playing"&&Game.state!=="paused")return;e.preventDefault(),!e.repeat&&!keyboardLanes.has(t)&&(pressLane(t),(Game.state==="playing"||Game.state==="paused")&&keyboardLanes.add(t));return}e.repeat||((e.code==="KeyP"||e.code==="Escape")&&togglePause(),e.code==="KeyM"&&toggleMute(),e.code==="Enter"&&!e.target?.closest?.("button, a, summary")&&(Game.state==="menu"||Game.state==="over")&&startGame())}),window.addEventListener("keyup",e=>{const t=LANE_KEYS().indexOf(e.code);t>=0&&(keyboardLanes.delete(t),releaseLane(t))});const pointerLanes=new Map;canvas.addEventListener("pointerdown",e=>{if(Game.state!=="playing"||e.button!=null&&e.button!==0||pointerLanes.has(e.pointerId))return;e.preventDefault();const t=canvas.getBoundingClientRect(),n=(e.clientX-t.left)*W/t.width,o=clamp(Math.floor((n-20)/((W-40)/LANES)),0,LANES-1);if(pressLane(o),Game.state==="playing"){pointerLanes.set(e.pointerId,o);try{canvas.setPointerCapture?.(e.pointerId)}catch{}}});function pressLane(e){const t=Game.activeHolds[e];Game.state==="playing"&&t?.regrip&&!Game.heldLane[e]&&judgeNow()>=Game.regripUntil&&breakHold(e,"resume-expired"),!(Game.state!=="playing"&&Game.state!=="paused")&&(Game.heldLane[e]=1,Game.state==="playing"&&judgeHit(e))}function releasePointer(e){const t=pointerLanes.get(e.pointerId);pointerLanes.delete(e.pointerId),t!=null&&releaseLane(t)}function releaseLane(e){if(keyboardLanes.has(e))return;for(const n of pointerLanes.values())if(n===e)return;if(!Game.heldLane[e])return;Game.heldLane[e]=0;const t=Game.activeHolds[e];if(Game.state==="playing"&&t){const n=judgeNow();n>=t.endAt-.035?completeHold(e):t.regrip&&n<Game.regripUntil||breakHold(e)}}canvas.addEventListener("pointerup",releasePointer),canvas.addEventListener("pointercancel",releasePointer),canvas.addEventListener("lostpointercapture",releasePointer);function syncPausedHolds(){
 const keys=Game.activeHolds.slice(0,LANES).flatMap((hold,lane)=>hold?[laneKeyLabel(lane)]:[]);
 const card=$id("pause-hold-cue");
 $id("pause-hold-keys").textContent=keys.join(" ＋ ");
 card.hidden=keys.length===0;
}
// This explicit pause exit only exists inside an already-selected ordinary phrase.
function canRetryPausedPhrase(){
 return Game.state==="paused" && !!Game.phraseRun && Game.phraseId===Game.phraseRun.id && failurePractice?.phase!=="active";
}
function retryPausedPhrase(){
 if(audioAction || document.hidden || !canRetryPausedPhrase())return;
 beginAudioAction("pause-retry");
}
$id("pause-phrase-retry").addEventListener("click",retryPausedPhrase);
function togglePause(){if(Game.state==="playing")stopLiveReview(false);if(!(audioAction||!Game.actx))if(Game.state==="playing"){Game.state="paused";for(const e of Game.activeHolds)e&&(e.regrip=!0);Game.pauseStartedAt=Game.actx.currentTime,requestAudioState("suspended"),syncPausedHolds(),$id("pause-phrase-retry").hidden=!canRetryPausedPhrase(),$id("paused").classList.remove("hidden")}else Game.state==="paused"&&beginAudioAction("resume")}function backToMenu(){twoBarComparison=null;liveReviewTicket=null;stopLiveReview(false);stopTwoBarListen();twoBarOffer=null;resetPhraseProgress(),cancelAudioAction(),clearFailurePractice(),Game.phraseRun=null,syncPhraseMenu(),stopVoices(),Game.state="menu",Game.heldLane.fill(0),keyboardLanes.clear(),pointerLanes.clear(),requestAudioState("suspended"),Game.activeHolds.fill(null),$id("paused").classList.add("hidden"),$id("over").classList.add("hidden"),$id("word-bar").classList.add("hidden"),$id("menu").classList.remove("hidden"),render()}function burst(e,t,n,o){for(let s=0;s<o;s++)Game.particles.push({x:e,y:t,vx:rand(-140,140),vy:rand(-180,30),life:rand(.2,.5),color:n,size:rand(2,4.5)});Game.particles.length>180&&Game.particles.splice(0,Game.particles.length-180)}function floatText(e,t,n,o){Game.floaters.push({text:safe(e),x:t,y:n,color:o,life:.7}),Game.floaters.length>40&&Game.floaters.splice(0,Game.floaters.length-40)}function showFeedback(e){Game.feedbackUntil=2.4;const t=$id("feedback");t.textContent=safe(e),t.classList.add("show")}function updateSection(){let e;for(let o=firstPendingIndex();o<Game.notes.length;o++){const s=Game.notes[o];if(!s.judged&&s.section){e=s;break}}if(!e)return;const t=e.section!==Game.currentSection,n=e.bpm&&e.bpm!==Game.bpm;!t&&!n||(Game.currentSection=e.section,n&&(Game.bpm=e.bpm),t&&showFeedback(`${currentSong().title} \xB7 ${Game.currentSection}`),updateHud())}const hudCache=new Map;function hudText(e,t){const n=String(safe(t));if(hudCache.get(e)===n)return;const o=$id(e);o&&(o.textContent=n,hudCache.set(e,n))}function updateHud(){const e=currentSong();hudText("score",safe(Game.score,0)),hudText("level",safe(Game.level,1)),hudText("bpm",safe(Game.bpm,104)),hudText("capsules",`\u{1F48A} ${Game.capsules}/${CAPSULE_MAX}`);const t=clamp(Game.lives,0,100)/100;hudCache.get("life")!==t&&($id("life-bar").style.transform=`scaleX(${t})`,hudCache.set("life",t));const n=Game.word;if(n&&n.en){hudText("wb-kind",`${e.title} \xB7 ${Game.currentSection||e.composer}`);const o=`${n.en}/${n.progress}`;hudCache.get("word")!==o&&($id("wb-word").replaceChildren(...[...n.en].map((s,r)=>{const i=document.createElement("span");return i.textContent=r<=n.progress?s:"_",i.className=r<n.progress?"got":r===n.progress?"next":"",i})),hudCache.set("word",o)),hudText("wb-zh",n.zh)}}const laneW=()=>(W-40)/LANES,laneX=e=>20+e*laneW();function scrollSpeed(){return NOTE_SPEED_BASE*(Game.scrollMul||1)}function render(){Nocturne.draw()}function shade(e,t){const n=parseInt(e.slice(1,3),16),o=parseInt(e.slice(3,5),16),s=parseInt(e.slice(5,7),16);return`rgb(${Math.round(n*(1-t))},${Math.round(o*(1-t))},${Math.round(s*(1-t))})`}function hexA(e,t){const n=parseInt(e.slice(1,3),16),o=parseInt(e.slice(3,5),16),s=parseInt(e.slice(5,7),16);return`rgba(${n},${o},${s},${clamp(t,0,1)})`}function drawParticles(){for(const e of Game.particles)ctx.globalAlpha=clamp(e.life*2.4,0,1),ctx.fillStyle=e.color,ctx.fillRect(e.x-e.size/2,e.y-e.size/2,e.size,e.size);ctx.globalAlpha=1;for(const e of Game.floaters)ctx.globalAlpha=clamp(e.life*1.7,0,1),ctx.fillStyle=e.color,ctx.font="800 14px system-ui",ctx.textAlign="center",ctx.fillText(e.text,e.x,e.y);ctx.globalAlpha=1}function drawMenuDemo(){for(let e=0;e<LANES;e++){const t=laneX(e);ctx.fillStyle=LANE_COLORS()[e],ctx.globalAlpha=.3,ctx.beginPath(),ctx.roundRect(t+6,HIT_Y+6,laneW()-12,34,8),ctx.fill(),ctx.globalAlpha=1,ctx.font="900 17px ui-monospace, monospace",ctx.textAlign="center",ctx.lineWidth=4,ctx.strokeStyle="rgba(10,5,20,.85)",ctx.strokeText(LANE_LABEL()[e],t+laneW()/2,HIT_Y+24),ctx.fillStyle="#fff",ctx.fillText(LANE_LABEL()[e],t+laneW()/2,HIT_Y+24)}ctx.strokeStyle="rgba(255,255,255,.5)",ctx.lineWidth=2,ctx.beginPath(),ctx.moveTo(20,HIT_Y),ctx.lineTo(W-20,HIT_Y),ctx.stroke()}function syncLaneLabel(){const e=LANE_LABEL().map(t=>t==="\u2423"?"\u7A7A\u683C":t).join("\u3001");canvas.setAttribute("aria-label",`\u82F1\u8BED\u8282\u594F\u5927\u5E08 ${LANES} \u952E\u8F68\u9053\uFF1A${e}`)}function retryInPractice(){Game.state!=="over"||Game.completed||Game.session==="practice"||(clearFailurePractice(),Game.session="practice",$id("session-select").value=Game.session,savePlayPrefs(),startGame(),canvas.focus?.({preventScroll:!0}))}function savePlayPrefs(){try{qaMemory.setItem("qa-wordbeat-lane-continuity-20261120-r1-play-prefs-v1",JSON.stringify({keyMode:Game.keyMode,session:Game.session,timingOffset:Game.timingOffset}))}catch{}}try{const e=JSON.parse(qaMemory.getItem("qa-wordbeat-lane-continuity-20261120-r1-play-prefs-v1")||"{}");[4,5,7].includes(e.keyMode)&&(Game.keyMode=e.keyMode),["song","practice","endless"].includes(e.session)&&(Game.session=e.session),Number.isFinite(e.timingOffset)&&(Game.timingOffset=clamp(e.timingOffset,-.2,.2))}catch{}LANES=Game.keyMode,syncLaneLabel(),$id("session-select").value=Game.session,$id("timing-offset").value=Math.round(Game.timingOffset*1e3),$id("timing-offset-value").textContent=`${Math.round(Game.timingOffset*1e3)} ms`,$id("session-select").addEventListener("change",e=>{const t=e.target.value;clearFailurePractice(),Game.session=t,$id("session-select").value=t,syncPhraseMenu(),savePlayPrefs()}),$id("timing-offset").addEventListener("input",e=>{const t=e.target.value;clearFailurePractice(),syncPhraseMenu(),Game.timingOffset=clamp(Number(t)||0,-200,200)/1e3,$id("timing-offset").value=Math.round(Game.timingOffset*1e3),$id("timing-offset-value").textContent=`${Math.round(Game.timingOffset*1e3)} ms`,savePlayPrefs()}),document.querySelectorAll(".seg-btn[data-keys]").forEach(e=>{Number(e.dataset.keys)===Game.keyMode?e.classList.add("selected"):e.classList.remove("selected")});function toggleMute(){Game.muted=!Game.muted,syncMasterMute(),$id("mute-btn").textContent=Game.muted?"\u5DF2\u9759\u97F3":"\u58F0\u97F3",$id("mute-btn").setAttribute("aria-pressed",String(Game.muted));if(Game.muted)stopTwoBarListen();syncTwoBarListen();}$id("mute-btn").addEventListener("click",toggleMute),$id("pause-btn").addEventListener("click",togglePause),$id("exit-btn").addEventListener("click",backToMenu),$id("phrase-select").addEventListener("change",e=>{const t=e.target.value;clearFailurePractice(),Game.phraseId=t,syncPhraseMenu()}),$id("phrase-focus-lane").addEventListener("change",()=>{syncPhraseLoopOption();syncPhraseLaneNoteCount()}),$id("phrase-lane-shift").addEventListener("change",syncPhraseLaneNoteCount),$id("phrase-section-btn").addEventListener("click",playFocusedSection),$id("phrase-full-btn").addEventListener("click",returnToWholeSong),$id("phrase-faster-btn").addEventListener("click",raisePhraseTempo),$id("phrase-slower-btn").addEventListener("click",lowerPhraseTempo),$id("phrase-next-btn").addEventListener("click",advancePhrase),$id("phrase-tempo").addEventListener("change",e=>{if(Game.state!=="menu"||Game.phraseId==="")return;const t=Number(e.target.value);Game.phraseTempo=[.5,.75,1].includes(t)?t:1,syncPhraseMenu()}),$id("start-btn").addEventListener("click",startGame),$id("retry-btn").addEventListener("click",startGame),$id("practice-retry-btn").addEventListener("click",retryInPractice),$id("failure-phrase-btn").addEventListener("click",retryFailurePhrase),$id("menu-btn").addEventListener("click",backToMenu),$id("resume-btn").addEventListener("click",togglePause),$id("pause-menu-btn").addEventListener("click",backToMenu),document.querySelectorAll(".difficulty").forEach(e=>e.addEventListener("click",()=>{clearFailurePractice(),syncPhraseMenu(),document.querySelectorAll(".difficulty").forEach(t=>t.classList.remove("selected")),e.classList.add("selected"),Game.difficulty=e.dataset.difficulty})),document.querySelectorAll(".seg-btn[data-keys]").forEach(e=>e.addEventListener("click",()=>{clearFailurePractice(),document.querySelectorAll(".seg-btn[data-keys]").forEach(t=>t.classList.remove("selected")),e.classList.add("selected"),Game.keyMode=Number(e.dataset.keys),savePlayPrefs(),LANES=Game.keyMode,syncLaneLabel(),syncPhraseMenu(),Game.state==="menu"&&render()})),$id("speed-select").addEventListener("change",e=>{const t=e.target.value;clearFailurePractice(),syncPhraseMenu(),Game.scrollMul=Number(t),$id("speed-select").value=t});function updateSongMenu(){syncPhraseMenu();const e=currentSong();$id("song-detail").textContent=`${e.composer} \xB7 ${e.bpm} BPM \xB7 Lv ${e.chart.level} \xB7 \u5E73\u5747 ${e.chart.average.toFixed(1)} KPS \xB7 \u5CF0\u503C ${e.chart.peak.toFixed(1)} KPS \xB7 ${formatDuration(e.duration)}`;const t=$id("score-source");t.textContent=`${e.source}${e.sourceUrl?" \u2197":""}`,e.sourceUrl?t.href=e.sourceUrl:t.removeAttribute("href")}$id("song-select").addEventListener("change",e=>{const t=e.target.value;clearFailurePractice(),Game.songId=t,$id("song-select").value=t,Game.phraseId="",updateSongMenu()}),$id("song-select").value=Game.songId,updateSongMenu();function interruptGame(){liveReviewTicket=null;stopLiveReview(false);stopTwoBarListen();cancelAudioAction(),Game.heldLane.fill(0),keyboardLanes.clear(),pointerLanes.clear(),Game.state==="playing"&&togglePause()}window.addEventListener("blur",interruptGame),window.addEventListener("pagehide",()=>{interruptGame(),stopVoices()}),document.addEventListener("visibilitychange",()=>{document.hidden&&interruptGame()});function resize(){const e=wrap.clientWidth||560,t=wrap.clientHeight||640;W=H*e/t;const n=Math.min(window.devicePixelRatio||1,2),o=Math.max(1,Math.round(e*n)),s=Math.max(1,Math.round(t*n));(canvas.width!==o||canvas.height!==s)&&(canvas.width=o,canvas.height=s,Game.state!=="playing"&&render())}window.addEventListener("resize",resize),window.addEventListener("orientationchange",()=>setTimeout(resize,160)),resize(),StageBackground.onload=()=>{Game.state!=="playing"&&render()};let lastTime=performance.now(),rafId=0;function ensureLoop(){rafId||document.hidden||Game.state!=="playing"||(lastTime=performance.now(),rafId=requestAnimationFrame(frame))}function wholeSongStatus(){
 const normal=Game.session==="endless"?"\u8FDE\u7EED\u5DE1\u6F14":Game.session==="practice"?"\u5B8C\u6574\u7EC3\u4E60 \xB7 \u4E0D\u4F1A\u5931\u8D25":"\u4E00\u66F2\u6311\u6218";
 if(Game.section!==0||!(Game.phraseStartAt>0))return normal;
 const remaining=Game.phraseStartAt-now(), beat=Game.phraseStartAt/COUNT_IN_BEATS;
 if(!(remaining>0))return normal;
 return `预备拍 · ${Math.min(COUNT_IN_BEATS,Math.max(1,Math.ceil(remaining/beat-1e-9)))}`;
}
function frame(e){rafId=0;const t=Math.min(.033,(e-lastTime)/1e3||.016);if(lastTime=e,Game.state==="playing"){if(Game.time+=t,scheduleBackingBeat(),updateHolds(),Game.state!=="playing"){render();return}if(scanMisses(),Game.state!=="playing"){render();return}updateSection();const n=Math.max(0,Math.min(1,(now()-Game.phraseStartAt)/Math.max(1,Game.songEndAt-Game.phraseStartAt)));$id("song-progress-fill").style.transform=`scaleX(${n})`,hudText("session-label",Game.phraseRun?phraseStatus():wholeSongStatus());for(let o=0;o<Game.flashLane.length;o++)Game.flashLane[o]=Math.max(0,Game.flashLane[o]-t*7.5);Game.bgPulse=Math.max(0,Game.bgPulse-t*.72);for(let o=Game.particles.length-1;o>=0;o--){const s=Game.particles[o];s.life-=t,s.x+=s.vx*t,s.y+=s.vy*t,s.life<=0&&Game.particles.splice(o,1)}for(let o=Game.floaters.length-1;o>=0;o--){const s=Game.floaters[o];s.life-=t,s.y-=40*t,s.life<=0&&Game.floaters.splice(o,1)}Game.feedbackUntil=Math.max(0,Game.feedbackUntil-t),Game.feedbackUntil<=0&&$id("feedback").classList.remove("show"),Game.shakeX*=Math.exp(-t*11)}render(),Game.state==="playing"&&(rafId=requestAnimationFrame(frame))}render();

// Same start transaction as manual 4K theme selection, including audio gate.
$id("joy-start").addEventListener("click",()=>{
  if(Game.state!=="menu"||audioAction||document.hidden)return;
  const song=$id("song-select");
  song.value="joy";song.dispatchEvent(new Event("change"));
  document.querySelector('[data-keys="4"]').click();
  $id("phrase-lane-shift").checked=false;
  $id("phrase-focus-loop").checked=false;
  $id("phrase-focus-lane").value="-1";
  Game.phraseTempo=1;Game.phraseId=JOY_THEME_SOURCE.phrase;
  syncPhraseMenu();
  if(Game.phraseId!==JOY_THEME_SOURCE.phrase)return;
  startGame();
});
