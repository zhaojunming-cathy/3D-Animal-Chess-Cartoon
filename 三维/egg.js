import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {pi,TAU,sin,cos,lerp,vec,rand,clamp,step,add,group,mat,flat,tube,turn,mesh,grid,oval,canvasTex,copyMap,contact,gold} from './math.js'
// The shell halves share the very same crown vertices, including each alternating tooth.
const Y=1.803,H=1.51,R=1.203
const crown=u=>.051-.115*(2*Math.acos(cos(TAU*12*u))/pi-1)
function shellPoint(u,a,d=0){
 const r=R*cos(a)*(1-.15*sin(a))-d*cos(a),ang=TAU*u
 return [r*sin(ang),(H-(d>0?d*.88:0))*sin(a),r*cos(ang)]
}
function depth(y,x){
 const u=(y-Y)/H,r=R*Math.sqrt(Math.max(0,1-u*u))*(1-.15*u)
 return Math.sqrt(Math.max(0,r*r-x*x))
}
function mottled(){
 return canvasTex(1536,1024,(ctx,w,h)=>{
   const rng=rand(219)
   ctx.fillStyle='#ffedc3';ctx.fillRect(0,0,w,h)
   for(let i=0;i<4200;i++){
     let x=rng()*w,y=rng()*h
     let k=.7+rng()**2*3.6
     if(i<435)k=4+11*rng()**3
     let scale=1/Math.max(.2,sin(y*pi/h))
     ctx.fillStyle='rgba(189,100,27,'+(.05+(i<435?.37:.17)*rng())+')'
     ctx.beginPath();ctx.ellipse(x,y,k*.93*scale,k*(.8+rng()*.45),.41*(rng()-.5),0,TAU);ctx.fill()
   }
   for(let i=0;i<1100;i++){
     let x=w*rng(),y=h*rng(),l=rng()*24+10
     ctx.strokeStyle='rgba(156,80,19,.07)';ctx.lineWidth=rng()*1.7+.27
     ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+3,y+l*.3,x-2,y+l);ctx.stroke()
   }
 })
}
function badge(parent){
 const root=group(parent,0,-Y,0)
 const honey=mat(0xffd249,{metalness:.33,roughness:.41}),edge=mat(0x87340c,{roughness:.34})
 for(let j=0;j<2;j++){
   const inset=j===0,d=inset?.014:.043,m=inset?edge:honey
   tube(root,m,[[0,1.872,depth(1.872,0)+d],[0,2.027,depth(2.027,0)+d],[0,2.176,depth(2.176,0)+d]],inset?.068:.046,10)
   oval(root,m,[0,1.872,depth(1.872,0)+d],Array(3).fill(inset?.069:.045))
   for(const s of [-1,1]){
     const leaf=grid(8,12,(u,t)=>{
       const w=(u*2-1)*(inset?.153:.105)*sin(t*pi)**.69
       const x=s*(.537*t-.51*w+.031),y=2.13+.344*t+.849*w+.044*sin(t*pi)
       return [x,y,depth(y,x)+d+(inset?0:.019*sin(pi*t)*sin(pi*u))]
     })
     m.side=T.DoubleSide;mesh(root,leaf,m,0,0,0,false)
   }
 }
}
function combine(p){
 const byMat=new Map()
 for(const ob of p.children){
   if(!ob.isMesh)continue
   ob.updateMatrix()
   if(!byMat.has(ob.material))byMat.set(ob.material,[])
   byMat.get(ob.material).push(ob.geometry.clone().applyMatrix4(ob.matrix))
 }
 p.clear()
 for(let [mat,geo] of byMat)mesh(p,mergeGeometries(geo,false),mat)
}
function makePetal(){
 const leaf=new T.Group(),ivory=new T.Color(0xb1e0a2),jade=new T.Color(0x187862)
 const pos=(u,t,side=0)=>{
   let k=2*u-1,a=k*pi/8*(.943+.14*sin(pi*t))*(1-.99999*t**3.15)**.691
   let r=.63+.793*sin(1.54*t)+.039*t+.09*side*(sin(pi*t)*sin(pi*u))**.46
   let y=1.116*t**1.25+.085*t-.032*k*k*sin(pi*t)+.015
   return [r*sin(a),y,r*cos(a)-.63]
 }
 const shell=mat(0xffffff,{vertexColors:true,roughness:.29,metalness:.07,side:T.DoubleSide})
 const posColor=(u,t)=>jade.clone().lerp(ivory,.08+.70*t**1.4+.08*sin(u*pi)).toArray()
 mesh(leaf,grid(__FILM__?8:5,__FILM__?10:6,(u,t)=>pos(u,t,1),posColor),shell)
 mesh(leaf,grid(__FILM__?8:5,__FILM__?10:6,(u,t)=>pos(1-u,t,-1),(u,t)=>ivory.clone().lerp(jade,.63*(1-t)).toArray()),shell)
 for(const u of [0,1])tube(leaf,gold,Array.from({length:23},(_,i)=>pos(u,i/22)),.029,__FILM__?12:8,false,5)
 const line=mat(0xbac485,{roughness:.39})
 for(const h of __FILM__?[-1,0,1]:[0]){
   const path=[]
   for(let j=0;j<=13;j++){let t=.075+j*.064,a=pos(.5+h*.34*sin(pi*t*.87),t,1.014);a[2]+=.004;path.push(a)}
   tube(leaf,line,path,h?.005:.009,9,false,4,false)
 }
 combine(leaf)
 return leaf
}
export function eggKit(wood,normal){
 const petal=makePetal(),spec=mottled()
 const shellMat=mat(0xfff5e1,{map:spec,normalMap:copyMap(normal,3,2),normalScale:new T.Vector2(.84,.84),roughness:.54})
 const innerMat=mat(0xffbd69,{map:copyMap(wood,3,1.65),roughness:.61,side:T.BackSide})
 const edgeMat=mat(0xffd283,{roughness:.43,side:T.DoubleSide})
 const topProto=new T.Group(),lowProto=new T.Group()
 for(let [k,proto] of [[0,lowProto],[1,topProto]]){
   const point=(u,v,d=0)=>shellPoint(u,k?lerp(crown(u),pi/2-.0001,v):lerp(-pi/2+.0001,crown(u),v),d)
   for(const inside of [false,true]){
     const geo=grid(48,__FILM__?12:8,(u,v)=>point(u,v,inside?.078:0))
     const {position:p,normal:n,uv}=geo.attributes
     for(let i=0;i<p.count;i++){
       let a=Math.asin(clamp(p.getY(i)/H,-1,1)),theta=TAU*uv.getX(i)
       let slope=(sin(a)+.15*cos(2*a))*R,rad=H*cos(a)
       const norm=vec(sin(theta)*rad,slope,cos(theta)*rad).normalize()
       n.setXYZ(i,norm.x,norm.y,norm.z)
       uv.setY(i,.5+a/pi)
     }
     mesh(proto,geo,inside?innerMat:shellMat)
   }
   mesh(proto,grid(48,1,(u,v)=>shellPoint(u,crown(u),.079*v)),edgeMat)
 }
 badge(lowProto)
 const fissure=flat(0xffe898)
 const line=grid(48,1,(u,v)=>shellPoint(u,crown(u)+.024*(v-.5),-.009))
 function create(parent,x=0,z=0,size=1,simple=false){
   const root=group(parent,x,0,z);root.scale.setScalar(size)
   root.name='Lotus'
   const leaves=group(root),bowl=group(root),shadow=contact(root)
   const low=lowProto.clone(),high=topProto.clone()
   const crest=low.children.find(o=>o.isGroup)
   const skin=simple?shellMat:shellMat.clone()
   for(const p of [low,high])p.traverse(o=>{if(o.material===shellMat)o.material=skin})
   const ring=mesh(bowl,line,fissure,0,Y,0,false,false)
   add(bowl,low,0,Y,0);add(bowl,high,0,Y,0)
   const hinges=[]
   const swatch=mat(0x658e6b,{roughness:.29,metalness:.12})
   oval(leaves,swatch,[0,.144,0],[1.012,.149,1.012])
   turn(leaves,gold,.92,.043,[0,.121,0])
   for(let i=0;i<8;i++){
     const stem=group(leaves)
     stem.rotation.y=i*TAU/8
     let hinge=add(stem,petal.clone(),0,.154,.689);hinge.scale.set(1.041,1.176,1.021)
     hinge.name='Petal'+i
     hinges.push(hinge)
     if(__FILM__||!simple)oval(stem,gold,[0,.184,.74],[.162,.118,.159])
   }
   root.traverse(o=>{if(o.isMesh)o.receiveShadow=true})
   if(simple){
     // Static flanking buds get batched later, outside the action hierarchy.
     root.updateMatrixWorld(true)
     ring.visible=false
     shadow(0,0,1.8,.8)
   }
   const update=(t,o={})=>{
     const {open=0,depart=0,crack=0,shake=0,squash=0,lift=0,flash=0,lo=1,
       cap=1,cx=0,cy=0,cz=0,rz=0,rx=0,ry=0,vanish=0,hide=false}=o
     root.visible=!hide&&vanish<.998
     shadow(0,0,(1.84+open*.70),.84*(1-vanish)*(hide?0:1))
     if(!root.visible)return
     bowl.rotation.set(0,.06*shake,.142*shake)
     bowl.scale.set(1-.5*squash,1+squash,1-.5*squash)
     bowl.position.y=lift
     ring.visible=crack>.001
     fissure.color.set(0xffbf39).lerp(new T.Color(0xffffed),clamp(crack))
     skin.emissive.set(0xffb332).multiplyScalar(flash*.54)
     crest.visible=depart<.035&&open<.134
     low.position.y=Y*lo;low.scale.set(1+.02*depart,lo,1+.02*depart)
     low.visible=lo>.008
     high.position.set(cx,Y+cy,cz)
     high.rotation.set(rx,ry,rz)
     high.scale.setScalar(Math.max(.001,cap));high.visible=cap>.008
     leaves.scale.set(1-.17*vanish,1-.94*vanish,1-.17*vanish)
     for(let i=0;i<hinges.length;i++)hinges[i].rotation.x=(.732+.032*cos(i*pi))*open
   }
   return {root,bowl,low,high,leaves,ring,update}
 }
 return {create}
}
