import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {pi,TAU,sin,cos,mat,flat,add,mesh,turn,group,oval,tube,copyMap,grid,canvasTex,rand,clamp,step,lerp} from './math.js'

export const ELEV=.844, FORESHORT=.9, WIDTH=18.36, AIM=-.28
export const DEPTH=4/FORESHORT
export const slots=Array.from({length:16},(_,i)=>({x:4*(i%4-1.5),z:DEPTH*((i>>2)-1.5)}))
export const bounds={x:.5-8/WIDTH,y:.5+(AIM*cos(ELEV)-8)/WIDTH,k:16/WIDTH}
const rounded=(w,h,r)=>{
 const a=w/2,b=h/2,p=new T.Shape()
 p.moveTo(-a+r,-b);p.lineTo(a-r,-b);p.absarc(a-r,-b+r,r,-pi/2,0)
 p.lineTo(a,b-r);p.absarc(a-r,b-r,r,0,pi/2)
 p.lineTo(-a+r,b);p.absarc(-a+r,b-r,r,pi/2,pi)
 p.lineTo(-a,-b+r);p.absarc(-a+r,-b+r,r,pi,pi*1.5)
 p.closePath();return p
}
export function collect(root,consume){
 root.updateMatrixWorld(true)
 const bins=new Map()
 root.traverseVisible(o=>{
   if(!o.isMesh||o.material.transparent||o.material.side===T.BackSide)return
   const geo=o.geometry.clone()
   geo.morphAttributes={};geo.morphTargetsRelative=false
   geo.applyMatrix4(o.matrixWorld)
   // Preserve triangle winding on mirrored carved details.
   if(o.matrixWorld.determinant()<0&&geo.index){
      const indices=geo.index.array
      for(let j=0;j<indices.length;j+=3){let k=indices[j];indices[j]=indices[j+2];indices[j+2]=k}
   }
   const id=[o.material.uuid,!!geo.index,Object.keys(geo.attributes).sort().join('.')].join('/')
   if(!bins.has(id))bins.set(id,{m:o.material,arr:[],caster:false})
   let bin=bins.get(id);bin.arr.push(geo);bin.caster=bin.caster||o.castShadow
 })
 for(let b of bins.values()){
   const geo=b.arr.length===1?b.arr[0]:mergeGeometries(b.arr,false)
   if(!geo)throw Error('Geometry merge failed '+b.m.name)
   consume(geo,b.m,b.caster)
 }
}
function latheFrame(p,m,w,h,r,height,y,bevel=.05,hole=0){
 const outline=rounded(w,h,r)
 if(hole)outline.holes.push(rounded(w-2*hole,h-2*hole,Math.max(.116,r-hole)))
 const geo=new T.ExtrudeGeometry(outline,{depth:height-bevel*2,bevelSize:bevel,bevelThickness:bevel,bevelSegments:4,curveSegments:7})
 geo.rotateX(-pi/2)
 const pos=geo.attributes.position,uv=geo.attributes.uv
 for(let i=0;i<pos.count;i++)uv.setXY(i,(w/2+pos.getX(i))*.18,(h/2+pos.getZ(i)-pos.getY(i))*.26)
 return mesh(p,geo,m,0,y-height+bevel,0,false)
}
function ornament(root,gold,pale,jade,vein){
 // Sprouts and cloud scrolls in the corners are solid pieces of brass, not an overlay.
 const v=new T.Group()
 const small=(par,x,z,sx,sz,angle,m=gold,h=.149)=>{const b=oval(par,m,[x,h,z],[sx,.049,sz],false);b.rotation.y=angle;return b}
 for(const s of [-1,1])for(const j of [-1,1]){
   let p=group(v,s*8.322,.035,j*8.322)
   p.scale.set(-s,1,-j)
   for(const q of [0,1]){
     const a=group(p)
     if(q){a.rotation.y=pi/2;a.scale.x=-1}
     const path=[[-.25,.009,1.64],[-.25,.011,.85],[-.19,.013,.59],[.046,.015,.445],[.238,.024,.483],[.278,.024,.674],[.178,.024,.76],[.073,.024,.704],[.075,.025,.611]].map(([x,y,z])=>[x,y+.094,z])
     tube(a,gold,path,.042,32,false,7,false)
     small(a,.074,.63,.058,.058,0,pale,.13)
     small(a,-.116,.942,.054,.233,-.34,pale,.105)
   }
   small(p,0,0,.336,.336,0,gold,.089)
   turn(p,pale,.258,.027,[0,.125,0],32)
   small(p,0,0,.205,.205,0,jade,.129)
   small(p,.044,-.044,.047,.06,0,pale,.178)
   small(p,.258,.268,.1,.206,.79,gold,.122)
   small(p,.277,.287,.052,.095,.79,vein,.166)
 }
 for(let s of [-1,1]){
   const p=group(v,0,0,s*8.37)
   p.rotation.y=s===-1?pi:0
   for(let j of [-1,1]){
     let a=group(p);a.scale.x=j
     tube(a,gold,[[.59,.094,-.033],[1.09,.087,-.013],[1.37,.1,-.186],[1.61,.1,-.194],[6.61,.099,-.194],[7.41,.106,-.194]],.031,28,false,7,false)
     small(a,.35,.014,.253,.093,.597,pale,.113)
     small(a,.276,-.147,.206,.064,.165,jade,.094)
     small(a,.687,.004,.082,.058,.13,gold,.103)
   }
   small(p,0,-.011,.126,.297,0,gold,.135)
   small(p,0,-.022,.072,.199,0,pale,.176)
   const side=group(v,s*8.365,0,0)
   tube(side,gold,[[0,.093,-7.42],[0,.093,0],[0,.093,7.4]],.028,4,false,7,false)
   for(const j of [-1,1]){
     small(side,0,j*.27,.073,.218,j*.3,jade,.105)
     small(side,0,j*.611,.06,.06,0,pale,.103)
   }
   small(side,0,0,.11,.11,0,gold,.11)
 }
 collect(v,(g,m)=>mesh(root,g,m,0,0,0,false,false))
}
export function makeBoard(stage,wood,normal){
 const walnut=mat(0x95431f,{map:copyMap(wood,1,1.53,.38),normalMap:copyMap(normal,1,1.53,.38),roughness:.41})
 const rim=mat(0x63230f,{map:copyMap(wood,1.2,1.82,.77),roughness:.46}),border=mat(0x50200d,{roughness:.69})
 const gold=mat(0xffbc52,{metalness:.52,roughness:.315,emissive:0x612800,emissiveIntensity:.32})
 const ivory=mat(0xffeba7,{metalness:.24,roughness:.35}),jade=mat(0x7bc4a5,{roughness:.3,metalness:.14})
 const base=group(stage)
 base.scale.z=1/FORESHORT
 // Turned apron, double gold rails, twelve petals in the centre of each long side.
 latheFrame(base,rim,17.55,17.55,1.02,.65,-.36,.135)
 latheFrame(base,walnut,17.19,17.19,.93,.72,-.747,.114)
 latheFrame(base,rim,17.27,17.27,.94,.374,-1.23,.098)
 latheFrame(base,gold,17.354,17.354,.97,.078,-1.26,.021)
 latheFrame(base,gold,17.243,17.243,.937,.059,-1.459,.016)
 latheFrame(base,rim,16.625,16.625,.89,.244,-1.513,.082)
 const trim=new T.Group()
 for(let j=0;j<4;j++){
   const part=group(trim);part.rotation.y=j*pi/2
   const wall=group(part,0,-.89,8.873)
   for(let s of [-1,1]){
     tube(wall,gold,[[.36,0,0],[.91,0,.003],[1.25,-.166,0],[1.774,-.154,0],[2.34,.104,0],[6.82,.102,0],[7.39,.059,0]].map(([x,y,z])=>[s*x,y,z]),.036,36,false,7,false)
     for(let k=0;k<3;k++){
       let petal=oval(wall,k===1?jade:gold,[s*(.555+.354*k),.01-.063*k,.066],[.312,.071,.068],false)
       petal.rotation.z=s*(.533-.336*k)
     }
     oval(wall,gold,[s*7.359,-.036,.038],[.132,.14,.058],false)
   }
   for(let n=0;n<8;n++){
     const a=n*pi/4
     const o=oval(wall,gold,[.314*cos(a),.299*sin(a),.05],[.216,.109,.076],false)
     o.rotation.z=a
   }
   oval(wall,rim,[0,0,.118],[.284,.278,.133],false)
   oval(wall,jade,[0,0,.154],[.209,.211,.153],false)
   oval(wall,ivory,[-.06,.075,.289],[.045,.049,.023],false)
   const foot=group(part,7.465,-1.673,7.465)
   for(let [y,h,w,m] of [[-.27,.73,.673,walnut],[-.45,.132,.716,gold],[-.623,.231,.829,rim]]){
      const o=mesh(foot,new T.CylinderGeometry(w+.07,w,h,20),m,0,y,0,false)
   }
 }
 collect(trim,(g,m)=>mesh(base,g,m,0,0,0,false,false))
 latheFrame(base,gold,17.731,17.731,1.06,.086,-.436,.028)
 latheFrame(base,walnut,17.55,17.55,1.02,.535,.055,.129,.67)
 latheFrame(base,border,16.42,16.42,.52,.262,-.24,.045)
 latheFrame(base,gold,16.119,16.119,.36,.056,.029,.023,.046)
 latheFrame(base,gold,17.422,17.422,.926,.068,.067,.022,.039)
 ornament(base,gold,ivory,jade,rim)
 // A continuous honey maple grain, slightly different cuts on each tile.
 let tints=[0xffc27b,0xffd79c,0xffcb88,0xf8bf76]
 const tile=new RoundedBoxGeometry(3.937,.42,DEPTH-.106,3,.175)
 const cuts=tints.map((color,i)=>{
   const args=[1.33+i*.14,1.46+i*.111,pi/2+.061*sin(11*i),.254*i,.491*i]
   const m=mat(color,{map:copyMap(wood,...args),normalMap:copyMap(normal,...args),normalScale:new T.Vector2(.61,.61),roughness:.57})
   m.name="MapleTile"
   m.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec3 vTile;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vTile=position;')
     shader.fragmentShader='varying vec3 vTile;\n'+shader.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec2 edge=abs(vTile.xz)/vec2(1.9845,${(DEPTH-.037)/2});
      float a=max(edge.x,edge.y);
      diffuseColor.rgb*=mix(vec3(1.015),vec3(.712,.532,.378),smoothstep(.697,1.,a));`)
   }
   return m
 })
 const tiles=slots.map(({x,z},i)=>{
   let o=mesh(stage,tile,cuts[((i>>2)*3+i%4)%4],x,-.21,z,false)
   o.rotation.y=pi*((i>>2)%2)
   return o
 })
 return {tiles,base}
}
