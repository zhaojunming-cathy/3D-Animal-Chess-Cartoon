import * as T from 'three'
import {grid,mesh,flat,mat,group,oval,tube,vec,clamp,sin,cos,pi,TAU,lerp,step,rand,gate,bell} from './math.js'
import {blade,koi,lotus} from './details.js'
import {C,flower,spray,sample} from './craft.js'
export function makeProps(parent,c){
 const {field,halo,place,gold,cream,ink,jade,lip,bead}=c
 const point=(x=0,y=0,z=0)=>group(parent,x,y,z)
 const blossom=point();blossom.name='海棠 • 花开'
 const petals=[]
 for(let i=0;i<10;i++){
    const a=TAU*i/10,arm=group(blossom)
    arm.rotation.y=a
    const colour=[0xfc6663,0xff94a1,0xff878a,0xffd5b6,0xff98a9][i%5]
    const petal=field(arm,b=>{
       const col=(u,t)=>C(0xffea8e).lerp(C(colour),.13+.86*t).toArray()
       b.put(grid(9,10,(u,t)=>{
         let v=u*2-1,r=sin(pi*t*.983)**.47
         return [.36*v*r,.38*t*t+.16*r*v*v,.938*t+.06*r]
       },col),0xffffff,undefined,undefined,undefined,.043,0,.36)
    },'花瓣')
    petals.push(petal)
    petal.scale.setScalar(i%2?.73:1)
 }
 field(blossom,b=>{
    b.ell(0xffcb34,[0,.146,0],[.376,.264,.376],undefined,.041,0,.42)
    for(let i=0;i<13;i++)b.ell(0xffdd5b,[.328*sin(i*2.39),.284,.324*cos(i*2.39)],[.071,.119,.071],undefined,0,0,.52)
 },'金蕊')
 halo(blossom,0,.349,0,2.94,0xfe9a29,.55)
 const crown=point();crown.name='晃悠悠 • 小金冠'
 const band=mesh(crown,grid(100,9,(u,v)=>{
    const a=u*TAU,k=1-Math.sqrt(.5-.5*cos(a*5)),y=.09+(.299+.59*k)*v
    return [(.913+.231*y)*sin(a),y,(.913+.231*y)*cos(a)]
 }),mat(0xffb729,{metalness:.49,roughness:.236,side:T.DoubleSide,emissive:0x783303,emissiveIntensity:.42}))
 bead(crown,gold,.911,.1,.105,48)
 bead(crown,cream,.923,.192,.036,48)
 for(let i=0;i<5;i++){
   let a=i*TAU/5
   oval(crown,gold,[1.113*sin(a),.943,1.113*cos(a)],[.137,.137,.137],false)
   const socket=group(crown)
   socket.rotation.y=a
   oval(socket,gold,[0,.416,1.048],[.244,.249,.084],false)
   oval(socket,i===0?jade:ink,[0,.408,1.08],[.169,.188,.082],false)
   oval(socket,cream,[-.061,.482,1.154],[.047,.051,.016],false)
 }
 const butterfly=point();butterfly.name='琉金蝶'
 const wings=[]
 field(butterfly,b=>{
   b.ell(0x54321c,[0,0,0],[.082,.269,.079])
   b.ell(0xffcc47,[0,.236,.04],[.108,.094,.091])
   for(let i of [-1,1]){
      b.tube(0x834823,[[0,.23,.04],[.072*i,.34,.052],[.154*i,.452,.019]],.018,8)
      b.ell(0xffca45,[.154*i,.452,.019],[.043,.046,.045],undefined,0,0,.52)
   }
 },'蝶身')
 for(let s of [-1,1]){
   let wing=field(butterfly,b=>{
     for(let [x,y,rx,ry,a] of [[.364,.205,.468,.266,.743],[.27,-.174,.309,.21,-.597]]){
       b.ell(0x8e3d11,[s*x,y,0],[rx,ry,.066],[0,0,s*a])
       b.ell(0xffb00c,[s*x*.973,y,.032],[rx*.888,ry*.868,.06],[0,0,s*a],0,0,.34)
       b.ell(0xffe467,[s*x*.76,y*.777,.067],[rx*.559,ry*.57,.042],[0,0,s*a],0,0,.63)
       for(let j=0;j<4;j++){
         let t=j*.58-.87,du=cos(t)*rx*.849,dv=sin(t)*ry*.82
         b.ell(0xfff5d7,[s*(x+du*cos(a)-dv*sin(a)),y+du*sin(a)+dv*cos(a),.076],[.039,.039,.029],undefined,0,0,.78)
       }
     }
   },'蝶翅')
   wings.push(wing)
 }
 halo(butterfly,0,.077,.156,2.55,0xffad21,.65)
 // Auxiliary eye forms in head space for the cross-eyed beat.
 const astonished=point();astonished.name='小虎 • 抬眼'
 const beadEye=mat(0x3d1c0e,{roughness:.22}),darkEye=mat(0x3a170d),white=mat(0xffefd9),gleam=flat(0xfff6d2)
 for(let s of [-1,1]){
   const a=group(astonished,.471*s,.139,.801);a.rotation.y=s*.37
   oval(a,darkEye,[0,0,.016],[.233,.253,.061],false)
   oval(a,white,[0,-.018,.048],[.217,.225,.073],false)
   oval(a,beadEye,[-s*.063,.016,.085],[.125,.157,.066],false)
   oval(a,gleam,[-s*.063-.039,.089,.137],[.034,.036,.014],false)
 }
 const tuft=point();tuft.name='花间伏击'
 const stalks=[]
 for(let j=-2;j<=2;j++){
   const stem=field(tuft,(b,R)=>{
      b.stick(0x4b8032,[0,-.06,0],[.107,1.86,.03],.068,.039)
      for(let k=0;k<7;k++){
        const a=R()*1.21-.613+(k%2?pi/2:-pi/2)
        const y=.15+1.62*k/7,scale=1.08+R()*.594
        b.put(blade,[0x2b8b70,0x8cbc43,0x539448,0x80ce63][k%4],[0,y,0],[scale*2,scale,scale],[R()*.79-.72,a,.138],.06,.73)
      }
      flower(b,.06,1.9,0,.566,j%2?0xff9c76:0xffc999,2.43*j,.12)
   },'拂动花枝',74+j)
   stem.position.x=j*.792;stem.position.z=-.34*Math.abs(j)
   stalks.push(stem)
 }
 const bloomTip=field(parent,b=>flower(b,0,0,0,.697,0xff9694,1.654,.194),'鬓边花')
 const notes=[]
 const noteMat=mat(0xffc535,{roughness:.26,metalness:.24,emissive:0xffa31b,emissiveIntensity:.66})
 for(let j=0;j<5;j++){
   const n=point();n.name='木音符 '+j
   oval(n,noteMat,[-.18,-.31,.0],[.264,.186,.142],false).rotation.z=.39
   tube(n,noteMat,[[.035,-.32,0],[.035,.241,0],[.035,.713,0],[.156,.619,0],[.387,.507,0],[.432,.326,0]],.079,20)
   if(j%2){
     tube(n,noteMat,[[.027,.339,0],[.446,.416,0],[.634,.42,0],[.68,.16,0],[.703,-.273,0]],.067,18)
     oval(n,noteMat,[.563,-.257,0],[.219,.163,.117],false).rotation.z=.26
   }
   halo(n,0,.111,0,3.11,0xffba44,.558)
   notes.push(n)
 }
 const stick=point();stick.name='带露竹枝'
 field(stick,b=>{
   b.tube(0x6b973b,[[-1.46,.163,0],[-.64,.06,0],[0,0,0],[1.16,.018,0],[1.62,.143,0]],.112,24,false,9)
   for(let i=-2;i<=2;i++){
      const p=.632*i
      b.stick(0xc4bc58,[p-.043,.035+.028*p*p,0],[p+.044,.03+.028*p*p,0],.138)
   }
   for(let i of [-1,1])for(let k=0;k<3;k++){
      const a=i*(1.158+.47*k),s=.95+.474*cos(k*2)
      b.put(blade,k===1?0xa4d950:0x528f29,[1.18*i,.119,0],[s*1.63,s,s],[-.99+.714*k,a,.84],0,.87)
   }
   b.ell(0xe4fff3,[1.937,.485,.413],[.073,.083,.066],undefined,0,.12,.674)
 },'竹节')
 const fish=place(parent,koi(false),0,0,0,1,0,'锦鲤跃水')
 const bowl=point();bowl.name='猫爪水洼'
 lip(bowl,ink,1.846,.092,.317,.095,'莲塘')
 lip(bowl,mat(0x118786,{roughness:.08,metalness:.29}),1.78,.121,.074,.07,'波光')
 bead(bowl,gold,1.803,.12,.065,51)
 bead(bowl,jade,1.71,.128,.042,50)
 field(bowl,b=>{
    for(let j=0;j<12;j++){
      let a=j*TAU/12
      b.ell(j%2?0x428666:0x208b6c,[1.412*sin(a),.137,1.412*cos(a)],[.139,.027,.28],[0,a,0])
      b.ell(0xffda91,[1.049*sin(a),.142,1.049*cos(a)],[.052,.029,.073])
    }
 },'青莲翠纹')
 const cone=point();cone.name='松果'
 const nut=mat(0x90441b,{roughness:.56})
 oval(cone,nut,[0,0,0],[.79,1.07,.79],false)
 field(cone,b=>{
   const shades=[0xad4d23,0xa56132,0xd67e32,0xcc6e28,0xce8a42]
   for(let j=0;j<5;j++){
     let y=-.677+.357*j,r=.798*Math.sqrt(1-y*y)
     let n=[8,9,10,9,7][j]
     for(let i=0;i<n;i++){
       let a=TAU*i/n+.404*j
       b.ell(shades[(j*3+i*4)%5],[r*sin(a),y,r*cos(a)],[.311,.347,.206],[-.374,a,0])
       b.ell(0xe69956,[(r+.169)*sin(a),y-.151,(r+.169)*cos(a)],[.198,.093,.041],[-.121,a,0])
     }
   }
   b.cylinder(0x793918,[0,1,0],.131,.145,.559)
   for(let i of [-1,1])b.put(blade,i>0?0x77b55a:0x549337,[0,.98,0],[1.61,.752,.869],[-.11,i*1.1,.721],0,.76)
 },'松果鳞片')
 return {blossom,petals,crown,butterfly,wings,astonished,tuft,stalks,bloomTip,notes,stick,fish,bowl,cone}
}
