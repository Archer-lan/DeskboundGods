"""Blender 5.3. C batch, EN03 and EN04. Rebuild from aligned Tripo imports.
blender --background --factory-startup --disable-autoexec --python-exit-code 2 --python scenery.py
"""
from pathlib import Path
from hashlib import sha256
from math import sin,cos,pi,hypot
import json,struct,sys
import numpy as np
import bpy,bmesh
from mathutils import Vector,Matrix,Euler

BASE=Path(__file__).resolve().parent
def sha(p):
    return sha256(p.read_bytes()).hexdigest()
def rgb(h):
    def ch(x):
        a=x/255
        return a/12.92 if a<.04045 else ((a+.055)/1.055)**2.4
    return tuple(ch((h>>i)&255) for i in (16,8,0))+(1.,)
def points(me):
    return np.array([v.co[:] for v in me.vertices])
def active(o):
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active=o

def islands(bm):
    components=[]
    todo=set(bm.verts)
    while todo:
        seed=todo.pop()
        found=[seed]
        for item in found:
            for edge in item.link_edges:
                far=edge.other_vert(item)
                if far in todo:
                    todo.remove(far)
                    found.append(far)
        components.append(found)
    return sorted(components,key=len,reverse=True)

def rounded(w,h,r,n,center=(0,0)):
    ring=[]
    for i in range(4):
        a=i*pi/2
        x=center[0]+cos(a+pi/4)*2**.5*(w/2-r)
        y=center[1]+sin(a+pi/4)*2**.5*(h/2-r)
        for j in range(n+1):
            u=a+j*pi/2/n
            ring.append((x+r*cos(u),y+r*sin(u)))
    return np.array(ring)

class Builder:
    def __init__(self):
        self.v=[];self.faces=[];self.paint=[];self.smooth=[];self.roof=[]
    def vertex(self,p,roof=False):
        self.v.append(tuple(p));self.roof.append(roof)
        return len(self.v)-1
    def face(self,f,h,smooth=False):
        self.faces.append(tuple(f));self.paint.append(h);self.smooth.append(smooth)
    def strip(self,A,B,h,smooth=False):
        for i in range(len(A)):
            j=(i+1)%len(A)
            self.face((A[i],A[j],B[j],B[i]),h,smooth)
    def obj(self,k):
        me=bpy.data.meshes.new(k+'_Clay')
        me.from_pydata(self.v,[],self.faces)
        me.update()
        mat=bpy.data.materials.new(k+'_Clay')
        mat.roughness=.765
        me.materials.append(mat)
        clay=me.color_attributes.new(name='Clay',type='FLOAT_COLOR',domain='CORNER')
        for p,h,s in zip(me.polygons,self.paint,self.smooth):
            p.use_smooth=s
            for i in p.loop_indices:
                clay.data[i].color=rgb(h)
        me.color_attributes.active_color=clay
        if any(self.roof):
            mask=me.attributes.new('_ROOF','FLOAT','POINT')
            for i,val in enumerate(self.roof):mask.data[i].value=float(val)
        bm=bmesh.new();bm.from_mesh(me)
        bmesh.ops.triangulate(bm,faces=bm.faces[:])
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
        bad=sum(not e.is_contiguous for e in bm.edges)
        small=sum(f.calc_area()<1e-9 for f in bm.faces)
        print('Topology',k,len(bm.faces),'edge errors',bad,'tiny',small)
        if small:print('location',[(tuple(f.calc_center_median()),f.calc_area()) for f in bm.faces if f.calc_area()<1e-9][:3])
        assert not bad and not small
        bm.to_mesh(me);bm.free()
        me.update()
        obj=bpy.data.objects.new(k+'_Play',me)
        bpy.context.scene.collection.objects.link(obj)
        return obj

def window(b,x0,y0,z0,w,h,side):
    def put(x,y,z):
        u,d=x+x0,z+z0
        if side=='front':return b.vertex((u,-d,y+y0))
        if side=='back':return b.vertex((-u,d,y+y0))
        return b.vertex((d,u,y+y0))
    old=None
    for width,height,r,depth,tint in [
         (w,h,.115,-.045,0x84472a),(w,h,.115,-.006,0x935331),
         (w-.019,h-.019,.105,.004,0xa95c37),(w-.091,h-.091,.067,.004,0x814323),
         (w-.100,h-.100,.063,0,0x63371f)]:
        row=[put(px,py,depth) for px,py in rounded(width,height,r,2)]
        if old is None:b.face(row[::-1],tint)
        else:b.strip(old,row,tint)
        old=row
    b.face(old,0xffbf56)
    # Vertical and horizontal muntins meet at the centre of the real window.
    for horizontal in [True,False]:
        a,c=(w,.056) if horizontal else (.056,h)
        end=[(a/2,c/2),(-a/2,c/2),(-a/2,-c/2),(a/2,-c/2)]
        low=[put(x,y,-.003) for x,y in end]
        high=[put(x,y,.021 if horizontal else .022) for x,y in end]
        b.face(low[::-1],0x6e361e);b.strip(low,high,0x744025);b.face(high,0x904e27)

