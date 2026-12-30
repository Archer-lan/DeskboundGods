"""Blender 5.3 --background --factory-startup --disable-autoexec --python-exit-code 1 --python fit_rt01.py
Always rebuilds from the immutable Tripo GLB, never from a previous output.
"""
import os, sys, json, tempfile, math
from pathlib import Path
import numpy as np
import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
HERE=Path(__file__).resolve().parent
sys.dont_write_bytecode=True
sys.path.insert(0,str(HERE.parents[1]))
import props as p

SOURCE=HERE/'RT01-raw.glb'
ORIGIN=HERE/'origin.json'
TARGET=[.85,.85,.095]  # WDH
SHA='5ff1fd09827be85aacca3b69c1363c75107a747fd2a854dbc4dd7c91d1739aab'
# Radial deformation handles (thousandths of H) in the axial section of this
# specific source. The stock Tripo model has an almost level centre and a
# narrow groove near .39. Both faces and the ring foot are real raw geometry.
# Columns raw radius, revised radius, raw low/high, revised low/high.
PROFILE=[
    [0,0,5.55,94.7,15,36],[255,177,5.55,94.7,15,36],
    [275,191,5.55,94.7,15,36],[280,195,5.55,94.7,14,36],
    [285,201,5.55,94.7,14,36],[294,211,5.55,94.7,14,36],
    [302,221,8,94.4,14,36],[310,232,8.7,94,14.5,36.5],
    [321,253,9.8,92.8,16,38],[335,278,12,90.4,20,42],
    [352,306,15.5,87.1,26.7,49],[368,334,19.6,83.5,36.7,59],
    [381,358,22.9,80,47,70.5],[389,374,22.3,81,54,79],
    [394,384,10.5,92,60,85],[401,394,7.5,94.7,65.7,90],
    [410,406,7.5,94.7,70,94.2],[415,413,7.5,94.7,71.6,95],
    [419,419,7.5,94.7,73,94.6],[425,425,7.5,94.7,74,93.4]]
GLAZE=dict(cream=[255,246,222],blue=[47,84,142],center=.357,width=.07,
           dip=.015,fromBackRadians=.565,halfSectorRadians=.24)

def shape(me):
    v=p.points(me)
    oldr=np.linalg.norm(v[:,:2],axis=1)
    a=np.array(PROFILE).T/1000
    r,lo,hi,b,t=(np.interp(oldr,a[0],f) for f in a[1:])
    u=(v[:,2]-lo)/(hi-lo)
    y=b+u*(t-b)
    # Press the existing ring flat only at its contact belt. Do not flatten
    # the full underside or create a separate solid support disk.
    f=np.clip((.00545-v[:,2])/.004,0,1)
    f*=np.clip((.312-oldr)/.009,0,1)
    y*=1-f*f*(3-2*f)
    v[:,:2]*=(r/np.maximum(oldr,1e-10))[:,None]
    v[:,2]=y
    # A gentle tangential relax unfolds the original rim return at r=.39,
    # and rounds the edge of the existing foot instead of cutting it off.
    edges=np.array([e.vertices[:] for e in me.edges])
    i,j=np.hstack([edges,edges[:,::-1]]).reshape(-1,2).T
    weight=np.bincount(i)[:,None]
    def relax(mask,reps):
        w=mask[:,None]
        for _ in range(reps):
            avg=np.column_stack([np.bincount(i,weights=v[j,d]) for d in range(3)])/weight
            v[:]+=w*(avg-v)
    relax(.46*((r>.342)&(r<.410)),8)
    relax(.43*((r>.187)&(r<.228)&(v[:,2]<.022)),4)
    radius=np.linalg.norm(v[:,:2],axis=1)
    edge=(radius>.338)&(radius<.411)
    for high,profile in [(True,a[5]),(False,a[4])]:
        target=np.interp(radius,a[1],profile)
        w=np.clip(np.minimum((radius-.335)/.02,(.412-radius)/.015),0,1)*.965
        up=v[:,2]>(np.interp(radius,a[1],a[5]+a[4])/2.)
        mask=(up==high)&edge
        v[mask,2]+=w[mask]*(target[mask]-v[mask,2])
    # Seat the contact belt, retaining a relief in the centre.
    v[v[:,2]<.0012,2]=0
    me.vertices.foreach_set('co',np.ascontiguousarray(v.astype(np.float32)).ravel())
    me.update()
    p.seat(me,TARGET)

