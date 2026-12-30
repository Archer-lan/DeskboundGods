"""Rebuild CH05 from the approved untextured Tripo GLB with Blender 5.3.

blender --background --factory-startup --python-exit-code 2 --python fit_ch05.py -- inspect
blender --background --factory-startup --python-exit-code 2 --python fit_ch05.py -- fit
"""
from pathlib import Path
import json
import math
import struct
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector
from mathutils.kdtree import KDTree


HERE = Path(__file__).resolve().parent
TASK = 'asset-a08e59808f2cb13c58051e3deaeb15'
RAW = HERE / 'CH05-raw.glb'
FIT = HERE / 'CH05-fit.glb'
H = 1.020
TARGET = 8000
scene = bpy.context.scene


def header(file):
    b = file.read_bytes()
    assert b[:4] == b'glTF' and len(b) == struct.unpack_from('<I', b, 8)[0]
    n = struct.unpack_from('<I', b, 12)[0]
    return json.loads(b[20:20 + n])


def write_report(name, data):
    (HERE / name).write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')


def coordinates(me):
    p = np.empty(len(me.vertices)*3, dtype=np.float32)
    me.vertices.foreach_get('co', p)
    return p.reshape((-1, 3)).astype('float64')


def bounds(me):
    p = coordinates(me)
    return {
        'vertices': len(me.vertices), 'triangles': len(me.loop_triangles),
        'minXYZ': p.min(0).round(7).tolist(), 'maxXYZ': p.max(0).round(7).tolist(),
        'sizeXYZ': np.ptp(p, axis=0).round(7).tolist(),
    }


def pick(o):
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o


def load():
    global scene
    source = header(RAW)
    assert TASK in source['nodes'][0]['name'], 'Unexpected source GLB'
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = 24
    scene.frame_start, scene.frame_end = 0, 24
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.import_scene.gltf(filepath=str(RAW))
    o, = [ob for ob in scene.objects if ob.type == 'MESH']
    pick(o)
    me = o.data
    raw = {
        'task': TASK, 'source': RAW.name, 'bytes': RAW.stat().st_size,
        'blender': bpy.app.version_string, 'extensions': source['extensionsRequired'],
        'glTFmeshes': len(source['meshes']), 'glTFmaterials': len(source.get('materials',[])),
        'glTFposition': source['accessors'][0], 'glTFtriangles': source['accessors'][2]['count']//3,
        'blenderBefore': bounds(me)
    }
    # The GLB's toes point +X. Blender -Y becomes +Z after glTF export.
    me.transform(Matrix.Rotation(-math.pi/2, 4, 'Z') @ o.matrix_world)
    o.matrix_world = Matrix.Identity(4)
    p = coordinates(me)
    k = H / np.ptp(p[:, 2])
    ankle_y = -.036
    offset = (0, -ankle_y, -p[:,2].min()*k)
    me.transform(Matrix.Translation(offset) @ Matrix.Scale(k, 4))
    me.update()
    o.name = 'CH05'
    me.name = 'CH05_Tripo'
    raw.update({'sourceFront': '+X', 'scale': k, 'blenderTranslation': offset,
                'blenderNormalized': bounds(me)})
    return o, raw


def preview(label, angle=0.0, pitch=0.0, ortho=1.135, aim=(0,0,.51), size=840):
    # Render a temporary orthographic camera, never part of the GLB or .blend.
    cam = bpy.data.cameras.new('Review')
    ob = bpy.data.objects.new('Review', cam)
    scene.collection.objects.link(ob)
    cam.type, cam.ortho_scale = 'ORTHO', ortho
    ob.location = Vector(aim)+Vector((math.sin(angle)*math.cos(pitch),-math.cos(angle)*math.cos(pitch),math.sin(pitch)))*3
    ob.rotation_euler = (Vector(aim)-ob.location).to_track_quat('-Z','Y').to_euler()
    scene.camera = ob
    scene.render.engine = 'BLENDER_WORKBENCH'
    scene.render.resolution_x = scene.render.resolution_y = size
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.render.film_transparent = True
    scene.view_settings.view_transform = 'Standard'
    sh = scene.display.shading
    sh.light, sh.color_type = 'STUDIO', 'MATERIAL'
    sh.show_cavity, sh.cavity_type = True, 'WORLD'
    scene.render.filepath = str(HERE / label)
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(ob, do_unlink=True)
    bpy.data.cameras.remove(cam)


