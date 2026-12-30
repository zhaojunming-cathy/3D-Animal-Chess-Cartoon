import {launch,open} from './launch.mjs'
import {drops,featured,angles,following} from './story.mjs'
import {opening,validate,beats,initial,can,resolve,DECK,apply,COVER,position} from '../三维/rules.mjs'
import {decide} from '../三维/mind.mjs'
import assert from 'node:assert/strict'
function mechanics(){
  let n=42,moves=0
  const rng=()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296}
  assert.ok(beats(8,-1)&&beats(-2,8)&&beats(4,-4)&&!beats(1,-8)&&!beats(-1,-2))
  assert.throws(()=>validate({grid:Array(16).fill(COVER),reserve:Array(16).fill(2)},true))
  for(let j=0;j<1000;j++){
    const d=opening('ai',rng)
    assert.deepEqual(validate(d,true),[])
    assert.equal(new Set(d.reserve).size,16)
    assert.ok(DECK.every(k=>d.reserve.includes(k)))
    if(j>11)continue
    let s=initial(d)
    while(!s.result){
       const m=decide(s,rng)
       assert(can(s,m))
       s=resolve(s,m,d);moves++
       assert.equal(s.board.filter(x=>x===COVER).length,Object.values(s.hidden).reduce((a,b)=>a+b))
       assert.equal(s.board.filter(Boolean).length,s.counts[1]+s.counts[-1])
       assert.ok(s.ply<784)
    }
  }
  const win=apply(initial(position([8,-1,...Array(14).fill(0)])),{a:0,b:1})
  assert.equal(win.last.type,'upset')
  assert.equal(win.result.win,1)
  assert.equal(apply(initial(position([5,-5,...Array(14).fill(0)])),{a:0,b:1}).result.win,0)
  console.log('1000 deals / 12 matches / '+moves+' legal actions passed')
}
async function diagrams(b){
 const {page:p,errors,draw}=await open(b)
 let counts=[]
 for(let d of drops){
   const info=await draw(d.state)
   assert.equal(info.settled,d.count,d.file);counts.push(info.settled)
 }
 for(let d of angles.slice(0,8)){
   const {stars}=await draw(d.state)
   assert.equal(stars.length,8)
   assert(stars.every(([x,y])=>x>=0&&x<=390&&y>=0&&y<=844),d.file)
 }
 const titles=[]
 for(let d of featured){
   await draw(d.state)
   titles.push(await p.locator('#closeup .bloom b').textContent())
 }
 assert.equal(new Set(titles).size,8)
 const pins=p.locator('.pin:not([hidden])')
 await draw(following.at(-1).state)
 assert.equal(await pins.count(),16)
 for(let side of ['.red','.jade']){
   const ids=await p.locator('.pin'+side+':not([hidden])').allTextContents()
   assert.deepEqual(ids.sort(),'12345678'.split(''))
 }
 console.log('Angles, actors, lineup and drops',counts.join('/'))
 for(let [w,h] of [[320,568],[390,844],[844,390],[768,1024],[1024,768],[1440,810]]){
   await p.setViewportSize({width:w,height:h})
   await p.evaluate(()=>window.film.resize())
   for(let d of [angles[0],featured[0],drops.at(-1)]){
     const info=await draw(d.state)
     if(d===drops.at(-1)){
       assert.equal(info.cells.length,16)
       assert(info.cells.every(([x,y])=>x>0&&y>0&&x<w&&y<h))
     }
     let outside=await p.evaluate(()=>{
       let outside=[]
       for(const btn of document.querySelectorAll('button,.nameplate,.move p')){
         const r=btn.getBoundingClientRect()
         if(r.width>0&&r.height>0&&!btn.closest('[hidden],[inert]')&&(r.left<-.6||r.top<-.6||r.right>innerWidth+.6||r.bottom>innerHeight+.6))outside.push([btn.title||btn.textContent||btn.className,Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)])
       }
       return outside
     })
     assert.deepEqual(outside,[],`layout ${w}×${h} ${d.file} ${JSON.stringify(outside)}`)
   }
 }
 console.log('6 responsive sizes passed')
 assert.deepEqual(errors,[])
 await p.close()
}
async function live(b){
 let start=Date.now()
 const {page:p,errors,snap}=await open(b,{d:2,film:false})
 console.log('Live ready ms',Date.now()-start)
 p.setDefaultTimeout(62000)
 const on=selector=>p.waitForFunction(s=>!!document.querySelector(s),selector)
 const screen=name=>p.waitForFunction(w=>document.body.dataset.screen===w,name)
 const tap=key=>p.locator(`[data-go="${key}"]:visible`).first().tap()
 const home=()=>on('#home:not([inert]):not([hidden]) .goldKey')
 const close=()=>on('#closeup:not([inert]):not([hidden])')
 await home()
 await snap('校验/touch-home.jpg')
 await tap('night')
 await on('[data-go=night][aria-pressed=true]')
 await tap('audio')
 await on('[data-go=audio][aria-pressed=false]')
 await tap('tour');await screen('tour')
 await p.mouse.move(300,441);await p.mouse.down();await p.mouse.move(65,433,{steps:9});await p.mouse.up()
 await p.waitForFunction(()=>document.querySelector('[data-go=pause]').textContent==='继续')
 await tap('pause')
 await tap('home');await home()
 await tap('book');await screen('book')
 await tap('animal6');await screen('animal6');await close()
 await p.waitForTimeout(440)
 await tap('next');await screen('animal7');await close()
 await p.waitForTimeout(408)
 await tap('replay');await tap('home');await home()
 await p.waitForTimeout(590)
 await tap('deal');await screen('landing');await screen('board')
 assert.doesNotMatch(await p.locator('.versus').textContent(),/电脑/)
 await snap('校验/touch-board.jpg')
 await tap('help');await screen('help')
 await tap('dismiss');await screen('board')
 await p.touchscreen.tap(156,440)
 await p.waitForFunction(()=>document.querySelector('.versus>b').textContent==='第 3 手')
 assert.equal(await p.locator('.pin:not([hidden])').count(),2)
 await snap('校验/touch-3.jpg')
 await tap('deal');await screen('deal')
 await tap('dismiss');await screen('board')
 await tap('home');await on('#question:not([hidden]) .accept')
 await tap('accept');await home()
 assert.deepEqual(errors,[])
 console.log('Touch controls, drag, tour, animal book, game, AI reply, modals passed',Date.now()-start,'ms')
}
mechanics()
if(!process.argv.includes('--rules')){
 const b=await launch()
 try{
   if(!process.argv.includes('--live'))await diagrams(b)
   if(!process.argv.includes('--diagrams'))await live(b)
 }finally{await b.close()}
}
