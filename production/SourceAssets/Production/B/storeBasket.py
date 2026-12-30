"""B/WK04, adapt the actual woven Tripo shell to the public store.
blender --background --factory-startup --disable-autoexec --python-exit-code 2 --python storeBasket.py
"""
from pathlib import Path
import sys,json,math,bmesh,bpy
import numpy as np
from mathutils import Matrix,Vector
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parent))
sys.dont_write_bytecode=True
from props import glb,points,stats,sha,pick,preview
folder=here/'WK04'
src=folder/'WK04-fit.blend'
dst=folder/'WK04-play.glb'
SCALE=(1,.74,1.15)
BED=.183/SCALE[1]
meta=json.loads((folder/'origin.json').read_text('utf8'))
notes=dict(id='WK04',source=src.name,sha256=sha(src),script=sha(Path(__file__)),blender=bpy.app.version_string,
    task=meta['taskId'],model=meta['modelId'],rawSHA256=sha(folder/'WK04-raw.glb'),sizeWDH=meta['fit'],
    process='保留 Tripo 编织外壳与四处弯耳支架，压窄篮身，为双手留隙。左右各合成一个横提耳，挖开方口，青绿封边。内底按实机首层粮食最低处对齐。',
    pivot='glTF +Y up, +Z front, centre of floor at zero')
assert notes['rawSHA256']==meta['rawMetadata']['sha256']
def boolean(o,op,cut):
    cut.data.materials.append(o.data.materials[1])
    pick(o)
    mod=o.modifiers.new('Fit '+op,'BOOLEAN')
    mod.operation=op
    mod.solver='EXACT'
    mod.use_hole_tolerant=True
    mod.material_mode='TRANSFER'
    mod.object=cut
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(cut,do_unlink=True)
    o.data.update()
    assert len(o.data.polygons)>500
