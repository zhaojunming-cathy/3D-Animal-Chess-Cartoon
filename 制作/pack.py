"""Assemble a self-contained preview and the complete design archive with source."""
import json
import re
import sys
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED
from html.parser import HTMLParser
from urllib.parse import unquote

root=Path(__file__).resolve().parent.parent
game='灯影竹庭.html'
album='看稿.html'
command='手机看庭院.command'
lite=[game,command,'三维/phone.mjs','三维/qrcode.mjs','三维/share.mjs','三维/badge.mjs','预览/105.webp']
directories='三维 原料 制作 手机 横屏 分镜 图板 工程 影片 预览'.split()
extras=[game,album,command,'先看这里.md','package.json']
exclude={'test.mjs','review.mjs','mosaic.mjs'}
full=extras.copy()
for dr in directories:
    for item in sorted((root/dr).iterdir()):
        if item.name.startswith('.') or item.name in exclude or item.suffix in {'.blend1','.log','.tmp','.bak','.zip'}:continue
        if item.is_file() and not item.is_symlink():full.append(item.relative_to(root).as_posix())
assert set(lite).issubset(set(full))
assert len(set(full))==len(full)
assert (root/command).stat().st_mode & 0o111
assert all((root/item).stat().st_size>0 for item in full)
for directory,count in zip(['手机','横屏','分镜','图板','影片','预览'],[49,24,20,11,5,106]):
    n=sum(1 for p in full if p.startswith(directory+'/'))
    assert count==n,(directory,count,n)
manifest=json.loads((root/'三维/画册目录.json').read_text())
assert len(manifest)==219 and set(manifest).issubset(set(full))
assert not (root/'工程/十六颗蛋-棚拍.jpg').read_bytes()==(root/'工程/木灵庭院-棚拍.jpg').read_bytes()

class Links(HTMLParser):
    def handle_starttag(self,tag,attrs):
        for k,v in attrs:
            if k in ('href','src','data-img','data-film','poster') and v and not v.startswith(('data:','#')):
                url=unquote(v.split('#')[0])
                assert url in full,(tag,k,url)
Links().feed((root/album).read_text())
for doc in ['先看这里.md','制作/重新出图.md','原料/纹样提示词.md']:
    for addr in re.findall(r'\]\(([^)]+)\)',(root/doc).read_text()):
        target=(root/doc).parent/addr.split('#')[0]
        assert target.resolve().relative_to(root).as_posix() in full,(doc,addr)
for item in full:
    if item.endswith(('.js','.mjs')):
        for addr in re.findall(r"""from\s*['"](\.[./][^'"]+)['"]""",(root/item).read_text()):
            target=(root/item).parent/addr
            assert target.resolve().relative_to(root).as_posix() in full,(item,addr)

def pack(name,prefix,items,mini=False):
    path=root/name
    tmp=path.with_suffix('.zip.tmp')
    with ZipFile(tmp,'w',allowZip64=True) as zf:
        if mini:
            zf.writestr(prefix+'打开方法.txt',(
              '灯影竹庭 · 轻量试玩\n\n'
              '双击「灯影竹庭.html」，用支持 WebGL 2 的浏览器进入三维庭院。\n'
              'Mac 与手机连同一 Wi-Fi，双击「手机看庭院.command」，手机相机扫码。\n'
              '扫码工具需要 Node.js，启动后请保持终端开启。关闭时在页面点「关闭服务」。\n\n'
              '拖动旋转，点动物看小戏，点中央木蛋启动对局。\n'
              '你执红方，每手可以翻蛋、走一格或吃子。鼠能吃象，同级同时退场。\n'
              '片头、分镜、影片和 Blender 工程在完整包里。\n'))
        for item in items:
            stored=Path(item).suffix in ('.jpg','.mp4','.webp','.png','.blend','.bin')
            zf.write(root/item,prefix+item,compress_type=ZIP_STORED if stored else ZIP_DEFLATED,compresslevel=None if stored else 5)
    with ZipFile(tmp) as zf:
        assert zf.testzip() is None
        assert zf.getinfo(prefix+command).external_attr>>16 & 0o111
        assert zf.read(prefix+game)==(root/game).read_bytes()
        assert not any('校验/' in path or '/node_modules/' in path for path in zf.namelist())
        for item in items:
            assert zf.getinfo(prefix+item).file_size==(root/item).stat().st_size
        print(name,len(zf.namelist()),'entries',round(tmp.stat().st_size/1024**2,1),'MiB. Verified.',flush=True)
    tmp.replace(path)

if '--check' in sys.argv:
    print('Manifest, local links, sources and layout passed.',len(full),'files.')
else:
    pack('灯影竹庭-轻量试玩.zip','灯影竹庭-轻量试玩/',lite,True)
    pack('灯影竹庭-完整交付.zip','灯影竹庭/',full)
