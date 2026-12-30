"""Fit Tripo A1 to the R4a pencil, preserving the original mesh and crown.
Run from this directory:
blender --background --factory-startup --disable-autoexec --python-exit-code 1 --python fit_pr03.py
The original GLB stays read-only. One hidden source collection remains in the blend.
"""
import bpy
import bmesh
from pathlib import Path
import sys
import json
import struct
import math
import hashlib
import numpy as np

ROOT = Path(__file__).resolve().parent
RAW = ROOT / "PR03-raw.glb"
OUTPUT = ROOT / "PR03-fit.glb"
BLEND = ROOT / "PR03-fit.blend"
TASK = "asset-857336dc9c1a079986c60b22d695dc"
MODEL = "asset-7e74fa0cc7a23251157b3d4a6e97df"
args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
def digest(f):
    return hashlib.sha256(f.read_bytes()).hexdigest()

def save_json(name, payload):
    (ROOT/name).write_text(json.dumps(payload, indent=2, ensure_ascii=False, allow_nan=False)+'\n', encoding='utf-8')

def stats(mesh):
    bm = bmesh.new()
    bm.from_mesh(mesh)
    mesh.calc_loop_triangles()
    data = dict(vertices=len(bm.verts), triangles=len(mesh.loop_triangles),
                non_manifold_edges=sum(not e.is_manifold for e in bm.edges),
                inconsistent_edges=sum(not e.is_contiguous for e in bm.edges),
                degenerate=sum(f.calc_area()<1e-10 for f in bm.faces),
                signed_volume=bm.calc_volume(signed=True))
    bm.free()
    return data

def source():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.preferences.filepaths.file_preview_type='NONE'
    assert digest(RAW)=='ce4604ff5eb8cc99ef06cda97b95650dd19052d15b289eada61e420862a96bdf'
    bpy.ops.import_scene.gltf(filepath=str(RAW),merge_vertices=False)
    scene=bpy.context.scene
    raw,=[o for o in scene.objects if o.type=='MESH']
    if TASK not in raw.name or len(raw.data.vertices)!=10000:
        raise RuntimeError("This calibration is scoped to the original PR03 Tripo task")
    raw_coords=np.array([v.co[:] for v in raw.data.vertices])
    original=stats(raw.data)
    original.update(file=RAW.name,sha256=digest(RAW),bytes=RAW.stat().st_size,
                    tripo_task=TASK,model=MODEL,node=raw.name,
                    gltf_size_xyz=np.ptp(raw_coords,axis=0)[[0,2,1]].tolist(),
                    normalized_to_length_8=(np.ptp(raw_coords,axis=0)[[1,2,0]]*8/np.ptp(raw_coords[:,1])).tolist())
    old=bpy.data.collections.new("SOURCE · original Tripo mesh")
    fitted=bpy.data.collections.new("DELIVERY · calibrated PR03")
    scene.collection.children.link(old)
    scene.collection.children.link(fitted)
    for col in list(raw.users_collection):
        col.objects.unlink(raw)
    old.objects.link(raw)
    working=raw.copy()
    working.data=raw.data.copy()
    working.name="PR03"
    working.data.name="PR03 · tapped seams"
    fitted.objects.link(working)
    old.hide_viewport=True
    old.hide_render=True
    raw.hide_select=True
    scene.unit_settings.system='NONE'
    bpy.ops.object.select_all(action='DESELECT')
    working.select_set(True)
    bpy.context.view_layer.objects.active=working
    return working,raw_coords,original

