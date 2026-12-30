import * as T from 'three'
import {sin,cos,pi,clamp,lerp,step,bell,vec,add,group,mat,oval,mesh,contact,grid} from './math.js'
const sides=[[-1,'L'],[1,'R']]
const names={Elephant:[1,.417,1.47],Mouse:[1,.326,1.372],Tiger:[1,.35,1.47],Lion:[1,.354,1.47],Leopard:[1,.35,1.47],Wolf:[1,.35,1.47],Dog:[1,.35,1.47],Cat:[1,.35,1.47]}
function expression(head,find){
  const ivory=mat(0xfff9e6,{roughness:.3}),outline=mat(0x623126)
  const eyes=sides.map(([s,l])=>{
    const pupil=find('Eye'+l),brow=find('Brow'+l),origin=pupil.position.clone(),bp=brow.position.clone()
    const socket=group(head,...origin.toArray())
    socket.rotation.set(-.157,.396*s,0,'YXZ')
    oval(socket,outline,[0,0,-.03],[.243,.296,.114],false)
    oval(socket,ivory,[0,0,-.009],[.235,.28,.137],false)
    return (amount,blink,gaze)=>{
      socket.visible=amount>.004
      socket.scale.setScalar(Math.max(.001,amount))
      pupil.position.copy(origin).add(vec(.026*gaze+.061*amount*gaze,.002*amount,.13*amount-.009*s*gaze))
      pupil.scale.set(1-.37*amount,(1-.44*amount)*(1-.95*blink),1-.09*amount)
      brow.position.copy(bp).add(vec(-s*.027*amount,.13*amount,-.059*amount))
      brow.rotation.z=.49*amount*s
      brow.rotation.x=-.125*amount
      brow.rotation.y=.02*amount*s
    }
  })
  const mouth=group(head,0,-.464,.905)
  mouth.rotation.x=.43
  oval(mouth,mat(0x96503c),[0,0,-.01],[.268,.299,.076],false)
  oval(mouth,mat(0x4a1617),[0,0,.011],[.243,.277,.079],false)
  oval(mouth,mat(0xff705e),[0,-.139,.061],[.166,.105,.042],false)
  return (a,b,g)=>{
    for(const f of eyes)f(a,b,g)
    mouth.visible=a>.07
    mouth.scale.set(.36+.64*a,a,a)
  }
}
// A warm bounce from the lit table brings out the wood grain on the dark side of each figure.
export function rimlight(models,source){
 const seen=new Set()
 for(const model of models)model.traverse(o=>{
    if(!o.isMesh||seen.has(o.material))return
    const m=o.material
    if(!m.isMeshStandardMaterial)return
    seen.add(m)
    m.onBeforeCompile=shader=>{
       shader.uniforms.twilight=source
       shader.fragmentShader='uniform float twilight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
         float contour=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
         float bounce=1.-smoothstep(-.31,.97,normal.y);
         outgoingLight+=diffuseColor.rgb*vec3(1.12,.736,.41)*(.035+.49*twilight)*(.29+.69*bounce);
         outgoingLight+=vec3(.78,.89,1.)*twilight*(.047+.144*contour)*sqrt(max(diffuseColor.rgb,0.));
         #include <opaque_fragment>`)
    }
 })
}
export function actor(scene,model,name){
 const mouse=name==='Mouse',ele=name==='Elephant',tiger=name==='Tiger',lion=name==='Lion',cat=name==='Cat',dog=name==='Dog',wolf=name==='Wolf',leo=name==='Leopard',mane=tiger||lion
 const [ratio,H,rad]=names[name],sole=H*ratio
 const find=n=>model.getObjectByName(n.replaceAll('.',''))
 const base=find(name+'Base'),head=find(name+'Head'),tail=find(name+'Tail'),charm=find(mane?name+'Jade':'Charm')
 const outer=group(scene),pivot=group(outer),pedestal=group(scene)
 outer.name=name+'_flight';pedestal.name=name+'_piece'
 model.traverse(o=>{
  if(!o.isMesh)return
  o.frustumCulled=false;o.castShadow=true;o.receiveShadow=true
  if(o.material.normalMap)o.material.normalScale.setScalar(.61)
  if(o.material.map){o.material.map.anisotropy=4}
  if(o.material.name==='Lacquer'){o.material.roughness=.418}
  if(o.material.name==='Brass'){o.material.metalness=.68;o.material.roughness=.24}
 })
 // Only the plate is team-coloured. The tiger's painted face can also share its original lacquer.
 const plate=mat(0xffffff,{roughness:.315,metalness:.10})
 plate.name='PlayerPlate'
 base.traverse(o=>{if(o.isMesh&&o.material.name!=='Brass')o.material=plate})
 const bodyT=group(pivot,0,-1.48-sole,0)
 bodyT.add(model)
 const baseSize=group(pedestal);baseSize.scale.setScalar(mane?40:ratio);baseSize.add(base)
 const shadow=contact(scene),landing=contact(scene)
 const hw=head.quaternion.clone(),tw=tail.quaternion.clone()
 const ears=sides.map(([s,k])=>{
   const e=find(name+'Ear'+k),q=e.quaternion.clone(),p=e.position.clone()
   const arm=find((mane?name+'Fore':'Arm')+k),a=arm.quaternion.clone(),ap=arm.position.clone()
   const leg=find((mane?name+'Hip':mouse?'MousePaw':'Leg')+k),l=leg.quaternion.clone()
   const palm=mane?find(name+'Paw'+k):find('Paw'+k),pq=palm?.quaternion.clone()
   const pupil=!ele&&!mouse?find((mane?name:'')+'Eye'+k):null
   // The lion and tiger have their eye control at the head origin. Preserve the pupil centre.
   const eyeY=pupil&&mane?new T.Box3().setFromObject(pupil,true).getCenter(new T.Vector3()):null
   if(eyeY)pupil.worldToLocal(eyeY)
   const pupilPos=pupil?.position.clone()
   return (flap,air,reach,wave,blink,gaze,walk,pant)=>{
     e.quaternion.copy(q)
     e.rotateY(s*flap*.7);e.rotateZ(s*flap*.31)
     e.position.copy(p)
     if(ele||mouse){e.position.z-=Math.sin(flap)*.344;e.position.y+=Math.sin(flap)*.19}
     if(dog){e.rotateZ(s*(.68*air+.33*wave));e.rotateX(.23*sin(pant)+air*.28)}
     if(pupil){
       const sy=1-(cat||tiger?.43:.916)*blink
       pupil.scale.y=sy
       pupil.position.copy(pupilPos)
       if(eyeY)pupil.position.y+=eyeY.y*(1-sy)
       if(dog){pupil.position.x+=gaze*.021;pupil.position.z-=gaze*.009*s}
     }
     arm.quaternion.copy(a);leg.quaternion.copy(l)
     arm.rotateX(walk*s*.255)
     leg.rotateX(-walk*s*.179)
     if(ele){
       arm.rotateY(s*(air*.551+reach*.207));arm.rotateX(-air*.979-reach*.573);arm.rotateZ(s*air*.218)
       leg.rotateX(-air*.59);leg.rotateZ(s*air*.18)
     }else if(mouse){
       arm.position.copy(ap).add(vec(s*.134*air,-.037*air,.087*air))
       arm.scale.z=1+.61*air
       arm.rotateX(-.289*air-.128*reach)
       arm.rotateZ(s*(air*(s<0?.591:.14)+reach*.144+(s<0?wave*.211:.017)))
       arm.rotateY(s*(air*1.329+reach*.181))
       leg.rotateX(-air*.56);leg.rotateZ(s*air*.29)
     }else if(tiger){
       palm.quaternion.copy(pq)
       if(s>0){arm.rotateZ(wave*.32+.23*air);palm.rotateZ(wave*.29);arm.rotateY(-.17*air)}
       else{arm.rotateX(-.97*air);arm.rotateZ(-.37*air);palm.rotateX(.36*air)}
       leg.rotateX(-.37*air)
     }else{
       const lifted=cat&&s>0
       if(lifted){
          arm.rotateZ(-wave*.33+.173*air);arm.rotateX(-reach*.28-.16*air)
          palm.quaternion.copy(pq);palm.rotateX(wave*.6+air*.23);palm.rotateZ(wave*.24)
       }else{
          const ask=wave*(s>0?.72:.14)
          arm.rotateX(-.739*air-ask-.62*reach)
          arm.rotateZ(s*(.26*air+.087*reach+.141*ask))
          if(palm){palm.quaternion.copy(pq);palm.rotateX(.244*air+.333*ask)}
       }
       leg.rotateX(-.3*air);leg.rotateZ(s*.173*air)
     }
   }
 })
 const sprout=mouse?find('MouseSprout'):null
 const tongue=find('Tongue'),nose=find('Nose'),frill=find('LionMane')
 const snout=ele?find('ElephantTrunk'):null
 let trunk,eyes
 if(ele){
   snout.traverse(o=>{if(o.isMesh)trunk=o})
   if(trunk?.morphTargetDictionary?.Trumpet===undefined)throw Error('Missing trunk shape')
   eyes=expression(head,find)
 }
 function pose(t,o={}){
  const {x=0,y=0,z=0,face=0,pitch=0,roll=0,tilt=0,look=0,turn=0,
     stretch=0,jump=0,air=0,reach=0,shock=0,gaze=0,blink=0,trumpet=0,sniff=0,
     wave=0,flap=0,tailwag=0,walk=0,nod=0,breathe=1,spin=0,
     size=1,baseX=x,baseZ=z,baseY=0,baseScale=1,baseTilt=0,baseSpin=0,
     platform=1,baseOpacity=1,flipTail=false,baseContact=1,contactPower=1,body=1}=o
  const h=1.48
  const k=size*body
  // The user's moves can send the creature off its own stationary coloured tile.
  const baseK=size*baseScale*platform
  pedestal.visible=baseK>.006&&baseOpacity>.01
  pedestal.position.set(baseX,baseY,baseZ)
  pedestal.scale.setScalar(Math.max(.001,baseK))
  pedestal.rotation.set(baseTilt,baseSpin,baseTilt*.45)
  shadow(baseX,baseZ,rad*ratio*baseK*(1.68+.17*baseY),1.15*baseContact/(1+baseY*2.35)*Number(pedestal.visible))
  outer.visible=k>.007
  const breath=.012*breathe*sin(4.51*t+(mouse?.4:1.2))
  const sy=1+stretch+breath
  outer.position.set(x,y+jump+sole*size*baseScale,z)
  outer.scale.setScalar(Math.max(k,.001))
  pivot.position.y=h*sy
  pivot.scale.set(1/Math.sqrt(sy),sy,1/Math.sqrt(sy))
  pivot.rotation.set(pitch,face,roll+spin,'ZXY')
  head.quaternion.copy(hw)
  head.rotateY(turn+.025*breathe*sin(3.18*t))
  head.rotateX(look+nod-breath*.91)
  head.rotateZ(tilt+.018*breathe*sin(3*t))
  tail.quaternion.copy(tw);tail.scale.x=flipTail?-1:1
  tail.rotateZ((mouse?.12:dog?.17:.049)*sin(t*6.31)+tailwag);tail.rotateY((dog?.276:.097)*sin(t*(dog?9:4))+.19*air)
  charm.rotation.z=.069*sin(t*6.17)+.37*roll+.14*wave
  charm.rotation.x=-.28*air
  if(tongue){tongue.rotation.x=.14*sin(t*(dog?10.2:4.3))-.4*reach;tongue.scale.y=1+.16*wave;tongue.scale.z=1+.21*reach}
  if(frill){frill.rotation.z=.053*sin(t*5.2)+.24*wave+.16*air;frill.scale.setScalar(1+.057*reach+.033*air+breath)}
  if(nose)nose.scale.setScalar(1+.021*sin(t*9)+.145*sniff)
  for(const ear of ears)ear(flap+.033*sin(t*5.89),air,reach,wave,blink,gaze,walk,t*5.8)
  if(ele){
   eyes(shock,blink,gaze)
   trunk.morphTargetInfluences[0]=clamp(sniff)*(1-trumpet)
   trunk.morphTargetInfluences[1]=clamp(trumpet)
   snout.rotation.set(-.035*sin(t*5.6),-.041*sin(t*5.3)+.08*sniff,.073*sin(t*5.2)+.08*shock)
  }
  if(mouse)sprout.rotation.set(.091*sin(t*5.4)+.19*air,0,.18*sin(t*5.6)+.43*flap-.22*roll)
  landing(x,z,(rad*.96+Math.max(jump,0)*.16)*size,.49*clamp(body)*contactPower/(1+Math.max(.1,jump)*1.36))
 }
 return {plate,model,outer,base:pedestal,pose,hide(){outer.visible=false;pedestal.visible=false;shadow(0,0,0,0);landing(0,0,0,0)},head,sprout,snout,trunk}
}
