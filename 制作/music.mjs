import {tone,cues,note} from '../三维/score.js'
import {FR} from './story.mjs'
import {writeFileSync} from 'node:fs'
const {sin,cos,sqrt,PI,tanh,abs,min,max}=Math

// Each part has a distinct cadence, in the same D pentatonic collection.
export function soundtrack(part,out,rate=48000){
 const sec=part.n/FR,keys=[]
 const place=(start,list)=>list.forEach(e=>keys.push({...e,at:e.at+start}))
 for(let [at,key,j=0] of part.events)place(at,cues(key,j))
 const melody=part.id==='8'?
 [[5,.5,8,7,5,4,1],[3,0,5,7,9,7,5],[4,0,8,10,9,7,4],[3,0,8,9,7,4,3]]:
 [[0,0,5,8,9,12,10],[3,0,9,7,8,4,5],[4,0,7,9,8,9,12],[3,0,11,10,8,5,4]]
 const n=(...p)=>keys.push(note(...p))
 const bar=part.id==='8'?3.948:part.id==='drop'?3.18:3.072
 for(let k=0;k<Math.ceil(sec/bar);k++){
    const a=k*bar+.067,m=melody[k%4],beat=bar/8
    const space=part.id==='8'?.745:part.id==='drop'?.67:1
    const play=(j,v,balance)=>n(a+beat*j,'pluck',v,.074*space,2.31,balance)
    n(a,'pluck',m[0],.126*space,2.814,-.24)
    n(a+.031,'pluck',m[0]+3,.058*space,2.418,.32)
    n(a+beat*4.068,'pluck',m[0]+(k%3===1?2:3),.082*space,1.88,.33)
    play(.99,m[2],-.32);play(2.506,m[3],.31);play(4.1,m[4],-.16);play(6.03,m[5],.26)
    if(k%2===1)play(7.02,m[6],-.42)
    if(k%2===0)n(a+.125,'chime',m[3]+5,.026*space,2.439,.32)
    if(part.id==='tour'||part.id==='pc'&&k<5){
       if(k%2===0){
         n(a+beat*1.114,'pipe',m[2],.054,beat*3.048,.128,.038)
         n(a+beat*3.481,'pipe',m[3],.043,beat*2.892,-.089,.023)
         n(a+beat*5.573,'pipe',m[4],.04,beat*2.816,.129,.05)
       }
       if(k<5)for(let j=0;j<4;j++)n(a+beat*(2*j+.026),'wood',2+(j*3)%5,.043,.72,cos(.76*j)*.31)
    }
 }
 n(sec-.93,'pluck',0,.099,1.49,-.102)
 n(sec-.894,'chime',10,.058,1.438,.202)
 const frames=Math.round(rate*sec)
 let a=new Float32Array(frames),b=new Float32Array(frames)
 for(let ev of keys){
    const offset=Math.round(ev.at*rate)
    if(offset>=frames)continue
    const wave=tone(ev,rate)
    const L=sqrt(.5-.5*ev.pan),R=sqrt(.5+.5*ev.pan)
    if(!Number.isFinite(L+R))throw Error('pan')
    for(let i=0,j=offset;i<wave.length&&j<frames;i++,j++){
       if(j<0)continue
       a[j]+=wave[i]*L;b[j]+=wave[i]*R
    }
 }
 const ambience=part.id==='8'?.53:.94
 const delays=[[.049,.029,.143],[.147,.172,.097],[.217,.267,.083],[.387,.372,.064],[.513,.497,.039]]
 for(let [L,R,g] of delays){
   const f=Math.floor(L*rate),h=Math.floor(R*rate)
   for(let i=Math.max(f,h);i<frames;i++){a[i]+=b[i-f]*g*ambience;b[i]+=a[i-h]*g*ambience}
 }
 const pcm=Buffer.alloc(frames*4)
 let peak=0,sq=0
 for(let i=0;i<frames;i++){
    const fade=min(1,i/(rate*.042),(frames-i)/(rate*.44))
    for(let j=0;j<2;j++){
       const value=.87*fade*tanh((j===0?a:b)[i]*2.49)
       sq+=value*value
       peak=max(peak,abs(value))
       pcm.writeInt16LE(Math.round(32767*value),4*i+2*j)
    }
 }
 if(!(peak>.07&&peak<1))throw Error('unusable sound')
 writeFileSync(out,pcm)
 return {rate,frames,peak:peak.toFixed(3),RMSdB:(10*Math.log10(sq/(2*frames))).toFixed(1)}
}
