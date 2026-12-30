"""Import the transferable GLB, key the portrait camera and set up a second tabletop scene.
Run with Blender 4.5 in a separate background process. No user scene is accessed.
"""
from pathlib import Path
import bpy, os, sys, math, json
from mathutils import Vector, Quaternion, Matrix
from math import sin, cos, pi, radians
HERE=Path(__file__).resolve().parent.parent
OUT=HERE/'工程'
DATA=json.loads((OUT/'镜头轨迹.json').read_text())
path=OUT/'灯影竹庭.blend'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.edit.use_global_undo=False
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
scene.name='01  灯影竹庭 · 竖屏镜头'
print('Loading the actual articulated geometry',flush=True)
bpy.ops.import_scene.gltf(filepath=str(OUT/'灯影竹庭.glb'),import_pack_images=True,merge_vertices=False)
names=['Elephant','Lion','Tiger','Leopard','Wolf','Dog','Cat','Mouse']
O=bpy.data.objects
stars=[O[n+'_flight'] for n in names]
eggs=[o for o in scene.objects if o.name.startswith('藏兽蛋 ')]
print('Imported',len(scene.objects),'objects',len(bpy.data.actions),'actions',len(eggs),'eggs',len(stars),'stars',flush=True)
assert len(eggs)==16 and len(stars)==8
def layer(s,name):
    c=bpy.data.collections.new(name)
    s.collection.children.link(c)
    return c
def color(s):
    raw=tuple(int(s[j:j+2],16)/255 for j in (0,2,4))
    return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in raw)
def material(name,dye,rough=.4,metal=.1):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    m.diffuse_color=(*color(dye),1)
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=m.diffuse_color
    bs.inputs['Roughness'].default_value=rough
    bs.inputs['Metallic'].default_value=metal
    return m
def put(o,c):
    for old in list(o.users_collection): old.objects.unlink(o)
    c.objects.link(o)
def setup(s,w,h,ambient=.39):
    s.render.engine='CYCLES'
    s.render.fps=DATA['fps']
    s.frame_start=1
    s.frame_end=len(DATA['cameras'])
    s.render.resolution_x=w
    s.render.resolution_y=h
    s.render.resolution_percentage=100
    s.cycles.samples=24
    s.cycles.use_denoising=True
    s.cycles.use_adaptive_sampling=True
    s.cycles.max_bounces=5
    s.cycles.diffuse_bounces=2
    s.cycles.glossy_bounces=3
    s.render.film_transparent=False
    s.render.image_settings.file_format='PNG'
    s.render.image_settings.color_mode='RGB'
    s.view_settings.view_transform='AgX'
    s.view_settings.look='AgX - Medium High Contrast'
    s.view_settings.exposure=0.03
    world=bpy.data.worlds.new(s.name+' • 均光')
    world.use_nodes=True
    world.node_tree.nodes.get('Background').inputs[0].default_value=(.59,.76,.91,1)
    world.node_tree.nodes.get('Background').inputs[1].default_value=ambient
    s.world=world
    for frame,title in DATA['markers']:s.timeline_markers.new(title,frame=frame)
def camera(s,c,name):
    lens=bpy.data.cameras.new(name)
    cam=bpy.data.objects.new(name,lens)
    c.objects.link(cam)
    lens.clip_start=.18;lens.clip_end=360
    s.camera=cam
    return cam
def aim(obj,t=(0,0,1)):
    obj.rotation_euler=(Vector(t)-obj.location).to_track_quat('-Z','Y').to_euler()
def light(c,name,loc,power,rgb,size,target=(0,0,1),type='AREA'):
    lamp=bpy.data.lights.new(name,type)
    lamp.energy=power;lamp.color=rgb
    if type=='AREA':lamp.shape='DISK';lamp.size=size
    elif type=='SUN':lamp.angle=radians(size)
    elif type=='POINT':lamp.shadow_soft_size=size
    obj=bpy.data.objects.new(name,lamp)
    c.objects.link(obj);obj.location=loc;aim(obj,target)
    return obj
def cylinder(c,name,r,z,h,m,bevel=0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=160,radius=r,depth=h,location=(0,0,z-h/2))
    obj=bpy.context.object
    put(obj,c);obj.name=name;obj.data.materials.append(m)
    for face in obj.data.polygons:face.use_smooth=abs(face.normal.z)<.5
    if bevel:
        b=obj.modifiers.new('倒角','BEVEL')
        b.width=bevel;b.segments=4;b.limit_method='ANGLE'
    return obj
def findp(o):
    while o.parent:o=o.parent
    return o
# Organize all linked meshes into groups that can be hidden in the Outliner.
roots=[o for o in scene.objects if not o.parent]
yard=layer(scene,'01  水庭 · 海棠 · 桥亭')
board=layer(scene,'02  棋盘 · 木蛋 · 升降轴')
pets=layer(scene,'03  木灵 · 八只可动模型')
props=layer(scene,'04  互动 · 王冠与道具')
lake=layer(scene,'05  外池 · 锦鲤与莲花')
arcade=layer(scene,'06  花窗 · 灯廊')
rig=layer(scene,'07  竖屏摄影机与庭院灯光')
for o in list(scene.objects):
    master=findp(o);n=master.name
    c=(pets if master in stars else props if n.startswith('八兽小戏') else yard if n.startswith('水庭') else arcade if n.startswith('四时灯廊') else lake if n.startswith(('碧潭','外池')) else board)
    put(o,c)
    if o.type=='EMPTY':
        o.empty_display_size=.16;o.empty_display_type='PLAIN_AXES'
    if o.type=='MESH' and o.name.startswith('绢纱透光'):
        o.visible_shadow=False
