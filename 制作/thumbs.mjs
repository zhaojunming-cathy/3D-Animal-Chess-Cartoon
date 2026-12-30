import {root,fromModules} from '../三维/packages.mjs'
import {resolve} from 'node:path'
import {existsSync,mkdirSync,statSync,writeFileSync} from 'node:fs'
import {sets} from './story.mjs'
import {boards} from './layout.mjs'
const sharp=fromModules('sharp')
sharp.concurrency(2)
const dir=resolve(root,'预览')
mkdirSync(dir,{recursive:true})
const files=[...sets.flatMap(([,arr])=>arr),...boards,...['木灵庭院-棚拍','十六颗蛋-棚拍'].map(k=>({file:'工程/'+k+'.jpg'}))]
const meta={}
for(let [j,{file}] of files.entries()){
 const path=resolve(root,file)
 if(!existsSync(path))continue
 const name=`预览/${String(j+1).padStart(3,'0')}.webp`
 const out=resolve(root,name)
 let width=file.includes('图板')?822:file.includes('横屏')?930:file.includes('工程')?1160:472
 if(!existsSync(out)||statSync(out).mtimeMs<statSync(path).mtimeMs)await sharp(path).resize({width}).webp({quality:88,effort:3}).toFile(out)
 const m=await sharp(path).metadata()
 meta[file]={thumb:name,width:m.width,height:m.height}
}
console.log('Web previews',Object.keys(meta).length)
writeFileSync(resolve(root,'校验/thumbs.json'),JSON.stringify(meta,null,2))
