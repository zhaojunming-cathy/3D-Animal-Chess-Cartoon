// Peers can request the game and the optional gallery assets listed in the manifest. The control page lives on loopback.
import {networkInterfaces} from 'node:os'
import {createServer} from 'node:http'
import {isIPv4} from 'node:net'
import {randomBytes} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import * as zip from 'node:zlib'
import {spawn} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import qr from './qrcode.mjs'
import {icon} from './badge.mjs'
import {album} from './share.mjs'
function grayQR(mat){
 const unit=7,pad=4,count=mat.getModuleCount(),d=(count+pad*2)*unit
 const bytes=Buffer.alloc((d+1)*d,255)
 for(let row=0;row<d;row++){
   bytes[row*(d+1)]=0
   let i=Math.floor(row/unit)-pad
   if(i<0||i>=count)continue
   for(let j=0;j<count;j++)if(mat.isDark(i,j)){
     let offset=row*(d+1)+1+(j+pad)*unit
     bytes.fill(0,offset,offset+unit)
   }
 }
 const u32=v=>{let b=Buffer.alloc(4);b.writeUInt32BE(v);return b}
 function chunk(id,content){
   const data=Buffer.concat([Buffer.from(id),content])
   return Buffer.concat([u32(content.length),data,u32(zip.crc32(data))])
 }
 const header=Buffer.concat([u32(d),u32(d),Buffer.from([8,0,0,0,0])])
 return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',zip.deflateSync(bytes)),chunk('IEND',Buffer.alloc(0))])
}
const privateIPv4=ip=>isIPv4(ip)&&/^(?:192\.168|10\.\d+|172\.(?:1[6-9]|2\d|3[01]))\./.test(ip)
const number=ip=>ip.split('.').reduce((n,s)=>(n<<8)+Number(s),0)
const local=ip=>ip==='127.0.0.1'
const pathToken=()=>randomBytes(18).toString('base64url')
const gamePath=fileURLToPath(new URL('../灯影竹庭.html',import.meta.url))
function choose(){
 const options=Object.entries(networkInterfaces()).flatMap(([name,addresses])=>addresses.filter(x=>!x.internal&&privateIPv4(x.address)&&/^en\d+$/.test(name)).map(x=>({...x,name})))
 return options.sort((a,b)=>Number(a.name.slice(2))-Number(b.name.slice(2)))[0]
}
function listen(server,port,ip){
 return new Promise((resolve,reject)=>{
    const fail=e=>reject(e)
    server.once('error',fail)
    server.listen(port,ip,()=>{server.off('error',fail);resolve(server.address().port)})
 })
}
const challenge=()=>'/'+pathToken()
function reply(res,code,type,data='',extra={}){
 const payload=Buffer.isBuffer(data)?data:Buffer.from(data)
 res.writeHead(code,{'Content-Type':type,'Content-Length':payload.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY',...extra})
 res.end(payload)
}
const html='text/html; charset=UTF-8',plain='text/plain; charset=UTF-8'
function statusPage(link,svg,stop,poster,albumImage){
 return `<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>手机扫码 · 竹影木灵</title>${icon}<style>
 *{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;background:radial-gradient(ellipse at 28% 35%,#165344,#082d28 53%,#051e1f);color:#fff3cf;font:16px/1.65 "PingFang SC",system-ui;text-align:center;padding:22px}
 main{max-width:455px;width:100%;padding:29px 30px 23px;background:linear-gradient(152deg,#145f54f5,#023932f7);border-radius:30px;border:2px solid #eac580;box-shadow:inset 0 0 0 3px #ffe8bf16,0 16px 45px #0027209c}
 h1{font:800 30px "Songti SC",serif;color:#ffe998;margin:0 0 12px;letter-spacing:2px}p{margin:8px auto 16px}svg{display:block;margin:0 auto 18px;border:5px solid #fff;border-radius:18px;max-width:278px;width:100%;height:auto}
 small{display:block;font-size:13px;color:#d0e9d6;line-height:1.68}a,button{color:#ffe296;font-size:14px;background:none;border:0;cursor:pointer;text-decoration:none;font-family:inherit}form{display:inline}footer{margin-top:17px;border-top:1px solid #f6c47d4d;padding-top:13px;display:flex;justify-content:space-evenly;align-items:center}span{letter-spacing:1px}
 [hidden]{display:none!important}nav{display:flex;margin:16px auto;padding:4px;gap:6px;border-radius:13px;background:#052923;max-width:294px}nav button{flex:1;font-size:15px;font-weight:600;padding:9px 3px;border-radius:10px}nav [aria-pressed=true]{color:#472712;background:linear-gradient(#ffeabd,#efc079)}
 @media(max-height:755px){body{padding:12px}main{padding:18px}svg{max-width:min(255px,39vh)}p{margin:5px 0 12px}h1{font-size:23px;margin:0 0 5px}nav{margin:0 auto 12px}}
 article{width:min(100%,1120px);display:flex;justify-content:center;align-items:center;gap:4.7%}
 figure{margin:0;display:none}
 @media(min-width:900px){
  main{width:41%;background:linear-gradient(157deg,#17483fe6,#082f2d);border-radius:26px;border:1px solid #dcb26894;box-shadow:0 16px 45px #011b1b52}
  main h1{display:none}main p{font-size:16px;line-height:1.68}
  figure{width:54%;display:block;text-align:left}
  figure b{font-weight:580;font-size:15px;letter-spacing:.17em;color:#edc580}
  figure h2{font:900 clamp(46px,5vw,70px)/1.28 "Songti SC",serif;letter-spacing:.13em;margin:12px 0 23px}
  figure img{display:block;border-radius:18px;max-width:100%;width:auto;max-height:63vh;box-shadow:0 0 0 1px #c3985b77,0 14px 46px #011e1b70}
  figure p{font-size:15px;letter-spacing:.06em;color:#d9dfc7;margin:21px 0 0}
 }
 </style></head><body><article><figure><b>竹影木灵　·　动物棋</b><h2>灯影竹庭</h2>
 <img src="data:image/webp;base64,${poster}" alt="小象站在桥上，八只木灵围着棋盘。"><p>从水车出发，绕青玉池转一圈。</p></figure><main><h1>动物棋 · 灯影竹庭</h1>
 <p>让手机与这台 Mac 连同一个 Wi-Fi<br>打开系统相机扫码，在浏览器中查看</p>
 ${albumImage?'<nav><button aria-pressed="true">3D 试玩</button><button aria-pressed="false">设计稿与影片</button></nav>':''}
 <div class="mode">${svg}<p>拖动庭院转一圈，轻点动物看特写<br>点「开始游戏」看十六颗蛋入场</p></div>
 ${albumImage?'<div class="mode" hidden>'+albumImage+'<p>竖屏连看、开局分镜、八兽特写<br>看稿时可以直接进入对应的三维场景</p></div>':''}
 <small>仅在本地网络提供预览。工程文件保留在 Mac。<br>${albumImage?'看片和翻图时，请保持终端开启。':'扫码时请保持终端开启。'}<br>两小时没有新访问，服务会自动关闭。</small>
 <footer><a target="_blank" href="${link}" rel="noreferrer">在本机预览</a><form action="${stop}" method="post"><button type="submit">关闭服务</button></form></footer>
 </main></article><script>
 const modes=document.querySelectorAll('.mode'),tabs=document.querySelectorAll('nav button')
 tabs.forEach((btn,i)=>btn.onclick=()=>{
    tabs.forEach((o,k)=>{o.setAttribute('aria-pressed',k===i);modes[k].hidden=k!==i})
    document.querySelector('footer a').href='${link}'+(i===1?'/':'')
 })
 </script></body></html>`
}
export async function openPhone({auto=false,test=false,saveCode=false}={}){
 const chosen=test?{address:'127.0.0.1',netmask:'255.0.0.0'}:choose()
 if(!chosen)throw new Error('没有找到可用的局域网地址。让 Mac 先连上家庭 Wi-Fi，再重新打开。')
 const ip=chosen.address,mask=number(chosen.netmask)
 const media=readFileSync(gamePath),body=gzipSync(media,{level:4}),route=challenge(),control=challenge(),stop=challenge()
 let expire=null
 const stopAll=()=>{
   clearTimeout(expire)
   for(const server of [game,admin]){server.close();server.closeIdleConnections?.()}
 }
 const touch=()=>{clearTimeout(expire);expire=setTimeout(()=>{console.log('试玩服务已自动关闭。');stopAll()},2*60*60*1000)}
 const serve=album(route)
 const fromPage=route+'/'+encodeURIComponent('灯影竹庭.html')
 const deliver=(req,res)=>{
   if(!['GET','HEAD'].includes(req.method))return reply(res,405,plain)
   if(req.url!==route&&req.url!==fromPage){
     if(serve&&req.url.startsWith(route+'/'))return serve(req,res,touch)
     return reply(res,404,plain)
   }
   const compressed=(req.headers['accept-encoding']||'').includes('gzip')
   touch()
   reply(res,200,html,compressed?body:media,compressed?{'Content-Encoding':'gzip','Vary':'Accept-Encoding'}:{})
 }
 const game=createServer((req,res)=>{
   const peer=req.socket.remoteAddress
   if(!isIPv4(peer)||((number(peer)&mask)!==(number(ip)&mask)))return reply(res,404,plain)
   deliver(req,res)
 })
 let gamePort
 try{gamePort=await listen(game,test?0:48461,ip)}catch(e){if(e.code!=='EADDRINUSE')throw e;gamePort=await listen(game,0,ip)}
 const link='http://'+ip+':'+gamePort+route
 const mat=qr(0,'M')
 mat.addData(link);mat.make()
 const image=mat.createSvgTag({cellSize:9,margin:36,scalable:true,alt:'同一局域网内用相机扫码打开动物棋'})
 const poster=readFileSync(new URL('../预览/105.webp',import.meta.url)).toString('base64')
 const albumLink=serve?link+'/':null
 let albumImage=''
 if(albumLink){
   const other=qr(0,'M')
   other.addData(albumLink);other.make()
   albumImage=other.createSvgTag({cellSize:9,margin:36,scalable:true,alt:'扫码打开完整画册与影片'})
 }
 const page=statusPage(link,image,stop,poster,albumImage)
 const admin=createServer((req,res)=>{
   if(!local(req.socket.remoteAddress))return reply(res,404,plain)
   if(req.url===route||req.url.startsWith(route+'/'))return deliver(req,res)
   if(req.method==='GET'&&req.url===control)return reply(res,200,html,page)
   if(req.method==='POST'&&req.url===stop){
     reply(res,200,html,'<!doctype html><meta charset="utf-8"><title>已关闭</title>'+icon+'<p style="font:20px system-ui;text-align:center;padding:64px">手机看庭院服务已关闭。已经打开的棋局可以继续下。</p>')
     console.log('手机看庭院已关闭。');stopAll();return
   }
   reply(res,404,plain)
 })
 let adminPort
 try{adminPort=await listen(admin,0,'127.0.0.1')}catch(e){game.close();throw e}
 const localLink='http://127.0.0.1:'+adminPort+control
 const desktopLink='http://127.0.0.1:'+adminPort+route
 touch()
 if(saveCode){
   mkdirSync(new URL('../校验/',import.meta.url),{recursive:true})
   if(zip.crc32)writeFileSync(new URL('../校验/手机扫码.png',import.meta.url),grayQR(mat))
   else writeFileSync(new URL('../校验/手机扫码.gif',import.meta.url),Buffer.from(mat.createDataURL(9,36).split(',')[1],'base64'))
   writeFileSync(new URL('../校验/扫码管理.html',import.meta.url),'<!doctype html><meta charset="utf-8"><title>手机看庭院</title><meta http-equiv="refresh" content="0;url='+localLink+'"><a href="'+localLink+'">打开试玩管理页</a>')
 }
 if(auto)spawn('/usr/bin/open',[localLink],{stdio:'ignore',detached:true}).unref()
 return {stopAll,link,albumLink,localLink,desktopLink,stop,route,pixels:mat.getModuleCount(),gamePort}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
  try{
    const run=await openPhone({auto:!process.argv.includes('--quiet'),saveCode:process.argv.includes('--qr')})
    console.log('二维码已备好。请保持终端开启，用同一 Wi-Fi 下的手机扫码。')
    console.log('本机二维码页面  '+run.localLink)
    console.log('手机浏览器地址  '+run.link)
    if(run.albumLink)console.log('手机画册与影片  '+run.albumLink)
    console.log('本机浏览器地址  '+run.desktopLink)
    console.log('按 Control + C 关闭。两小时没有新访问也会自动关闭。')
    for(let sig of ['SIGINT','SIGTERM','SIGHUP'])process.once(sig,run.stopAll)
  }catch(e){console.error(e.message);process.exitCode=1}
}
