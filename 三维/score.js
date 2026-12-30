// A small score for turned wood, plucked strings, water, and tuned porcelain.
// The Web Audio player and the movie renderer use the same sample generator.
const {sin,cos,exp,PI,tanh}=Math
const notes=[146.832,164.814,185,220,246.942,293.665,329.628,369.994,440,493.883,587.33,659.255,739.989,880,987.767,1174.66,1318.51,1479.98,1760,1975.53,2349.32]
export const note=(at,kind,key,gain,duration,pan=0,bend=0)=>({at,kind,hz:notes[key]||key,gain,duration,pan,bend})
export function cues(mode,i=0){
 const a=[],n=(...p)=>a.push(note(...p))
 const dot=(t,k,h=.22,p=0)=>n(t,'wood',k,h,.305,p)
 const bell=(t,k,h=.101,p=0)=>n(t,'chime',k,h,1.702,p)
 const airy=(t,d=.581,g=.074,p=0)=>n(t,'brush',980,g,d,p)
 const spit=(t,len=.51,k=9,h=.151,p=0)=>n(t,'water',k,h,len,p,.85)
 const pluck=(t,k,g=.129,p=0)=>n(t,'pluck',k,g,1.283,p)
 const run=(t,pitches,g=.083,dt=.09)=>pitches.forEach((k,j)=>bell(t+j*dt,k,g*(1-.038*j),sin(j*3.95)*.41))
 const rain=(t,d,g=.52)=>{for(let j=0;j<20;j++)spit(t+j*d/19,.09+.042*(j%3),8+j*7%12,(.044+.02*cos(j*2.77))*g,sin(j*3)*.57)}
 if(mode==='tap'){dot(0,11,.178);bell(.043,15,.032)}
 if(mode==='intro'){airy(.04,.77,.114,-.43);airy(.17,.85,.114,.47);plink();function plink(){pluck(.23,1,.115);run(.395,[5,7,9,11],.066,.136);pluck(1.16,8);bell(1.487,15,.075)}}
 if(mode==='night')run(.01,i?[12,10,7]:[7,10,12],.064,.131)
 if(mode==='focus'){airy(.02,.566,.073);pluck(.014,5+i%5,.113)}
 if(mode==='deal'){
    dot(.001,5,.342);dot(.049,10,.231);airy(.089,1.098,.114)
    for(let j=0;j<6;j++)pluck(.189+j*.119,[0,4,5,8,9,10][j],.091,cos(j*2.29)*.58)
    bell(.827,14,.147);spit(1.009,.376,6,.174);airy(1.008,.923,.126)
    run(1.078,[8,10,12,13,14,16,18,20],.069,.069)
    for(let j=0;j<16;j++){
      let u=2.306+(3-(j>>2))*.379+[.131,0,.205,.067][j%4]
      dot(u,[8,6,9,7][j%4]+(3-(j>>2)),j%4===1?.198:.158,(j%4-1.5)*.383)
      if(j%4===2)bell(u,12+(3-(j>>2)),.047)
      if(j%4===1)dot(u+.175,4,.091)
    }
    pluck(3.807,5);bell(3.923,13,.082)
 }
 if(mode==='flip'){dot(0,5,.19);dot(.136,13,.108);dot(.21,9,.125);spit(.288,.242,10,.149);run(.337,[10,13,15],.079);dot(.81,6,.146)}
 if(mode==='walk'){airy(.03,.28,.061);dot(.464,7);dot(.516,10,.074)}
 if(mode==='take'||mode==='clash'){const t=mode==='clash'?.485:.584;airy(.101,.456,.093);dot(t,3,.271);dot(t+.031,5,.228);run(t+.062,[8,11,14],.092)}
 if(mode==='upset'){airy(0,.436);spit(.452,.265,9,.176);spit(.683,.265,11,.154);dot(.812,11,.184);airy(.941,.39,.136);dot(1.19,4,.287);dot(1.23,7,.218);run(1.218,[10,13,14,15,18],.087);pluck(1.757,10)}
 if(mode==='finish'){pluck(0,3);run(.117,i===1?[8,10,11,13,15]:[12,11,8,5],.113,.162);bell(.851,i===1?13:8)}
 if(mode==='actor')switch(i){
   case 0:airy(.179,.69,.066);rain(.452,1.768,1.68);spit(.718,.47,6,.104);spit(1.176,.392,10,.128);run(1.266,[10,12,13,16],.078,.124);bell(1.718,15);spit(2.347,.353,8,.154);break
   case 1:dot(.462,2,.158);spit(.597,.29,6);airy(.789,.342);run(1.093,[5,8,10,13],.094,.105);dot(1.633,7,.187);bell(1.71,15,.132);dot(2.07,10,.127);break
   case 2:for(let j=0;j<5;j++)airy(j*.183,.147,.065,.35*cos(j*1.721));spit(.939,.214,11,.124);bell(1.227,14);airy(1.741,.432,.127);airy(2.071,.309,.23);dot(2.155,6);run(2.188,[13,14,16],.071);break
   case 3:airy(.165,.51,.11);dot(.418,5,.14);airy(.691,.624,.18);spit(.808,.283,7);run(.883,[9,12,14,17],.083,.086);dot(1.67,5,.237);dot(1.759,10,.144);bell(2.13,12,.077);break
   case 4:for(let j=0;j<5;j++){n(.522+j*.289,'pipe',[5,8,10,9,8][j],.137,j===4?1.255:.736,sin(j*2.783)*.279,j===0?.215:.063);if(j%2===0)bell(.595+j*.29,10+j,.047)}break
   case 5:for(let j=0;j<5;j++)dot(.13+j*.134,4+j,.094,sin(j*3.67)*.51);airy(.216,.624);dot(1.139,5);dot(1.304,11,.125);spit(1.407,.289,5,.154);run(1.508,[10,13,15],.084,.125);dot(2.116,6,.156);break
   case 6:for(let t of [.691,1.317,1.659,2.21]){rain(t,.43,.92);spit(t,.209,7,.126)}airy(1.126,.53,.084);run(1.38,[11,14,17],.072);dot(2.333,7,.191);break
   case 7:airy(.12,.46,.049);dot(.285,8);for(let j=0;j<3;j++){spit(.41+j*.741,.312,9+j,.107);dot(1.172+j*.666,6+j,.183);bell(.742+j*.573,12+j,.078)}run(2.437,[15,13,10],.047,.141);break
 }
 return a.sort((u,v)=>u.at-v.at)
}
export function tone(event,rate){
 const {kind,hz,gain,duration,bend}=event
 const buffer=new Float32Array(Math.floor(duration*rate))
 let phase=0,last=0,drift=0,rng=151342,fall=0
 for(let i=0;i<buffer.length;i++){
    const t=i/rate,u=t/duration
    rng=Math.imul(rng,1664525)+1013904223|0
    let noise=rng/2147483648
    last+=.337*(noise-last);drift+=.098*(noise-drift);fall+=.019*(noise-fall)
    let f=hz
    if(kind==='water')f*=.82+bend*Math.min(u*3,1)
    if(kind==='wood')f*=1+.17*exp(-t*127)
    if(kind==='pipe')f*=1-bend*exp(-t*20)+.0051*sin(t*32)
    if(kind==='pluck')f*=1+.0032*exp(-t*49)
    phase+=f*2*PI/rate
    let a=phase,z=0
    switch(kind){
      case 'wood': z=exp(-u*8.97)*(.81*sin(a)+.24*sin(2.277*a)+.193*sin(3.771*a))+.54*(last-fall)*exp(-t*71);break
      case 'chime': z=exp(-u*4.24)*(sin(a)+.32*sin(2.006*a)+.169*sin(a*3.54)*exp(-6*u));break
      case 'pluck': z=exp(-u*4.89)*(.77*sin(a)+.41*sin(2.008*a)+.184*sin(3*a)+.174*sin(4.017*a)*exp(-7*u)+.13*last*exp(-t*40));break
      case 'pipe': z=sin(pi(u))**1.53*(.88*sin(a)+.139*sin(2*a)+.093*sin(3*a)+.066*last);break
      case 'water': z=exp(-u*6.47)*(.854*sin(a)+.151*sin(2.3*a)+.24*last);break
      case 'brush': z=(last-drift*.733-fall*.267)*sin(pi(u))**2*(.84+.197*sin(t*46));break
    }
    buffer[i]=gain*z*Math.min(1,t/(kind==='wood'?.00079:.0069),(duration-t)/.052)
 }
 return buffer
}
function pi(x){return PI*x}
export function instrument(){
 let ctx,mute=false,amp,pending=[]
 function wake(){
    try{
      if(!ctx){
        ctx=new (window.AudioContext||window.webkitAudioContext)()
        amp=ctx.createGain();amp.gain.value=mute?0:.81;amp.connect(ctx.destination)
      }
      if(ctx.state!=='running')ctx.resume().catch(()=>{})
    }catch{}
 }
 function enable(on){
    mute=!on
    if(amp)amp.gain.setTargetAtTime(on?.81:0,ctx.currentTime,.024)
 }
 function cancel(){for(const o of pending){try{o.stop()}catch{}}pending=[]}
 function play(mode,i=0,offset=0){
    if(!ctx||!amp||mute)return
    const t=ctx.currentTime+.003
    for(let ev of cues(mode,i)){
       const pcm=tone(ev,24000)
       const buffer=ctx.createBuffer(1,pcm.length,24000)
       buffer.copyToChannel(pcm,0)
       const src=ctx.createBufferSource()
       src.buffer=buffer
       if(ctx.createStereoPanner&&ev.pan!==0){
          let p=ctx.createStereoPanner();p.pan.value=ev.pan;src.connect(p).connect(amp)
       }else src.connect(amp)
       src.start(t+ev.at+offset)
       pending.push(src)
       src.onended=()=>{let i=pending.indexOf(src);if(i>=0)pending.splice(i,1)}
    }
 }
 return {wake,play,enable,cancel,pause(){if(ctx?.state==='running')ctx.suspend().catch(()=>{})},resume(){if(ctx)wake()}}
}
