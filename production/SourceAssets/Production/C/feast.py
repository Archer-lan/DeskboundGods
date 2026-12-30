"""Blender 5.3. C batch, FE02 and FE04b. Rebuild from aligned Tripo imports.
blender --background --factory-startup --disable-autoexec --python-exit-code 2 --python feast.py -- FE02 FE04b
"""
from pathlib import Path
from hashlib import sha256
from math import sin,cos,pi,sqrt
import json,struct,sys
import numpy as np
import bpy,bmesh
from mathutils import Vector,Euler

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
        self.v=[];self.faces=[];self.paint=[];self.smooth=[]
    def vertex(self,p):
        self.v.append(tuple(p))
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


def cup(src,b):
    # Only the x silhouette survives the original frontal reconstruction.
    # Retain its asymmetry in profile height, remove the false rectangular back.
    def sample(h):
        values=[]
        for sign in (-1,1):
            for depth in (-.012,0,.012):
                hit,p,_,_=src.ray_cast((sign*.29,depth,h),(-sign,0,0))
                assert hit
                values.append(abs(p.x))
        return float(np.median(values))
    levels=(.005,.009,.019,.036,.053,.070,.089,.107,.130,.149,.170,.190,.204,.215,.223)
    raw={h:sample(h) for h in levels}
    def r(h):
        return raw[h]*.105/max(raw.values())
    foot,body,neck,rim,inside,shadow=0x874223,0xc66b2f,0xf5b057,0xffe6aa,0xa25324,0x794022
    # Each row starts a strip of the given colour leading up from the prior row.
    profile=[
        (r(.005)*.934,0.,foot),(r(.009),.004,foot),(r(.009),.010,foot),
        *[(r(h),h,body) for h in levels[2:9]],
        (r(.149),.149,body),(r(.170),.170,neck),(r(.204),.204,neck),
        (r(.215)-.002,.208,rim),(r(.215),.217,rim),(r(.223)-.003,.227,rim),
        (r(.223)-.009,.230,rim),(r(.204)-.007,.229,rim),
        (r(.204)-.013,.220,rim),(r(.170)-.012,.170,inside),
        (r(.130)-.014,.130,shadow),(r(.070)-.016,.071,shadow),(r(.036)-.021,.042,shadow),
        (r(.019)-.032,.024,shadow)]
    sides=16
    for i,(radius,h,tint) in enumerate(profile):
        row=[b.vertex((radius*cos(j*2*pi/sides),radius*sin(j*2*pi/sides),h)) for j in range(sides)]
        if not i:b.face(row[::-1],foot)
        else:b.strip(prev,row,tint,True)
        prev=row
    b.face(row,shadow)
    return dict(method='Median of six x intercepts of the fitted silhouette per height, revolved around Y. The inner wall, rolled lip and foot bevel have new topology.',
        tripoSectionHR=[[h,round(rr,6)] for h,rr in raw.items()],sides=sides,
        rimInnerRadius=round(r(.204)-.013,6),contactXZ=[0,0],toastOffsetY=-.103,
        liquid='none',originalTriangles=len(src.data.polygons),palette='Game/Prayer/src/actors/feast.ts, Toast')

def tableTints(o):
    me=o.data
    img=o.data.materials[0].node_tree.nodes.get('Image Texture').image
    w,h=img.size
    arr=np.empty((h,w,4),'f')
    img.pixels.foreach_get(arr.ravel())
    uv=(np.array([v.uv[:] for v in me.uv_layers.active.data])*(w,h)).astype(int)
    cc=arr[uv[:,1]%h,uv[:,0]%w,:3]
    pp=np.array([me.vertices[l.vertex_index].co[:] for l in me.loops])
    xx,yy,zz=pp.T
    wood=(cc[:,0]>cc[:,1]*1.5)&(cc[:,1]>cc[:,2]*1.4)
    def tint(mask):
        r,g,b=np.rint(np.median(cc[mask&wood],axis=0)*255)
        return (int(r)<<16)+(int(g)<<8)+int(b)
    return dict(leg=tint(zz<.21),apron=tint((zz>.26)&(zz<.31)),edge=tint((zz>.34)&(zz<.425)&(abs(yy)>1)),
        centre=tint((zz>.453)&(abs(yy)<.558)),plank=tint((zz>.45)&(abs(yy)>.85)))