def cavity(o):
    # Concave open square mouth. The stock stays a child of the original
    # holder and occupies the same three layers it does on the round proxy.
    profile=[(.255,.245,.041,BED),(.269,.257,.051,BED+.002),
      (.277,.265,.054,BED+.010),(.281,.269,.054,BED+.020),
      (.293,.279,.055,.379),(.298,.282,.055,.441),
      (.297,.281,.055,.458),(.296,.278,.055,.469),
      (.296,.278,.055,.516),(.298,.280,.055,.525),(.303,.285,.054,.532),
      (.312,.294,.053,.537),(.317,.299,.052,.5408),(.317,.299,.052,.648)]
    vs=[];fs=[]
    n=20
    for j,(a,b,r,z) in enumerate(profile):
        for arc,(s,t) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
            for ang in np.linspace(arc*np.pi/2,(arc+1)*np.pi/2,n//4):
                vs.append((s*(a-r)+r*np.cos(ang),t*(b-r)+r*np.sin(ang),z))
        if j:
            for i in range(n):
                c=(j-1)*n+i
                d=(j-1)*n+(i+1)%n
                fs.append((c,d,d+n,c+n))
    fs.extend([tuple(reversed(range(n))),tuple(range(len(vs)-n,len(vs)))])
    data=bpy.data.meshes.new('Cut')
    data.from_pydata(vs,[],fs)
    data.update()
    tool=bpy.data.objects.new('Cut',data)
    bpy.context.scene.collection.objects.link(tool)
    boolean(o,'DIFFERENCE',tool)
    notes['insideHalfX_HalfDepth_Arc_Height']=profile
def grip(o,sign):
    # Join the two original end cleats with one continuous handpiece.
    bpy.ops.mesh.primitive_cube_add(size=1,location=(sign*.449,0,.419))
    tool=bpy.context.active_object
    tool.dimensions=(.041,.190,.079)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    mod=tool.modifiers.new('Round rail','BEVEL')
    mod.width=.013
    mod.segments=3
    bpy.ops.object.modifier_apply(modifier=mod.name)
    boolean(o,'UNION',tool)

def paint(o,image):
    # Keep the woven Tripo albedo and original UV islands below the rim.
    # Reserve the top of the same atlas for new polished surfaces.
    data=o.data
    layer=data.uv_layers.active
    surf=bpy.data.materials.new('Store · jade cane')
    if not surf.node_tree:surf.use_nodes=True
    bsdf=surf.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Roughness'].default_value=.75
    bsdf.inputs['Specular IOR Level'].default_value=.23
    tex=surf.node_tree.nodes.new('ShaderNodeTexImage')
    tex.location=(-540,320)
    atlas=bpy.data.images.new('Store · reeds',1024,1024,alpha=False,float_buffer=False)
    atlas.colorspace_settings.name='sRGB'
    px=np.ones((1024,1024,4),np.float32)
    src=np.empty(image.size[0]*image.size[1]*4,dtype=np.float32)
    image.pixels.foreach_get(src)
    src=src.reshape(image.size[1],image.size[0],4)
    a=np.linspace(0,src.shape[0]-1,832)
    l=np.floor(a).astype(int)
    crop=src[l]+(src[np.minimum(src.shape[0]-1,l+1)]-src[l])*(a-l)[:,None,None]
    px[:832,:,:3]=np.clip(crop[:,:,:3]*[1.067,1.035,.985]+[.012,.003,.008],0,1)
    px[832:838,:,:3]=px[831,:,:3]
    # Paint swatches contain sRGB values. Each chamfer uses a discrete
    # shade appropriate to the same basket's visible fibre direction.
    palette=[0x3a7773,0x569e92,0x8bc8ac,0x6db4a3,0x8c4b2f,0xab6036,0xbf7a42,0xdb9653,
      0xc58448,0x9d5f37,0xe2a556,0x6a3d2a,0x3e827e,0x71422d,0xb66d39,0xeeaf5c]
    for i,h in enumerate(palette):
        px[838:,i*64:(i+1)*64,:3]=np.array([(h>>16)&255,(h>>8)&255,h&255])/255
    atlas.pixels.foreach_set(px.ravel())
    atlas.update()
    atlas.file_format='PNG'
    atlas.pack()
    tex.image=atlas
    surf.node_tree.links.new(tex.outputs[0],bsdf.inputs['Base Color'])
    surf.node_tree.nodes.active=tex
    orig=0
    for f in data.polygons:
        x,y,z=f.center
        a,b=abs(x),abs(y)
        swatch=None
        f.use_smooth=True
        if a>.358:
            swatch=4 if a<.417 else 5 if z<.446 else 6
        elif z>.465:
            swatch=3
        elif f.material_index>0:
            swatch=6 if z>.376 else 8 if z>.277 else 9
            if abs(z-BED)<.0005:f.use_smooth=False
        else:
            orig+=1
        for i in f.loop_indices:
            u,v=layer.uv[i].vector
            layer.uv[i].vector=(min(.999,max(.001,u)),.8125*min(.999,max(.001,v))) if swatch is None else ((swatch+.5)/16,.91)
        f.material_index=0
    notes['albedo']=dict(retainedWickerFaces=orig,atlas=[1024,1024],source=image.name)
    data.materials.clear()
    data.materials.append(surf)
    data.update()

def check(o):
    # These rays test the final editable mesh. Axes are converted to
    # glTF coordinates in the reported locations and in all mount values.
    m=stats(o.data)
    notes['mesh']=m
    print('TOPOLOGY',m,flush=True)
    assert m['components']==1 and m['signedVolume']>0
    assert not any(m[k] for k in ('boundary','inconsistent','degenerate','nonManifold'))
    v=points(o.data)
    notes['bounds']=[np.min(v,0).tolist(),np.max(v,0).tolist()]
    assert np.allclose(v.min(0),[-.47,-.325,0],atol=1e-5)
    assert np.allclose(v.max(0),[.47,.325,.54],atol=1e-5)
    def ray(pos,d):
        hit,p,*_=o.ray_cast(Vector(pos),Vector(d))
        assert hit,(pos,d)
        return p
    ys=[ray((x,z,1),(0,0,-1)).z for x in np.linspace(-.235,.235,11) for z in np.linspace(-.215,.215,11)]
    assert np.max(np.abs(np.array(ys)-BED))<1e-6
    notes['floor']=dict(tested=len(ys),y=BED,rectangleXZ=[.47,.43])
    notes['handles']=[]
    for sign in [-1,1]:
        clear=[]
        for y in np.linspace(-.060,.060,7):
            for z in np.linspace(.394,.447,5):
                a=ray((sign*.398,y,z),(sign,0,0))
                b=ray((sign*.398,y,z),(-sign,0,0))
                clear.append(sign*(a.x-b.x))
        print('GRIP',sign,min(clear),max(clear),flush=True)
        assert min(clear)>.06
        notes['handles'].append(dict(gripXYZ=[sign*.449,.419,0],rays=len(clear),minimumGapX=min(clear),
            apertureTestYZ=[.053,.120]))
    # Check all 18 source ellipsoids against the true square mouth.
    # Cast horizontally from the empty centre out to each occupied
    # cross section, retaining the smallest clearance up to lip level.
    closest=1
    count=0
    for k in range(3):
        for i in range(6):
            a=i*math.pi/3+k*.47
            r=.192-.046*k
            for t in np.linspace(-math.pi/2,math.pi/2,18):
                y=(.304+.113*k+.121*math.sin(t))/SCALE[1]
                if y>.537 or y<BED+.0001:continue
                for b in np.linspace(0,math.tau,29):
                    x=r*math.sin(a)+.11*math.cos(t)*math.sin(b)
                    z=r*math.cos(a)+.111*math.cos(t)*math.cos(b)
                    hit=ray((0,0,y),(x,-z/SCALE[2],0))
                    margin=math.hypot(hit.x,hit.y*SCALE[2])-math.hypot(x,z)
                    closest=min(closest,margin)
                    count+=1
    print('GRAIN',closest,count,flush=True)
    assert closest>0
    notes['mount']=dict(holderName='public basket',originalHolderScaleXYZ=[1.34,1.2,1.34],childOffsetXYZ=[0,0,0],
      childScaleXYZ=SCALE,holderRimY=.54*SCALE[1],firstLayerCentreY=.304,firstLayerFloorY=BED*SCALE[1],
      firstLayerHighY=.425,fullStockHighY=.651,ellipsoidRays=count,minimumRadialGap=closest,
      units='holder local H before the inherited 1.34 × 1.2 × 1.34 transform')
    notes['pending']=['实机只替换 public basket 的网格，粮食仍是其直接子物体。原托篮姿势接在侧壁下缘，未改去抓两端提耳。']

def trial():
    bpy.ops.wm.open_mainfile(filepath=str(src),load_ui=False,use_scripts=False)
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.preferences.filepaths.file_preview_type='NONE'
    original=bpy.data.objects['WK04']
    original.hide_render=True
    original.hide_set(True)
    o=original.copy()
    o.data=original.data.copy()
    bpy.context.scene.collection.objects.link(o)
    o.name='WK04 · Live'
    o.hide_render=False
    o.hide_set(False)
    pick(o)
    image=next(n.image for n in o.data.materials[0].node_tree.nodes if n.type=='TEX_IMAGE')
    # Narrow only the shoulders, keeping each outer hand loop's landmark.
    for v in o.data.vertices:
        x,y,z=v.co
        v.co.x=math.copysign(np.interp(abs(x),[0,.385,.436,.470],[0,.348,.430,.470]),x)
    mod=o.modifiers.new('Woven taper','DECIMATE')
    mod.ratio=.45
    bpy.ops.object.modifier_apply(modifier=mod.name)
    p=points(o.data)
    lo,hi=p.min(0),p.max(0)
    gain=np.array(meta['fit'])/(hi-lo)
    for v in o.data.vertices:
        v.co=(np.array(v.co)-lo)*gain-[.47,.325,0]
    toolmat=bpy.data.materials.new('Fresh cut')
    o.data.materials.append(toolmat)
    cavity(o)
    for side in [-1,1]:grip(o,side)
    bm=bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=(0,0,.465),plane_no=(0,0,1),dist=.000001)
    bmesh.ops.dissolve_degenerate(bm,dist=.000002,edges=bm.edges[:])
    bmesh.ops.triangulate(bm,faces=bm.faces[:])
    bm.to_mesh(o.data)
    bm.free()
    o.data.update()
    paint(o,image)
    pick(o)
    normal=o.modifiers.new('Soften basket staves','WEIGHTED_NORMAL')
    normal.mode='FACE_AREA_WITH_ANGLE'
    normal.weight=34
    bpy.ops.object.modifier_apply(modifier=normal.name)
    bpy.context.view_layer.update()
    check(o)
    bpy.ops.export_scene.gltf(filepath=str(dst),export_format='GLB',use_selection=True,export_animations=False,
        export_skins=False,export_normals=True,export_texcoords=True,export_image_format='JPEG',export_jpeg_quality=93)
    g=glb(dst)
    prim=g['meshes'][0]['primitives']
    assert len(g['meshes'])==len(prim)==len(g['materials'])==1
    a=g['accessors'][prim[0]['attributes']['POSITION']]
    notes['boundsXYZ']=[a['min'],a['max']]
    notes['glb']=dict(file=dst.name,sha256=sha(dst),bytes=dst.stat().st_size,triangles=g['accessors'][prim[0]['indices']]['count']//3,
        draws=1,images=[i['mimeType'] for i in g['images']])
    print('FIT',notes['glb'],flush=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(dst.with_suffix('.blend')),compress=True)
    dst.with_suffix('.json').write_text(json.dumps(notes,ensure_ascii=False,indent=2)+'\n','utf8')
    preview(bpy.context.scene,[(original,Matrix.Identity(4)),(o,Matrix.Identity(4))],dst.with_suffix('.png'))
if __name__=='__main__':trial()
