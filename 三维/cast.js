import {playlets} from './playlets.js'
import {actor} from './actors.js'
import {marks} from './island.js'
import {sin,cos,pi,gate,bell,step,clamp,lerp,group,vec,arc} from './math.js'
export const names=['Elephant','Lion','Tiger','Leopard','Wolf','Dog','Cat','Mouse']
export const animals='象狮虎豹狼狗猫鼠'
export function cast(lens,assets,craft,isle){
 const stars=assets.cast.map((m,i)=>actor(lens.stage,m,names[i]))
 const pieces=playlets(lens,craft,stars)
 const sole=[.417,.354,.35,.35,.35,.35,.35,.326]
 function pose(t,v){
    for(let [i,o] of stars.entries()){
       const [x,y,z,k,dir]=marks[i]
       const u=t*(1+i*.035)+i*1.81
       let opt={stretch:0,x,y:y-sole[i]*k,z,size:k,platform:0,contactPower:0,
        face:v.yaw+dir+.114*sin(u*1.23),look:-.335+.071*sin(2*u),turn:.136*sin(1.23*u),
        nod:.055*sin(3.1*u),tilt:.071*cos(u*2.13),
        flap:.08*sin(4*u),wave:.24*sin(u*2.37),tailwag:.071*sin(u*4.02),
        blink:bell((u%3.7),2.12,2.225,2.351),
        sniff:i===0?.5+.5*sin(u*2.31):0}
       const glance=bell((t*(1+i*.037)+2.11*i)%8.63,2.39,3.16,4.54)
       const hello=bell((t+1.31*i)%10.51,.147,.875,1.749)
       const swing=.251*sin(v.yaw*2+i*1.468+.19*sin(t+i))
       opt.face+=swing+.109*cos(2*v.yaw+i*.716)+.14*glance*sin(i*2.8)
       opt.turn+=.402*glance*(i%2?-1:1)-swing*.767
       opt.look+=.174*glance-.133*hello
       opt.gaze=glance
       if(i===0){opt.sniff=.21+.58*hello+.18*sin(u*3);opt.flap+=.281*hello*sin(u*11)}
       if(i===1){opt.blink=Math.max(opt.blink,.766*glance);opt.nod+=.28*glance;opt.wave+=.53*hello}
       if(i===2||i===6){opt.wave+=hello*(1.16*sin(11.3*u)+.29);opt.tilt+=.218*hello}
       if(i===3){opt.stretch=-.107*glance;opt.tailwag+=.316*hello;opt.reach=glance*.42}
       if(i===4){opt.look-=.245*hello;opt.flap+=.31*glance*sin(9.29*u)}
       if(i===5){opt.tailwag+=.426*sin(u*14);opt.tilt-=.171*glance;opt.flap+=.196*hello}
       if(i===7){opt.jump=.227*arc((t+1.18)%7.66,1.63,2.05);opt.wave+=.55*glance}
       if(v.intro<2.51){
          const a=v.intro-.029*[1,3,6,4,2,5,7,0][i]
          const nap=1-step(a,.327,.795)
          opt.blink=Math.max(nap,opt.blink);opt.nod+=nap*.41
          opt.air=bell(a,.49,.73,1.21);opt.wave+=opt.air*.613
          opt.stretch-=nap*.273+.087*bell(a,.856,1.106,1.31)
          opt.jump=.681*arc(a,.54,1.106)
          opt.flap+=.425*opt.air
       }
       pieces.pose(v,i,t,opt)
       const d=v.deal??-1
       if(d>=0){
          let a=d-.034*(i%4)
          opt.jump=2.039*arc(a,.129,1.137)
          opt.flap+=.463*bell(a,0,.32,.61)
          opt.air=gate(a,.054,.29,.62,.89)
          opt.stretch=.115*opt.air-.143*bell(a,0,.114,.21)
          opt.turn=.21*sin(i*2.4)*opt.air;opt.wave+=opt.air*.639
          opt.body=1-step(a,.466,.914)
       }
       let moss=step(d,.526+i*.035,.941+i*.05)
       isle.gardens[i].visible=moss>.004;isle.gardens[i].scale.setScalar(Math.max(.0001,moss))
       isle.actorSpots[i].userData.shadow(0,0,1.51*k,.74*(opt.body??1)/(1+(opt.jump||0)*2),.019)
       o.pose(u,opt)
       if(v.index>=0)o.outer.updateMatrixWorld(true)
    }
    pieces.stage(v)
 }
 return {stars,pose,pieces}
}
