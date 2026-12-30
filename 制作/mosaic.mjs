import {launch,absolute,url} from './launch.mjs'
import {writeFileSync as write} from 'node:fs'
const [name='overview',width=166,cols=5,...keys]=process.argv.slice(2)
const html=`<meta charset="utf-8"><style>
*{box-sizing:border-box}
body{margin:0;background:#0c201a;color:#ece1b0;display:grid;grid-template-columns:repeat(${cols},1fr);font:13px/1.5 system-ui}
figure{margin:0;position:relative;align-self:start}img{width:100%;display:block}
b{position:absolute;top:1px;left:1px;font-size:12px;background:#131313ce;color:white}</style>${keys.map(k=>`<figure><img src="${k.includes('/')?'../'+k:k+'.jpg'}"><b>${k.split('/').at(-1).split('.')[0]}</b></figure>`).join('')}`
const doc='校验/'+name+'.html'
write(absolute(doc),html)
const b=await launch()
try{let p=await b.newPage({viewport:{width:+width*cols,height:10}});await p.goto(url(doc));await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));await p.screenshot({path:absolute('校验/'+name+'.jpg'),type:'jpeg',quality:90,fullPage:true})}finally{await b.close()}
