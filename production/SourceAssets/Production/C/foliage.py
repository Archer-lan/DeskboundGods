"""Blender 5.3 background. Rebuild the five C detail meshes from raw inputs.
  blender -b --factory-startup --disable-autoexec --python-exit-code 1 --python C/foliage.py
Optional arguments after -- are a subset of EN06b EN06c EN06d EN06a WK01a.
"""
import math,sys,tempfile,json
from pathlib import Path
import bpy,bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
ROOT=Path(__file__).resolve().parent
sys.path.insert(0,str(ROOT.parent))
sys.dont_write_bytecode=True
import props as p
IDS=['EN06b','EN06c','EN06d','EN06a','WK01a']
TAU=math.tau
def rgb(h):
    return np.array(list(bytes.fromhex(h)),float)/255.
def mix(a,b,t):
    return a+(b-a)*max(0,min(1,t))
def sourceTree(me):
    me.calc_loop_triangles()
    f=[list(t.vertices) for t in me.loop_triangles]
    return BVHTree.FromPolygons(p.points(me).tolist(),f,all_triangles=True),f
def castEdge(tree,x,y,dx,dy,limit):
    lo=0
    for _ in range(20):
        m=(lo+limit)*.5
        if tree.ray_cast((x+m*dx,y+m*dy,1),(0,0,-1))[0] is not None:lo=m
        else:limit=m
    return lo
def replace(obj,v,f):
    old=obj.data
    me=bpy.data.meshes.new(obj.name)
    me.from_pydata(v,[],f)
    obj.data=me
    bpy.data.meshes.remove(old)
    p.topology(me,1e-7)
    return me
def bridge(faces,a,b):
    # Adjacent rings share all their edges. Different counts allow a small
    # calyx but still preserve the individual scallops of the source bloom.
    i=j=0
    m,n=len(a),len(b)
    while i<m or j<n:
        if (i+1)*n<=(j+1)*m:
            faces.append([a[i%m],b[j%n],a[(i+1)%m]])
            i+=1
        else:
            faces.append([a[i%m],b[j%n],b[(j+1)%n]])
            j+=1
def flower(o,notes):
    tree,_=sourceTree(o.data)
    p0=p.points(o.data)
    # The Tripo front image was a top view. Locate its raised, circular
    # pollen centre and measure the actual petal perimeter in that plane.
    top=p0[p0[:,2]>.34,:2]
    origin=(top.max(0)+top.min(0))/2
    radii=[castEdge(tree,*origin,math.cos(i*TAU/252),math.sin(i*TAU/252),.25) for i in range(252)]
    r=np.array(radii)
    phase=int(r.reshape(7,36).sum(axis=0).argmax())
    outline=r[(phase+np.arange(42)*6)%252]
    p.check(outline.min()>.068 and outline.max()<.19,'Source flower outline failed')
    notes.update(method='原始 +X 为花冠正面，转向上。按原件 252 条射线取七瓣轮廓，以每瓣六个边界点重拓。花心、花瓣、花托及短茎为相连单壳。',
      centreInSourceXY=origin.tolist(),petals=7,phase=phase,radii=outline.tolist())
    v=[];f=[];col=[]
    def vert(x,y,z,c):
        v.append([x,y,z]);col.append(c)
        return len(v)-1
    def ring(n,fun):
        ids=[]
        for i in range(n):
            a=TAU*(i/n+phase/252)
            k=round(i/n*42)%42
            ri=outline[k]
            # Preserve variations in width and tip length across the petals.
            weight=max(0,min(1,(ri-.076)/.07))
            r,h,c=fun(ri,weight)
            x=math.cos(a)*r;y=math.sin(a)*r
            z=h+.12*y
            ids.append(vert(x,y,z,c))
        return ids
    rings=[
        [vert(0,0,.36,rgb('FFCF4F'))],
        ring(14,lambda r,w:(.037,.350,rgb('FFB632'))),
        ring(14,lambda r,w:(.054,.322,rgb('D77D14'))),
        ring(42,lambda r,w:(.037+r*.43,.317+.013*w,mix(rgb('E6D2AE'),rgb('FFFBE7'),w))),
        ring(42,lambda r,w:(r,.297+.017*w,mix(rgb('E2CDAE'),rgb('FFF4D7'),w))),
        ring(21,lambda r,w:(r*.59,.283+.004*w,rgb('F0DFC0'))),
        ring(7,lambda r,w:(.024,.269,rgb('779432'))),
        ring(7,lambda r,w:(.014,0.,rgb('507B34'))),
        [vert(0,0,0,rgb('4F7034'))]]
    for i in rings[-2]:v[i][2]=0.
    for a,b in zip(rings,rings[1:]):
        if len(a)==1:
            for i in range(len(b)):f.append([a[0],b[i-1],b[i]])
        elif len(b)==1:
            for i in range(len(a)):f.append([b[0],a[i],a[i-1]])
        else:bridge(f,a,b)
    me=replace(o,v,f)
    p.check(len(me.vertices)==len(col),'Bloom vertex remap')
    def color(i,face):
        c=col[i]
        if face.center.z>.303 and all(j<29 for j in face.vertices):return c
        if i<29:return rgb('FFE8AB')
        if i in rings[-3] and any(j in rings[-4] for j in face.vertices):return rgb('96AA55')
        return c
    return color

