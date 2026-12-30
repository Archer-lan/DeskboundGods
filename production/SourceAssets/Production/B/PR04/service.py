"""Blender 5.3. Rebuild the two original Tripo props for the tabletop.
blender --background --factory-startup --disable-autoexec --python-exit-code 2 --python service.py
"""
from pathlib import Path
from hashlib import sha256
from math import sin,cos,pi,hypot
import json,struct,sys
import bmesh,bpy,numpy as np
from mathutils import Vector,Euler
from mathutils.geometry import delaunay_2d_cdt

BASE=Path(__file__).resolve().parent.parent
def sha(p):
    return sha256(p.read_bytes()).hexdigest()

def rgb(h):
    def to_linear(c):
        a=c/255
        return a/12.92 if a<.04045 else ((a+.055)/1.055)**2.4
    return tuple(to_linear((h>>i)&255) for i in (16,8,0))+(1.,)

def points(mesh):
    return np.array([v.co[:] for v in mesh.vertices])

class Form:
    def __init__(self,source):
        self.v=[];self.faces=[];self.colours=[]
        self.source=source
        self.cuts=[]
    def vertex(self,p):
        self.v.append(tuple(p))
        return len(self.v)-1
    def face(self,f,h):
        self.faces.append(f);self.colours.append(h)
    def strip(self,A,B,h,closed=True):
        for i in range(len(A)-int(not closed)):
            j=(i+1)%len(A)
            self.face([A[i],A[j],B[j],B[i]],h)
    def fit(self,w,d,z,arc,side,strength):
        # Cast inward at a given height on the actual Tripo shell. Reject
        # isolated chipped edges and re-seat the cross-section to size.
        xy=[]
        for i in range(4):
            a=i*pi/2
            cx=cos(a+pi/4)*2**.5*(w/2-arc)
            cy=sin(a+pi/4)*2**.5*(d/2-arc)
            for j in range(side+1):
                u=a+j*pi/2/side
                xy.append((cx+arc*cos(u),cy+arc*sin(u)))
            fractions=[.30,.70] if side==6 else [.232,.293,.5,.707,.768]
            for t in fractions:
                if i%2==0: xy.append((cx*(1.-2*t),cy+arc*(1 if i==0 else -1)))
                else: xy.append((cx+arc*(-1 if i==1 else 1),cy*(1.-2*t)))
        found=[]
        for x,y in xy:
            hit,p,_,_=self.source.ray_cast(Vector((3*x,3*y,z)),Vector((-x,-y,0)).normalized())
            if not hit:raise ValueError((x,y,z))
            found.append((p.x,p.y))
        size=np.array([w,d])
        found=np.asarray(found)
        self.cuts.append(dict(z=z,hitCount=len(found),sourceWD=np.ptp(found,axis=0).round(6).tolist()))
        found=(found-found.min(0))/np.ptp(found,axis=0)*size-size/2
        blended=np.array(xy)+(found-np.array(xy))*strength
        return (blended-blended.min(0))/np.ptp(blended,axis=0)*size-size/2
    def mesh(self,k):
        m=bpy.data.meshes.new(k+'_Retopo')
        m.from_pydata(self.v,[],self.faces)
        m.update()
        mat=bpy.data.materials.new(k+'_Clay')
        mat.roughness=.74
        mat.metallic=.025 if k=='PR04' else 0
        m.materials.append(mat)
        colours=m.color_attributes.new(name='Clay',type='FLOAT_COLOR',domain='CORNER')
        for p,h in zip(m.polygons,self.colours):
            p.use_smooth=True
            for li in p.loop_indices:
                colours.data[li].color=rgb(h)
        m.color_attributes.active_color=colours
        bm=bmesh.new();bm.from_mesh(m)
        bmesh.ops.triangulate(bm,faces=bm.faces[:],quad_method='BEAUTY')
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
        if bm.calc_volume(signed=True)<0:bmesh.ops.reverse_faces(bm,faces=bm.faces[:])
        bad=sum(not e.is_contiguous for e in bm.edges)
        small=sum(f.calc_area()<1e-9 for f in bm.faces)
        print(k,len(self.v),len(bm.faces),bad,small)
        if bad:print('bad',[(len(e.link_faces),e.verts[0].index,e.verts[1].index) for e in bm.edges if not e.is_contiguous])
        assert bad==0 and small==0
        bm.to_mesh(m);bm.free()
        m.update()
        obj=bpy.data.objects.new(k+'_Service',m)
        bpy.context.scene.collection.objects.link(obj)
        return obj

