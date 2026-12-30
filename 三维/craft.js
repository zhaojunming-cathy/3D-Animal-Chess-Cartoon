import * as T from 'three'
import {mesh,vec,group,add,mat,flat,pi,TAU,sin,cos,copyMap,rand,canvasTex,grid} from './math.js'
import {painter,blade,leaves,lantern} from './details.js'
export const C=c=>new T.Color(c)
export const polar=(a,r,h=0)=>[sin(a)*r,h,cos(a)*r]
export const sample=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i))
export function finish(stage,name,s=1,rot=0){
 stage.scale.setScalar(s);stage.rotation.y=rot;stage.name=name;return stage
}
export function craft(lens,assets){
 const {uniform:{time,night}}=lens
 const shade=mat(0xc9d6cc,{vertexColors:true,side:T.DoubleSide,roughness:.53})
 shade.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{time,night})
  s.vertexShader=`uniform float time;
  attribute vec3 response;
  varying vec3 vDetails; varying vec3 vCarve;
  `+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  vDetails=response;
  vCarve=(modelMatrix*vec4(position,1.)).xyz;
  float wind=response.x*(.66*sin(time*1.34+vCarve.x*.62+vCarve.z*.73)+.39*cos(time*2.7+vCarve.y*.89));
  transformed.x+=.148*wind;
  transformed.y+=.08*wind;`)
  s.fragmentShader=`uniform float time,night; varying vec3 vDetails; varying vec3 vCarve;
  `+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float foliage=vDetails.y;
  float dusk=smoothstep(18.,45.,length(vCarve.xz));
  float fleck=.5+.5*sin(vCarve.x*2.5+vCarve.z*1.9+sin(vCarve.y*2.8+vCarve.z*1.85)+sin(vCarve.x*.69+time*.24)*2.4);
  diffuseColor.rgb*=mix(vec3(1.),vec3(.51,.74,.76)+fleck*vec3(.48,.42,.31),foliage*.83+dusk*.14);
  diffuseColor.rgb*=mix(vec3(1.),vec3(.22,.55,.86),night*(.148+foliage*.71+dusk*.48));
  diffuseColor.rgb*=mix(vec3(1.),vec3(.118,.232,.29),dusk*.97);
  `).replace('#include <opaque_fragment>',`
   float lamp=vDetails.z;
   outgoingLight+=lamp*diffuseColor.rgb*(.72+1.06*lamp+.13*sin(time*2.9+vCarve.x));
   outgoingLight+=lamp*lamp*vec3(.98,.37,.048)*(1.+night*2.98);
   vec2 diff=vCarve.xz-vec2(10.95,-7.69);
   float lantern=exp(-dot(diff,diff)*.036)*.92+.66*exp(-.12*pow(length(vCarve.xz-vec2(-10.3,-7.9)),2.));
   outgoingLight*=1.-(.291+night*.09)*foliage;
   outgoingLight+=vec3(1.,.391,.036)*lantern*diffuseColor.rgb*(.96+night*2.44);
   outgoingLight*=mix(vec3(1.),vec3(.88,.94,.98),1.-smoothstep(.1,3.45,vCarve.y));
   outgoingLight+=foliage*vec3(.25,.227,.136)*diffuseColor.rgb;
   outgoingLight+=diffuseColor.rgb*vec3(.25,.40,.35)*dusk;
   #include <opaque_fragment>`)
 }
 const wood=(dye,x=3,y=1,roughness=.48)=>mat(dye,{map:copyMap(assets.wood,x,y),normalMap:copyMap(assets.normal,x,y),normalScale:new T.Vector2(.6,.6),roughness})
 const lacquer=wood(0x973e1e,10,1.4,.38),dark=wood(0x562015,12,1)
 const gold=mat(0xffbf59,{metalness:.56,roughness:.27,emissive:0x4a2307,emissiveIntensity:.34}),cream=mat(0xffebb0,{metalness:.14,roughness:.34}),jade=mat(0x19a68e,{roughness:.19,metalness:.13})
 assets.garden.colorSpace=T.SRGBColorSpace
 const inlay=mat(0xfff3df,{map:copyMap(assets.garden,10,1),roughness:.32,metalness:.12,bumpMap:copyMap(assets.garden,10,1),bumpScale:.022})
 const ink=mat(0x063c3e,{roughness:.34,metalness:.18}),cinder=mat(0x944b2b)
 const place=(p,geo,x=0,y=0,z=0,s=1,a=0,name='',cast=true)=>finish(mesh(p,geo,shade,x,y,z,cast,true),name,s,a)
 const field=(p,fn,name,seed=1,cast=true)=>{
    const b=painter(seed);fn(b,b.R);return place(p,b.build(),0,0,0,1,0,name,cast)
 }
 const glowmap=canvasTex(128,128,(ctx,w,h)=>{
  const g=ctx.createRadialGradient(64,64,0,64,64,64)
  for(let [x,a] of [[0,1],[.085,.76],[.23,.4],[.42,.16],[.63,.06],[1,0]])g.addColorStop(x,'rgba(255,255,255,'+a+')')
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 })
 const halo=(p,x,y,z,r,color=0xff8721,opacity=.7)=>{
   const m=new T.SpriteMaterial({map:glowmap,color,opacity,blending:T.AdditiveBlending,transparent:true,depthWrite:false,depthTest:true})
   const o=add(p,new T.Sprite(m),x,y,z);o.name='Lantern • glow';o.scale.set(r,r,1);return o
 }
 const lip=(p,m,r,y,h,bevel=.07,name='')=>{
   const b=Math.min(h*.46,bevel)
   let path=[[.004,y-h],[r-b,y-h],[r-b*.32,y-h+b*.26],[r,y-h+b],[r,y-b],[r-.32*b,y-b*.25],[r-b,y],[.004,y]]
   const g=new T.LatheGeometry(path.map(([a,b])=>new T.Vector2(a,b)),112)
   const obj=mesh(p,g,m,0,0,0,false,true);obj.name=name;return obj
 }
 const drum=(p,m,r,y,h,name='',n=128)=>{
   const g=new T.CylinderGeometry(r,r,h,n,1,true)
   const obj=mesh(p,g,m,0,y,0,false,true);obj.name=name;return obj
 }
 const bead=(p,m,r,y,w=.055,n=120)=>{let o=mesh(p,new T.TorusGeometry(r,w,7,n),m,0,y,0,false);o.rotation.x=-pi*.5;return o}
 const lamp=(p,x,y,z,s=1)=>{
    const a=group(p,x,y,z);a.name='苏式绢灯'
    field(a,b=>lantern(b,0,0,0,1),'竹骨与流苏',432,false)
    halo(a,.01,-.01,.32,3.18,0xff8514,.88);halo(a,.01,-.01,-.32,3.18,0xff951f,.7)
    a.scale.setScalar(s);return a
 }
 return {place,field,halo,shade,lip,bead,drum,lamp,wood,gold,cream,jade,ink,lacquer,dark,inlay,cinder}
}
export const flower=(b,x,y,z,r,color=0xff9b8c,seed=0,tilt=0)=>{
 let core=[x,y,z],m=new T.Euler(tilt,seed,.3*sin(seed),'YXZ')
 for(let i=0;i<5;i++){
   const a=i*TAU/5+seed,c=vec(.53*r*sin(a),.09*r,.53*r*cos(a)).applyEuler(m)
   b.ell(i%2?color:C(color).lerp(C(0xffedb7),.21),[x+c.x,y+c.y,z+c.z],[.41*r,.177*r,.55*r],[tilt-.27,a,.3*sin(seed)],.21,.06,.12)
 }
 b.ell(0xffbc23,[x,y+.21*r,z],[.303*r,.28*r,.303*r],undefined,.22,.18,.35)
}
export function spray(b,x,y,z,n,w,a=0,drop=0){
 const g=[0x559449,0x9dc953,0xbdd641,0x74b760,0x318554,0x75a832,0x517525]
 for(let i=0;i<n;i++){
    const d=(b.R()*.63+.69)*w
    b.put(blade,g[(b.R()*7)|0],[x,y,z],[d*(1.1+b.R()*.9),d,d],[drop+b.R()*.8-.72,a+i*2.399+b.R(),b.R()*.24],true,.92)
 }
}
