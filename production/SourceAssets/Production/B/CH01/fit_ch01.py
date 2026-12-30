"""CH01. Rebuild from the original textured Tripo model, Blender 5.3.
blender --background --factory-startup --python-exit-code 2 --python fit_ch01.py -- inspect
blender --background --factory-startup --python-exit-code 2 --python fit_ch01.py -- fit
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
ORIGIN = json.loads((HERE/'origin.json').read_text(encoding='utf-8-sig'))
TASK = ORIGIN['taskId']
RAW = HERE / 'CH01-raw.glb'
FIT = HERE / 'CH01-fit.glb'
H = .84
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



def preview(label, angle=0.0, pitch=0.0, ortho=1.040, aim=(0,0,.42), size=664):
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
    sh.light, sh.color_type = 'STUDIO', 'TEXTURE'
    sh.studio_light = 'paint.sl'
    scene.view_settings.exposure = .20
    sh.show_cavity = False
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



def load():
    global scene
    source = header(RAW)
    from hashlib import sha256
    sha = sha256(RAW.read_bytes()).hexdigest()
    assert sha == ORIGIN['rawMetadata']['sha256']
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = 24
    scene.frame_start,scene.frame_end = 0,24
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.import_scene.gltf(filepath=str(RAW),merge_vertices=False)
    objs = [ob for ob in scene.objects if ob.type == 'MESH']
    pick(objs[0])
    if len(objs)>1:
        for ob in objs: ob.select_set(True)
        bpy.ops.object.join()
    o = objs[0]
    me = o.data
    raw = dict(task=TASK, source=RAW.name,sha256=sha, bytes=RAW.stat().st_size,
               blender=bpy.app.version_string, extensions=source.get('extensionsRequired',[]),
               glTFmeshes=len(source['meshes']), glTFmaterials=len(source.get('materials',[])),
               glTFtriangles=sum(source['accessors'][p['indices']]['count']//3 for mesh in source['meshes'] for p in mesh['primitives']),
               blenderBefore=bounds(me), images=[dict(name=i.name,size=list(i.size)) for i in bpy.data.images])
    me.transform(Matrix.Rotation(-math.pi/2,4,'Z') @ o.matrix_world)
    o.matrix_world = Matrix.Identity(4)
    p = coordinates(me)
    k = H / np.ptp(p[:,2])
    offset = [-(p[:,0].min()+p[:,0].max())*.5*k,0,-p[:,2].min()*k]
    me.transform(Matrix.Translation(offset) @ Matrix.Scale(k,4))
    me.update()
    o.name='CH01'
    me.name='CH01_Tripo'
    raw.update(sourceFront='+X',scale=k,blenderTranslation=offset,normalized=bounds(me))
    return o,raw



def simplify(o):
    me=o.data
    bm=bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.000003)
    bmesh.ops.dissolve_degenerate(bm,edges=bm.edges[:],dist=.000002)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bm.to_mesh(me)
    bm.free()
    me.validate()
    me.update()
    # Protect the little hands and the facial silhouette through reduction.
    keep=o.vertex_groups.new(name='Detail')
    keep.add(list(range(len(me.vertices))),1.0,'REPLACE')
    keep.add([v.index for v in me.vertices if
              (abs(v.co.x)>.248 and .373<v.co.z<.485) or
              (.497<v.co.z<.679 and v.co.y<-.119)],.72,'REPLACE')
    mod=o.modifiers.new('Keep original silhouette','DECIMATE')
    mod.decimate_type='COLLAPSE'
    mod.ratio=min(TARGET/len(me.loop_triangles),1.)
    mod.vertex_group=keep.name
    mod.vertex_group_factor=.000004
    mod.use_collapse_triangulate=True
    bpy.ops.object.modifier_apply(modifier=mod.name)
    o.vertex_groups.remove(o.vertex_groups['Detail'])
    me=o.data
    if me.has_custom_normals:
        bpy.ops.mesh.customdata_custom_splitnormals_clear()
    # When reducing this welded Tripo surface, collapse flips a narrow band
    # of faces at the folded cap. Reorient after the reduction as well.
    bm=bmesh.new()
    bm.from_mesh(me)
    pending=[max(bm.faces,key=lambda f:f.calc_center_median().z)]
    seen=set()
    while pending:
        f=pending.pop()
        if f in seen: continue
        seen.add(f)
        for e in list(f.edges):
            for g in list(e.link_faces):
                if g in seen: continue
                if not e.is_contiguous: g.normal_flip()
                pending.append(g)
    print('Faces',len(seen),len(bm.faces),'Bad edge count',sum(not e.is_contiguous for e in bm.edges))
    bad=[e for e in bm.edges if not e.is_contiguous]
    if bad:
        assert len(bad)==3 and max(e.calc_length() for e in bad)<.01
        near=list({v for e in bad for v in e.verts})
        bmesh.ops.pointmerge(bm,verts=near,merge_co=sum((v.co for v in near),Vector())/3)
    print('Bad edges after repair',sum(not e.is_contiguous for e in bm.edges))
    if bm.calc_volume(signed=True)<0:
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    bm.to_mesh(me)
    bm.free()
    p=coordinates(me)
    k=H/np.ptp(p[:,2])
    me.transform(Matrix.Scale(k,4) @ Matrix.Translation((0,0,-p[:,2].min())))
    for f in me.polygons:
        f.use_smooth=True
    me.update()




SIDES={'L':1,'R':-1}
def to_blender(point):
    x,y,z=point
    return Vector((x,-z,y))


def to_gltf(p):
    return [round(c,7) for c in (p.x,p.z,-p.y)]


def export(o,rig):
    pick(rig)
    o.select_set(True)
    scene.frame_set(0)
    for b in rig.pose.bones:
        b.matrix_basis=Matrix.Identity(4)
    for track in rig.animation_data.nla_tracks:
        track.mute=False
    bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(filepath=str(FIT),export_format='GLB',check_existing=False,
        use_selection=True,export_yup=True,export_normals=True,export_texcoords=True,
        export_skins=True,export_rest_position_armature=True,export_leaf_bone=False,
        export_animations=True,export_animation_mode='NLA_TRACKS',
        export_force_sampling=True,export_frame_range=True,export_extras=True,
        export_image_format='JPEG',export_jpeg_quality=93)
    info=header(FIT)
    names=[n.get('name') for n in info['nodes']]
    assert 'Grip_L' in names and 'Grip_R' in names
    for track in rig.animation_data.nla_tracks:
        track.mute=track.name!='Dish'
    scene.frame_set(0)
    pick(o)
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.shading.type='SOLID'
            space.shading.color_type='TEXTURE'
            view=space.region_3d
            view.view_location=(0,0,.42)
            view.view_distance=1.09
            view.view_rotation=Quaternion((1,0,0),math.pi/2)
            view.view_perspective='ORTHO'
    bpy.context.view_layer.update()
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'CH01-fit.blend'))
    return dict(clips=[a['name'] for a in info['animations']],joints=len(info['skins'][0]['joints']),
                materials=len(info['materials']),images=[i.get('mimeType') for i in info.get('images',[])],
                bytes=FIT.stat().st_size,triangles=sum(info['accessors'][p['indices']]['count']//3
                      for mesh in info['meshes'] for p in mesh['primitives']))



def source_copy(o):
    src=o.copy()
    src.data=o.data.copy()
    src.name='Reference'
    scene.collection.objects.link(src)
    return src


def bake(o,src):
    pick(o)
    me=o.data
    while me.uv_layers:
        me.uv_layers.remove(me.uv_layers[0])
    me.uv_layers.new(name='Clay coordinates')
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(63),island_margin=.0045,
                             area_weight=.2,correct_aspect=True,scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    img=bpy.data.images.new('CH01_Clay',width=1024,height=1024,alpha=False)
    img.colorspace_settings.name='sRGB'
    me.materials.clear()
    mat=bpy.data.materials.new('CH01_Clay')
    mat.use_nodes=True
    mat.roughness=.83
    tree=mat.node_tree
    base=tree.nodes.get('Principled BSDF')
    base.inputs['Roughness'].default_value=.83
    tex=tree.nodes.new('ShaderNodeTexImage')
    tex.location=(-500,300)
    tex.image=img
    tree.nodes.active=tex
    me.materials.append(mat)
    src.select_set(True)
    scene.render.engine='CYCLES'
    scene.cycles.device='CPU'
    scene.cycles.samples=1
    bpy.ops.object.bake(type='DIFFUSE',pass_filter={'COLOR'},use_selected_to_active=True,
        cage_extrusion=.008,max_ray_distance=.016,margin=5,use_clear=True)
    tree.links.new(tex.outputs['Color'],base.inputs['Base Color'])
    img.file_format='PNG'
    img.pack()
    bpy.data.objects.remove(src,do_unlink=True)
    pick(o)
    return dict(name=mat.name,source='UV color transferred from full resolution Tripo mesh',
                albedo=list(img.size),cage=.008)




def color_masks(src):
    # Repair neutral gray / orange patches on the original UV seams. Bake
    # these masks through Blender together with the original albedo.
    me=src.data
    attrs=me.color_attributes.new(name='Cuff and shoe repairs',type='FLOAT_COLOR',domain='POINT')
    for v in me.vertices:
        x,y,z=v.co
        x=abs(x)
        rgb,alpha=(0.,0.,0.),0.
        if z<.139:
            rgb,alpha=(.171,.062,.032),.98*(1-ramp(z,.117,.137))
        elif .185<z<.278:
            rgb,alpha=(.168,.062,.033),.72*ramp(z,.185,.21)*(1-ramp(z,.245,.278))
        elif x>.091 and .312<z<.39 and x<.133:
            rgb=(.155,.122,.082)
            alpha=.995*ramp(z,.312,.341)*(1-ramp(z,.38,.39))*ramp(x,.097,.108)
        elif x>.097 and .355<=z<.486:
            edge=ramp(x,.105,.145)
            blend=ramp(x,.258,.271)
            rgb=tuple(a+(b-a)*blend for a,b in zip((.899,.663,.465),(.999,.479,.249)))
            alpha=edge*.997
        elif z>.543 and x>.176 and x==v.co.x:
            rgb,alpha=(.935,.325,.015),.999*ramp(x,.176,.198)
        attrs.data[v.index].color=(*rgb,alpha)
    for mat in me.materials:
        tree=mat.node_tree
        bs=next(n for n in tree.nodes if n.type=='BSDF_PRINCIPLED')
        vc=tree.nodes.new('ShaderNodeVertexColor')
        vc.layer_name=attrs.name
        mix=tree.nodes.new('ShaderNodeMixRGB')
        tree.links.new(bs.inputs['Base Color'].links[0].from_socket,mix.inputs[1])
        tree.links.new(vc.outputs['Color'],mix.inputs[2])
        tree.links.new(vc.outputs['Alpha'],mix.inputs[0])
        tree.links.new(mix.outputs[0],bs.inputs['Base Color'])


def align(o):
    p=coordinates(o.data)
    soles=p[p[:,2]<.010]
    dx,dy=-(soles.min(0)+soles.max(0))[:2]*.5
    shift=Vector((dx,dy,0))
    for v in o.data.vertices:
        v.co+=shift
        v.co.z*=ramp(v.co.z,.0038,.017)
    o.data.update()
    return shift


def skeleton(o,shift):
    arm=bpy.data.armatures.new('CH01_Rig')
    rig=bpy.data.objects.new(arm.name,arm)
    scene.collection.objects.link(rig)
    pick(rig)
    arm.display_type='STICK'
    rig['bareHeightH']=.76
    rig['hatHeightH']=.84
    rig['task']=TASK
    bpy.ops.object.mode_set(mode='EDIT')
    def add(name,head,tail,parent=None):
        b=arm.edit_bones.new(name)
        b.head,b.tail=Vector(head)+shift,Vector(tail)+shift
        if parent: b.parent=arm.edit_bones[parent]
    add('Pelvis',(0,-.056,.220),(0,-.055,.316))
    add('Spine',(0,-.055,.316),(0,-.051,.481),'Pelvis')
    add('Head',(0,-.051,.481),(0,.009,.760),'Spine')
    for side,s in SIDES.items():
        a,f,h=['%s_%s'%(name,side) for name in ('Arm','Forearm','Hand')]
        add(a,(s*.088,-.051,.433),(s*.174,-.051,.433),'Spine')
        add(f,(s*.174,-.051,.433),(s*.262,-.051,.433),a)
        add(h,(s*.262,-.051,.433),(s*.316,-.051,.433),f)
        add('Grip_'+side,(s*.305,-.051,.433),(s*.305,-.072,.433),h)
        add('Fingers_'+side,(s*.316,-.051,.433),(s*.377,-.051,.433),h)
        add('Thumb_'+side,(s*.281,-.076,.430),(s*.320,-.104,.428),h)
        add('Thigh_'+side,(s*.067,-.056,.246),(s*.071,-.065,.166),'Pelvis')
        add('Shin_'+side,(s*.071,-.065,.166),(s*.074,-.063,.079),'Thigh_'+side)
        add('Foot_'+side,(s*.074,-.063,.079),(s*.074,-.161,.046),'Shin_'+side)
    bpy.ops.object.mode_set(mode='OBJECT')
    groups={b.name:o.vertex_groups.new(name=b.name) for b in arm.bones if not b.name.startswith('Grip')}
    for v in o.data.vertices:
        x,y,z=v.co-shift
        side='L' if x>0 else 'R'
        x=abs(x)
        if z>.50:
            weights={'Head':1.}
        elif z>.353:
            armwt=ramp(x,.063,.116)*ramp(z,.368,.396)*(1-ramp(z,.469,.49))
            fore=ramp(x,.126,.219)
            hand=ramp(x,.233,.274)
            fingers=ramp(x,.299,.343)
            thumb=ramp(-y,.071,.091)*ramp(x,.268,.296)*(1-ramp(x,.327,.345))
            head=(1-armwt)*ramp(z,.466,.495)
            weights={'Arm_'+side:armwt*(1-fore),'Forearm_'+side:armwt*(fore-hand),
                     'Hand_'+side:armwt*hand*(1-fingers)*(1-thumb),
                     'Fingers_'+side:armwt*hand*fingers*(1-thumb),
                     'Thumb_'+side:armwt*hand*thumb,
                     'Spine':1-armwt-head,'Head':head}
        else:
            leg=1-ramp(z,.202,.279)
            shin=1-ramp(z,.136,.198)
            foot=1-ramp(z,.069,.122)
            spine=ramp(z,.258,.353)
            weights={'Thigh_'+side:leg*(1-shin),'Shin_'+side:leg*(shin-foot),
                     'Foot_'+side:leg*foot,'Pelvis':(1-leg)*(1-spine),'Spine':(1-leg)*spine}
        use=sorted(((w,n) for n,w in weights.items() if w>1e-6),reverse=True)[:4]
        total=sum(w for w,n in use)
        for w,n in use:
            groups[n].add([v.index],w/total,'REPLACE')
    o.parent=rig
    mod=o.modifiers.new('CH01_Skin','ARMATURE')
    mod.object=rig
    rig.animation_data_create()
    return rig


def turn(axis,direction,normal,amount):
    # Roll each segment gradually so the underside of the T-pose hand
    # faces the object and only part of the twist reaches the upper sleeve.
    v = direction.normalized()
    q = axis.rotation_difference(v)
    current = q @ Vector((0,0,-1))
    desired = (normal - normal.dot(v)*v).normalized()
    roll = math.atan2(v.dot(current.cross(desired)),current.dot(desired))
    return Quaternion(v,roll*amount) @ q


def solve(rig,tap,frame):
    rotations={}
    for side,s in SIDES.items():
        a,f,h,g,fd,th=[rig.data.bones[name+'_'+side] for name in
                        ('Arm','Forearm','Hand','Grip','Fingers','Thumb')]
        tapping=tap and s<0
        if tapping:
            hit=.5-.5*math.cos(frame*math.pi/6)
            end=to_blender((s*(.183-.026*hit),.519-.01572*hit,.076+.012*hit))
            roll=0
            angle=-.118+.335*hit
            flex=.14*hit
        else:
            end=to_blender((s*.153,.36145 if s>0 else .36018,.093))
            roll=-math.pi*.28
            angle=.062
            flex=-.087
        top=a.head_local
        u,l=a.length,f.length
        span=end-top
        d,v=span.length,span.normalized()
        assert abs(l-u)<d<l+u,(side,d,l+u)
        pole=Vector((s*.82,.075,-1.))
        offset=(pole-pole.dot(v)*v).normalized()
        run=(d*d+u*u-l*l)/(2*d)
        elbow=top+v*run+offset*math.sqrt(max(0,u*u-run*run))
        axis=Vector((s,0,0))
        wr=Quaternion((1,0,0),angle) @ Quaternion((0,0,1),-s*math.pi/2) @ Quaternion((1,0,0),roll)
        normal=wr @ Vector((0,0,-1))
        upper=turn(axis,elbow-top,normal,.19)
        lower=turn(axis,end-elbow,normal,.52)
        fingers=Quaternion((1,0,0),flex) @ wr
        thumb=Quaternion((1,0,0),-.067 if tapping else -.125) @ wr
        for bone,world,parent in [(a,upper,Quaternion()),(f,lower,upper),(h,wr,lower),
                                   (fd,fingers,wr),(th,thumb,wr)]:
            rest=bone.matrix_local.to_quaternion()
            q=rest.inverted() @ parent.inverted() @ world @ rest
            if q.w<0:
                q.negate()
            rotations[bone.name]=q.normalized()
    return rotations


def preview_plate(center):
    # RT01 is only a size fixture. No prop is exported as part of CH01.
    objs=[]
    for y,r,t,c in [(0,.425,0,(.999,.916,.715)),(.041,.357,.035,(.014,.119,.467)),
                    (.04,.402,.023,(1,.969,.875)),(-.042,.206,.018,(.75,.65,.45))]:
        loc=to_blender(center)+Vector((0,0,y))
        if t:
            bpy.ops.mesh.primitive_torus_add(major_segments=48,minor_segments=10,
                major_radius=r,minor_radius=t,location=loc)
        else:
            bpy.ops.mesh.primitive_cone_add(vertices=36,radius1=.318,radius2=r,depth=.076,location=loc)
        ob=bpy.context.object
        m=bpy.data.materials.new('RT01 fixture')
        m.diffuse_color=(*c,1)
        ob.data.materials.append(m)
        for f in ob.data.polygons: f.use_smooth=t!=0
        objs.append(ob)
    return objs


def key_action(rig,pose):
    ad=rig.animation_data
    act=bpy.data.actions.new(pose['name'])
    ad.action=act
    tap=pose['name']=='Tap'
    for frame in (range(25) if tap else [0,24]):
        for name,q in solve(rig,tap,frame).items():
            b=rig.pose.bones[name]
            b.rotation_mode='QUATERNION'
            b.rotation_quaternion=q
            b.keyframe_insert(data_path='rotation_quaternion',frame=frame)
    scene.frame_set(6)
    bpy.context.view_layer.update()
    pose['sampleGrips']={side:to_gltf(rig.pose.bones['Grip_'+side].head) for side in SIDES}
    objs=preview_plate(pose['center'])
    preview('CH01-'+pose['name']+'.png',-1.1,.29,ortho=1.375,aim=(0,-.328,.414),size=740)
    for ob in objs:
        bpy.data.objects.remove(ob,do_unlink=True)
    ad.action=None
    tr=ad.nla_tracks.new()
    tr.name=pose['name']
    tr.strips.new(act.name,0,act).extrapolation='NOTHING'
    tr.mute=True


def fit(o,raw):
    src=source_copy(o)
    simplify(o)
    color_masks(src)
    material=bake(o,src)
    offset=align(o)
    info=dict(source=RAW.name,raw=raw,topology=topology(o.data),geometry=bounds(o.data),
              soleShift=list(offset),world='GLB +Y up, +Z forward, origin between boot soles',
              heightH=.84,bareHeadMarkerH=.76,
              bareHeadNote='帽子和头部为原始一体网格，Head 骨尾为不含帽的设计标高。',
              material=material)
    for label,angle in [('front',0),('side',math.pi/2),('back',math.pi)]:
        preview('CH01-fit-'+label+'.png',angle)
    rig=skeleton(o,offset)
    info['bones']={b.name:dict(head=to_gltf(b.head_local),tail=to_gltf(b.tail_local))
                   for b in rig.data.bones}
    poses=info['poses']=[dict(name=n,center=[0,.393,.526],sampleSecond=.25,
                          strikes=[.25,.75] if n=='Tap' else []) for n in ['Dish','Tap']]
    for pose in poses: key_action(rig,pose)
    bpy.data.orphans_purge(do_recursive=True)
    info['glb']=export(o,rig)
    write_report('CH01-fit.json',info)
    print('GLB',info['glb'])


def main(mode):
    o,raw=load()
    p=coordinates(o.data)
    if mode=='inspect':
        print(raw)
        raw['slices']=[]
        for h in range(0,840,20):
            cut=p[(p[:,2]>=h*.001)&(p[:,2]<(h+20)*.001)]
            if len(cut):
                a=cut[:,:2].min(0);b=cut[:,:2].max(0)
                raw['slices'].append([h,np.round([a[0],b[0],a[1],b[1]],5).tolist()])
        write_report('CH01-inspect.json',raw)
        preview('CH01-raw-front.png')
        preview('CH01-raw-side.png',math.pi/2)
        preview('CH01-raw-back.png',math.pi)
        return
    assert mode=='fit'
    fit(o,raw)


if __name__=='__main__':
    main(sys.argv[sys.argv.index('--')+1])