def collapse(o,n):
    p.pick(o)
    dec=o.modifiers.new('Source edge collapse','DECIMATE')
    dec.ratio=n/p.triangles(o.data)
    dec.use_collapse_triangulate=True
    bpy.ops.object.modifier_apply(modifier=dec.name)
    if o.data.has_custom_normals:bpy.ops.mesh.customdata_custom_splitnormals_clear()

def stone(o,notes):
    notes.update(method='由 Tripo 原件直接压面。略收底肩，沿 X 轴偏置顶部，保留下侧扁平面。',requested=108)
    collapse(o,108)
    for vert in o.data.vertices:
        x,y,z=vert.co
        k=z/.28
        vert.co.x+=.030*(k*k-.3)-.14*x*(y/.21)**2
        vert.co.y*=1-.16*(x/.26)**2
        if k<.10:vert.co.z=0
    def color(i,face):
        x,y,z=o.data.vertices[i].co
        t=.8*z/.28+.14+.11*math.cos(21*x+9*y)
        return mix(rgb('9C8471'),rgb('CFBEA2'),t)
    return color

def fence(o,notes):
    notes.update(method='保留原件双桩双横木连接和实际通孔，直接压面后按杆和桩分色。',requested=288)
    collapse(o,288)
    for v in o.data.vertices:
        if v.co.z<.006:v.co.z=0.
    def color(i,face):
        x,y,z=o.data.vertices[i].co
        cx,cy,cz=face.center
        rail=(cy<-.0225 or abs(cx)<.36 or abs(cx)>.513) and .088<cz<.433
        if rail:
            return mix(rgb('AE5729'),rgb('EA9B52'),.43+z*.32-.24*y/.065)
        return mix(rgb('8B4224'),rgb('BE723F'),.1+.81*z/.52)
    return color

def leaf(o,notes):
    # Layout from the imported Tripo outline rather than the overinflated
    # thickness of its side view. Sections include the narrow petiole.
    tree,_=sourceTree(o.data)
    stations=[-.352,-.304,-.223,-.145,-.079,-.018,.044,.112,.179,.258,.344]
    values=[];verts=[];faces=[];loops=[];types=[]
    for j,y in enumerate(stations):
        left=castEdge(tree,0,y,-1,0,.29)
        right=castEdge(tree,0,y,1,0,.29)
        p.check(min(left,right)>.003,'Leaf outline missing')
        values.append([y,-left,right])
        t=(y+.36)/.72
        # Preserve the source edge while the inner columns cup upward.
        ring=[]
        span=min(.010,.22*min(left,right))
        def area(x,under=False):
            return (.008+.026*t+.012*math.sin(t*9.35)+
                    (.022+.013*t)*x*x+.006*x*t+(.0 if under else .028))
        for k,x in enumerate([-left,-left*.715,-left*.46,-span,0,span,right*.46,right*.715,right,right*.59,0,-left*.59]):
            w=x/(left if x<0 else right)
            h=area(w,k>=9)
            if k in (0,8):h-=.014
            if k==4 and j<10:h-=.007
            if j==10:h=mix(h,.050,.49)
            if j<2:h=.022+.012*math.cos(k*TAU/12-2.1)
            ring.append(len(verts));verts.append((x,y,h));types.append((j,k))
        if loops:
            a=loops[-1]
            for k in range(12):
                l=(k+1)%12
                if k>=4:
                    faces.extend([[a[k],a[l],ring[l]],[a[k],ring[l],ring[k]]])
                else:
                    faces.extend([[a[k],a[l],ring[k]],[a[l],ring[l],ring[k]]])
        loops.append(ring)
    for y,h,loop in [(-.36,.022,loops[0]),(.36,.046,loops[-1])]:
        pole=len(verts)
        verts.append([0,y,h]);types.append((-1,-1))
        for i in range(12):faces.append([pole,loop[i-1],loop[i]])
    # Insert two narrow strips into existing faces, with tapered ends.
    # Avoid disconnected overlays, z-fighting or a large coloured triangle.
    branch={(3,3),(4,2),(5,1),(6,5),(7,6),(8,7)}
    cut=[];ink=set()
    for tri in faces:
        branchEdge=[k for k in tri if types[k] in branch]
        if len(branchEdge)!=2:
            cut.append(tri)
            continue
        a,b=branchEdge
        c=next(i for i in tri if i not in branchEdge)
        x,y,z=[np.array(verts[i]) for i in [a,b,c]]
        u=len(verts)
        for t in [.13,.87]:
            verts.append(mix(mix(x,y,t),z,.097))
            types.append(types[a])
        cut.extend([[a,b,u+1],[a,u+1,u],[a,u,c],[b,c,u+1],[c,u,u+1]])
        ink.update([frozenset([a,b,u+1]),frozenset([a,u+1,u])])
    me=replace(o,verts,cut)
    notes.update(method='原件俯视轮廓射线取宽，重铺截面。叶柄靠玩家，中央压痕沿长轴，侧脉在两侧错开。',sectionsXY=values)
    def color(i,face):
        row,k=types[i]
        if row in [0,1] or (row<0 and face.center.y<0):return rgb('679331')
        if frozenset(face.vertices) in ink:return rgb('436F2A')
        if k in (3,4,5) and row<10:
            return rgb('426928' if k==4 else '7EAB3B')
        if k>=9:return rgb('517B34')
        return mix(rgb('659E39'),rgb('BCD953'),.18+row/17+.16*math.sin(.83*row+.67*k))
    return color

