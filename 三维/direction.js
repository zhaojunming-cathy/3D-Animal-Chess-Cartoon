import {clamp,step,gate,bell,phase,lerp,pi,TAU,cos,sin,arc,curve} from './math.js'
import {marks} from './island.js'
export const wrap=(a)=>Math.atan2(sin(a),cos(a))
export const cutTimes=[2.16,1.414,1.541,1.68,1.6,1.82,1.93,1.74]
export const lengths=[3.42,3.2,3.18,3.27,3.38,3.24,3.27,3.28]
export function direct(v,view){
 const ratio=view.w/view.h,wide=ratio>1.08
 const {index:i=-1,focus:f=0,local:q=0,intro=5,deal:d=-1,t}=v
 const homeYaw=v.yaw
 let e=wide?.58:.754
 let width=wide?Math.max(59.8,ratio*38.1):Math.max(36.87,ratio*67.21)
 let D=67,ax=0,ay=0,az=0,roll=0,focus=0,fall=wide?12.57:12.44
 let cx=wide?.666:.5,cy=wide?.508:.507,zoom=0
 const fly=step(d,.095,3.38),rise=step(d,.69,2.95)
 let rot=d>=0?pi*.25+pi*.5*Math.round((homeYaw-.78545)/(pi*.5)):-pi*.25
 if(d>=0){
   let dolly=step(d,.34,3.44)
   v.yaw+=wrap(rot-.018-homeYaw)*step(d,.163,2.91)
   D=lerp(67,35.66,dolly)
   ay=rise*3.74+2.25*bell(d,.49,1.83,3.53)
   width=lerp(width,wide?Math.max(30.6,ratio*24.3):Math.max(18.56,ratio*31),dolly)
   e=lerp(e,1.027,fly)-.114*bell(d,.17,1.075,2.161)
   cx=lerp(cx,wide?.663:.5,fly)
   cy=lerp(cy,wide?.513:.493,fly)
   roll=-.039*bell(d,.2,1.56,3.17)
   fall=lerp(fall,5.94,fly)
   zoom=.271*fly
   if(v.duel){
     const {weight:p,x,z}=v.duel
     ax=(x*cos(rot)+z*sin(rot))*p;az=(-x*sin(rot)+z*cos(rot))*p
     ay+=1.19*p;width=lerp(width,wide?Math.max(11.2,ratio*9.86):Math.max(9.99,ratio*11.54),p)
     e=lerp(e,.746,p);D=lerp(D,23.4,p);fall=lerp(fall,2.45,p);zoom+=.478*p
     v.yaw+=p*.107
   }
 }else if(i>=0&&f>0){
   let [x,y,z,k,dir,theta]=marks[i]
   const shot=i===0
   const orbit=step(f,0,.799),track=step(f,.18,1)
   let bearing=shot?-2.515:theta
   const play=wrap(bearing-homeYaw)
   let close=step(q,.051,2.41)
   const drift=(i%2?.064:-.082)*(close-.5)
   v.yaw=homeYaw+play*orbit+drift*f+(v.pan||0)*f
   const w=[13.313,7.68,7.096,8.142,7.84,7.137,8.027,6.482][i]
   const elev=[.223,.118,.095,.209,.156,.146,.314,.202][i]
   const bob=[.03,.064,.03,.23,-.023,.163,.033,.03][i]*bell(q,.7,1.59,2.35)
   const away=(i===6?.077:0)+(i===7?.169:0)-(i===4?.397:0)
   if(shot){x=-8.31;y=1.49;z=-9.683}
   if(i===6){x+=.55;z+=.84}
   ax=x*track;ay=(y+1.713*k+bob-away-(wide?.41:.08))*track;az=z*track
   D=lerp(D,shot?18.6:15.08,track)
   const frame=wide?Math.max(i===0?11.1*ratio:10.77*ratio,13.9):Math.max(w,ratio*12.35)
   width=lerp(width,frame*(1.047-.068*close),track)
   e=lerp(e,elev-.051*close,track)+.157*bell(f,.1,.526,.967)
   roll=.015*sin(q*1.17)*f*(1-step(q,2.36,3.33))
   cx=lerp(cx,.5,track);cy=lerp(cy,wide?.451:.47,track);zoom=track
   focus=lerp(0,shot?-.62:-.845,track)
   fall=lerp(fall,shot?2.42:1.76,track)
   if(i===4&&!v.override)v.night=lerp(v.night,1,track)
 }else if(intro<2.3){
    let p=1-step(intro,.02,1.96)
    v.yaw-=p*.57;D+=12*p;ay=4.285*p
    e-=.297*p;width*=1+.263*p;cy-=p*.021;roll=p*.023
 }else if(v.tour||v.tourWeight){
    let z=(.5-.5*cos(v.yaw*2))*(v.tourWeight??1)
    e=lerp(e,wide?.504:.543,z);width-=z*1.69
 }
 v.rot=rot
 v.wide=wide
 return {at:[ax,ay,az],yaw:v.yaw,width,d:D,e,cx,cy,zoom,offset:focus,fall,roll,...v.cam}
}
