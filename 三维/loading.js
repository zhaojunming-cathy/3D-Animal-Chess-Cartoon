import {gunzipSync} from 'fflate'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
const pack=__assetpack__
function unbase(str){
 const data=atob(str),b=new Uint8Array(data.length)
 for(let i=0;i<b.length;i++)b[i]=data.charCodeAt(i)
 return b
}

export async function load(report=()=>{}){
 const gardenURL='data:image/webp;base64,'+pack.garden
 const garden=new T.TextureLoader().loadAsync(gardenURL)
 if(!__FILM__)document.querySelector('#boot').style.setProperty('--scene-band','url('+gardenURL+')')
 const textures=new Map()
 const pool=await Promise.all(pack.chunks.map(async s=>{
   let b=unbase(s.slice(1))
   if(s[0]==='g'){
     if(typeof DecompressionStream==='undefined')return gunzipSync(b).buffer
     const stream=new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))
     return await new Response(stream).arrayBuffer()
   }
   return b.buffer
 }))
 report(.21,'正在唤醒八兽')
 let loaded=0
 const cast=await Promise.all(pack.models.map(async (list,model)=>{
  // Share the two identical maps across all eight carvings. A chunk ID is
  // assigned only after a byte-for-byte comparison at build time.
  const loader=new GLTFLoader()
  if(!__FILM__)loader.register(parser=>({
     name:'GardenSharedWood',
     loadTexture(idx){
       const json=parser.json
       const ref=json.textures[idx],image=json.images[ref.source]
       if(!image||!['fibre-normal','basswood'].includes(image.name))return null
       const key=JSON.stringify([pack.textureIds[model][ref.source],image.name,json.samplers?.[ref.sampler]])
       if(!textures.has(key))textures.set(key,parser.loadTexture(idx))
       return textures.get(key).then(tex=>{
          if(tex)parser.associations.set(tex,{textures:idx})
          return tex
       })
     }
  }))
  let at=0
  const bin=new Uint8Array(list.reduce((n,i)=>n+pool[i].byteLength,0))
  for(let i of list){bin.set(new Uint8Array(pool[i]),at);at+=pool[i].byteLength}
  const s=(await loader.parseAsync(bin.buffer,'')).scene
  report(.21+.049*(++loaded),'八兽入园  '+loaded+' / 8')
  return s
 }))
 const raw=gunzipSync(unbase(pack.lights)),half=new Uint16Array(336*256*4)
 for(let i=0;i<336*256;i++){
   for(let j=0;j<3;j++)half[i*4+j]=T.DataUtils.toHalfFloat((raw[i*3+j]/36)**2)
   half[i*4+3]=15360
 }
 const lights=new T.DataTexture(half,336,256,T.RGBAFormat,T.HalfFloatType)
 lights.colorSpace=T.LinearSRGBColorSpace
 lights.mapping=T.CubeUVReflectionMapping
 lights.minFilter=lights.magFilter=T.LinearFilter
 lights.needsUpdate=true
 let wood,normal
 cast[0].traverse(o=>{if(o.material?.map){wood=o.material.map;normal=o.material.normalMap}})
 return {lights,cast,wood,normal,garden:await garden}
}
