import {seal,icon} from './badge.mjs'
import {modules,fromModules} from './packages.mjs'
const {build}=fromModules('esbuild')
import {readFileSync as read,writeFileSync as write} from 'node:fs'
import {dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {gzipSync} from 'node:zlib'
const folder=dirname(fileURLToPath(import.meta.url))
process.chdir(folder)


const baking=process.argv.includes('--bake')
const film=baking||process.argv.includes('--film')
const sharp=fromModules('sharp')
const band=await sharp(read('../原料/云竹嵌玉.png')).webp({quality:92}).toBuffer()
const parts=[],pack={lights:read('../原料/lights.bin').toString('base64'),models:[],textureIds:[],garden:band.toString('base64')}
function part(buf){
 let k=parts.findIndex(t=>t.equals(buf))
 if(k<0){k=parts.length;parts.push(buf)}
 return k
}
for(let s of ['elephant','lion','tiger','leopard','wolf','dog','cat','mouse']){
 const b=read('../原料/'+s+'.glb'),k=b.readUint32LE(12),gl=JSON.parse(b.subarray(20,20+k))
 const list=[];let left=0
 const chunks=gl.images.map(i=>gl.bufferViews[i.bufferView]).sort((a,b)=>a.byteOffset-b.byteOffset)
 for(let v of chunks){
   const j=k+28+(v.byteOffset||0)
   list.push(part(b.subarray(left,j)),part(b.subarray(j,j+v.byteLength)));left=j+v.byteLength
 }
 list.push(part(b.subarray(left)));pack.models.push(list)
 pack.textureIds.push(gl.images.map(image=>list[2*chunks.indexOf(gl.bufferViews[image.bufferView])+1]))
}
pack.chunks=parts.map(b=>{
 let z=gzipSync(b,{level:7})
 return z.length<b.length*.9?'g'+z.toString('base64'):'r'+b.toString('base64')
})

const js=await build({absWorkingDir:folder,entryPoints:['main.js'],define:{__FILM__:String(film),__BAKE__:String(baking)},nodePaths:[modules],bundle:true,minify:true,format:'iife',target:['es2020'],write:false})
const program=js.outputFiles[0].text.replace('__assetpack__',()=>JSON.stringify(pack))
const str=k=>read(k,'utf8'), base=k=>read('../原料/'+k).toString('base64')
let html=str('stage.html').replace('<!--crest-->',()=>seal).replace('<style>',()=>icon+'<style>').replace('/*style*/',()=>str('views.css')).replace('<!--symbols-->',()=>str('符号.svg'))
html=html.replaceAll(/@@([a-z]+)@@/g,(_,id)=>'data:image/'+(id==='players'?'jpeg':id==='portraits'?'png':'webp')+';base64,'+base(id+(id==='players'?'.jpg':id==='portraits'?'.png':'.webp')))
html=html.replace('/*bundle*/',()=>program).replace('</head>',()=>'<!--\n'+str(modules+'/three/LICENSE')+'\n'+str(modules+'/fflate/LICENSE')+'-->\n</head>')
write(baking?'../校验/studio.html':film?'../校验/live.html':'../灯影竹庭.html',html)
console.log('HTML',Math.round(Buffer.byteLength(html)/1024),'KB')
