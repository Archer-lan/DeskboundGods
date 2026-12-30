"""Optional A1 inspection image. Run in Blender with the same options as fit_pr03.py.
The two objects are copies in a transient scene. Nothing here writes a model.
"""
import bpy
import math
from pathlib import Path
from mathutils import Vector,Matrix
root=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
def import_file(name):
    old=set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(root/name))
    obj,=[o for o in bpy.data.objects if o not in old and o.type=='MESH']
    return obj
def mat(name, rgb):
    m=bpy.data.materials.new(name)
    if m.node_tree is None:m.use_nodes=True
    m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(*rgb,1.)
    m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.6
    return m

raw=import_file('PR03-raw.glb')
fit=import_file('PR03-fit.glb')
# Keep proportions and put the source directly behind the calibrated mesh.
size=8/raw.dimensions.y
raw.matrix_world=Matrix(((0,size,0,0),(0,0,size,1.36),(size,0,0,-min(v.co.x for v in raw.data.vertices)*size),(0,0,0,1)))
raw.data.materials.clear()
raw.data.materials.append(mat('Reference',(.62,.63,.65)))
fit.location.y=-1.36
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.002))
bpy.context.object.data.materials.append(mat('Warm paper',(.71,.676,.608)))
scene.world=bpy.data.worlds.new('Sky')
scene.world.color=(.50,.52,.56)
def pose(obj,eye,target):
    obj.location=eye
    obj.rotation_euler=(Vector(target)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
def softbox(eye,energy,radius,color):
    data=bpy.data.lights.new('Light','AREA')
    data.color=color
    data.energy=energy
    data.shape='DISK'
    data.size=radius
    obj=bpy.data.objects.new('Light',data)
    scene.collection.objects.link(obj)
    pose(obj,eye,(0,0,.35))
softbox((-3.3,-4.6,7.2),850,5.5,(1.,.918,.835))
softbox((3.7,2.8,5.2),475,4.3,(1.,.975,.94))
camera=bpy.data.cameras.new('Inspection')
camera.type='ORTHO'
camera.ortho_scale=9.59
obj=bpy.data.objects.new('Inspection',camera)
scene.collection.objects.link(obj)
scene.camera=obj
pose(obj,(2.55,-11,8.65),(0,0,.43))
scene.render.engine='CYCLES'
scene.cycles.samples=12
scene.cycles.max_bounces=3
scene.cycles.use_denoising=True
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.render.resolution_percentage=100
scene.render.resolution_x=1350
scene.render.resolution_y=724
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGB'
scene.render.filepath=str(root/'PR03-compare.png')
bpy.ops.render.render(write_still=True)

