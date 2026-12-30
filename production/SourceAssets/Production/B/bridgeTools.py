"""Reprofile the B desk props from the actual Tripo-fit silhouettes.
Run in B:
  blender --background --factory-startup --disable-autoexec --python-exit-code 2 --python bridgeTools.py -- PR07 PR08
Preserves previous revisions. Only <id>-play.* is written.
"""
from pathlib import Path
import sys, json, struct
import bpy
import numpy as np
from mathutils import Matrix
here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parent))
sys.dont_write_bytecode = True
from props import points, stats, pick, preview, glb, sha

def support_profile(original, ruler, wdh, report):
    # Incoming meshes are closed but the Tripo top-image relief has an
    # inset, badly warped seat. Keep the measured horizontal silhouette.
    # The two flat caps and the rolling edge replace that unusable relief.
    xy = points(original.data)[:, :2]
    if ruler:
        xy *= -1.  # 180 deg about up, graduations toward the player
    w,d,h = wdh
    n = 48 if ruler else 40
    r = .014 if ruler else .054
    angles = 2*np.pi*np.arange(n)/n
    normal = np.stack((np.cos(angles), np.sin(angles)), 1)
    src = np.argmax(normal @ xy.T, axis=1)
    contour = xy[src]
    core = contour * [(w-2*r)/w, (d-2*r)/d]
    # A nonzero plan inset radius keeps the edge loops separated even on
    # rays with a shared extreme vertex. The source need not be symmetric.
    periphery = np.linspace(0, np.pi/2, 5)
    low = [(r*(.11+.89*np.sin(t)), r*.89*(1-np.cos(t))) for t in periphery]
    profile = low + [(radius,h-z) for radius,z in reversed(low)]
    verts, faces = [], []
    for j,(radius,z) in enumerate(profile):
        for x,y in core + radius*normal:
            verts.append((x,y,z))
        if j:
            for i in range(n):
                a = (j-1)*n+i
                b = (j-1)*n+(i+1)%n
                faces.append((a,b,b+n,a+n))
    for start,z in [(0,0.),((len(profile)-1)*n,h)]:
        centre = len(verts)
        verts.append((0.,0.,z))
        for i in range(n):
            a,b = start+i,start+(i+1)%n
            faces.append((a,b,centre) if z else (b,a,centre))
    data = bpy.data.meshes.new(report['id']+' · level bed')
    data.from_pydata(verts, [], faces)
    data.update()
    obj = bpy.data.objects.new(report['id']+' · Live',data)
    bpy.context.scene.collection.objects.link(obj)
    for f in data.polygons:
        f.use_smooth = abs(f.normal.z)<.999
    # Quantify how much re-profiling changes the horizontal envelope.
    t = np.arange(1440)*np.pi/720
    nu = np.stack((np.cos(t),np.sin(t)),1)
    diff = np.abs((nu @ xy.T).max(1)-(nu @ points(data)[:,:2].T).max(1))
    report['silhouette'] = {
        'method':'Tripo 水平外轮廓支点采样，内收边缘再做整圈滚圆，顶底重拓扑为两个承托平面',
        'sourceVertices':len(xy), 'sourceSupportVertexIds':src.tolist(),
        'sourceSupportXY':contour.round(7).tolist(), 'profileRadiusHeight':np.round(profile,7).tolist(),
        'planEnvelopeCheck':dict(directions=len(t),p95H=float(np.percentile(diff,95)),maxH=float(np.max(diff)))}
    return obj

def rgba(rgb): return np.array([(rgb>>16)&255,(rgb>>8)&255,rgb&255],dtype=float)
def mix(a,b,t): return a+(b-a)*np.asarray(t)[...,None]
def soft(x,extent): return np.clip(.5-x/extent,0,1)

