import {absolute,url,launch} from './launch.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
import {boards,sheet} from './layout.mjs'
const args=process.argv.slice(2)
mkdirSync(absolute('图板'),{recursive:true})
let b=await launch()
try{
 const page=await b.newPage({deviceScaleFactor:1})
 for(let item of boards){
    if(args.length&&!args.includes(item.id))continue
    const {width,html}=sheet(item)
    const doc='校验/sheet-'+item.id+'.html'
    writeFileSync(absolute(doc),html)
    await page.setViewportSize({width,height:632})
    await page.goto(url(doc),{waitUntil:'load',timeout:120000})
    const [overflow,n,hh]=await page.evaluate(async()=>{
       await document.fonts.ready
       await Promise.all([...document.images].map(i=>i.decode()))
       return [[...document.querySelectorAll('footer')].filter(o=>o.scrollWidth>o.clientWidth+2).map(o=>o.textContent),document.images.length,document.body.scrollHeight]
    })
    if(overflow.length)console.warn('Overflow!',item.id,overflow)
    console.log(item.id,width,hh,n)
    await page.screenshot({path:absolute(item.file),fullPage:true,type:'jpeg',quality:94,timeout:90000})
 }
}finally{await b.close()}
