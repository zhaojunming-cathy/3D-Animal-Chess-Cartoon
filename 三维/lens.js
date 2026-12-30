import * as T from 'three'
import {add,vec,clamp,sin,cos,pi,lerp,step} from './math.js'

// One moving perspective camera. The projection centre shifts to reserve space for the
// controls, independently of the actual position of the subject in the courtyard.
export function lens(canvas,assets){
 const renderer=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:__FILM__})
 renderer.info.autoReset=false
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 const stage=new T.Scene(),cam=new T.PerspectiveCamera(28,.5,.6,210)
 stage.add(cam)
 stage.background=new T.Color('#135556')
 stage.environment=assets.lights
 stage.environmentIntensity=.34
 const key=new T.DirectionalLight(0xffedcb,2.32)
 key.castShadow=true
 key.shadow.mapSize.setScalar(__FILM__?2048:1024);key.shadow.radius=3;key.shadow.intensity=.76
 Object.assign(key.shadow.camera,{left:-20,right:20,top:20,bottom:-20,near:.8,far:85});key.shadow.camera.updateProjectionMatrix()
 key.shadow.normalBias=.043;key.shadow.bias=-.00052
 const edge=new T.DirectionalLight(0xffd884,2.54)
 const fill=new T.DirectionalLight(0xbfdfff,.54)
 const soft=new T.HemisphereLight(0xfff6d9,0xfeb280,.42)
 const point=new T.PointLight(0xffbb58,0,12,1.6)
 stage.add(key,edge,fill,soft,point)
 const uniform={time:{value:0},night:{value:0}}
 const hasHdr=!!renderer.extensions.has('EXT_color_buffer_float')
 const target=new T.WebGLRenderTarget(2,2,{depthTexture:new T.DepthTexture(2,2,T.UnsignedIntType),type:hasHdr?T.HalfFloatType:T.UnsignedByteType,samples:__FILM__?4:0,minFilter:T.LinearFilter,magFilter:T.LinearFilter})
 const view={w:390,h:844,dpr:1}
 const u={...uniform,pix:{value:new T.Vector2()},feet:{value:0},focus:{value:50},falloff:{value:.5},dark:{value:0},edge:{value:.471},zoom:{value:0},sleeve:{value:0},glass:{value:target.texture},zbuf:{value:target.depthTexture},centre:{value:new T.Vector2()},distance:{value:60},size:{value:1}}
 const post=new T.Scene(),screen=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const card=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:u,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 v;
 void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 v;
 uniform sampler2D glass,zbuf;
 uniform float edge,dark,night,time,zoom,sleeve,focus,falloff,distance,size;
 uniform vec2 pix,centre;
 float readZ(vec2 coord){float z=texture2D(zbuf,coord).x;return 126./(210.-z*209.4);}
 float hash(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float dof(float z){return smoothstep(.0,1.,max(0.,abs(z-focus)-falloff)/max(0.46,falloff*.81));}
 vec3 high(vec3 q){return q*max(0.,dot(q,vec3(.32,.56,.12))-.64)/(1.+length(q));}
 void main(){
   vec3 raw=texture2D(glass,v).rgb;
   float z=readZ(v),co=dof(z);
   float rad=(.0125+zoom*.008)*co*size;
   vec3 rays=vec3(0.),c=raw;float sum=1.,occ=0.;
   float xi=hash(floor(gl_FragCoord.xy));
   vec2 dir=vec2(cos(xi*6.283),sin(xi*6.283));
   mat2 spin=mat2(-.73737,-.67549,.67549,-.73737);
   float scale=clamp(distance/z,.5,1.7);
   #ifdef RICH
   const int K=22;
   #else
   const int K=10;
   #endif
   for(int j=0;j<K;j++){
     float d=(float(j)+.45)/float(K);
     dir=spin*dir;
     vec2 b=dir*sqrt(d)*pix;
     if(co>.015){
       vec2 samp=clamp(v+b*rad,vec2(.001),vec2(.999));
       float nz=readZ(samp);
       float w=mix(.018,1.,smoothstep(-.045,.115,(nz-z)/distance)*.91+dof(nz)*.46);
       c+=w*texture2D(glass,samp).rgb;sum+=w;
     }
     vec2 q=v+b*size*(.013+.011*zoom)*scale;
     float dz=(z-readZ(q))/distance;
     occ+=smoothstep(.002,.018,dz)*(1.-smoothstep(.027,.09,dz));
     vec2 r=v+dir*pix*size*(.0009+d*d*.059);
     rays+=high(texture2D(glass,r).rgb);
   }
   c/=sum;
   c*=1.-.77*occ/float(K)*(1.-.85*co);
   c+=rays/float(K)*(.42+.64*night);
   // a gentler toe and a warm shoulder preserve the tool marks in the lacquer
   c=max(c*1.062-.0075,0.);
   float lum=dot(c,vec3(.257,.676,.067));
   float halo=smoothstep(.22,.91,lum);
   c*=mix(vec3(.81,.893,.92),vec3(1.04,1.022,1.),smoothstep(.01,.34,lum));
   c*=mix(vec3(1.),mix(vec3(.48,.707,1.037),vec3(1.22,1.05,1.),halo),night);
   float hi=max(c.r,max(c.g,c.b));
   if(hi>.77){
      float peak=1.-.23/(1.+(hi-.77)/.23);
      c*=peak/hi;c=mix(c,vec3(peak),.49*(1.-exp(-.72*(hi-.77))));
   }
   float away=smoothstep(1.29,1.58,z/distance);
   c*=mix(vec3(1.),vec3(.39,.54,.58),away*.67);
   c*=mix(vec3(1.),vec3(.28,.54,.921),night*(.094+.61*away));
   float l=dot(c,vec3(.238,.664,.098));c=mix(vec3(l),c,1.063);
   c+=vec3(.001,.0038,.0054)*max(0.,1.-3.6*l);
   vec2 a=(v-centre)*vec2(1.,1.06);
   float vign=dot(a,a);
   c*=1.-edge*smoothstep(.024,.53,vign);
   c*=1.-sleeve*smoothstep(.23,.58,abs(v.y-.5));
   c*=1.-.47*zoom*(1.-smoothstep(.09,.26,v.y))*smoothstep(.01,.19,v.y);
   c=mix(c,vec3(.001,.012,.012),dark);
   c+=vec3((xi-.5)*.002);
   gl_FragColor=vec4(max(c,0.),1.);
   #include <colorspace_fragment>
 }`,defines:__FILM__?{RICH:1}:{}}))
 post.add(card)
 function resize(w,h,dpr){
  Object.assign(view,{w,h,dpr})
  const W=Math.round(w*dpr),H=Math.round(h*dpr)
  renderer.setSize(W,H,false);target.setSize(W,H);u.pix.value.set(1/W,1/H);u.size.value=Math.min(W,H)
 }
 function aim({at=[0,0,0],e=.67,yaw=0,d=67,width=38,cx=.5,cy=.5,roll=0,offset=0,fall=15,zoom=0}){
  const aspect=view.w/view.h
  const [x,y,z]=at
  cam.aspect=aspect;cam.fov=2*Math.atan(.5*width/(d*aspect))*180/pi
  cam.position.set(x+d*sin(yaw)*cos(e),y+d*sin(e),z+d*cos(yaw)*cos(e))
  cam.lookAt(x,y,z);cam.rotateZ(roll);cam.updateProjectionMatrix()
  cam.projectionMatrix.elements[8]=1-2*cx;cam.projectionMatrix.elements[9]=cy*2-1
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();cam.updateMatrixWorld()
  u.centre.value.set(cx,1-cy)
  u.focus.value=d+offset;u.distance.value=d;u.falloff.value=fall;u.zoom.value=zoom
 }
 function light(t,night=0,yaw=0){
   uniform.time.value=t;uniform.night.value=night
   const offset=(x,y,z,o)=>o.position.set(x*cos(yaw)+z*sin(yaw),y,-x*sin(yaw)+z*cos(yaw))
   offset(-20,32,13,key);offset(6,13,-18,edge);offset(14,7,14,fill)
   key.color.set(0xffe9c5).lerp(new T.Color(0xffc985),night)
   key.intensity=2.05-night*1.02+u.zoom.value*night*.38
   edge.color.set(0xffd686).lerp(new T.Color(0x8bceff),night)
   edge.intensity=2.09+.078*night
   fill.intensity=.27-.013*night
   soft.intensity=.29-.178*night
   stage.environmentIntensity=.32-.126*night
 }
 function render(){
  renderer.info.reset()
  renderer.setRenderTarget(target);renderer.render(stage,cam)
  renderer.setRenderTarget(null);renderer.render(post,screen)
 }
 const pixel=p=>{const s=p.clone().project(cam);return [(1+s.x)*view.w/2,(1-s.y)*view.h/2]}
 return {cam,stage,view,renderer,light,render,aim,resize,point,key,edge,soft,fill,u,uniform,pixel,target}
}
