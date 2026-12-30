import * as T from 'three'
import {group,mesh,vec,flat,mat,oval,rand,clamp,step,gate,pi,TAU,sin,cos,grid,lerp,copyMap,canvasTex,add} from './math.js'
import {cane,bank,lotus,koi,painter,lantern,blade} from './details.js'
import {polar,sample,C,spray,flower} from './craft.js'
function paper(kind,lens){
 const material=new T.ShaderMaterial({uniforms:{...lens.uniform,kind:{value:kind}},side:T.DoubleSide,vertexShader:`
 varying vec2 v;varying vec3 w;
 void main(){v=uv;vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:`
 varying vec2 v;varying vec3 w;uniform float time,night,kind;
 float hash(vec2 x){vec3 a=fract(x.xyx*.1031);a+=dot(a,a.yzx+31.32);return fract((a.x+a.z)*a.y);}
 void main(){
   vec2 p=v-.5;
   float rib=.09*sin((p.x+p.y*.13)*3940.)+.059*sin(p.y*1832.);
   float glow=1.-.41*smoothstep(.26,.51,length(p));
   float grain=hash(floor(v*1182.));
   float ink=.24*(.5+.5*sin(21.*p.x+5.*sin(p.y*2.+p.x*2.+time*.041)));
   float flicker=.917+.048*sin(time*1.03)+.036*cos(time*1.81);
   vec3 dark=vec3(.034,.219,.188),gold=vec3(1.23,.786,.297);
   vec3 blue=vec3(.021,.127,.24),haze=vec3(.236,.721,1.19);
   if(kind==1.||kind==3.){gold=vec3(.592,1.017,.71);haze=vec3(.278,.687,1.23);}
   vec3 base=mix(mix(dark,gold,smoothstep(.014,.824,v.y)),mix(blue,haze,smoothstep(-.11,.804,v.y)),night);
   vec3 color=base*(.934+rib+.102*grain-ink*.47)*glow*flicker;
   gl_FragColor=vec4(color,1.);
 }`})
 return material
}
function moonWindow(g,kind,craft,lens){
 const {place,field,halo,lip,bead,drum,lamp,wood,gold,cream,jade,ink,lacquer,dark,inlay}=craft
 const r=15.32,centre=group(g,0,10.28,-35.1);centre.name=['映月窗','竹编窗','流云窗','冰裂窗'][kind]
 const face=mesh(centre,new T.CircleGeometry(r,112),paper(kind,lens),0,0,-2.13,false,false)
 face.name='绢纱透光'
 for(let [rr,z,w,m] of [[r-.04,-.37,1.058,dark],[r-.158,.17,.686,lacquer],[r+.557,.293,.223,gold],[r-.919,.13,.121,gold],[r-1.23,.04,.062,cream],[r-.072,.828,.114,gold]]){
   const o=mesh(centre,new T.TorusGeometry(rr,w,9,110),m,0,0,z,false,false);o.name='花窗木框'
 }
 const sun=mesh(centre,new T.CircleGeometry(kind===0?3.6:2.81,76),flat(0xffedba),kind%2?5.4:-4.7,kind===0?7.35:7.16,-1.92,false,false)
 sun.material.color.multiplyScalar(2.391)
 sun.name='日轮'
 halo(centre,sun.position.x,sun.position.y,-1.81,17.9,0xffae51,.6)
 // Separate bookmatched cloud tracery and embossed mullions on the outer side of silk.
 field(centre,(b,R)=>{
   const at=(a,v,z)=>[sin(a)*v,cos(a)*v,z]
   for(let i=0;i<48;i++){
      const a=i*TAU/48
      let p=at(a,15.23,.82)
      b.ell(i%4?0xffc261:0x92efcd,p,[.184,i%4?.23:.665,.164],[0,0,-a],0,0,.25)
      if(i%4===0)for(let k of [-1,1])b.ell(0xffca65,at(a+.017*k,15.163,.836),[.129,.468,.153],[0,0,.77*k-a])
   }
   for(let sign of [-1,1]){
    for(let j=0;j<7;j++){
       let a=sign*(.433+.241*j),p=at(a,14.037,-.811),q=at(a+sign*.23,12.29,-.811)
       b.stick(0x824721,p,q,.138)
       b.stick(0x64341f,q,at(a+sign*.486,14.037,-.811),.138)
       b.ell(0xe19a43,q,[.231,.231,.194])
    }
   }
   // Four different fret patterns seen on the return trip.
   if(kind===1||kind===3){
    for(let i=-6;i<=6;i++){
      if(Math.abs(i)<(kind===3?1:3))continue
      const x=i*2.13,y=Math.sqrt(14.1**2-x*x)
      b.stick(0x71371e,[x,-y,-.65],[x,y,-.65],.121)
    }
    if(kind===3)for(let i=-5;i<=6;i++){
      const y=i*2.14,x=Math.sqrt(14.1**2-y*y)
      b.stick(0x652e16,[-x,y,-.66],[x,y,-.66],.136)
    }
   }
   if(kind===0||kind===2)for(let s of [-1,1]){
     const bend=s*(kind===0?.11:-.31)
     for(let i=0;i<2;i++){
      const x=s*(10.54-1.53*i)
      const at=y=>[x+y*(bend-.141*i)+.51*sin(y*.16+i),y,-1.5]
      let step=2.644
      for(let j=-3;j<3;j++){
        let y=step*j+.47*i
        b.stick(0x168071,at(y),at(y+step),.216,.199)
        b.ell(0x459785,at(y),[.267,.121,.238])
      }
      for(let j=-1;j<=3;j++){
        const y=step*j+.47*i,off=-(1.89+R()*1.53)*s
        const end=at(y+.11)
        end[0]+=off;end[1]+=R()*1.94
        b.stick(0x257775,at(y),end,.107,.038)
        for(let k=0;k<7;k++){
           let size=1.32+R()*1.93
           b.put(blade,j%2?0x2e8674:0x25635d,end,[size,size,size],[-.82+R()*1.42,-s*1.211,1.439],true,.3)
        }
      }
     }
    }
 },'窗棂与竹影',63+kind*14,false)
 const fixtures=[]
 for(let [x,y,z,s] of [[-19,16,-28,5.2],[21,18,-31,4.43],[-15.58,8,-26,2.86],[16,11,-25,2.43],[26.6,8.6,-26.5,3.54]]){
    let h=group(g,x,y,z)
    field(h,b=>{b.cylinder(0x79391d,[0,17,0],.054,.047,32,6)},'垂丝',14,false)
    fixtures.push(lamp(h,0,0,0,s))
 }
 const bamboos=cane()
 for(let s of [-1,1]){
    const wall=group(g,21.37*s,0,-33.27)
    wall.rotation.y=-s*.569
    field(wall,(b,R)=>{
       for(let j=0;j<26;j++){
         const x=(j-7)*.774*s
         b.box(j%4?0x4e271b:0x8f4524,[x,25,0],[j%4?.27:.68,93,.86])
       }
       for(let i=0;i<15;i++)b.box(0x562e20,[0,2+4*i,.4],[12,.27,.52])
       b.box(0x155651,[s*3.1,26,-.69],[19.38,97.2,.86])
       for(let i=0;i<4;i++)b.box(i%2?0xd79639:0x82381a,[0,i*.35,.67],[15.6,.4,.57])
    },'侧廊花格',421,false)
    for(let [idx,[x,z,k]] of [[24.2,-23,1.79],[23.2,-29,2.21],[20.3,-31.6,3.43],[29,-17,1.93]].entries()){
      const o=place(g,bamboos,x*s,-4,z,k,idx*1.58,'廊前竹',false)
    }
    field(g,(b,R)=>{
      for(let j=0;j<9;j++){
         const x=s*(9+j*2.937),z=-34+.34*j*j
         b.ell(0x0b4e46,[x,-3.6,z],[4.67,2.8+R()*3.091,3.66])
         for(let l=0;l<3;l++)spray(b,x+R()*2.8,.15,z+R()*2.72,10,2+R()*3.45,.75)
      }
    },'廊下松影',141+kind,false)
 }
 return {g,fixtures,sun}
}
export function gallery(lens,craft){
 const {stage}=lens,{place,field,lamp,halo}=craft
 const spirit=group(stage);spirit.name='四时灯廊'
 const windows=[]
 for(let j=0;j<4;j++){
    const g=group(spirit);g.rotation.y=j*pi*.5
    windows.push(moonWindow(g,j,craft,lens))
 }
 // Lacquer and gold ribs encircle the gallery behind the four translucent windows.
 const backing=mesh(spirit,new T.CylinderGeometry(43,43,88,144,1,true),new T.ShaderMaterial({
   side:T.BackSide,uniforms:lens.uniform,
   vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 v;uniform float night;
   void main(){
      float r=cos(v.x*100.531);
      float rise=1.-smoothstep(.27,.85,v.y);
      vec3 dye=mix(vec3(.001,.016,.027),vec3(.007,.093,.077),rise);
      dye*=.83+.083*r+.037*cos(v.x*2312.);
      float joint=smoothstep(.92,.996,r);
      vec3 gold=vec3(.186,.079,.017);
      vec3 color=mix(dye,mix(vec3(.042,.015,.008),gold,1.-smoothstep(.92,.978,r)),joint);
      float line=1.-smoothstep(.015,.032,abs(fract((v.y+.027)*9.)-.9));
      color=mix(color,gold*.69,line);
      gl_FragColor=vec4(color*mix(1.,.36,night),1.);
   }`
 }),0,30,0,false,false)
 backing.name='弧廊 • 孔雀青漆壁'
 const sky=mesh(stage,new T.SphereGeometry(139,48,32),new T.ShaderMaterial({uniforms:lens.uniform,side:T.BackSide,
 vertexShader:`varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 p;uniform float night;
 void main(){float y=smoothstep(-4.,80.,p.y);gl_FragColor=vec4(mix(mix(vec3(.021,.174,.171),vec3(.001,.025,.063),y),mix(vec3(.002,.062,.122),vec3(.001,.005,.025),y),night),1.);}`}),0,0,0,false,false)
 sky.name='孔雀蓝 • 环境'
 return {windows,update(t,yaw,night){
    for(let [i,{g,sun,fixtures}] of windows.entries()){
      const off=yaw-g.rotation.y
      g.visible=cos(off)>-.24
      for(const o of g.children){
        o.visible=(o.position.x*sin(off)+o.position.z*cos(off))<-.1
        if(o.name==='廊下松影')o.visible=cos(off)>.41
      }
      sun.material.color.set(0xffd698).lerp(C(0xe8fdff),night).multiplyScalar(2.21+1.7*night)
      for(let [j,o] of fixtures.entries())o.rotation.z=.137*sin(t*1.14+2*i+j)
    }
 }}
}
