import * as T from 'three'
import {actor} from './actors.js'
import {names} from './cast.js'
import {slots} from './table.js'
import {step,gate,clamp,bell,lerp,phase,arc,wobble,sin,cos,pi,TAU,vec,group,mesh,mat,flat} from './math.js'
import {flecks,shock} from './dust.js'
import {team,name,choices,COVER,DECK,describe,runtime,START,savedDeal,initial,resolve} from './rules.mjs'
const scale=[0,.794,.862,.864,.902,.854,.923,.86,.819,.956]
const rise=[0,.696,.69,.651,.673,.685,.623,.676,.692,.827]
const red=0xe02c16,teal=0x007576
const at=(i,p)=>({x:slots[i].x,z:slots[i].z+rise[Math.abs(p)]})
export const showtime=type=>type==='flip'?1.11:runtime(type)
export function manner(k,t,focus=0){
 const v=focus,a=t*(.87+k*.018),b=a%4.57
 const blink=bell(b,.23,.312,.392)+bell(b,2.47,2.533,2.61)
 const sniff=bell(b,1.2,1.93,2.54),hop=arc(b,3.16,3.654)
 const tilt=.048*sin(2.516*a)+.08*v*sin(t*4.8),bob=.027*sin(3.54*a)
 let m={turn:.095*sin(a*1.74)+.075*v*sin(3.6*t),nod:bob-.045*v,tilt,air:0,blink,gaze:sin(a*1.88),jump:.157*v,
   flap:.039*sin(t*3.6)+.078*v,tailwag:.064*sin(t*3)+.12*v,wave:.16*v,stretch:.023*v}
 if(k===1){m.sniff=.57*sniff+.422*v;m.trumpet=.566*hop+.32*v;m.flap+=.245*sniff+.171*v*sin(t*7);m.nod+=.084*sniff}
 if(k===2){m.wave+=.305*sniff+.244*v;m.tilt+=.116*sniff;m.nod-=.144*hop;m.reach=.178*hop+.168*v}
 if(k===3){m.wave+=.623*sniff*sin(t*7)+v*.6*(.731+.373*sin(t*8));m.turn+=.15*hop;m.tilt-=.173*sniff}
 if(k===4){m.turn+=.238*sniff-.151*hop;m.nod+=.116*sniff;m.tailwag+=.139*sin(a*3.56);m.stretch-=.043*sniff;m.roll=.047*sin(a*2.133)}
 if(k===5){m.flap+=.251*sniff*sin(t*11);m.turn-=.145*hop;m.nod-=.193*sniff;m.stretch+=.05*sniff;m.reach=.198*v}
 if(k===6){m.tilt+=.206*sniff-.174*hop;m.jump+=.11*hop;m.wave+=.45*v;m.stretch+=.026*sin(a*7.64);m.flap+=.139*hop;m.tailwag+=.149*sin(a*10.27)}
 if(k===7){m.tilt-=.136*sniff;m.wave+=.566*sniff*sin(9*a)+.586*v*sin(8.13*t);m.flap+=.14*hop;m.turn+=.117*sniff}
 if(k===8){m.jump+=hop*.173;m.air=.325*hop+.294*v;m.stretch+=.08*hop-.044*sniff;m.flap+=.094*sin(8*a);m.nod+=.1*sniff}
 return m
}

export function samplePosition(sequence){
 const deal=savedDeal('ai',START)
 let s=initial(deal)
 for(let it of sequence)s=resolve(s,Array.isArray(it)?{a:it[0],b:it[1]}:{a:it,b:it},deal)
 return s
}

