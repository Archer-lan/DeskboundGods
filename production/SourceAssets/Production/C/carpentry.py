"""C production carpentry. Keep all original imports and fit files.
blender --background --factory-startup --disable-autoexec --python-exit-code 2 --python carpentry.py -- WK07a WK07b WK07c WK07d WK07e
"""
from pathlib import Path
import sys,json,math
import bpy,numpy as np
from mathutils import Vector, Matrix
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parent))
sys.dont_write_bytecode=True
from props import points,stats,sha,glb,pick,preview,TARGET

def hit(o,axis,side,pos):
    start=list(pos)
    start[axis]=side*2.
    d=[0.,0.,0.]
    d[axis]=-side
    ok,q,*_=o.ray_cast(Vector(start),Vector(d))
    assert ok,(axis,side,pos)
    return q[axis]

def spun(rings,axis,label):
    """Close measured cross sections including planar cut faces."""
    n=len(rings[0][1])
    vs,fs=[],[]
    for j,(a,ring) in enumerate(rings):
        assert len(ring)==n
        for x,y in ring:
            vs.append((a,x,y) if axis==0 else (x,y,a))
        if j:
            for i in range(n):
                c=(j-1)*n+i
                d=(j-1)*n+(i+1)%n
                fs.append((c,d,d+n,c+n))
    for j in [0,len(rings)-1]:
        c=len(vs)
        vs.append(tuple(np.mean(vs[j*n:(j+1)*n],axis=0)))
        for i in range(n):
            a=j*n+i
            b=j*n+(i+1)%n
            fs.append((a,b,c) if j else (b,a,c))
    data=bpy.data.meshes.new(label)
    data.from_pydata(vs,[],fs)
    data.update()
    o=bpy.data.objects.new(label,data)
    bpy.context.scene.collection.objects.link(o)
    for f in data.polygons:f.use_smooth=abs(f.normal[axis])<.9999
    pick(o)
    return o

def mark(report,key,values):
    report[key]=np.round(values,7).tolist()

def mallet(src,report):
    # Collapse the actual connected Tripo hammer. A fresh material avoids
    # clamping 5000 surplus UV-split vertices in the working mesh.
    o=src.copy()
    o.data=src.data.copy()
    bpy.context.scene.collection.objects.link(o)
    o.hide_render=False
    o.hide_set(False)
    pick(o)
    data=o.data
    while data.uv_layers:data.uv_layers.remove(data.uv_layers[0])
    data.materials.clear()
    mod=o.modifiers.new('Keep original mallet silhouette','DECIMATE')
    mod.ratio=710/len(data.polygons)
    bpy.ops.object.modifier_apply(modifier=mod.name)
    q=points(o.data)
    lo,hi=q.min(0),q.max(0)
    base=np.array([-.185,-.095,0])
    gain=np.array(report['sizeWDH'])/(hi-lo)
    grip=[hit(src,i,s,(0,0,.12)) for i in (0,1) for s in (-1,1)]
    for v in o.data.vertices:
        x,y,z=(np.asarray(v.co)-lo)*gain+base
        if abs(x)>.181:x=math.copysign(.185,x)
        if z<.0025:z=0.
        if z>.538:z=.54
        if z<.353:
            if abs(x)>.034:x=grip[0 if x<0 else 1]
            if abs(y+.0012)>.031:y=grip[2 if y<0 else 3]
        v.co=(x,y,z)
    o.data.update()
    for f in o.data.polygons:f.use_smooth=True
    report.update(process='原木槌整网减面，保留中部箍与双面圆铆钉。握柄沿实测截面校直，左右槌面齐平。',sourceGripXY=grip,
        gripXYZ=[0,.12,-.5*(grip[2]+grip[3])],strikeXYZ=[[-.185,.449,0],[.185,.449,0]])
    return o