def door(b):
    cx=-.476
    def arc(w,h,d):
        r=w/2
        a=[(cx+r,-d,.001)]
        a.extend((cx+r*cos(i*pi/12),-d,h-r+r*sin(i*pi/12)) for i in range(13))
        a.append((cx-r,-d,.001))
        return [b.vertex(pt) for pt in a]
    old=None
    for w,h,d,c in [(.966,1.201,.999,0x6f3a23),(.966,1.201,1.043,0x804326),
                     (.921,1.176,1.070,0xa35c38),(.845,1.134,1.070,0x8f4d2d)]:
        row=arc(w,h,d)
        if not old:b.face(row[::-1],c)
        else:b.strip(old,row,c)
        old=row
    b.face(old,0xae6741)
    for i in [-1,1]:
        x=cx+.147*i
        corners=[(x-.011,.010),(x+.011,.010),(x+.011,1.086),(x-.011,1.086)]
        row=[b.vertex((x,-1.071,y)) for x,y in corners]
        foot=[b.vertex((x,-1.069,y)) for x,y in corners]
        b.face(foot[::-1],0x83462a)
        b.strip(foot,row,0x83462a)
        b.face(row,0x965031)
    old=None
    for r,d,col in [(.075,1.065,0x7b3a20),(.071,1.089,0x733f23),
                    (.054,1.100,0xf49836),(.046,1.121,0xffbc55)]:
        row=[b.vertex((-.255+r*cos(i*pi/5),-d,.467+r*sin(i*pi/5))) for i in range(10)]
        if not old:b.face(row[::-1],col)
        else:b.strip(old,row,col,True)
        old=row
    b.face(old,0xffdd79)