export function arrange(v){
   if(__FILM__&&v.demo)v.match=samplePosition(v.demo)
   if(!v.match||v.deal<0)return
   const {last:m,board}=v.match,q=v.moveTime??999
   v.shown=new Set(board.flatMap((p,i)=>p===COVER?[]:[i]))
   v.acting=!!m&&q<showtime(m.type)
   if(v.acting&&m.type==='flip'){v.open=m.a;v.crack=q}
   if(!v.acting||m.type!=='upset')return
   const focus=gate(q,0,.646,1.967,2.618)
   const a=slots[m.a],b=slots[m.b]
   v.duel={weight:focus,x:(a.x+b.x)*.45,z:(a.z+b.z)*.405}
}
export function boardCast(lens,assets,board){
 // All model hierarchies are copied before their pedestals are separated.
 // Geometries and texture data stay shared, while joints have independent phases.
 const original=assets.cast.map(m=>m.clone(true))
 const rack=group(board.holder)
 rack.name='红青两阵'
 const puppets={},pins=[]
 const sparks=flecks(rack,115,'stars',0xffd36c)
 const shake=shock(rack,1,0xffe081,.082)
 const halo=mesh(rack,new T.RingGeometry(1.561,1.694,50),flat(0xffcf41,{side:T.DoubleSide}),0,0,0,false)
 halo.rotation.x=-pi/2
 const ring=mesh(rack,new T.RingGeometry(.432,.644,32),flat(0x1e9062,{side:T.DoubleSide}),0,0,0,false)
 ring.rotation.x=-pi/2
 const dests=Array.from({length:4},()=>{let o=ring.clone();o.material=o.material.clone();rack.add(o);return o})
 ring.visible=false
 function get(p){
   if(!puppets[p]){
     let k=Math.abs(p)-1
     const o=actor(rack,original[k].clone(true),names[k])
     o.plate.color.set(p>0?red:teal)
     puppets[p]=o
   }
   return puppets[p]
 }
 function project(x,y,z){return lens.pixel(vec(x,y,z).applyMatrix4(board.holder.matrixWorld))}
 function pose(t,v){
   rack.visible=!!v.match&&v.deal>=3.74
   const cells=v.deal>=3.6?slots.map(({x,z})=>project(x,1.49,z+.18)):[]
   if(!rack.visible)return cells
   const {match:s,selected:i=-1,moveTime:q=999}=v
   const {board:grid,last:m}=s
   const moved=v.acting
   const opts=i>=0&&!moved?choices(grid,i,s.side):[]
   for(let o of Object.values(puppets))o.hide()
   shake(null,0,0);sparks.begin()
   halo.visible=i>=0&&!moved
   if(halo.visible){
      halo.position.set(slots[i].x,.127,slots[i].z+.61)
      halo.scale.setScalar(1+.036*sin(t*7))
      board.tiles[i].material.emissive.setRGB(.39,.226,.024)
   }
   for(let [j,disc] of dests.entries()){
     disc.visible=!!opts[j]
     if(!disc.visible)continue
     const idx=opts[j].b,taken=!!grid[idx]
     let c=slots[idx]
     disc.scale.setScalar((taken?2.759:.852)+.069*sin(t*6))
     disc.position.set(c.x,.091,c.z+(taken?.62:.183))
     disc.material.color.set(taken?0xff8137:0x117969)
     board.tiles[idx].material.emissive.setRGB(...taken?[.59,.141,.021]:[.021,.287,.113])
   }
   v.beads=[]
   function play(p,idx,opts={},pin=idx,hide=false){
     const k=Math.abs(p),ktime=t*(.961+.023*k)+p*1.128+9.3
     const o=get(p)
     const spot=at(idx,p),pointed=idx===i?1:0
     let opt={...spot,face:.091*sin(ktime*.901)+.01,pitch:-.137,look:-.677,flipTail:k===8,
        size:scale[k],...manner(k,ktime,pointed),...opts}
     o.pose(ktime,opt)
     if(!hide){
       const {x,z}=slots[pin]
       const pt=project(x+1.187,.37,z+1.441)
       const edge=project(x+.231,.37,z+1.441)
       v.beads.push([p,pt[0],pt[1],Math.abs(edge[0]-pt[0]),pin])
     }
   }
   for(let j=0;j<16;j++){
      const p=grid[j]
      if(team(p)&&!(moved&&m.b===j))play(p,j)
   }
   if(moved){
     const {type,actor:p,victim:w,a,b}=m
     if(type==='flip'){
        const k=step(q,.279,.551),z=arc(q,.305,.827)
        if(k>.002)play(p,b,{baseScale:k,body:k,jump:1.116*z,baseY:.204*z,air:z*.923,flap:.346*z,
          reach:.546*z,turn:(1-k)*(-1.64),wave:.653*z,stretch:.161*bell(q,.349,.58,.701)-.147*bell(q,.721,.879,1.1)},b,q<.626)
     }else{
       const start=at(a,p),end=at(b,p),prey=at(b,w)
       const fight=type!=='walk',both=type==='clash',special=type==='upset'
       const hit=special?1.192:both?.485:.584
       const ready=special?.811:fight?.094:.028
       const finish=fight?hit+.196:.49
       const k=step(q,ready,finish),hop=arc(q,ready,finish)
       const contact=bell(q,hit-.187,hit,hit+.26)
       const wind=bell(q,0,ready,ready+.174)
       const fly=step(q,hit,hit+.597),gone=step(q,hit+.182,hit+.579)
       const jump=hop*(fight?1.63:1.176)
       const toward=Math.sign(end.x-start.x)||-1
       const scatter=both?-toward*fly*1.26:0
       const survivor=both?1-gone:1
       if(survivor>.003)play(p,a,{x:lerp(start.x,end.x,k)+scatter,z:lerp(start.z,end.z,k),
           baseScale:survivor,body:survivor,baseY:.291*jump,
           jump:jump+(both?arc(fly,0,1)*1.31:0),air:hop,walk:sin(k*6.28),wave:hop*.835,
           face:hop*.867*toward+(special?.22*sin(q*7):0),roll:toward*(.113*wind-.17*hop)-scatter*1.72,
           stretch:-.147*wind+.118*hop-.129*bell(q,finish-.1,finish+.047,finish+.24),
           look:-.577+.182*hop},k<.49?a:b,k>.041&&k<.981||both&&k>.35)
       if(w&&gone<.997){
          const surprise=special?gate(q,.316,.642,1.953,2.08):contact
          const air=arc(fly,0,1)
          play(w,b,{x:prey.x+1.42*toward*fly,z:prey.z-1.09*fly,
            body:1-gone,baseScale:1-gone,baseY:.321*air,jump:.391*surprise+2.654*air,
            roll:.21*surprise*toward+1.89*toward*fly,flap:surprise*.46,shock:surprise,
            trumpet:surprise,air:air,blink:0,turn:-.33*toward*surprise,
            stretch:.136*surprise-.233*contact,look:-.672-.121*surprise},b,q>hit-.125)
       }
       if(fight){
          const origin=slots[b],t0=q-hit
          shake(vec(origin.x,.237,origin.z),.52+3.14*step(t0,-.038,.43),.953*bell(t0,-.082,.042,.474))
          for(let j=0;j<47;j++){
            let k=phase(t0,-.084+(j%4)*.031,.341+.441*((j*23)%31)/31)
            if(k<=0||k>=1)continue
            let r=.294+3.32*k,ang=j*2.4
            sparks.add(vec(origin.x+r*sin(ang),.92+2.918*arc(k,0,1)+cos(j*7.646)*1.325,origin.z+r*cos(ang)),(.483+.243*sin(j*3.372))*sin(pi*k),k*4.1+ang)
          }
       }
     }
   }
   sparks.end()
   return cells
 }
 return {rack,pose,puppets}
}
export function headline(v){
 const s=v.match
 if(!s)return ['轮到你了','轻点一颗蛋，唤醒小木灵']
 if(!v.acting&&s.result){
    const {win,why}=s.result
    return [win?(win===1?'你赢了':'青竹客获胜'):'平局',why]
 }
 if(v.alert)return [s.side===1?'轮到你了':'青竹客在想',v.alert]
 if(v.acting)return [s.last.who>0?'小满':'青竹客',s.last.type==='flip'&&v.moveTime<.379?'是谁在蛋里呢':describe(s.last)]
 if(s.side===-1)return ['青竹客在想',describe(s.last)]
 if(v.selected>=0){
    let j=choices(s.board,v.selected,s.side).length
    return ['选中了'+name(s.board[v.selected]),j?'点亮起的格子走棋或吃子':'没有可走的格子，试试别处']
 }
 return ['轮到你了',s.last?(s.board.includes(COVER)?'翻一颗蛋，或移动红方棋子':'点红方棋子，选一格走棋'):'轻点一颗蛋，唤醒小木灵']
}
