import {heroActions,heroDefinitions,areaSpells,kamehameha} from "./hero-codex.mjs?v=constellation6";
import {cannon,doorReach} from "./robot-gadgets.mjs?v=canyon-armory2";
import {kiBolt} from "./ki-bolt.mjs?v=stagecraft1";
import {football,watchDart,ultraDisc,spacium} from "./guest-skills.mjs?v=overture3";
import {pistol,barrage} from "./rubber-strike.mjs?v=stagecraft1";

const wind=areaSpells["0:2"],blue=areaSpells["2:0"],purple=areaSpells["2:2"];
// Damage and shield values below refer to skill rank one, before equipment or defence.
// Distances use the same ground coordinates as the drag indicator.
const entries=[
 [
  ["位移 · 近身范围","朝敌人突进 2 格，在掌前引爆螺旋丸。","方向对准敌人的退路。伤害以突进后的鸣人为圆心。","半径 3.1 格，基础伤害 80，眩晕 0.25 秒。","先接近再出掌。对手贴着侧面绕走时，预判他下一步的位置。"],
  ["位移 · 护盾","向前突进 5 格，落点造成伤害并获得护盾。","沿箭头方向移动，近身的敌人会吃到落点伤害。","落点半径 2.8 格，基础伤害 45。获得 60 点护盾，最长维持 2 秒。","留到敌人交出第一轮技能后使用，既能追上去，也能给撤退留盾。"],
  ["选点 · 范围控制","在落点竖起风柱，打断聚集的敌人。","把圆心放在目标将要经过的位置。风柱在落点结算一次。",`半径 ${wind.radius} 格，基础伤害 ${wind.damage}，眩晕 ${wind.stun} 秒。`,"等前排交手再封路。敌人能在起手时走出范围，瞄在脚后容易落空。"]
 ],[
  ["方向 · 贯穿击退","以一道空气压力波推开面前的敌人。","沿直线施放，可同时扫到多名敌人。兵线也会受击。",`射程 ${cannon.length} 格，基础伤害 ${cannon.damage}，眩晕 ${cannon.stun} 秒。受伤的英雄和小兵还会被推开。`,"从兵线侧面打向切入者。防守时，把敌人向远离己方射手的一侧推。"],
  ["自身 · 移动加速","戴上竹蜻蜓提升移动速度，飞行时仍可选择走向。","点按生效，继续用摇杆或移动键控制路线。","移速提高 48%，一级技能持续 2.45 秒。","横向躲开直线技能，再拉回空气炮射程。飞行期间仍会受伤。"],
  ["选点 · 转移","通过任意门抵达指定落点。","拖到目标地面，按距离上限落位，河岸会修正落脚点。",`最远 ${doorReach} 格，转移自己，不造成伤害。`,"过河前先看落点旁的兵线和塔。撤退时可把出口放在友方前排身后。"]
 ],[
  ["选点 · 范围控制","在落点压缩空间，对圈内敌人造成伤害和眩晕。","将圆心放在敌人身前，起手结束时检查圈内目标。",`半径 ${blue.radius} 格，基础伤害 ${blue.damage}，眩晕 ${blue.stun} 秒。`,"等两名敌人靠拢后出手，或用短控打断正在蓄力的对手。"],
  ["自身 · 拦截弹道","撑开屏障，为自己承伤，也能替身后的队友挡弹。","点按展开，再站在来弹和被保护的友方英雄或小兵之间。","护盾 180 点，最长 4 秒。屏障耗尽便结束拦截。","横移去接弹道，让队友贴在身后。地面范围法术仍需走位躲开。"],
  ["选点 · 范围爆发","让红蓝两股术式在落点合拢，爆发出虚式。","选择地上的圆形区域。敌人有时间走出，适合接在控制之后。",`半径 ${purple.radius} 格，基础伤害 ${purple.damage}，眩晕 ${purple.stun} 秒。`,"先用苍限制走位，再瞄准目标的退路。伤害集中在爆心周围。"]
 ],[
  ["方向 · 首个目标","气弹离掌后沿直线飞行，可被前排挡住。","自动瞄准适合近距离。攻击横向移动的敌人时，把箭头放在他身前。",`射程 ${kiBolt.length} 格，基础伤害 ${kiBolt.damage}，弹速每秒 ${kiBolt.speed} 格。`,"侧绕兵线，让气弹与敌方英雄之间留出空隙。"],
  ["位移 · 护盾","沿箭头瞬身并获得短暂护盾。","向选定方向移动 6 格，适合横穿敌方火力线。","护盾 80 点，最长 2 秒。瞬身本身不造成伤害。","用横向位移换到没有小兵挡路的位置，再接气弹。"],
  ["方向 · 贯穿光束","双手蓄气，向前释放一道贯穿光束。","拖动调整直线方向，出手前留意侧翼。蓄力结束时整条线路结算。",`射程 ${kamehameha.length} 格，基础伤害 ${kamehameha.damage}，眩晕 ${kamehameha.stun} 秒。`,"沿狭窄路口或纵向兵线释放，对手刚被控制时更容易打满。"]
 ],[
  ["方向 · 伸缩拳","伸长手臂，拳头碰到前排后收回。","沿箭头打出，最近的可命中敌人会挡住身后目标。",`最长 ${pistol.length} 格，基础伤害 ${pistol.damage}，眩晕 ${pistol.stun} 秒。`,"从侧面出拳消耗。拳头擦过兵线时，对手可以躲在小兵后面。"],
  ["位移 · 落点伤害","橡胶火箭突进，震伤落点附近的敌人。","瞄准移动方向。位移 5 格，落地时检查周围目标。","落点半径 2.4 格，基础伤害 55，眩晕 0.2 秒。","切到兵线侧面再接手枪。也可以把落点放在侧后方脱离近战。"],
  ["方向 · 四段连击","左右手交替出拳，四拳分别判断碰撞。","对准前方通道。每一拳都可能被挡住，或被横移躲开。",`最远 ${barrage.length} 格。四拳基础伤害依次为 ${barrage.hits.map(h=>h.damage).join("、")}，同一目标全中共 ${barrage.damage}。末拳眩晕 ${barrage.stun} 秒。`,"抓住对方被控制的一瞬再连打，尤其要让最后一拳留在目标路径上。"]
 ],[
  ["方向 · 实体弹道","把足球踢向前方，撞上第一个有效敌人后停止。","对准空隙起脚。足球有飞行时间，要给横移目标留提前量。",`射程 ${football.length} 格，基础伤害 ${football.damage}，球速每秒 ${football.speed} 格。`,"用滑板换到斜侧再踢，避免让一排小兵先接到球。"],
  ["自身 · 移动加速","踩上滑板，短时间内加速换位。","点按后用移动键或摇杆控制方向，可以中途转弯。","移速提高 48%，持续 2.65 秒。","横切追击者的瞄准线，给下一次射门腾出角度。"],
  ["方向 · 单体控制","腕表射出一枚细针，使首个命中的敌方英雄或小兵眩晕。","瞄准敌人身前的空隙。小兵会挡针，建筑不会成为麻醉目标。",`射程 ${watchDart.length} 格，基础伤害 ${watchDart.damage}，眩晕 ${watchDart.stun} 秒。`,"优先留给切入的敌人。命中后利用控制时间调整射门位置。"]
 ],[
  ["方向 · 旋转飞轮","向前掷出光轮，击中第一个敌人。","沿直线预判。光轮向前飞行一次，前排可以挡住它。",`射程 ${ultraDisc.length} 格，基础伤害 ${ultraDisc.damage}，飞行速度每秒 ${ultraDisc.speed} 格。`,"先以光轮压低前排血量，再找机会靠近。"],
  ["自身 · 吸收伤害","双臂展开光幕，使自己获得护盾。","点按生效，护盾随英雄移动，适合在即将受击前开启。","吸收 145 点伤害，最长持续 3.4 秒。","顶在兵线前吃第一轮火力，把光线留给敌方后排重叠的时机。"],
  ["方向 · 贯穿光线","交叉双臂，向锁定方向贯穿整条直线。","调整射线，再开始蓄力。伤害按出手瞬间敌人的实际位置结算。",`射程 ${spacium.length} 格，基础伤害 ${spacium.damage}，眩晕 ${spacium.stun} 秒。`,"从河道口侧面斜射，同时覆盖敌方前排和后排。"]
 ]
];
export function skillGuide(hero,slot){
  const [type,summary,aim,effect,tactic]=entries[hero][slot];
  const definition=heroDefinitions[hero],action=heroActions[hero].skills[slot];
  return {name:definition.skills[slot],type,summary,aim,effect,tactic,cooldown:definition.cds[slot],windup:action.windup,unlock:slot===2?"四级可学":"一级可选"};
}