def ramp(x,a,b):
    v = max(0.,min(1.,(x-a)/(b-a)))
    return v*v*(3-2*v)


def topology(me):
    bm = bmesh.new()
    bm.from_mesh(me)
    islands = []
    for v in bm.verts:
        if v.tag:
            continue
        stack = [v]
        v.tag = True
        count = 0
        while stack:
            a = stack.pop()
            count += 1
            for edge in a.link_edges:
                b = edge.other_vert(a)
                if not b.tag:
                    b.tag = True
                    stack.append(b)
        islands.append(count)
    result = {'islandsByVertexCount': sorted(islands, reverse=True),
              'nonManifoldEdges': sum(not e.is_manifold for e in bm.edges),
              'areaBelow1e-10': sum(f.calc_area()<1.e-10 for f in bm.faces)}
    bm.free()
    return result


def simplify(o):
    me = o.data
    pick(o)
    bm = bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=.000003)
    bmesh.ops.dissolve_degenerate(bm, edges=bm.edges[:], dist=.000003)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bm.to_mesh(me)
    bm.free()
    me.validate()
    me.update()
    keep = o.vertex_groups.new(name='Detail')
    # A light penalty protects small face marks, curls and joint loops.
    keep_ids = []
    for v in me.vertices:
        x,y,z = v.co
        x = abs(x)
        if (z>.665 and (x>.165 or y<-.124 and z<.869)) or (
            .534<z<.669 and (x>.321 or .18<x<.225)) or .178<z<.235:
            keep_ids.append(v.index)
    keep.add(list(range(len(me.vertices))),1.0,'REPLACE')
    keep.add(keep_ids,.72,'REPLACE')
    mod = o.modifiers.new('Simplify original surface','DECIMATE')
    mod.decimate_type = 'COLLAPSE'
    mod.ratio = min(TARGET/len(me.loop_triangles),1.)
    mod.vertex_group = keep.name
    mod.vertex_group_factor = .000005
    mod.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier=mod.name)
    o.vertex_groups.remove(o.vertex_groups['Detail'])
    me = o.data
    # Split long edges that span multiple paint regions around the eyes.
    # Also restore sampling for leg shading and deformed elbows.
    bm = bmesh.new()
    bm.from_mesh(me)
    split = []
    for e in bm.edges:
        x,y,z = e.verts[0].co.lerp(e.verts[1].co,.5)
        l = e.calc_length()
        if (l>.012 and y<-.108 and .791<z<.889 and .022<abs(x)<.088) or (
            l>.079 and .146<z<.401) or (l>.049 and abs(x)>.1 and .555<z<.668):
            split.append(e)
    bmesh.ops.subdivide_edges(bm,edges=split,cuts=1)
    bmesh.ops.triangulate(bm,faces=bm.faces[:])
    bm.to_mesh(me)
    bm.free()
    if me.has_custom_normals:
        bpy.ops.mesh.customdata_custom_splitnormals_clear()
    p = coordinates(me)
    k = H/np.ptp(p[:, 2])
    me.transform(Matrix.Scale(k, 4) @ Matrix.Translation((0,0,-p[:,2].min())))
    for f in me.polygons:
        f.use_smooth = True
    me.update()


COLORS = {
    'Skin': 'ffbd87', 'Hair': '693d2b', 'Eyes': '3a1c17', 'Mouth': '814028',
    'Ribbon': 'ec954f', 'Smock': '859fa7', 'Apron': 'f5e1be',
    'Trousers': '704636', 'Boots': '905b3f',
}


def linear(hex_value):
    def channel(i):
        s = int(hex_value[i:i+2],16)/255
        return s/12.92 if s<=.04045 else ((s+.055)/1.055)**2.4
    return tuple(channel(i) for i in (0,2,4))+(1.,)


