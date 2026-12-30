import {launch,absolute} from './launch.mjs'
import {openPhone} from '../三维/phone.mjs'
import assert from 'node:assert/strict'
const b=await launch()
const access=await openPhone({test:true})
try{
 const p=await b.newPage({viewport:{width:908,height:692},deviceScaleFactor:1,hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 const errors=[]
 p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),new URL(r.url()).pathname.slice(25)])})
 p.on('pageerror',e=>errors.push(e.stack))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,120))})
 p.setDefaultTimeout(125000)
 const snap=async name=>p.screenshot({type:'jpeg',quality:90,path:absolute('校验/route-'+name+'.jpg')})
 await p.goto(access.localLink)
 await snap('qr')
 await p.locator('nav button').nth(1).tap()
 assert.equal(await p.locator('footer a').getAttribute('href'),access.albumLink)
 await p.setViewportSize({width:390,height:844})
 await p.goto(access.albumLink)
 await p.locator('#act1 .shot').last().tap()
 await p.waitForFunction(()=>document.querySelector('#inspect .big').naturalWidth>0)
 await snap('mouse')
 await p.locator('#try').tap()
 await p.waitForFunction(()=>!!document.body.dataset.ready)
 await p.waitForFunction(()=>document.body.dataset.screen==='animal7')
 assert.equal(await p.locator('.medallion b').innerText(),'八 · 鼠')
 await p.waitForTimeout(1164)
 await snap('mouse-live')
 await p.evaluate(()=>{document.getElementById('boot').hidden=false})
 await snap('boot')
 assert.deepEqual(errors,[])
 console.log('QR -> album -> mouse portrait -> interactive mouse passed')
}finally{access.stopAll();await b.close()}
