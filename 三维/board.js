import * as T from 'three'
import {add,group,mesh,mat,flat,contact,vec,clamp,step,gate,bell,phase,sin,cos,pi,TAU,lerp,rand,arc,wobble} from './math.js'
import {makeBoard,collect,slots} from './table.js'
import {eggKit} from './egg.js'
import {flecks,ribbon,shock} from './dust.js'
import {marks} from './island.js'

export const dropTime=i=>2.306+(3-(i>>2))*.379+[.131,0,.205,.067][i%4]
const release=i=>1.009+(3-(i>>2))*.042+[.067,0,.041,.032][i%4]
const X=vec(1,0,0),Y=vec(0,1,0),Z=vec(0,0,1)
export function board(lens,assets,craft){
 const holder=group(lens.stage,0,0,0)
 holder.name='枫木棋台 • 十六格'
 const {base,tiles}=makeBoard(holder,assets.wood,assets.normal)
 base.name='嵌金木框'
 const nest=eggKit(assets.wood,assets.normal)
 const template=nest.create(new T.Group(),0,0,1,true)
 const kit=new T.Group()
 const casters=[]
 collect(template.root,(g,m,cast)=>{
    const o=mesh(kit,g,m,0,0,0,true,true)
    o.name='木蛋'
    casters.push(m)
 })
 // On small devices the sixteen buds share one draw batch per material.
 const stamps=__FILM__?null:kit.children.map(m=>{
    let o=new T.InstancedMesh(m.geometry,m.material,16)
    holder.add(o);o.frustumCulled=false;o.visible=false
    o.castShadow=!!m.material.normalMap;o.receiveShadow=true
    o.instanceMatrix.setUsage(T.DynamicDrawUsage)
    return o
 })
 const stampPose=new T.Matrix4()
 const center=kit.clone()
 center.name='初生蛋'
 holder.add(center)
 const centerShade=contact(holder)
 const budShape=new T.SphereGeometry(1,13,10)
 const leafShape=new T.SphereGeometry(1,9,7)
 const vein=mat(0x127f6c,{roughness:.24,metalness:.19,emissive:0x04382a,emissiveIntensity:.26})
 const nut=mat(0xffaf29,{roughness:.27,metalness:.38,emissive:0xff8b18,emissiveIntensity:.16})
 const coll=flat(0xffeab2)
 const eggs=slots.map(({x,z},i)=>{
  const anchor=group(holder,x,0,z)
  const obj=__FILM__?kit.clone():new T.Group()
  anchor.add(obj)
  anchor.name='藏兽蛋 '+String(i+1).padStart(2,'0')
  tiles[i].name='格 '+String(i+1).padStart(2,'0')
  const pearl=craft.halo(holder,0,0,0,5.6,0xffcf54,1)
  const orb=group(holder);orb.name='玉芽 • '+(i+1)
  const heart=mesh(orb,budShape,nut,0,0,0,false,true);heart.scale.set(.43,.516,.423)
  for(let side of [-1,1]){
     const leaf=mesh(orb,leafShape,vein,side*.278,.492,.017,false,true)
     leaf.scale.set(.22,.479,.117);leaf.rotation.z=-side*.789
     const rib=mesh(orb,leafShape,coll,side*.278,.494,.126,false)
     rib.scale.set(.032,.33,.034);rib.rotation.z=-side*.789
  }
  const star=mesh(orb,leafShape,coll,-.145,.109,.398,false);star.scale.set(.081,.123,.063)
  const shadow=contact(anchor)
  const pulse=shock(anchor,1,0xffd97a,.076)
  const trail=ribbon(holder,0xffc142,18)
  const glow=craft.halo(holder,x,.35,z,4.38,0xffad2c,.64)
  return {obj,anchor,pearl,orb,shadow,pulse,trail,glow,x,z,i}
 })
 const axle=group(lens.stage);axle.name='起升轴'
 craft.drum(axle,craft.inlay,5.694,0,1,'伸缩胎')
 craft.drum(axle,craft.dark,5.58,0,1,'内筒')
 const lugs=[]
 for(let i=0;i<5;i++)lugs.push(craft.bead(lens.stage,craft.gold,5.748,0,.127,58))
 const glow=craft.halo(holder,0,2.16,1.24,8.5,0xffae32,.54)
 const flash=craft.halo(holder,0,4,0,19,0xffdd6d,1)
 const waves=[shock(holder,1,0xffd659,.044),shock(holder,1,0xccffdc,.018)]
 const lights=marks.map(([x,y,z,k,q],i)=>[0,1].map(j=>{
   const line=ribbon(lens.stage,j?0x4decc7:0xff9f36)
   const ball=craft.halo(lens.stage,x,y,z,2.45,j?0x4effd6:0xffaf46,1.21)
   return {line,ball,x,y,z,k,i,j}
 })).flat()
 const stars=flecks(holder,310,'stars',0xffdf86)
 const tears=flecks(holder,154,'seeds',0xffd560)
 const act=nest.create(holder)
 act.root.visible=false;act.root.name='开壳 • 八瓣托'
 function set(t,v={}){
   const {deal:d=-1,focus:f=0,rot=pi*.25,yaw=0,open=-1}=v
   const h=step(d,.69,2.95)
   const elevation=3.74*h-.136*bell(d,.08,.274,.558)-1.44*f
   const scale=.847+.052*h
   holder.position.y=elevation
   holder.scale.set(scale,scale,scale*.90)
   holder.rotation.y=rot
   holder.updateMatrixWorld(true)
   axle.visible=elevation>1.27
   axle.position.y=elevation*.5-1.24
   axle.scale.y=.46+Math.max(0,elevation)
   for(let [i,l] of lugs.entries()){
      l.visible=axle.visible
      l.position.y=-.51+i*Math.max(.089,(elevation-1.07)/4)
   }
   stars.begin();tears.begin()
   const charge=step(d,.04,.81)
   const kc=1.52+.26*bell(d,.17,.77,1.01)-.28*bell(d,-.005,.127,.349)
   const scale0=kc*(1-step(d,.938,1.272))*(1-step(f,.05,.36))
   const lift=4.091*step(d,.159,.915)
   center.visible=scale0>.001
   center.scale.setScalar(Math.max(.0001,scale0*1.041))
   center.scale.z/=.90
   center.position.set(0,.061+.068*sin(t*3)+lift,0)
   center.rotation.set(0,yaw-rot+charge*TAU,-.094*cos(t*9)*bell(d,0,.69,1))
   centerShade(0,0,3.24+charge,.843*(1-step(d,.05,.916))*(1-f))
   glow.position.y=lift+2.05
   glow.scale.setScalar(9+charge*5)
   glow.material.opacity=(.278+.131*sin(t*3)+charge*1.254)*clamp(scale0)
   glow.visible=center.visible
   const flare=bell(d,.69,1.069,1.53)
   flash.visible=flare>.001;flash.material.opacity=flare*1.94;flash.scale.setScalar(10+flare*10)
   flash.position.y=lift+2.045
   lens.point.position.set(0,elevation+lift+3.38,0)
   lens.point.intensity=(13+5*sin(3*t)+charge*47+flare*56)*(1-step(d,1.21,2.26))*(1-f)
   for(let [i,wave] of waves.entries()){
      const u=phase(d,.32+i*.33,1.68+i*.58)
      wave(vec(0,.13,0),1+u*10,.58*sin(pi*u))
   }
   for(let {line,ball,x,y,z,k,i,j} of lights){
      const offset=.11+j*.116+.03*(i%4)
      const r=phase(d,offset,.827+j*.137+.024*(i%4))
      const on=gate(r,0,.109,.79,1)
      const p=a=>{
        let radius=1-a
        const theta=(j?1:-1)*.67*sin(a*pi)
        let px=(x*cos(theta)+z*sin(theta))*radius,pz=(z*cos(theta)-x*sin(theta))*radius
        return vec(px,lerp(y+2.152*k,5.92,a)+sin(a*pi)*(1.17+j*1.15),pz)
      }
      line(u=>p(clamp(r-(1-u)*.43)),.244,Y,on*1.12,t)
      ball.visible=on>.01
      if(ball.visible){
        ball.position.copy(p(r))
        ball.scale.setScalar(4.172*on)
        for(let j=0;j<6;j++){
           let pos=p(Math.max(.002,r-.038*j))
           const q=holder.worldToLocal(pos)
           q.y+=.187*sin(j*3.88+i)
           stars.add(q,on*(.83-.113*j),0)
        }
      }
   }
   let settled=0,flying=0,stampN=0
   for(let {obj,anchor,pearl,orb,shadow,pulse,trail,glow,x,z,i} of eggs){
      const start=release(i),end=dropTime(i),p=phase(d,start,1.968+(3-(i>>2))*.046),hit=d-end
      const tile=tiles[i]
      const yglow=gate(d,.27+Math.hypot(x,z)*.049,.572+Math.hypot(x,z)*.048,1.14+start*.23,1.704+start*.18)
      tile.position.y=-.21+.125*yglow-.128*bell(hit,-.018,.05,.22)
      if(!tile.userData.separate){
        const m=tile.material
        tile.material=m.clone()
        tile.material.onBeforeCompile=m.onBeforeCompile
        tile.userData.sugar=m.color.clone()
        tile.userData.separate=true
      }
      const hitLight=bell(hit,-.25,.016,.409)
      let cool=gate(d,.857,1.365,1.681,2.225)
      tile.material.color.copy(tile.userData.sugar).multiplyScalar(1-.58*cool)
      tile.material.emissive.setRGB(1,.47,.057).multiplyScalar(yglow*.286*(1-.989*cool)+hitLight*.855)
      const live=d>=start&&open!==i&&!(v.shown?.has(i))
      anchor.visible=live
      glow.visible=live&&hitLight>.003
      if(glow.visible)glow.material.opacity=hitLight*.92
      if(!live){pearl.visible=orb.visible=false;trail(null,0,null,0);continue}
      const struck=hit>=0
      if(struck)settled++;else flying++
      const path=u=>{
         const r=step(u,.01,.766),angle=1.56*(1-u)**1.81
         const px=(x*cos(angle)+z*sin(angle))*r
         const pz=(z*cos(angle)-x*sin(angle))*r
         const y=lerp(6.2,3.331,r)+1.32*sin(pi*u)
         return vec(px,y,pz)
      }
      const pos=path(p)
      const descent=phase(hit,-.534,0)
      pos.y-=3.331*descent*descent
      const bloom=gate(p,0,.17,.667,.85)
      pearl.visible=orb.visible=bloom>.003
      if(pearl.visible){
         orb.position.copy(pos);orb.position.y+=.41;orb.scale.setScalar(1.123*bloom);orb.rotation.set(-.42,yaw-rot,.322*sin(i*2.4+11*p),'YXZ')
         pearl.position.copy(orb.position);pearl.scale.setScalar(4.59*bloom);pearl.material.opacity=.769*bloom
         if(p>.17)stars.add(orb.position.clone().add(vec(.13,.139,.44)),1.46*bloom,i)
      }
      const rebound=hit>0?.395*arc(hit,.061,.273)+.092*arc(hit,.273,.391):0
      obj.position.set(pos.x-x,pos.y+rebound+tile.position.y+.21,pos.z-z)
      const k=.974*step(p,.492+.009*(i%4),.869)
      const squash=.154*bell(hit,-.036,.054,.136)-.066*bell(hit,.088,.14,.257)+.035*bell(hit,.239,.275,.36)
      obj.scale.set(k*(1+squash*.57),k*(1-squash),k*(1+squash*.57))
      obj.rotation.set((1-p)*.69,yaw-rot+(1-p)*sin(i*22)*2.23,.43*(1-p)*sin(i*3.121+4)+.157*wobble(hit,25,11))
      if(stamps&&k>.001){
         anchor.updateMatrix();obj.updateMatrix()
         stampPose.multiplyMatrices(anchor.matrix,obj.matrix)
         for(let o of stamps)o.setMatrixAt(stampN,stampPose)
         stampN++
      }
      shadow(0,0,2.03+.084*pos.y,.938*step(p,.275,.874)/(1+(pos.y+rebound)*.287),.024+Math.max(0,tile.position.y+.21))
      trail(u=>path(clamp(p-.331*(1-u))).add(vec(0,.37,0)),.32,vec(cos(i),.611,sin(i)),gate(p,.068,.38,.656,.895),t)
      pulse(vec(0,.135,0),.77+step(hit,-.018,.434)*2.05,.99*bell(hit,-.035,.093,.448))
      if(!struck&&p>.087)for(let j=0;j<5;j++){
        let pos=path(Math.max(0,p-j*.064))
        pos.x+=sin(j*4.712+i)*.58
        pos.y+=.21+cos(i*21+j)*.78
        stars.add(pos,gate(p,.086,.375,.76,1)*(.22+.413*sin(4.22*j+i)**2),i)
      }
      if(hit>=0&&hit<.545)for(let j=0;j<9;j++){
         let u=hit/.545,angle=j*2.399+i,r=.73+u*(1.36+.89*sin(j*2.62)**2)
         let pos=vec(x+r*sin(angle),.172+4*u*(1-u)*(.58+1.56*cos(j*2.37)**2),z+r*cos(angle))
         stars.add(pos,.63*(1-u)*(.467+.76*sin(angle)**2),angle+.591*u)
         if(j%2)tears.add(pos,.077*(1-u),angle,.594)
      }
   }
   if(stamps)for(let o of stamps){
      o.count=stampN;o.visible=!!stampN
      if(stampN)o.instanceMatrix.needsUpdate=true
   }
   act.root.visible=false
   if(open>=0){
      const {x,z}=slots[open],q=v.crack
      act.root.position.set(x,0,z);act.root.scale.setScalar(.98)
      const cap=phase(q,.29,.94)
      act.update(t,{shake:.94*sin(q*43)*bell(q,0,.164,.323),squash:-.121*bell(q,.04,.19,.31),
        crack:gate(q,.148,.27,.381,.51),flash:bell(q,.139,.272,.461),lift:0,open:step(q,.274,.698),
        depart:step(q,.32,.49),lo:1-step(q,.42,.787),cap:1-step(q,.612,.911),
        rz:cap*1.63,rx:cap*1.31,ry:cap*.668,cx:cap*1.44,cz:-cap*.84,cy:cap*(10.67-10.87*cap),vanish:step(q,.585,.918)})
      if(q<1.13){
         for(let i=0;i<24;i++){
            const u=phase(q,.27+i%4*.026,.91+i%6*.036)
            const a=i*2.399
            const p=vec(x+(1+1.16*u)*sin(a),1.31+u*(11.6-12.42*u)+sin(i*3.6)*.77,z+(1+u)*cos(a))
            stars.add(p,.673*sin(pi*u),a+u)
            tears.add(p,.117*sin(pi*u),a+4*u,.59)
         }
      }
   }
   stars.end();tears.end()
   return {settled,flying}
 }
 return {set,holder,base,tiles,eggs,act,center}
}