# Imported glTF under Blender +Z up. Raw +Y is the axis from graphite to rubber.
# The cyclic permutation (Y,Z,X) keeps winding. All mesh coordinates are baked.
def sections(points):
    axial=points[:,1]
    core=points[(axial>-.33)&(axial<.39)][:,[2,0]]
    lo,hi=core.min(0),core.max(0)
    center=(lo+hi)*.5
    radius=(hi-lo)*.5
    norm=(core-center)/radius
    # Source perimeter at each polar angle. The end sections keep the original
    # taper, rounded end and ring indentations relative to this reference.
    angle=np.arctan2(norm[:,1],norm[:,0])
    length=np.linalg.norm(norm,axis=1)
    bins=np.linspace(-math.pi,math.pi,73)
    sample=np.array([np.median(length[(angle>=a)&(angle<b)]) for a,b in zip(bins,bins[1:])])
    assert np.isfinite(sample).all()
    return center,radius,(bins[1:]+bins[:-1])*.5,sample

def decimate(o,target):
    mod=o.modifiers.new("Preserve source corners and end relief",type='DECIMATE')
    mod.decimate_type='COLLAPSE'
    mod.ratio=target/len(o.data.polygons)
    mod.use_collapse_triangulate=True
    bpy.ops.object.modifier_apply(modifier=mod.name)

def bisect(bm,no,position=(0,0,0),shaft=False):
    if shaft:
        edges=[e for e in bm.edges if all(-3.000001<=v.co.x<=3.500001 for v in e.verts)]
        faces=[f for f in bm.faces if -3.<f.calc_center_median().x<3.5]
        verts=[v for v in bm.verts if -3.000001<=v.co.x<=3.500001]
        parts=[*verts,*edges,*faces]
    else:
        parts=[*bm.verts,*bm.edges,*bm.faces]
    bmesh.ops.bisect_plane(bm,geom=parts,plane_co=position,plane_no=no,dist=1e-7,
                           clear_outer=False,clear_inner=False)

# In each quadrant, a flat 0.90 H deck blends into a shallow bevel. The soft
# shoulders stay OUTSIDE the tread. These cuts split existing faces, with no
# additional component, sweep, loft, replacement tip or procedural end cap.
PROFILE=np.array([[0,.15],[.45,.15],[.467,.145],[.54,.034],[.55,0.]])
AXIS=[-0.5,-.382,.426,.470,.499969482421875]
FITTED=[-4,-3,3.50,3.72,4]
SEAMS=[-3.73,-3.,3.50,3.72]
PALETTE=[
    ("Graphite", "#47312D",.59,.00),
    ("Cedar", "#E9AD6F",.72,.00),
    ("Honey enamel", "#FFBF29",.46,.00),
    ("Ferrule", "#BEB7AD",.34,.58),
    ("Coral rubber", "#E88377",.77,.00)
]
def material(name,color,roughness,metal):
    def srgb(v):
        x=int(v,16)/255
        return x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4
    col=tuple(srgb(color[i:i+2]) for i in (1,3,5))+(1.,)
    m=bpy.data.materials.new("PR03 · "+name)
    if m.node_tree is None:m.use_nodes=True
    node=m.node_tree.nodes.get("Principled BSDF")
    node.inputs["Base Color"].default_value=col
    node.inputs["Roughness"].default_value=roughness
    node.inputs["Metallic"].default_value=metal
    m.diffuse_color=col
    m.roughness=roughness
    m.metallic=metal
    return m

