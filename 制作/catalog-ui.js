const $=s=>document.querySelector(s)
const movie=$('#movie'),wide=$('#land')
const chooser=document.querySelectorAll('.clip')
function swap(btn){
   for(let o of chooser)o.setAttribute('aria-pressed',o===btn)
   if(movie.getAttribute('src')!==btn.dataset.film){
     movie.pause()
     movie.poster=btn.dataset.img
     movie.src=btn.dataset.film
     $('#full').href=btn.dataset.film
     movie.load()
   }else movie.currentTime=0
   movie.play().catch(()=>{})
}
chooser.forEach(btn=>btn.addEventListener('click',()=>swap(btn)))
movie.addEventListener('play',()=>wide.pause())
wide.addEventListener('play',()=>movie.pause())
for(let group of document.querySelectorAll('.toggle')){
   for(let btn of group.children){
     btn.addEventListener('click',()=>{
       for(let o of group.children){
          o.setAttribute('aria-pressed',btn===o)
          document.getElementById(o.dataset.tab).hidden=o!==btn
       }
     })
   }
}
const modal=$('#inspect'),big=$('.big')
let key='',index=0,startX=0,startY=0
function change(n){
 const list=albums[key]
 index=(n+list.length)%list.length
 const o=list[index]
 $('#inspecttitle').textContent=o.title
 $('#count').textContent=(index+1)+' / '+list.length
 $('#raw').href=o.file
 $('#more').textContent=o.desc||o.label||''
 const entry=$('#try')
 entry.hidden=!o.target
 if(o.target){
    entry.href='灯影竹庭.html#'+o.target
    entry.textContent=o.target.startsWith('animal')?'玩一遍这段互动 ↗':o.target==='play'?'进入棋局 ↗':'转到这个角度 ↗'
 }
 const cutId=key==='sequence'?0:key==='duel'&&index<7?1:key.startsWith('act')?index+2:-1
 $('#sample').hidden=cutId<0
 $('#sample').dataset.clip=cutId
 big.src=o.file
 big.alt=o.title
}
for(let el of document.querySelectorAll('.shot')){
   el.addEventListener('click',()=>{
      movie.pause();wide.pause()
      key=el.dataset.k
      change(+el.dataset.num)
      modal.showModal()
      document.documentElement.style.overflow='hidden'
   })
}
$('#prev').onclick=()=>change(index-1)
$('#next').onclick=()=>change(index+1)
$('#exit').onclick=()=>modal.close()
modal.onclose=()=>{document.documentElement.style.overflow=''}
modal.onkeydown=e=>{
 if(e.code==='ArrowLeft'){e.preventDefault();change(index-1)}
 if(e.code==='ArrowRight'){e.preventDefault();change(index+1)}
}
big.addEventListener('touchstart',e=>{
 startX=e.touches.length===1?e.touches[0].clientX:null
 startY=e.touches[0].clientY
},{passive:true})
big.addEventListener('touchend',e=>{
 if(startX===null||e.touches.length>0||visualViewport?.scale>1.05)return
 const dx=e.changedTouches[0].clientX-startX,dy=e.changedTouches[0].clientY-startY
 if(Math.abs(dx)>41&&Math.abs(dx)>Math.abs(dy)*1.5)change(index+(dx>0?-1:1))
},{passive:true})
if(location.protocol.startsWith('http')){
 document.querySelectorAll('.file[download]').forEach(el=>el.remove())
 document.querySelector('.end p').textContent='画册与影片通过局域网加载。Blender 工程和 GLB 模型保存在 Mac 的「工程」文件夹。'
}
