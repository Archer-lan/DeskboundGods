"""B/FE01 and FE03 from the Tripo silhouettes and moon artwork.
blender --background --factory-startup --disable-autoexec --python-exit-code 2 --python moonTable.py -- FE03 FE01
"""
import sys,json,math,bpy,bmesh,numpy as np
from pathlib import Path
from mathutils import Vector, Matrix
from mathutils.geometry import tessellate_polygon,barycentric_transform
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parent))
sys.dont_write_bytecode=True
from props import glb,points,stats,sha,pick,preview

def rgb(h):return np.array([h>>16,(h>>8)&255,h&255],float)
def mix(a,b,k):return a+(b-a)*np.asarray(k)[...,None]
def mask(dist,aa=.002):return np.clip(.5-dist/aa,0.,1.)
def rounded(x,y,w,h,r):
    q=np.abs(x)-w+r
    p=np.abs(y)-h+r
    return np.hypot(np.maximum(q,0),np.maximum(p,0))+np.minimum(np.maximum(q,p),0)-r

def object_mesh(k,vs,faces):
    me=bpy.data.meshes.new(k+' · glaze' if k=='FE03' else k+' · cut stock')
    me.from_pydata(vs,[],faces)
    me.update()
    obj=bpy.data.objects.new(k+' · Live',me)
    bpy.context.scene.collection.objects.link(obj)
    pick(obj)
    return obj

def pigment(o,colour,uv,name,rough):
    im=bpy.data.images.new(name,width=512,height=512,alpha=False,float_buffer=False)
    im.colorspace_settings.name='sRGB'
    rgba=np.ones((512,512,4),np.float32)
    rgba[:,:,:3]=np.clip(colour/255,0,1)
    im.pixels.foreach_set(rgba.ravel())
    im.update()
    im.file_format='PNG'
    im.pack()
    m=bpy.data.materials.new(name)
    if not m.node_tree:m.use_nodes=True
    bsdf=m.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Roughness'].default_value=rough
    bsdf.inputs['Specular IOR Level'].default_value=.34 if rough<.5 else .18
    node=m.node_tree.nodes.new('ShaderNodeTexImage')
    node.image=im
    node.location=(-520,295)
    m.node_tree.links.new(node.outputs[0],bsdf.inputs['Base Color'])
    m.node_tree.nodes.active=node
    o.data.materials.append(m)
    tex=o.data.uv_layers.new(name='Decoration')
    for f in o.data.polygons:
        for i in f.loop_indices:
            p=o.data.vertices[o.data.loops[i].vertex_index].co
            tex.uv[i].vector=uv(p,f)
    o.data.update()

def source_moon(src,x,y):
    # Read the gold pigment through the original texture islands rather
    # than tracing a generic moon. The crescent is sampled on the +Y side.
    me=src.data
    layer=me.uv_layers.active
    im=next(n.image for n in me.materials[0].node_tree.nodes if n.type=='TEX_IMAGE')
    w,h=im.size[:]
    data=np.empty(w*h*4,dtype=np.float32)
    im.pixels.foreach_get(data)
    px=data.reshape(h,w,4)
    lookup={}
    alpha=np.zeros_like(x)
    for i,j in zip(*np.where(x*x+y*y<.144**2)):
        ok,pt,_,k=src.ray_cast((x[i,j],y[i,j],1),(0,0,-1))
        assert ok
        if k not in lookup:
            f=me.polygons[k]
            lookup[k]=[me.vertices[a].co.copy() for a in f.vertices]+[Vector((*layer.uv[a].vector,0)) for a in f.loop_indices]
        uv=barycentric_transform(pt,*lookup[k])
        a=px[int(h*uv.y)%h,int(w*uv.x)%w]
        alpha[i,j]=np.clip((.48-a[2])/.255,0,1)
    for _ in range(3):
        alpha=.4*alpha+.15*sum(np.roll(alpha,k,j) for k in (-1,1) for j in [0,1])
    return np.clip((alpha-.11)/.78,0,1)

