"""In Production: blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python C/crops.py
Optional argument list after -- : WK01b WK01c. Input files are read-only.
"""
import sys, json, tempfile, math
from pathlib import Path
import bpy
import numpy as np
from mathutils import Matrix, Vector
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE))
sys.dont_write_bytecode=True
from foliage import p, material, sourceTree, rgb, mix, TAU

class Hull:
    def __init__(self,name):
        self.name=name
        self.v=[];self.cols=[];self.f=[]
    def vertex(self,x,y,z,col):
        self.v.append([x,y,z]);self.cols.append(col)
        return len(self.cols)-1
    def cap(self,ring,pole=None):
        if pole is None:self.f.append(ring)
        else:
            for i in range(len(ring)):self.f.append([ring[i-1],ring[i],pole])
    def belt(self,a,b,skip=()):
        # Bridge equal angular intervals. Reversing the diagonal as needed
        # keeps the highlights continuous on the curving surfaces.
        i=j=0
        while i<len(a) or j<len(b):
            u=(i+1)*len(b);w=(j+1)*len(a)
            m=a[i%len(a)];n=b[j%len(b)]
            if u==w:
                if i not in skip:
                    self.f.append([m,a[(i+1)%len(a)],b[(j+1)%len(b)],n])
                i+=1;j+=1
            elif u<w:
                self.f.append([m,a[(i+1)%len(a)],n])
                i+=1
            else:
                self.f.append([m,b[(j+1)%len(b)],n])
                j+=1
    def mesh(self,scene):
        me=bpy.data.meshes.new(self.name)
        me.from_pydata(self.v,[],self.f)
        p.topology(me,1e-7)
        p.check(len(me.vertices)==len(self.cols),'Unexpected duplicate vertex')
        ob=bpy.data.objects.new(self.name,me)
        scene.collection.objects.link(ob)
        return ob

def seedling(v,record):
    # In the source front projection the tall, narrow shoot sits between
    # two arching leaves. Recover real endpoints and upper shoot widths before
    # fanning them out in depth around a common, closed, three-way fork.
    m=Hull('WK01b')
    left=v[v[:,0].argmin()]
    right=v[v[:,0].argmax()]
    top=v[v[:,2].argmax()]
    def midwidth(z):
        x=v[(abs(v[:,2]-z)<.007)&(abs(v[:,0]-.014)<.05),0]
        return float(np.ptp(x)*.5)
    widths=[midwidth(z) for z in [.326,.368,.403]]
    record.update(method='沿原件正投影取三叶尖和芽宽，围绕同一根冠重铺三向肉叶。中心芽朝稍后，侧叶斜向前。各叶均有闭合橢圆截面。',
        sourceXZ=[[float(a[0]),float(a[2])] for a in (left,top,right)],shootHalfWidths=widths)
    rims=[]
    for z,r,col in [(0,.023,'47682B'),(.073,.040,'638E34')]:
        ring=[m.vertex(r*math.cos((i+1)*TAU/12),r*math.sin((i+1)*TAU/12),z,rgb(col)) for i in range(12)]
        rims.append(ring)
    m.cap(rims[0],m.vertex(0,0,0,rgb('47682B')))
    m.belt(*rims)
    hub=m.vertex(0,0,.090,rgb('568237'))
    rays=[
        (top[0],.173,top[2],.25,
            [.027,.036,widths[0]*1.22,widths[1]*1.12,widths[2]*1.05],'C6E95D'),
        (left[0],-.151,left[2],.85,
            [.038,.055,.057,.045,.025],'A7D94B'),
        (right[0],-.175,right[2],.77,
            [.030,.042,.044,.035,.020],'8DCB40')]
    for blade,(dx,dy,h,bow,widths,tip) in enumerate(rays):
        start=blade*4
        # The first four boundary edges follow the fork's rim. The two
        # remaining edges share its centre with their neighbouring leaves.
        a=[rims[1][i%12] for i in range(start,start+5)]+[hub]
        phi=math.atan2(dy,dx)
        d=math.hypot(dx,dy)
        radial=Vector((math.cos(phi),math.sin(phi),0))
        cross=Vector((-math.sin(phi),math.cos(phi),0))
        zaxis=Vector((0,0,1))
        for idx,t in enumerate([.133,.323,.55,.760,.912]):
            w=widths[idx]
            de=.026+(d-.026)*(t**1.36)
            height=.076+(h-.076)*t+bow*.089*math.sin(t*math.pi)
            dh=(h-.076)+bow*.089*math.pi*math.cos(t*math.pi)
            dd=(d-.026)*1.36*t**.36
            u=(radial*dh-zaxis*dd).normalized()
            center=radial*de+zaxis*height
            b=[]
            for j in range(8):
                angle=(j-2)*TAU/8
                a0=math.cos(angle)
                a1=math.sin(angle)
                # The long axis is across the blade. Provide rounded backs
                # as well as a distinct central highlight, even edge-on.
                q=center+u*(w*.81*a0)+cross*(w*a1)
                c=mix(rgb('477F32'),rgb(tip),.22+.62*t+.15*a0-.13*a1)
                b.append(m.vertex(*q,c))
            m.belt(a,b)
            a=b
        m.cap(a,m.vertex(dx,dy,h,rgb(tip)))
    return [m]

