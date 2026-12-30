import {headline} from './match.js'
import {clamp,lerp,step,gate,bell,pi,sin,cos} from './math.js'
import {animals} from './cast.js'
const app=document.querySelector('#app')
const rects=[[44,0,1166,396],[17,397,1220,209],[17,609,1225,214],[215,839,814,197],[8,1040,1240,207]]
const day=`<svg class="ico" viewBox="0 0 32 32"><path stroke-width="1.9" d="M16 1v4m0 22v4M1 16h4m22 0h4M5.5 5.5l3 3m15 15 3 3m0-21-3 3m-15 15-3 3"/><circle cx="16" cy="16" r="7.7" fill="#ffcf54"/></svg>`
const moon=`<svg class="ico" viewBox="0 0 32 32"><path fill="#ffcc47" stroke="#fff5ad" stroke-width="1.3" d="M15 3a13 13 0 1 0 14 15A11 11 0 0 1 15 3Z"/><path fill="#fff8bc" d="m22 3 1.5 4.6L28 9l-4.5 1.7L22 15l-1.5-4.3-4.2-1.8 4.2-1.3Z" stroke-width=".6"/></svg>`
const icon=t=>`<svg class="ico"><use href="#${t}"/></svg>`
const prop=i=>`<i class="prop" style="background-position:${i%4*100/3}% ${Math.floor(i/4)*50}%"></i>`
const part=(i,cl='')=>{
 const [x,y,w,h]=rects[i]
 return `<i class="part ${cl}" style="background-size:${125400/w}% ${125400/h}%;background-position:${x*100/(1254-w)}% ${y*100/(1254-h)}%"></i>`
}
const gem='<i class="gem"></i>'
const motif=(s,c='')=>`<div class="motif ${c}"><i class="fil"></i>${gem}<b>${s}</b>${gem}<i class="fil"></i></div>`
const logo=`<section class="logo">${part(0,'mark')}${motif('八兽弈境','subtitle')}</section>`
const face=i=>`<i class="face" style="background-position:${i%4*100/3}% ${Math.floor(i/4)*100}%"></i>`
const round=(key,txt,body,cl='')=>`<button class="round ${cl}" data-go="${key}" title="${txt}" aria-label="${txt}">${body}</button>`
const player=`<button data-go="book" aria-label="查看遇见的动物" class="player"><div class="profile"><strong>小满</strong><span>${icon('paw')} <b id="seen">0</b> / 8</span></div><i class="avatar"></i></button>`
const nav=`<header>${player}${round('home','返回庭院',icon('arrow'),'goBack')}<div class="row">${round('night','切换昼夜',moon+day,'lightSwitch')}${round('audio','声音',prop(7)+icon('mute'),'audio')}</div></header>`
const gold=(key,s,n='play')=>`<button class="goldKey" data-go="${key}">${part(3)}<span>${icon(n)}<b>${s}</b></span></button>`
const sign=(i,label,key)=>`<button class="sign ${key}" data-go="${key}">${part(1)}${prop(i)}<b>${label}</b></button>`
const choices=`<div class="shortcuts">${sign(6,'环游','tour')}${sign(2,'八兽谱','book')}</div>`
const notice=`<div class="notice"><i></i>${icon('arrow')}<span>滑动旋转 · 轻点动物</span>${icon('arrow')}<i></i></div>`
const home=`<section id="home">${logo}${notice}${gold('deal','开始游戏')}${choices}</section>`
const stories=['小鼠开花啦','大王睡醒了','是谁挠痒痒','花丛里的飞扑','对月长歌','送你一枝竹','扑通一声','松果去哪了']
const titleNames=['浇水的小象','迷糊的狮子','打喷嚏的小虎','躲猫猫的花豹','唱歌的灰狼','衔竹的小狗','戏水的小猫','藏松果的小鼠']
const moment=`<section id="closeup"><div class="moment">${motif(stories[0],'bloom')}<button class="replay" data-go="replay">${part(1)}${icon('new')}再来一次</button>${round('prev','上一只',icon('arrow'),'prev')}${round('next','下一只',icon('arrow'),'next')}</div><button class="medallion" data-go="book">${icon('paw')} <b></b></button></section>`
const library=`<div id="library" hidden><div role="dialog" aria-modal="true" class="archive" aria-label="八兽谱">${round('dismiss','收起',icon('close'),'dismiss')}${motif('八兽谱','albumTitle')}<div class="setlist">${Array.from(animals,(k,i)=>`<button class="fold" data-go="animal${i}" aria-label="${titleNames[i]}">${face(i)}<span>${'一二三四五六七八'[i]}${k}</span>${icon('paw')}</button>`).join('')}</div><p>点一只小木雕，看看它在忙什么</p></div></div>`
const tour=`<section id="tour"><div class="tourNote">${motif('听雨亭','title')}<button data-go="pause" class="return">暂停</button></div></section>`
const lineup=(i,name)=>`<div class="nameplate p${i}">${part(i===0?1:2)}<i class="avatar"></i><div class="usertext">${name}<span>${icon('paw')} <b>8 / 8</b></span></div></div>`
const play=`<section id="play"><div class="versus">${lineup(0,'青竹客')}<b>第 1 手</b>${lineup(1,'小满')}</div><div class="move">${motif('轮到你了','bloom')}<p>轻点一颗蛋，唤醒小木灵</p></div><div class="again">${sign(4,'换一盘','deal')}${sign(2,'规则','help')}</div></section>`
const supplement=`<div id="question" hidden><div role="dialog" aria-modal="true" class="archive" aria-label="对局提示">${round('dismiss','收起',icon('close'),'dismiss')}${motif('怎么玩','albumTitle')}<div class="rules">
<div class="rankline">${Array.from(animals,(s,i)=>`<div>${face(i)}<b>${i+1}${s}</b></div>`).join('')}</div>
<p>你执红方，青竹客执青方。每回合可以翻一颗蛋，或将己方棋子上下左右走一格。</p>
<p>数字小的能吃数字大的。<strong>鼠能吃象，象不能吃鼠。</strong>同级相遇会一起退场。</p>
<p>翻蛋可能遇见任一方。吃光对方，或让对方无棋可走就赢了。</p></div>
<div class="ask"><p></p><div>${sign(1,'继续','dismiss')}${sign(4,'新局','accept')}</div></div></div></div>`
const button=(k,scope=app)=>scope.querySelector('[data-go="'+k+'"]')
const q=s=>app.querySelector(s)
function show(el,v){
  el.hidden=v<.007
  if(!el.hidden)el.style.opacity=Math.min(1,v).toFixed(3)
  el.inert=v<.845
}
export function ui(){
 app.innerHTML=nav+home+moment+library+tour+play+supplement+`<div id="touch"></div>`
 const frame=q('#home'),top=q('header'),close=q('#closeup'),panel=q('#library'),go=q('#play')
 const pins=Array.from({length:16},()=>{
   let el=document.createElement('b');el.hidden=true;el.className='pin';go.appendChild(el);return el
 })
 let name=-1,audio=true
 function resize(w,h){
   const wide=w/h>1.08
   const s=wide?Math.min(h/665,w/1076,1.95):Math.min(w/390,h/806,1.7)
   app.style.setProperty('--s',s+'px')
   app.classList.toggle('wide',wide)
   q('.notice span').textContent=wide?'拖动旋转 · 点击动物':'滑动旋转 · 轻点动物'
 }
 const dialog=q('#question')
 function modal(kind){
    const yes=!!kind
    dialog.hidden=!yes
    for(let o of [top,frame,close,go,q('#tour')])o.inert=yes
    if(!yes)return
    dialog.querySelector('.rules').hidden=kind!=='help'
    dialog.querySelector('.ask').hidden=kind==='help'
    dialog.querySelector('.albumTitle b').textContent=kind==='help'?'对局规则':kind==='deal'?'重新开局':'返回庭院'
    dialog.querySelector('.ask p').textContent=kind==='deal'?'开始新局后，这盘棋就结束了。':'回到庭院后，这盘棋就结束了。'
    dialog.querySelector('.ask .accept b').textContent=kind==='deal'?'开新局':'回庭院'
 }
 function toggleBook(v,index=0){
   panel.hidden=!v
   for(let o of [top,frame,close,go,q('#tour')])o.inert=v
   if(v)button('animal'+index)?.focus({preventScroll:true})
 }
 function updateVisits(set){
   q('#seen').textContent=set.size
   for(let i=0;i<8;i++)button('animal'+i).classList.toggle('seen',set.has(i))
 }
 function audioState(value){
    audio=value;app.classList.toggle('muted',!audio)
    button('audio').setAttribute('aria-pressed',String(audio))
 }
 function update(v){
    let {night=0,intro=5,deal=-1,focus=0,index=-1,tour=false}=v
    const start=step(intro,.86,1.68),leave=step(deal,.03,.44),arrive=step(deal,3.67,4.13)
    const hero=step(focus,0,.36),detail=step(focus,.69,.989)
    app.classList.toggle('moon',night>.5)
    app.classList.toggle('viewing',!!tour||index>=0&&focus>.16||deal>=.31)
    button('night').setAttribute('aria-pressed',String(night>.5))
    show(top,Math.max(start*(1-leave),step(deal,3.29,3.78)))
    show(frame,start*(1-leave)*(1-hero)*Number(!tour))
    show(q('#tour'),Number(tour))
    show(close,detail)
    show(go,arrive)
    if(arrive>.002){
       const [title,words]=headline(v)
       q('.move b').textContent=title
       q('.move p').textContent=words
       const m=v.match
       const turn=m?m.ply+(v.acting||m.result?0:1):1
       q('.versus>b').textContent='第 '+turn+' 手'
       q('.p0 .usertext b').textContent=(m?.counts[-1]??8)+' / 8'
       q('.p1 .usertext b').textContent=(m?.counts[1]??8)+' / 8'
       q('.again .deal b').textContent=(m?.ply||0)>0?(m.result?'再来一局':'新局'):'换一盘'
       q('.move').classList.toggle('winner',!!m?.result&&!v.acting)
       let marks=v.beads||[]
       for(let o of pins)o.hidden=true
       for(let [p,x,y,r,j] of marks){
          const o=pins[j]
          o.hidden=false;o.textContent=Math.abs(p)
          o.className='pin '+(p>0?'red':'jade')+(j===v.selected?' chosen':'')
          o.style.left=x+'px';o.style.top=y+'px';o.style.fontSize=Math.max(10,Math.min(r*.751,25))+'px'
       }
    }
    if(detail>0&&index>=0&&index!==name){
       name=index
       q('.medallion b').textContent='一二三四五六七八'[index]+' · '+animals[index]
       q('#closeup .bloom b').textContent=stories[index]
    }
    frame.style.setProperty('--show',step(intro,.24,1.18))
    q('.logo').style.transform=`translate(-50%,-50%) translateY(${((1-start)*17-leave*31).toFixed(3)}em) scale(${1-.09*(1-start)+.072*bell(intro,.95,1.42,1.72)})`
    q('.goldKey').style.transform=`translate(-50%,-50%) translateY(${leave*46}em) scale(${1-.096*bell(deal,-.001,.098,.292)})`
    if(tour){
       q('.tourNote .title b').textContent=['水车听荷','亭前花影','桥头春醒','虎溪竹径'][((Math.round(v.yaw/(pi*.5))%4)+4)%4]
       button('pause').textContent=v.paused?'继续':'暂停'
    }
    if(v.tap){
       const {x,y,p}=v.tap,f=q('#touch')
       f.style.display=p<1&&p>=0?'block':'none';f.style.opacity=1-p;f.style.left=x+'px';f.style.top=y+'px'
       f.style.transform='translate(-50%,-50%) scale('+(.48+p*.85)+')'
    }else q('#touch').style.display='none'
 }
 return {modal,dialog,resize,update,updateVisits,toggleBook,audioState,app,panel,button,q}
}
