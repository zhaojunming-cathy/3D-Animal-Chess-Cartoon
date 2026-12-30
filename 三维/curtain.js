import * as T from 'three'
import {vec,mesh,group,grid,mat,pi,sin,cos,rand,step,wobble,clamp} from './math.js'
import {painter} from './details.js'

// Two pairs of hinged bamboo sprays in the camera foreground. Each stalk grows its own
// curved blades and raised leaf veins. The four stems part at different speeds.
const blade=grid(8,22,(u,v)=>{
 const s=Math.sin(Math.PI*(.004+v*.99))
 const lateral=2*u-1
 return [.167*lateral*s**.85+.068*s,v,.145*s-.253*v*v-.063*Math.abs(lateral)*s]
},(u,v)=>{
 const ridge=1-Math.abs(u-.5)*2
 return [.378+v*.55+ridge*.147,.44+v*.53+ridge*.132,.27+v*.498+ridge*.054]
})
export function curtain(lens){
 const root=group(lens.cam);root.name='开场 • 拂竹'
 const leaves=mat(0xffffff,{side:T.DoubleSide,vertexColors:true,roughness:.44})
 const arms=[]
 for(let side of [-1,1])for(let j of [0,1]){
    let p=painter(340+j+(side+1)*27),R=p.R
    const sign=j===1?1:-1
    const at=a=>[-side*(.82*a-.15*Math.sin(pi*a)),sign*(1.06*a+.144*sin(a*6)),.36*a+.067*sin(a*3)]
    for(let k=1;k<=12;k++){
       let a=k/13
       p.stick(0x4f852b,at(a-1/13),at(a),.021-a*.014,.02-a*.014,11)
       if(k%3===1)p.ell(0xafb84b,at(a),[.027,.024,.029])
       for(let b of [0,1]){
          const start=at(a-R()*.076)
          let angle=(b?.923:1.986)+R()*1.12+(sign>0?-.744:.331)
          const r=.46+R()*.539-.192*a
          let rot=[.62*R()-.36,.85*R()-.43,angle*side]
          p.put(blade,[0x28713b,0x468632,0x62933b,0x10704e,0x4a9444,0x137646][Math.floor(R()*6)],start,[r,r,r],rot)
          const axis=new T.Euler(...rot,'YXZ')
          const pt=t=>vec(.068*sin(pi*t),t,.145*sin(pi*t)-.253*t*t+.003).multiplyScalar(r).applyEuler(axis).add(vec(...start))
          p.tube(0x9eb15b,[pt(0),pt(.266),pt(.484),pt(.719),pt(.89)],r*.0037,12,false,4)
          if(k%3===1&&b)p.ell(0xb6ecc5,pt(.6).toArray(),[.015,.017,.014])
       }
    }
    const item=mesh(root,p.build(),leaves,0,0,0,false,false)
    arms.push({item,side,j})
 }
 function frame(v,cam){
   let intro=v.intro??6
   root.visible=intro<1.47
   if(!root.visible)return
   const dist=cam.d*.5
   const w=.5*cam.width,h=w/lens.cam.aspect
   const size=Math.max(w*.613,h*.48)
   root.position.set(w*(.5-cam.cx),h*(cam.cy-.5),-dist)
   for(let {item:o,side,j} of arms){
      const m=step(intro,.039+j*.121+(side===1?.08:0),1.238+j*.194)
      o.scale.setScalar(size)
      o.position.set(side*(size*.795+w*.063+m*(w*.654+size*.269)),(j?-.54:.345)*h+size*(j?-.455:1.253)*m,size*(j?.15:-.05))
      o.rotation.set(.11+.303*m,-side*(.232+.894*m),side*((j?-.42:.171)+(j?-.791:.728)*m))
      o.visible=m<.994
   }
 }
 return {root,frame}
}
