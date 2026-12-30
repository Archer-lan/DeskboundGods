"""Production B PR06. Run with Blender 5.3 --background --factory-startup
--disable-autoexec --python-exit-code 2 --python paper.py
The game uses one mesh. wet.js tints that same geometry with the original
R4b absorption footprint, without adding a second sheet.
"""
from pathlib import Path
import bpy,bmesh,numpy as np,json,sys
from mathutils import Matrix
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parent.parent))
sys.dont_write_bytecode=True
from props import points,stats,sha,glb,pick,preview,reference,errors
meta=json.loads((here/'origin.json').read_text('utf8'))
src=here/'PR06-fit.blend'
dst=here/'PR06-play.glb'
report=dict(id='PR06',source=src.name,sha256=sha(src),script=sha(Path(__file__)),blender=bpy.app.version_string,
    task=meta['taskId'],model=meta['modelId'],rawSHA256=sha(here/'PR06-raw.glb'),sizeWDH=meta['fit'],
    process='直接减面 Tripo 原折叠纸巾，移除底部独立四面薄屑，保留角折、封边、两层错位和压痕。沿原网格正上方逐点采样，重投影纸纹。',
    pivot='glTF +Y up, +Z front, bottom centre',mount=dict(holder='folded paper',offsetXYZ=[0,-.05,0]),
    wet=dict(script='wet.js',sha256=sha(here/'wet.js'),driver='absorbed into paper',sameMesh=True,
        tintLinear=[.259,.589,.759],wetColourSRGB='#8bc4ce'))
assert report['rawSHA256']==meta['rawMetadata']['sha256']

def build(src):
    o=src.copy()
    o.data=src.data.copy()
    bpy.context.scene.collection.objects.link(o)
    o.hide_set(False)
    o.hide_render=False
    o.name='PR06 · Live'
    pick(o)
    me=o.data
    me.materials.clear()
    while me.uv_layers:me.uv_layers.remove(me.uv_layers[0])
    bm=bmesh.new()
    bm.from_mesh(me)
    islands=[]
    for v in bm.verts:
        if v.tag:continue
        todo=[v]
        v.tag=True
        row=[]
        while todo:
            p=todo.pop()
            row.append(p)
            for e in p.link_edges:
                a=e.other_vert(p)
                if not a.tag:
                    todo.append(a)
                    a.tag=True
        islands.append(row)
    report['sourceIslands']=sorted([len(r) for r in islands],reverse=True)
    assert report['sourceIslands']==[9998,4]
    bmesh.ops.delete(bm,geom=min(islands,key=len),context='VERTS')
    bm.to_mesh(me)
    bm.free()
    me.update()
    mod=o.modifiers.new('Preserve folded corner','DECIMATE')
    mod.ratio=900/len(me.polygons)
    bpy.ops.object.modifier_apply(modifier=mod.name)
    p=points(o.data)
    gain=np.array(meta['fit'])/np.ptp(p,axis=0)
    low=p.min(0)
    for v in o.data.vertices:
        x,y,z=(np.array(v.co)-low)*gain-np.array([1.275,1.05,0])
        if z<.002:z=0.
        if abs(z-.067)<.0025:z=.067
        v.co=(x,y,z)
    for f in o.data.polygons:f.use_smooth=True
    o.data.update()
    mod=o.modifiers.new('Sanded hems','WEIGHTED_NORMAL')
    mod.mode='FACE_AREA_WITH_ANGLE'
    mod.weight=42
    bpy.ops.object.modifier_apply(modifier=mod.name)
    return o