def crossings(me):
    faces=[list(t.vertices) for t in me.loop_triangles]
    tree=BVHTree.FromPolygons(p.points(me).tolist(),faces,all_triangles=True)
    return sum(1 for i,j in tree.overlap(tree) if i<j and set(faces[i]).isdisjoint(faces[j]))

def paint(me,out):
    # Single-draw UV decal fixed to the ceramic, with no relief, duplicate
    # shell or extra rim polygons. The underside samples plain glaze.
    n=512
    k=GLAZE
    axis=((np.arange(n)+.5)/n-.5)*.88
    x,z=np.meshgrid(axis,-axis)
    theta=np.arctan2(-x,-z)-k['fromBackRadians']
    crease=np.clip(1-(theta/k['halfSectorRadians'])**2,0,1)**2
    d=np.abs(np.hypot(x,z)-k['center']+k['dip']*crease)
    coverage=np.clip(.5+(k['width']/2-d)*n/.88,0,1)
    rgb=(np.array(k['blue'])*coverage[...,None]+np.array(k['cream'])*(1-coverage[...,None]))/255.
    img=bpy.data.images.new('RT01 painted cobalt',width=n,height=n,alpha=False)
    img.colorspace_settings.name='sRGB'
    rgba=np.ones((n,n,4),np.float32)
    rgba[:,:,:3]=rgb
    img.pixels.foreach_set(rgba.ravel())
    img.update()
    img.filepath_raw=str(out/'glaze.png')
    img.file_format='PNG'
    img.save()
    img.pack()
    img.filepath='//RT01-glaze.png'
    mat=bpy.data.materials.new('RT01 · glazed ivory with cobalt')
    mat.use_nodes=True
    nt=mat.node_tree
    bs=nt.nodes.get('Principled BSDF')
    bs.inputs['Roughness'].default_value=.39
    bs.inputs['Metallic'].default_value=0
    tex=nt.nodes.new('ShaderNodeTexImage')
    tex.image=img
    tex.location=(-580,250)
    nt.links.new(tex.outputs[0],bs.inputs['Base Color'])
    nt.nodes.active=tex
    me.materials.clear()
    me.materials.append(mat)
    uv=me.uv_layers.new(name='Glaze')
    a=np.array(PROFILE).T/1000
    for poly in me.polygons:
        poly.use_smooth=True
        poly.material_index=0
        top=poly.center.z>np.interp(math.hypot(poly.center.x,poly.center.y),a[1],(a[4]+a[5])*.5)
        for i in poly.loop_indices:
            x,y,z=me.vertices[me.loops[i].vertex_index].co
            s=.88 if top else 2.
            uv.data[i].uv=(.5+x/s,.5+y/s)
    me.update()