def finish(o, ruler, wdh, report):
    # One atlas, one opaque draw. Ticks and colour bands are pigment
    # only. Nothing protrudes into the cart path or the support plane.
    w,d,h = wdh
    width,height = (1024,512) if ruler else (512,512)
    uu,vv = np.meshgrid((np.arange(width)+.5)/width,(np.arange(height)+.5)/height)
    x = (uu-.5)*w/.975
    if ruler:
        # The lower 69% of the map is the +Y face. The flat underside
        # reuses the same grain frequency without the graduations.
        y = np.where(vv<.69,(vv-.35)/.66,(vv-.845)/.265)*d
        z = -y  # glTF forward
        warp = .016*np.sin(2.22*x+4*y)+.007*np.sin(9*x+2*y)+y
        v = np.sin(26*warp+.18*np.sin(15*x)) + .58*np.sin(115*warp) + .36*np.cos(182*warp)
        color = mix(rgba(0xe6ad6e),rgba(0xf2c383), .43+.28*z+.12*np.cos(2.16*x))
        color += v[...,None]*1.95
        # One long side only, grouped in fours as on the reference sheet.
        unit = 3.84/38
        i = np.clip(np.rint((x+1.92)/unit).astype(int),0,38)
        major = (i%4)==1
        line = np.where(major,.014,.011)
        length = np.where(major,.415,.216)
        dx = abs(x+1.92-unit*i)
        ends = np.maximum(.603-length-z,z-.603)
        mark = soft(np.hypot(dx,np.maximum(0,ends+.011))-line,.0045)
        top = vv<.69
        color = mix(color,rgba(0x70432b),mark*top)
        rail = soft(np.maximum(abs(x)-1.899,abs(z+.542)-.0048),.005)*top
        color = mix(color,rgba(0x995d38),rail)
        centres=np.arange(39)
        report['colour'] = dict(wood='淡榉木底色与浅木纹，刻度重绘在 +Z 长边，无凸字',marks=len(centres),major=int(np.sum((centres%4)==1)),
            ticksTopXYZ=[[-1.92,h,.603],[1.92,h,.603]],pigment='#70432b')
    else:
        z = (.5-vv)*d/.975
        color = mix(rgba(0x98c9bc),rgba(0xabd6c6),.55-.26*x-.25*z)
        # Follow the old mint inset as a printed tone shift. A narrow
        # two-tone witness stripe helps the live object read at table scale.
        qx = np.abs(x)-.67
        qz = np.abs(z)-.553
        sd = np.hypot(np.maximum(qx,0),np.maximum(qz,0))+np.minimum(np.maximum(qx,qz),0)-.05
        color = mix(color,rgba(0x73ada4),soft(sd,.005))
        mint = mix(rgba(0xa6d1bd),rgba(0xc6e3c7),.52-.31*z-.21*x)
        color = mix(color,mint,soft(sd+.011,.005))
        band = np.abs(x+.484)
        color = mix(color,rgba(0xfff3d9),soft(band-.069,.004))
        color = mix(color,rgba(0xe87767),soft(band-.031,.004))
        report['colour'] = dict(primary='灰薄荷绿，印色模拟图册浅内框',stripe='乳白与珊瑚红细条为实机辨识补色，未加纸套',
            x=-.484,creamWidth=.138,coralWidth=.062)
    px = np.ones((height,width,4),np.float32)
    px[:,:,:3] = np.clip(color/255,0,1)
    label = 'Beech' if ruler else 'Mint'
    image = bpy.data.images.new(label+' · pigment',width,height,alpha=False,float_buffer=False)
    image.colorspace_settings.name = 'sRGB'
    image.pixels.foreach_set(px.ravel())
    image.update()
    image.file_format='PNG'
    image.pack()
    m = bpy.data.materials.new(label)
    if not m.node_tree: m.use_nodes=True
    o.data.materials.append(m)
    sh = m.node_tree.nodes.get('Principled BSDF')
    sh.inputs['Roughness'].default_value = .68 if ruler else .78
    sh.inputs['Specular IOR Level'].default_value = .23
    tex = m.node_tree.nodes.new('ShaderNodeTexImage')
    tex.location = (-560,275)
    tex.image=image
    m.node_tree.links.new(tex.outputs[0],sh.inputs['Base Color'])
    m.node_tree.nodes.active = tex
    uv = o.data.uv_layers.new(name='Colour')
    for f in o.data.polygons:
        up = f.center.z>h*.94
        for i in f.loop_indices:
            x,y,_ = o.data.vertices[o.data.loops[i].vertex_index].co
            v = (.35+.66*y/d if up else .845+.265*y/d) if ruler else .5+.975*y/d
            uv.uv[i].vector = (.5+.975*x/w,v)