def tin(form):
    # Re-sample folded tin, retaining its gently bowed sides. The new
    # interior continues under the mouth rather than filling the lid.
    body=form.fit(3.32,2.52,.678,.255,3,.62)
    base=form.fit(3.32,2.52,.137,.255,3,.58)
    rim=form.fit(3.40,2.60,1.163,.262,3,.38)
    teal=0x72ada2; dark=0x518a90
    gold=0xf6b551;warm=0xf8ce7d
    mint=0xc9d7b2;wall=0x9bbf9b;cream=0xffe4bb
    prior=None
    for p,w,d,h,colour,drop in [
            (base,3.11,2.31,0,dark,0),(base,3.23,2.44,.022,dark,0),
            (base,3.30,2.50,.073,teal,0),(base,3.33,2.53,.105,dark,0),
            (base,3.34,2.54,.156,dark,0),(base,3.31,2.51,.186,dark,0),
            (body,3.31,2.51,.205,teal,0),(body,3.31,2.51,.690,teal,0),
            (rim,3.31,2.51,1.113,teal,.275),(rim,3.375,2.575,1.139,gold,.275),
            (rim,3.40,2.60,1.18,gold,.275),(rim,3.395,2.595,1.215,gold,.275),
            (rim,3.35,2.55,1.25,warm,.275),(rim,3.23,2.43,1.25,warm,.275),
            (rim,3.17,2.37,1.225,gold,.275),(body,3.135,2.335,1.169,mint,.275),
            (body,3.10,2.30,.254,wall,0),(base,3.038,2.238,.180,mint,0),
            (base,2.918,2.118,.161,cream,0),(base,2.83,2.03,.161,cream,0)]:
        q=p/np.ptp(p,axis=0)*np.array([w,d])
        row=[]
        for x,y in q:
            rise=max(0,min(1,(.76-abs(x))/.167)) if y<-.9 else 0
            row.append(form.vertex((x,y,h-drop*rise)))
        if prior is None:form.face(row[::-1],dark)
        else:form.strip(prior,row,colour)
        prior=row
    form.face(prior,cream)
    return dict(interiorH=.161,notchH=.975,method='原件三层水平截面重拓扑，去除实心盒盖，续接前方缺口、卷边、内壁与底衬。')

def cookie(form):
    raw=points(form.source.data)
    shape=form.fit(1.2,1.,.072,.218,6,.83)
    edge=form.fit(1.2,1.,.094,.218,6,.62)
    toast=0xce7937;dark=0xb56331;top=0xffbf58;light=0xffcd6b
    prior=None
    for p,w,d,h,colour in [
        (shape,1.105,.905,0,dark),(shape,1.173,.973,.012,toast),
        (shape,1.2,1.,.040,toast),(shape,1.2,1.,.166,0xe69947),
        (edge,1.187,.986,.188,0xe79a48),(edge,1.15,.950,.204,0xf0ad50),
        (edge,1.099,.899,.201,0xe89a41),(edge,1.078,.878,.208,light)]:
        row=[form.vertex((x*w/1.2,y*d,h)) for x,y in p]
        if prior is None:form.face(row[::-1],dark)
        else:form.strip(prior,row,colour)
        prior=row
    # Use the 12 measured stud centres and turn their long shanks into
    # shallow thumbprints. Only the crown of the chip remains proud.
    marks=[]
    for x in [-.372,-.123,.123,.372]:
        for y in [-.27,.00,.27]:
            p=raw[(raw[:,2]>.172)&(np.abs(raw[:,0]-x)<.06)&(np.abs(raw[:,1]-y)<.056)]
            assert len(p)>2
            marks.append(p.mean(0)[:2].tolist())
    # Bake the original fracture path into the top topology.
    crack=[]
    for y in [-.416,-.322,-.111,.071,.304,.416]:
        t=raw[(raw[:,0]>.151)&(raw[:,0]<.316)&(raw[:,2]>.142)&(abs(raw[:,1]-y)<.033)]
        assert len(t)>0
        crack.append((float(np.median(t[:,0])),y))
    cxy=[Vector(form.v[i][:2]) for i in prior]
    paths=[list(range(len(prior)))]
    def path(points):
        paths.append(list(range(len(cxy),len(cxy)+len(points))))
        cxy.extend(Vector(p) for p in points)
    for x,y in marks:path([(x+.038*cos(i*pi/3),y+.038*sin(i*pi/3)) for i in range(6)])
    path([(x+.009,y) for x,y in crack]+[(x-.009,y) for x,y in reversed(crack)])
    verts,edges,fs,oi,oe,of=delaunay_2d_cdt(cxy,[],paths,1,.000001,True)
    ids=prior+[form.vertex((p.x,p.y,.208)) for p in cxy[len(prior):]]
    mapping=[ids[ind[0]] for ind in oi]
    for f,source in zip(fs,of):
        if source==[0]:form.face([mapping[i] for i in f],top)
    assert len(verts)==len(cxy)
    for i,(x,y) in enumerate(marks):
        ring=[ids[j] for j in paths[i+1]]
        core=[form.vertex((x+.029*cos(j*pi/3),y+.029*sin(j*pi/3),.204)) for j in range(6)]
        form.strip(ring,core,0xb46a31)
        dot=form.vertex((x,y,.220))
        for j,a in enumerate(core):form.face([a,core[(j+1)%len(core)],dot],0x783d27)
    line=[ids[i] for i in paths[-1]]
    form.strip(line[:6],line[6:][::-1],0x874524,closed=False)
    return dict(markCenters=marks,fracture=crack,method='原件两层饼边截面、十二凸点及裂纹中心线重拓扑。保留外形，将长钉收为浅褐圆印。')

