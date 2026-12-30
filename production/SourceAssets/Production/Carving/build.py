"""Build the standalone RC30 game from RC29. No changes to RC29 or the simulation."""
from pathlib import Path
from hashlib import sha256
import sys,json,subprocess
base=Path(__file__).resolve().parent
root=base.parents[2]
out=root/'Builds'
run=out/'Production/Carving'
prev=out/'神明的桌面-空碟-RC29.html'
page=out/'神明的桌面-空碟-RC30.html'
def h(p):return sha256(p.read_bytes()).hexdigest()
if not prev.exists():subprocess.run([sys.executable,'build.py'],cwd=base.parent/'Grove',check=True)
assert h(prev)=='caf9a2781277b24b1b32056c30759254147ae65fb5c0ea5a59d57286ecdcea5d'
src=prev.read_bytes().decode()
edit=[]
def load(n):
 return (base/n).read_text('utf8').strip()
def swap(a,b):
 global src
 assert src.count(a)==1 and b not in src, a[:60]
 edit.append((a,b))
 src=src.replace(a,b)
def between(a,b,new):
 p=src.index(a)
 swap(src[p:src.index(b,p)],new+'\n')
swap('Af="RC29 ','Af="RC30 ')
swap('DeskboundGods-RC29-','DeskboundGods-RC30-')
between('function I_(n,e){let t=new st;nt(t,{x:xr.x,','function sI(n){',load('tableau.inc'))
between('function z3(n,e,t){let i=n.night,','function KI(n,e,t)',load('camera.inc'))
swap('diffuseColor.a*=smoothstep(0.,.50,wristFade); if(diffuseColor.a<.015) discard;', load('wax.glsl'))
swap('r.emissiveIntensity=.36,r.roughness=.71,r.metalness=0,r.customProgramCacheKey=()=>"RT06 wax"', 'r.emissiveIntensity=.23,r.roughness=.64,r.metalness=0,r.customProgramCacheKey=()=>"RT06 honey wax"')
swap('z3(e,this.roll,r.reviewLength)','z3(e,this.roll,r.reviewLength,this.camera.aspect)')
swap('z3(e,this.roll,r.review+this.subframe)','z3(e,this.roll,r.review+this.subframe,this.camera.aspect)')
swap('function villageWoodcut(pic){',load('inlay.inc')+'''
function villageWoodcut(pic){
 if(pic==="dropCarving"||pic==="lightCarving")return carvingPrint(pic==="dropCarving")''')
swap('case "take":add("gift",','''case "feast":
       if(s.night.story==="water")add("carving","掌心里的麦田","碟子下的掌心，刻的是你。沿着条纹杯洒出的水珠，找找麦穗在哪里亮起来。","dropCarving","carving","去看木雕")
       if(s.night.story==="lamp")add("carving","掌心里的灯路","碟子下的掌心，刻的是你。一开始要借台灯的光。后来，村里的小灯一盏接一盏亮了。","lightCarving","carving","去看木雕")
       break
     case "take":add("gift",''')
swap('if(kind==="book")aim=wr(13.467','''if(kind==="carving"){
      if(!state.night.story)return exit()
      aim=keepsakeLens(n.camera.aspect)
      aim.yaw=6
      aim.zoom*=1.09
    }
    else if(kind==="book")aim=wr(13.467''')
swap('const pan=cl(leg,1,5.6)','''if(kind==="carving"&&leg>=.43&&leg<4.35)CarvingVisit.step=(leg-.43)/3.92
    const pan=cl(leg,1,5.6)''')
swap('B.camera=(I,X,Z)=>{if(T4','B.camera=(I,X,Z)=>{CarvingVisit.step=-1;if(T4')
swap('this.seated=!0,this.roll=null):this.interrupt()', 'this.seated=!0,this.seatAnchor={x:e.people.child.x,z:e.people.child.z},this.roll=null):this.interrupt()')
swap('resize(){this.portW=innerWidth,this.portH=innerHeight,this.home=this.atTable(),this.camera.aspect=innerWidth/innerHeight,this.camera.updateProjectionMatrix(),this.home&&(this.wanted=this.zoom=this.maxZoom()),this.sync()}', '''resize(){
 const prior=this.seated&&this.seatAnchor&&!this.returning&&!this.follow&&!this.roll&&endOfTable(this.seatAnchor,this.camera.aspect)
 const untouched=prior&&this.yaw===prior.yaw&&this.camera.fov===prior.fov&&Math.abs(this.pitch-prior.pitch)+Math.abs(this.zoom-prior.zoom)+Math.abs(this.wanted-prior.zoom)+Math.hypot(this.focus.x-prior.focus.x,this.focus.z-prior.focus.z)+Math.hypot(this.target.x-prior.focus.x,this.target.z-prior.focus.z)<.0001
 this.portW=innerWidth;this.portH=innerHeight;this.home=this.atTable();this.camera.aspect=innerWidth/innerHeight;this.camera.updateProjectionMatrix()
 if(untouched){this.take(endOfTable(this.seatAnchor,this.camera.aspect));return}
 if(this.home)this.wanted=this.zoom=this.maxZoom()
 this.sync()
}''')
# A valid table view can be as far as 155 units. Screen-fit surveys may go farther.
# Use the same outer limit already applied to frame.zoom when reading flight origins.
swap('d.zoom>0&&d.zoom<100&&d.fov>1','d.zoom>0&&d.zoom<281&&d.fov>1')
swap('t.restore(r.camera),i.restore(r.taught)','t.restore(r.camera),t.seated&&o.taken>=0&&(t.seatAnchor={x:r.snapshot.people.child.x,z:r.snapshot.people.child.z}),i.restore(r.taught)')
swap('function xw(n){let e=new st;',load('echo.inc')+'\nfunction xw(n){const echo=eveningEcho(n);let e=new st;')
swap('else for(let d of c)d.visible=!1}}var bc=', 'else for(let d of c)d.visible=!1;echo(u,c,h)}}var bc=')
swap('const travel=sd(g,aim,1.69)','''const fromSeat=kind==="carving"&&g.pitch<24&&g.zoom<7
    const travel=sd(g,aim,fromSeat?2.68:1.69)''')
swap('if(kind==="carving"&&leg>=.43', '''if(fromSeat&&!crest){
      const lift=16*u*u*(1-u)*(1-u)
      target.pitch+=22*lift
      target.y+=.46*lift
      target.zoom*=1+.98*lift
    }
    if(kind==="carving"&&leg>=.43''')
# Draw the light ribbon at the enamel surface instead of behind the new relief.
swap('l({x:xr.x-.47,z:xr.z-.655},{x:xr.x+.48,z:xr.z-.655},(h-74)/35,.78,.82)','l({x:xr.x-.49,z:xr.z-.741},{x:xr.x+.57,z:xr.z-.741},(h-74)/35,.72,.806)')
back=src
for a,b in reversed(edit):back=back.replace(b,a)
assert back.encode()==prev.read_bytes() and len(src.encode())<8388608
run.mkdir(parents=True,exist_ok=True)
page.write_bytes(src.encode())
(run/'game.html').write_bytes(src.encode())
report=dict(id='RC30',sha256=h(page),bytes=page.stat().st_size,source=h(prev),recipe=h(base/'build.py'),parts={k:h(base/k) for k in ('camera.inc','inlay.inc','tableau.inc','wax.glsl','echo.inc')},edits=len(edit))
(run/'build.json').write_text(json.dumps(report,indent=2)+'\n','utf8')
print(h(page),page.stat().st_size)

