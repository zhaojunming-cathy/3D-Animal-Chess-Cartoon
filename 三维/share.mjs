// Static local album. Only generated gallery assets listed in the build manifest are served.
// Blender project files, development sources and the rest of the workspace stay on the Mac.
import {statSync,readFileSync,existsSync,createReadStream,realpathSync,lstatSync} from 'node:fs'
import {extname,resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url))
const types={'.mp4':'video/mp4','.html':'text/html; charset=UTF-8','.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png'}
function finish(res,code,extra={}){
  res.writeHead(code,{'Content-Length':0,...extra});res.end()
}
export function album(route){
 const files=new Map(),manifest=resolve(root,'三维/画册目录.json')
 if(!existsSync(manifest)||!existsSync(resolve(root,'看稿.html')))return null
 for(let f of JSON.parse(readFileSync(manifest,'utf8'))){
    let ext=extname(f),mime=types[ext]
    if(!mime||!/^((手机|横屏|分镜|图板|影片|预览)\/[^/]+\.(jpg|webp|mp4)|工程\/(木灵庭院|十六颗蛋)-棚拍\.jpg|原料\/云竹嵌玉\.png|看稿\.html)$/.test(f))continue
    let path=resolve(root,f)
    if(!existsSync(path)||lstatSync(path).isSymbolicLink()||!realpathSync(path).startsWith(realpathSync(root)+sep))continue
    const o=statSync(path)
    if(o.isFile())files.set(f,{path,mime,size:o.size})
 }
 return function serve(req,res,touch){
    let f
    try{f=decodeURIComponent(req.url.slice(route.length+1).split('?')[0])||'看稿.html'}catch{return finish(res,400)}
    const file=files.get(f)
    if(!file)return finish(res,404)
    touch()
    let start=0,end=file.size-1
    const headers={'Content-Type':file.mime,'Content-Length':file.size,'X-Content-Type-Options':'nosniff','Cache-Control':'private, max-age=600','Accept-Ranges':'bytes','Referrer-Policy':'no-referrer'}
    if(req.headers.range){
       const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range)
       const rangeError=()=>finish(res,416,{'Content-Range':'bytes */'+file.size})
       if(!m||(!m[1]&&!m[2]))return rangeError()
       if(m[1]){
         start=Number(m[1]);if(m[2])end=Math.min(end,Number(m[2]))
       }else start=Math.max(0,file.size-Number(m[2]))
       if(start>end||start>=file.size)return rangeError()
       headers['Content-Length']=end-start+1
       headers['Content-Range']=`bytes ${start}-${end}/${file.size}`
    }
    res.writeHead(req.headers.range?206:200,headers)
    if(req.method==='HEAD'){res.end();return}
    const stream=createReadStream(file.path,{start,end})
    stream.on('error',()=>res.destroy())
    res.on('close',()=>stream.destroy())
    stream.pipe(res)
 }
}
