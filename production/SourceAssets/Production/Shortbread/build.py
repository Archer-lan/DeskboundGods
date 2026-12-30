"""RC33 uses the seam modelled on PR04a from RC32."""
from pathlib import Path
from hashlib import sha256
import json,sys,subprocess
base=Path(__file__).resolve().parent
root=base.parents[2]
out=root/'Builds'
run=out/'Production/Shortbread'
prev=out/'神明的桌面-空碟-RC32.html'
page=out/'神明的桌面-空碟-RC33.html'
def h(p):return sha256(p.read_bytes()).hexdigest()
if not prev.exists():subprocess.run([sys.executable,'build.py'],cwd=base.parent/'Spindle',check=True)
assert h(prev)=='a2e5af4d3dc50189fb902040f1aed5f4f10b379b5e06fb499763513f0628c606'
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
sub('Af="RC32 ','Af="RC33 ')
sub('DeskboundGods-RC32-','DeskboundGods-RC33-')
sub('function OP(n){',load('break.inc')+'\n'+load('crumb.inc')+'\nfunction OP(n){')
sub('let m=o.geometry,g=OP(i),b,y=',"""let split=divideWafer(i.geometry),chip=split[0].clone().translate(.187,0,0).scale(1.277,1,.948)
let m=o.geometry,g=OP({geometry:chip}),b,y=""")
sub('fx()}var pl=Math.PI/2',"""fx()
animateWafer=(...args)=>{
 animateWafer=butterCrust(n,o.getObjectByName('PR04a · source'),s.getObjectByName('PR04a · preview'),split)
 animateWafer(...args)
}
}var pl=Math.PI/2""")
sub('r.finish(),o(x,g,m,b,c.people)','animateWafer?.(c,l,t,e,d),r.finish(),o(x,g,m,b,c.people)')
sub('function GC(n,e){',load('note.inc')+'\nfunction GC(n,e){')
sub('if(xg(e,t,(f,h,d)=>xo(r,f,h,d,o)))','if(xg(e,t?.id==="cookie"&&!t.valid?null:t,(f,h,d)=>xo(r,f,h,d,o)))')
sub('n.hidden&&(n.hidden=!1),u==="crumb"){','''n.hidden&&(n.hidden=!1),toastBoxes.length){
 if(y){o=b;i=n.offsetWidth;r=n.offsetHeight}
 besideWafer(n,e,l,h,i,r);s=null;return
}if(u==="crumb"){''')
sub('e.after(t);let i=[],r=0,o=0;',"""e.after(t);let i=[],r=0,o=0;
const butterShadow=document.createElementNS(Bg,'path')
butterShadow.setAttribute('fill','#4d2311')
butterShadow.setAttribute('fill-opacity','.34')
butterShadow.setAttribute('stroke','none')
butterShadow.style.display='none'
t.append(butterShadow)
let butterOn=false
function crumbShade(point,height){
 let d=''
 for(let j=0;j<18;j++){
   const a=j*Math.PI/9
   d+=(j?'L':'M')+c(l({x:point.x+.299*Math.cos(a),z:point.z+.226*Math.sin(a)},height))
 }
 butterOn=true
 butterShadow.setAttribute('d',d+'Z')
}
""")
sub('function u(){for(let M=r;M<o;M++)',"""function u(){
 if(butterOn||butterShadow.style.display!=='none')butterShadow.style.display=butterOn?'':'none'
 butterOn=false
 for(let M=r;M<o;M++)""")
sub('if(_==="cookie")f(T,.53,A,tc(T)??.05,.38);','if(_==="cookie"){const floor=tc(T)??.05;crumbShade(T,floor);f(T,.53,A,floor,.38)}')
back=src
for a,b in reversed(edits):back=back.replace(b,a)
assert back.encode()==prev.read_bytes() and len(src.encode())<8388608
run.mkdir(parents=True,exist_ok=True)
page.write_bytes(src.encode())
(run/'game.html').write_bytes(src.encode())
report=dict(id='RC33',sha256=h(page),bytes=page.stat().st_size,source=h(prev),recipe=h(base/'build.py'),parts=parts,edits=len(edits))
(run/'build.json').write_text(json.dumps(report,indent=2)+'\n','utf8')
print(h(page),page.stat().st_size)
