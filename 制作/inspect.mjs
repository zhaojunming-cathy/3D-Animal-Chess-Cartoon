import {launch,url,absolute} from './launch.mjs'
import assert from 'node:assert/strict'
import {openPhone} from '../三维/phone.mjs'
const local=process.argv.includes('--phone')?await openPhone({test:true}):null
const b=await launch()
const errs=[]
const final=!process.argv.includes('--draft')
try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 p.on('console',m=>{if(m.type()==='error')errs.push(m.text().slice(0,310))})
 p.on('pageerror',e=>errs.push(e.stack))
 p.setDefaultTimeout(22000)
 const snap=async tag=>p.screenshot({type:'jpeg',quality:89,path:absolute('校验/catalog-'+tag+'.jpg')})
 const go=async (s)=>{
    await p.evaluate(selector=>document.querySelector(selector).scrollIntoView({block:'start',behavior:'instant'}),s)
    await p.waitForTimeout(240)
 }
 await p.goto(local?local.albumLink:url('看稿.html'))
 if(local)assert.equal(await p.locator('.file[download]').count(),0)
 await p.waitForFunction(()=>document.getElementById('movie').readyState>0)
 await p.evaluate(()=>document.fonts.ready)
 await snap('mobile')
 await p.locator('.clip').nth(2).tap()
 await p.waitForFunction(()=>document.getElementById('movie').currentTime>.212)
 await p.locator('#movie').evaluate(o=>o.pause())
 await go('#orbit')
 await snap('orbit')
 await p.locator('[data-tab=bare]').tap()
 await p.locator('#bare .shot').nth(2).tap()
 await p.waitForFunction(()=>document.querySelector('dialog img').naturalWidth>0)
 console.log('dialog',await p.evaluate(()=>[innerWidth,innerHeight,...['#inspect','.big','.dtop','#next'].map(k=>{let {top,left,width,height}=document.querySelector(k).getBoundingClientRect();return [left,top,width,height].map(Math.round)})]))
 await snap('max')
 await p.locator('#next').tap()
 assert.match(await p.locator('#try').getAttribute('href'),/#view-135/)
 await p.locator('#exit').tap()
 await go('#deal')
 await p.locator('#slow').tap()
 const seek=async id=>{
   const t=Number(await p.locator('#sc-input').getAttribute('max'))
   assert.ok(t>98)
   await p.locator('.sc-keys button').nth(id).tap()
   await p.waitForFunction(()=>{let o=document.querySelector('#sc-film');return o.paused&&!o.seeking&&o.readyState>=2})
   const [time,idx]=await p.evaluate(()=>[document.querySelector('#sc-film').currentTime,+document.querySelector('#sc-input').value])
   return [time,idx]
 }
 await p.waitForFunction(()=>document.getElementById('sc-film').currentTime>1.225&&+document.querySelector('#sc-input').value>2)
 let [time,idx]=await seek(3)
 assert.equal(idx,99)
 await snap('frame12')
 await p.locator('#sc-prev').tap()
 await p.waitForFunction(()=>!document.querySelector('#sc-film').seeking)
 assert.equal(+await p.locator('#sc-input').inputValue(),98)
 const r=await p.locator('#sc-film').evaluate(o=>o.currentTime)
 assert.ok(Math.abs(time-r-1/30)<.004)
 await p.locator('#sc-rate').tap()
 assert.equal(await p.locator('#sc-film').evaluate(o=>o.playbackRate),1)
 await seek(4)
 await p.locator('#sc-toggle').tap()
 await p.waitForFunction(()=>document.querySelector('#sc-toggle').textContent==='重播')
 await p.locator('#sc-exit').tap()
 await go('#cast')
 await p.locator('[data-tab=act0]').tap()
 await snap('act0')
 await p.locator('[data-tab=act2]').tap()
 await p.locator('#act2 .shot').nth(3).tap()
 assert.match(await p.locator('#try').getAttribute('href'),/#animal-4/)
 await p.keyboard.press('ArrowLeft')
 assert.match(await p.locator('#try').getAttribute('href'),/#animal-3/)
 await p.locator('#sample').tap()
 await p.waitForFunction(()=>document.querySelector('#sc-film').currentTime>9&&+document.querySelector('#sc-input').value>0)
 await seek(1)
 assert.match(await p.locator('#scope-title').innerText(),/痒痒/)
 await snap('frameTiger')
 await p.setViewportSize({width:1280,height:800})
 await snap('frameWide')
 await p.locator('#sc-exit').tap()
 assert.equal(await p.locator('#inspect[open]').count(),1)
 await p.keyboard.press('Escape')
 await p.waitForFunction(()=>!document.querySelector('#inspect').open)
 console.log('Frame step, slow motion, 1x stop, tiger clip passed')
 if(final){
   console.log('Decoding complete album')
   const count=await p.evaluate(async()=>{
      let n=0
      for(let i of Array.from(document.images).filter(o=>o!==document.querySelector('.big'))){
        i.loading='eager';await i.decode();n++
      }
      return n
   })
   console.log(count,'images')
 }
 for(const [width,height] of [[320,580],[360,780],[390,844],[430,932],[720,1024],[768,1024],[1024,768],[1280,800],[1600,925]]){
    await p.setViewportSize({width,height})
    await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}))
    const result=await p.evaluate(()=>{
        const over=[]
        for(let o of document.querySelectorAll('.card,.toggle,.pill,.name,.chapters,.line,.files,.plates,.plate,.bar,.clip,body')){
           if(o.clientWidth&&o.scrollWidth>o.clientWidth+3)over.push(o.nodeName+'.'+o.className+' by '+(o.scrollWidth-o.clientWidth))
        }
        return {win:innerWidth,w:document.body.scrollWidth,over}
    })
    console.log(width,result)
    assert(result.win+1>=result.w)
    if(final)assert.deepEqual(result.over,[])
    if(width===1280||width===320||width===768){await p.waitForTimeout(167);await snap('size'+width)}
 }
 await go('#desktop')
 await snap('desktop')
 await go('#models')
 await snap('models')
 if(errs.length)console.log('Errors',errs.slice(0,5))
 if(final)assert.equal(errs.length,0)
 console.log('Catalog ready')
}finally{await b.close();local?.stopAll()}