def twig(src,report):
    # Convert the Tripo side bend to a plan bend. Preserve the local
    # swelling at the knot through the asymmetric source cross sections.
    stations=[-.564,-.49,-.32,-.12,-.055,.10,.19,.267,.298,.327,.407,.564]
    raw=np.array([[x]+[hit(src,axis,sign,(x,0,.05)) for axis in (1,2) for sign in (-1,1)] for x in stations])
    mark(report,'stockX_Ylo_Yhi_Zlo_Zhi',raw)
    low,high=raw[:,1:3].T
    bend=(raw[:,3]+raw[:,4])*.5
    centre=.6*(low+high)*.5+.65*(bend-np.mean(bend))
    radius=.47*(high-low)
    a=centre-radius
    b=centre+radius
    scale=.09/(max(b)-min(a))
    centre=(centre-min(a))*scale-.045
    radius*=scale
    def ring(i,f=1.):
        t=(np.arange(12)+.5)*math.tau/12
        x,y=np.cos(t),np.sin(t)
        a=np.sign(x)*np.sqrt(abs(x)/max(x))
        b=np.sign(y)*np.sqrt(abs(y)/max(y))
        return np.c_[centre[i]+radius[i]*f*a,.05+.05*f*b]
    rings=[(-.575,ring(0,.81))]+[(x,ring(i)) for i,x in enumerate(stations)]+[(.575,ring(-1,.81))]
    report.update(process='沿细枝取十二个截面，把原竖弯转至平面，保留端侧枝节。承托面与两端切口校平。',
        gripXYZ=[[-.49,.05,float(-centre[1])],[.407,.05,float(-centre[-2])]],
        endXYZ=[[-.575,.05,float(-centre[0])],[.575,.05,float(-centre[-1])]])
    return spun(rings,0,'Twig')

def stake(src,report):
    # The source front shows a blunt pencil point. Its side is a paper
    # extrusion. Revolve the measured front taper to create a round stake.
    z=[.006,.017,.041,.064,.085,.092,.096,.11,.32,.506,.531,.540,.544]
    raw=np.array([[h]+[hit(src,0,s,(0,0,h)) for s in (-1,1)] for h in z])
    mark(report,'stockHeight_Xlo_Xhi',raw)
    radius=(raw[:,2]-raw[:,1])*.5
    radius*=.085/max(radius)
    radius[:4]=np.maximum(radius[:4],[.018,.022,.037,.055])
    radius[6:11]=.085
    radius[-2:]=[.082,.074]
    z[0]=0.
    z[-2:]=[.545,.55]
    t=np.arange(16)*math.tau/16
    unit=np.c_[np.cos(t),np.sin(t)]
    notes=[[z[i],float(r)] for i,r in enumerate(radius)]
    report.update(process='取原短桩正面十三处左右边界，将薄片化侧面按正面锥度旋成圆桩。顶端与底部钝尖均留平面。',radialProfile=notes,
        gripXYZ=[0,.314,0],endXYZ=[[0,0,0],[0,.55,0]])
    return spun([(h,r*unit) for h,r in notes],2,'Peg')

def beam(src,report):
    # Opposite corners of the input side silhouette taper to wedges.
    # Sample the true transverse cross section at mid-span. Straighten by
    # lofting that section unaltered between the outer bearing stations.
    rows=[]
    for x in [-.745,-.56,-.35,0,.35,.56,.745]:
        rows.append([x]+[hit(src,2,s,(x,0,.065)) for s in (-1,1)])
    mark(report,'incomingX_Zlo_Zhi',rows)
    raw=[]
    angles=np.array([0,25,38,43,45,47,52,65,90,115,128,133,135,137,142,155])
    for t in np.radians(np.r_[angles,angles+180]):
        vec=Vector((0,math.cos(t),math.sin(t)))
        ok,pos,*_=src.ray_cast(Vector((0,0,.065))+vec,-vec)
        assert ok
        raw.append((pos.y,pos.z))
    stock=np.array(raw)
    mark(report,'stockMidYZ',stock)
    section=(stock-stock.min(0))/np.ptp(stock,axis=0)-.5
    section*=.13
    # Level only the centre portions of each face. Corner transitions
    # continue to use the source. Left/right strikers have no rise.
    for p in section:
        if abs(p[0])<.052:p[1]=math.copysign(.065,p[1])
        if abs(p[1])<.052:p[0]=math.copysign(.065,p[0])
    mark(report,'straightMidYZ',section+[0,.065])
    stages=[(-.760,.825),(-.757,.925),(-.751,.985),(-.746,1),(.746,1),(.751,.985),(.757,.925),(.760,.825)]
    # Omit only two redundant midpoint samples to keep below budget.
    section=np.delete(section,[0,16],axis=0)
    report.update(process='原件两端截面偏斜，取 X=0 处真实截面并校平长边，中段等截面贯通两端握区。两端倒圆并切平。',
        gripXYZ=[[-.61,.065,0],[0,.065,0],[.61,.065,0]],endXYZ=[[-.76,.065,0],[.76,.065,0]],
        derived='救援长杆另定长度，本体为 1.52 H 横木。')
    return spun([(x,section*k+[0,.065]) for x,k in stages],0,'Crossbeam')

