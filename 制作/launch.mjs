import {fromModules,root} from '../三维/packages.mjs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
const playwright=fromModules('playwright-core')
export const absolute=(p)=>resolve(root,p)
export const url=(path='校验/live.html')=>pathToFileURL(absolute(path)).href
export async function launch(type=process.env.B||'chromium'){
 return playwright[type].launch(type==='chromium'?{channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-gpu-watchdog','--disable-background-timer-throttling','--disable-renderer-backgrounding','--allow-file-access-from-files']}: {})
}
export async function open(b,{w=390,h=844,d=1,touch=w<600,film=true,path,query='',chatty=false}={}){
 const errors=[],page=await b.newPage({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch,deviceScaleFactor:d})
 page.setDefaultTimeout(120000)
 page.on('pageerror',e=>{errors.push(e.stack);console.log(e.stack?.slice(0,320))})
 page.on('console',m=>{const t=m.text();if(m.type()==='error')errors.push(t);if(m.type()==='error'||chatty)console.log(t.slice(0,2000))})
 await page.goto((path||url(film?'校验/live.html':'灯影竹庭.html'))+query,{waitUntil:'load',timeout:180000})
 await page.waitForFunction(film=>window.fatal||(film?!!window.film:document.body.dataset.ready),film,{timeout:180000})
 const fault=await page.evaluate(()=>window.fatal)
 if(fault)throw Error(fault.slice(0,720))
 await page.evaluate(()=>document.fonts.ready)
 return {page,errors,draw:s=>page.evaluate(s=>window.film.draw(s),s),snap:(file,opts={})=>page.screenshot({path:absolute(file),...(file.endsWith('.jpg')?{type:'jpeg',quality:95}:{type:'png'}),...opts})}
}
