import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {openPhone} from '../三维/phone.mjs'
import {fromModules,root} from '../三维/packages.mjs'
const sharp=fromModules('sharp'),readQR=fromModules('jsqr')
export async function test(server,{draft=false}={}){
 const {link,albumLink,desktopLink,localLink}=server
 const bytes=readFileSync(resolve(root,'灯影竹庭.html'))
 const head=async url=>fetch(url,{method:'HEAD'})
 const page=await (await fetch(localLink)).text()
 const codes=page.match(/<svg\b[\s\S]*?<\/svg>/g)
 assert.equal(codes.length,albumLink?2:1)
 for(let [i,c] of codes.entries()){
   const {data,info:{width,height}}=await sharp(Buffer.from(c)).resize(510,510).ensureAlpha().raw().toBuffer({resolveWithObject:true})
   const qr=readQR(new Uint8ClampedArray(data),width,height)
   assert.equal(qr?.data,i===0?link:albumLink)
 }
 console.log('QR codes decoded',codes.length)
 for(let prefix of [link,desktopLink]){
   let tmp=await fetch(prefix,{headers:{'Accept-Encoding':'gzip'}})
   assert.equal(tmp.headers.get('Content-Encoding'),'gzip')
   assert(bytes.equals(Buffer.from(await tmp.arrayBuffer())))
   tmp=await head(prefix+'/灯影竹庭.html')
   assert.equal(tmp.status,200)
   assert.equal((await head(prefix+'/工程/灯影竹庭.blend')).status,404)
   assert.equal((await head(prefix+'/三维/phone.mjs')).status,404)
 }
 assert.equal((await fetch(link,{method:'PUT'})).status,405)
 assert.equal((await head(new URL('/',link))).status,404)
 assert.equal((await head(new URL(server.stop,link))).status,404)
 if(albumLink){
   const album=await (await fetch(albumLink)).text()
   assert(album.includes('八兽小戏')&&album.includes('十六颗蛋落盘'))
   const list=JSON.parse(readFileSync(resolve(root,'三维/画册目录.json'),'utf8'))
   if(!draft)assert.equal(list.length,219)
   for(let file of list)assert.equal((await head(albumLink+file)).status,200,file)
   const file='影片/灯影竹庭-手机连看.mp4'
   const video=readFileSync(resolve(root,file))
   const partial=range=>fetch(albumLink+file,{headers:{Range:'bytes='+range}})
   for(let [r,a,b] of [['0-1',0,2],['24977-26610',24977,26611],['-97',video.length-97,video.length],[(video.length-100)+'-',video.length-100,video.length]]){
      const clip=await partial(r)
      assert.equal(clip.status,206)
      assert.equal(clip.headers.get('Content-Range'),`bytes ${a}-${b-1}/${video.length}`)
      assert.equal(clip.headers.get('Content-Type'),'video/mp4')
      assert(video.subarray(a,b).equals(Buffer.from(await clip.arrayBuffer())))
   }
   assert.equal((await partial(video.length+'-')).status,416)
   console.log('All album files and 5 media range requests passed',list.length)
 }
 console.log('Game, controls and links passed')
}
if(import.meta.url===new URL('file://'+process.argv[1]).href){
 const server=await openPhone({test:true})
 try{
   await test(server,{draft:process.argv.includes('--draft')})
   assert.equal((await fetch(new URL(server.stop,server.localLink),{method:'POST'})).status,200)
 }finally{server.stopAll()}
}
