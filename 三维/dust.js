import * as T from 'three'
import {mesh,add,group,vec,mat,flat,pi,TAU,sin,cos,clamp,phase,rand,lerp,step,bell,gate,canvasTex} from './math.js'
let sprite=null
function star(){
 if(!sprite)sprite=canvasTex(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64)
   g.addColorStop(0,'#fff');g.addColorStop(.13,'#ffffffe8');g.addColorStop(.55,'#ffffff1a');g.addColorStop(1,'#ffffff00')
   c.fillStyle=g;c.fillRect(0,0,128,128)
   c.fillStyle='#fff';c.beginPath();c.moveTo(64,1)
   for(let [x,y,h,k] of [[69,59,123,64],[69,69,64,127],[59,69,5,64],[59,59,64,1]])c.quadraticCurveTo(x,y,h,k)
   c.fill()
 })
 return sprite
}
export function flecks(parent,n=128,kind='stars',color=0xffec88){
 let g,m
 if(kind==='stars'||kind==='glow'){
   g=new T.PlaneGeometry(1,1)
   m=flat(color,{map:star(),side:T.DoubleSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
 }else{
   g=kind==='seeds'?new T.SphereGeometry(1,8,5):new T.IcosahedronGeometry(1,0)
   m=mat(color,{roughness:.26,metalness:.22,emissive:0x523211})
 }
 const object=new T.InstancedMesh(g,m,n),pivot=new T.Object3D()
 object.name=kind;object.frustumCulled=false;object.count=0;parent.add(object)
 function begin(){object.count=0}
 function addOne(p,size,roll=0,ratio=1,tilt=0){
   if(size<.0002||object.count>=n)return
   pivot.position.copy(p)
   pivot.rotation.set(tilt,roll*.152,roll)
   pivot.scale.set(size*ratio,size,size)
   pivot.updateMatrix()
   object.setMatrixAt(object.count++,pivot.matrix)
 }
 function end(){object.visible=object.count>0;object.instanceMatrix.needsUpdate=true}
 return {object,begin,add:addOne,end}
}
export function shock(parent,r=1,tint=0xffc854,w=.082){
 let m=flat(tint,{transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})
 const ring=mesh(parent,new T.RingGeometry(r-w,r,60),m,0,0,0,false,false);ring.rotation.x=-pi*.5
 ring.name='金波'
 return (p,R,opacity)=>{ring.visible=opacity>.003&&R>.003;if(!ring.visible)return;ring.position.copy(p);ring.scale.setScalar(R);m.opacity=opacity}
}
// Narrow continuous band following a quadratic arc between two animated objects.
export function ribbon(parent,hex,detail=25,water=false){
 const pos=new Float32Array((detail+1)*6),idx=[]
 const values=[]
 for(let i=0;i<=detail;i++){
   const n=i*2
   if(i<detail)idx.push(n,n+1,n+2,n+1,n+3,n+2)
   values.push(i/detail,0,i/detail,1)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(pos,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(values,2))
 geo.setIndex(idx)
 const mat=new T.ShaderMaterial({uniforms:{tone:{value:new T.Color(hex)},power:{value:1},t:{value:0}},
 side:T.DoubleSide,transparent:true,depthWrite:false,blending:water?T.NormalBlending:T.AdditiveBlending,
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;uniform vec3 tone;uniform float t,power;
 void main(){
   float q=1.-abs(v.y*2.-1.);
   float glint=sin(t*13.-v.x*32.)*.5+.5;
   ${water?`vec3 c=mix(tone,vec3(.78,1.14,1.36),smoothstep(.34,.42,v.y)*(1.-smoothstep(.44,.62,v.y)));
   float a=(.7+.22*glint)*smoothstep(0.,.14,q);`:`vec3 c=mix(tone,vec3(1.9,1.03,.41),q*q);
   float a=q*q*(.69+.31*glint)*smoothstep(.0,.681,v.x);`}
   gl_FragColor=vec4(c,power*a);
 }`})
 const obj=mesh(parent,geo,mat,0,0,0,false,false)
 obj.renderOrder=4
 obj.frustumCulled=false;obj.name=water?'水线':'光径'
 return (fn,width,axis,opacity=1,t=0)=>{
    obj.visible=opacity>.01&&width>.0001
    if(!obj.visible)return
    for(let i=0;i<=detail;i++){
       const u=i/detail,p=fn(u),delta=axis.clone().multiplyScalar(width*(water?(1.-.43*u+.116*sin(t*16-u*23)):.33+.64*u))
       const A=p.clone().sub(delta),B=p.clone().add(delta)
       pos.set([A.x,A.y,A.z,B.x,B.y,B.z],6*i)
    }
    mat.uniforms.t.value=t;mat.uniforms.power.value=opacity
    geo.attributes.position.needsUpdate=true
 }
}
