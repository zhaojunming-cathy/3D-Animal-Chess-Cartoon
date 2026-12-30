import {launch,url} from './launch.mjs'
import {openPhone} from '../三维/phone.mjs'
import assert from 'node:assert/strict'
const b=await launch()
const server=process.argv.includes('--phone')?await openPhone({test:true}):null
try{
 const p=await b.newPage({viewport:{width:390,height:844},deviceScaleFactor:2,hasTouch:true,isMobile:true})
 p.on('pageerror',e=>{throw e})
 p.on('console',m=>{if(m.type()==='error')console.log('error',m.text().slice(0,80))})
 await p.addInitScript(()=>{
    window.stages=[]
    let memo=''
    const observer=new MutationObserver(()=>{
       const intro=document.querySelector('#boot small')
       const k=document.body?.dataset?.ready?'ready':intro?.textContent
       if(k&&memo!==k){
          memo=k
          stages.push([k,Math.round(performance.now())])
          if(k==='ready')observer.disconnect()
       }
    })
    observer.observe(document,{childList:true,attributes:true,subtree:true})
 })
 p.setDefaultTimeout(135000)
 await p.goto((server?.link||url('灯影竹庭.html'))+(process.argv.includes('--full')?'#play':''))
 await p.waitForFunction(()=>document.body.dataset.ready)
 console.log(await p.evaluate(()=>window.stages))
 await p.waitForFunction(()=>['home','board'].includes(document.body.dataset.screen))
 const result=await p.evaluate(()=>new Promise(resolve=>{
    let end=performance.now()+6250,t=0,all=[]
    function loop(v){
       if(t!==0)all.push(v-t)
       t=v
       if(v<end)return requestAnimationFrame(loop)
       let sorted=all.slice(-Math.round(all.length*.6)).sort((a,b)=>a-b)
       let c=document.getElementById('garden'),g=c.getContext('webgl2'),e=g.getExtension('WEBGL_debug_renderer_info')
       resolve({renderer:e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):'webgl',w:c.width,h:c.height,frames:all.length,p50:sorted[Math.floor(sorted.length*.5)],p90:sorted[Math.floor(sorted.length*.9)]})
    }
    requestAnimationFrame(loop)
 }))
 console.log(result)
 assert(result.frames>0)
}finally{await b.close();server?.stopAll()}