def wheat(v,record):
    # Find the leaf tips and the four lobed bands in the raw mesh. The
    # front and back views each read as four pairs and one terminal kernel.
    left,right=v[v[:,0].argmin()],v[v[:,0].argmax()]
    def width(z):
        a=v[(abs(v[:,2]-z)<.009)&(abs(v[:,0])<.114)]
        return np.ptp(a,axis=0)[:2]*.5
    levels=[.470,.563,.650,.739]
    core=np.array([width(z) for z in levels])
    def lean(z):
        return .022*math.sin((z/.89)*math.pi-.24)+.005*math.sin(8.6*z)
    parts=[]
    m=Hull('WK01c_Stem')
    parts.append(m)
    rings=[]
    # Closed root and shared tapered leaf bases on the curved stem.
    for z in [0,.092,.162,.244,.401]:
        ring=[]
        for i,(a,b) in enumerate([(-1,-1),(1,-1),(1,1),(-1,1)]):
            q=.0135-.0025*(z/.401)
            ring.append(m.vertex(lean(z)+q*a,q*b,z,mix(rgb('648034'),rgb('B99840'),z*2.25)))
        rings.append(ring)
    m.cap(rings[0])
    for k in range(4):
        skip={1:[1],2:[3]}.get(k,[])
        m.belt(rings[k],rings[k+1],skip)
    m.cap(rings[-1])
    for j,tgt,edge,side in [(1,right,1,1),(2,left,3,-1)]:
        e=(edge+1)%4
        prev=[rings[j][edge],rings[j][e],rings[j+1][e],rings[j+1][edge]]
        h0=m.v[prev[0]][2]+.030
        for t,w in [(.32,.031),(.70,.027)]:
            center=Vector((mix(lean(h0),tgt[0],t),.094*side*t,mix(h0,tgt[2],t)+.017*math.sin(math.pi*t)))
            u=Vector((side*.77,.25*side,-.52)).normalized()*w
            r=Vector((-.34*side,.86*side,0)).normalized()*w
            ids=[]
            for angle in [-TAU/8,TAU/8,3*TAU/8,5*TAU/8]:
                c=center+u*math.cos(angle)+r*math.sin(angle)
                ids.append(m.vertex(*c,mix(rgb('689631'),rgb('BDD44F'),t+.14*math.sin(angle))))
            m.belt(prev,ids)
            prev=ids
        m.cap(prev,m.vertex(tgt[0],.100*side,tgt[2],rgb('B9CC55')))
    m=Hull('WK01c_Ear')
    parts.append(m)
    layers=[]
    # Each cluster has two substantial shoulders separated by a narrow
    # waist, plus a front and back furrow along the grain pairs.
    tiers=[(.401,.0),(.441,.88),(.488,1.),(.516,.72),
           (.543,.96),(.579,1.),(.606,.70),
           (.633,.98),(.669,1.),(.694,.72),
           (.718,.98),(.759,.97),(.795,.57)]
    for j,(z,pinch) in enumerate(tiers):
        ring=[]
        for k,(a,b) in enumerate([(0,-.41),(.61,-1),(1,0),(.61,1),(0,.41),(-.61,1),(-1,0),(-.61,-1)]):
            if j==0:
                x=.017*math.sin(k*TAU/8)
                y=-.017*math.cos(k*TAU/8)
                h=z
            else:
                w,r=core[(j-1)//3]
                x=a*w*pinch
                y=b*r*pinch
                h=z+.004*a-.0045*b
            if j==0 or k in (0,4):
                c=rgb('A76414')
            else:
                c=mix(rgb('B46817'),rgb('FFD351' if a>0 else 'FFBB3D'),(.98 if j%3==2 else .76 if j%3==1 else .18)+.08*b)
            ring.append(m.vertex(x+lean(z),y,h,c))
        if not layers:m.cap(ring)
        else:m.belt(layers[-1],ring)
        layers.append(ring)
    ring=[m.vertex(lean(.842)+.041*math.sin(i*TAU/8),-.051*math.cos(i*TAU/8),.842,rgb('FFD154')) for i in range(8)]
    m.belt(layers[-1],ring)
    m.cap(ring,m.vertex(lean(.89),0,.89,rgb('FFF07B')))
    record.update(method='沿原件取秆叶端点与四道谷粒横截面，按节位重拓饱满轮廓。秆、穗各自闭合，同一材质可分开复用，穗顶一粒。',
        leaves=[[float(a[0]),float(a[2])] for a in (left,right)],bands=levels,measuredRadii=core.tolist(),joinY=.401)
    return parts

def build(key,out):
    origin=p.read_json(HERE/key/'origin.json')
    src=HERE/key/origin['rawFile']
    p.check(p.sha(src)==origin['rawMetadata']['sha256'],'Unexpected source file')
    size=origin['fit']
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.preferences.filepaths.file_preview_type='NONE'
    scene=bpy.context.scene
    bpy.ops.import_scene.gltf(filepath=str(src),merge_vertices=False)
    bpy.context.view_layer.update()
    original,=[o for o in scene.objects if o.type=='MESH']
    me=original.data.copy()
    me.transform(original.matrix_world)
    imported=bpy.data.collections.new('SOURCE · original Tripo')
    scene.collection.children.link(imported)
    for o in list(scene.objects):
        for c in list(o.users_collection):c.objects.unlink(o)
        imported.objects.link(o)
    imported.hide_select=imported.hide_viewport=imported.hide_render=True
    m,orient=p.orient(p.points(me),size,'front',('+Z' if key=='WK01b' else '+X','+Y'),[0,0,0])
    me.transform(m)
    p.topology(me,1e-7);p.seat(me,size)
    notes={}
    raw=p.stats(me)
    hulls=(seedling if key=='WK01b' else wheat)(p.points(me),notes)
    obs=[h.mesh(scene) for h in hulls]
    allPoints=np.vstack([p.points(o.data) for o in obs])
    mid=(allPoints.min(0)+allPoints.max(0))*.5
    mid[2]=allPoints[:,2].min()
    scale=np.array(size)/np.ptp(allPoints,0)
    transform=Matrix.Diagonal((*scale,1)) @ Matrix.Translation(Vector(-mid))
    stats={};mat=None
    for h,o in zip(hulls,obs):
        me=o.data
        me.transform(transform)
        me.update()
        material(me,key,lambda i,face:h.cols[i])
        if mat:me.materials[0]=mat
        else:mat=me.materials[0]
        q=p.stats(me)
        tree,faces=sourceTree(me)
        q['nonAdjacentCrossings']=sum(1 for i,j in tree.overlap(tree) if i<j and set(faces[i]).isdisjoint(faces[j]))
        q.update(p.mesh_bounds(p.points(me)@np.array(p.GL_TO_BL)))
        stats[h.name]=q
        print(h.name,q,flush=True)
        p.check(q['components']==1 and q['signedVolume']>0 and not any(q[k] for k in
          ['boundary','nonManifold','inconsistent','degenerate','nonAdjacentCrossings']),'Bad topology')
    xyz=np.vstack([p.points(o.data) for o in obs])@np.array(p.GL_TO_BL)
    notes['rootXYZ']=xyz[xyz[:,1]<1e-6].mean(0).tolist()
    if key=='WK01b':
        # Actual post-export-space diameters of the middle ring in each
        # blade. Compare opposite vertices rather than the plant's envelope.
        notes['middleSectionH']={}
        for j,blade in enumerate(['high','left','right']):
            q=xyz[26+41*j+16:26+41*j+24]
            notes['middleSectionH'][blade]=np.linalg.norm(q[:4]-q[4:],axis=1).tolist()
            p.check(min(notes['middleSectionH'][blade])>.04,'Flattened seedling')
    else:
        # Touch at one shared cap plane. Test that neither shell cuts
        # through the other away from that plane.
        a,b=map(lambda o:sourceTree(o.data)[0],obs)
        above=notes['joinY']+1e-6
        stemHigh=[i for i,t in enumerate(obs[0].data.loop_triangles)
                  if any(obs[0].data.vertices[j].co.z>above for j in t.vertices)]
        notes['nonCapCrossings']=sum(1 for i,j in a.overlap(b) if i in stemHigh)
        p.check(notes['nonCapCrossings']==0,'Leaf cuts the ear')
        ear=p.points(obs[1].data)@np.array(p.GL_TO_BL)
        notes['kernelPairDepthsH']=[float(np.ptp(ear[i*8:i*8+8,2])) for i in [2,5,8,11]]
        p.check(min(notes['kernelPairDepthsH'])>.20,'Flattened grain')
    p.check(np.allclose(np.ptp(xyz,0)[[0,2,1]],size,rtol=0,atol=2e-6) and abs(xyz[:,1].min())<1e-6,'Bounds')
    p.pick(obs[0])
    for o in obs:o.select_set(True)
    glb=out/(key+'-play.glb')
    bpy.ops.export_scene.gltf(filepath=str(glb),export_format='GLB',check_existing=False,
      use_selection=True,export_yup=True,export_apply=False,export_skins=False,export_animations=False,
      export_texcoords=False,export_normals=True,export_materials='EXPORT',export_vertex_color='ACTIVE')
    doc=p.glb(glb)
    parts=[q for m in doc['meshes'] for q in m['primitives']]
    faces=sum(doc['accessors'][q['indices']]['count']//3 for q in parts)
    p.check(faces<=300 and all('COLOR_0' in q['attributes'] for q in parts) and not doc.get('images') and len(doc['materials'])==1,'Export mismatch')
    info=dict(id=key,source=dict(file=src.name,sha256=p.sha(src),topology=raw),script=p.sha(Path(__file__)),
      supportScripts={n:p.sha(HERE/n) for n in ['foliage.py','../props.py']},fitWDH=size,
      axes=orient,blender=bpy.app.version_string,notes=notes,geometry=stats,
      bounds=dict(**p.mesh_bounds(xyz),units='H',front='+Z',up='+Y'),
      export=dict(file=glb.name,sha256=p.sha(glb),bytes=glb.stat().st_size,
        materials=1,images=[],primitives=len(parts),triangles=faces,colors='COLOR_0'))
    for a in bpy.context.screen.areas:
        if a.type=='VIEW_3D':
            sp=a.spaces.active
            sp.overlay.show_overlays=False
            sp.shading.color_type='VERTEX'
            view=sp.region_3d
            view.view_location=(0,0,size[2]/2)
            view.view_distance=1.45*max(size)
            view.view_rotation=Vector((-.55,1,-.45)).to_track_quat('-Z','Y')
            view.view_perspective='ORTHO'
    bpy.data.texts.new('Crop construction notes').write(json.dumps(info,ensure_ascii=False,indent=2))
    blend=out/(key+'-play.blend')
    bpy.ops.wm.save_as_mainfile(filepath=str(blend),compress=True,check_existing=False)
    info['blendSha256']=p.sha(blend)
    p.write(out/(key+'-play.json'),info)
    print('PLAY',key,faces,info['export']['bytes'],flush=True)
if __name__=='__main__':
    ids=['WK01b','WK01c']
    for key in (sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ids):
        p.check(key in ids,'Unexpected crop ID')
        with tempfile.TemporaryDirectory(dir=HERE/key) as d:
            build(key,Path(d))
            p.commit(Path(d),HERE/key,[key+'-play.'+s for s in ['glb','blend','json']])