def build(out):
    p.check(p.sha(SOURCE)==SHA,'Unexpected source')
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.preferences.filepaths.file_preview_type='NONE'
    scene=bpy.context.scene
    bpy.ops.import_scene.gltf(filepath=str(SOURCE),merge_vertices=False)
    bpy.context.view_layer.update()
    raw,=[o for o in scene.objects if o.type=='MESH']
    me=raw.data.copy()
    me.transform(raw.matrix_world)
    src=bpy.data.collections.new('SOURCE · original Tripo and original texture')
    scene.collection.children.link(src)
    for obj in list(scene.objects):
        for c in list(obj.users_collection): c.objects.unlink(obj)
        src.objects.link(obj)
    src.hide_select=src.hide_viewport=src.hide_render=True
    original=bpy.data.objects.new('Original',me.copy())
    o=bpy.data.objects.new('RT01',me)
    scene.collection.objects.link(o)
    m,al=p.orient(p.points(me),TARGET,'top',('-Y','+X'),[0,0,0])
    me.transform(m)
    p.topology(me,8.5e-8)
    p.seat(me,TARGET)
    stats=p.stats(me)
    for uv in list(me.uv_layers):me.uv_layers.remove(uv)
    me.materials.clear()
    shape(me)
    pre=p.stats(me)
    crossingsPre=crossings(me)
    red=p.reduce(o,TARGET,3300)
    me=o.data
    # Collapse may put a single support vertex ~0.0006 H below the
    # rest of the ring. Level the remaining low vertices, without
    # moving any face near the child's grasp or changing the rim.
    for vert in me.vertices:
        if vert.co.z<.00065:
            vert.co.z=0
    me.update()
    me.name='RT01 · formed Tripo ceramic'
    paint(me,out)
    post=p.stats(me)
    post['nonAdjacentCrossings']=crossings(me)
    p.check(crossingsPre==post['nonAdjacentCrossings']==0,'Surface self-intersection')
    print('intersections before',crossingsPre,'after',post,flush=True)
    coords=p.points(me) @ np.array(p.GL_TO_BL)
    p.check(not any(post[k] for k in ('nonManifold','degenerate','inconsistent')),'Topology error')
    p.check(post['components']==1 and post['signedVolume']>0,'Expected one outward closed surface')
    o['asset_id']='RT01'
    o['source_sha256']=SHA
    glb=out/'RT01-fit.glb'
    p.pick(o)
    bpy.ops.export_scene.gltf(filepath=str(glb),export_format='GLB',check_existing=False,
        export_yup=True,use_selection=True,export_animations=False,export_skins=False,
        export_extras=True,export_apply=False,export_cameras=False,export_lights=False,
        export_materials='EXPORT',export_normals=True,export_texcoords=True,export_image_format='AUTO')
    g=p.glb(glb)
    mesh,=g['meshes']
    prim,=mesh['primitives']
    p.check('TEXCOORD_0' in prim['attributes'] and g['images'][0]['mimeType']=='image/png','Missing glaze')
    info=dict(id='RT01',source=dict(file=SOURCE.name,sha256=SHA,originSha256=p.sha(ORIGIN),welded=stats),
        scriptSha256=p.sha(Path(__file__)),propsSha256=p.sha(Path(p.__file__)),blender=bpy.app.version_string,
        fitWDH=TARGET,orientation=al,bounds=dict(**p.mesh_bounds(coords),units='H',frame='glTF +Y up, +Z front',floorPlaneY=0),
        meshEdit='原件只读，保留在隐藏 SOURCE 集合。副本落底后调整各原顶点，碟心下压，收低原圈足，抬高碟沿。未重建旋转体。重新展釉面 UV，重绘奶白釉与内弯靛蓝线，替换源纹理中的烘焙暗边。',
        profileColumns='0.001 H, original R / new R / original underside / original upper / new underside / new upper',
        profile=PROFILE,glaze=GLAZE,levelBeltBelowH=.00065,preReduction=dict(**pre,nonAdjacentCrossings=crossingsPre),
        reduction=red,final=post,export=dict(sha256=p.sha(glb),bytes=glb.stat().st_size,triangles=post['triangles'],primitives=1,images=['image/png']),
        anchor='圆足底心，局部 +Z 朝向玩家，纹样内弯朝孩子右手，局部 -X、-Z。显示网格，不含碰撞体或食物。',
        preview=dict(rows=['original','fit'],columns=['front','right','top','three-quarter']))
    before=set(scene.objects)
    p.preview(scene,[(original,m),(o,Matrix.Identity(4))],out/'RT01-preview.png')
    for obj in set(scene.objects)-before:bpy.data.objects.remove(obj,do_unlink=True)
    for cam in list(bpy.data.cameras):
        if not cam.users:bpy.data.cameras.remove(cam)
    bpy.data.objects.remove(original)
    scene.render.filepath='//'
    o.hide_render=False
    p.pick(o)
    for a in bpy.context.screen.areas:
        if a.type=='VIEW_3D':
            s=a.spaces.active
            s.overlay.show_overlays=False
            s.shading.color_type='TEXTURE'
            view=s.region_3d
            view.view_location=(0,0,.048)
            view.view_distance=1.2
            view.view_rotation=Vector((-.5,1,-.9)).to_track_quat('-Z','Y')
            view.view_perspective='ORTHO'
    bpy.data.texts.new('RT01 notes').write(json.dumps(info,ensure_ascii=False,indent=2))
    bpy.ops.wm.save_as_mainfile(filepath=str(out/'RT01-fit.blend'),compress=True,check_existing=False)
    info['files']={f.name:p.sha(f) for f in out.glob('RT01-*')}
    p.write(out/'RT01-fit.json',info)

with tempfile.TemporaryDirectory(dir=HERE) as d:
    out=Path(d)
    build(out)
    p.commit(out,HERE,['RT01-fit.glb','RT01-fit.blend','RT01-preview.png','RT01-fit.json'])

