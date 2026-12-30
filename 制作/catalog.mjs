import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {resolve} from 'node:path'
import {root} from '../三维/packages.mjs'
import {sets,angles,gardens,drops,portraits,titles,names,following,entrance,touchUI,landscape,filmsInfo,reel,two,featured,tapTime,flipTime,otherTime,chooseTime,catchTime,times,plots,FR} from './story.mjs'
import {icon} from '../三维/badge.mjs'
import {seal,boards} from './layout.mjs'
const read=f=>readFileSync(resolve(root,f),'utf8')
const meta=JSON.parse(read('校验/thumbs.json'))
const live='灯影竹庭.html'
const tag=(text,target='')=>`<a class="pill" href="${live}${target}"><i class="tri"></i>${text}</a>`
const url=(link,text)=>`<a class="go" href="${link}">${text}<span>↗</span></a>`
const head=(id,category,title,desc,aside='')=>`<header class="sectionTop"><div><div class="kicker"><i>${id}</i>${category}</div><h2>${title}</h2><p class="text">${desc}</p></div>${aside}</header>`
const plate=(id,label='整张图板')=>`<a class="sheet" href="${boards[id-1].file}">${label} ↗</a>`
const tabs=(items,active=0)=>`<div class="toggle">${items.map(([id,label],i)=>`<button data-tab="${id}" aria-pressed="${i===active}">${label}</button>`).join('')}</div>`
const stills=[
 {file:'工程/木灵庭院-棚拍.jpg',label:'01',title:'入园前的木座'},
 {file:'工程/十六颗蛋-棚拍.jpg',label:'02',title:'升起后的棋台'}
]
const groups={}
function photo(o){
 const {file,title,desc,label,target}=o
 return {file,title,desc,label,target,thumb:meta[file]?.thumb||file}
}
function cards(id,items,{large=false,hidden=false,info=true}={}){
 const all=items.map(photo)
 groups[id]=all
 return `<ol class="grid ${large?'widegrid':''}" id="${id}" ${hidden?'hidden':''}>${all.map(({file,title,thumb,desc,label,target},j)=>`<li class="card">
   <button class="shot" data-k="${id}" data-num="${j}" aria-label="放大查看${title}"><img src="${thumb}" alt="${title}" loading="lazy" decoding="async"></button>
   <div class="name"><span class="num">${label||two(j+1)}</span><h3>${title}</h3></div>${desc&&info?`<p>${desc}</p>`:''}
 </li>`).join('')}</ol>`
}
function more(label,contents){
 return `<details class="details"><summary>${label}</summary>${contents}</details>`
}
const chapters=[
  [reel,angles[0],'竖屏连看','01:04'],
  [filmsInfo[0].file,angles[8],'环庭一周','00:18'],
  [filmsInfo[1].file,drops[7],'开局落蛋','00:13'],
  [filmsInfo[2].file,featured[0],'八兽小戏','00:33']
]
const player=`<div class="splashbg"><div class="splash">
 <div class="intro">
  <div class="eyebrow">动物棋　·　八兽弈境</div><h1>灯影竹庭</h1>
  <p class="lead">绕着水车转半圈，木桥就到了眼前。点一点桥上的小象，看它把水浇到谁头上。</p>
  <div class="actions">${tag('进入三维庭院')}<a class="go" href="#orbit">先看设计稿 <span>↓</span></a></div>
 </div>
 <div class="poster"><video id="movie" src="${reel}" poster="${angles[0].file}" aria-label="竖屏连续演示" preload="metadata" playsinline controls></video></div>
 <div class="clips"><div class="meta"><span>手机竖屏　·　有声演示</span><a id="full" href="${reel}">单独打开影片 ↗</a></div>
 <div class="track">${chapters.map(([file,poster,name,length],j)=>`<button class="clip" data-film="${file}" data-img="${meta[poster.file].thumb}" aria-pressed="${j===0}"><strong>${name}</strong><small>${length}</small></button>`).join('')}</div></div>
</div></div>`
const nav=`<nav aria-label="章节"><div class="bar"><a class="brand" href="#top">${seal}竹影木灵</a><div class="chapters"><a href="#orbit">庭院</a><a href="#deal">落蛋</a><a href="#cast">八兽</a><a href="#desktop">横屏</a><a href="#models">模型</a><a href="#all">图板</a></div>${tag('3D 试玩')}</div></nav>`
const stage=`<section id="orbit">
 ${head('01','第一阶段　/　大厅','绕着竹庭走一圈','每隔 45° 停一次。近处是锦鲤和水车，中间是木座与八兽，最远处是透光的绢窗。试试对比界面和纯场景。',tabs([['poses','游戏界面'],['bare','纯场景']]))}
 ${cards('poses',angles.slice(0,8))}${cards('bare',gardens,{hidden:true})}
 <div class="line"><aside>${url(live+'#tour','自动环游')} ${url(live+'#view-0-moon','直接看月夜')}</aside>${plate(1,'八个方位合看')}</div>
 ${more('同一扇月窗 · 白昼与月夜',cards('same',[angles[0],angles[8]]))}
 ${more('开场 · 竹叶拨开，八兽醒来',cards('leaf',entrance))}
</section>`
const deal=`<section id="deal">
 ${head('02','第一阶段　/　开局','十六颗蛋落盘','时间从点下「开始游戏」算起。木盘升起，视线从整座庭院落到棋盘。最近的一排先触地，每排相隔约 0.38 秒。','<aside class="slowbar"><button id="slow" class="slow"><i class="tri"></i>慢放开局</button>'+plate(2,'十二帧合看')+'</aside>')}
 ${cards('sequence',drops)}
 <div class="line">${url(live+'#play','亲手翻第一颗蛋')}<p>最后一颗在 3.65 秒触地，4.13 秒后可以操作。</p></div>
 ${more('下一手 · 翻出小鼠，惊退大象',`<p style="margin-bottom:22px" class="text">为了看清鼠吃象的特写，影片安排了相邻的红鼠和青象。试玩时会重新洗牌，每边各有八种动物。最后一张把两方棋子全部亮出，方便核对阵容。</p>`+cards('duel',following))}
 ${more('界面 · 八兽谱、对局规则与新局',cards('widgets',touchUI))}
</section>`
const theatre=`<section id="cast">
 ${head('03','第二阶段　/　动物互动','八兽小戏','切换起势、互动和收尾，看同一只动物前后的动作。点开任一特写，可以从图下方直接进入它的三维小戏。',tabs([['act0','起势'],['act1','互动'],['act2','收尾']],1))}
 ${[0,1,2].map(i=>cards('act'+i,portraits.filter(o=>o.beat===i),{hidden:i!==1})).join('')}
 <div class="line"><aside>${url(filmsInfo[2].file,'连看八段动作')}${url(boards[6].file,'象狮虎豹分解图')}${url(boards[7].file,'狼狗猫鼠分解图')}</aside>${plate(3,'八张特写合看')}</div>
</section>`
const pc=`<section id="desktop">
 ${head('04','电脑端　/　16 ∶ 9','横屏游园','宽屏时，把按钮和对局信息放在左侧，给右侧的棋盘留出空间。进入动物特写时，镜头回到画面中央。',plate(4,'横屏图板'))}
 <video id="land" controls playsinline preload="none" poster="${landscape[0].file}" src="${filmsInfo[3].file}" aria-label="电脑端环游与开局"></video>
 ${cards('wides',[landscape[8],landscape[9],landscape[12],landscape[21]],{large:true,info:false})}
 ${more('全部 24 张横屏设计稿',cards('wideall',landscape,{large:true,info:false}))}
</section>`
const models=`<section id="models">
 ${head('05','Blender　/　三维工程','把庭院摆上桌','拿掉花窗和外池，只看木座、桥、亭与棋台。下面两幅棚拍取自同一份 Blender 工程，分别是开场和十六颗蛋落稳后的状态。')}
 ${cards('studio',stills,{large:true})}
 <div class="files"><a class="file" href="工程/灯影竹庭.blend" download><b>Blender 源文件 ↓</b><span>两套场景 · 49 秒</span></a>
 <a class="file" href="工程/灯影竹庭.glb" download><b>GLB 动画模型 ↓</b><span>木灵、场景与道具</span></a>
 <a class="file" href="${live}"><b>浏览器试玩 ↗</b><span>转动、互动、对局</span></a></div>
 <p class="quiet">第 1 帧开始环游，第 289 帧升盘，第 409 帧进入八兽小戏。Blender 中每 96 帧换一只。游戏里的水波、风、泛光和界面以浏览器为准。</p>
</section>`
const library=`<section id="all">${head('06','看稿　/　整组图片','图板索引','点开任意一张图板，可以把同组画面放在一起比较。')}<div class="plates">${boards.map(o=>`<a href="${o.file}"><img loading="lazy" src="${meta[o.file].thumb}" alt=""><div><i>${o.id}</i><h3>${o.title}</h3></div></a>`).join('')}</div></section>`
const footer=`<footer class="end"><p>手机与 Mac 连到同一 Wi-Fi，在文件夹中双击「手机看庭院.command」即可扫码。<br>试玩页自带模型和贴图，电脑版也能直接用浏览器打开。</p><a href="#top">回到顶部 ↑</a></footer>`
const dialog=`<dialog id="inspect" aria-labelledby="inspecttitle">
 <div class="dtop"><i id="count"></i><strong id="inspecttitle"></strong><a id="raw" target="_blank" rel="noopener">原图 ↗</a><button id="exit" aria-label="关闭">×</button></div>
 <img class="big" alt=""><div class="dbottom"><button id="prev" aria-label="上一张">‹</button><div style="display:grid;justify-items:center;gap:7px"><p id="more"></p><div class="duo"><button id="sample" hidden>慢看动作</button><a class="go" id="try"></a></div></div><button id="next" aria-label="下一张">›</button></div>
 </dialog>`
