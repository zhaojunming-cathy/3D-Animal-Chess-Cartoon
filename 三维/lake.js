import * as T from 'three'
import {group,mesh,vec,flat,mat,rand,clamp,step,gate,pi,TAU,sin,cos,grid,lerp,copyMap,canvasTex,add} from './math.js'
import {lotus,koi,lightBoat,blade,painter} from './details.js'
import {polar,sample,C,spray,flower} from './craft.js'

const river=`
precision highp float;
uniform float time,night,inside;
varying vec3 w;
float h(vec2 u){vec3 a=fract(u.xyx*.1031);a+=dot(a,a.yzx+31.32);return fract((a.x+a.z)*a.y);}
float noise(vec2 x){
 vec2 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(h(p),h(p+vec2(1.,0.)),f.x),mix(h(p+vec2(0,1)),h(p+vec2(1.)),f.x),f.y);
}
void main(){
 vec2 p=w.xz;float t=time;
 float r=length(p),a=atan(p.y,p.x);
 vec2 axis=normalize(cameraPosition.xz+vec2(.001)),side=vec2(-axis.y,axis.x);
 vec2 q=vec2(dot(p,side),dot(p,axis));
 float n=noise(p*.31+vec2(.0,time*.15));
 float n2=noise(vec2(q.x*.54,q.y*2.53+time*.47)+1.62*n);
 float n3=noise(vec2(q.x*2.,q.y*7.7+time*.72)+n*.881);
 float s=sin(p.x*1.3+t*.63+sin(3.15*p.y+t)*.53)+sin(p.y*1.17-t*.72+sin(p.x*2.71-t)*.5);
 float c=abs(s)+.17*n;
 float k=pow(max(0.,1.-c),3.);
 float depth=1.-smoothstep(17.,46.,r);
 vec3 green=mix(vec3(.001,.027,.027),vec3(.001,.008,.029),night);
 vec3 aqua=mix(vec3(.004,.215,.147),vec3(.001,.035,.091),night);
 float light=.057+depth*(.19+.47*n+.11*n2)+.18*smoothstep(-10.,10.,-q.y);
 vec3 col=mix(green,aqua,light);
 col+=vec3(.018,.054,.032)*k*depth*.43;
 float waves=sin(7.3*r-1.85*t+n*1.7)*.5+.5;
 vec3 v=normalize(cameraPosition-w);
 vec3 dir=reflect(-v,normalize(vec3((n-.5)*.067+(n3-.5)*.09,1.,(n2-.5)*.17)));
 vec3 mirror=w+dir*(6.8/max(.14,dir.y));
 float spec=smoothstep(.31,.91,n2)*n3;
 float fan=abs(sin(atan(mirror.x,mirror.z)*10.+.005));
 float sun=exp(-abs(q.x+3.)*.17)*smoothstep(11.,39.,-q.y);
 float sparks=pow(max(0.,n2*n3*1.47),7.)*(.61+.51*night);
 // Celadon reflections, rippled amber light along the silhouette of the turned tray.
 if(inside<.5){
   float under=(1.-smoothstep(17.,19.9,r))*.88;
   float edge=1.-smoothstep(16.4,22.,r);
   float crescent=pow(max(0.,cos(atan(p.x,p.y)*8.+n2*2.)),6.);
   col*=1.-under;
   col+=vec3(.21,.067,.018)*edge*n2;
   col+=vec3(.65,.41,.13)*smoothstep(.21,.99,waves)*(.128+.38*spec)*edge;
   vec3 reflected=vec3(1.,.59,.19)*(.11+.48*spec+sparks);
   col+=reflected*(.34+night*.792)*crescent*smoothstep(19.,36.,r);
   col+=vec3(.96,.67,.35)*(sun*(.21+.45*spec+sparks));
   col+=vec3(.061,.34,.24)*(1.-smoothstep(.0,2.65,abs(r-18.7)))*(.24+.38*waves);
   col+=vec3(.003,.011,.009)*fan;
 }else{
   col*=.87;
   col+=vec3(.013,.107,.058)*k;
   col+=vec3(.012,.038,.055)*waves;
   col*=1.-.77*(1.-smoothstep(7.,12.4,r));
   float dr=length(p-vec2(-.07,14.51));
   col+=vec3(.21,.493,.461)*pow(.5+.5*sin(dr*12.4-t*5.13+n*1.08),9.)*exp(-dr*.69);
 }
 vec2 pin=vec2(p.x-10.8+.19*n2,p.y+7.79);
 col+=vec3(.86,.33,.035)*night*(.071+sparks+.46*spec)*exp(-dot(pin,pin)*.031);
 col+=vec3(.38,.46,.26)*sparks*.41;
 col+=vec3(.09,.17,.17)*pow(1.-v.y,3.);
 col*=1.-.49*smoothstep(11.,32.,q.y);gl_FragColor=vec4(col,1.);
}`
function water(p,small,y,lens){
 const m=new T.ShaderMaterial({uniforms:{...lens.uniform,inside:{value:small?1:0}},
 vertexShader:`varying vec3 w;void main(){vec4 pos=modelMatrix*vec4(position,1.);w=pos.xyz;gl_Position=projectionMatrix*viewMatrix*pos;}`,
 fragmentShader:river})
 const obj=mesh(p,small?new T.CircleGeometry(16.515,116):new T.PlaneGeometry(320,320),m,0,y,0,false,false)
 obj.rotation.x=-pi/2;obj.name=small?'内池涓流':'碧潭 • 涟漪';return obj
}
export function lake(lens,craft,isle){
 const {stage,uniform}=lens,{place,halo,field}=craft
 const water1=water(isle.floating,true,-.55,lens),water2=water(stage,false,-3.849,lens)
 const root=group(stage);root.name='外池 • 鱼与莲'
 const R=rand(39864),lot=lotus(),plain=lotus(false),boat=lightBoat()
 const school=[koi(true),koi(false)],fish=[],pads=[],candles=[]
 for(let j=0;j<19;j++){
   const a=TAU*j/19+.13,r=21.46+R()*10
   let clump=place(root,(j%4===0||j%4===3)?plain:lot,...polar(a,r,-3.79),.712+R()*1.18,a*3.25,'水莲',false)
   pads.push(clump)
 }
 for(let j=0;j<21;j++){
   const a=j*2.4,r=22.32+R()*18.3
   let clump=place(root,boat,...polar(a,r,-3.79),.58+R()*.937,a,'河灯',false)
   halo(clump,0,.72,.04,4.3,0xff8514,.98)
   candles.push(clump)
 }
 for(let j=0;j<10;j++){
   const a=j*2.4,r=19.49+R()*8.46
   const o=place(root,school[j%2],0,-3.778,0,.881+R()*.326,a,'锦鲤 '+(j+1),false)
   fish.push({o,r,a,s:j%2?1:-1})
 }
 const petals=group(root)
 const pm=new T.IcosahedronGeometry(1,0)
 const bits=new T.InstancedMesh(pm,mat(0xffab87,{roughness:.42,emissive:0x552311}),146)
 const dummy=new T.Object3D()
 const litter=sample(bits.count,(_,i)=>[R()*TAU,R()*18+17.63,.065+R()*.141,6.282*R()])
 bits.frustumCulled=false;petals.add(bits);bits.name='落英'
 const sprayDrops=new T.InstancedMesh(pm,mat(0xc3fff6,{roughness:.17,emissive:0x49968d}),41)
 sprayDrops.frustumCulled=false;isle.floating.add(sprayDrops);sprayDrops.name='溅玉'
 const swirls=group(root)
 const sparkles=new T.BufferGeometry()
 const pos=Array.from({length:235*3},(_,i)=>R())
 sparkles.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 const gems=new T.ShaderMaterial({uniforms:{...uniform,res:lens.u.size},vertexShader:`
 uniform float time,res; varying vec4 paint;
 void main(){
   float a=(position.x+time*.0016)*6.283185,rad=8.+30.*position.z;
   vec3 p=vec3(sin(a)*rad,position.y*21.-3.+cos(time*.89+a*4.)*.65,cos(a)*rad);
   vec4 v=modelViewMatrix*vec4(p,1.);
   float k=pow(.5+.5*sin(time*(1.22+position.y*.77)+position.z*122.),2.);
   paint=vec4(1.,.706,.15,(.28+.91*k)*smoothstep(3.,16.,-v.z));
   gl_Position=projectionMatrix*v;gl_PointSize=(.008+.022*k)*res*clamp(44./-v.z,.52,2.);
 }`,fragmentShader:`varying vec4 paint;void main(){float d=length(gl_PointCoord-vec2(.5))*2.;float k=.67*exp(-d*4.3)+.85*(1.-smoothstep(.04,.23,d));gl_FragColor=vec4(paint.rgb,k*paint.a);}`,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 const p=new T.Points(sparkles,gems);p.frustumCulled=false;swirls.add(p);p.name='萤屑'
 return {update(t,night){
    for(let [i,k] of [...pads,...candles].entries()){
      k.position.y=-3.847+.079*sin(t*1.4+i)
      k.rotation.x=.047*sin(1.35*t+i*31);k.rotation.z=.033*sin(.86*t+2.49*i)
    }
    for(let {o,r,a,s} of fish){
       const ang=a+.089*s*t+.042*sin(t*.76+r)
       o.position.set(...polar(ang,r+.65*cos(ang*6.+a),-3.728+.059*sin(t*3+r)))
       o.rotation.y=ang+s*pi/2+.159*sin(t*4.8+r);o.rotation.z=.16*cos(t*3.6+a)
    }
    for(let i=0;i<litter.length;i++){
       const [a,r,s,h]=litter[i]
       dummy.position.set(...polar(a+.0067*t,r+.147*cos(1.41*t+h),-3.794))
       dummy.scale.set(.63*s,.176*s,s);dummy.rotation.set(.142*sin(t+h),h+.13*t,.12*cos(t+h));dummy.updateMatrix();bits.setMatrixAt(i,dummy.matrix)
    }
    bits.instanceMatrix.needsUpdate=true
    for(let i=0;i<sprayDrops.count;i++){
      let a=i*7.131,f=(.961*t+i*.718)%1
      dummy.position.set(-1.54+cos(a)*f*1.05,-.536+(1+.32*sin(i)) *4*f*(1-f),14.42+f*sin(a))
      dummy.scale.setScalar((.039+.067*(.5+.5*cos(i*3.71)))*sin(pi*f))
      dummy.updateMatrix();sprayDrops.setMatrixAt(i,dummy.matrix)
    }
    sprayDrops.instanceMatrix.needsUpdate=true
 }}
}
