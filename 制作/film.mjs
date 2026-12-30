import {launch,open,absolute} from './launch.mjs'
import {filmsInfo,FR,reel} from './story.mjs'
import {soundtrack} from './music.mjs'
import {ffmpeg} from '../三维/packages.mjs'
import {spawn,execFileSync} from 'node:child_process'
import {mkdirSync,statSync,existsSync,writeFileSync,readFileSync} from 'node:fs'
import {performance} from 'node:perf_hooks'
import {once} from 'node:events'
import assert from 'node:assert/strict'

const requested=process.argv.slice(2).filter(x=>!x.startsWith('--'))
const has=k=>process.argv.includes('--'+k)
const force=has('force')
const files=filmsInfo.filter(f=>requested.length===0||requested.includes(f.id))
const opts=['-loglevel','error','-hide_banner','-nostdin','-y']
const crf=19
const num=n=>String(n).padStart(5,'0')
const ready=p=>existsSync(p)&&statSync(p).size>10000
const audiofile=part=>absolute('校验/'+part.id+'.pcm')
function encode(part,frames){
 let out=absolute(part.file)
 const pcm=audiofile(part)
 if(!existsSync(pcm)||has('music'))console.log(part.id,soundtrack(part,pcm))
 assert.equal(statSync(pcm).size,Math.round(48000*part.n/FR)*4)
 const args=[...opts,'-threads','2','-framerate',String(FR),'-i',frames+'/%05d.jpg','-f','s16le','-ar','48000','-ac','2','-i',pcm,'-map','0:v','-map','1:a',
    '-c:v','libx264','-preset','faster','-threads','3','-pix_fmt','yuv420p','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709','-crf',String(crf),
    '-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-g','60','-c:a','aac','-b:a','192k','-movflags','+faststart','-metadata','title=动物棋 · '+part.title,out]
 execFileSync(ffmpeg,args,{stdio:'inherit'})
 console.log('Saved',part.file,(statSync(out).size/1e6).toFixed(2),'MB')
}
function collect(){
 if(filmsInfo.slice(0,3).some(p=>!ready(absolute(p.file))))return
 const list=absolute('校验/edit.txt')
 const timeline=filmsInfo.slice(0,3)
 writeFileSync(list,timeline.map(f=>"file '../"+f.file+"'\nduration "+(f.n/FR).toFixed(6)).join('\n'))
 const pcm=absolute('校验/reel.pcm')
 writeFileSync(pcm,Buffer.concat(timeline.map(f=>readFileSync(audiofile(f)))))
 execFileSync(ffmpeg,[...opts,'-f','concat','-safe','0','-i',list,'-f','s16le','-ar','48000','-ac','2','-i',pcm,'-map','0:v:0','-map','1:a:0','-c:v','copy','-c:a','aac','-b:a','192k','-movflags','+faststart','-metadata','title=灯影竹庭 · 环游、落蛋、八兽小戏',absolute(reel)],{stdio:'inherit'})
 console.log('Saved',reel)
}
let b,work,tag=''
try{
 for(let part of files){
   let size=part.wide?{w:1280,h:720,d:1.5,touch:false}:{w:390,h:844,d:2,touch:true}
   const folder=absolute('校验/render-'+part.id)
   mkdirSync(folder,{recursive:true})
   if(!has('audioOnly')&&!has('encodeOnly')){
     let missing=Array.from({length:part.n},(_,j)=>j).filter(j=>force||!ready(folder+'/'+num(j)+'.jpg'))
     if(missing.length){
        const stamp=performance.now()
        console.log('Start',part.id,part.n,'frames',size,missing.length,'pending')
        if(!b)b=await launch()
        if(!work||tag!==size.w){
           if(work)await work.page.close()
           work=await open(b,size)
           tag=size.w
        }
        const {draw,errors,page}=work
        await page.evaluate(()=>window.film.hud.updateVisits(new Set()))
        // Preflight each active shader program. Every output frame re-evaluates world space.
        const warm=part.id==='8'?[0,2.7,6.1,10.1,14.03,18.05,21.99,26.2,30.27]:part.id==='tour'?[3,10,13]:[1.193,2.63,3.23,6.39,8.586,10.58]
        for(let t of warm)await draw(part.frame(t))
        for(let [idx,j] of missing.entries()){
           const time=j/FR,v=part.frame(time)
           let state=await draw(v)
           if(v.deal>=3.7&&v.deal<4.27)assert.equal(state.settled,16)
           if(errors.length)throw new Error(errors.join('\n').slice(0,360))
           let buffer=await page.screenshot({type:'jpeg',quality:96,timeout:90000,animations:'allow'})
           if(buffer.length<10000)throw Error('Empty frame: '+j)
           writeFileSync(folder+'/'+num(j)+'.jpg',buffer)
           if(idx%60===0||idx+1===missing.length)console.log(part.id,j+1,'/',part.n,((performance.now()-stamp)/1000).toFixed(1),'seconds')
        }
     }
   }
   if(!has('framesOnly'))encode(part,folder)
 }
 if(!has('framesOnly')&&(!requested.length||has('join')))collect()
}finally{if(b)await b.close()}