def verify(g,path,ruler,wdh,report):
    data=path.read_bytes()
    offset=28+struct.unpack_from('<I',data,12)[0]
    def array(i):
        a=g['accessors'][i]
        b=g['bufferViews'][a['bufferView']]
        assert 'byteStride' not in b
        c=b.get('byteOffset',0)+a.get('byteOffset',0)
        cols={'VEC3':3,'VEC2':2,'SCALAR':1}[a['type']]
        dtype={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]
        return np.frombuffer(data,dtype,count=a['count']*cols,offset=c+offset).reshape(-1,cols)
    assert len(g['meshes'])==len(g['materials'])==len(g['images'])==1
    assert len(g['meshes'][0]['primitives'])==1
    assert all(not {'matrix','rotation','translation','scale'}.intersection(n) for n in g['nodes'])
    p=g['meshes'][0]['primitives'][0]
    pos=array(p['attributes']['POSITION']).astype(float)
    tri=pos[array(p['indices']).reshape(-1,3)]
    w,d,h=wdh
    assert np.allclose(pos.min(0),[-w/2,0,-d/2],atol=1e-6)
    assert np.allclose(pos.max(0),[w/2,h,d/2],atol=1e-6)
    report['boundsXYZ']=[pos.min(0).tolist(),pos.max(0).tolist()]
    # Test the *exported* triangles of both planar caps for every corner
    # of the required support rectangle. Also sweep a grid over its area.
    ww,dd=(3.90,1.15) if ruler else (1.40,1.20)
    u,z=np.meshgrid(np.linspace(-ww/2,ww/2,81),np.linspace(-dd/2,dd/2,37))
    grid=np.stack((u.ravel(),z.ravel()),1)
    report['planeChecks']=[]
    for y in [0,h]:
        planar=tri[np.max(abs(tri[:,:,1]-y),1)<1e-6][:,:,[0,2]]
        e=np.roll(planar,-1,axis=1)-planar
        rel=grid[None,None,:,:]-planar[:,:,None,:]
        cross=e[:,:,None,0]*rel[:,:,:,1]-e[:,:,None,1]*rel[:,:,:,0]
        covered=np.any(np.min(cross*(1 if y==0 else -1),axis=1)>=-1e-10,axis=0)
        assert np.all(covered),(ruler,y,grid[~covered][:4])
        report['planeChecks'].append(dict(y=y,rectangleXZ=[ww,dd],tested=len(grid),hits=int(covered.sum()),flatTriangles=len(planar)))
    report['glb']=dict(file=path.name,sha256=sha(path),bytes=len(data),triangles=len(tri),draws=1,images=[g['images'][0]['mimeType']])

def trial(k):
    assert k in ('PR07','PR08')
    folder=here/k
    src=folder/(k+'-fit.blend')
    provenance=json.loads((folder/'origin.json').read_text('utf8'))
    wdh=provenance['fit']
    ruler=k=='PR07'
    bpy.ops.wm.open_mainfile(filepath=str(src),load_ui=False,use_scripts=False)
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.preferences.filepaths.file_preview_type='NONE'
    original=next(x for x in bpy.context.scene.objects if x.type=='MESH' and x.name==k)
    original.hide_render=True
    original.hide_set(True)
    report=dict(id=k,source=src.name,sha256=sha(src),script=sha(Path(__file__)),blender=bpy.app.version_string,
        task=provenance['taskId'],model=provenance['modelId'],rawSHA256=sha(folder/(k+'-raw.glb')),
        sizeWDH=wdh,pivot='glTF +Y up, +Z front, centre of floor at zero',horizontalRotationDegrees=180 if ruler else 0,
        process='取 Tripo 试装件的水平轮廓点，重新整平滚边，重绘单张色图，保留隐藏原试装网格',
        pending=['实机放置、搭接与动态通行复核'])
    assert report['rawSHA256']==provenance['rawMetadata']['sha256']
    result=support_profile(original,ruler,wdh,report)
    finish(result,ruler,wdh,report)
    pick(result)
    result.data.update()
    bpy.context.view_layer.update()
    v=points(result.data)
    report['bounds']=[np.min(v,axis=0).tolist(),np.max(v,axis=0).tolist()]
    report['mesh']=m=stats(result.data)
    assert m['components']==1 and m['signedVolume']>0
    assert not any(m[key] for key in ('boundary','inconsistent','degenerate','nonManifold'))
    label=k+'-play'
    path=folder/(label+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',use_selection=True,export_animations=False,
        export_skins=False,export_normals=True,export_texcoords=True,export_image_format='AUTO')
    verify(glb(path),path,ruler,wdh,report)
    bpy.ops.wm.save_as_mainfile(filepath=str(folder/(label+'.blend')),compress=True)
    (folder/(label+'.json')).write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n','utf8')
    print('FIT',k,report['glb'],report['planeChecks'],flush=True)
    preview(bpy.context.scene,[(original,Matrix.Identity(4)),(result,Matrix.Identity(4))],folder/(label+'.png'))

if __name__=='__main__':
    for key in sys.argv[sys.argv.index('--')+1:]:
        trial(key)