def calibrate(obj,src):
    center,radius,bins,samples=sections(src)
    decimate(obj,int(args[0]) if args else 1450)
    reduced=stats(obj.data)
    bm=bmesh.new()
    bm.from_mesh(obj.data)
    points=np.array([v.co[:] for v in bm.verts])
    original=points[:,1]
    xs=np.interp(original,[original.min(),*AXIS[1:-1],original.max()],FITTED)
    yz=(points[:,[2,0]]-center)/radius
    for v,x,(y,z) in zip(bm.verts,xs,yz):
        v.co=(x,y,z)
    for x in SEAMS:
        bisect(bm,(1,0,0),(x,0,0))
    for a,b in PROFILE[1:-1]:
        for sign in (-1,1):
            bisect(bm,(0,b/.15,sign*a/.45),shaft=True)
    bisect(bm,(0,0,1),shaft=True)
    bm.verts.ensure_lookup_table()
    points=np.array([v.co[:] for v in bm.verts])
    x=points[:,0]
    lat,h=points[:,1],points[:,2]
    # Radial projection onto convex profile. Only the normal radius changes.
    # On the ends the measured Tripo radius is restored in the deformed frame.
    n=np.diff(PROFILE,axis=0)[:,::-1]*np.array([-1,1])
    d=(n*PROFILE[:-1]).sum(axis=1)
    q=np.stack((lat*.45,h*.15),axis=1)
    u=np.max(np.abs(q)@(n/d[:,None]).T,axis=1)
    angle=np.arctan2(h,lat)
    radial=np.hypot(lat,h)/np.interp(angle,bins,samples,period=2*math.pi)
    scale=np.ones_like(x)
    scale[x< -3.000001]=radial[x< -3.000001]
    tail=x>3.500001
    scale[tail]=np.minimum(1,radial[tail])
    # Deepen existing stamped grooves while keeping their sampled positions.
    for groove in [.440,.457]:
        at=np.interp(groove,AXIS,FITTED)
        scale-=.023*np.exp(-((x-at)/.011)**2)
    scale=np.minimum(scale,1.)
    q*= (scale/np.maximum(1e-10,u))[:,None]
    for v,(a,b) in zip(bm.verts,q):
        v.co.y=float(a)
        v.co.z=float(b+.15)
        if abs(v.co.z)<1e-6:v.co.z=0
        if abs(v.co.z-.3)<1e-6:v.co.z=.3
    bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.000015)
    bmesh.ops.triangulate(bm,faces=list(bm.faces),quad_method='BEAUTY',ngon_method='BEAUTY')
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    obj.data.materials.clear()
    for spec in PALETTE:obj.data.materials.append(material(*spec))
    for f in bm.faces:
        f.material_index=int(np.searchsorted(SEAMS,f.calc_center_median().x))
        f.smooth=True
    for e in bm.edges:
        e.smooth=e.is_manifold and e.calc_face_angle(0)<math.radians(42)
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()
    return dict(pre_cut_mesh=reduced,blender_shaft_center_zx=center.tolist(),
                blender_shaft_half_extent_zx=radius.tolist(),
                decimated_axis_y=[float(original.min()),*AXIS[1:-1],float(original.max())],
                fitted_x_H=FITTED,profile_quadrant_z_abs_and_y_relative_H=PROFILE.tolist(),
                groove_positions_raw_blender_y=[.440,.457],color_seams_x_H=SEAMS)

def intersections(mesh):
    from mathutils.bvhtree import BVHTree
    vertices=[v.co[:] for v in mesh.vertices]
    tris=[tuple(p.vertices) for p in mesh.polygons]
    tree=BVHTree.FromPolygons(vertices,tris,all_triangles=True)
    bad=[(a,b) for a,b in tree.overlap(tree) if a<b and not set(tris[a])&set(tris[b])]
    if bad:
        print('intersecting',len(bad),[vertices[tris[a][0]] for a,b in bad[:6]])
    return len(bad)

def paint_normals(mesh):
    # Avoid long thin triangles creating spurious diagonal highlights across
    # the bridge. Keep the original smooth end relief and the flattened deck.
    normals=np.array([v.vector for v in mesh.corner_normals],dtype=float)
    for face in mesh.polygons:
        if face.material_index!=2:
            continue
        for i in face.loop_indices:
            co=mesh.vertices[mesh.loops[i].vertex_index].co
            y,z=co.y,co.z-.15
            theta=np.interp(abs(y),PROFILE[:,0],np.radians([0.,0.,44.,62.,90.]))
            normals[i]=(0.,math.copysign(math.sin(theta),y),math.copysign(math.cos(theta),z))
    mesh.normals_split_custom_set(normals.tolist())
    mesh.update()