for c in list(bpy.data.collections):
    if c != rig and not c.objects and not c.children:bpy.data.collections.remove(c)
setup(scene,780,1688,.32)
# Keep the soft environment for illumination. The camera sees a deep lagoon beyond the moon gates.
wn=scene.world.node_tree
back=wn.nodes.new('ShaderNodeBackground');back.inputs[0].default_value=(.006,.055,.058,1)
back.inputs[1].default_value=1.16;back.location=(-230,-155)
branch=wn.nodes.new('ShaderNodeMixShader');branch.location=(252,110)
ray=wn.nodes.new('ShaderNodeLightPath');ray.location=(-450,424)
wn.nodes.get('World Output').location=(496,108)
wn.links.new(ray.outputs['Is Camera Ray'],branch.inputs[0])
wn.links.new(wn.nodes.get('Background').outputs[0],branch.inputs[1])
wn.links.new(back.outputs[0],branch.inputs[2])
wn.links.new(branch.outputs[0],wn.nodes.get('World Output').inputs[0])
# Lighting details on the model, independent of the live WebGL post-processing.
surface=next(m for m in bpy.data.materials if m.name.startswith('碧水'))
nt=surface.node_tree
bs=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED')
bs.inputs['Roughness'].default_value=.239
noise=nt.nodes.new('ShaderNodeTexNoise');noise.location=(-640,80)
noise.inputs['Scale'].default_value=1.081
noise.inputs['Detail'].default_value=2.9
noise.inputs['Roughness'].default_value=.531
noise.noise_dimensions='4D'
noise.inputs['W'].driver_add('default_value').driver.expression='frame * 0.003'
coord=nt.nodes.new('ShaderNodeTexCoord');coord.location=(-900,80)
nt.links.new(coord.outputs['Object'],noise.inputs['Vector'])
bump=nt.nodes.new('ShaderNodeBump');bump.location=(-260,-236)
bump.inputs['Distance'].default_value=.114;bump.inputs['Strength'].default_value=.426
nt.links.new(noise.outputs['Fac'],bump.inputs['Height'])
nt.links.new(bump.outputs[0],bs.inputs['Normal'])
wash=nt.nodes.new('ShaderNodeValToRGB');wash.location=(-329,96)
wash.color_ramp.elements[0].color=(*color('003335'),1)
wash.color_ramp.elements[1].color=(*color('118478'),1)
nt.links.new(noise.outputs['Fac'],wash.inputs[0])
nt.links.new(wash.outputs[0],bs.inputs['Base Color'])
lit=None
for obj in scene.objects:
    if obj.name.startswith('竹骨与流苏') and obj.type=='MESH':
        if not lit:
            lit=obj.data.materials[0].copy()
            lit.name='绢灯 • 内透光'
            te=lit.node_tree
            bb=next(n for n in te.nodes if n.type=='BSDF_PRINCIPLED')
            if bb.inputs['Base Color'].is_linked:
                glow=te.nodes.new('ShaderNodeGamma')
                glow.inputs[1].default_value=1.67;glow.location=(bb.location[0]-231,bb.location[1]-405)
                te.links.new(bb.inputs['Base Color'].links[0].from_socket,glow.inputs[0])
                te.links.new(glow.outputs[0],bb.inputs['Emission Color'])
            else:bb.inputs['Emission Color'].default_value=(.446,.103,.029,1)
            bb.inputs['Emission Strength'].default_value=2.26
        obj.data.materials[0]=lit