def plank(src,report):
    # Project the original outside contour. Preserve the two engraved
    # waves by sampling the source surface in the atlas, never as bumps.
    stock=points(src.data)[:,:2]
    r=.012
    t=np.arange(32)*math.tau/32
    unit=np.c_[np.cos(t),np.sin(t)]
    ids=np.argmax(unit@stock.T,axis=1)
    core=stock[ids]*[(.93-2*r)/.93,(.31-2*r)/.31]
    low=[(r*(.13+.87*math.sin(t)),r*.87*(1-math.cos(t))) for t in np.linspace(0,math.pi/2,4)]
    profile=low+[(a,.095-z) for a,z in reversed(low)]
    report.update(process='保留 Tripo 板面三十二向支点轮廓，倒圆侧边。把上表面木纹起伏转印为平面色纹，板顶与板底整平。',
        sourceSupportVertices=ids.tolist(),gripXYZ=[[-.16,.095,0],[.16,.095,0]],endXYZ=[[-.465,.0475,0],[.465,.0475,0]])
    mark(report,'stockOutlineXY',stock[ids])
    levels=[]
    for a,z in profile:
        ring=core+a*unit
        # Level each end from corner to corner while preserving the
        # asymmetric bend at the transition to each long edge.
        for p in ring:
            if abs(p[1])<.115:p[0]=math.copysign(.465-r+a,p[0])
        levels.append((z,ring))
    return spun(levels,2,'Board')