def audit_export(path):
    # Read the encoded binary itself. This is intentionally limited to our
    # single, uncompressed, untransformed glTF mesh with indexed triangles.
    binary=path.read_bytes()
    magic,version,total=struct.unpack_from('<4s2I',binary)
    assert magic==b'glTF' and version==2 and total==len(binary)
    size,kind=struct.unpack_from('<I4s',binary,12)
    assert kind==b'JSON'
    meta=json.loads(binary[20:20+size])
    node,=meta['nodes']
    assert 'mesh' in node and not any(k in node for k in ['matrix','translation','rotation','scale'])
    assert not meta.get('images') and not meta.get('textures')
    def access(i):
        desc=meta['accessors'][i]
        view=meta['bufferViews'][desc['bufferView']]
        dtype={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[desc['componentType']]
        width={'SCALAR':1,'VEC3':3}[desc['type']]
        stride=np.dtype(dtype).itemsize
        offset=28+size+view.get('byteOffset',0)+desc.get('byteOffset',0)
        return np.ndarray((desc['count'],width),dtype=dtype,buffer=binary,offset=offset,
                          strides=(view.get('byteStride',width*stride),stride)).copy()
    mesh,=meta['meshes']
    parts=[]
    counts={}
    for p in mesh['primitives']:
        pos=access(p['attributes']['POSITION']).astype(float)
        ind=access(p['indices']).reshape(-1,3)
        n=access(p['attributes']['NORMAL']).astype(float)
        assert np.isfinite(pos).all() and np.max(np.abs(np.linalg.norm(n,axis=1)-1))<.001
        tri=pos[ind]
        material=meta['materials'][p['material']]['name']
        counts[material]=dict(triangles=len(tri),x_range=[round(float(np.min(pos[:,0])),5),round(float(np.max(pos[:,0])),5)])
        parts.append(tri)
    tri=np.concatenate(parts)
    allv=tri.reshape(-1,3)
    low,high=allv.min(0),allv.max(0)
    assert np.allclose(low,[-4,0,-.55],atol=1e-6,rtol=0)
    assert np.allclose(high,[4,.3,.55],atol=1e-6,rtol=0)
    test={'mesh_nodes':1,'primitives':counts,'triangles':len(tri),'export_sha256':digest(path),
          'bytes':len(binary),'gltf_min_xyz':low.tolist(),'gltf_max_xyz':high.tolist(),
          'length_width_height_H':(high-low)[[0,2,1]].round(6).tolist(),
          'measurement':'glTF decoded positions, units H'}
    print('GLB',test)
    for direction,y0 in [('deck',.3),('underside',0)]:
        q=tri[(abs(tri[:,:,1]-y0)<1e-6).all(1)&(tri[:,:,0]>=-3.000001).all(1)&(tri[:,:,0]<=3.500001).all(1)][:,:,[0,2]]
        a,b,c=q[:,0,:],q[:,1,:],q[:,2,:]
        def cross(u,v):
            return u[...,0]*v[...,1]-u[...,1]*v[...,0]
        signed=cross(b-a,c-a)*.5
        area=float(np.abs(signed).sum())
        print(direction,'area',area,'width limits',q[:,:,1].min(),q[:,:,1].max(),'orientation min/max',signed.min(),signed.max())
        # Exact projected area plus a dense 131 x 19 inclusion check. The
        # grid includes both 0.35 H wheel edges and the two support patches.
        samples=np.stack(np.meshgrid(np.linspace(-3,3.5,131),np.linspace(-.45,.45,19)),axis=2).reshape(-1,2)
        hit=np.ones((len(samples),len(q)),dtype=bool)
        for u,v in [(a,b),(b,c),(c,a)]:
            hit&=cross(v-u,samples[:,None,:]-u)*np.sign(signed)>=-1e-7
        missed=samples[~hit.any(1)]
        print('missed',len(missed),missed[:3])
        assert len(missed)==0 and abs(area-5.85)<.00005
        assert np.max(np.abs(q[:,:,1]))<.450002
        assert np.all(signed<0) if direction=='deck' else np.all(signed>0)
        test[direction]={'area_H2':area,'net_width_H':float(np.ptp(q[:,:,1])),
            'flat_triangles':len(q),'probes':len(samples),'missed':len(missed)}
    return test

def export(obj):
    obj['asset_id']='PR03'
    obj['source_task']=TASK
    obj['deck_x']=[-3.,3.5]
    obj['half_width']=.45
    obj['top_y']=.30
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active=obj
    bpy.ops.export_scene.gltf(filepath=str(OUTPUT),export_format='GLB',use_selection=True,
        export_yup=True,export_animations=False,export_extras=True,export_texcoords=False,
        export_cameras=False,export_lights=False,export_normals=True,
        export_materials='EXPORT',export_apply=False)
    report=audit_export(OUTPUT)
    assert 1500<=report['triangles']<=2500
    return report

def run():
    obj,src,original=source()
    adjustments=calibrate(obj,src)
    paint_normals(obj.data)
    bpy.context.view_layer.update()
    fitted=stats(obj.data)
    fitted['self_intersections']=intersections(obj.data)
    print( 'Measured',original )
    print( 'Calibrated',fitted )
    print( 'Extent',list(obj.dimensions) )
    print( 'Vertex range',np.array([v.co[:] for v in obj.data.vertices]).min(0),np.array([v.co[:] for v in obj.data.vertices]).max(0) )
    print( 'Faces by material',[sum(p.material_index==i for p in obj.data.polygons) for i in range(len(PALETTE))] )
    assert all(fitted[key]==0 for key in ['non_manifold_edges','inconsistent_edges','degenerate','self_intersections'])
    assert fitted['signed_volume']>0
    proof=export(obj)
    assert len(proof['primitives'])==5 and fitted['triangles']==proof['triangles']
    report={
        'asset':'PR03','revision':'Sample A · 1','application':'Blender '+bpy.app.version_string,
        'source':original,
        'axis':'原样 glTF +Z 为笔尖。等比对照按长、宽、厚排序。试装 glTF +Y 向上，笔尖 −X，底面中心为原点。尺寸单位 H。',
        'edits':[
            '在原网格副本上折叠减面。原样等比放大至 8 H 后厚约 1.076 H，无法直接承托小车。',
            '按笔尖、笔身两端、尾箍及橡皮端点校准纵轴。沿原面切出四条材质分界和侧棱。',
            '按中段 72 个方向的实测轮廓压扁截面，校平桥面与底面。端部保留原始相对收尖、尾弧和凹槽，箍纹径向加深最多 2.3%。',
            '按图册试配五种无贴图材质，笔身自定义角法线平顺倒角高光。'
        ],
        'fit_parameters':adjustments,
        'palette':[dict(part=p,srgb=c,roughness=r,metallic=m) for p,c,r,m in PALETTE],
        'blender_mesh':fitted,'export_file':OUTPUT.name,'binary_audit':proof,
        'contacts':{'deck_x_H':[-3,3.5],'center_x_H':.25,'wheel_edges_z_H':[-.35,.35],
                'side_allowance_H':.10,'support_x_H':[[-3.,-2.6],[3.1,3.5]],'support_z_H':[-.3,.3],
                'test':'解码导出的 GLB，在上下平面分别核对三角形投影面积和绕序。沿长宽每 0.05 H 取样，含外轮边和两端支承区。'},
        'scope':'离线几何自检。未评价游戏内行驶、阴影和真人试用。'
    }
    save_json('PR03-report.json',report)
    for name in ['PR03-report.json','fit_pr03.py']:
        bpy.data.texts.new(name).write((ROOT/name).read_text(encoding='utf-8'))
    from mathutils import Vector
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            view=area.spaces.active
            view.overlay.show_overlays=False
            view.shading.color_type='MATERIAL'
            v=view.region_3d
            v.view_rotation=Vector((-2.55,11,-8.65)).to_track_quat('-Z','Y')
            v.view_location=(0,0,.15)
            v.view_distance=10
            v.view_perspective='ORTHO'
    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND),check_existing=False,compress=True)
run()