def plate(src,report):
    p=points(src.data)
    n=40
    angle=np.arange(n)*2*math.pi/n
    unit=np.column_stack((np.cos(angle),np.sin(angle)))
    support=np.argmax(unit@p[:,:2].T,axis=1)
    outline=unit*np.sum(unit*p[support,:2],axis=1)[:,None]
    outline*=.68/np.ptp(outline,axis=0)
    outline-=(outline.min(0)+outline.max(0))*.5
    # The six trays are fixed at table+0.045 and the portions at
    # table+0.055. With a 1.5 Y mount the flat bed meets that datum.
    bed=.055/1.5
    loops=[(.153,.009),(.166,.005),(.173,0),(.205,0),(.216,.005),
        (.248,.009),(.298,.023),(.329,.042),(.338,.050),(.34,.058),
        (.337,.065),(.33,.068),(.317,.067),(.296,.053),(.268,.040),(.251,bed)]
    vs=[(x*r/.34,y*r/.34,z) for r,z in loops for x,y in outline]
    fs=[]
    for j in range(len(loops)-1):
        for i in range(n):
            a=j*n+i
            b=j*n+(i+1)%n
            fs.append((a,b,b+n,a+n))
    for base,z in [(0,.009),((len(loops)-1)*n,bed)]:
        v=len(vs)
        vs.append((0,0,z))
        for i in range(n):
            a,b=base+i,base+(i+1)%n
            fs.append((a,b,v) if base else (b,a,v))
    obj=object_mesh('FE03',vs,fs)
    for f in obj.data.polygons:f.use_smooth=abs(f.normal.z)<.999
    u,v=np.meshgrid((np.arange(512)+.5)/512,(np.arange(512)+.5)/512)
    x,y=(u-.5)*.72,(v-.5)*.72
    r=np.hypot(x,y)
    colour=mix(rgb(0xfff7e1),rgb(0xffebc5),np.clip((r-.225)*9,0,1))
    colour=mix(colour,rgb(0xf0bf7b),mask(abs(r-.255)-.0017))
    colour=mix(colour,rgb(0xdb8733),mask(abs(r-.314)-.0055))
    colour=mix(colour,rgb(0xfffaf0),mask(abs(r-.329)-.008))
    alpha=source_moon(src,x,y)
    assert np.sum(alpha>.5)>4500
    gold=mix(rgb(0xeb8d1d),rgb(0xffc22f),np.clip(.57+y*3.6,0,1))
    colour=mix(colour,gold,alpha)
    def uv(p,f):
        return (.5+p.x/.72,.5+p.y/.72) if f.center.z>.032 else (.065,.066)
    pigment(obj,colour,uv,'Honey moon',.44)
    report.update(process='取 Tripo 原水平外轮廓四十个方向支点，按实机落菜高度重建圈足和浅弧釉口。由原件上表面逐点回采麦金月纹，重配暖白釉与金线。',
        supportVertices=support.tolist(),radialProfile=loops,moonPigmentPixels=int(np.sum(alpha>.5)),
        mount=dict(holder='moon plate',offsetXYZ=[0,-.045,0],scaleXYZ=[1,1.5,1],foodSurface=.055,flatDiameter=.502))
    return obj

def perimeter(src):
    # Recover all three contours from the fitted paper's true front
    # projection. The Tripo mesh has rolled edges and a suspended eyelet.
    step=.0018
    w,h=676,736
    x=(np.arange(w)-(w-1)/2)*step
    y=(np.arange(h)-(h-1)/2)*step+.645
    solid=np.zeros((h,w),bool)
    for j,t in enumerate(y):
        solid[j]=[src.ray_cast((a,-1,t),(0,1,0))[0] for a in x]
    # Oriented perimeter segments of the rasterized projection.
    edges={}
    for dx,dy in [(1,0),(0,1),(-1,0),(0,-1)]:
        jj,ii=np.where(solid&~np.roll(solid,(-dy,-dx),axis=(0,1)))
        for i,j in zip(ii,jj):
            a=(int(2*i+dx+dy),int(2*j+dy-dx))
            b=(int(2*i+dx-dy),int(2*j+dy+dx))
            edges.setdefault(a,[]).append(b)
    loops=[]
    while edges:
        start=next(iter(edges))
        ring=[]
        a=start
        while not ring or a!=start:
            ring.append(a)
            b=edges[a].pop()
            if not edges[a]:del edges[a]
            a=b
        if len(ring)>50:
            line=np.array(ring)*step/2+[x[0],y[0]]
            loops.append(line)
    loops.sort(key=lambda p:np.ptp(p[:,0]),reverse=True)
    assert len(loops)>=3
    return loops[:3]

def simplify(line,eps):
    p=sum(np.roll(line,k,axis=0) for k in range(-4,5))/9
    p=np.roll(p,-int(np.argmax(p[:,1])),axis=0)
    def keep(a):
        if len(a)<3:return a[:1]
        d=a[-1]-a[0]
        length=np.linalg.norm(d)
        if length<eps*.5:return a[:1]
        dist=np.abs((a-a[0])@np.array([-d[1],d[0]]))/length
        j=np.argmax(dist)
        if dist[j]<eps:return a[:1]
        return np.vstack([keep(a[:j+1]),keep(a[j:])])
    i=int(np.argmin(p[:,1]))
    return np.vstack([keep(p[:i+1]),keep(np.vstack((p[i:],p[:1])))])