def colour(n):return np.array([n>>16,(n>>8)&255,n&255],float)
def paint(id,o,src,report):
    # One compact material per object. Two grain scales plus end grain.
    tones={'a':(0xe5a457,0x955032,0xffca71),'b':(0xa26239,0x844324,0xe69e57),
        'c':(0xb46a3d,0x9b5736,0xf6bb6d),'d':(0xc58148,0x995836,0xf3b165),
        'e':(0xe4ab69,0xc07e43,0xefbb74)}
    light,dark,tip=map(colour,tones[id])
    if id=='b':dark=light
    w,d,h=report['sizeWDH']
    atlas=np.empty((256,512,4),np.float32)
    atlas[:,:,3]=1
    x,y=np.meshgrid(np.arange(384)/383,np.arange(128)/127)
    wood=y+.021*np.sin(6*x+4*y)+.008*np.cos(16*x+7*y)
    lines=np.sin(34*wood)+.5*np.sin(114*wood+x*3)+.32*np.cos(241*wood)
    lines=lines*3.1+2.7*np.sin(4*x+9*y)
    for i,col in enumerate((light,dark)):
        value=col+lines[:,:,None]
        if id=='e' and i==0:
            surface=np.empty_like(x)
            for j in range(128):
                for k in range(384):
                    ok,pt,n,*_=src.ray_cast(((x[j,k]-.5)*w/.978,(y[j,k]-.5)*d/.947,1),(0,0,-1))
                    surface[j,k]=pt.z if ok else .08
            residual=surface.copy()
            for _ in range(9):
                residual[1:-1]=.5*residual[1:-1]+.25*(residual[2:]+residual[:-2])
            slope=np.gradient(surface,axis=0)
            height=np.clip((surface-residual)*8700+slope*4400,-55,24)
            height*=np.clip(np.minimum(y,1-y)*18-.9,0,1)*np.clip(np.minimum(x,1-x)*38-.86,0,1)
            value+=height[:,:,None]*[1.,.88,.56]
            report['reliefSamples']=int(surface.size)
        if id=='b' and i==0:
            knot=np.hypot((x-.754)*2.04,(y-.54)*.33)
            line=np.maximum(0,1-np.abs(knot-.052)/.014)
            value-=np.maximum(line,.79*(knot<.026))[:,:,None]*[62,39,22]
        z,s=np.meshgrid(np.arange(128)/127-.5,np.arange(128)/127-.5)
        age=np.hypot(z-.06,s+.055)+.015*np.sin(14*z+2*s)
        grain=np.maximum(0,np.sin(47*age))**3
        face=(tip if not i else dark)+np.sin(21*age)[:,:,None]*4-grain[:,:,None]*[26,28,18]
        atlas[i*128:(i+1)*128,:384,:3]=np.clip(value/255,0,1)
        atlas[i*128:(i+1)*128,384:,:3]=np.clip(face/255,0,1)
    im=bpy.data.images.new('Cut and grain '+id,width=512,height=256,alpha=False,float_buffer=False)
    im.colorspace_settings.name='sRGB'
    im.pixels.foreach_set(atlas.ravel())
    im.update()
    im.file_format='PNG'
    im.pack()
    m=bpy.data.materials.new('Cane and timber '+id)
    if not m.node_tree:m.use_nodes=True
    bsdf=m.node_tree.nodes.get('Principled BSDF')
    bsdf.inputs['Roughness'].default_value=.735
    bsdf.inputs['Specular IOR Level'].default_value=.245
    tex=m.node_tree.nodes.new('ShaderNodeTexImage')
    tex.image=im
    tex.location=(-525,250)
    m.node_tree.links.new(tex.outputs[0],bsdf.inputs['Base Color'])
    m.node_tree.nodes.active=tex
    o.data.materials.append(m)
    uv=o.data.uv_layers.new(name='Timber')
    for f in o.data.polygons:
        cx,cy,cz=f.center
        nx,ny,nz=map(abs,f.normal)
        isEnd=nz>.98 if id=='c' else nx>.93
        vertical=id=='c' or id=='a' and cz<.358
        if id=='a':isEnd=nx>.92 and abs(cx)>.16
        useDark=id=='a' and abs(cx)<.0515 or (id=='e' and nz<.60 and not isEnd) or (id=='b' and f.normal.z<.50)
        for i in f.loop_indices:
            u=o.data.vertices[o.data.loops[i].vertex_index].co
            a,b,c=u
            if isEnd:
                if id=='c':r,t=a/w,b/d
                else:r,t=b/d,(c-.449)/.19 if id=='a' else c/h-.5
                s=.875+.222*r
                q=.25+.445*t
            else:
                if vertical:
                    r,t=c/h-.5,(a/w if ny>nx else b/d)
                else:
                    r=a/w
                    t=b/d if nz>ny else ((c-.449)/.19 if id=='a' else c/h-.5)
                s=.375+.7335*r
                q=.25+.4735*t+.5*int(useDark)
            uv.uv[i].vector=(s,q)
    o.data.update()

