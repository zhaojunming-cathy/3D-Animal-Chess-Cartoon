{
 const box=$('#scope'),film=$('#sc-film'),input=$('#sc-input'),toggle=$('#sc-toggle')
 const back=$('#sc-prev'),next=$('#sc-next'),row=$('.sc-keys'),hint=$('.sc-hint')
 let cut,frame=0,max=1,speed=.5,ticket=0,lastRequest=0
 const fps=30
 const tc=i=>(cut.first+i+.24)/fps
 const clamp=i=>Math.min(max,Math.max(0,Math.round(i)))
 function labels(){
    input.value=frame
    $('#sc-time').textContent=(frame/fps).toFixed(2)+' s'
    const at=cut.first+frame
    // Each label follows the closest approved illustration.
    const cue=cut.cues.reduce((prev,o)=>Math.abs(at-o[0])<Math.abs(at-prev[0])?o:prev)
    $('#sc-word').textContent=cue[1]
    for(let [i,btn] of Array.from(row.children).entries())
       btn.setAttribute('aria-pressed',cut.cues[cut.shortcuts[i][0]]===cue)
    back.disabled=frame===0
    next.disabled=frame>=max
    toggle.textContent=film.paused?frame>=max?'重播':'播放':'暂停'
 }
 function setFrame(n,stop=true){
    if(stop)film.pause()
    frame=clamp(n)
    if(film.readyState>0)film.currentTime=tc(frame)
    labels()
 }
 function tick(){
    if(!box.open||film.paused)return
    if(!film.seeking&&film.readyState>1){
       const now=Math.floor(film.currentTime*fps+.00001)-cut.first
       if(now>=max){setFrame(max);return}
       if(now!==frame&&now>=0){frame=clamp(now);labels()}
    }
    ticket=requestAnimationFrame(tick)
 }
 function play(){
    if(film.readyState===0)return
    if(frame>=max)setFrame(0,false)
    film.playbackRate=speed
    film.play().catch(()=>labels())
 }
 function press(){
    if(film.paused)play()
    else setFrame(frame)
 }
 function showClip(id){
    movie.pause();wide.pause()
    cut=scenes[id];speed=.5
    row.replaceChildren()
    $('#sc-rate').textContent='0.5×'
    $('#scope-title').textContent=cut.title
    max=cut.last-cut.first
    frame=0
    input.max=max
    for(let [cursor,label] of cut.shortcuts){
       const btn=document.createElement('button')
       btn.textContent=label
       btn.onclick=()=>setFrame(cut.cues[cursor][0]-cut.first)
       row.appendChild(btn)
    }
    labels()
    const stamp=++lastRequest
    film.muted=true
    film.onloadedmetadata=()=>{
      if(stamp!==lastRequest||!box.open)return
      setFrame(frame,false)
      play()
    }
    film.poster=cut.poster
    film.src=cut.file
    box.showModal()
    document.documentElement.style.overflow='hidden'
    film.preload='auto'
    film.load()
 }
 film.onplay=()=>{cancelAnimationFrame(ticket);labels();tick()}
 film.onpause=()=>{cancelAnimationFrame(ticket);labels()}
 film.onerror=()=>{
    $('#sc-word').textContent='未找到影片，请从完整画册打开'
 }
 box.onclose=()=>{
    lastRequest++
    cancelAnimationFrame(ticket);film.pause();film.onloadedmetadata=null
    if(!modal.open)document.documentElement.style.overflow=''
 }
 $('#sc-exit').onclick=()=>box.close()
 $('#slow').onclick=()=>showClip(0)
 $('#sample').onclick=e=>showClip(+e.currentTarget.dataset.clip)
 toggle.onclick=film.onclick=press
 back.onclick=()=>setFrame(frame-1)
 next.onclick=()=>setFrame(frame+1)
 $('#sc-rate').onclick=e=>{
    speed=speed===.5?1:speed===1?.25:.5
    film.playbackRate=speed
    e.currentTarget.textContent=speed+'×'
 }
 input.onpointerdown=()=>film.pause()
 input.oninput=()=>setFrame(+input.value)
 box.onkeydown=e=>{
    if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
      e.preventDefault();setFrame(frame+(e.code==='ArrowLeft'?-1:1))
    }
    if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();press()}
 }
}
