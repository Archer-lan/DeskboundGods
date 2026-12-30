"""Standalone portrait. Blender 5.3.1, factory startup, background.
blender -b --factory-startup --disable-autoexec --python-exit-code 1 -P portrait.py
Append -- draft for a small proof replacing Portrait.png. Does not edit any GLB.
"""
import bpy, sys, json
from math import pi, cos, sin
from pathlib import Path
from mathutils import Vector
ROOT=Path(__file__).resolve().parent
draft='draft' in sys.argv
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
bpy.context.preferences.filepaths.file_preview_type='NONE'
S=bpy.context.scene
S.render.fps=24
S.render.engine='CYCLES'
S.cycles.samples=10 if draft else 96
S.cycles.preview_samples=16
S.cycles.use_denoising=True
S.cycles.use_adaptive_sampling=True
S.cycles.adaptive_threshold=.06 if draft else .015
S.cycles.max_bounces=5
S.cycles.diffuse_bounces=2
S.cycles.glossy_bounces=3
S.cycles.sample_clamp_indirect=4
S.cycles.seed=115
S.cycles.transparent_max_bounces=4
prefs=bpy.context.preferences.addons['cycles'].preferences
if 'cpu' not in sys.argv:
    prefs.refresh_devices()
    if any(d.type=='OPTIX' for d in prefs.devices):
        prefs.compute_device_type='OPTIX'
        for d in prefs.devices:d.use=d.type=='OPTIX'
        S.cycles.device='GPU'
S.render.resolution_x=1600
S.render.resolution_y=1000
S.render.resolution_percentage=50 if draft else 100
S.render.image_settings.file_format='PNG'
S.render.image_settings.color_mode='RGB'
S.render.image_settings.color_depth='8'
S.render.filepath=str(ROOT/'Portrait.png')
S.view_settings.view_transform='AgX'
S.view_settings.look='AgX - High Contrast'
S.view_settings.exposure=-.53
S.world=bpy.data.worlds.new('Window bounce')
S.world.color=(.26,.33,.41)
def folder(name):
    c=bpy.data.collections.new(name)
    S.collection.children.link(c)
    return c
specimens=folder('01   A   |   Original samples')
studio=folder('02   Still life   |   Tabletop and prop')
lights=folder('03   Studio   |   Area lights and camera')
def link(o,coll):
    for c in list(o.users_collection): c.objects.unlink(o)
    coll.objects.link(o)
    return o
def read(file):
    before=set(S.objects)
    bpy.ops.import_scene.gltf(filepath=str(ROOT.parent/file))
    objects=[link(o,specimens) for o in S.objects if o not in before]
    print('Imported objects',[(o.name,o.type) for o in objects])
    return {o.type:o for o in objects if not o.name.startswith('Icosphere')}
char=read('CH05/CH05-fit.glb')
pencil=read('PR03/PR03-fit.glb')['MESH']
rig=char['ARMATURE']
girl=char['MESH']
S.frame_start=0
S.frame_end=24
rig.animation_data.action=bpy.data.actions['Bowl']
S.frame_set(21,subframe=.6)
row=next(p for p in json.loads((ROOT.parent/'CH05'/'CH05-fit.json').read_text(encoding='utf8'))['poses'] if p['name']=='Bowl')
def zup(xyz):
    x,y,z=xyz
    return Vector((x,-z,y))
for side,k in [('L','left'),('R','right')]:
    grip=rig.pose.bones['Grip_'+side].head
    print('Grip',side,grip[:],flush=True)
    assert (grip-zup(row[k])).length<1.e-4
assert abs(pencil.dimensions.x-8)<1.e-5
rig.location=(-2.39,-.01,.3)
rig.rotation_mode='XYZ'
rig.rotation_euler.z=-1.48
for o in S.objects:
    if o.name.startswith('Icosphere'):
        o.hide_render=True
        o.hide_viewport=True
bpy.context.view_layer.update()
actual=girl.evaluated_get(bpy.context.evaluated_depsgraph_get())
foot=min((actual.matrix_world@v.co).z for v in actual.data.vertices)
print('Shoe contact at Z',foot,flush=True)
assert abs(foot-.3)<.001
for side in (-1,1):
    z=min((actual.matrix_world@v.co).z for v in actual.data.vertices if side*v.co.x>.01)
    print('Sole height',side,z,flush=True)
    assert abs(z-.3)<.006
# Studio-only clay surface response. Imported base colors are preserved except
# for a procedural cedar grain on the sample's original exposed-wood faces.

def color(s):
    def linear(s):
        v=int(s,16)/255
        return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
    return tuple(linear(s[i:i+2]) for i in (0,2,4))+(1.,)

def shader(m):
    return m.node_tree.nodes.get('Principled BSDF')
def material(name,c,r):
    m=bpy.data.materials.new(name)
    if m.node_tree is None:m.use_nodes=True
    m.diffuse_color=color(c)
    sh=shader(m)
    sh.inputs['Base Color'].default_value=color(c)
    sh.inputs['Roughness'].default_value=r
    return m