def shade(col,m):
    return sum(min(255,round(((col>>k)&255)*m))<<k for k in (16,8,0))

def solid(b,shape,steps):
    center=np.mean(shape,axis=0)
    for i,(t,h,tint) in enumerate(steps):
        row=[b.vertex((*p,h)) for p in center+(shape-center)*t]
        if i==0:b.face(row[::-1],tint)
        else:b.strip(prev,row,tint,True)
        prev=row
    b.face(row,tint)

def legs(src,b,c):
    # Reuse separate sections of all four Tripo feet, with a bevel and planar landing.
    p=points(src.data)
    anchors=[]
    for i in (-1,1):
        for j in (-1,1):
            foot=p[(i*p[:,0]>0)&(j*p[:,1]>0)&(p[:,2]<.21),:2]
            centre=(foot.min(0)+foot.max(0))*.5
            curve=[]
            for x,y in rounded(*np.ptp(foot,axis=0),.053,3):
                d=Vector((x,y,0)).normalized()
                hit,pt,_,_=src.ray_cast(Vector((*centre,.142))+d*.25,-d)
                assert hit and .088<(np.linalg.norm(np.array(pt.xy)-centre))<.158
                curve.append(pt.xy[:])
            solid(b,np.array(curve),[(.77,0,shade(c,.74)),(.925,.008,shade(c,.85)),(1,.027,c),
                (1,.226,c),(1.025,.258,shade(c,.92))])
            anchors.append([round(centre[0],6),0.,round(-centre[1],6)])
    return anchors

def table(src,b):
    tint=tableTints(src)
    feet=legs(src,b,tint['leg'])
    # A recessed dark skirt, planar contacts at the four feet and the underside of the top.
    a=tint['apron']
    solid(b,rounded(4.04,2.085,.118,3),[(.98,.258,shade(a,.80)),(1.,.279,shade(a,.93)),(1.,.327,a)])
    # Preserve the three softly notched Tripo plank ends by tracing the mid-side.
    # Bound the depth of both splits so every plate still has a continuous support.
    splits=[.3185,.3495,.398,.465,.53,.566,.588,.601,.619,.646,.695,.771,.93,1.005,1.071,1.115,1.139,1.149]
    ys=[-v for v in reversed(splits)]+splits
    trace=[]
    for y in ys:
        pair=[]
        for sign in [-1,1]:
            hit,p,_,_=src.ray_cast((sign*2.55,y,.394),(-sign,0,0))
            assert hit
            pair.append(abs(p.x))
        trace.append(pair)
    xs=np.clip(np.array(trace),2.057,2.2)
    xs[xs>2.199]=2.2
    red,gold=0xab3830,0xffcb6c
    def color(y,wood):
        if .3185<abs(y)<.3495:return gold
        if abs(y)<.398:return red
        return wood
    # Bevel around a shared watertight surface. The runner here is inlaid colour,
    # never a second plane that could lift the gift dish or produce depth flicker.
    rows=[]
    for offset,h in ((.030,.327),(.006,.346),(0,.374),(0,.432),(.009,.462),(.032,.48)):
        layer=[]
        for y,pair in zip(ys,xs):
            delta=(max(0,abs(y)-.95)/.199)**1.3
            depth=(1 if y>0 else -1)*(abs(y)+(.001-offset)*delta)
            layer.append([b.vertex((s*(x-offset*(1-delta*.7)),depth,h))for x,s in zip(pair,[-1,1])])
        if rows:
            low=rows[-1]
            for side in (0,1):
                for i in range(len(ys)-1):
                    y=.5*(ys[i]+ys[i+1])
                    wood=shade(tint['edge'],.90 if h<.374 else 1.)
                    b.face((low[i][side],low[i+1][side],layer[i+1][side],layer[i][side]),color(y,wood),True)
            for i in (0,-1):
                b.face(low[i]+layer[i][::-1],tint['edge'],True)
        rows.append(layer)
    n=len(ys)
    for i in range(n-1):
        y=.5*(ys[i]+ys[i+1])
        if abs(y)<.601:wood=tint['centre']
        elif abs(y)<.93:wood=shade(tint['plank'],.942)
        else:wood=tint['plank']
        for j in (0,-1):
            b.face(rows[j][i]+rows[j][i+1][::-1],color(y,wood) if j else a)
    # Separate textile hems meet the underside of each board, clear of the apron.
    for s in (-1,1):
        solid(b,rounded(.035,.796,.012,1,(s*2.145,0)),[
            (.96,.200,0x7e2a22),(.99,.206,0xd89236),(1.,.235,0xd89236),(1.,.327,0xa0312b)])
    return dict(method='Realigned fitted Tripo side contours and leg cross sections, median sRGB colours from their UV regions. Levelled top with flush red and gold inlay.',
        sourceEndSection_Zneg_leftR_rightR=[[y,*np.round(v,6).tolist()]for y,v in zip(ys,trace)],
        footAnchorsGLB=feet,originalTriangles=len(src.data.polygons),sourcePalette={k:f'#{v:06x}'for k,v in tint.items()},
        tableY=.480,runner=dict(centerZ=0.,fullDepth=.796,goldZ=[-.334,.334],flush=True))

