import {existsSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
export const root=fileURLToPath(new URL('../',import.meta.url))
export const modules=resolve(root,'node_modules')
export const fromModules=name=>createRequire(import.meta.url)(resolve(modules,name))
export const ffmpeg=process.env.FFMPEG_BIN||[resolve(modules,'@ffmpeg-installer/darwin-x64/ffmpeg'),'/opt/homebrew/bin/ffmpeg','/usr/local/bin/ffmpeg'].find(existsSync)||'ffmpeg'
for(let name of ['校验','工程','影片','手机','分镜','横屏'])mkdirSync(resolve(root,name),{recursive:true})