def node(m,typ,x,y):
    n=m.node_tree.nodes.new('ShaderNode'+typ)
    n.location=(x,y)
    return n
def wire(m,src,out,dst,key):
    m.node_tree.links.new(src.outputs[out],dst.inputs[key])
def texture(m,stretch,scale,depth,strength,colors=None,distortion=.20,rough=.48):
    coord=node(m,'TexCoord',-1290,0)
    mult=node(m,'VectorMath',-1060,0)
    mult.operation='MULTIPLY'
    mult.inputs[1].default_value=stretch
    wire(m,coord,'Object',mult,0)
    noise=node(m,'TexNoise',-825,0)
    noise.inputs['Scale'].default_value=scale
    noise.inputs['Detail'].default_value=4
    noise.inputs['Roughness'].default_value=rough
    noise.inputs['Distortion'].default_value=distortion
    wire(m,mult,0,noise,'Vector')
    bump=node(m,'Bump',-535,-155)
    bump.inputs['Distance'].default_value=depth
    bump.inputs['Strength'].default_value=strength
    wire(m,noise,'Fac',bump,'Height')
    wire(m,bump,'Normal',shader(m),'Normal')
    if colors:
        ramp=node(m,'ValToRGB',-521,189)
        ramp.color_ramp.elements[0].position=.23
        ramp.color_ramp.elements[1].position=.77
        for stop,c in zip(ramp.color_ramp.elements,colors):stop.color=color(c)
        wire(m,noise,'Fac',ramp,'Fac')
        wire(m,ramp,'Color',shader(m),'Base Color')
    return noise
for m in girl.data.materials:
    sh=shader(m)
    if m.name=='CH05_Eyes':
        sh.inputs['Roughness'].default_value=.15
        sh.inputs['Coat Weight'].default_value=.48
        sh.inputs['Coat Roughness'].default_value=.106
    else:
        texture(m,(1,1,1),124,.0015,.24)
        sh.inputs['Roughness'].default_value=.68
        if m.name=='CH05_Skin':
            sh.inputs['Subsurface Weight'].default_value=.20
            sh.inputs['Subsurface Scale'].default_value=.026
            sh.inputs['Subsurface Radius'].default_value=(1,.54,.38)
            sh.inputs['Roughness'].default_value=.58
for m in pencil.data.materials:
    if m.name.endswith('Cedar'):
        texture(m,(1,20,23),5.2,.006,.29,('bf7141','ffcc91'))
    elif m.name.endswith('enamel'):
        texture(m,(1,1,1),74,.0013,.24)
        shader(m).inputs['Coat Weight'].default_value=.24
        shader(m).inputs['Coat Roughness'].default_value=.31
    else:
        texture(m,(1,1,1),80,.001,.16)

wood=material('Walnut   |   oiled surface','ad593a',.49)
texture(wood,(.37,4.6,1),4.8,.006,.25,('764232','da9665'),1.92,.51)
bpy.ops.mesh.primitive_cube_add(size=2,location=(0,0,-.3))
table=link(bpy.context.object,studio)
table.name='Studio   |   warm timber'
table.scale=(35.,35.,.3)
table.rotation_euler.z=-.23
bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
table.data.materials.append(wood)
def revolved(name,profile,mats,slot=lambda i:0,ring=96):
    coords=[]
    for r,z in profile:
        coords.extend((r*cos(2*pi*j/ring),r*sin(2*pi*j/ring),z) for j in range(ring))
    faces=[]
    for i in range(len(profile)-1):
        for j in range(ring):
            p=i*ring+j
            n=i*ring+(j+1)%ring
            faces.append([p,n,n+ring,p+ring])
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(coords,[],faces)
    for m in mats:mesh.materials.append(m)
    for f in mesh.polygons:
        f.material_index=slot(f.index//ring)
        f.use_smooth=True
    obj=link(bpy.data.objects.new(name,mesh),studio)
    obj.location=rig.matrix_world@zup((0,.522,.368))
    return obj

jade=material('Lagoon   |   tea glaze','339299',.29)
cream=material('Oat   |   dipped lip','ffe4ad',.38)
dark=material('Petrol   |   foot','236679',.36)
for m in [jade,cream,dark]:
    texture(m,(1,1,1),85,.0014,.19)
    shader(m).inputs['Coat Weight'].default_value=.31
    shader(m).inputs['Coat Roughness'].default_value=.22
profile=[(0,-.112),(.081,-.112),(.083,-.115),(.1,-.115),(.107,-.11),
    (.111,-.101),(.123,-.098),(.148,-.087),(.171,-.065),(.193,-.035),
    (.211,-.001),(.226,.037),(.231,.055),(.232,.060),(.234,.067),(.238,.087),
    (.24,.099),(.239,.108),(.234,.114),(.228,.115),(.222,.113),(.218,.11),
    (.216,.103),(.211,.086),(.205,.057),(.196,.022),(.181,-.016),(.153,-.053),
    (.126,-.072),(.11,-.079),(.083,-.081),(0,-.081)]
bowl=revolved('Studio   |   fitting bowl',profile,[jade,cream,dark],
          lambda i:2 if i<6 else 1 if i==13 or 16<=i<=23 else 0)
mod=bowl.modifiers.new('Hand-thrown edge','SUBSURF')
mod.levels=mod.render_levels=1
water=material('Lagoon   |   water','369fb3',.14)
sh=shader(water)
sh.inputs['Coat Weight'].default_value=.96
sh.inputs['Coat Roughness'].default_value=.095
sh.inputs['Transmission Weight'].default_value=.13
sh.inputs['IOR'].default_value=1.335
for_drop=[(0,.059),(.198,.061),(.21,.07),(.21,.082),(.205,.079),(.2,.077),(.185,.076),(.165,.0765),(.14,.076),(.12,.0765),(.09,.076),(.055,.0762),(0,.076)]
surface=revolved('Studio   |   still water',for_drop,[water])
def drop(x,y,r,base,elongate=1):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=24,radius=1,location=(x,y,base+r*.026))
    o=link(bpy.context.object,studio)
    o.name='Studio   |   bead'
    o.scale=(r*elongate,r,r*.52)
    o.data.materials.append(water)
    for f in o.data.polygons:f.use_smooth=True