def seed(o,notes):
    tree,_=sourceTree(o.data)
    rings=[];v=[];f=[];directions=[];radii=[]
    for j,x in enumerate([-.056,-.032,0,.031,.055]):
        ring=[];rays=[]
        for k,deg in enumerate([-7,0,7,49,94,144,180,226,276,318]):
            theta=math.radians(deg)
            axis=Vector((0,math.sin(theta),math.cos(theta)))
            center=Vector((x,0,.037))
            hit=tree.ray_cast(center+.08*axis,-axis)[0]
            p.check(hit is not None,'Seed outline missing')
            rays.append((hit-center).length)
            if k==1 and j>=2:hit.z-=.0014
            ring.append(len(v));v.append(list(hit));directions.append((j,k))
        radii.append(rays);rings.append(ring)
    for a,b in zip(rings,rings[1:]):bridge(f,a,b)
    for x,ring in [(-.065,rings[0]),(.065,rings[-1])]:
        pole=len(v);v.append([x,0,.037]);directions.append((-1,-1))
        for i in range(len(ring)):f.append([pole,ring[i-1],ring[i]])
    me=replace(o,v,f)
    notes.update(method='原粒沿长轴五处各取十条射线重拓。偏右压一条细胚芽缝。',radii=radii)
    def color(i,face):
        a,b=directions[i]
        if a>=2 and b==1:return rgb('91551C')
        return mix(rgb('BC7127'),rgb('FFD562'),.1+me.vertices[i].co.z*10+.08*math.sin(a))
    return color

def material(me,key,color):
    mat=bpy.data.materials.new(key+' · hand colours')
    mat.use_nodes=True
    tree=mat.node_tree
    shader=tree.nodes.get('Principled BSDF')
    shader.inputs['Roughness'].default_value=.79
    shader.inputs['Metallic'].default_value=0.
    attr=me.color_attributes.new(name='Paint',type='BYTE_COLOR',domain='CORNER')
    me.color_attributes.active_color=attr
    layer=tree.nodes.new('ShaderNodeVertexColor')
    layer.layer_name=attr.name
    layer.location=(-450,200)
    tree.links.new(layer.outputs[0],shader.inputs['Base Color'])
    me.materials.clear()
    me.materials.append(mat)
    for face in me.polygons:
        face.material_index=0
        face.use_smooth=True
        for j in face.loop_indices:
            c=color(me.loops[j].vertex_index,face)
            attr.data[j].color_srgb=(*c,1)
    if key=='EN06d':
        me.set_sharp_from_angle(angle=math.radians(48))
    me.update()