def card(src,report):
    outlines=perimeter(src)
    outer,cut,eye=[simplify(loop,eps) for loop,eps in zip(outlines,[.0027,.0017,.0019])]
    def align(poly,w,h,cy):
        return (poly-(poly.max(0)+poly.min(0))*.5)*([w,h]/np.ptp(poly,axis=0))+[0,cy]
    outer=align(outer,1.18,1.29,.645)
    eye=align(eye,.111,.111,1.125)
    print('CONTOURS',[(len(a),a.min(0),a.max(0)) for a in (outer,cut,eye)],flush=True)
    flat=np.vstack((outer,cut,eye))
    cap=tessellate_polygon([[Vector((x,y,0)) for x,y in ring] for ring in (outer,cut,eye)])
    n=len(flat)
    vs=[(x,side,y) for side in [-.0175,.0175] for x,y in flat]
    fs=[tuple(f) for f in cap]+[tuple(i+n for i in reversed(f)) for f in cap]
    offset=0
    for ring in [outer,cut,eye]:
        for i in range(len(ring)):
            a=offset+i
            b=offset+(i+1)%len(ring)
            fs.append((a,b,b+n,a+n))
        offset+=len(ring)
    obj=object_mesh('FE01',vs,fs)
    bm=bmesh.new()
    bm.from_mesh(obj.data)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()
    bev=obj.modifiers.new('Round paper edge','BEVEL')
    bev.width=.0038
    bev.limit_method='ANGLE'
    bev.angle_limit=math.radians(47)
    bev.segments=1
    bpy.ops.object.modifier_apply(modifier=bev.name)
    u,v=np.meshgrid((np.arange(512)+.5)/512,(np.arange(512)+.5)/512)
    x,y=(u-.5)*1.22,(v-.5)*1.336
    colour=mix(rgb(0xffe2a1),rgb(0xfff3cd),.47+.47*y-.24*x)
    edge=rounded(x,y,.538,.593,.075)
    colour=mix(colour,rgb(0xc57830),mask(abs(edge)-.008,.003))
    colour=mix(colour,rgb(0xf3bc4a),mask(abs(edge+.022)-.003,.003))
    # Deep ink behind the cut and a narrow pair of gold keylines.
    a,b=x,y+.053
    r=np.hypot(a,b)
    navy=mix(rgb(0x344d73),rgb(0x26344c),.66+y)
    colour=mix(colour,navy,mask(r-.434))
    colour=mix(colour,rgb(0xd89733),mask(abs(r-.435)-.010))
    colour=mix(colour,rgb(0xffcf63),mask(abs(r-.417)-.0028))
    # Four-point, asymmetric stars with a warm bright centre.
    def star(colour,x,y,r,t):
        rad=np.abs((x*t[0]-y*t[1])/r)**.62+np.abs((x*t[1]+y*t[0])/(r*1.34))**.62
        colour=mix(colour,rgb(0xffc442),mask(rad-1,.063))
        return mix(colour,rgb(0xffef9b),mask(rad-.61,.08))
    for cx,cy,sz,theta in [(.179,.067,.078,-.20),(.277,-.118,.037,.30),(.128,.207,.032,.19),
                            (-.391,.417,.046,.12),(.391,.417,.046,-.12)]:
        colour=star(colour,x-cx,y-cy,sz,[math.cos(theta),math.sin(theta)])
    for cx,cy in [(.291,.143),(.11,-.106),(.195,.231),(-.145,.29),(.235,-.056),(-.30,.14)]:
        colour=mix(colour,rgb(0xffdd83),mask(np.hypot(x-cx,y-cy)-.011))
    # Slim ribbon, gold waist and eyelet. No duplicate glowing insert.
    colour=mix(colour,rgb(0xc55536),mask(rounded(x,y+.529,.436,.025,.012)))
    colour=mix(colour,rgb(0xf2ae34),mask(np.abs(x)+abs(y+.529)-.061))
    colour=mix(colour,rgb(0xffedba),mask(np.abs(x)+abs(y+.529)-.030))
    ring=np.hypot(x,y-.480)
    colour=mix(colour,rgb(0x9a5422),mask(ring-.092))
    colour=mix(colour,rgb(0xe8a136),mask(ring-.085))
    colour=mix(colour,rgb(0xffde73),mask(abs(ring-.066)-.007))
    pigment(obj,colour,lambda p,f:(.5+p.x/1.22,.5+(p.z-.645)/1.336),'Invitation · starlit gold',.71)
    obj['crescentXY']=[round(x,7) for x in (cut-[0,.620]).flatten().tolist()]
    report.update(process='自 Tripo 试装件正面逐列投影，提取外缘、月牙孔、穿绳孔。校平纸面并为边缘倒角，双面同图，挂绳孔对齐，金线和星纹保留原本光效的位置。',
        originalPerimeterSamples=[len(a) for a in outlines],retainedContours=[len(outer),len(cut),len(eye)],
        mount=dict(holder='moon invitation',offsetXYZ=[0,-.620,.006],eyeInPaperXY=[0,.505],
            litCrescent='Mesh.userData.crescentXY is an array of x,y pairs in the parent paper frame, set glow.position.z=.006'))
    return obj

