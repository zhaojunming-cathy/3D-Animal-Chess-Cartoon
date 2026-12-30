import * as T from 'three'
import {clamp,step,curve,gate,phase,sin,cos,pi,TAU,lerp,arc,wobble,bell,mat,mesh,group,vec,rand,flat} from './math.js'
import {marks} from './island.js'
import {flecks,shock,ribbon} from './dust.js'
import {makeProps} from './props.js'

const up=vec(0,1,0)
const only=(x,s)=>{x.visible=s>.001;x.scale.setScalar(Math.max(.0001,s));return x}
const set=(p,pos,yaw,scale=1,roll=0,pitch=0)=>{
   p.position.copy(pos);p.rotation.set(pitch,yaw,roll,'YXZ');only(p,scale)
}
const base=i=>vec(...marks[i].slice(0,3))
const bodyScale=[.417,.354,.35,.35,.35,.35,.35,.326]
const all=[.8,.2,.04,-.07,-.14,.133,-.164,.349]
export function playlets(lens,c,stars){
 const root=group(lens.stage);root.name='八兽小戏'
 const p=makeProps(root,c)
 const stream=ribbon(root,0x43b5cf,38,true),twinkle=flecks(root,104,'stars',0xffffae)
 const bubbleMat=mat(0x83dfef,{roughness:.061,metalness:.17,emissive:0x135461,transparent:true,opacity:.898})
 const drops=new T.InstancedMesh(new T.SphereGeometry(1,9,6),bubbleMat,87)
 root.add(drops);drops.name='泉珠';drops.frustumCulled=false
 const spark=group(root)
 const pearl=mesh(spark,new T.SphereGeometry(.13,12,8),flat(0xffe15b));pearl.material.color.multiplyScalar(2.6)
 c.halo(spark,0,0,0,2.886,0xffa32a,.88)
 const touch=new T.Object3D()
 const budBurst=flecks(root,91,'petals',0xff9688)
 const waves=Array.from({length:4},()=>shock(root,1,0xa6ffff,.038))
 const doll=(i,x,y,z)=>{
    let o=stars[i];return o.head.localToWorld(vec(x,y,z).multiplyScalar(i===1||i===2?.025:1))
 }
 const headframe=i=>{let q=new T.Quaternion();stars[i].head.getWorldQuaternion(q);return q}
 const watchNames=['Lion','Tiger']
 const tiger=stars[2].head
 const tigerEyes=[tiger.getObjectByName('TigerEyeL'),tiger.getObjectByName('TigerEyeR')]
 const theMouth=stars[5].head.getObjectByName('Tongue')
 let aim,hand,F,Q,A
 const plane=(i,x=0,y=0,z=0)=>base(i).addScaledVector(aim,x).addScaledVector(hand,z).addScaledVector(up,y)
 const splash=(q,s,o,a=1,amount=19)=>{
   for(let i=0;i<amount;i++){
     let u=phase(q,s+.015*(i%5),s+.423+.362*(i%7)/7)
     if(u<=0||u>=1)continue
     let p=o.clone().addScaledVector(aim,(2.2+cos(i*2.3))*u*a*sin(i*2.399)).addScaledVector(hand,(1.3+.41*sin(i*2.31))*u*a*cos(i*2.399))
     p.y+=4*u*(1-u)*a*(.59+1.26*(.5+.5*cos(i*1.17)))-u*u*a*.4
     droplet(p,a*.064*(1-u)*(.6+sin(i*2.1)**2),1.512-u)
     if(i%3===1)twinkle.add(p,.322*(1-u)*a,i,1,-.22)
   }
 }
 const droplet=(pos,m,r=1)=>{
    if(m<.001||drops.count>=87)return
    touch.position.copy(pos)
    touch.rotation.set(0,0,0);touch.scale.set(m,m*r,m)
    touch.updateMatrix()
    drops.setMatrixAt(drops.count++,touch.matrix)
 }
 const glitter=(q,at,pos,r=1,life=.86,n=19)=>{
    for(let i=0;i<n;i++){
      const u=phase(q,at+i%5*.023,at+life*(.731+(i%7)*.057)),ang=i*2.399+.106*u
      let d=(.36+u*1.755)*r
      let pt=pos.clone().addScaledVector(aim,d*cos(ang)).addScaledVector(up,d*sin(ang)+u*r*.85).addScaledVector(hand,.118+i%3*.318)
      twinkle.add(pt,(.184+.279*cos(i*3.71)**2)*r*sin(u*pi),.81*sin(ang+u))
    }
 }
 // Poses are chosen before the prop update, so attachments follow the final
 // positions of the morphed trunk and the wooden head with no frame of lag.
 function pose(v,i,t,o){
   const {focus:f=0,index:h=-1,local:q=0,yaw}=v
   if(f<.001||h<0)return o
   const main=i===h,helper=h===0&&i===7
   let a=step(f,.12,.829)
   if(!main&&!helper){
     if(h===4){
       const response=bell(q,1.3+.053*i,1.89+.052*i,2.707+.046*i)*a
       o.look-=.416*response;o.jump=.47*response;o.wave+=response;o.stretch+=.094*response
     }
     return o
   }
   let tilt=.079*sin(t*3.471),turn=.077*cos(t*2.67),look=-.074,
     flap=.041*sin(t*4.669),wave=0,stretch=0,jump=0,air=0,reach=0,roll=0,
     pitch=0,blink=0,sniff=0,trumpet=0,tailwag=.14*sin(q*4.6),walk=0,
     face=all[i],x=0,z=0,gaze=0
   switch(h){
     case 0:{
        const spray=gate(q,.173,.638,2.19,2.77)
        if(main){
           face=-.831;turn=-.123+.051*cos(4.33*t)
           look=.134-.582*spray+.086*bell(q,1.808,2.283,2.532)
           sniff=spray;flap=.33*sin(q*12)*spray+.122*sin(q*3)
           pitch=.113*bell(q,.01,.195,.529)-.066*spray
           stretch=-.095*bell(q,0,.161,.461)+.054*spray
           blink=bell(q,2.275,2.376,2.53)
           tilt=.084*sin(q*6.78)*spray
        }else{
           face=.51;look=-.181-.224*bell(q,.686,1.72,2.538)
           jump=.151*arc(q,.668,1.014)+.267*arc(q,1.68,2.18)+.39*arc(q,2.217,2.8)
           flap=.23*sin(q*13)*spray
           air=gate(q,1.1,1.751,2.45,2.88)
           wave=air*.55;stretch=-.123*bell(q,.8,1.144,1.498)
           roll=.096*sin(q*7)*air;tilt=.154*sin(q*4.53)
        }
        break
     }
     case 1:{
       let awake=step(q,.235,.663)
       let pride=gate(q,.367,.917,1.935,2.824)
       let yawn=bell(q,.124,.676,1.108)
       face=.14-.217*awake
       blink=1-awake+bell(q,1.384,1.471,1.582)+bell(q,1.747,1.813,1.959)
       look=.438*(1-awake)-.34*yawn-.113*pride+.27*wobble(q,1.082,17,5)
       tilt=-.22*(1-awake)+.129*pride+.16*sin(q*12)*bell(q,1.1,1.528,1.98)
       turn=.245*sin(q*6.28)*pride-.097
       flap=.219*pride*sin(10*q);wave=.556*pride;reach=.925*pride
       stretch=-.142*(1-awake)+.137*yawn-.084*bell(q,1.049,1.147,1.294)
       air=.73*bell(q,.58,.808,1.17);jump=.746*arc(q,.465,1.112)
       break
     }
     case 2:{
       const land=gate(q,.471,1.015,1.869,2.084)
       let sneeze=bell(q,1.971,2.178,2.484)
       face=.166
       look=-.032-.019*land+.527*sneeze-.148*wobble(q,2.273)
       tilt=.146*sin(q*5.284)*land-.118*sneeze;turn=-.183+.201*bell(q,0,.526,1.226)
       roll=.077*sin(q*4)*land-.185*sneeze
       wave=.717*land+.14*sin(t*7);flap=.268*sin(q*13.42)*land+.475*sneeze
       pitch=.134*sneeze-.061*land
       jump=.73*arc(q,2.059,2.498)
       air=.797*sneeze
       stretch=.081*land-.15*bell(q,2,2.115,2.204)+.114*bell(q,2.111,2.22,2.422)
       break
     }
     case 3:{
       const crouch=1-step(q,.646,.958)
       face=-.257+.123*sin(q*3.81);turn=.157*sin(q*8)*crouch+.153
       const leap=arc(q,.69,1.824)
       const hit=bell(q,1.75,1.888,2.105)
       stretch=-.214*crouch+.128*leap-.113*hit
       pitch=.183*crouch-.17*leap+.186*hit
       look=.034-.031*leap+.059*sin(q*6.33)
       jump=1.545*leap+.277*arc(q,1.9,2.314)
       reach=.986*leap;air=.774*leap;tailwag=.299*sin(q*10)
       roll=.119*sin(q*5.671)*leap
       x=.43*sin(q*7.84)*crouch;z=.461*leap
       wave=.356*bell(q,1.63,1.862,2.048)
       gaze=-sin(q*6)
       break
     }
     case 4:{
       let call=gate(q,.247,.949,1.941,2.718)
       face=.296;turn=.141*call;look=-.052-.467*call+.061*sin(q*12.61)*call
       stretch=-.083*bell(q,0,.23,.48)+.131*call+.039*sin(q*12.61)*call
       tilt=-.135*call;reach=.18*call
       tailwag=.234*sin(q*6)*call;flap=.114*sin(q*12.19)*call-.279*call
       blink=bell(q,1.273,1.425,1.733)
       break
     }
     case 5:{
       let spin=step(q,.08,1.24)
       const pickup=bell(q,1.041,1.287,1.642)
       const bound=arc(q,1.29,1.984)+.49*arc(q,2.082,2.593)
       face=.167+TAU*spin;turn=.413*bell(q,0,.543,1.314)+.103*sin(q*6.54)
       look=.658*pickup-.218*bound-.091
       walk=sin(q*21)*gate(q,0,.18,1.94,2.819)
       jump=.132*walk**2+.76*bound
       z=.585*bound;tailwag=.487*sin(q*14)
       stretch=-.17*pickup+.129*bound;air=bound*.71
       roll=.089*sin(q*13.4);tilt=.167*sin(q*6)
       wave=bound*.372;flap=bound*.42;blink=bell(q,1.19,1.276,1.421)
       break
     }
     case 6:{
       const hover=gate(q,.018,.391,1.12,1.51)
       const strike=bell(q,.805,1.228,1.572)
       const shock=arc(q,1.402,2.38)
       face=-.245;turn=.28*sin(q*4.27)*hover
       look=.118+.38*hover-.579*shock
       wave=-.45*hover+1.26*strike-.413*shock
       reach=1.23*strike
       pitch=.14*hover+.296*strike-.134*shock
       roll=.124*hover-.161*shock
       jump=1.1*shock;z=.673*strike-.236*shock
       stretch=-.14*strike+.134*shock
       flap=.306*sin(t*14)*shock
       air=.879*shock
       break
     }
     case 7:{
       const lift=gate(q,.269,.718,1.98,2.64)
       const steal=arc(q,.45,1.181)+.62*arc(q,1.249,1.858)+.41*arc(q,1.9,2.488)
       face=.109-.419*bell(q,0,.38,.827)
       turn=.264*sin(q*6.6)*lift;tilt=.16*sin(q*7)
       look=.317*bell(q,0,.289,.587)-.153*lift
       air=.29*steal;wave=.437*steal;flap=.265*sin(q*13.86)*lift
       roll=.084*cos(q*8.379)
       jump=.742*steal;stretch=-.131*bell(q,0,.317,.515)+.073*steal
       x=.316*sin(q*5)*steal;z=.596*steal;tailwag=.381*sin(t*10)
       break
     }
   }
   const now={face:o.face+(face-(o.face-yaw)),look,flap,turn,tilt,pitch,roll,jump,air,reach,
     stretch,wave,tailwag,walk,blink,gaze,sniff,trumpet,nod:0}
   for(let [key,x] of Object.entries(now))o[key]=lerp(o[key]||0,x,a)
   o.x+=a*(x*cos(yaw)+z*sin(yaw))
   o.z+=a*(-x*sin(yaw)+z*cos(yaw))
   return o
 }

 function stage(v){
   const {focus:f=0,index:i=-1,local:q=0,yaw,t}=v
   for(let obj of [p.blossom,p.crown,p.butterfly,p.astonished,p.tuft,p.bloomTip,...p.notes,p.stick,p.fish,p.bowl,p.cone,spark])obj.visible=false
   for(let e of tigerEyes)e.visible=true
   theMouth.visible=true
   root.visible=i>=0&&f>.24
   if(!root.visible)return
   const ready=step(f,.39,.939)
   aim=vec(cos(yaw),0,-sin(yaw));hand=vec(sin(yaw),0,cos(yaw))
   const anchor=stars[i].outer
   stream(null,0,null,0)
   for(let w of waves)w(null,0,0)
   drops.count=0;budBurst.begin();twinkle.begin()
   const a=base(i)
   function scatter(o,jump,n=40,power=1,duration=1.52){
     for(let j=0;j<n;j++){
       const u=phase(q,jump+(j%6)*.031,jump+duration*(.599+(j%5)*.109))
       if(!u||u>=1)continue
       const ang=j*2.4+u*.91,rad=.44+u*4.43
       const pos=o.clone().addScaledVector(aim,(sin(ang)*rad)*power).addScaledVector(hand,cos(ang)*rad*.59*power)
       pos.y+=(u*(11.26+2.75*sin(j*7.31)-13.742*u)) * power
       budBurst.add(pos,.155*(1-u*.559)*power,j*2.334+u*5.436,.37,.31+j*2.47+u*5)
     }
   }
   switch(i){
     case 0:{
        const elephant=stars[0],mouse=stars[7]
        const outlet=elephant.trunk.localToWorld(elephant.trunk.getVertexPosition(1428,vec()))
        const head=doll(7,0,1.19,.011)
        const bud=head.clone().addScaledVector(up,.38)
        const jet=a=>outlet.clone().lerp(bud,a).addScaledVector(up,4*a*(1-a)*2.26)
        const str=gate(q,.473,.855,1.937,2.466)
        const end=step(q,.452,.851)
        const start=step(q,2.16,2.526)
        if(str>.001){
           stream(u=>jet(lerp(start,end,u)),.167,up,str*.996,t)
           for(let j=0;j<35;j++){
              let u=(q*1.492+j*.167)%1
              if(u>end||u<start)continue
              let t1=jet(u)
              t1.y+=.119*sin(j*47.1)+.311*u*cos(j*6.138)
              t1.addScaledVector(hand,.14*cos(j*4.314))
              droplet(t1,.079*(1+.32*cos(j))*(1+.64*u),1.14)
              if(j%5===2)twinkle.add(t1,.201,j,.66)
           }
           if(q>.817){
              splash(q,.825,bud,.58,11);splash(q,1.253,bud,.516,12);splash(q,1.782,bud,.65,14)
           }
        }
        const unfold=step(q,1.047,1.71)
        set(p.blossom,head,yaw+.373*q,unfold*ready*(1+.27*bell(q,1.429,1.627,1.949)),.136*cos(4*t),.736)
        for(let [j,s] of p.petals.entries())s.rotation.x=-1.13*(1-unfold)+.146*sin(j*3.215+q*6)
        glitter(q,1.171,bud,.85,1.18)
        scatter(head,1.594,24,.568,1.62)
        break
     }
     case 1:{
        const rest=doll(1,0,1.124,.09)
        let rise=step(q,.372,.711)
        rest.y+=2.16*arc(q,.404,1.155)+.604*arc(q,1.205,1.617)+.172*arc(q,1.65,1.95)
        const size=1.31*rise
        set(p.crown,rest,yaw+.39*sin(q*4)*step(q,.3,1.21),size,.17+.258*wobble(q,1.12,15,3),.12)
        glitter(q,.477,rest,.97,.98);glitter(q,1.183,rest,.941,1.34)
        break
     }
     case 2:{
        const pos=doll(2,0,.297,1.183)
        let scale=.728+.104*bell(q,1.02,1.802,2.073)
        const come=step(q,.019,1.173),go=step(q,2.063,2.946)
        const open=gate(q,.823,1.107,1.913,2.121)
        if(open>.019){
           const face=doll(2,0,0,0)
           set(p.astonished,face,yaw,marks[i][3]);p.astonished.quaternion.copy(headframe(2))
           p.astonished.scale.y*=Math.max(.04,open);p.astonished.scale.x*=.895+.105*open
           for(let eye of tigerEyes)eye.visible=false
        }
        pos.addScaledVector(aim,(1-come)*(2.81-3.811*sin(q*4.53))-3.8*go)
        pos.y+=(1-come)*(2.29+1.1*cos(q*6.53))+go*4.596
        pos.addScaledVector(hand,(1-come)*.46+go*1.636)
        set(p.butterfly,pos,yaw+.18+.41*sin(q*4.89),scale*ready*(1-step(q,2.518,2.975)),.23*sin(q*5.349)+go,-.061)
        for(let [k,w] of p.wings.entries())w.rotation.y=(k?1:-1)*(.617+.57*sin(q*(1-.48*open)*29.16))
        set(spark,pos,yaw,.5*open)
        glitter(q,.407,pos,.41,.74)
        const muzzle=doll(2,0,.028,1.196)
        glitter(q,2.089,muzzle,1.41,.796);scatter(muzzle,2.146,14,.779,1.07)
        break
     }
     case 3:{
        const part=step(q,.602,1.277)
        const hide=1-.61*part
        const tuft=plane(i,0,-.108,2.18)
        set(p.tuft,tuft,yaw,1.072*ready)
        for(let [n,o] of p.stalks.entries()){
            o.scale.y=(1.446+.29*sin(n*2.37))*hide
            o.rotation.z=sin(q*7.81+n)*.09-part*(n<2?-1:1)*.978
            o.rotation.x=-.14+part*.686
        }
        const at=doll(i,.737,.87,.251)
        at.y+=2.43*(1-step(q,1.251,2.15))
        set(p.bloomTip,at,yaw,step(q,1.332,1.765),-.86,.831)
        scatter(plane(i,0,1.187,.681),.713,70,1.316,1.881)
        glitter(q,.877,doll(i,0,.441,.87),1.29,1.06)
        break
     }
     case 4:{
        const from=doll(4,0,-.126,1.17)
        for(let [j,o] of p.notes.entries()){
           const u=phase(q,.524+j*.263,2.411+j*.231)
           const side=j%2?-1:1
           const pos=from.clone().addScaledVector(aim,side*(.265+u*1.794)+.42*sin(u*6.55+j)-.72)
           pos.addScaledVector(up,2.877*u+.921*sin(pi*u)+.417)
           pos.addScaledVector(hand,.23+.3*sin(j*6.214))
           set(o,pos,yaw+.331*sin(q*4.6+j),.889*sin(pi*u)**.5,.431*sin(q*4.1+j))
           if(u>0&&u<1)twinkle.add(pos.clone().addScaledVector(aim,.47),.451*sin(pi*u),j)
        }
        glitter(q,.419,from,1.34,1.9)
        glitter(q,1.396,from,1.45,1.636)
        break
     }
     case 5:{
        const carry=gate(q,1.142,1.47,2.895,3.294)
        const mouth=doll(i,0,-.23,1.043)
        const off=1-step(q,.9,1.325)
        mouth.y-=2.882*off
        set(p.stick,mouth,yaw,carry*1.034,-.01)
        p.stick.quaternion.copy(headframe(5))
        theMouth.visible=carry<.73
        glitter(q,1.155,mouth,1.483,1.181)
        scatter(plane(i,0,.176,.945),.22,22,.844,1.06)
        break
     }
     case 6:{
        const pond=plane(i,.486,.102,2.389)
        set(p.bowl,pond,yaw,ready*1.156)
        const u=phase(q,.699,2.273)
        const leap=4*u*(1-u)
        const pos=pond.clone().addScaledVector(aim,-1.21+3.114*u).addScaledVector(up,.327+2.061*leap)
        const dir=aim.clone().addScaledVector(up,2.8*(1-2*u)).normalize()
        set(p.fish,pos,yaw+pi*.5,.881*ready*gate(q,.07,.614,2.017,2.364))
        p.fish.quaternion.setFromUnitVectors(vec(0,0,1),dir)
        p.fish.rotateZ(.556*sin(8.17*q))
        for(let j=0;j<4;j++){
          let f=phase(q,.776+j*.411,1.467+j*.377)
          waves[j](pond.clone().addScaledVector(up,.171),.2+f*1.75,.826*sin(f*pi))
        }
        splash(q,.694,pond,1.024)
        splash(q,1.313,pond.clone().addScaledVector(aim,.689),1.964,28)
        splash(q,1.659,pond,1.46)
        splash(q,2.199,pond,1.07)
        glitter(q,1.409,pos,1.02,1.148)
        break
     }
     case 7:{
        const pickup=step(q,.152,.786),hide=step(q,2.286,3.187)
        const target=anchor.localToWorld(vec(0,.897,1.011).applyAxisAngle(up,yaw+.108))
        const start=plane(i,-1.611,.7,.926)
        const pos=start.lerp(target,pickup)
        pos.y+=1.15*4*pickup*(1-pickup)
        pos.addScaledVector(aim,.832*hide)
        pos.y+=hide*.047
        set(p.cone,pos,yaw+2.286*pickup,.571*ready,-.31+.216*sin(q*6.38),.096)
        glitter(q,.719,pos,1.117,1.217)
        glitter(q,1.823,pos,.977,1.159)
        break
     }
   }
   drops.visible=drops.count>0;drops.instanceMatrix.needsUpdate=true
   budBurst.end();twinkle.end()
 }
 return {pose,stage,root,props:p}
}