def material_at(x,y,z):
    x = abs(x)
    if z<.146:
        return 'Boots'
    if z<.362 or z<.386 and y>-.070:
        return 'Trousers'
    if z<.515:
        if z>.485 or y<-.059+.15*(.46-z):
            return 'Apron'
        return 'Smock'
    if x>.248 and z<.668 and y<.086:
        return 'Skin' if x>.331 else 'Apron' if x>.283 else 'Smock'
    if z<.680 and y<.083:
        return 'Smock'
    if y>.078 and (x>.111 or z>.76):
        if x>.199 and abs((x-.234)*.78+(z-.72)*.33+(y-.183)*.54)<.0085:
            return 'Ribbon'
        return 'Hair'
    if y<-.126 and ((x-.052)/.014)**2 + ((z-.825)/.030)**2<1.0:
        return 'Eyes'
    if y<-.108 and (x/.016)**2 + ((z-.769)/.0054)**2<1:
        return 'Mouth'
    if ((x-.148)/.035)**2+((z-.776)/.037)**2<1 and -.042<y<.033:
        return 'Skin'
    hairline=.816+.130*max(0.,1-x/.16)**1.82
    if z>=hairline or z>.769 and x>.127 or y>.042 and z>.700 or y>.004 and z>.761:
        return 'Hair'
    return 'Skin'


def split_seams(me):
    # Cut color seams within existing triangles, preserving the decimated
    # surface. Shared edges get one cut vertex, including at a three-way join.
    verts = [v.co.copy() for v in me.vertices]
    labels = [material_at(*v) for v in verts]
    faces, shades, edges = [], [], {}
    def cut(i,j):
        key = min(i,j),max(i,j)
        if key not in edges:
            a,b = verts[i],verts[j]
            lo,hi = 0.,1.
            for _ in range(9):
                t = (lo+hi)*.5
                if material_at(*a.lerp(b,t)) == labels[i]:
                    lo = t
                else:
                    hi = t
            edges[key] = len(verts)
            verts.append(a.lerp(b,max(.045,min(.955,(lo+hi)*.5))))
        return edges[key]
    for f in me.polygons:
        indices = list(f.vertices)
        names = list(dict.fromkeys(labels[i] for i in indices))
        if len(names)==1:
            faces.append(indices)
            shades.append(names[0])
            continue
        if len(names)==3:
            middle = len(verts)
            verts.append(f.center.copy())
        for name in names:
            poly = []
            for i,j in zip(indices,indices[1:]+indices[:1]):
                if labels[i]==name:
                    poly.append(i)
                    if labels[j]!=name:
                        poly.append(cut(i,j))
                elif labels[j]==name:
                    poly.append(cut(i,j))
                elif len(names)==3:
                    poly.append(middle)
            for j in range(2,len(poly)):
                faces.append((poly[0],poly[j-1],poly[j]))
                shades.append(name)
    me.clear_geometry()
    me.from_pydata(verts,[],faces,shade_flat=False)
    me.update()
    return shades


def colors(o):
    me = o.data
    shades = split_seams(me)
    me.materials.clear()
    names = list(COLORS)
    for name,hex_value in COLORS.items():
        mat = bpy.data.materials.new('CH05_'+name)
        mat.diffuse_color = linear(hex_value)
        mat.roughness = .63 if name=='Eyes' else .85
        mat.use_nodes = True
        bsdf = mat.node_tree.nodes.get('Principled BSDF')
        bsdf.inputs['Base Color'].default_value = mat.diffuse_color
        bsdf.inputs['Roughness'].default_value = mat.roughness
        me.materials.append(mat)
    counts = dict.fromkeys(names,0)
    for f,name in zip(me.polygons,shades):
        f.material_index = names.index(name)
        counts[name] += 1
    me.update()
    return counts


