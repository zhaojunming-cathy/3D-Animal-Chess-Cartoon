import {angles,entrance,drops,following,portraits,landscape,featured,character,plots,gardens,touchUI,FR,two} from './story.mjs'
import {seal} from '../三维/badge.mjs'
export {seal}
export const boards=[
 {id:'01',title:'庭院环游',desc:'沿木座每转 45°，看一处新景。过桥后，花灯亮起。',foot:'手机竖屏    /    八个方位',file:'图板/01-庭院环游.jpg',cols:4,w:368,items:angles.slice(0,8)},
 {id:'02',title:'十六颗蛋落盘',desc:'从按下按钮到交出第一手，镜头始终跟着同一张棋盘。',foot:'手机竖屏    /    十二帧连续分镜',file:'图板/02-开局分镜.jpg',cols:4,w:348,items:drops},
 {id:'03',title:'八兽小戏',desc:'点一只小木雕，凑近看看它在忙什么。',foot:'手机竖屏    /    八个互动特写',file:'图板/03-八兽小戏.jpg',cols:4,w:368,items:featured},
 {id:'04',title:'横屏游园',desc:'大厅的按钮留在左手边。进入特写后，视线回到画面中央。',foot:'电脑横屏    /    16 ∶ 9',file:'图板/04-电脑横屏.jpg',cols:2,w:882,wide:true,items:[0,8,9,15,19,21].map(i=>({...landscape[i],label:['暖昼','月夜','木桥','水畔','开局','第一手'][[0,8,9,15,19,21].indexOf(i)]}))},
 {id:'05',title:'从破壳到惊象',desc:'一盘示例棋局。玩家先翻出红鼠，青竹客恰好翻出相邻的青象。',foot:'手机竖屏    /    翻蛋与吃子',file:'图板/05-小鼠惊象.jpg',cols:4,w:358,items:following},
 {id:'06',title:'拂竹入园',desc:'竹叶让开，木灵们依次醒来。',foot:'开场    /    一镜入园',file:'图板/06-拂竹入园.jpg',cols:4,w:358,items:entrance},
 {id:'07',title:'八兽小戏  ·  上',desc:'象、狮、虎、豹。自上而下看起势、动作和收尾。',foot:'互动分解    /    一至四',file:'图板/07-互动分解上.jpg',cols:4,w:332,items:[0,1,2].flatMap(j=>portraits.filter(o=>o.index<4&&o.beat===j)).map(o=>({...o,title:o.desc}))},
 {id:'08',title:'八兽小戏  ·  下',desc:'狼、狗、猫、鼠。自上而下看起势、动作和收尾。',foot:'互动分解    /    五至八',file:'图板/08-互动分解下.jpg',cols:4,w:332,items:[0,1,2].flatMap(j=>portraits.filter(o=>o.index>=4&&o.beat===j)).map(o=>({...o,title:o.desc}))},
 {id:'09',title:'从白昼到入夜',desc:'一座能转动、能点开、能落子的竹庭。',foot:'手机竖屏    /    灯影竹庭',file:'图板/09-昼夜四景.jpg',cols:4,w:362,items:[angles[0],angles[3],angles[5],angles[8]]},
 {id:'10',title:'一颗蛋，十六个位置',desc:'八只木灵跃起，玉芽分散，蛋壳在空中成形。',foot:'手机竖屏    /    开局节选',file:'图板/10-开局四拍.jpg',cols:4,w:362,items:[drops[1],drops[4],drops[6],drops[11]]},
 {id:'11',title:'轻点与滑动',desc:'转过半圈，或在八兽谱里直接选一只。',foot:'手机竖屏    /    导航与对局',file:'图板/11-游戏界面.jpg',cols:4,w:362,items:[touchUI[3],touchUI[0],touchUI[1],touchUI[2]].map((it,j)=>({...it,label:two(j+1)}))}
]
export function sheet({id,title,desc,foot,cols,w,wide=false,items}){
 const wideClass=wide?'land':''
 const width=(cols-1)*31+cols*w+144
 let rows=items.map((o,i)=>`<article><div class="cell"><img src="../${o.file}"></div><footer><strong>${o.label||two(i+1)}</strong><i></i><b>${o.title}</b></footer></article>`).join('')
 return {width,html:`<!doctype html><meta charset="utf-8"><style>
 *{box-sizing:border-box}html{font-family:"PingFang SC","Microsoft YaHei",system-ui;color:#ffefc9;background:#092a29}
 body{width:${width}px;position:relative;isolation:isolate;margin:0;padding:0 72px 28px;background:radial-gradient(ellipse 83% 65% at 9% 0%,#1a5650 0%,transparent 72%),linear-gradient(164deg,#123d38,#092e2d 57%,#092724)}
 body:before{position:absolute;content:'';z-index:-1;inset:0 0 auto;height:315px;background:linear-gradient(90deg,#153933f5 1%,#0c3c3599 53%,#082b2d36),linear-gradient(#0b36336b,#103630),url('../原料/云竹嵌玉.png') right 53%/89% auto;mask-image:linear-gradient(black,transparent 98%)}
 body:after{position:absolute;content:'';inset:19px;border:1px solid #d1bc6f5c;pointer-events:none}
 header{display:flex;align-items:center;height:201px}
 .seal{width:90px;height:90px;color:#eac67f;margin-right:28px;flex:none}
 h1{font:900 57px/1.25 'Songti SC','STSong',serif;letter-spacing:.07em;margin:0;text-shadow:0 2px 4px #0003}
 header p{font-weight:400;font-size:24px;line-height:1.5;color:#c7e1cb;letter-spacing:.035em;margin:11px 0 0}
 .page{margin-left:auto;text-align:right;font:600 21px/1.72 "PingFang SC";letter-spacing:.22em}
 .page strong{color:#ebc887;font:italic 55px/1.04 Georgia,serif;letter-spacing:.02em;display:block}
 main{display:grid;grid-template-columns:repeat(${cols},${w}px);gap:32px 31px}
 .cell{background:#083333;border-radius:26px;overflow:hidden;box-shadow:0 0 0 3px #092a2b,0 0 0 4px #dab578be,0 13px 25px #011d1f96}
 main.land .cell{border-radius:16px}img{width:100%;display:block}
 footer{display:flex;align-items:baseline;gap:14px;justify-content:center;padding:24px 0 2px;font-size:24px;line-height:1.2;font-weight:450;color:#f6e8c6;white-space:nowrap}
 footer strong{font-size:22px;color:#edc786;font-weight:620;letter-spacing:.012em}
 footer i{width:5px;height:5px;background:#d6ae6e;rotate:45deg;align-self:center;flex:none}
 footer b{font:800 25px/1.22 'Songti SC','STSong',serif;letter-spacing:.043em}
 .base{display:flex;align-items:center;margin-top:41px;padding:24px 0;border-top:1px solid #9dbcb135;gap:16px;font-size:20px;letter-spacing:.164em;color:#b8cfc1}
 .base b{font:800 23px/1.3 "Songti SC";color:#f2d59b;letter-spacing:.22em}
 .base i{flex:1}.base span{letter-spacing:.118em;white-space:pre}
 </style><body><header>${seal}<div><h1>${title}</h1><p>${desc}</p></div><div class="page"><strong>${id}</strong>竹影木灵</div></header>
 <main class="${wideClass}">${rows}</main><div class="base"><b>灯影竹庭</b>动物棋 · 八兽弈境<i></i><span>${foot}</span></div></body>`}
}
