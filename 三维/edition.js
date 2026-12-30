// Offline transfer of the actual model hierarchy, joints, material maps and sampled action.
// No screen captures or baked backdrop cards are used in this asset.
import * as T from 'three'
import {GLTFExporter} from 'three/examples/jsm/exporters/GLTFExporter.js'
import {vec,pi,group,mat} from './math.js'
function stream(node,attr,fps,keyframe,epsilon=.00001){
 let prev=null,stamp=-1
 let times=[],values=[]
 return {record(t,v){
     if(prev){
        let same=true
        if(attr==='quaternion'){
           let dot=0
           for(let j=0;j<v.length;j++)dot+=prev[j]*v[j]
           if(dot<0)for(let j=0;j<v.length;j++)v[j]*=-1
        }
        for(let j=0;j<v.length;j++)if(Math.abs(prev[j]-v[j])>epsilon){same=false;break}
        if(same)return
        if(stamp<t-1){times.push((t-1)/fps);values.push(...prev)}
     }
     times.push(t/fps);values.push(...v)
     prev=v;stamp=t
  },close(n,tracks){
      if(times.length===1)return
      if(stamp<n-1){times.push((n-1)/fps);values.push(...prev)}
      tracks.push(new keyframe(node.uuid+'.'+attr,times,values))
      times=null;values=null
  }}
}
export async function bake(f,instructions,fps){
 const source=f.lens.stage,dest=new T.Scene()
 dest.name='灯影竹庭'
 let n=0
 const flags=[],channels=[],maps=new Map(),meshbank=new Map()
 const cast=f.cast.stars
 const water=mat(0x0b6660,{roughness:.263,metalness:.29})
 water.name='碧水 | Jade water'
 const relief=mat(0xdbf0df,{roughness:.501,vertexColors:true,side:T.DoubleSide})
 relief.name='木雕彩绘 | Painted details'
 const glass=mat(0x79eaf6,{roughness:.15,metalness:.21,emissive:0x11777b})
 const silk=mat(0xffdfa4,{emissive:0xffca7e,emissiveIntensity:.407,side:T.DoubleSide})
 silk.name='透光绢'
 const spring=mat(0xffdd76,{roughness:.23,emissive:0xffbe45,emissiveIntensity:.75})
 function geometry(g){
    if(meshbank.has(g))return meshbank.get(g)
    let copy=new T.BufferGeometry()
    copy.index=g.index
    for(let k of ['position','normal','uv','color','tangent','uv1'])if(g.attributes[k])copy.setAttribute(k,g.attributes[k])
    copy.morphAttributes=g.morphAttributes
    copy.morphTargetsRelative=g.morphTargetsRelative
    meshbank.set(g,copy)
    return copy
 }
 function paint(o){
    const m=o.material
    if(o.geometry.attributes.response)return relief
    if(o.name==='日轮')return spring
    if(m.isShaderMaterial)return o.name.includes('绢')?silk:water
    if(maps.has(m))return maps.get(m)
    let a=m.isMeshBasicMaterial?mat(m.color,{roughness:.4,side:m.side,emissive:m.color,emissiveIntensity:.21}):m.clone()
    a.color.r=Math.min(1,a.color.r);a.color.g=Math.min(1,a.color.g);a.color.b=Math.min(1,a.color.b)
    a.name=m.name||'彩绘 '+(maps.size+1)
    a.bumpMap=null
    maps.set(m,a);return a
 }
 const freeze=[new T.Vector3(.00001,.00001,.00001)]
 const copy=(orig,dst,check=true)=>{
     let p=stream(dst,'position',fps,T.VectorKeyframeTrack,.000071)
     let q=stream(dst,'quaternion',fps,T.QuaternionKeyframeTrack,.000039)
     let s=stream(dst,'scale',fps,T.VectorKeyframeTrack,.000037)
     channels.push(p,q,s)
     let morph
     if(orig.morphTargetInfluences?.length){
       dst.morphTargetDictionary={...orig.morphTargetDictionary}
       morph=stream(dst,'morphTargetInfluences',fps,T.NumberKeyframeTrack,.00031);channels.push(morph)
     }
     flags.push(j=>{
       const size=check&&!orig.visible?freeze[0]:orig.scale
       if(!j){
         dst.position.copy(orig.position);dst.quaternion.copy(orig.quaternion);dst.scale.copy(size)
         if(morph)dst.morphTargetInfluences=orig.morphTargetInfluences.slice()
       }
       p.record(j,orig.position.toArray())
       q.record(j,orig.quaternion.toArray())
       s.record(j,size.toArray())
       if(morph)morph.record(j,orig.morphTargetInfluences.slice())
     })
 }
 const unique=new Set()
 function label(o){
   let id=o.name||''
   if(!id)id=o.isMesh?'构件':'转轴'
   const name=id.replace(/[\\/:.[\]]/g,'_')
   if(!unique.has(name)){unique.add(name);return name}
   return name+'_'+String(++n)
 }
 function walk(o,parent){
    if(o.isSprite||o.isLight||o.isCamera||o.isPoints||o.isLine||o.name.endsWith('_piece')||o===f.pieces.rack||o===f.board.act.root)return
    if(o.isInstancedMesh){
       if(o.name!=='泉珠')return
       const beads=group(parent)
       beads.name='泉珠 • 逐滴'
       for(let k=0;k<o.instanceMatrix.count;k++){
          const item=new T.Mesh(geometry(o.geometry),glass);item.name='泉珠_'+(k+1);beads.add(item)
          const shell=new T.Object3D()
          const m=new T.Matrix4()
          flags.push(()=>{
             shell.visible=o.visible&&k<o.count
             if(shell.visible){
                o.getMatrixAt(k,m)
                m.decompose(shell.position,shell.quaternion,shell.scale)
             }
          })
          copy(shell,item)
       }
       return
    }
    let d
    if(o.isMesh){
       const m=o.material
       if(m.transparent||m.isShaderMaterial&&!['绢纱透光','内池涓流','碧潭 • 涟漪'].includes(o.name))return
       const g=o.name==='碧潭 • 涟漪'?new T.CircleGeometry(41,160):geometry(o.geometry)
       d=new T.Mesh(g,paint(o))
    }else d=new T.Group()
    d.name=label(o)
    for(let child of o.children)walk(child,d)
    if(!d.isMesh&&!d.children.length)return
    parent.add(d);copy(o,d)
 }
 f.draw(instructions[0],true)
 for(let o of source.children)walk(o,dest)
 const cameras=[]
 for(let [j,v] of instructions.entries()){
   f.draw(v,true)
   for(let fn of flags)fn(j)
   const cam=f.lens.cam
   cameras.push({p:cam.position.toArray(),q:cam.quaternion.toArray(),fov:cam.fov,
      x:cam.projectionMatrix.elements[8],y:cam.projectionMatrix.elements[9],night:f.lens.u.night.value,
      focus:f.lens.u.focus.value,close:v.index>=0})
   if(j%120===0){console.log('Camera frame',j);await new Promise(r=>setTimeout(r,0))}
 }
 const out=[]
 for(let c of channels)c.close(instructions.length,out)
 const action=new T.AnimationClip('庭院与八兽 · 逐帧',-1,out)
 const exporter=new GLTFExporter()
 console.log('Transfer',flags.length,'objects',out.length,'tracks')
 let data=await exporter.parseAsync(dest,{binary:true,trs:true,onlyVisible:false,maxTextureSize:1024,animations:[action]})
 const blob=new Blob([data],{type:'model/gltf-binary'})
 window.ship=URL.createObjectURL(blob)
 return {cameras,objects:flags.length,tracks:out.length,bytes:data.byteLength}
}