def house(src,b):
    active(src)
    me=src.data
    bm=bmesh.new();bm.from_mesh(me)
    loose=islands(bm)[1:]
    count=sum(map(len,loose))
    bmesh.ops.delete(bm,geom=[v for group in loose for v in group],context='VERTS')
    bm.to_mesh(me);bm.free()
    if me.has_custom_normals:bpy.ops.mesh.customdata_custom_splitnormals_clear()
    # Straighten the plaster under the trim before simplifying. Retain the
    # Tripo shingles, gable, flared eaves, original stack and stone footing.
    for p in me.vertices:
        x,y,z=p.co
        if z<.054:p.co.z=0
        if z<1.46 and y<-.978 and (z>.247 or -.986<x<.032):p.co.y=.018*y-.982*1.007
        if .280<z<1.46:
            if y>.976:p.co.y=.018*y+.982*1.006
            if abs(x)>1.247:p.co.x=.018*x+.982*np.sign(x)*1.291
    me.update();me.validate()
    mod=src.modifiers.new('Remove UV seam chatter','DECIMATE')
    mod.decimate_type='COLLAPSE'
    mod.ratio=2690/len(me.loop_triangles)
    mod.use_collapse_triangulate=True
    bpy.ops.object.modifier_apply(modifier=mod.name)
    me=src.data
    bm=bmesh.new();bm.from_mesh(me)
    bmesh.ops.dissolve_limit(bm,angle_limit=.003,verts=bm.verts[:],edges=bm.edges[:])
    bmesh.ops.triangulate(bm,faces=bm.faces[:])
    for _ in range(10):
        marked=set()
        for f in bm.faces:
            if f.calc_area()<1e-8:
                opposite=max(f.edges,key=lambda e:e.calc_length())
                marked.update(v for v in f.verts if v not in opposite.verts[:])
        if not marked:break
        bmesh.ops.dissolve_verts(bm,verts=list(marked),use_face_split=False,use_boundary_tear=False)
        bmesh.ops.triangulate(bm,faces=bm.faces[:])
    bm.to_mesh(me);bm.free();me.update()
    p=points(me)
    p=(p-p.min(0))/np.ptp(p,axis=0)*np.array([3.05,2.55,2.65])-np.array([1.525,1.275,0])
    def roofing(x,y,z):
        return z>1.435 and (z+.704*abs(y)>2.161 or abs(y)>1.012 or z>2.224)
    for x,y,z in p:
        b.vertex((x,y,z),roofing(x,y,z))
    for f in me.polygons:
        x,y,z=p[list(f.vertices)].mean(0)
        smooth=True
        if roofing(x,y,z) and min(p[j,2] for j in f.vertices)>1.407:
            h=0xe96a43
            if f.normal.z<-.66:h=0xc95b37
            if z>2.46:h=0xf48050
        elif z<.255:
            h=0xd8c4a4
            smooth=abs(f.normal.x)<.88 and abs(f.normal.y)<.88
            if f.normal.z>.62:h=0xe6d6bb
        else:
            h=0xfff1cf if abs(y)>.94 else 0xfdecc6
            smooth=not (abs(f.normal.y)>.93 or abs(f.normal.x)>.93)
        b.face(f.vertices,h,smooth)
    door(b)
    window(b,.57,.842,1.043,.672,.603,'front')
    window(b,0,.86,1.046,.77,.632,'back')
    window(b,0,.86,1.338,.67,.632,'side')
    # The two movable shutter leaves stand in front of the arched door.
    # Keep their jambs part of the stationary frame, stopping just behind
    # the hinge axis so the unmodified leaf meshes clear the posts.
    for x in (.223,.917):
        old=None
        for dep,w,height,col in [(1.003,.057,.513,0x67351f),(1.069,.057,.513,0x834425),
                                 (1.076,.044,.499,0x9a572f)]:
            row=[b.vertex((x+u,-dep,.842+h)) for u,h in rounded(w,height,.016,1)]
            if old is None:b.face(row[::-1],col)
            else:b.strip(old,row,col)
            old=row
        b.face(old,0x7c4023)
    return dict(reusedFaces=len(me.polygons),looseVerticesRemoved=count,
        process='移除悬浮的碎片，压平底面与窗后墙体，保留原始瓦坡、山墙、烟囱及石基，修整拱门并按图纸补齐门钉、窗格和木框。',
        frontWindow=dict(center=[.57,.842,1.043],width=.672,height=.603,muntin=.056,
            glowScale=[1,.76,1],glowPosition=[0,.1124,-.203],haze=[.57,.842,1.18],
            hinges=[[.223,.842,1.115],[.917,.842,1.115]],hingeScaleY=.90,
            yawSigns=[1,-1],afterUpdate='hinge.rotation.y = yawSigns[i] * Math.abs(hinge.rotation.y)'),
        group='_ROOF')

