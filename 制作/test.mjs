import {launch,open} from './launch.mjs'
const b=await launch()
const arr=JSON.parse(process.argv[2]||'[{}]')
let P
try{
 for(let [i,input] of arr.entries()){
   const {id='p'+i,w=390,h=844,d=1,exec,output,...state}=input
   const key=[w,h,d].join(',')
   if(P?.key!==key){
     if(P)await P.page.close()
     P=await open(b,{w,h,d,chatty:!!process.env.MORE})
     P.key=key
     console.log(await P.page.evaluate(()=>{const gl=window.film.lens.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'gpu'}))
   }
   if(exec)console.log(await P.page.evaluate(exec))
   const t=Date.now()
   let info=await P.draw(state)
   if(!output||output!=='none')await P.snap(output||'校验/'+id+'.jpg')
   console.log(id,(Date.now()-t)+'ms',JSON.stringify(info))
   if(P.errors.length)throw Error(P.errors.length+' errors')
 }
}finally{await b.close()}
