"""RC35. Add an independent early document guard, keep the RC34 simulation and assets."""
from pathlib import Path
from hashlib import sha256
import json,sys,subprocess,re
base=Path(__file__).resolve().parent
root=base.parents[2]
out=root/'Builds'
run=out/'Production/FirstBell'
prev=out/'神明的桌面-空碟-RC34.html'
page=out/'神明的桌面-空碟-RC35.html'
def h(p):return sha256(p.read_bytes()).hexdigest()
if not prev.exists():subprocess.run([sys.executable,'build.py'],cwd=base.parent/'Graphite',check=True)
assert h(prev)=='47302679fd4bef267b3c3099c9695cd8a8c6c4212c6e1d479252044f9ed295b7'
original=prev.read_bytes().decode()
# Skip GLSL/templates and all vendor text. Remove only indentation, retaining
# every newline and token. Reinsert the exact whitespace before shipping.
lo=original.index('function Yo(')
hi=original.index('/*! Bundled license',lo)
section=original[lo:hi]
assert '\\\n' not in section and '\\\r' not in section
indents={}
lines=section.split('\n')
in_tpl=False
for i,line in enumerate(lines):
 if not in_tpl and line.startswith(' '):
    lines[i]=line.lstrip(' ')
    indents[i]=line[:len(line)-len(lines[i])]
 if line.count(chr(96))%2:in_tpl=not in_tpl
assert not in_tpl
compact='\n'.join(lines)
src=original[:lo]+compact+original[hi:]
edits=[]
parts={}
def load(file):
 parts[file]=h(base/file)
 return (base/file).read_text('utf8').strip()
def sub(a,b):
 global src
 assert src.count(a)==1 and b not in src,a[:70]
 edits.append((a,b))
 src=src.replace(a,b)
platform=''.join(line.strip() if line.rstrip().endswith(('{',',','=>')) else line.strip()+'\n' for line in load('platform.inc').splitlines())
sub('M=HA(n,r);return(w,v,S,_)=>','M=HA(n,r);'+platform+';return(w,v,S,_)=>')
sub('c(M(w,v,S,_),S,s)', '(()=>{let x=M(w,v,S,_);greetTrain(x);c(x,S,s)})()')
sub("const place={id:7,title:'村庄小史'", "const place={id:8,title:'村庄小史'")
sub("13.376,-11,37,2.169,2.06]", "13.376,-11,37,2.169,2.06],\\n['Swallow halt','小站长','帽檐一低，小火车就到站了。',10.814,.99,10.477,9.96,-36,36,1.18,1.459]".replace('\\n','\n'))
sub('const route=[0,1,4,2,5,3,6]', 'const route=[0,1,4,2,7,5,3,6]')
sub('[.132,.263,.634][s.id-4]','[.132,.263,.634,.237][s.id-4]')
sub('处，共七处','处，共八处')
sub('act.light(!controls.state().on)', '''spots[7].object.userData.greet=!state.travel&&state.place===7?(view.calm?.73:Math.sin(Math.PI*Math.min(state.age/2.21,1))**2):0
act.light(!controls.state().on)''')
sub('Af="RC34 ','Af="RC35 ')
sub('DeskboundGods-RC34-','DeskboundGods-RC35-')
blocks=re.findall(r'<script [^>]*type="application/json">(.*?)</script>',src,re.S)
assert [len(json.loads(b)) for b in blocks]==[6,5,37,15]
# Fingerprint packed text to catch incomplete/corrupt copies, including a
# syntactically complete but damaged sound block. Not an authenticity check.
def rolling(s):
 assert s.isascii()
 n=0
 for c in s:n=(n*31+ord(c))&0xffffffff
 return n
codes=[[len(b),rolling(b)] for b in blocks]
watch=load('bell.inc').replace('__FINGERPRINTS__',json.dumps(codes))
sub('<meta name="theme-color" content="#453127">','<meta name="theme-color" content="#453127">\n<script>'+watch+'</script>')
sub('</head>', '<style>'+load('morning.css')+'</style></head>')
sub('<div id="boot" role="status">','<div id="boot" role="status">'+load('hills.svg'))
sub('<div class="ribbon" aria-hidden="true"><i></i><i></i><i></i></div>', '''<div class="ribbon" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>''')
sub('<p id="worklight">铺开桌布</p>', '''<p id="worklight" aria-live="polite">铺开桌布</p>
 <div id="bellWait" hidden><span></span><button id="bellRetry" type="button">重新载入</button></div>''')
sub('window.__artReady=Array.from(', 'window.firstBell.part(1);window.__artReady=Array.from(')
for i in range(3):
 sub('window.__artReady['+str(i)+'].give(el.textContent);el.remove()',f'const body=el.textContent;window.__artReady[{i}].give(window.firstBell.receive({i},body)?body:null);el.remove()')
sub('async function rL(){let n=new Dc','async function rL(){const entry=window.firstBell;entry.stage="webgl";let n=new Dc')
sub('Sm.renderer=t.getParameter(','entry.stage="scene";Sm.renderer=t.getParameter(')
sub('await gM(n,new wd),so.dataset.phase="lamp"', '''entry.stage="model";await gM(n,new wd)
if(!await entry.assets)return
entry.stage="render";so.dataset.phase="lamp"''')
sub('y=M=performance.now(),P(y,0),so.hidden=!0','y=M=performance.now(),P(y,0),entry.finish(),so.hidden=!0')
i=src.index("rL().catch(n=>")
j=src.index("})();\n/*! Bundled license",i)
sub(src[i:j],'''rL().catch(n=>{
 const b=window.firstBell
 if(!b?.stopped)console.error(n)
 b?.fail(b.stage)
});''')
sub('})()</script></body>', '})();window.firstBell.seal()</script></body>')
back=src
for a,b in reversed(edits):back=back.replace(b,a)
restored=back[lo:lo+len(compact)].split('\n')
for i,k in indents.items():restored[i]=k+restored[i]
back=back[:lo]+'\n'.join(restored)+back[lo+len(compact):]
assert back.encode()==prev.read_bytes()
assert len(src.encode())<8388608,len(src.encode())
assert re.findall(r'<script [^>]*type="application/json">(.*?)</script>',src,re.S)==blocks
run.mkdir(parents=True,exist_ok=True)
page.write_bytes(src.encode())
(run/'game.html').write_bytes(src.encode())
report=dict(id='RC35',sha256=h(page),bytes=page.stat().st_size,source=h(prev),recipe=h(base/'build.py'),parts=parts,edits=len(edits),indentation=len(section)-len(compact),embedded=[sha256(b.encode()).hexdigest() for b in blocks])
(run/'build.json').write_text(json.dumps(report,indent=2)+'\n','utf8')
print(h(page),page.stat().st_size)