def trial(k):
    assert k in ('FE03','FE01')
    folder=here/k
    src=folder/(k+'-fit.blend')
    dst=folder/(k+'-play.glb')
    meta=json.loads((folder/'origin.json').read_text('utf8'))
    report=dict(id=k,source=src.name,sha256=sha(src),script=sha(Path(__file__)),blender=bpy.app.version_string,task=meta['taskId'],
        model=meta['modelId'],rawSHA256=sha(folder/(k+'-raw.glb')),sizeWDH=meta['fit'],pivot='glTF +Y up, +Z front, bottom centre')
    assert report['rawSHA256']==meta['rawMetadata']['sha256']
    bpy.ops.wm.open_mainfile(filepath=str(src),load_ui=False,use_scripts=False)
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.preferences.filepaths.file_preview_type='NONE'
    original=bpy.data.objects[k]
    original.hide_render=True
    original.hide_set(True)
    obj=(plate if k=='FE03' else card)(original,report)
    pick(obj)
    bpy.context.view_layer.update()
    report['mesh']=m=stats(obj.data)
    print('TOPOLOGY',m,flush=True)
    assert m['components']==1 and m['signedVolume']>0
    assert not any(m[a] for a in ('boundary','nonManifold','degenerate','inconsistent'))
    v=points(obj.data)
    report['bounds']=[np.min(v,0).tolist(),np.max(v,0).tolist()]
    assert np.allclose(np.ptp(v,0),meta['fit'],atol=1e-5),report['bounds']
    if k=='FE03':
        assert m['triangles']<=1300
        heights=[obj.ray_cast((r*math.cos(t),r*math.sin(t),1),(0,0,-1))[1].z for r in (.010,.12,.18,.245) for t in np.linspace(.003,math.tau,51)]
        report['test']=dict(plateSurface=[min(heights),max(heights)],tested=len(heights))
        assert np.max(abs(np.asarray(heights)*1.5-.055))<1e-6
    else:
        for x,z,solid in [(0,1.125,False),(-.206,.607,False),(.4,.740,True),(.1,.65,True)]:
            for sign in [-1,1]:
                assert obj.ray_cast((x,sign,z),(0,-sign,0))[0]==solid,(x,z,solid)
        report['test']=dict(rays=8,moonAndEyeletThrough=True)
    bpy.ops.export_scene.gltf(filepath=str(dst),export_format='GLB',use_selection=True,export_animations=False,export_skins=False,
        export_extras=True,export_normals=True,export_texcoords=True,export_image_format='AUTO')
    g=glb(dst)
    prim=g['meshes'][0]['primitives']
    assert len(g['meshes'])==len(prim)==len(g['materials'])==1
    if k=='FE01':
        assert len(g['nodes'][0]['extras']['crescentXY'])==report['retainedContours'][1]*2
    a=g['accessors'][prim[0]['attributes']['POSITION']]
    report['boundsXYZ']=[a['min'],a['max']]
    report['glb']=dict(file=dst.name,sha256=sha(dst),bytes=dst.stat().st_size,triangles=g['accessors'][prim[0]['indices']]['count']//3,
        draws=1,images=[i['mimeType'] for i in g['images']])
    print('FIT',report['glb'],flush=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(dst.with_suffix('.blend')),compress=True)
    dst.with_suffix('.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n','utf8')
    preview(bpy.context.scene,[(original,Matrix.Identity(4)),(obj,Matrix.Identity(4))],dst.with_suffix('.png'))

if __name__=='__main__':
    for key in sys.argv[sys.argv.index('--')+1:]:trial(key)