def check(o,id,report):
    data=o.data
    m=stats(data)
    report['mesh']=m
    print('TOPOLOGY',id,m,flush=True)
    assert m['components']==1 and m['signedVolume']>0,m
    assert not any(m[k] for k in ('boundary','inconsistent','degenerate','nonManifold')),m
    v=points(data)
    w,d,h=report['sizeWDH']
    report['bounds']=[v.min(0).tolist(),v.max(0).tolist()]
    assert np.allclose(v.min(0),[-w/2,-d/2,0],atol=1e-6) and np.allclose(v.max(0),[w/2,d/2,h],atol=1e-6),report['bounds']
    tests=[]
    def patch(tag,axis,side,centre,r1,r2):
        p=list(centre)
        err=[]
        for u in np.linspace(-r1,r1,9):
            for v in np.linspace(-r2,r2,5):
                p[(axis+1)%3]=centre[(axis+1)%3]+u
                p[(axis+2)%3]=centre[(axis+2)%3]+v
                err.append(abs(hit(o,axis,side,p)-centre[axis]))
        tests.append(dict(face=tag,centreXYZ=[centre[0],centre[2],-centre[1]],tested=len(err),maxDeviationH=max(err)))
        print('CHECK',tag,max(err),flush=True)
        assert max(err)<1e-5,(tag,max(err))
    if id=='a':
        patch('base',2,-1,[0,0,0],.012,.012)
        patch('crown',2,1,[0,0,h],.021,.044)
        for s in [-1,1]:
            patch('strike'+str(s),0,s,[s*w/2,0,.449],.045,.051)
            patch('grip'+str(s),0,s,[report['sourceGripXY'][0 if s<0 else 1],-.001,.12],.010,.055)
    elif id=='c':
        patch('foot',2,-1,[0,0,0],.009,.009)
        patch('top',2,1,[0,0,h],.048,.045)
    else:
        for s in [-1,1]:
            patch('bearing'+str(s),2,s,[0,0,h if s==1 else 0],{'b':.549,'d':.744,'e':.402}[id],
                {'b':.006,'d':.032,'e':.11}[id])
            patch('end'+str(s),0,s,[s*w/2,0,h/2],.078 if id=='e' else .015,.024)
            if id=='d':
                patch('handle'+str(s),1,s,[0,s*d/2,h/2],.04,.726)
    report['surfaceProbes']=tests

def trial(key):
    id=key[-1]
    folder=here/key
    src=folder/(key+'-fit.blend')
    dst=folder/(key+'-play.glb')
    meta=json.loads((folder/'origin.json').read_text('utf8'))
    report=dict(id=key,source=src.name,sha256=sha(src),script=sha(Path(__file__)),blender=bpy.app.version_string,task=meta['taskId'],
        model=meta['modelId'],rawSHA256=sha(folder/(key+'-raw.glb')),sizeWDH=meta['fit'],pivot='glTF +Y up, +Z front, bottom centre',
        budget=TARGET[key],pending=['实机摆放、施工挥动、救援握法和接触时机未验证'])
    assert report['rawSHA256']==meta['rawMetadata']['sha256']
    bpy.ops.wm.open_mainfile(filepath=str(src),load_ui=False,use_scripts=False)
    bpy.context.preferences.filepaths.save_version=0
    bpy.context.preferences.filepaths.file_preview_type='NONE'
    original=bpy.data.objects[key]
    original.hide_render=True
    original.hide_set(True)
    report['fitTriangles']=stats(original.data)['triangles']
    o={'a':mallet,'b':twig,'c':stake,'d':beam,'e':plank}[id](original,report)
    o.name=key+' · Live'
    pick(o)
    normals=o.modifiers.new('Soft wood arris','WEIGHTED_NORMAL')
    normals.mode='FACE_AREA_WITH_ANGLE'
    normals.weight=35
    bpy.ops.object.modifier_apply(modifier=normals.name)
    paint(id,o,original,report)
    bpy.context.view_layer.update()
    check(o,id,report)
    bpy.ops.export_scene.gltf(filepath=str(dst),export_format='GLB',use_selection=True,export_animations=False,export_skins=False,
        export_normals=True,export_texcoords=True,export_image_format='JPEG',export_jpeg_quality=93)
    g=glb(dst)
    prim=g['meshes'][0]['primitives']
    assert len(g['meshes'])==len(prim)==len(g['materials'])==1
    a=g['accessors'][prim[0]['attributes']['POSITION']]
    report['boundsXYZ']=[a['min'],a['max']]
    report['glb']=dict(file=dst.name,sha256=sha(dst),bytes=dst.stat().st_size,triangles=g['accessors'][prim[0]['indices']]['count']//3,
        draws=1,images=[i['mimeType'] for i in g['images']])
    assert report['glb']['triangles']<=TARGET[key]
    print('FIT',report['glb'],flush=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(dst.with_suffix('.blend')),compress=True)
    dst.with_suffix('.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n','utf8')
    preview(bpy.context.scene,[(original,Matrix.Identity(4)),(o,Matrix.Identity(4))],dst.with_suffix('.png'))

if __name__=='__main__':
    for key in sys.argv[sys.argv.index('--')+1:]:
        assert key in ['WK07'+i for i in 'abcde']
        trial(key)