def fit(key,out):
    src=ROOT/key/(key+'-raw.glb')
    meta=p.read_json(ROOT/key/'origin.json')
    p.check(p.sha(src)==meta['rawMetadata']['sha256'],'Raw source hash changed')
    target=meta['fit']
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.preferences.filepaths.file_preview_type='NONE'
    scene=bpy.context.scene
    bpy.ops.import_scene.gltf(filepath=str(src),merge_vertices=False)
    bpy.context.view_layer.update()
    original,=[o for o in scene.objects if o.type=='MESH']
    me=original.data.copy()
    me.transform(original.matrix_world)
    source=bpy.data.collections.new('SOURCE · unchanged Tripo import')
    scene.collection.children.link(source)
    for ob in list(scene.objects):
        for c in list(ob.users_collection):c.objects.unlink(ob)
        source.objects.link(ob)
    source.hide_select=source.hide_viewport=source.hide_render=True
    o=bpy.data.objects.new(key,me)
    scene.collection.objects.link(o)
    side=key in ['EN06a','EN06c']
    m,alignment=p.orient(p.points(me),target,'top' if side else 'front',('-Y','+X') if side else ('+X','+Y'),[0,0,0])
    me.transform(m)
    p.topology(me,1e-7)
    p.seat(me,target)
    stats=p.stats(me)
    while len(me.uv_layers):me.uv_layers.remove(me.uv_layers[0])
    me.materials.clear()
    notes={}
    color={'EN06b':stone,'EN06c':flower,'EN06d':fence,'EN06a':leaf,'WK01a':seed}[key](o,notes)
    me=o.data
    me.name=key+' · detailed low-poly'
    me.update()
    p.seat(me,target)
    material(me,key,color)
    quality=p.stats(me)
    tree,f=sourceTree(me)
    quality['nonAdjacentCrossings']=sum(1 for i,j in tree.overlap(tree) if i<j and set(f[i]).isdisjoint(f[j]))
    p.check(not any(quality[k] for k in ['boundary','nonManifold','inconsistent','degenerate','nonAdjacentCrossings'])
            and quality['triangles']<=300 and quality['signedVolume']>0 and quality['components']==1,str(quality))
    outGLB=out/(key+'-play.glb')
    p.pick(o)
    o['source_sha256']=p.sha(src)
    bpy.ops.export_scene.gltf(filepath=str(outGLB),export_format='GLB',check_existing=False,export_yup=True,
      use_selection=True,export_animations=False,export_skins=False,export_extras=True,export_apply=False,
      export_cameras=False,export_lights=False,export_materials='EXPORT',export_normals=True,export_texcoords=False,
      export_vertex_color='ACTIVE',export_all_vertex_colors=False)
    data=p.glb(outGLB)
    mesh,=data['meshes']
    prim,=mesh['primitives']
    p.check('COLOR_0' in prim['attributes'] and not data.get('images') and len(data['materials'])==1,'Incorrect colour layer')
    points=p.points(me) @ np.array(p.GL_TO_BL)
    if key=='EN06a':
        end=points[points[:,2]>.315].mean(axis=0)
        notes['gripXYZ']=end.tolist()
        notes['tipDirection']='-Z'
    info=dict(id=key,name=meta['name'],source=dict(file=src.name,sha256=p.sha(src),topology=stats),
      script=p.sha(Path(__file__)),blender=bpy.app.version_string,orientation=alignment,fitWDH=target,
      bounds=dict(**p.mesh_bounds(points),units='H',front='+Z',up='+Y',nearFloorVertices=int(sum(points[:,1]<1e-6))),
      geometry=notes,quality=quality,export=dict(sha256=p.sha(outGLB),bytes=outGLB.stat().st_size,
        triangles=data['accessors'][prim['indices']]['count']//3,primitives=1,images=[],materials=1,colors='COLOR_0'))
    for area in bpy.context.screen.areas:
        if area.type=='VIEW_3D':
            s=area.spaces.active
            s.overlay.show_overlays=False
            s.shading.color_type='VERTEX'
            v=s.region_3d
            v.view_location=(0,0,target[2]/2)
            v.view_distance=1.5*max(target)
            v.view_rotation=Vector((-.44,1,-.94)).to_track_quat('-Z','Y')
            v.view_perspective='ORTHO'
    bpy.data.texts.new('Source and geometry').write(json.dumps(info,ensure_ascii=False,indent=2))
    blend=out/(key+'-play.blend')
    bpy.ops.wm.save_as_mainfile(filepath=str(blend),compress=True,check_existing=False)
    info['blendSha256']=p.sha(blend)
    p.write(out/(key+'-play.json'),info)
    print('PLAY',key,quality['triangles'],info['export']['bytes'],flush=True)

def main():
    args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else IDS
    for key in args:
        p.check(key in IDS,'Unknown ID')
        with tempfile.TemporaryDirectory(dir=ROOT/key) as folder:
            out=Path(folder)
            fit(key,out)
            p.commit(out,ROOT/key,[key+'-play.'+ext for ext in ['glb','blend','json']])
if __name__=='__main__':main()

