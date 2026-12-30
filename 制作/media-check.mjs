import {ffmpeg,root} from '../三维/packages.mjs'
import {filmsInfo,reel,FR} from './story.mjs'
import {execFileSync} from 'node:child_process'
import {statSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
for(let {file,n,wide} of [...filmsInfo,{file:reel,n:filmsInfo.slice(0,3).reduce((a,p)=>a+p.n,0)}]){
  console.log('Checking',file)
  let p=resolve(root,file)
  assert(statSync(p).size>1000000)
  let txt=''
  try{execFileSync(ffmpeg,['-hide_banner','-nostdin','-i',p],{stdio:'pipe'})}catch(e){txt=e.stderr.toString()}
  const match=txt.match(/Duration: (\d+):(\d+):(\d+\.\d+)/)
  assert(match,txt.slice(-505))
  const length=+match[1]*3600+ +match[2]*60 + +match[3]
  console.log('seconds',length,'expected',n/FR)
  assert(Math.abs(length-n/FR)<.116)
  assert(txt.includes(wide?'1920x1080':'780x1688'))
  assert(txt.includes('Audio: aac'))
  assert(txt.includes('stereo'))
  assert(txt.includes('Video: h264'))
  assert(txt.includes('30 fps'))
  const t=execFileSync(ffmpeg,['-nostdin','-v','error','-xerror','-threads','2','-i',p,'-f','null','-'],{stdio:'pipe'})
  console.log('Decoded',file,'OK')
}
