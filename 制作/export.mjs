import {absolute,open,launch} from './launch.mjs'
import {sets,desktop,phone,angles} from './story.mjs'
import {existsSync,writeFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const args=process.argv.slice(2)
const requested=args.filter(a=>!a.startsWith('--'))
const keep=args.includes('--skip'), low=args.includes('--small')
let b=await launch()
const log=[]
try{
 let work,format
 for(const [k,list] of sets){
   if(requested.length&&!requested.includes(k))continue
   const wide=k==='横屏'
   if(!work||format!==wide){
      if(work)await work.page.close()
      format=wide
      const size=wide?desktop:phone
      console.log('Opening',size)
      work=await open(b,{...size, d:low?1:size.d})
   }
   const {page,draw,errors,snap}=work
   for(let [idx,item] of list.entries()){
      const file=item.file
      if(keep&&existsSync(absolute(file)))continue
      const state=item.state
      let info=await draw(state)
      if(item.count!=null)assert.equal(info.settled,item.count,file)
      if(item.panel)await page.evaluate(k=>{
         let {hud}=window.film
         if(k==='book'){
            hud.updateVisits(new Set([0,1,2,3,4,5,6,7]));hud.toggleBook(true,3)
         }else hud.modal(k)
         document.activeElement?.blur()
      },item.panel)
      if(item.state.deal>4.12&&!item.panel){
          const fits=await page.evaluate(()=>{
             const pos=[...document.querySelectorAll('.versus .nameplate')].map(n=>n.getBoundingClientRect())
             const near=window.film.draw
             return pos.every(p=>p.left>0&&p.right<innerWidth&&p.width>54)
          })
          assert(fits,'Nameplates clipped: '+file)
      }
      await snap(file,{type:'jpeg',quality:96})
      if(item.panel)await page.evaluate(()=>{
         let {hud}=window.film;hud.updateVisits(new Set());hud.toggleBook(false);hud.modal('')
      })
      if(errors.length)throw new Error(errors.join('\n').slice(0,660))
      const {calls,triangles,settled,flying}=info
      log.push({file,calls,triangles,settled,flying})
      console.log(`${k} ${idx+1}/${list.length}  ${file}  ${settled} settled, ${flying} airborne`)
   }
 }
 console.log('OK',log.length)
 writeFileSync(absolute('校验/渲染清单.json'),JSON.stringify(log,null,2))
}finally{await b.close()}
