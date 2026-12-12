import {reachBands} from "./attack-reach.mjs?v=astrolabe1";
export const heroDefinitions=[{id:"naruto",name:"漩涡鸣人",color:16753210,hp:500,speed:5.4,range:reachBands.melee,damage:33,interval:.76,cds:[4,9,20],skills:["螺旋丸","影分身突进","风遁旋涡"]},
{id:"doraemon",name:"机器猫",color:5488106,hp:505,speed:5.05,range:reachBands.ranged,damage:27,interval:.84,cds:[4.5,8,18],skills:["空气炮","竹蜻蜓","任意门"]},
{id:"gojo",name:"五条悟",color:10723583,hp:420,speed:4.9,range:reachBands.ranged,damage:29,interval:.94,cds:[5,10,24],skills:["术式·苍","无下限","虚式·茈"]},
{id:"goku",name:"孙悟空",color:16766044,hp:490,speed:5.5,range:reachBands.skirmisher,damage:30,interval:.78,cds:[4,9,23],skills:["气弹","瞬身","龟派气功"]},
{id:"luffy",name:"蒙奇·D·路飞",color:16736594,hp:590,speed:5.1,range:reachBands.stretch,damage:36,interval:.87,cds:[4.5,9,21],skills:["橡胶手枪","橡胶火箭","橡胶机关枪"]},
{id:"conan",name:"江户川柯南",color:0x8fcaef,hp:425,speed:5.5,range:reachBands.marksman,damage:26,interval:.73,cds:[5,11,21],skills:["强力足球","滑板疾行","腕表麻醉针"]},
{id:"ultraman",name:"奥特曼",color:0x9ed9ee,hp:535,speed:4.9,range:reachBands.melee,damage:37,interval:.89,cds:[5,10,23],skills:["八分光轮","奥特屏障","斯派修姆光线"]},
{id:"paul",name:"保罗",color:0xff9060,hp:440,speed:5.55,range:reachBands.marksman,damage:25,interval:.70,cds:[4.6,9.5,21],skills:["追风平抽","飞身救球","凌空扣杀"]}];

export const areaSpells=Object.freeze({"0:2":Object.freeze({radius:5.5,damage:170,stun:.6,fallback:"self"}),"2:0":Object.freeze({radius:3.6,damage:70,stun:.7,fallback:"self"}),"2:2":Object.freeze({radius:5.3,damage:210,stun:.3,fallback:"forward"})});
export const kamehameha=Object.freeze({length:14,width:1.3,damage:205,stun:.35});

export const heroActions=[{attack:{windup:.16,recover:.25},skills:[{windup:.22,recover:.32},{windup:.18,recover:.28},{windup:.5,recover:.5}]},
{attack:{windup:.18,recover:.24},skills:[{windup:.29,recover:.28},{windup:.16,recover:.16},{windup:.34,recover:.23}]},
{attack:{windup:.24,recover:.28},skills:[{windup:.32,recover:.35},{windup:.18,recover:.3},{windup:.65,recover:.55}]},
{attack:{windup:.2,recover:.25},skills:[{windup:.26,recover:.3},{windup:.14,recover:.28},{windup:.7,recover:.55}]},
{attack:{windup:.23,recover:.28},skills:[{windup:.3,recover:.35},{windup:.24,recover:.35},{windup:.45,recover:.65}]},
{attack:{windup:.23,recover:.26},skills:[{windup:.32,recover:.38},{windup:.18,recover:.23},{windup:.42,recover:.36}]},
{attack:{windup:.20,recover:.34},skills:[{windup:.33,recover:.33},{windup:.22,recover:.28},{windup:.68,recover:.50}]},
{attack:{windup:.20,recover:.26},skills:[{windup:.28,recover:.33},{windup:.19,recover:.29},{windup:.52,recover:.47}]}];