def checks(o,k):
    def down(x,y):
        hit,p,_,_=o.ray_cast((x,y,1.),(0,0,-1))
        assert hit
        return float(p.z)
    if k=='FE02':
        top=[down(x,y) for x in np.linspace(-2.,2.,81) for y in np.linspace(-1.08,1.08,45)]
        assert max(abs(z-.48) for z in top)<2e-6
        pts=points(o.data)
        support=pts[pts[:,2]<.000001]
        counts=[int(np.sum((i*support[:,0]>0)&(j*support[:,1]>0)))for i in (-1,1) for j in (-1,1)]
        assert min(counts)>0
        return dict(topRays=len(top),topYRange=[round(min(top),7),round(max(top),7)],feetContactVertices=counts)
    bottom=down(0.,0.)
    assert abs(bottom-.024)<.000001
    cap=[down(.051*cos(j*pi/16),.051*sin(j*pi/16))for j in range(32)]
    assert max(cap)<.042
    return dict(innerFloor=round(bottom,6),openRays=len(cap)+1,maxInnerAtRadius051=round(max(cap),6))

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
    info=(table if k=='FE02' else cup)(src,b)
    obj=b.obj(k)
    for ob in list(bpy.context.scene.objects):
        if ob!=obj:bpy.data.objects.remove(ob,do_unlink=True)
    bpy.data.orphans_purge(do_recursive=True)
    obj['taskId']=origin['taskId']
    active(obj)
    bpy.context.view_layer.update()
    p=points(obj.data);size=np.ptp(p,axis=0)
    print('Size',size)
    info['proof']=checks(obj,k)
    print(info['proof'])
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
    assert len(j['materials'])==len(j['meshes'])==len(j['meshes'][0]['primitives'])==1
    assert j['accessors'][prim['indices']]['count']//3 <= (1800 if k=='FE02' else 900)
    tree=obj.data.materials[0].node_tree
    colours=tree.nodes.new('ShaderNodeVertexColor')
    colours.layer_name='Clay'
    colours.location=(-490,220)
    tree.links.new(colours.outputs['Color'],tree.nodes['Principled BSDF'].inputs['Base Color'])
    height=.22 if k=='FE02' else .115
    for area in bpy.context.screen.areas:
        if area.type!='VIEW_3D':continue
        space=area.spaces.active
        space.shading.type='SOLID';space.shading.color_type='VERTEX'
        space.overlay.show_overlays=False
        space.region_3d.view_distance=6.75 if k=='FE02' else .48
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
    preview(obj,folder/(label+'.png'),.50,.48,5.49 if k=='FE02' else .37,height)
    preview(obj,folder/(label+'-front.png'),0,.080 if k=='FE02' else 0,4.84 if k=='FE02' else .311,height)

for k in sys.argv[sys.argv.index('--')+1:]:process(k)