def surface_normals(me):
    # Transfer the raw smooth shading around the trouser legs, where a
    # narrow strip under the apron otherwise shadows an entire long face.
    source = KDTree(len(me.vertices))
    normals = []
    for v in me.vertices:
        source.insert(v.co,v.index)
        normals.append(v.normal.copy())
    source.balance()
    def apply(dest):
        result = []
        for v in dest.vertices:
            p = v.co
            n = v.normal.copy()
            if .142<p.z<.38:
                nearby = source.find_n(p,5)
                n = sum((normals[i]/(.0007+d) for _,i,d in nearby),Vector()).normalized()
            result.append(n)
        dest.normals_split_custom_set_from_vertices(result)
        dest.update()
    return apply


SIDES = {'L':1,'R':-1}
# Positions for the companion WebGL fitting viewer. No production props are
# meshed here. Grip markers belong to the character, not the camera.
POSES = [
    dict(name='Bowl',prop='WK02a',center=[0,.510,.355],left=[.166,.476,.225]),
    dict(name='Sack',prop='WK05',center=[0,.521,.233],left=[.130,.448,.203]),
    dict(name='Push',prop='WK06',center=[0,.435,.205],left=[.185,.435,.205]),
]
# WK03 uses the trial dimensions in section 11.3.1 (width .80 H). The
# hands sit on the same rim, with the embossed base tipped toward +Z.
angle = math.radians(-148.)
rim = [.22,.19,math.sqrt(.4**2-.22**2)]
center = [0,.46,.564]
target = [rim[0],center[1]+rim[1]*math.cos(angle)-rim[2]*math.sin(angle),
          center[2]+rim[1]*math.sin(angle)+rim[2]*math.cos(angle)]
POSES.append(dict(name='Basket',prop='WK03',center=center,left=target,rotationX=angle,
                  localLeft=rim,localRight=[-rim[0],*rim[1:]],diameter=.8,height=.38))
for pose in POSES:
    pose.update(time=.9,right=[-pose['left'][0],*pose['left'][1:]])


def skeleton(o):
    arm = bpy.data.armatures.new('CH05_Rig')
    rig = bpy.data.objects.new(arm.name,arm)
    scene.collection.objects.link(rig)
    pick(rig)
    arm.display_type = 'STICK'
    bpy.ops.object.mode_set(mode='EDIT')
    def add(name,head,tail,parent=None):
        b = arm.edit_bones.new(name)
        b.head,b.tail = head,tail
        if parent:
            b.parent = arm.edit_bones[parent]
        return b
    add('Pelvis',(0,0,.309),(0,0,.413))
    add('Spine',(0,0,.413),(0,0,.662),'Pelvis')
    add('Head',(0,0,.662),(0,0,.95),'Spine')
    for side,s in SIDES.items():
        a,f,h = ['%s_%s'%(name,side) for name in ('Arm','Forearm','Hand')]
        add(a,(s*.086,0,.613),(s*.210,0,.613),'Spine')
        add(f,(s*.210,0,.613),(s*.331,0,.613),a)
        add(h,(s*.331,0,.613),(s*.455,0,.613),f)
        add('Grip_'+side,(s*.384,0,.613),(s*.384,-.021,.613),h)
        add('Thigh_'+side,(s*.066,0,.376),(s*.071,0,.232),'Pelvis')
        add('Shin_'+side,(s*.071,0,.232),(s*.074,0,.103),'Thigh_'+side)
        add('Foot_'+side,(s*.074,0,.103),(s*.074,-.121,.045),'Shin_'+side)
    bpy.ops.object.mode_set(mode='OBJECT')
    groups = {b.name:o.vertex_groups.new(name=b.name) for b in arm.bones if not b.name.startswith('Grip')}
    def set_weights(index,weights):
        total = sum(weights.values())
        for name,w in weights.items():
            if w>0:
                groups[name].add([index],w/total,'REPLACE')
    for v in o.data.vertices:
        x,y,z = v.co
        side = 'L' if x>0 else 'R'
        x = abs(x)
        if z>.661 and (y>.077 or z>.68):
            weights = {'Head':1.}
        elif z>.505:
            sleeve = ramp(x,.063,.13)*ramp(z,.518,.549)*(1-ramp(z,.672,.69))
            fore = ramp(x,.168,.246)
            hand = ramp(x,.287,.349)
            head = (1-sleeve)*ramp(z,.654,.688)
            weights = {'Arm_'+side:sleeve*(1-fore),'Forearm_'+side:sleeve*(fore-hand),
                       'Hand_'+side:sleeve*hand,'Spine':max(0.,1-sleeve-head),'Head':head}
        else:
            leg = 1-ramp(z,.312,.421)
            shin = 1-ramp(z,.179,.28)
            foot = 1-ramp(z,.077,.155)
            spine = ramp(z,.398,.50)
            weights = {'Thigh_'+side:leg*(1-shin),'Shin_'+side:leg*(shin-foot),
                       'Foot_'+side:leg*foot,'Pelvis':(1-leg)*(1-spine),'Spine':(1-leg)*spine}
        set_weights(v.index,weights)
    o.parent = rig
    mod = o.modifiers.new('CH05_Skin','ARMATURE')
    mod.object = rig
    rig.animation_data_create()
    return rig


