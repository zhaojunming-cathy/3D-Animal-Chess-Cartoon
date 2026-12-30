// Shot definitions are shared by high-resolution key art, the films, and the index.
import {note,cues} from '../三维/score.js'
export const two=n=>('0'+n).slice(-2)
const {PI,cos,sin,min,max}=Math
const clamp=x=>max(0,min(1,x))
const smooth=(t,a,b)=>{let k=clamp((t-a)/(b-a));return k*k*(3-2*k)}
function evenTurn(t,start,span){
 const x=clamp((t-start)/span),s=.092
 return (x<s?x*x/(2*s):x>1-s?1-s-(1-x)**2/(2*s):x-s*.5)/(1-s)
}
export const phone={w:390,h:844,d:3},desktop={w:1440,h:810,d:1.5,touch:false}
const interact=(x,y,p)=>p<1&&p>=0?{x,y,p}:undefined
export const character=['象','狮','虎','豹','狼','狗','猫','鼠']
export const names=['浇花的小象','迷糊的狮子','怕痒的小虎','躲猫猫的花豹','唱歌的灰狼','衔竹的小狗','戏水的小猫','藏松果的小鼠']
export const titles=['小鼠开花啦','大王睡醒了','是谁挠痒痒','花丛里的飞扑','对月长歌','送你一枝竹','扑通一声','松果去哪了']
export const plots=[
   ['象鼻卷起','水珠浇向嫩芽','小鼠顶开一朵花'],
   ['低头打盹','惊醒顶飞金冠','金冠歪歪地落下'],
   ['蝴蝶靠近','瞪眼盯着鼻尖','一声喷嚏惊起花瓣'],
   ['伏在花丛里','蹬地扑向镜头','一朵花落在耳边'],
   ['抬头听风','朝月亮唱歌','最后一个音符飘远'],
   ['追着尾巴转','叼起竹枝跃起','摇着尾巴递给你'],
   ['伸爪试水','被锦鲤吓得弹起','鱼儿落水溅起水珠'],
   ['发现松果','抱紧松果跳两下','悄悄藏到身后']
]
export const times=[
 [.266,1.748,2.454],[.169,1.421,2.315],[.61,1.476,2.22],[.225,1.307,2.575],
 [.22,1.682,2.653],[.692,1.838,2.702],[.672,1.623,2.294],[.205,1.533,2.938]
]
export const actorState=(index,local,focus=1)=>({
  t:7+local,index,focus,local:max(0,local),yaw:index===0?-2.515:[0,-1.22,-.43,1.38,2.8,3.34,.48,-2.97][index],
  night:+(index===2||index===4)
})
export const angleTitles=['水车听荷','亭前花影','翠篁映日','飞檐亭边','桥头春醒','小象过桥','虎溪竹径','月下归庭']
const watch=[0,45,90,135,180,225,270,315,0]
export const angles=watch.map((degree,i)=>({
    file:`手机/环庭-${two(i+1)}-${degree}度-${i>=5?'月夜':'暖昼'}.jpg`,degree,
    label:degree+'°',title:i===8?'灯火满庭':angleTitles[i],
    state:{t:[4.86,3.756,6.14,2.645,3.453,6.486,5.235,4.959,7.21][i],yaw:degree*PI/180,night:+(i>=5)},
    target:'view-'+degree+(i>=5?'-moon':'')
}))
export const gardens=[0,1,2,3,4,5,6,7].map((i)=>({
    ...angles[i],file:`手机/净景-${two(i+1)}-${watch[i]}度.jpg`,
    state:{...angles[i].state,tour:true,clean:true}
}))
export const portraits=times.flatMap((beats,index)=>beats.map((local,j)=>({
    file:`手机/小戏-${two(index+1)}${character[index]}-${j+1}.jpg`,label:'一二三四五六七八'[index]+character[index],
    index,beat:j,title:titles[index],desc:plots[index][j],state:actorState(index,local),target:'animal-'+(index+1)
})))
export const featured=portraits.filter(e=>e.beat===1)
const touchdown=[.078,.471,.91,1.326,1.601,2.063,2.574,2.924,3.288,3.689,3.904,4.268]
const beats=[
  ['点击开始游戏','金色按钮压下，中央的蛋轻轻一颤。'],
  ['八兽应声','八只木灵跃起，红金与青绿两路流光飞向中央。'],
  ['合成一束','木蛋升起，动物隐入光中，脚边长出一丛花。'],
  ['一分为十六','镜头抬高，棋盘升起。十六枚带着青玉小芽的种子从中心分开。'],
  ['散向四方','青玉芽沿弧线飞向四角，在棋格上空长出蛋壳。'],
  ['空中成形','四行四列的蛋壳显现，玉叶托住蛋底。'],
  ['前排先落','最靠近玩家的四颗先落，木格在落点下沉。'],
  ['回弹传到第二排','第一排的金环渐隐，第二排轻轻弹起。'],
  ['第三排跟上','前面八颗停稳，第三排的金环亮起。'],
  ['十六颗就位','最后一颗抵达最远一排，只有余光还在动。'],
  ['双方入场','双方名牌浮现，头像旁只保留名字与余子数。'],
  ['把第一手交给你','第一手从翻蛋开始，手机拇指可以点到下方的换盘和规则。']
]
function startPose(d,pc=false){
 return {deal:d,t:d+4.86,yaw:0,night:0,tap:interact(pc?268.8:195,pc?424.8:706.4,d/.419)}
}
export const drops=touchdown.map((t,i)=>({
   file:`分镜/${two(i+1)}-${t.toFixed(3)}s.jpg`,label:t.toFixed(2)+' s',title:beats[i][0],desc:beats[i][1],state:startPose(t),target:'play',
   count:[0,0,0,0,0,0,4,8,12,16,16,16][i]
}))
const actKeys=[['第一颗蛋裂开',[9],.44],['小鼠跳出蛋壳',[9],.676],['小象现身',[9,5],1.23],['选中红鼠',[9,5],1.84],['小鼠惊退大象',[9,5,[9,5]],.87],['跃起的瞬间',[9,5,[9,5]],1.35],['退回全局',[9,5,[9,5]],2.77],['双方完整阵容',Array.from({length:16},(_,j)=>j),1.57]]
export const following=actKeys.map(([title,demo,q],i)=>({
   file:`分镜/续-${two(i+1)}-${title}.jpg`,label:two(i+1),title,
   state:{deal:4.655,t:9.849+q+i*.593,demo,moveTime:q,selected:i===3?9:-1},target:'play'
}))
export const entrance=[.452,.766,1.213,1.717].map((t,i)=>({file:'手机/拂竹-'+two(i+1)+'.jpg',state:{t,intro:t},label:t.toFixed(2)+' s',title:['推开竹叶','看见小庭','木灵苏醒','入园'][i]}))
export const touchUI=[{file:'手机/八兽谱.jpg',title:'八兽谱',panel:'book',state:{...angles[0].state}},{file:'手机/规则.jpg',title:'对局规则',panel:'help',state:{...drops.at(-1).state}},{file:'手机/新局.jpg',title:'新局',panel:'deal',state:{...following[3].state}},{file:'手机/环游.jpg',title:'环游',state:{tour:true,yaw:2.976,t:6.95,night:.47}}]
const wides=[...angles,...featured,drops[2],drops[4],drops[5],drops[7],drops[11],following[4],following[7]]
export const landscape=wides.map((o,i)=>({...o, file:`横屏/${two(i+1)}-${o.title}.jpg`}))
export const sets=[['环庭',angles],['开局',drops],['小戏',portraits],['净景',gardens],['入园',entrance],['对局',following],['界面',touchUI],['横屏',landscape]]
export const tapTime=1.063,flipTime=5.98,otherTime=7.678,chooseTime=9.182,catchTime=9.752
function opening(t,pc=false){
 const d=t-tapTime,v=startPose(d,pc)
 if(d<0)delete v.deal
 if(t>=flipTime){
    const h=t-flipTime
    v.demo=[9];v.moveTime=h
    v.tap=interact(pc?799:156,pc?409:442,h/.408)
    if(t>=otherTime){
       v.demo=[9,5];v.moveTime=t-otherTime
       if(t>=chooseTime){
          v.selected=9
          v.tap=interact(pc?799:156,pc?409:442,(t-chooseTime)/.392)
       }
       if(t>=catchTime){
          v.demo.push([9,5]);v.moveTime=t-catchTime;delete v.selected
          v.tap=interact(pc?799:156,pc?319:372,(t-catchTime)/.452)
       }
    }
 }
 if(pc){v.night=.05;delete v.tap}
 return v
}
const fps=30
function spin(t,pc=false){
 const turn=evenTurn(t,2.716,13.619)
 const roll=smooth(t,2.43,2.996)*(1-smooth(t,16.09,16.573))
 const tour=t>=2.57&&t<16.36
 const night=smooth(t,8.239,9.227)*(1-smooth(t,16.978,17.864))
 let tap=interact(117,785,(t-2.493)/.36)||interact(298,44,(t-8.238)/.384)||interact(39,43,(t-16.241)/.331)||interact(298,44,(t-16.995)/.326)
 return {t,intro:t,yaw:turn*2*PI,night,tour,tourWeight:roll,tap:pc?null:tap}
}
const actorSpan=3.948,extra=.96
function films(t){
 if(t<extra)return {...actorState(0,0,t/extra),t:t+6.04,yaw:-1.67}
 let k=t-extra,j=Math.min(7,Math.floor(k/actorSpan)),q=k-j*actorSpan-.19
 const v=actorState(j,Math.max(0,Math.min(q,3.381)),.963+.037*smooth(q,-.19,.281))
 if(!j)v.focus=1
 v.t=7+q
 return v
}
const stageNotes=[[0,'intro'],[2.493,'tap'],[8.239,'night',1],[16.241,'tap'],[16.995,'night',0]]
const gameNotes=[[tapTime,'deal'],[flipTime,'flip'],[otherTime,'flip'],[chooseTime,'tap'],[catchTime,'upset']]
const animalNotes=[[0,'focus',0],...times.map((_,j)=>[extra+j*actorSpan+.19,'actor',j])]
const pcNotes=[...stageNotes,...gameNotes.map(([t,...args])=>[18.4+t,...args])]
export const filmsInfo=[
  {id:'tour',title:'竹庭环游',file:'影片/01-竹庭环游.mp4',n:552,frame:spin,events:stageNotes},
  {id:'drop',title:'十六颗蛋落盘',file:'影片/02-十六颗蛋落盘.mp4',n:396,frame:opening,events:gameNotes},
  {id:'8',title:'八兽小戏',file:'影片/03-八兽小戏.mp4',n:978,frame:films,events:animalNotes},
  {id:'pc',title:'横屏游园与开局',file:'影片/04-横屏游园与开局.mp4',n:948,wide:true,frame:t=>t<18.4?spin(t,true):opening(t-18.4,true),events:pcNotes}
]
export const reel='影片/灯影竹庭-手机连看.mp4'
export const FR=fps
