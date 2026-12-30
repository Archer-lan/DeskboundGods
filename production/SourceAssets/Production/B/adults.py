"""Deskbound Gods / batch B. Adapted from SampleA/CH05/fit_ch05.py.

blender --background --factory-startup --python-exit-code 2 --python adults.py -- inspect CH02
blender --background --factory-startup --python-exit-code 2 --python adults.py -- fit CH02 CH03 CH04 CH06
node adultCheck.mjs CH02 CH03 CH04 CH06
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

from hashlib import sha256

ROOT = Path(__file__).resolve().parent
SHEETS = ROOT.parents[2]/'References'/'ArtSheets'
SPECS = {a['id']:a for a in json.loads((SHEETS/'Manifest.json').read_text(encoding='utf8'))['characters']}
SUPPORTED = ('CH02','CH03','CH04','CH06')
SIDES = {'L':1,'R':-1}
TARGET = 8680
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



def preview(label, angle=0.0, pitch=0.0, ortho=None, aim=None, size=640):
    # Render a temporary orthographic camera, never part of the GLB or .blend.
    cam = bpy.data.cameras.new('Review')
    ob = bpy.data.objects.new('Review', cam)
    scene.collection.objects.link(ob)
    cam.type, cam.ortho_scale = 'ORTHO', ortho or max(H, WIDTH)*1.12
    aim = aim or (0,0,H*.5)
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
    sh.show_cavity = False
    sh.show_specular_highlight = False
    scene.view_settings.exposure=.78
    scene.render.filepath = str(HERE / (ID+"-"+label+".png"))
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



def normalize(me):
    # Centre on the shins just over the boots. The back seam of the hat
    # and the unequal cloth tails must not offset a standing character.
    p=coordinates(me)
    scale=H/np.ptp(p[:,2])
    p[:,2]-=p[:,2].min()
    p*=scale
    ankle=p[(p[:,2]>.163)&(p[:,2]<.203)]
    centre=np.array([.5*(ankle[:,i].min()+ankle[:,i].max()) for i in (0,1)])
    p[:,:2]-=centre
    me.vertices.foreach_set('co',p.astype('float32').ravel())
    me.update()
    return dict(scale=scale,ankleOffset=centre.tolist())


def load():
    global scene,WIDTH
    meta=json.loads((HERE/'origin.json').read_text(encoding='utf-8-sig'))
    source=header(RAW)
    digest=sha256(RAW.read_bytes()).hexdigest()
    assert meta['id']==ID and meta.get('rawMetadata',{}).get('sha256',digest)==digest
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene=bpy.context.scene
    scene.render.fps=24
    scene.frame_start,scene.frame_end=0,24
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.preferences.filepaths.file_preview_type='NONE'
    bpy.ops.import_scene.gltf(filepath=str(RAW),merge_vertices=False)
    meshes=[obj for obj in scene.objects if obj.type=='MESH']
    o=meshes[0]
    pick(o)
    if len(meshes)>1:
        for obj in meshes: obj.select_set(True)
        bpy.ops.object.join()
    me=o.data
    report=dict(id=ID,task=meta['taskId'],source=RAW.name,sha256=digest,bytes=RAW.stat().st_size,
        blender=bpy.app.version_string,extensions=source.get('extensionsRequired',[]),
        glTFmeshes=len(source['meshes']),glTFmaterials=len(source.get('materials',[])),
        glTFtriangles=sum(source['accessors'][p['indices']]['count']//3 for mesh in source['meshes'] for p in mesh['primitives']),
        blenderBefore=bounds(me),images=[])
    # Tripo's native front points +X. Blender -Y exports as glTF +Z.
    me.transform(Matrix.Rotation(-math.pi/2,4,'Z') @ o.matrix_world)
    o.parent=None
    o.matrix_world=Matrix.Identity(4)
    o.name=ID
    me.name=ID+'_Tripo'
    for i,m in enumerate(me.materials):
        m.name=ID+'_Clay'+(str(i) if i else '')
        tex=next(node for node in m.node_tree.nodes if node.type=='TEX_IMAGE' and node.image)
        m.node_tree.nodes.active=tex
        img=tex.image
        report['images'].append(dict(name=img.name,size=list(img.size)))
        if not img.packed_file: img.pack()
    report.update(sourceFront='+X',calibration=normalize(me),normalized=bounds(me))
    WIDTH=report['normalized']['sizeXYZ'][0]
    assert WIDTH>report['normalized']['sizeXYZ'][1]
    return o,report


def anatomy(me):
    p=coordinates(me)
    # Bilateral medians at the sleeve, just beyond the shoulder. Avoid
    # any hair or hats which project over the arms in a front view.
    arms=p[(abs(p[:,0])>.19)&(abs(p[:,0])<.32)&(p[:,2]>.43)&(p[:,2]<.697)]
    z0=.5*(np.percentile(arms[:,2],3)+np.percentile(arms[:,2],97))
    near=p[(abs(p[:,0])>.17)&(abs(p[:,2]-z0)<.09)]
    span=np.mean([max(near[:,0]),-min(near[:,0])])
    foot=p[(p[:,2]>.086)&(p[:,2]<.121)]
    ankle=.5*(np.percentile(abs(foot[:,0]),4)+np.percentile(abs(foot[:,0]),96))
    return dict(armZ=round(z0,5),armY=round(np.median(arms[:,1]),5),
        span=round(float(span),5),foot=round(ankle,5))



# The pulled-down sides of a cap or a beard are part of the head. Influence
# boundaries here follow the actual models, rather than scaling CH05's rig.
# shoulder half-span, wrist fraction, hip, ankle, neck, inside of sleeve.
GUIDES={
    'CH02':(.103,.688,.392,.101,.691,.103),
    'CH03':(.098,.695,.376,.099,.666,.096),
    'CH04':(.110,.705,.367,.099,.653,.105),
    'CH06':(.091,.690,.388,.102,.665,.091),
}
CLIPS={'CH02':'Offer','CH03':'Push','CH04':'Measure','CH06':'Pass'}


def simplify(o):
    pick(o)
    me=o.data
    bm=bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=.000002)
    bmesh.ops.dissolve_degenerate(bm,edges=bm.edges[:],dist=.000002)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bm.to_mesh(me)
    bm.free()
    me.validate()
    me.update()
    # Keep seam UVs on the face corners, not on separate skeletal vertices.
    if me.has_custom_normals:bpy.ops.mesh.customdata_custom_splitnormals_clear()
    detail=o.vertex_groups.new(name='Facial details')
    detail.add(list(range(len(me.vertices))),1.,'REPLACE')
    detail.add([v.index for v in me.vertices if
                (abs(v.co.x)>.315 and .46<v.co.z<.685) or
                (.686<v.co.z<.91 and v.co.y<-.125)],.78,'REPLACE')
    mod=o.modifiers.new('Reduce original surface','DECIMATE')
    mod.ratio=min(TARGET/len(me.loop_triangles),1.)
    mod.vertex_group=detail.name
    mod.vertex_group_factor=.000004
    mod.use_collapse_triangulate=True
    bpy.ops.object.modifier_apply(modifier=mod.name)
    o.vertex_groups.remove(o.vertex_groups['Facial details'])
    me=o.data
    assert me.uv_layers.active
    for p in me.polygons:p.use_smooth=True
    normalize(me)
    # Level just the little rounded soles, never move the whole leg.
    p=coordinates(me)
    correction={}
    for side,s in SIDES.items():
        boot=(p[:,0]*s>0)&(p[:,2]<.086)
        dy=float(p[boot,2].min())
        correction[side]=dy
        for i in np.flatnonzero(boot):
            z=p[i,2]
            t=z-dy*(1-ramp(z,.024,.081))
            p[i,2]=max(0.,t*ramp(t,.002,.009))
    me.vertices.foreach_set('co',p.astype('float32').ravel())
    me.update()
    return correction


def clean_material(o):
    """Repair missing neutral fill on a material copy. Keep source bytes and UVs."""
    me=o.data
    mat=me.materials[0]
    tex=next(n for n in mat.node_tree.nodes if n.type=='TEX_IMAGE' and n.image)
    src=tex.image
    src.use_fake_user=True
    width,height=src.size
    pixels=np.empty(width*height*4,dtype='float32')
    src.pixels.foreach_get(pixels)
    rgb=pixels.reshape(height,width,4)[:,:,:3]
    r,g,b=np.moveaxis(rgb,-1,0)
    neutral=(np.ptp(rgb,axis=2)<.134)&(r>.398)&(r<.662)
    # Anchors in the actual UV islands limit the red correction to the
    # driver's blue sleeves and reserve the grey ribbon on the neighbour.
    vid=np.empty(len(me.loops),dtype='int32')
    me.loops.foreach_get('vertex_index',vid)
    x,y,z=coordinates(me)[vid].T
    uv=np.empty(len(me.loops)*2,dtype='float32')
    me.uv_layers.active.uv.foreach_get('vector',uv)
    u,v=(uv.reshape(-1,2)*np.array([width-1,height-1])).round().astype(int).T
    def mask(condition):
        zone=np.zeros((height,width),dtype=bool)
        zone[v[condition],u[condition]]=True
        for d in (1,2,4,7):
            for axis in (0,1):
                zone|=np.roll(zone,d,axis)|np.roll(zone,-d,axis)
        return zone
    if ID=='CH06':neutral&=~mask(z>.92)
    red=np.zeros_like(neutral)
    if ID=='CH03':
        sleeve=mask((abs(x)>.154)&(abs(x)<.278)&(z>.525)&(z<.688))
        cuff=mask((abs(x)>.281)&(abs(x)<.356)&(z>.525)&(z<.688))
        red=(sleeve|cuff)&(r>1.36*b)&(r>g*1.78)
        rgb[red]=np.array([.214,.195,.305])
        rgb[red&cuff]=np.array([.938,.669,.45])
        fray=cuff&(r>.448)&(b>.257)&(r-g<.146)
        rgb[fray]=np.array([.946,.701,.488])
        neutral&=~fray
    if ID=='CH04':
        sleeve=mask((abs(x)>.151)&(abs(x)<.291)&(z>.525)&(z<.688))
        fray=sleeve&(r>.445)&(b>.206)&(r-g<.182)
        rgb[fray]=np.median(rgb[sleeve&(r>.616)&(r>1.89*g)],axis=0)
        neutral&=~fray
    # The common Tripo dropout is blue-grey on the backs of hands and
    # toe caps. The remedy samples the same model's surrounding albedo.
    hand=mask((abs(x)>.342)&(z>.518)&(z<.699))
    feet=mask(z<.116)
    sample=rgb[hand&(r>.874)&(g>.49)&(g<.704)&(b<.471)]
    skin=np.median(sample,axis=0)
    boot=np.median(rgb[feet&(r>.32)&(r>g*1.50)],axis=0)
    handSpot=hand&((r-g<.21)|(r<.79))&(b>.193)
    footSpot=feet&((r-g<.115)|(b>.24))&(g>.26)
    rgb[handSpot]=skin
    rgb[footSpot]=boot
    neutral&=~(handSpot|footSpot)
    patch=neutral.copy()
    for _ in range(3):
        patch|=np.roll(patch,1,0)|np.roll(patch,-1,0)|np.roll(patch,1,1)|np.roll(patch,-1,1)
    count=int(patch.sum())
    rows,cols=np.where(patch)
    while len(rows):
        weight=np.zeros(len(rows),dtype='float32')
        sums=np.zeros((len(rows),3),dtype='float32')
        for dx,dy in ((0,-1),(0,1),(-1,0),(1,0)):
            j=(rows+dy)%height
            i=(cols+dx)%width
            good=~patch[j,i]
            weight+=good
            sums+=rgb[j,i]*good[:,None]
        hit=weight>0
        assert hit.any()
        rgb[rows[hit],cols[hit]]=sums[hit]/weight[hit,None]
        patch[rows[hit],cols[hit]]=False
        rows,cols=rows[~hit],cols[~hit]
    duplicate=bpy.data.images.new(ID+'_Albedo',width,height,alpha=False,float_buffer=False)
    duplicate.colorspace_settings.name=src.colorspace_settings.name
    duplicate.pixels.foreach_set(pixels)
    duplicate.update()
    duplicate.file_format='PNG'
    duplicate.pack()
    tex.image=duplicate
    return dict(original=src.name,edited=duplicate.name,neutralArea=count,
                sleeveRedArea=int(red.sum()),handArea=int(handSpot.sum()),bootArea=int(footSpot.sum()),totalTexels=width*height)


def skeleton(o,j):
    shoulder,wristFrac,hip,ankle,neck,soft=GUIDES[ID]
    z0,y0,span,foot=[float(j[k]) for k in ['armZ','armY','span','foot']]
    wrist=span*wristFrac
    elbow=(wrist+shoulder)*.50
    palm=wrist+.412*(span-wrist)
    knee=(hip+ankle)*.49
    j.update(shoulder=shoulder,elbow=elbow,wrist=wrist,grip=palm,hip=hip,ankle=ankle,neck=neck,knee=knee)
    arm=bpy.data.armatures.new(ID+'_Rig')
    rig=bpy.data.objects.new(arm.name,arm)
    scene.collection.objects.link(rig)
    pick(rig)
    arm.display_type='STICK'
    bpy.ops.object.mode_set(mode='EDIT')
    def add(name,head,tail,parent=None):
        b=arm.edit_bones.new(name)
        b.head,b.tail=head,tail
        if parent:b.parent=arm.edit_bones[parent]
    add('Pelvis',(0,0,hip-.065),(0,0,hip+.055))
    add('Spine',(0,0,hip+.055),(0,y0*.5,neck),'Pelvis')
    add('Head',(0,y0*.5,neck),(0,0,float(SPEC['body'])),'Spine')
    for side,s in SIDES.items():
        a,f,h,g,t,b,l=[n+'_'+side for n in ('Arm','Forearm','Hand','Grip','Thigh','Shin','Foot')]
        point=lambda r:(s*r,y0,z0)
        add(a,point(shoulder),point(elbow),'Spine')
        add(f,point(elbow),point(wrist),a)
        add(h,point(wrist),point(span),f)
        add(g,point(palm),(s*palm,y0-.022,z0),h)
        add(t,(s*foot*.83,0,hip),(s*foot*.93,0,knee),'Pelvis')
        add(b,(s*foot*.93,0,knee),(s*foot,0,ankle),t)
        add(l,(s*foot,0,ankle),(s*foot,-.122,.045),b)
    bpy.ops.object.mode_set(mode='OBJECT')
    groups={b.name:o.vertex_groups.new(name=b.name) for b in arm.bones if not b.name.startswith('Grip')}
    labels=[]
    for v in o.data.vertices:
        x,y,z=v.co
        side='L' if x>0 else 'R'
        x=abs(x)
        if z>z0-.106:
            outer=ramp(x,.120,.177)
            sleeve=ramp(x,soft-.046,soft+.046)*(1-ramp(abs(z-z0),.059+outer*.021,.098))
            sleeve*=1-ramp(abs(y-y0),.068,.114)*(1-outer)
            fore=ramp(x,elbow-.050,elbow+.048)
            hand=ramp(x,wrist-.041,wrist+.024)
            head=ramp(z,neck-.023,neck+.030)
            if ID=='CH04' and y<-.085:
                beard=ramp(-y,.087,.126)*ramp(z,.49,.61)*(1-ramp(x,.123,.177))
                head=max(head,beard)
                sleeve*=1-beard
            weights={'Arm_'+side:sleeve*(1-fore),'Forearm_'+side:sleeve*(fore-hand),
                     'Hand_'+side:sleeve*hand,'Spine':(1-sleeve)*(1-head),'Head':(1-sleeve)*head}
        else:
            leg=1-ramp(z,hip-.074,hip+.024)
            shin=1-ramp(z,knee-.049,knee+.054)
            boot=1-ramp(z,ankle-.030,ankle+.061)
            spine=ramp(z,hip+.012,hip+.104)
            weights={'Thigh_'+side:leg*(1-shin),'Shin_'+side:leg*(shin-boot),
                     'Foot_'+side:leg*boot,'Pelvis':(1-leg)*(1-spine),'Spine':(1-leg)*spine}
        labels.append([weights.get(name,0.) for name in groups])
    # Smooth over mesh connectivity around the shoulder seams, then
    # renormalise the four strongest influences for a single web skin.
    a=np.array(labels)
    links=np.array([tuple(e.vertices) for e in o.data.edges])
    i,k=np.vstack([links,links[:,::-1]]).T
    p=coordinates(o.data)
    scale=1/(.006+np.linalg.norm(p[i]-p[k],axis=1))**2
    degree=np.maximum(1.,np.bincount(i,weights=scale,minlength=len(a)))
    for _ in range(3):
        smooth=np.zeros_like(a)
        np.add.at(smooth,i,a[k]*scale[:,None])
        a=.44*a+.56*smooth/degree[:,None]
    names=list(groups)
    for n,row in enumerate(a):
        keep=np.argsort(-row)[:4]
        total=row[keep].sum()
        for index in keep:
            if row[index]>0:groups[names[index]].add([n],float(row[index]/total),'REPLACE')
    o.parent=rig
    mod=o.modifiers.new(ID+'_Skin','ARMATURE')
    mod.object=rig
    rig.animation_data_create()
    return rig


def to_gltf(p):
    return [round(float(c),7) for c in (p.x,p.z,-p.y)]


def joint(a,b,u,l,pole):
    axis=(b-a).normalized()
    d=(b-a).length
    t=(d*d+u*u-l*l)/(2*d)
    side=(pole-axis.dot(pole)*axis).normalized()
    return a+axis*t+side*math.sqrt(max(0.,u*u-t*t))


def solve(rig,clip,t):
    bones=rig.data.bones
    rest=lambda name:bones[name].head_local.copy()
    pose=rig.pose.bones
    world={}
    def set_rotation(name,q):
        b=bones[name]
        prev=world[b.parent.name] if b.parent else Quaternion()
        r=b.matrix_local.to_quaternion()
        local=(r.inverted() @ prev.inverted() @ q @ r).normalized()
        if pose[name].rotation_quaternion.dot(local)<0:local.negate()
        pose[name].rotation_quaternion=local
        world[name]=q
    phase=t*math.tau
    move=clip=='Walk'
    show=0 if move else ramp(t,.02,.51)-ramp(t,.76,1.)
    rock=math.sin(phase) if move else 0.
    lean=.035 if move else show*{'Offer':.15,'Push':.18,'Measure':.02,'Pass':.063}[clip]
    drop=.013+.016*rock*rock if move else .009+show*{'Offer':.070,'Push':.029,'Measure':.003,'Pass':.011}[clip]
    twist=rock*.064 if move else (.26*show if clip=='Pass' else 0)
    shift=Vector((.010*math.cos(phase) if move else 0.,0.,-drop))
    set_rotation('Pelvis',Quaternion())
    pose['Pelvis'].location=bones['Pelvis'].matrix_local.to_quaternion().inverted() @ shift
    torso=Quaternion((0,0,1),twist) @ Quaternion((1,0,0),lean)
    set_rotation('Spine',torso)
    glance=math.sin(phase)*.017 if move else show*{'Offer':-.112,'Push':.104,'Measure':.06,'Pass':-.07}[clip]
    set_rotation('Head',Quaternion((0,0,1),twist*1.35) @ Quaternion((1,0,0),glance))
    grips={}
    for side,s in SIDES.items():
        a,f,h,g,u,k,l=[n+'_'+side for n in ('Arm','Forearm','Hand','Grip','Thigh','Shin','Foot')]
        top=rest(u)+shift
        boot=rest(l)
        if move:
            boot.y-=s*.076*rock
            boot.z+=.053*max(0.,s*math.cos(phase))**2
        shin=joint(top,boot,bones[u].length,bones[k].length,Vector((s*.085,-1,0)))
        set_rotation(u,(rest(k)-rest(u)).rotation_difference(shin-top))
        set_rotation(k,(rest(l)-rest(k)).rotation_difference(boot-shin))
        set_rotation(l,Quaternion())
        shoulder=rest('Spine')+shift+torso @ (rest(a)-rest('Spine'))
        reach=(rest(g)-rest(a)).length
        grip=Vector((s*.191,-.048+s*.115*rock,shoulder.z-reach*.83+.027*rock*rock))
        if not move:
            desired={
             'Offer':Vector((s*.142,-.236,.495 if s>0 else .469)),
             'Push':Vector((s*.185,-.205,.435)),
             'Measure':Vector((s*.340,-.164,.575)),
             'Pass':Vector((.264,-.222,.701) if s>0 else (-.048,-.201,.481))
            }[clip]
            grip=grip.lerp(desired,show)
        d=grip-shoulder
        if d.length>reach-.006:grip=shoulder+d.normalized()*(reach-.006)
        elbow=joint(shoulder,grip,bones[a].length,(rest(g)-rest(f)).length,Vector((s*.84,.17,-1)))
        shoulderQ=(rest(f)-rest(a)).rotation_difference(elbow-shoulder)
        forearmQ=(rest(h)-rest(f)).rotation_difference(grip-elbow)
        axis=(grip-elbow).normalized()
        roll=s*(.52 if move else .53+show*{'Offer':-1.82,'Push':-.45,'Measure':.52,'Pass':.18}[clip])
        set_rotation(a,shoulderQ)
        set_rotation(f,Quaternion(axis,roll*.53) @ forearmQ)
        set_rotation(h,Quaternion(axis,roll) @ forearmQ)
        set_rotation(g,world[h])
        grips[side]=to_gltf(grip)
    return grips


def animate(rig,clip):
    ad=rig.animation_data
    action=bpy.data.actions.new(clip)
    ad.action=action
    for b in rig.pose.bones:
        b.rotation_mode='QUATERNION'
        b.matrix_basis=Matrix.Identity(4)
    duration=24 if clip=='Walk' else 48
    with_frames=[]
    for frame in range(0,duration+1,2):
        targets=solve(rig,clip,frame/duration)
        for b in rig.pose.bones:
            b.keyframe_insert('rotation_quaternion',frame=frame)
            if b.name=='Pelvis':b.keyframe_insert('location',frame=frame)
        if frame in (0,duration//4,duration//2,3*duration//4,duration):
            with_frames.append(dict(frame=frame,targets=targets))
    frame=duration//4 if clip=='Walk' else duration//2
    scene.frame_set(frame)
    bpy.context.view_layer.update()
    preview(clip,.54 if clip!='Pass' else -.23,.135)
    ad.action=None
    track=ad.nla_tracks.new()
    track.name=clip
    track.strips.new(action.name,0,action).extrapolation='NOTHING'
    track.mute=True
    return dict(name=clip,duration=duration/24,frames=with_frames)

def export(o,rig):
    pick(rig)
    o.select_set(True)
    scene.frame_end=48
    for track in rig.animation_data.nla_tracks:track.mute=True
    for b in rig.pose.bones:b.matrix_basis=Matrix.Identity(4)
    scene.frame_set(0)
    bpy.context.view_layer.update()
    bpy.context.preferences.filepaths.save_version=0
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.shading.type='SOLID'
            space.shading.color_type='TEXTURE'
            view=space.region_3d
            view.view_location=(0,0,H*.5)
            view.view_distance=1.33
            view.view_rotation=Quaternion((1,0,0),math.pi/2)
            view.view_perspective='ORTHO'
    # Save the editable full-resolution source in neutral pose. NLA strips
    # are intentionally muted here. Unmute one strip to inspect that clip.
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/(ID+'-fit.blend')))
    images=[]
    for m in o.data.materials:
        img=next(n.image for n in m.node_tree.nodes if n.type=='TEX_IMAGE' and n.image)
        before=list(img.size)
        if max(before)>1024:
            img.scale(*(round(n*1024/max(before)) for n in before))
            img.file_format='PNG'
            img.pack()
        images.append(dict(material=m.name,blend=before,web=list(img.size)))
    for track in rig.animation_data.nla_tracks:track.mute=False
    bpy.context.view_layer.update()
    bpy.ops.export_scene.gltf(filepath=str(FIT),check_existing=False,export_format='GLB',
        use_selection=True,export_yup=True,export_normals=True,export_texcoords=True,
        export_image_format='JPEG',export_jpeg_quality=95,export_image_quality=95,
        export_skins=True,export_rest_position_armature=True,export_leaf_bone=False,
        export_animations=True,export_animation_mode='NLA_TRACKS',export_force_sampling=True,
        export_frame_range=False,export_extras=True)
    info=header(FIT)
    clips=[a['name'] for a in info['animations']]
    assert set(clips)=={'Walk',CLIPS[ID]}
    assert len(info['skins'][0]['joints'])==17
    return dict(clips=clips,joints=17,materials=len(info['materials']),images=images,
        bytes=FIT.stat().st_size,sha256=sha256(FIT.read_bytes()).hexdigest(),
        triangles=sum(info['accessors'][p['indices']]['count']//3 for m in info['meshes'] for p in m['primitives']))


def fit(o,report):
    repairs=clean_material(o)
    soles=simplify(o)
    for m in o.data.materials:
        b=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
        b.inputs['Roughness'].default_value=.81
        b.inputs['Metallic'].default_value=0.
    inspect=topology(o.data)
    preview('fit-front')
    preview('fit-three',.72,.15)
    preview('fit-back',math.pi)
    joints=anatomy(o.data)
    rig=skeleton(o,joints)
    clips=[animate(rig,name) for name in ('Walk',CLIPS[ID])]
    audit=dict(id=ID,name=SPEC['name'],task=report['task'],source=RAW.name,rawSHA256=report['sha256'],
        sourceTriangles=report['glTFtriangles'],reference='References/ArtSheets/'+SPEC['source'],
        output=FIT.name,units='H',front='+Z',up='+Y',handedness='Grip_L = +X, Grip_R = -X',
        height=dict(bareGuide=SPEC['body'],hatTarget=H,hatMeasured=bounds(o.data)['sizeXYZ'][2],
            aboveGuide=round(H-SPEC['body'],7),bareMeasured=None,
            note='原网格没有独立脱帽头壳。裸高采用头骨末端标尺，冠顶按实际网格量取。'),
        pivot='双踝之间投影至地面',leveledSoles=soles,joints=joints,poses=clips,propsEmbedded=False,
        repairs=repairs,topology=inspect,blenderCoordinates=bounds(o.data),glb=export(o,rig),
        scope='原始面与贴图减面试绑，保留可编辑工程。NLA 两轨默认静音，单独开启查看。握点仅校验姿态定位，道具、独立手指、脚步与实场碰撞另验。')
    write_report(ID+'-fit.json',audit)
    print('Finished',ID,audit['glb'])


def run(mode,who):
    global HERE,RAW,FIT,H,ID,SPEC
    assert who in SUPPORTED
    ID=who
    SPEC=SPECS[ID]
    H=SPEC['hat']
    HERE=ROOT/ID
    RAW=HERE/(ID+'-raw.glb')
    FIT=HERE/(ID+'-fit.glb')
    o,report=load()
    report['joints']=anatomy(o.data)
    print('INSPECT',ID,report['joints'],report['normalized'])
    write_report(ID+'-inspect.json',report)
    preview('raw-front')
    preview('raw-side',math.pi/2)
    preview('raw-back',math.pi)
    if mode=='inspect':return
    assert mode=='fit'
    fit(o,report)


if __name__=='__main__':
    mode,*ids=sys.argv[sys.argv.index('--')+1:]
    for name in ids: run(mode,name)