def to_blender(point):
    x,y,z = point
    return Vector((x,-z,y))


def to_gltf(p):
    return [round(c,7) for c in (p.x,p.z,-p.y)]


def turn(axis,direction,normal,amount):
    # Roll each segment gradually so the underside of the T-pose hand
    # faces the object and only part of the twist reaches the upper sleeve.
    v = direction.normalized()
    q = axis.rotation_difference(v)
    current = q @ Vector((0,0,-1))
    desired = (normal - normal.dot(v)*v).normalized()
    roll = math.atan2(v.dot(current.cross(desired)),current.dot(desired))
    return Quaternion(v,roll*amount) @ q


def solve(rig,pose):
    rotations = {}
    for side,s in SIDES.items():
        a,f,h,g = [rig.data.bones[name+'_'+side] for name in ('Arm','Forearm','Hand','Grip')]
        top = a.head_local
        end = to_blender(pose['left' if s>0 else 'right'])
        u = a.length
        l = (g.head_local-f.head_local).length
        span = end-top
        d,v = span.length,span.normalized()
        assert abs(l-u) < d < l+u, ('Out of reach',pose['name'],d,l+u)
        pole = Vector((s*.54,.16,-1.))
        offset = (pole - pole.dot(v)*v).normalized()
        run = (d*d+u*u-l*l)/(2*d)
        elbow = top + v*run + offset*math.sqrt(max(0,u*u-run*run))
        axis = Vector((s,0,0))
        normal = {'Bowl':Vector((-s,-.33,.95)), 'Sack':Vector((-s,-.15,.41)),
                  'Basket':Vector((-s*.73,-.41,-.96)),
                  'Push':Vector((-s*.43,0,-1))}[pose['name']]
        upper = turn(axis,elbow-top,normal,.11)
        lower = turn(axis,end-elbow,normal,.54)
        hand = turn(axis,end-elbow,normal,1.)
        for bone,world,parent in [(a,upper,Quaternion()),(f,lower,upper),(h,hand,lower)]:
            rest = bone.matrix_local.to_quaternion()
            q = rest.inverted() @ parent.inverted() @ world @ rest
            if q.w<0:
                q.negate()
            rotations[bone.name] = q.normalized()
    return rotations


def key_action(rig,pose):
    ad = rig.animation_data
    act = bpy.data.actions.new(pose['name'])
    ad.action = act
    for name,q in solve(rig,pose).items():
        bone = rig.pose.bones[name]
        bone.rotation_mode='QUATERNION'
        for frame,value in [(0,Quaternion()),(18,q),(24,q)]:
            bone.rotation_quaternion = value
            bone.keyframe_insert(data_path='rotation_quaternion',frame=frame)
    scene.frame_set(21,subframe=.6)
    bpy.context.view_layer.update()
    err = {}
    for side,key in [('L','left'),('R','right')]:
        head = rig.pose.bones['Grip_'+side].head
        err[key] = round((head-to_blender(pose[key])).length,8)
        assert err[key]<1.e-5, (pose['name'],key,to_gltf(head),err[key])
    pose['gripErrorH'] = err
    print('Sample',pose)
    preview('CH05-'+pose['name']+'.png',.61,.21,size=660)
    ad.action=None
    tr = ad.nla_tracks.new()
    tr.name=pose['name']
    tr.strips.new(act.name,0,act).extrapolation='NOTHING'
    tr.mute=True


