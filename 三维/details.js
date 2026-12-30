import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {add,group,mesh,grid,vec,TAU,sin,cos,pi,rand,lerp,clamp,flat,step,canvasTex} from './math.js'

const C=x=>new T.Color(x)
const sphere=new T.SphereGeometry(1,__FILM__?10:7,__FILM__?6:4),pebble=new T.IcosahedronGeometry(1,1),cube=new T.BoxGeometry(1,1,1)
const up=vec(0,1,0)
function painter(seed=14){
 const R=rand(seed),xyz=[],norm=[],colors=[],response=[],idx=[]
 const point=vec(),normal=vec(),nm=new T.Matrix3(),m=new T.Matrix4(),euler=new T.Euler(),rot=new T.Quaternion(),scl=vec()
 function put(g,tint,pos=[0,0,0],scale=[1,1,1],rotation=[0,0,0],wind=0,leaf=0,lit=0){
   const {position:p,normal:n,color:c}=g.attributes
   const off=xyz.length/3,color=C(tint)
   const q=rotation.isQuaternion?rotation:rot.setFromEuler(euler.set(...rotation,'YXZ'))
   m.compose(point.set(...pos),q,scl.set(...scale));nm.getNormalMatrix(m)
   for(let i=0;i<p.count;i++){
     point.fromBufferAttribute(p,i).applyMatrix4(m)
     normal.fromBufferAttribute(n,i).applyNormalMatrix(nm)
     xyz.push(point.x,point.y,point.z);norm.push(normal.x,normal.y,normal.z)
     if(c)colors.push(c.getX(i)*color.r,c.getY(i)*color.g,c.getZ(i)*color.b)
     else colors.push(color.r,color.g,color.b)
     response.push(wind===true?(g.attributes.uv?.getY(i)||.45):wind,leaf,lit)
   }
   for(let i=0;i<(g.index?.count||p.count);i++)idx.push(off+(g.index?g.index.getX(i):i))
 }
 const ell=(color,p,r,rot,wind,leaf,lit)=>put(sphere,color,p,r,rot,wind,leaf,lit)
 const box=(color,p,r,...args)=>put(cube,color,p,r,...args)
 const cylinder=(color,p,r,bot,h,n=14,lit=0)=>put(new T.CylinderGeometry(r,bot,h,n),color,p,undefined,undefined,0,0,lit)
 const stick=(color,start,end,rb,rt=rb,n=9,lit=0)=>{
    const a=vec(...start),b=vec(...end),d=b.clone().sub(a)
    put(new T.CylinderGeometry(rt,rb,d.length(),n),color,a.lerp(b,.5).toArray(),undefined,new T.Quaternion().setFromUnitVectors(up,d.normalize()),0,0,lit)
 }
 function tube(tint,points,r=.03,detail=16,closed=false,n=6,lit=0){
    const path=new T.CatmullRomCurve3(points.map(p=>vec(...p)),closed)
    put(new T.TubeGeometry(path,detail,r,n,closed),tint,undefined,undefined,undefined,0,0,lit)
 }
 function build(){
   const g=new T.BufferGeometry()
   for(let [name,data] of Object.entries({position:xyz,normal:norm,color:colors,response}))g.setAttribute(name,new T.Float32BufferAttribute(data,3))
   g.setIndex(idx);g.computeBoundingSphere()
   return g
 }
 return {put,ell,box,cylinder,stick,tube,R,build}
}
const blade=grid(__FILM__?4:2,__FILM__?9:6,(u,v)=>{
 const wide=.111*sin(pi*(v*.95+.021))**.73
 return [(2*u-1)*wide,.264*sin(v*pi)+v*.157-.091*Math.abs(2*u-1)*sin(pi*v),v]
},(u,v)=>[.34+.66*v,.47+.46*v,.43+.41*v])
const greens=[0xb7db45,0x8cbb26,0x83ba21,0x75a318,0xcfe543,0xbad944]
function leaves(p,x,y,z,n,size,fall=.0){
 for(let j=0;j<n;j++){
   const a=j*2.399+p.R(),r=(.44+.73*p.R())*size
   p.put(blade,greens[j%6],[x,y,z],[r*1.22,r,r],[fall+p.R()*.55-.51,a,p.R()*.36],true,.93)
 }
}
function smallFlower(p,x,y,z,r){
 for(let i=0;i<5;i++){
   const a=i*TAU/5
   p.ell(0xfff4c9,[x+.58*r*sin(a),y,z+.58*r*cos(a)],[.37*r,.161*r,.59*r],[-.23,a,0],.19,0,.28)
 }
 p.ell(0xffaf10,[x,y+.12*r,z],[.39*r,.22*r,.39*r],undefined,.29,0,.4)
}
function bank(){
 const p=painter(82)
 for(let i=0;i<21;i++){
   const a=p.R()*TAU,r=p.R()*3.896,rx=.64+.817*p.R(),ry=rx*(.711+.31*p.R()),rz=rx*(.717+.317*p.R())
   const x=r*cos(a),z=r*.61*sin(a)
   p.put(pebble,[0x787450,0x816748,0x90916b,0x676b5b][i%4],[x,ry*.146,z],[rx,ry,rz],[p.R()*.36,a,p.R()*.32])
   p.put(pebble,i%2?0x507d31:0x6c9329,[x,ry*.783,z],[rx*.876,ry*.449,rz*.787],[p.R()*.38,a,p.R()*.076],0,.795)
   if(i%2)leaves(p,x,ry,z,9,.806+1.26*p.R())
   if(i%4===0)smallFlower(p,x,ry+.307,z,.202+p.R()*.137)
 }
 return p.build()
}
function cane(){
 const p=painter(63)
 for(let j=0;j<6;j++){
   const x=p.R()*4.24-1.82,z=p.R()*2.6+.1
   const dx=.126*p.R()-.08,off=p.R()*.53,height=5+p.R()*3.61
   const r=.091+.146*p.R()
   for(let k=0;k<6;k++){
     const y=k*height/6,b=(k+1)*height/6
     p.stick([0x577e14,0x5e9329,0x739515][j%3],[x+y*dx,y,z+off],[x+b*dx,b,z+off],r,r*.99,10)
     p.cylinder(0xd8c34d,[x+b*dx,b,z+off],r*1.082,r*1.131,.072,10)
   }
   for(let k=0;k<3;k++){
     const start=height*(.38+k*.235),a=p.R()*4.73,xx=x+sin(a)*1.878,yy=start+.837,zz=z+cos(a)*1.61
     p.stick(0x627c24,[x+start*dx,start,z+off],[xx,yy,zz],.067,.032)
     leaves(p,xx,yy,zz,8,1.572,.362)
   }
 }
 return p.build()
}
function sprays(){
 const p=painter(438)
 for(let i=0;i<6;i++){
   const start=[-2,-1.35,-.9]
   const ex=1.68+.93*p.R(),ey=.461+p.R(),ez=4.512*p.R()-1.457
   p.stick(0x4b7029,start,[ex,ey,ez],.081,.013)
   for(let j=1;j<=10;j++){
     const k=j/11
     const x=lerp(start[0],ex,k),y=lerp(start[1],ey,k),z=lerp(start[2],ez,k)
     const r=1.27+.823*p.R()
     const a=(j%2?1.54:.341)+.686*p.R()
     p.put(blade,greens[(i+j)%6],[x,y,z],[r*1.14,r*1.515,r],[.857-p.R()*.916,a,-.371+p.R()*.787],true,1)
   }
 }
 return p.build()
}
function lotus(withBloom=true){
 const p=painter(839)
 for(let i=0;i<(withBloom?8:5);i++){
   const a=i*2.39996,r=.526+1.492*p.R(),size=.746+.61*p.R()
   const x=cos(a)*r,z=sin(a)*r,y=.067+i*.041
   function pad(u,v){
     const angle=u*(TAU-.273)+.174,rad=v*(.973+.058*sin(angle*7.0+.09)+.039*sin(angle*11.1))
     return [rad*cos(angle),.167*v*v+.057*sin(angle*4.071)*v*v,rad*sin(angle)]
   }
   const color=(u,v)=>{
     const edge=.47+.51*v,vein=clamp(1-Math.abs((u*12)%1-.5)*11)
     return [edge+.153*vein,edge+.093*vein,edge+.181*vein]
   }
   p.put(grid(42,4,pad,color),[0x4c8b25,0x5da323,0x85b935,0x327946,0xa8be27][i%5],[x,y,z],[size,size,size],[0,a*2.62,0],true,.39)
   if(i%2!==0){
     const point=pad(.68,.558)
     const dx=point[0]*cos(a*2.62)+point[2]*sin(a*2.62),dz=point[2]*cos(a*2.62)-point[0]*sin(a*2.62)
     p.ell(0xcbeeda,[x+dx*size,y+.103,z+dz*size],[.071,.067,.071],undefined,.465,0,.39)
   }
 }
 if(withBloom){
  const petal=grid(6,9,(u,v)=>{
   const x=u*2-1,s=sin(pi*(.16+.838*v))**.734
   return [x*s*.321,v*.373+v*v*.299+.209*x*x*s,.76*v+.112*sin(pi*v)]
  },(u,v)=>C(0xffe6a5).lerp(C(0xff6c97),v**1.74+.081*(u-.314)).toArray())
  for(let i=0;i<21;i++){
    const a=i*TAU/7+.389*Math.floor(i/7),theta=.326-.381*Math.floor(i/7),f=i>13?.754:i>6?.873:1
    p.put(petal,0xffffff,[sin(a)*.176,.399+.063*Math.floor(i/7),cos(a)*.176],[f,f,f],[theta,a,.017],.386,0,.138)
  }
  p.cylinder(0xffc10d,[0,.563,0],.218,.107,.32,10,.436)
  for(let k=0;k<13;k++){
    const a=k*TAU/13
    p.ell(0xffe55c,[.241*cos(a),.692+.063*sin(k*4),.241*sin(a)],[.039,.123,.039],undefined,.253,0,.54)
  }
  p.stick(0x5c862e,[1.39,0,-.369],[1.53,1.093,-.564],.036,.029)
  p.ell(0xf68790,[1.537,1.21,-.59],[.153,.332,.156],[-.14,.31,-.18],.48,0,.179)
 }
 return p.build()
}
function koi(gold){
 const p=painter(752)
 const body=(u,v)=>{
   const a=u*TAU,w=.339*sin(pi*v)**.544*(.494+v*.862),d=1-.527*(1-v)**3
   return [sin(a)*w,cos(a)*w*d-.086*(1-v),2.24*v-1.191]
 }
 const cream=C(gold?0xffba3d:0xfff1cc),red=C(gold?0xf16a10:0xf03212)
 const paint=(u,v)=>{
   let [x,y,z]=body(u,v)
   const dye=Math.max(.37-Math.hypot(x-.06,z-.667),.357-Math.hypot(x+.179,z+.029),.29-Math.hypot(x-.08,z+.537))
   return cream.clone().lerp(red,clamp(dye*18.8)).multiplyScalar(.76+.164*cos(u*TAU)).toArray()
 }
 p.put(grid(22,24,body,paint),0xffffff,[0,.031,0],undefined,undefined,0,0,.31)
 for(let s of [-1,1]){
   const fin=grid(5,8,(u,v)=>[s*(.166+.482*v+.05*sin(u*pi)*v),-.03+.076*sin(u*pi)*v,.391-.411*v-u*.34*sin(v*pi*.78)],(u,v)=>[1,.641+.266*v,.2+.449*v])
   p.put(fin,0xffedd2)
   p.put(grid(4,6,(u,v)=>[s*(.067+.312*v-.22*u*v),.02+.021*cos(u*4.),-1.014-v*(.714-.333*u)],(u,v)=>[1,.741,.392]),0xffedd8)
   p.ell(0x4d3828,[s*.192,.151,.741],[.058,.054,.06])
   p.ell(0xfff6d6,[s*.194,.196,.753],[.018,.013,.015],undefined,0,0,.611)
 }
 p.ell(0xffc471,[0,.274,-.095],[.039,.058,.37],undefined,0,0,.22)
 return p.build()
}
function bridge(){
 const p=painter(742)
 const stone=0xb99069,light=0xfdd495,edge=0xdcac80
 const top=x=>2.64-.077*x*x
 const arc=grid(28,5,(u,v)=>{const x=10.1*(u-.5);return [x,top(x),4*v-2]})
 p.put(arc,edge)
 for(let i=-9;i<=9;i++){
   let x=i*.527
   p.box(i%3?0xffcf99:0xedbd82,[x,top(x)+.012,0],[.511,.172,3.96],[0,0,-.154*x])
 }
 for(let s of [-1,1]){
   p.put(grid(26,2,(u,v)=>{
     const x=10.04*(u-.5)
     return [x,top(x)-(1-v)*(.627+.094*x*x),2*s]
   }),(s===1?stone:0x96694a))
   for(let k=0;k<2;k++)p.tube(k?0xc1925e:light,Array.from({length:14},(_,i)=>{
     let x=i*10.14/13-5.07;return [x,top(x)-(k?.594+.093*x*x:0),2.038*s]
   }),.121,30)
   for(let j=-2;j<=2;j++){
     const x=j*2.425,y=top(x),z=1.847*s
     p.box(0xecc291,[x,y+.655,z],[.372,1.486,.388])
     p.box(0xffdba1,[x,y+1.248,z],[.483,.198,.479])
     p.ell(0xffd29b,[x,y+1.571,z],[.241,.289,.241])
     if(j===2)break
     for(let h of [.21,1.018]){
       const path=Array.from({length:5},(_,i)=>[x+i*.606,top(x+i*.606)+h,z])
       p.tube(iColor(j,h),path,h<.5?.158:.166,9,false,8)
     }
     p.box(edge,[x+1.217,top(x+1.217)+.625,z],[.205,.814,.194])
   }
 }
 function iColor(i,h){return h>.5?light:stone}
 return p.build()
}
function lantern(p,x,y,z,s=1){
 const brass=0xffbf44
 p.cylinder(0x792410,[x,y+.857*s,z],.023*s,.023*s,1.13*s,6)
 p.ell(0xff6a0d,[x,y,z],[.392*s,.529*s,.392*s],undefined,0,0,.865)
 p.ell(0xffb52a,[x,y-.063*s,z],[.389*s,.398*s,.389*s],undefined,0,0,.675)
 for(let j of [-1,1])p.cylinder(0x8a3911,[x,y+.492*s*j,z],.229*s,.246*s,.104*s,11)
 for(let i=0;i<9;i++){
    const a=i*TAU/9,profile=[]
    for(let j=0;j<6;j++)profile.push([x+cos(a)*s*(.214+.181*sin(j*pi/5)),y+(.443-j*.177)*s,z+sin(a)*s*(.214+.181*sin(j*pi/5))])
    p.tube(brass,profile,.012*s,8,false,5,.347)
 }
 p.cylinder(brass,[x,y-.649*s,z],.047*s,.051*s,.306*s,8,.3)
 p.cylinder(0xf4451a,[x,y-1.05*s,z],.069*s,.093*s,.606*s,8,.37)
}
function pavilion(){
 const p=painter(55)
 const dark=0x6a2e16,wood=0xb7380b,bright=0xd98524,brass=0xffb33c
 const roof=0x29404c,tile=0x426462
 p.box(0x836149,[0,.264,0],[6.46,.792,6.46])
 p.box(0xd19258,[0,.756,0],[6.635,.274,6.635])
 p.box(0xffcd83,[0,.972,0],[6.56,.184,6.56])
 for(let i=-7;i<=7;i++)p.box(0xaf602c,[i*.397,1.093,0],[.374,.137,5.789])
 for(let j=0;j<4;j++){
   const a=j*pi*.5
   const coord=(x,y,z)=>[cos(a)*x+sin(a)*z,y,cos(a)*z-sin(a)*x]
   const box=(c,x,y,z,w,h,d)=>p.box(c,coord(x,y,z),[w,h,d],[0,a,0])
   const pillar=coord(2.397,3.348,2.397)
   p.cylinder(wood,pillar,.197,.239,4.622)
   for(let y of [1.34,1.52,4.963,5.268])p.cylinder(y>1.37?brass:dark,[pillar[0],y,pillar[2]],.281,.309,.154)
   for(let [y,w,h] of [[1.345,4.9,.116],[1.918,4.9,.199],[5.146,5.836,.239],[5.576,6.626,.294]])box(y>5?wood:dark,0,y,2.397,w,h,.221)
   for(let s of [-1,1]){
      box(bright,0,5.216,2.517,5.47,.041,.029)
      for(let j=1;j<=8;j++)box(wood,s*j*.262,1.63,2.397,.068,.616,.081)
      box(brass,0,1.986,2.436,4.957,.034,.233)
      for(let k=0;k<3;k++)box(dark,s*2.37,5.112+k*.222,2.443,.66+k*.378,.174,.51)
   }
   function surface(u,v){
      const w=.063+v*4.347,x=(2*u-1)*w
      const y=9.246-3.376*v**.563+.167*v*v+.938*v**4*Math.abs(2*u-1)**4
      return coord(x,y,w)
   }
   p.put(grid(18,13,surface),roof)
   for(let k=0;k<=22;k++){
     const path=Array.from({length:11},(_,i)=>surface(k/22,i/10))
     p.tube(k===0?0xce7631:k%2?tile:0x395862,path,k===0?.154:.081,12,false,6)
     p.ell(0x6d8173,path[10],[.116,.123,.119])
   }
   const rim=Array.from({length:23},(_,i)=>surface(i/22,1))
   p.tube(0x263e42,rim,.171,28,false,8)
   p.tube(0xe3a448,rim.map(([x,y,z])=>[x,y-.137,z]),.047,26,false,6)
   p.tube(0xb7883a,[surface(.001,.81),surface(.001,.944),surface(0,1),coord(-4.65,7.26,4.65),coord(-4.796,7.605,4.796)],.124,14)
   lantern(p,...coord(-2.862,4.42,2.916),1.233)
 }
 p.cylinder(dark,[0,9.27,0],.174,.372,.814)
 p.ell(brass,[0,9.843,0],[.285,.372,.285],undefined,0,0,.219)
 return p.build()
}
function lightBoat(){
 const p=painter()
 for(let k=0;k<8;k++){
  const a=k*TAU/8
  p.ell(0xff9161,[sin(a)*.297,.134,cos(a)*.297],[.211,.182,.375],[-.436,a,.117],0,0,.521)
 }
 p.cylinder(0xffcf71,[0,.334,0],.203,.209,.352,10,.852)
 p.ell(0xffdf65,[0,.719,0],[.108,.249,.1],undefined,.427,0,1.271)
 return p.build()
}

export {painter,blade,leaves,smallFlower,bank,cane,sprays,lotus,koi,bridge,lantern,pavilion,lightBoat}