def colour(h):return np.array([h>>16,(h>>8)&255,h&255],float)
def mix(a,b,t):return a+(b-a)*np.asarray(t)[:,:,None]
def appearance(original,o):
    # Use the same Plan XY for front and back so wet ink can follow the
    # old rectangle while leaving a shaded, physically folded corner.
    w=512
    axis=(np.arange(w)+.5)/w-.5
    x,y=np.meshgrid(axis*2.6,axis*2.15)
    z=np.zeros_like(x)
    for i in range(w):
        for j in range(w):
            ok,pos,*_=original.ray_cast((x[i,j],y[i,j],1),(0,0,-1))
            if ok:z[i,j]=pos.z
    report['reliefSamples']=int(z.size)
    face=mix(colour(0xfff6e5),colour(0xfffaed),.46+.17*y-.14*x)
    base=mix(colour(0xe8d5b8),colour(0xf4e6cc),.64+.11*x-.07*y)
    f=np.clip((z-.045)/.013,0,1)
    rgb=mix(base,face,f)
    fold=np.clip((z-.071)/.014,0,1)*np.clip((x-.409)/.046,0,1)*np.clip((-y-.257)/.045,0,1)
    rgb=mix(rgb,colour(0xf1dbb7),fold)
    ridge=np.clip((z-.069)/.013,0,1)*(1-fold)
    rgb=mix(rgb,colour(0xe1e6d3),ridge)
    # Dark/light weave pairs follow the debossed L from the supplied
    # mesh. Small die impressions are baked instead of costing triangles.
    lineX=np.max(z[w//2,:w//4])
    xi=np.where(z[w//2,:w//4]>lineX-.006)[0]
    yi=np.where(z[3*w//4:,w//2]>.075)[0]+3*w//4
    foldx=float(np.mean(x[w//2,xi]))
    foldy=float(np.mean(y[yi,w//2]))
    report['seamPosition']=[foldx,foldy]
    row=(np.abs(y-foldy-.097)+np.abs(np.mod(x+.031,.062)-.031)<.016)&(abs(x)<1.068)
    col=(np.abs(x-foldx+.086)+np.abs(np.mod(y+.031,.062)-.031)<.016)&(abs(y)<.877)
    rgb[row|col]=colour(0xc9b38c)
    dx=np.gradient(z,axis=1)
    dy=np.gradient(z,axis=0)
    edge=np.clip((dy-.45*dx)*1550,-48,18)
    shadow=np.clip((z-.092)/.006,0,1)
    rgb+=edge[:,:,None]*[1,.93,.76]
    rgb+=shadow[:,:,None]*[4,9,12]
    # Light, low-contrast paper grain. Deterministic on repeat exports.
    fibre=np.random.default_rng(604).normal(0,.79,z.shape)
    rgb+=fibre[:,:,None]
    px=np.ones((w,w,4),np.float32)
    px[:,:,:3]=np.clip(rgb/255,0,1)
    im=bpy.data.images.new('Press and fold',width=w,height=w,alpha=False,float_buffer=False)
    im.colorspace_settings.name='sRGB'
    im.pixels.foreach_set(px.ravel())
    im.update()
    im.file_format='PNG'
    im.pack()
    mat=bpy.data.materials.new('Ivory fibre')
    if not mat.node_tree:mat.use_nodes=True
    bsdf=mat.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Roughness'].default_value=.854
    bsdf.inputs['Specular IOR Level'].default_value=.19
    tex=mat.node_tree.nodes.new('ShaderNodeTexImage')
    tex.location=(-510,250)
    tex.image=im
    mat.node_tree.links.new(tex.outputs[0],bsdf.inputs['Base Color'])
    mat.node_tree.nodes.active=tex
    o.data.materials.append(mat)
    uv=o.data.uv_layers.new(name='Press')
    for f in o.data.polygons:
        back=f.center.z<.014 and f.normal.z<-.8
        for i in f.loop_indices:
            a,b,c=o.data.vertices[o.data.loops[i].vertex_index].co
            uv.uv[i].vector=(.5+a/2.6,.5+b/2.15) if not back else (.012,.012)
    o.data.update()

def trial():
    bpy.ops.wm.open_mainfile(filepath=str(src),load_ui=False,use_scripts=False)
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.preferences.filepaths.file_preview_type='NONE'
    original=bpy.data.objects['PR06']
    original.hide_render=True
    original.hide_set(True)
    o=build(original)
    appearance(original,o)
    bpy.context.view_layer.update()
    m=stats(o.data)
    stats(original.data)
    report['mesh']=m
    report['shapeErrorH']=errors(reference(original.data),reference(o.data))
    print('PAPER',m,report['shapeErrorH'],report['seamPosition'],flush=True)
    assert m['components']==1 and 500<=m['triangles']<=950 and m['signedVolume']>0
    assert not any(m[k] for k in ('boundary','nonManifold','degenerate','inconsistent'))
    p=points(o.data)
    assert np.allclose(p.min(0),[-1.275,-1.05,0],atol=1e-6) and np.allclose(p.max(0),[1.275,1.05,.1],atol=1e-6)
    report['bounds']=[p.min(0).tolist(),p.max(0).tolist()]
    report['surface']=[]
    for x,y in [(0,0),(.8,-.59),(.79,-.98),(1.1,-.356),(.64,-.94),(0,.848),(-1.072,0)]:
        heights=[mesh.ray_cast((x,y,1),(0,0,-1))[1].z for mesh in (original,o)]
        report['surface'].append(dict(xz=[x,-y],source=heights[0],live=heights[1]))
    print('DETAIL',report['surface'])
    assert report['surface'][1]['live']>.08 and report['surface'][2]['live']<.05
    pick(o)
    bpy.ops.export_scene.gltf(filepath=str(dst),export_format='GLB',use_selection=True,export_animations=False,
        export_skins=False,export_normals=True,export_texcoords=True,export_image_format='JPEG',export_jpeg_quality=96)
    g=glb(dst)
    prim=g['meshes'][0]['primitives']
    assert len(g['meshes'])==len(prim)==len(g['materials'])==1
    a=g['accessors'][prim[0]['attributes']['POSITION']]
    report['boundsXYZ']=[a['min'],a['max']]
    report['glb']=dict(file=dst.name,sha256=sha(dst),bytes=dst.stat().st_size,triangles=g['accessors'][prim[0]['indices']]['count']//3,
        draws=1,images=[i['mimeType'] for i in g['images']])
    print('FIT',report['glb'],flush=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(dst.with_suffix('.blend')),compress=True)
    dst.with_suffix('.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n','utf8')
    preview(bpy.context.scene,[(original,Matrix.Identity(4)),(o,Matrix.Identity(4))],dst.with_suffix('.png'))

if __name__=='__main__':trial()