drop(-2.90,-.285,.064,.3,1.18)
drop(-2.79,-.289,.027,.3)
drop(-3.86,.63,.10,0,1.21)
drop(-3.63,.71,.043,0)
drop(-2.65,-.79,.096,0,1.21)
drop(-2.41,-.85,.043,0)
drop(-2.24,2.26,.21,0,1.26)
drop(-2.61,2.23,.077,0,1.19)
drop(-2.34,1.75,.060,0,1.21)
drop(-1.82,4.82,.23,0,1.17)
def aim(o,target):
    o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
focus=Vector((-2.52,-.01,.87))
def softbox(name,offset,energy,w,h,rgb,target=focus):
    lamp=bpy.data.lights.new(name,'AREA')
    lamp.shape='RECTANGLE'
    lamp.size=w
    lamp.size_y=h
    lamp.energy=energy
    lamp.color=rgb
    obj=link(bpy.data.objects.new(name,lamp),lights)
    obj.location=focus+Vector(offset)
    aim(obj,target)
    return obj
softbox('Key   |   tall window',(-2.2,-1.1,2.69),153,1.45,2.45,(1,.9,.8))
softbox('Fill   |   cool silk',(1,-2.9,1.12),55,2.2,2.1,(.72,.84,1))
softbox('Edge   |   amber sun',(1.6,2.10,1.65),200,1.18,.96,(1,.68,.42))
softbox('Catch   |   eyes',(-1.19,-.08,.61),12,.27,.26,(1,.97,.91))
softbox('Blinds   |   far table',(1.4,4.2,2.9),215,2.5,2.25,(1,.68,.48),(-1.33,3.12,0))
sun=softbox('Warm shaft',(3,.36,2.5),2.55,1,1,(1,.75,.46))
sun.data.type='SUN'
sun.data.energy=3.45
sun.data.angle=.173
def flag(depth,width):
    bpy.ops.mesh.primitive_cube_add(size=2,location=(depth*.65,.30+depth*.75,2.1))
    o=link(bpy.context.object,lights)
    o.name='Window   |   slat'
    o.scale=(6,width/2,.015)
    o.rotation_euler.z=-.37
    o.visible_camera=o.visible_glossy=o.visible_diffuse=False
flag(1.05,.42)
flag(3.52,.44)
cam=bpy.data.cameras.new('Macro   |   pencil bridge')
camera=link(bpy.data.objects.new('Macro   |   pencil bridge',cam),lights)
S.camera=camera
target=Vector((-2.91,0,.595))
camera.location=target+Vector((-2.52,-2.90,1.34))
aim(camera,target)
cam.lens=50
cam.dof.use_dof=True
look=Vector((-2.53,-.06,1.01))
cam.dof.focus_distance=(look-camera.location).dot((target-camera.location).normalized())
cam.dof.aperture_fstop=.56
cam.dof.aperture_blades=9
if not draft:
    bpy.ops.object.select_all(action='DESELECT')
    bpy.data.texts.new('portrait.py').write((ROOT/'portrait.py').read_text(encoding='utf8'))
    for a in bpy.context.screen.areas:
        if a.type=='VIEW_3D':
            v=a.spaces.active
            v.region_3d.view_perspective='CAMERA'
            v.overlay.show_overlays=False
            v.shading.color_type='MATERIAL'
    S.render.filepath='//Portrait.png'
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Portrait.blend'),check_existing=False,compress=True)
bpy.ops.render.render(write_still=True)