cam=camera(scene,rig,'竖屏主镜头')
cam.rotation_mode='QUATERNION'
cam.data.sensor_fit='VERTICAL'
cam.data.sensor_height=36
cam.data.dof.use_dof=True;cam.data.dof.aperture_blades=9
cam.data.dof.aperture_fstop=.72
cam.data.passepartout_alpha=1
sun=light(rig,'暖光',(-21,-19,38),2.44,(1,.866,.665),12,type='SUN')
fill=light(rig,'水面反光',(20,-16,22),3971,(.41,.84,1),22)
moon=light(rig,'轮廓光',(3,23,18),4961,(1,.739,.37),15)
lamp=light(rig,'亭心暖灯',(11.1,7.43,3.52),192,(1,.425,.112),.97,type='POINT')
key=light(rig,'主角柔光',(-18,-24,26),4271,(1,.744,.474),14)
M=Matrix.Rotation(pi/2,4,'X').to_quaternion()
last=None
for k,F in enumerate(DATA['cameras']):
    j=k+1
    x,y,z=F['p'];a,b,c,d=F['q']
    cam.location=(x,-z,y)
    rot=M@Quaternion((d,a,b,c))
    if last is not None:rot.make_compatible(last)
    last=rot.copy()
    cam.rotation_quaternion=rot
    cam.data.lens=18/math.tan(radians(F['fov']/2))
    cam.data.shift_x=.5*F['x']*390/844
    cam.data.shift_y=.5*F['y']
    cam.data.dof.focus_distance=F['focus']
    for field in ['location','rotation_quaternion']:cam.keyframe_insert(data_path=field,frame=j)
    for field in ['lens','shift_x','shift_y','dof.focus_distance']:cam.data.keyframe_insert(data_path=field,frame=j)
    night=F['night']
    for obj,power in [(sun,2.38-night*1.323),(moon,5250+2400*night),(lamp,174+148*night)]:
        obj.data.energy=power
        obj.data.keyframe_insert('energy',frame=j)
    moon.data.color=(1-.61*night,.739+.014*night,.411+.589*night)
    moon.data.keyframe_insert('color',frame=j)
    direction=math.atan2(x,z)
    key.location=(-17*cos(direction)+21*sin(direction),-17*sin(direction)-21*cos(direction),25)
    aim(key)
    key.keyframe_insert('location',frame=j);key.keyframe_insert('rotation_euler',frame=j)
# Linear sampling avoids lens overshoot at each editorial cut.
for thing in [cam,cam.data,key]:
    if thing.animation_data and thing.animation_data.action:
        for curve in thing.animation_data.action.fcurves:
            for point in curve.keyframe_points: point.interpolation='LINEAR'
scene.frame_set(1)
for index,master in enumerate(stars):
    master['种类']='象狮虎豹狼狗猫鼠'[index]
    master['互动起始帧']=409+index*96
    master['棋力']=index+1
# A product-photography scene shares the animated model, without a screen or composited backdrop.
studio=bpy.data.scenes.new('02  掌上庭院 · 模型棚拍')
setup(studio,1536,1152,.398)
for c in [yard,board,pets,props]:studio.collection.children.link(c)
table=layer(studio,'08  棚拍 · 软箱与转台')
product=camera(studio,table,'木座三分之四视角')
product.location=(7.89,-55.42,41.88);aim(product,(0,0,-1.41))
product.data.sensor_fit='HORIZONTAL';product.data.lens=49.72;product.data.shift_y=-.044
product.data.dof.use_dof=False
light(table,'纸面主光',(-20,-25,36),14400,(1,.804,.584),24)
light(table,'青玉反光板',(24,-16,23),9400,(.584,.83,1),20)
light(table,'木边暖光',(-3,28,22),18450,(1,.661,.306),12)
light(table,'顶光',(0,2,37),4480,(1,.927,.783),25)
light(table,'补光',(-18,2,38),.87,(1,.933,.852),11,type='SUN')
floor=material('绒布 · 松烟','0d383a',.79,.02)
bronze=material('转台 · 黄铜','be8d4f',.31,.57)
rim=material('转台 · 深松绿','133f3b',.49,.14)
cylinder(table,'影棚地面',160,-5.21,1.16,floor)
cylinder(table,'转台底足',19.033,-4.912,.33,rim,.139)
cylinder(table,'嵌金下沿',19.834,-4.718,.213,bronze,.071)
cylinder(table,'深绿转台',19.91,-4.115,.644,rim,.145)
bpy.ops.mesh.primitive_torus_add(major_radius=19.21,minor_radius=.031,major_segments=180,minor_segments=8,location=(0,0,-4.109))
hoop=bpy.context.object;hoop.name='黄铜嵌线';hoop.data.materials.append(bronze);put(hoop,table)
studio.frame_set(1)
notes=bpy.data.texts.new('阅读 · 灯影竹庭')
notes.write('动物棋　灯影竹庭\n\n场景 01 按竖屏相机编排，24 fps。1–288 帧环游，289–408 帧升盘与十六颗蛋，409 帧起每 96 帧切到一只木灵。时间线有 16 个标记。\n场景 02 只保留木座、庭院和八只动物，适合棚拍或查看几何结构。\n\n模型材质和贴图打包在工程内。移动端的泛光、流光带、水波、风、景深及文字界面由浏览器绘制。浏览器和影片是最终视觉参照。')
for s in [studio,scene]:
    s.render.filepath='//渲染/'+s.name+'-'
    s.frame_set(1)
for area in bpy.context.screen.areas if bpy.context.screen else []:
    if area.type=='VIEW_3D':
        sp=area.spaces.active
        sp.region_3d.view_perspective='CAMERA'
        sp.region_3d.view_camera_zoom=4
        sp.overlay.show_overlays=False
        sp.shading.type='SOLID';sp.shading.color_type='TEXTURE';sp.shading.light='STUDIO'
        sp.clip_end=400
bpy.ops.object.select_all(action='DESELECT')
bpy.context.view_layer.objects.active=stars[0]
for i in bpy.data.images:
    if i.source=='FILE' and not i.packed_file and i.has_data:i.pack()
scene.frame_set(1)
bpy.ops.wm.save_as_mainfile(filepath=str(path),compress=True)
print('SAVED',path,flush=True)
