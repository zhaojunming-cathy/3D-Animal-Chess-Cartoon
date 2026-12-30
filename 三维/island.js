import * as T from 'three'
import {group,mesh,vec,flat,mat,oval,rand,clamp,step,gate,pi,TAU,sin,cos,grid,lerp,contact,copyMap} from './math.js'
import {bank,cane,painter,koi,bridge,pavilion,lotus,lightBoat,blade} from './details.js'
import {finish,polar,sample,C,spray,flower} from './craft.js'

// The stage is y-up, with +z facing the opening of the lantern gallery.
// x, ground, z, size, 3/4 character pose, closeup camera bearing.
export const marks=[
 [-10.67,1.47,-7.56,1.56,.39,-2.48],
 [-13.64,.29,3.66,1.52,.32,-1.22],
 [-6.15,.18,11.91,1.495,.14,-.43],
 [13.16,.37,4.25,1.475,-.34,1.38],
 [5.21,1.62,-11.87,1.55,-.28,2.80],
 [-.28,1.02,-13.38,1.52,.19,3.34],
 [6.44,.24,11.56,1.483,-.26,.48],
 [-5.98,1.26,-11.91,1.233,-.42,-2.97]
]
const rock=new T.IcosahedronGeometry(1,1)
const round=new T.SphereGeometry(1,__FILM__?14:9,__FILM__?8:5)
const stones=[0x777265,0x64675b,0x7c8980,0x817861,0x937854,0x7e8074,0x71675a]
const moss=[0x699635,0x859927,0x74a645,0x658f42,0x77a223,0x4e7927]
function boulder(b,x,y,z,u,v,w,m=true){
 const d=b.R()*TAU
 b.put(rock,stones[b.R()*7|0],[x,y,z],[u,v,w],[b.R()*.15,d,b.R()*.16])
 if(m)b.put(round,moss[b.R()*6|0],[x,y+v*.55,z],[u*.938,v*.49,w*.904],[b.R()*.1,d,.18*b.R()],0,.51,.02)
}
export function island(parent,craft,lens){
 const {place,field,halo,lip,drum,bead,lamp,shade,wood,gold,cream,jade,ink,lacquer,dark,inlay}=craft
 const disk=group(parent);disk.name='水庭 • 木座'
 const casing=group(disk);casing.name='十开青漆'
 lip(casing,dark,16.08,-3.22,.93,.31,'底足')
 lip(casing,gold,16.46,-3.12,.32,.12,'包铜')
 lip(casing,lacquer,16.99,-2.73,.62,.19,'下弦')
 bead(casing,gold,16.94,-3,.097)
 lip(casing,dark,16.82,-1.22,1.57,.092,'木胎')
 drum(casing,inlay,16.895,-1.984,1.38,'云竹螺钿')
 for(let y of [-2.65,-1.3])bead(casing,gold,16.935,y,.104)
 for(let y of [-2.52,-1.44])bead(casing,cream,16.918,y,.022)
 lip(casing,lacquer,17.146,-.82,.50,.164,'上弦')
 lip(casing,ink,16.856,-.645,.32,.068,'水盘')
 bead(casing,gold,17.108,-1.094,.092);bead(casing,gold,16.88,-.768,.126)
 bead(casing,dark,16.65,-.696,.165);bead(casing,gold,16.558,-.658,.061)
 field(casing,(b,R)=>{
   for(let j=0;j<10;j++){
    const a=j*TAU/10
    const at=(dx,h,d=0)=>[16.992*sin(a)+dx*cos(a)+d*sin(a),h,16.992*cos(a)-dx*sin(a)+d*cos(a)]
    b.ell(0x9a4420,at(0,-1.98),[.98,.802,.19],[0,a,0])
    b.ell(0xffc966,at(0,-1.98,.067),[.886,.737,.213],[0,a,0])
    b.ell(0x673720,at(0,-1.98,.162),[.78,.618,.177],[0,a,0])
    for(let i=-1;i<=1;i++){
      b.ell(0xffc658,at(i*.387,-2.02+.085*Number(!i),.302),[.202,.468,.115],[0,a,-i*.78])
      b.ell(i?0x74c799:0x21a884,at(i*.387,-2.02+.085*Number(!i),.372),[.15,.37,.1],[0,a,-i*.78])
    }
    for(let s of [-1,1])b.ell(0xffda7c,at(s*1.25,-1.97,.008),[.121,.121,.114],[0,a,0])
   }
 },'八瓣扣',88,false)
 const inside=group(disk);inside.name='兽园'
 const floating=group(disk);floating.name='溪上'
 const actorSpots=[]
 const gardens=[]
 const bridge0=place(inside,bridge(),-10.6,-.53,-7.65,.76,.97,'迎春桥')
 bridge0.rotation.y=1.04
 const pavilion0=place(inside,pavilion(),11.161,.85,-7.15,.683,-.389,'听雨亭')
 const lantern1=lamp(pavilion0,0,3.99,1.62,2.3)
 const groundMat=mat(0x5b822f,{roughness:.85})
 const plain=mat(0x7f765d,{roughness:.93})
 // Terraces for the figurines. Each stone island has a flat top at the soles.
 for(let i=0;i<8;i++){
   const [x,y,z,k]=marks[i]
   const lawn=group(inside,x,y,z)
   lawn.name='踏石 '+(i+1)
   if(i!==0){
    const r=k*1.68
    const h=y+.88
    const foot=mesh(lawn,new T.CylinderGeometry(r*.905,r*1.09,h,13),plain,0,-h*.57,0,false)
    foot.rotation.y=i*2.47
    const seat=lip(lawn,groundMat,r,.007,.44,.2,'绒苔');seat.scale.z=.931
    field(lawn,(b,R)=>{
       for(let a=0;a<16;a++){
         const t=a*TAU/16+R()*.12,x=(r-.198)*sin(t),z=(r-.148)*.94*cos(t)
         let h=.37+R()*.67
         boulder(b,x,-h-.076,z,.55+R()*.45,h,.55+R()*.24,true)
         if(a%2===0)spray(b,x,-.097,z,6,.34+R()*.44,t)
         if(a%3===0)flower(b,x,.079,z,.205+R()*.124,a%2?0xffc5a9:0xffeed8,t)
       }
    },'石上小花',235+i,false)
   }
   const shadow=contact(lawn);shadow(0,0,1.768*k,.84,.016)
   const leaves=field(lawn,(b,R)=>{
     spray(b,0,-.22,0,11,k*1.19)
     for(let j=0;j<3;j++){
        let x=(j-1)*.88,z=j===1?.428:-.23
        let h=.65+R()*.82
        b.stick(0x6b863b,[x*.93,.04,z*.86],[x,h,z],.051,.034)
        flower(b,x,h,z,.55+R()*.46,[0xffae86,0xff706c,0xffdb8c][j],j*2.7,-.29)
     }
   },'花丛',2364+i,false)
   gardens.push(leaves)
   lawn.userData.shadow=shadow;actorSpots.push(lawn)
 }
 field(inside,(b,R)=>{
    for(let i=0;i<134;i++){
      const a=i*TAU/134+R()*.017,r=14.49+R()*.72
      const x=r*sin(a),z=r*cos(a)
      if((Math.abs(x)<3.1&&z>10)||x<-8.9&&z<-5.8&&x>-13.22)continue
      if(marks.some(([a,v,c])=>Math.hypot(a-x,c-z)<2.4))continue
      let h=1.014+R()*1.59
      let h0=.096+R()*.48+.63*Math.max(0,-z/16)
      boulder(b,x,h0-h,z,1.19+R()*.58,h,1.08+R()*.58)
      spray(b,x,h0-.07,z,7,.71+R()*.72,a,.16)
      if(i%3===0)for(let j=0;j<3;j++)flower(b,x+.53*cos(j*2),h0+.478+R()*.18,z+.36*sin(j*2),.272+R()*.21,i%2?0xff8979:0xffe3a1,a)
    }
    for(let i=0;i<24;i++){
       let a=i*2.4,r=2.96+R()*.37,h=.466+R()*1.32
       let x=10.99+r*sin(a),z=-7.73+r*cos(a)
       boulder(b,x,h-1.38,z,1.21,1.588,1.12)
       if(i%3===1)spray(b,x,h+.076,z,9,.846,a)
    }
    for(let i=0;i<24;i++){
       let a=TAU*i/24,theta=pi*.25+a,r=10.43+.3*sin(a*4.0)
       let x=r*sin(theta),z=r*cos(theta)
       if(Math.abs(sin(a*2))>.85||z>9)continue
       boulder(b,x,-1.11,z,1.12,1.06,1.34)
       spray(b,x,-.083,z,6,.846,theta)
    }
 },'青石与小竹丛',263,false)
 const bamboo=cane()
 const groves=[]
 for(const [x,y,z,s,r] of [[-13.93,-.42,-1.95,.536,1.04],[-9.23,-.54,-12.69,.339,1.13],[8.61,-.414,-12.23,.392,.7],[14.67,-.57,-.24,.545,.24],[9.58,-.67,9.69,.493,0],[-11.31,-.57,8.54,.5,0]]){
    groves.push(place(inside,bamboo,x,y,z,s,r,'翠篁',false))
 }
 function tree(x,y,z,s,a,seed){
   const root=group(inside,x,y,z);root.rotation.y=a;root.scale.setScalar(s)
   root.name='海棠簪花'
   field(root,(b,R)=>{
     const trunk=[[0,-1.82,0],[-.7,.79,0],[-.41,1.99,.28],[1.22,3.075,-.225],[1.703,4.36,-.5],[1.18,5.59,-.11]]
     b.tube(0x623b21,trunk,.397,20,false,9)
     for(let j=0;j<8;j++){
       const start=trunk[2+j%3],t=j*2.399
       const X=sin(t)*(1.77+R()*1.73)+.24,Z=cos(t)*(1.67+R()*.53),Y=3.62+.39*j+R()*.62
       const mid=[X*.46+.26,Y-.497,Z*.64]
       b.tube(0x74431f,[start,mid,[X,Y,Z]],.158,11)
       for(let k=0;k<3;k++){
        let x=X+.743*sin(k*2.1),z=Z+.82*cos(k*2.11)
        b.ell(j%2?0xed7959:0xe58368,[x,Y,z],[1.015,.528,.965],[R()*.34,j,R()*.24],.31,.17)
        spray(b,x,Y,z,6,.975,t)
        for(let n=0;n<4;n++){
          const angle=n*2.4
          flower(b,x+.67*sin(angle),Y+.294+R()*.406,z+.59*cos(angle),.588+R()*.238,[0xffae9a,0xffc195,0xf07570,0xffdfb9,0xff9785][(j+k+n)%5],angle)
        }
       }
     }
   },'枝、叶与复瓣海棠',seed,false)
   return root
 }
 const trees=[tree(13.76,.57,-4.3,.784,.88,472),tree(-14.16,.033,-3.32,.56,-1.83,223)]
 const smallPad=lotus(false),pad=lotus()
 for(let [x,z,s] of [[-12.97,-2.02,.692],[9.11,-3.42,.912],[-8.23,6.72,.739],[9.9,7.78,.9],[2.46,14.31,.719],[-3.44,13.37,.644],[5.54,8.13,.663],[-7.329,-8.41,.551]]){
   place(inside,s>.67?pad:smallPad,x,-.575,z,s,x,'莲叶',false)
 }
 // Current turns a little boxwood mill in the gap between the cat and tiger.
 const wheel=group(inside,-.466,1.09,14.37);wheel.name='水车 • 轱辘'
 wheel.rotation.y=.25
 const rotor=group(wheel)
 rotor.name='十二叶轮'
 field(rotor,(b,R)=>{
   for(let s of [-1,1]){
     for(let r of [1.49,1.235]){
       const path=sample(47,t=>[sin(t*TAU)*r,cos(t*TAU)*r,s*.434])
       b.tube(r>1.4?0x923e15:0xd19139,path,.095,42,true,7)
     }
     for(let i=0;i<12;i++){
       let a=i*pi/6
       b.stick(0xa95526,[0,0,s*.42],[sin(a)*1.465,cos(a)*1.465,s*.42],.081)
       b.ell(0xffce66,[sin(a)*1.475,cos(a)*1.475,s*.535],[.089,.089,.067])
       if(s>0)b.box(i%2?0xc17634:0xa75527,[sin(a)*1.48,cos(a)*1.48,0],[.118,.55,.928],[0,0,-a])
     }
     b.ell(0x873818,[0,0,s*.46],[.41,.41,.185]);b.ell(0xffca68,[0,0,s*.558],[.283,.283,.155])
     b.ell(0x1da58d,[0,0,s*.67],[.171,.171,.123])
   }
 },'水车叶轮')
 field(wheel,b=>{
   for(let s of [-1,1]){
     b.stick(0x622c12,[0,-.02,0],[0,-.02,s*.8],.13)
     for(let d of [-1,1])b.stick(0x8a4219,[0,-.21,s*.65],[.56*d,-1.788,s*.68],.126)
   }
 },'水车支架')
 // Paired grass lamps on the inner rim and paper shades inside the belvedere.
 const candle=[]
 for(let [x,z] of [[-10.48,8.931],[11.99,8.76],[-13.55,-1.186],[3.2,-14.32]]){
   const pole=group(inside,x,.075,z);pole.rotation.y=Math.atan2(x,z)
   field(pole,b=>{
     b.cylinder(0x9c421d,[0,.955,0],.102,.136,3.73)
     b.ell(0xffce58,[0,2.847,0],[.192,.225,.192])
     b.stick(0x883715,[-.19,2.59,0],[1.28,2.59,0],.09)
     b.stick(0xb25b1c,[0,2,0],[.58,2.58,0],.068)
   },'灯柱')
   candle.push(lamp(pole,.968,1.765,0,.968))
 }
 return {pavilion0,gardens,disk,inside,floating,rotor,trees,groves,actorSpots,update(t){
   rotor.rotation.z=t*.758
   for(let [i,c] of candle.entries())c.rotation.z=.108*sin(1.67*t+i*1.61)
   lantern1.rotation.z=.074*sin(t*1.84)
 }}
}
