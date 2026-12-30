import {launch,open,absolute,url} from './launch.mjs'
import {createInterface} from 'node:readline'
import {execFileSync} from 'node:child_process'
import {performance} from 'node:perf_hooks'
const stdin=createInterface({input:process.stdin,crlfDelay:Infinity,terminal:false})
const browser=await launch()
let work,key,now=()=>performance.now()
try{
 async function run({shots=[{}],build=false,reload=false,d=1}){
  let t0=now()
  if(build)execFileSync(process.execPath,[absolute('三维/build.mjs'),'--film'])
  console.log('[start]',(now()-t0).toFixed())
  for(let [i,input] of shots.entries()){
    const {id='t'+i,w=390,h=844,exec,output,...state}=input
    let tag=d+''
    if(!work||key!==tag){
      if(work)await work.page.close()
      work=await open(browser,{w,h,d,touch:false,chatty:false})
      key=tag
    }else if((build||reload)&&i===0){
      work.errors.length=0
      await work.page.reload({timeout:180000})
      await work.page.waitForFunction(()=>window.fatal||!!window.film,undefined,{timeout:180000})
      const fault=await work.page.evaluate(()=>window.fatal)
      if(fault)throw Error(fault.slice(0,520))
    }
    const {page,draw,snap}=work
    const size=page.viewportSize()
    if(w!==size.width||h!==size.height){
      await page.setViewportSize({width:w,height:h})
      await page.evaluate(()=>window.film.resize?.()||window.film.lens.resize(innerWidth,innerHeight,devicePixelRatio))
    }
    if(exec)console.log(await page.evaluate(exec))
    const info=await draw(state)
    if(output!=='none')await snap(output||'校验/'+id+'.jpg')
    if(i===0||state.verbose)console.log(JSON.stringify(info).slice(0,440))
    console.log(id,(now()-t0).toFixed()+'ms')
  }
  console.log('done',work.errors.length)
 }
 console.log('review ready')
 for await(let line of stdin){
   if(line==='quit')break
   try{await run(JSON.parse(line))}catch(e){console.error(e.stack?.slice(0,910)||e.message)}
 }
}finally{await browser.close()}