def book(src,b):
    # Tripo interpreted the top reference as a vertical front face.
    # Rotate -Y onto +Z in Blender, calibrate to the live world and sample
    # the actual front contour, including both sides of the binding groove.
    source=src.data
    source.transform(Matrix(((1,0,0,0),(0,0,4.4,-2.2),(0,-1/4.4,0,.5),(0,0,0,1))))
    source.update()
    bpy.context.view_layer.update()
    sizes=[]
    def contour(w,d,r,cx,h):
        guide=rounded(w,d,r,5,(cx,0))
        coords=[]
        for x,y in guide:
            v=Vector((x-cx,y,0)).normalized()
            if v.x<-.5 and abs(y)<d*.45: # bind crease, not the outermost spine
                hit,p,_,_=src.ray_cast((x,y,2),(0,0,-1))
                assert hit
                coords.append((x,y))
            else:
                hit,p,_,_=src.ray_cast(Vector((cx,0,h))+v*10,-v)
                assert hit
                coords.append((p.x,p.y))
        a=np.array(coords)
        sizes.append(dict(sourceHeight=h,hits=len(coords),sourceBounds=[a.min(0).round(6).tolist(),a.max(0).round(6).tolist()]))
        # Keep the organic corners. Suppress isolated outliers caused by
        # the closed spine and the coarse silhouette of the raw extrusion.
        a=guide+np.clip(a-guide,-.055,.055)*.7
        return (a-a.min(0))/np.ptp(a,axis=0)-.5
    probeX=np.linspace(-3.03,-2.62,125)
    heights=np.array([np.mean([src.ray_cast((x,y,2.),(0,0,-1))[1].z for y in (-1.,0.,1.)]) for x in probeX])
    groove=float(probeX[np.argmin(heights)])
    groove=min(-2.832,max(-2.871,groove))
    board=0x3e5f6e
    edge=0x527789
    line=0xe6a84a
    shade=0x29495c
    block=0xf4dfb6
    dark=0xd2b487
    half=(3.35+groove+.031)/2
    width=3.35-groove-.031
    low=contour(width,4.40,.19,half,.172)
    high=contour(width,4.40,.19,half,.905)
    center=contour(width-.21,4.155,.154,half-.044,.489)
    def ring(a,w,d,px,h):
        return [b.vertex((x*w+px,y*d,h)) for x,y in a]
    def levels(profile):
        previous=None
        for a,w,d,c,h,color in profile:
            row=ring(a,w,d,c,h)
            if previous is None:b.face(row[::-1],color)
            else:b.strip(previous,row,color)
            previous=row
        b.face(previous,color)
    # Lower board. The rear-left area clears the live absorbent sheet and
    # its thin wet patch, max desk height .1115 H. The rest sits at zero.
    levels([(low,width-.092,4.305,half,.113,shade),(low,width,4.400,half,.139,board),
            (low,width,4.400,half,.211,board),(low,width-.068,4.338,half,.247,edge)])
    # An L-shaped bearing plate supports the cover except where tucked.
    pad=[(-2.746,-2.100),(3.265,-2.100),(3.265,2.100),
         (-1.285,2.100),(-1.285,.317),(-2.746,.317)]
    bottom=[b.vertex((x,y,0)) for x,y in pad]
    top=[b.vertex((x,y,.113)) for x,y in pad]
    b.face(bottom[::-1],shade);b.strip(bottom,top,shade);b.face(top,shade)
    levels([(center,width-.265,4.065,half-.040,.247,dark),
            (center,width-.204,4.147,half-.040,.270,block),
            (center,width-.204,4.147,half-.040,.333,block),
            (center,width-.209,4.140,half-.040,.344,dark),
            (center,width-.203,4.147,half-.040,.374,0xffebc1),
            (center,width-.203,4.147,half-.040,.494,0xffebc1),
            (center,width-.210,4.141,half-.040,.510,dark),
            (center,width-.197,4.157,half-.040,.643,block),
            (center,width-.207,4.142,half-.040,.654,dark),
            (center,width-.210,4.142,half-.040,.727,0xffedc8),
            (center,width-.201,4.149,half-.040,.748,dark),
            (center,width-.201,4.149,half-.040,.819,block)])
    # The gold inlay is flush with the plateau. A ruler may overhang,
    # but can never rock on embossed ornament.
    inset=rounded(5.874,3.91,.243,5)/np.array((5.874,3.91))
    levels([(high,width-.080,4.318,half,.819,shade),
            (high,width-.013,4.391,half,.847,board),
            (high,width,4.4,half,.943,board),
            (high,width-.027,4.374,half,.978,edge),
            (high,width-.092,4.309,half,1.,edge),
            (inset,5.894,3.922,.223,1.,board),
            (inset,5.800,3.828,.223,1.,line),
            (inset,5.77,3.796,.223,1.,0x3e5a67)])
    # Spine and gilded bands use the binding width measured above.
    spine=.5*(groove-3.378)
    w=2*(spine+3.35)
    prev=None
    for y,m,colour in [(-2.20,.051,shade),(-2.183,.020,shade),(-2.141,0,0x365466),
            (-1.73,0,0x365466),(-1.68,0,line),(-1.629,0,0x365466),
            (-1.596,0,line),(.243,0,0x365466),(.31,0,0x365466),
            (1.596,0,0x365466),(1.629,0,line),(1.68,0,0x365466),
            (1.73,0,line),(2.141,0,0x365466),(2.183,.020,0x365466),(2.2,.051,shade)]:
        base=0 if y<.306 else .113
        profile=rounded(w-2*m,1.-base-2*m,.078,3,(spine,(1.+base)/2))
        ring0=[b.vertex((x,y,z)) for x,z in profile]
        if not prev:b.face(ring0,shade)
        else:b.strip(prev,ring0,colour)
        prev=ring0
    b.face(prev[::-1],shade)
    hinge=rounded(1,1,.08,2)
    levels([(hinge,.195,4.204,groove+.025,.120,shade),
            (hinge,.195,4.204,groove+.025,.942,shade),
            (hinge,.149,4.170,groove+.025,.978,shade)])
    return dict(process='将 Tripo 立置封面转为俯视，沿实测书脊凹槽和壳体截面重拓扑，统一压平封面，金边与板面齐平。',
        axis='GLB +Y up. Spine at -X. Cover at Y=1.',
        sourceProfiles=sizes,grooveX=groove,topY=1,cornerClearance=.113)

