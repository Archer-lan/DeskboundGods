"""Generate a closed toy hand with rounded joints, in collar-local coordinates.
No third party assets. Only the compact mesh is read by the renderer."""
from math import sqrt,ceil,floor
from struct import pack
from base64 import b64encode
from collections import Counter
def sculpt(spacing=.0325):
    field={}
    def strand(path,soft=.035):
        # Each pair is a linearly tapering capsule. Merge each finger as a
        # whole, then form the soft web between metacarpals and curled digits.
        brush={}
        for (x,y,z,r),(u,v,w,R) in zip(path,path[1:]):
            h=spacing
            dx,dy,dz=u-x,v-y,w-z
            length=dx*dx+dy*dy+dz*dz
            def extent(a,b):
                return range(floor((min(a-r,b-R)-.09)/h),1+ceil((max(a+r,b+R)+.09)/h))
            for i in extent(x,u):
                a=i*h-x
                for j in extent(y,v):
                    b=j*h-y
                    along=a*dx+b*dy
                    for k in extent(z,w):
                        c=k*h-z
                        t=min(1.,max(0.,(along+c*dz)/length))
                        d=sqrt((a-t*dx)**2+(b-t*dy)**2+(c-t*dz)**2)-r-t*(R-r)
                        key=(i,j,k)
                        if d<brush.get(key,.09):brush[key]=d
        for key,d in brush.items():
            prior=field.get(key,1.)
            field[key]=min(prior,d)-max(0.,soft-abs(prior-d))**2/(4*soft)
    # Back of the palm. The wrist recedes towards the outside of the frame.
    strand([(.38,.696,-.382,.178),(.64,.774,-.392,.205),(.96,.958,-.425,.174),(1.205,1.075,-.476,.169)])
    strand([(.39,.514,-.386,.14),(.61,.626,-.411,.184),(.92,.912,-.441,.178)],.103)
    # Bent index, curving behind the head down to the far side of the collar.
    strand([(.412,.763,-.397,.115),(.143,.791,-.411,.107),(-.104,.687,-.414,.096),(-.258,.441,-.361,.085),(-.263,.215,-.306,.079),(-.21,.067,-.219,.075),(-.136,.016,-.118,.074)],.051)
    # The remaining three fingers are loosely tucked in the palm.
    strand([(.484,.692,-.47,.112),(.227,.596,-.52,.103),(.12,.421,-.475,.094),(.124,.305,-.405,.084),(.209,.293,-.306,.079)],.042)
    strand([(.543,.65,-.442,.105),(.365,.442,-.516,.094),(.32,.286,-.443,.083),(.362,.234,-.361,.08),(.428,.281,-.29,.071)],.038)
    strand([(.634,.629,-.47,.085),(.559,.386,-.463,.081),(.548,.282,-.371,.071),(.607,.295,-.285,.066)],.031)
    strand([(.186,.451,-.496,.122),(.334,.399,-.511,.148),(.53,.416,-.46,.128)],.046)
    # Near thumb with a broad pad. Both tips rest just behind the shoulders.
    strand([(.675,.718,-.335,.145),(.667,.536,-.232,.129),(.584,.36,-.153,.116),(.476,.18,-.12,.097),(.32,.052,-.097,.09),(.159,.006,-.088,.083)],.068)
    # For a saddle exactly on a lattice face, join the two interior
    # samples through the corner nearest the surface. This avoids a T seam.
    for repeat in range(6):
        refine=set()
        for key,d in field.items():
            if d>=0 or d<-spacing*1.6:continue
            for axis in range(3):
                one=list(key);one[axis]+=1
                if field.get(tuple(one),1)<0:continue
                for sign in (1,-1):
                    side=list(key);side[(axis+1)%3]+=sign
                    if field.get(tuple(side),1)<0:continue
                    side[axis]+=1
                    if field.get(tuple(side),1)>=0:continue
                    side[axis]-=1
                    refine.add(min([tuple(one),tuple(side)],key=lambda point:field[point]))
        if not refine:break
        for k in refine:field[k]=-.0015
    nodes={}
    faces=[]
    def vertex(cell,point):
        acc=nodes.setdefault(cell,[0.,0.,0.,0.])
        for j in range(3):acc[j]+=point[j]
        acc[3]+=1
    for key,d in field.items():
        if d>=0:continue
        for axis in range(3):
            for sign in (1,-1):
                nb=list(key)
                nb[axis]+=sign
                val=field[tuple(nb)]
                if val<0:continue
                intersection=list(key)
                intersection[axis]+=sign*d/(d-val)
                face=[]
                for u,v in [(0,0),(-1,0),(-1,-1),(0,-1)]:
                    cell=list(key)
                    cell[axis]+=min(sign,0)
                    cell[(axis+1)%3]+=u
                    cell[(axis+2)%3]+=v
                    face.append(tuple(cell))
                    vertex(face[-1],intersection)
                if sign<0:face.reverse()
                faces.append(face)
    index={c:i for i,c in enumerate(nodes)}
    # A bounded Laplacian smoothing pass keeps the cuffs and pads soft.
    verts=[[x*spacing/total for x in (a,b,c)] for a,b,c,total in nodes.values()]
    faces=[[index[k] for k in face] for face in faces]
    edges=Counter(tuple(sorted((face[k-1],face[k]))) for face in faces for k in range(4))
    assert set(edges.values())=={2},'adjust sampling of digit webs'
    neighbors=[[] for _ in verts]
    for x,y in edges:neighbors[x].append(y);neighbors[y].append(x)
    for w in (.61,.57,.51,.43,.4):
        verts=[[(1-w)*vert[j]+w*sum(verts[k][j] for k in ring)/len(ring) for j in range(3)] for vert,ring in zip(verts,neighbors)]
    body=pack('<HH',len(verts),len(faces))
    body+=b''.join(pack('<hhh',*(round(16000*x) for x in vert)) for vert in verts)
    body+=b''.join(pack('<HHHH',*face) for face in faces)
    print('Hand:',len(verts),'vertices,',len(faces)*2,'triangles,',len(body),'bytes')
    return b64encode(body).decode('ascii')
if __name__ == '__main__':
    from pathlib import Path
    target = Path(__file__).resolve().parents[1] / 'src' / 'study' / 'hand.b64'
    target.write_bytes((sculpt() + '\n').encode('ascii'))
