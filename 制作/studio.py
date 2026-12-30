from pathlib import Path
import bpy,sys,math,os,json
from mathutils import Vector
here=Path(__file__).resolve().parent.parent
main=next(x for x in bpy.data.scenes if x.name.startswith('01'))
studio=next(x for x in bpy.data.scenes if x.name.startswith('02'))
O=bpy.data.objects
eggs=[o for o in main.objects if o.name.startswith('藏兽蛋 ')]
stars=[o for o in main.objects if o.name.endswith('_flight')]
def size(o):
    return max(abs(k) for k in o.matrix_world.to_scale())
def test():
    assert len(eggs)==16 and len(stars)==8
    assert len(main.timeline_markers)==16
    assert all(im.packed_file for im in bpy.data.images if im.source=='FILE' and im.has_data)
    for f in [1,71,301,324,346,386,421,445,523,1005]:
        main.frame_set(f)
        n=sum(size(o)>.02 for o in stars)
        e=sum(size(o)>.02 for o in eggs)
        print('VERIFY FRAME',f,'LIVE ANIMALS',n,'ACTIVE PODS',e,'camera',tuple(round(k,2) for k in main.camera.location),flush=True)
        if f==1 or f>410:assert n==8 and e==0,(f,n,e)
        if f==386:
            assert n==0 and e==16,(f,n,e)
            assert len({tuple(round(x,2) for x in o.matrix_world.translation) for o in eggs})==16
    main.frame_set(1)
    bbox=[tuple(round(j,3) for j in o.matrix_world.translation) for o in stars]
    print('Actors',bbox,flush=True)
    assert len(set(bbox))==8
def shot(s,frame,width,samples,fn,ratio):
    # Both scenes use the same model hierarchy. Sync the active scene too,
    # because Blender copies its frame when the render operator switches scenes.
    bpy.context.window.scene=s
    main.frame_set(frame)
    s.frame_set(frame)
    bpy.context.view_layer.update()
    assert bpy.context.scene.frame_current==frame
    if frame in [386,388]:
        assert sum(size(o)>.02 for o in eggs)==16
        assert sum(size(o)>.02 for o in stars)==0
    s.cycles.device='CPU'
    s.render.threads_mode='FIXED'
    s.render.threads=3
    s.cycles.samples=samples
    s.cycles.use_denoising=True
    s.cycles.max_bounces=4
    s.render.resolution_x=width
    s.render.resolution_y=round(width*ratio)
    s.render.resolution_percentage=100
    s.render.image_settings.file_format='JPEG'
    s.render.image_settings.quality=96
    s.render.filepath=str(here/fn)
    bpy.ops.render.render(write_still=True)
    assert bpy.context.scene.frame_current==frame
    print('RENDERED',fn,flush=True)
test()
if 'proof' in sys.argv:
    shot(studio,1,760,5,'校验/棚拍测试.jpg',.75)
    shot(main,1,320,5,'校验/竖屏测试.jpg',844/390)
    shot(main,386,320,5,'校验/落子测试.jpg',844/390)
    shot(main,448,320,5,'校验/互动测试.jpg',844/390)
if 'final' in sys.argv:
    shot(studio,1,1920,24,'工程/木灵庭院-棚拍.jpg',.75)
if 'eggtest' in sys.argv:
    shot(studio,388,532,4,'校验/棋台测试.jpg',.75)
if 'final' in sys.argv or 'table' in sys.argv:
    shot(studio,388,1920,24,'工程/十六颗蛋-棚拍.jpg',.75)
if 'check' in sys.argv:print('Geometry OK')