def export(o,rig):
    pick(rig)
    o.select_set(True)
    scene.frame_set(0)
    for b in rig.pose.bones:
        b.matrix_basis = Matrix.Identity(4)
    for track in rig.animation_data.nla_tracks:
        track.mute=False
    bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(filepath=str(FIT),export_format='GLB',check_existing=False,
        use_selection=True,export_yup=True,export_normals=True,export_texcoords=False,
        export_skins=True,export_rest_position_armature=True,export_leaf_bone=False,
        export_animations=True,export_animation_mode='NLA_TRACKS',
        export_force_sampling=True,export_frame_range=True,export_extras=True)
    info = header(FIT)
    clips = [a['name'] for a in info['animations']]
    print('GLB clips',clips)
    assert set(clips)=={p['name'] for p in POSES}
    names = [n.get('name') for n in info['nodes']]
    assert 'Grip_L' in names and 'Grip_R' in names
    for track in rig.animation_data.nla_tracks:
        track.mute=track.name!='Bowl'
    scene.frame_set(0)
    pick(o)
    for area in bpy.context.screen.areas:
        if area.type == 'VIEW_3D':
            space = area.spaces.active
            space.shading.type='SOLID'
            space.shading.color_type='MATERIAL'
            view = space.region_3d
            view.view_location=(0,0,.51)
            view.view_distance=1.27
            view.view_rotation=Quaternion((1,0,0),math.pi/2)
            view.view_perspective='ORTHO'
    bpy.context.view_layer.update()
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'CH05-fit.blend'))
    return {'clips':clips,'joints':len(info['skins'][0]['joints']),
            'materials':len(info['materials']),'bytes':FIT.stat().st_size,
            'triangles':sum(info['accessors'][p['indices']]['count']//3
                for mesh in info['meshes'] for p in mesh['primitives'])}


def fit(o):
    transfer = surface_normals(o.data)
    simplify(o)
    decimated = bounds(o.data)
    paint = colors(o)
    transfer(o.data)
    audit = {'task':TASK,'source':RAW.name,'output':FIT.name,
             'units':'H','front':'+Z','up':'+Y','poseTimeUnit':'seconds',
             'reference':'References/ArtSheets/Tpose/CH05-front.png',
             'propsEmbedded':False,'handedness':'Grip_L = +X, Grip_R = -X',
             'holdSeconds':[.75,1.0],'blenderActiveNla':'Bowl',
             'scope':'沿用原网格，压面后按色界切面并试绑。用同一骨架试装四组双手姿态，握点指掌心定位。未做独立手指、行走或布料解算，握点相合仍需配合实物复查穿插。',
             'decimatedBlender':decimated,'paintedBlender':bounds(o.data),
             'trianglesByMaterial':paint,'topology':topology(o.data),
             'poses':POSES,'bones':{'left':'Grip_L','right':'Grip_R'}}
    print('Final:',audit['paintedBlender'],audit['topology'])
    preview('CH05-fit-front.png')
    preview('CH05-fit-three.png',.8,.25)
    preview('CH05-fit-back.png',math.pi)
    rig = skeleton(o)
    for p in POSES:
        key_action(rig,p)
    audit['glb'] = export(o,rig)
    write_report('CH05-fit.json',audit)


def main(mode):
    o, raw = load()
    raw['topology'] = topology(o.data)
    write_report('CH05-raw.json',raw)
    if mode == 'inspect':
        preview('CH05-raw-front.png')
        preview('CH05-raw-side.png',math.pi/2)
        return
    assert mode == 'fit'
    fit(o)


if __name__ == '__main__':
    main(sys.argv[sys.argv.index('--')+1])