def process(k):
    folder=BASE/k
    original=folder/(k+'-fit.blend')
    raw=folder/(k+'-raw.glb')
    origin=json.loads((folder/'origin.json').read_text(encoding='utf-8-sig'))
    assert sha(raw)==origin['rawMetadata']['sha256']
    bpy.ops.wm.open_mainfile(filepath=str(original),load_ui=False,use_scripts=False)
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.preferences.filepaths.file_preview_type='NONE'
    source=bpy.data.objects[k]
    form=Form(source)
    info=tin(form) if k=='PR04' else cookie(form)
    obj=form.mesh(k)
    for ob in list(bpy.context.scene.objects):
        if ob!=obj:bpy.data.objects.remove(ob,do_unlink=True)
    bpy.data.orphans_purge(do_recursive=True)
    obj['taskId']=origin['taskId']
    obj.select_set(True)
    bpy.context.view_layer.objects.active=obj
    bpy.context.view_layer.update()
    p=points(obj.data)
    size=np.ptp(p,axis=0)
    assert np.allclose(size,origin['fit'],atol=1.e-6)
    hit,spot,_,_=obj.ray_cast(Vector((0,0,5)),Vector((0,0,-1)))
    if k=='PR04':assert hit and abs(spot.z-.161)<.00001
    label=k+'-service'
    dest=folder/(label+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',use_selection=True,
        export_animations=False,export_skins=False,export_extras=True,export_normals=True,
        export_vertex_color='ACTIVE',export_all_vertex_colors=True,export_texcoords=False)
    data=dest.read_bytes()
    j=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
    prim=j['meshes'][0]['primitives'][0]
    assert 'COLOR_0' in prim['attributes']
    # Keep the geometry colours immediately inspectable in both Blender
    # material preview and the default solid viewport.
    tree=obj.data.materials[0].node_tree
    colours=tree.nodes.new('ShaderNodeVertexColor')
    colours.layer_name='Clay'
    colours.location=(-490,220)
    tree.links.new(colours.outputs['Color'],tree.nodes['Principled BSDF'].inputs['Base Color'])
    for area in bpy.context.screen.areas:
        if area.type!='VIEW_3D':continue
        space=area.spaces.active
        space.shading.type='SOLID'
        space.shading.color_type='VERTEX'
        space.overlay.show_overlays=False
        space.region_3d.view_distance=5.65 if k=='PR04' else 1.84
        space.region_3d.view_location=(0,0,size[2]/2)
        space.region_3d.view_rotation=Euler((.82,0,.51)).to_quaternion()
        space.region_3d.view_perspective='ORTHO'
    bpy.ops.wm.save_as_mainfile(filepath=str(folder/(label+'.blend')),compress=True)
    info.update(id=k,taskId=origin['taskId'],source=original.name,sourceSHA256=sha(original),raw=raw.name,
        rawSHA256=sha(raw),script=sha(Path(__file__)),crossSections=form.cuts,
        sizeWDH=size.round(7).tolist(),centreY=round(spot.z,7),
        glb=dict(file=dest.name,sha256=sha(dest),bytes=len(data),triangles=j['accessors'][prim['indices']]['count']//3,
        draws=len(j['meshes'][0]['primitives'])))
    (folder/(label+'.json')).write_text(json.dumps(info,ensure_ascii=False,indent=2)+'\n','utf8')
    print(info['glb'])

for k in ('PR04','PR04a'):process(k)
