import {instrument} from './score.js'
import {step,clamp,sin,cos,pi,lerp,vec,TAU} from './math.js'
import {wrap,lengths} from './direction.js'
import {marks} from './island.js'
import {opening,initial,can,team,resolve,choices,COVER} from './rules.mjs'
import {decide} from './mind.mjs'
import {showtime} from './match.js'
const KEY='dengying-zhuting-v1'
function read(){
 try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{return {}}
}
export function control({hud,canvas,lens,board,draw,info,resize}){
 const prefs=read(),sound=instrument(),visited=new Set((prefs.visits||[]).filter?.(i=>i>=0&&i<8)||[])
 let light=prefs.night?1:0,soundOn=prefs.sound!==false
 const less=matchMedia('(prefers-reduced-motion: reduce)').matches
 const v={t:0,yaw:0,intro:less?4:0,night:light,index:-1,deal:-1,pan:0,focus:0,local:0,tour:false,paused:false,tourWeight:0,match:null,moveTime:44,selected:-1}
 let panel='',pressed,velocity=0,hover=-1,lightSwitch=null,deck=null,transition=null,moveDone=false,alertEnd=0,afterDeal=0
 let prior=0,perfDt=0,slow=0,load=1,held=false,modalBack=null,showMask=0,freeze=0
 const jump=location.hash.slice(1)
 if(/^animal-[1-8]$/.test(jump)){
    v.intro=3;v.index=+jump.slice(-1)-1;v.local=0
    v.focus=1;v.yaw=wrap(marks[v.index][5])
    visited.add(v.index)
 }else if(/^view-\d{1,3}(-moon)?$/.test(jump)){
    v.intro=4;v.yaw=wrap(+jump.split('-')[1]*pi/180)
    v.night=light=+jump.endsWith('-moon')
 }else if(jump==='tour'){v.intro=2;v.tour=true}
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({visits:[...visited],night:light===1,sound:soundOn}))}catch{}}
 hud.updateVisits(visited);sound.enable(soundOn);hud.audioState(soundOn)
 const fly=(k=1)=>{v.tap=null;pressed=null;velocity=0;hover=-1;canvas.style.cursor='default'}
 function closeModal(){
    if(panel==='book')hud.toggleBook(false)
    else hud.modal('')
    panel=''
    if(modalBack&&modalBack.isConnected&&!modalBack.closest('[hidden]'))modalBack.focus({preventScroll:true})
    modalBack=null
 }
 function showPanel(name){
    modalBack=document.activeElement
    panel=name
    if(name==='book')hud.toggleBook(true,Math.max(0,v.index))
    else {hud.modal(name);hud.dialog.querySelector('button').focus({preventScroll:true})}
 }
 function tell(text){v.alert=text;alertEnd=v.t+1.7}
 const setPanel=()=>{document.body.dataset.screen=panel||(v.deal>=0?v.deal<4.13?'landing':'board':v.index>=0?('animal'+v.index):v.tour?'tour':'home')}
 function visit(i){
   if(visited.has(i))return
   visited.add(i);save();hud.updateVisits(visited)
 }
 function lightToggle(){
   if(v.index===4&&!v.override){v.night=1;v.override=true;light=1}
   light=1-light
   lightSwitch={from:v.night,start:v.t}
   sound.play('night',light);save()
 }
 function restart(){
    v.index=-1;v.focus=0;v.local=0;v.override=false;v.tour=false;v.tourWeight=0
    v.deal=0;v.alert='';v.selected=-1;v.moveTime=999
    deck=opening('ai')
    v.match=initial(deck)
    afterDeal=0;fly();sound.cancel();sound.play('deal')
 }
 function room(){
    v.tour=false;v.paused=false
    v.index=-1;v.focus=0;v.local=0;v.override=false;v.deal=-1;v.match=null;v.selected=-1;v.moveTime=999
    deck=null;v.alert='';v.intro=3;fly()
 }
 function dip(fn,span=.47){
    // A short shutter close is used only for leaving a completed board or changing animals.
    transition={kind:'cut',span,fn,finished:false,q:0}
 }
 function focus(i){
   if(i<0||i>7)return
   fly()
   v.index=i;v.tour=false;v.paused=false;v.alert=''
   v.override=false;v.local=0;v.pan=0
   const distance=Math.abs(wrap(marks[i][5]-v.yaw))
   let span=less?.21:.806+.222*distance
   transition={kind:'in',q:0,span}
   sound.cancel();sound.play('focus',i)
 }
 function goAnimal(i){
   if(i===v.index&&v.focus>=.99){replay();return}
   if(v.focus>.01){
     const current=v.index
     fly();sound.cancel();sound.play('focus',i)
     // A short move back shows the two neighboring locations on the same revolving stage.
     transition={kind:'out',next:i,q:0,span:less?.162:.617,origin:v.focus}
     return
   }
   focus(i)
 }
 function replay(){v.local=0;v.pan=0;sound.cancel();sound.play('actor',v.index)}
 function back(force=false){
    if(panel){closeModal();return}
    if(v.deal>=0){
       if(v.match?.ply&&!v.match.result&&!force){showPanel('home');return}
       sound.cancel();sound.play('tap');dip(room);return
    }
    if(v.index>=0){
       if(transition?.kind==='out')return
       fly();sound.cancel()
       let d=Math.abs(wrap(marks[v.index][5]-v.yaw))
       transition={kind:'out',q:0,span:less?.164:.719+.142*d,origin:v.focus}
    }else if(v.tour){room()}
 }
 function command(key){
    sound.wake()
    if(panel){
       const mode=panel
       if(key==='dismiss'||key==='escape'){closeModal();sound.play('tap');return}
       if(key==='accept'){
          closeModal()
          if(mode==='deal')dip(restart)
          else if(mode==='home')back(true)
          return
       }
       if(key.startsWith('animal')&&mode==='book'){closeModal();goAnimal(+key.slice(6))}
       return
    }
    if(key==='audio'){soundOn=!soundOn;sound.enable(soundOn);save();hud.audioState(soundOn);sound.play('tap');return}
    if(key==='night'){lightToggle();return}
    if(key==='home'||key==='escape'){back();return}
    if(transition||v.intro<1.53)return
    switch(key){
     case 'book':case 'help':sound.play('tap');showPanel(key);break
     case 'tour':v.tour=true;v.paused=false;velocity=0;sound.play('tap');break
     case 'pause':v.paused=!v.paused;sound.play('tap');break
     case 'replay':if(v.index>=0)replay();break
     case 'next':if(v.index>=0)goAnimal((v.index+1)%8);break
     case 'prev':if(v.index>=0)goAnimal((v.index+7)%8);break
     case 'deal':
       if(v.index>=0)return
       if(v.deal<0)restart()
       else if(v.match?.ply&&!v.match.result)showPanel('deal')
       else dip(restart)
       break
    }
 }
 function move(m){
   const s=v.match
   if(!can(s,m))return false
   v.match=resolve(s,m,deck)
   v.moveTime=0;v.alert='';v.selected=-1;moveDone=false
   sound.play(v.match.last.type)
   return true
 }
 function pick(i){
   const s=v.match
   if(i<0||v.deal<4.13||s.result||s.side<0)return
   if(s.last&&v.moveTime<showtime(s.last.type))return
   v.alert=''
   const p=s.board[i]
   if(p===COVER){move({a:i,b:i});return}
   if(team(p)===1){
      sound.play('tap')
      v.selected=v.selected===i?-1:i;return
   }
   if(v.selected<0){tell(p?'这是青方，试试红色底座的棋子':'先选一只红方木灵');return}
   if(!move({a:v.selected,b:i})){
      if(!p)v.selected=-1
      tell(p?'只能吃相邻且能战胜的对手':'每次只能上下左右走一格')
   }
 }
 function nearest(x,y,centres,scale,yy=0){
    let score=Infinity,index=-1
    centres.forEach(([cx,cy],i)=>{
       const d=Math.hypot(x-cx,(y-cy-yy)*1.143)
       if(d<=scale&&d<score){score=d;index=i}
    })
    return index
 }
 function target(x,y){
   const {w,h}=lens.view
   if(v.match){
      const {cells}=info
      if(cells.length!==16)return -1
      const size=slotsGap(cells)
      const idx=nearest(x,y,cells,size*.736,size*.049)
      return idx
   }
   const width=Math.max(24,Math.min(w*.076,h*.084))
   let i=nearest(x,y,info.stars,width,width*.261)
   if(i>=0)return i
   if(info.germ&&Math.hypot(x-info.germ[0],y-info.germ[1])<width*1.093)return 8
   return -1
 }
 function slotsGap(cells){return (cells[7][0]-cells[4][0])/3}
 const down=e=>{
   if(!e.isPrimary||e.button!==0||pressed||panel||transition)return
   sound.wake()
   velocity=0
   if(v.intro<1.32){v.intro=2.46;return}
   let x=e.clientX,y=e.clientY
   pressed={startX:x,startY:y,x,y,at:e.timeStamp,moved:false,id:e.pointerId,key:target(x,y)}
   canvas.setPointerCapture(e.pointerId)
   if(v.deal<0&&v.index<0)canvas.style.cursor='grabbing'
 }
 const drag=e=>{
   const x=e.clientX,y=e.clientY
   if(panel||transition)return
   if(!pressed||e.pointerId!==pressed.id){
      if(e.pointerType==='mouse'&&!pressed){
        let over=v.index>=0||target(x,y)>=0
        canvas.style.cursor=over?'pointer':v.deal<0?'grab':'default'
      }
      return
   }
   let dx=x-pressed.x,dist=x-pressed.startX,dt=clamp((e.timeStamp-pressed.at)/1000,.008,.1)
   if(!pressed.moved&&Math.hypot(dist,y-pressed.startY)>6)pressed.moved=true
   if(pressed.moved&&v.index<0&&v.deal<0){
     const delta=-dx/Math.min(lens.view.w*.428,lens.view.h*.604)
     v.yaw+=delta;velocity=clamp(.46*velocity+.54*delta/dt,-3.83,3.83)
     if(v.tour)v.paused=true
   }
   if(pressed.moved&&v.index>=0)v.pan=clamp(-dist/lens.view.w*.79,-.214,.214)
   pressed.x=x;pressed.y=y;pressed.at=e.timeStamp
 }
 const up=e=>{
    const p=pressed
    if(!p||p.id!==e.pointerId)return
    const dist=e.clientX-p.startX
    pressed=null;canvas.style.cursor='grab'
    if(e.type!=='pointerup'||panel||transition){velocity=0;return}
    if(e.timeStamp-p.at>85)velocity=0
    if(v.index>=0){
       if(!p.moved)replay()
       else if(Math.abs(dist)>Math.min(48,lens.view.w*.127))command(dist>0?'prev':'next')
       return
    }
    if(p.moved)return
    if(v.match){pick(p.key);return}
    const i=p.key
    if(i===8)command('deal')
    else if(i>=0)goAnimal(i)
 }
 canvas.addEventListener('pointerdown',down)
 canvas.addEventListener('pointermove',drag)
 for(let key of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(key,up)
 hud.app.addEventListener('click',e=>{
    const button=e.target.closest('[data-go]')
    if(button&&!button.closest('[hidden],[inert]'))command(button.dataset.go)
    else if(e.target===hud.panel||e.target===hud.dialog)command('dismiss')
 })
 document.addEventListener('keydown',e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return
    if(e.code==='Escape'){command('escape');return}
    if(panel)return
    if(e.code==='ArrowRight'||e.code==='ArrowLeft'){
       const dir=e.code==='ArrowRight'?1:-1
       if(v.index>=0)command(dir===1?'next':'prev')
       else if(v.deal<0)velocity=dir*3.891
    }
    if((e.code==='Space'||e.code==='Enter')&&!document.activeElement?.closest('button')){
       e.preventDefault()
       if(v.index>=0)command('replay')
       else if(v.tour)command('pause')
       else if(!v.match)command('deal')
    }
 })
 function advance(dt){
   v.t+=dt;v.intro+=dt
   if(lightSwitch){
     const k=step(v.t-lightSwitch.start,0,.784)
     v.night=lerp(lightSwitch.from,light,k)
     if(k===1)lightSwitch=null
   }
   if(!pressed){
      v.pan*=Math.exp(-dt*8.5)
      if(v.deal<0&&v.index<0){
         v.yaw+=velocity*dt;velocity*=Math.exp(-dt*4.051)
         if(v.tour&&!v.paused)v.yaw+=dt*TAU/18.6
         if(Math.abs(v.yaw)>30)v.yaw=wrap(v.yaw)
      }
   }
   const dw=dt*1.72
   v.tourWeight=clamp(v.tourWeight+(v.tour?dw:-dw))
   if(transition){
     const tr=transition
     tr.q+=dt
     const progress=clamp(tr.q/tr.span)
     if(tr.kind==='cut'){
        v.curtain=Math.sin(progress*pi)**1.47
        hud.app.style.opacity=1-v.curtain
        if(!tr.finished&&progress>=.5){tr.fn();tr.finished=true}
        if(progress>=1){hud.app.style.opacity=1;v.curtain=0;transition=null}
     }else if(tr.kind==='in'){
        v.focus=progress
        if(progress>=1){
            transition=null;visit(v.index);replay()
        }
     }else if(tr.kind==='out'){
        v.focus=tr.origin*(1-progress)
        if(progress>=1){
          transition=null;room()
          if(tr.next!==undefined)focus(tr.next)
        }
     }
   }else if(v.index>=0&&v.focus>=1){
       v.local=Math.min(lengths[v.index],v.local+dt)
   }
   if(v.deal>=0){
      v.deal=Math.min(4.655,v.deal+dt)
      const s=v.match
      if(s?.last){
         v.moveTime+=dt
         const end=showtime(s.last.type)
         if(v.moveTime>=end&&!moveDone){moveDone=true;if(s.result)sound.play('finish',s.result.win)}
         if(!s.result&&s.side<0&&v.moveTime>=end+.58&&!transition){
            const m=decide(s)
            if(m)move(m)
         }
      }
      if(v.t>=alertEnd)v.alert=''
   }
 }
 function resized(){
    resize(load)
    if(panel){let p=panel;info=draw(v);if(p==='book')hud.toggleBook(true,Math.max(0,v.index));else hud.modal(p)}
 }
 let invalid=false
 addEventListener('resize',()=>{invalid=true})
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden)sound.pause()
   else{prior=0;sound.resume();invalid=true}
 })
 if(jump==='play'){v.intro=3;restart()}
 let frame=0,average=0
 function loop(now){
    const raw=prior?(now-prior)*.001:0
    prior=now
    if(invalid){resized();invalid=false}
    if(!document.hidden&&!panel){
       advance(Math.min(.088,raw))
       info=draw(v)
       if(raw>0&&raw<.24&&frame++>31){
         average=average?lerp(average,raw,.062):raw
         if(average>.0435)slow++;else slow=Math.max(0,slow-1)
         if(slow>33&&load>.66){load=Math.max(.65,load*.825);slow=0;average=0;invalid=true}
       }
    }
    setPanel()
    requestAnimationFrame(loop)
 }
 requestAnimationFrame(loop)
}
