"""RC32 adds three illustrated stops and one continuous camera move to RC31."""
from pathlib import Path
from hashlib import sha256
import json,sys,subprocess
base=Path(__file__).resolve().parent
root=base.parents[2]
out=root/'Builds'
run=out/'Production/Spindle'
prev=out/'神明的桌面-空碟-RC31.html'
page=out/'神明的桌面-空碟-RC32.html'
def h(p):return sha256(p.read_bytes()).hexdigest()
if not prev.exists():subprocess.run([sys.executable,'build.py'],cwd=base.parent/'Cradle',check=True)
assert h(prev)=='c97b25d04501ba95de50ad9f52ae5291919a5538355629501d6aeb250c49dc79'
src=prev.read_bytes().decode()
edits=[]
parts={}
def load(file):
 parts[file]=h(base/file)
 return (base/file).read_text('utf8').strip()
def sub(a,b):
 global src
 assert src.count(a)==1 and b not in src,a[:60]
 edits.append((a,b))
 src=src.replace(a,b)
sub('Af="RC31 ','Af="RC32 ')
sub('DeskboundGods-RC31-','DeskboundGods-RC32-')
sub('function bindTableVisits(view,controls,canvas,director){',load('workshop.inc')+'\n'+load('route.inc')+'\nfunction bindTableVisits(view,controls,canvas,director){')
sub("const place={id:4,title:'村庄小史'","const place={id:7,title:'村庄小史'")
sub('4.92,-87,28,.51,.63]',"""4.92,-87,28,.51,.63],
   ['Sampler','缝星星的小兔','最后一针，绣出夜空的第一颗星。',-12.837,1.634,7.946,7.195,28,21,1.409,1.115],
   ['Sun','盛星星的勺子','小兔用七颗星，舀了一勺夜色。',15.678,2.456,10.079,12.22,-14,21,2.395,1.39],
   ['Once upon a time','乘风去寄信','信封太小，装不下整片星空。',2.661,2.659,-10.068,13.376,-11,37,2.169,2.06]""")
sub('const frame=s=>wr(s.x,-s.z,s.y,s.zoom*Math.max(1,1.41/view.camera.aspect),s.yaw,s.pitch)',"""function frame(s){
   const aspect=view.camera.aspect
   const compact=aspect>1.05?cl(652-innerHeight,0,290):0
   const tiny=innerWidth<529&&innerHeight<470?1:0
   const room=s.id>=4?compact*.116+tiny*.093:tiny*.064
   const higher=s.id>=4?[.132,.263,.634][s.id-4]*compact:0
   const y=s.y+higher+tiny*s.zoom*.026
   const fill=s.id===4?1.005:s.id===5?1.067:s.id===6?1.196:1.41
   return wr(s.x,-s.z,y,s.zoom*Math.max(1+room,fill/aspect),s.yaw,s.pitch)
 }""")
sub(' const act=tableChoreography(view,spots,eggs)',""" const act=tableChoreography(view,spots,eggs)
 const route=[0,1,4,2,5,3,6]
 const sew=needlework(view,controls,spots)
 const beads=route.map(i=>$('stitches').appendChild(document.createElement('i')))""")
sub("if(eggs)targets.push([eggs,spots[0],2.76,.68])","""if(eggs)targets.push([eggs,spots[0],2.76,.68])
 targets.push([view.scene.getObjectByName('Stitch · Wishing well'),spots[6],2.16,1.04])
 targets.push([view.scene.getObjectByName('Stitch · Apricot'),spots[4],.27,.688])
 targets.push([view.scene.getObjectByName('Stitch · Thread'),spots[4],.463,.962])
 for(let n=0;n<7;n+=2)targets.push([view.scene.getObjectByName('Stitch · Starlight '+n),spots[5],0,.547])""")
sub(" $('edgeStory').textContent=spots[id].line",""" $('edgeStory').textContent=spots[id].line
     beads.forEach((e,j)=>e.classList.toggle('here',route[j]===id))
     $('stitches').setAttribute('aria-label','第 '+(route.indexOf(id)+1)+' 处，共七处')""")
sub('const id=(state.place+i*delta+spots.length*2)%spots.length','const id=route[(route.indexOf(state.place)+i*delta+route.length*2)%route.length]')
sub('if(state.place>=0&&!state.travel)act.pose','sew(controls.state(),state)\n   if(state.place>=0&&state.place<4&&!state.travel)act.pose')
sub('<div id="edgeStory"></div>','<div id="edgeStory"></div><div id="stitches" role="img"></div>')
sub('#edgeTip{position:absolute;',load('nav.css')+'\n#edgeTip{position:absolute;')
sub('id="edgeBack" title=', 'id="edgeBack" aria-label="回到刚才的视角" title=')
sub('id="edgeWalk" type="button" title="看看桌边"','id="edgeWalk" type="button" title="桌边七景 · 方向键换景，Esc 返回"')
sub('bridge?2.18:sd(start,dest,.86)','bridge?Math.min(2.72,1.48+.031*Math.hypot(start.focus.x-dest.focus.x,start.focus.z-dest.focus.z)+.002*Math.abs(qg(dest.yaw-start.yaw))):sd(start,dest,.94)')
sub('f.bridge?(u<=.5?ad(f.start,f.bridge,cl(u,0,.5)):ad(f.bridge,f.dest,cl(u,.5,1)))','f.bridge?embroideryRide(f,u)')
back=src
for a,b in reversed(edits):back=back.replace(b,a)
assert back.encode()==prev.read_bytes() and len(src.encode())<8388608
run.mkdir(parents=True,exist_ok=True)
page.write_bytes(src.encode())
(run/'game.html').write_bytes(src.encode())
report=dict(id='RC32',sha256=h(page),bytes=page.stat().st_size,source=h(prev),recipe=h(base/'build.py'),parts=parts,edits=len(edits))
(run/'build.json').write_text(json.dumps(report,indent=2)+'\n','utf8')
print(h(page),page.stat().st_size)