def preview(o,dest,angle,pitch,zoom,aim):
    scene=bpy.context.scene
    cam=bpy.data.cameras.new('Review')
    ob=bpy.data.objects.new('Review',cam)
    scene.collection.objects.link(ob)
    scene.camera=ob
    cam.type='ORTHO';cam.ortho_scale=zoom
    ob.location=Vector((0,0,aim))+Vector((sin(angle)*cos(pitch),-cos(angle)*cos(pitch),sin(pitch)))*11
    ob.rotation_euler=Euler((pi*.5-pitch,0,angle))
    scene.render.engine='BLENDER_WORKBENCH'
    scene.render.resolution_x=828;scene.render.resolution_y=706;scene.render.resolution_percentage=100
    scene.render.film_transparent=True
    scene.view_settings.view_transform='Standard'
    sh=scene.display.shading
    sh.light,sh.color_type='STUDIO','VERTEX'
    sh.studio_light='paint.sl'
    sh.show_cavity=False
    scene.render.filepath=str(dest)
    bpy.ops.render.render(write_still=True)
    bpy.data.objects.remove(ob,do_unlink=True)
    bpy.data.cameras.remove(cam)

def process(k):
    folder=BASE/k
    original=folder/(k+'-fit.blend')
    raw=folder/(k+'-raw.glb')
    origin=json.loads((folder/'origin.json').read_text(encoding='utf-8-sig'))
    assert sha(raw)==origin['rawMetadata']['sha256']
    bpy.ops.wm.open_mainfile(filepath=str(original),load_ui=False,use_scripts=False)
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.preferences.filepaths.file_preview_type='NONE'
    b=Builder()
    src=bpy.data.objects[k]
    info=(house if k=='EN04' else book)(src,b)
    obj=b.obj(k)
    for ob in list(bpy.context.scene.objects):
        if ob!=obj:bpy.data.objects.remove(ob,do_unlink=True)
    bpy.data.orphans_purge(do_recursive=True)
    obj['taskId']=origin['taskId']
    active(obj)
    bpy.context.view_layer.update()
    p=points(obj.data);size=np.ptp(p,axis=0)
    print('Size',size)
    assert np.allclose(size,origin['fit'],atol=1.e-6)
    label=k+'-play'
    dest=folder/(label+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',use_selection=True,
        export_animations=False,export_skins=False,export_extras=True,export_normals=True,
        export_vertex_color='ACTIVE',export_all_vertex_colors=True,export_texcoords=False,
        export_attributes=True)
    data=dest.read_bytes()
    j=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
    prim=j['meshes'][0]['primitives'][0]
    assert 'COLOR_0' in prim['attributes']
    if k=='EN04':assert '_ROOF' in prim['attributes']
    tree=obj.data.materials[0].node_tree
    colours=tree.nodes.new('ShaderNodeVertexColor')
    colours.layer_name='Clay'
    colours.location=(-490,220)
    tree.links.new(colours.outputs['Color'],tree.nodes['Principled BSDF'].inputs['Base Color'])
    height=.50 if k=='EN03' else 1.31
    for area in bpy.context.screen.areas:
        if area.type!='VIEW_3D':continue
        space=area.spaces.active
        space.shading.type='SOLID';space.shading.color_type='VERTEX'
        space.overlay.show_overlays=False
        space.region_3d.view_distance=10.6 if k=='EN03' else 6.4
        space.region_3d.view_location=(0,0,height)
        space.region_3d.view_rotation=Euler((.90,0,.41)).to_quaternion()
        space.region_3d.view_perspective='ORTHO'
    bpy.ops.wm.save_as_mainfile(filepath=str(folder/(label+'.blend')),compress=True)
    info.update(id=k,taskId=origin['taskId'],source=original.name,sourceSHA256=sha(original),raw=raw.name,
        rawSHA256=sha(raw),script=sha(Path(__file__)),boundsXYZ=[p.min(0).round(7).tolist(),p.max(0).round(7).tolist()],
        sizeWDH=size.round(6).tolist(),glb=dict(file=dest.name,sha256=sha(dest),bytes=len(data),
        triangles=j['accessors'][prim['indices']]['count']//3,materials=len(j['materials']),draws=len(j['meshes'][0]['primitives'])))
    (folder/(label+'.json')).write_text(json.dumps(info,ensure_ascii=False,indent=2)+'\n','utf8')
    print(info['glb'])
    preview(obj,folder/(label+'.png'),.50,.48,8.35 if k=='EN03' else 4.56,height)
    if k=='EN03':preview(obj,folder/(label+'-top.png'),0,pi/2,7.46,height)
    else:preview(obj,folder/(label+'-front.png'),0,0,3.58,height)

for k in sys.argv[sys.argv.index('--')+1:]:process(k)
