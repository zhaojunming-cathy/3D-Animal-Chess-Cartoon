import {bake} from './edition.js'
import {control} from './control.js'
import {vec} from './math.js'
import {boardCast,arrange} from './match.js'
import {rimlight} from './actors.js'
import {curtain} from './curtain.js'
import {direct} from './direction.js'
import {ui} from './ui.js'
import {load} from './loading.js'
import {lens as camera} from './lens.js'
import {craft as workshop} from './craft.js'
import {lake as reservoir} from './lake.js'
import {gallery as house} from './gallery.js'
import {island} from './island.js'
import {board as makeBoard} from './board.js'
import {cast as actors} from './cast.js'
const canvas=document.querySelector('#garden')
const boot=document.querySelector('#boot')
function report(p,words){
 boot.querySelector('i').style.transform='scaleX('+p+')'
 boot.querySelector('small').textContent=words
}
const paint=()=>__FILM__?Promise.resolve():new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
async function start(){
 const assets=await load(report)
 report(.634,'安放花窗与竹灯')
 await paint()
 const lens=camera(canvas,assets),craft=workshop(lens,assets),isle=island(lens.stage,craft,lens)
 rimlight(assets.cast,lens.uniform.night)
 const gallery=house(lens,craft),lake=reservoir(lens,craft,isle),board=makeBoard(lens,assets,craft),pieces=boardCast(lens,assets,board),cast=actors(lens,assets,craft,isle)
 const hud=ui(),leaves=curtain(lens)
 const resize=(k=1)=>{
   const w=innerWidth||390,h=innerHeight||844
   const pixel=__FILM__?devicePixelRatio:Math.max(.65,Math.min(Math.max(1.2,devicePixelRatio),2.15,Math.sqrt(1690000/(w*h)))*k)
   lens.resize(w,h,pixel)
   hud.resize(w,h)
 }
 resize()
 const state={t:.9,yaw:0,night:0}
 const draw=(s={},model=false)=>{
    const v={...state,...s}
    arrange(v)
    const camera=direct(v,lens.view)
    const {t,night,yaw}=v
    lens.aim(camera);leaves.frame(v,camera)
    lens.u.sleeve.value=(v.focus||v.deal>0)?.53:.331
    lens.u.dark.value=v.curtain||0
    lens.light(t,night,yaw)
    gallery.update(t,yaw,night);lake.update(t,night);isle.update(t)
    const drop=board.set(t,v);cast.pose(t,v);const cells=pieces.pose(t,v)
    if(model)return
    lens.render();hud.update(v);hud.app.hidden=!!v.clean
    const {calls,triangles}=lens.renderer.info.render
    return {...drop,calls,triangles,cells,germ:lens.pixel(vec(0,1.954,0)),stars:cast.stars.map(o=>lens.pixel(o.head.getWorldPosition(o.outer.position.clone())).map(Math.round))}
 }
 report(.831,'点亮庭院')
 await paint()
 const info=draw(__FILM__||location.hash||matchMedia('(prefers-reduced-motion: reduce)').matches?{}:{t:0,intro:0})
 if(__FILM__)window.film={bake:__BAKE__?bake:undefined,resize,hud,draw,lens,assets,craft,cast,board,pieces,gallery,lake,isle,info}
 else{
   report(.98,'木灵都到齐了')
   await paint()
   control({hud,canvas,lens,board,draw,info,resize})
 }
 boot.hidden=true
 document.body.dataset.ready='1'
}
function fail(e){
   console.error(e);window.fatal=String(e?.stack||e)
   boot.hidden=false;report(0,'庭院未能点亮，请在支持 WebGL 2 的浏览器中重试。')
   boot.querySelector('button').hidden=false
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail(new Error('WebGL context lost'))})
canvas.addEventListener('webglcontextrestored',()=>location.reload())
start().catch(fail)
