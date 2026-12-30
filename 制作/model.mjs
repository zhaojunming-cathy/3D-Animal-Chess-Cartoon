import {absolute,open,launch,url} from './launch.mjs'
import {actorState,titles,character} from './story.mjs'
import {writeFileSync,copyFileSync,readFileSync,statSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await launch()
const fps=24
const f=absolute('工程/灯影竹庭.glb')
try{
 const {page,errors}=await open(b,{path:url('校验/studio.html'),w:390,h:844,d:1,chatty:true})
 const frames=[],markers=[]
 const pin=(name)=>markers.push([frames.length+1,name])
 const soft=x=>{let t=Math.min(1,Math.max(0,x));return t*t*(3-2*t)}
 pin('01  竹庭启幕')
 for(let j=0;j<12*fps;j++){
    if(j===72)pin('02  亭前花影')
    if(j===144)pin('03  桥与灯廊')
    if(j===216)pin('04  虎溪竹径')
    const t=j/fps,k=soft(t/12)
    frames.push({t:4.86+t,yaw:Math.PI*2*k,tour:true,night:soft((t-5)/1.21)*(1-soft((t-10)/1.7))})
 }
 pin('05  点击开始')
 for(let j=0;j<5*fps;j++){
    const d=j/fps
    if(j===32)pin('06  十六粒玉芽')
    if(j===55)pin('07  落盘')
    if(j===97)pin('08  十六颗就位')
    frames.push({deal:d,t:4.86+d,yaw:0})
 }
 for(let i=0;i<8;i++){
    pin(('0'+(9+i)).slice(-2)+'  '+character[i]+' · '+titles[i])
    for(let j=0;j<4*fps;j++){
      let q=Math.max(0,Math.min(j/fps-.258,3.369))
      frames.push({...actorState(i,q),t:7+j/fps-.258})
    }
 }
 const ret=await page.evaluate(async ([frames,fps])=>await window.film.bake(window.film,frames,fps),[frames,fps])
 const {cameras,...stats}=ret
 console.log('Bake result',stats)
 const dl=page.waitForEvent('download',{timeout:180000})
 await page.evaluate(()=>{let a=document.createElement('a');a.download='Garden.glb';a.href=window.ship;document.body.appendChild(a);a.click()})
 const download=await dl;await download.saveAs(f)
 assert.equal(statSync(f).size,ret.bytes)
 const bytes=readFileSync(f),head=JSON.parse(bytes.subarray(20,20+bytes.readUint32LE(12)))
 console.log('GLB',head.nodes.length,'nodes',head.meshes.length,'meshes',head.animations[0].channels.length,'channels')
 assert.equal(head.nodes.filter(n=>n.name?.startsWith('藏兽蛋 ')).length,16)
 assert.equal(head.nodes.filter(n=>n.name?.endsWith('_flight')).length,8)
 const names=head.nodes.map(n=>n.name)
 assert.equal(names.filter(n=>n==='小虎 • 抬眼').length,1)
 assert(head.animations[0].channels.length>200)
 if(errors.length)console.log('Warnings',errors.length)
 writeFileSync(absolute('工程/镜头轨迹.json'),JSON.stringify({fps,markers,stats,cameras}))
}finally{await b.close()}