// The viewer steps through the exact 30 fps render, using the same time origin as the director.
const fsAt=t=>Math.round(t*FR)
const cut=(file,title,start,end,thumb,cues,shortcuts)=>({
  file,title,first:fsAt(start),last:fsAt(end),poster:meta[thumb.file].thumb,
  cues:cues.map(([time,name])=>[fsAt(time),name]),shortcuts
})
const scenes=[
 cut(filmsInfo[1].file,'十六颗蛋落盘',tapTime,tapTime+4.268,angles[0],
   drops.map(o=>[tapTime+o.state.deal,o.title]),[[3,'散开'],[6,'4 颗'],[7,'8 颗'],[8,'12 颗'],[9,'16 颗']]),
 cut(filmsInfo[1].file,'小鼠惊退大象',flipTime,12.94,following[0],
   [flipTime+.44,flipTime+.68,otherTime+1.13,chooseTime,catchTime+.87,catchTime+1.35,catchTime+2.76].map((t,i)=>[t,following[i].title]),
   [[0,'翻蛋'],[2,'小象'],[3,'选鼠'],[4,'惊象'],[6,'回盘']]),
 ...featured.map((it,i)=>{
    let origin=filmsInfo[2].events[i+1][0]
    return cut(filmsInfo[2].file,it.label+' · '+it.title,origin,origin+3.44,portraits[3*i],
      times[i].map((t,j)=>[origin+t,plots[i][j]]),[[0,'起势'],[1,'互动'],[2,'收尾']])
 })
]
const scope=`<dialog id="scope" aria-labelledby="scope-title">
 <div class="sc-top"><strong id="scope-title">开局</strong><span>30 帧 / 秒</span><button id="sc-exit" aria-label="退出慢放">×</button></div>
 <video muted playsinline preload="none" id="sc-film" aria-label="三维动作慢放"></video>
 <div class="sc-panel">
   <div class="sc-name"><b id="sc-word"></b><output id="sc-time"></output></div>
   <input aria-label="拖动定位到任意一帧" type="range" step="1" id="sc-input" min="0" value="0">
   <div class="sc-keys"></div>
   <div class="sc-ctrl">
    <button id="sc-prev" aria-label="前一帧">−1 帧</button><button id="sc-toggle">播放</button>
    <button id="sc-next" aria-label="下一帧">+1 帧</button><button id="sc-rate" aria-label="切换播放速度">0.5×</button>
   </div>
   <p class="sc-hint">拖动进度条，或轻点 ±1 帧细看动作</p>
 </div>
</dialog>`
const html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>灯影竹庭 · 动物棋三维设计稿</title>${icon}<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#092822"><style>${read('制作/catalog.css')}${read('制作/scope.css')}</style></head>
<body id="top">${nav}${player}<main class="wrap">${stage}${deal}${theatre}${pc}${models}${library}${footer}</main>${dialog}${scope}
<script>const albums=${JSON.stringify(groups)},scenes=${JSON.stringify(scenes)};\n${read('制作/catalog-ui.js')}\n${read('制作/scope.js')}</script></body></html>`
writeFileSync(resolve(root,'看稿.html'),html)
const allowed=['看稿.html','原料/云竹嵌玉.png',reel,...filmsInfo.map(f=>f.file),...Object.entries(meta).flatMap(([k,m])=>[k,m.thumb])]
writeFileSync(resolve(root,'三维/画册目录.json'),JSON.stringify(allowed,null,2))
console.log('Catalog',Object.values(groups).flat().length,'images',Buffer.byteLength(html),'bytes')
