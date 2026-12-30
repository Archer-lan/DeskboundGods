"""Build the standalone RC31 game from RC30. No changes to RC30 or the simulation."""
from pathlib import Path
from hashlib import sha256
import sys,json,subprocess
base=Path(__file__).resolve().parent
root=base.parents[2]
out=root/'Builds'
run=out/'Production/Cradle'
prev=out/'神明的桌面-空碟-RC30.html'
page=out/'神明的桌面-空碟-RC31.html'
def h(p):return sha256(p.read_bytes()).hexdigest()
if not prev.exists():subprocess.run([sys.executable,'build.py'],cwd=base.parent/'Carving',check=True)
assert h(prev)=='e70b8591034b24a0f49817d13f734f185ae2275d81de3612e8cb789e25466979'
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
swap('Af="RC30 ','Af="RC31 ')
swap('DeskboundGods-RC30-','DeskboundGods-RC31-')
from wax import sculpt
between('function SI(){let n=new ie;', 'function TI(){',load('kind.inc')+'\n'+load('honey.inc').replace('__HONEY__',sculpt()))
swap('r.name=n;let o=new st,{coat:', 'r.name=n;Cradle.bodies[n]=r;let gestureEpoch=0;let o=new st,{coat:')
swap('bindTableVisits(Nt,w,fr,_);','bindTableVisits(Nt,w,fr,_);Cradle.view=Nt;')
swap('(Be<H||I.tick===0&&!X.lifted)&&(F=W=0);', '''if(Be<H||I.tick===0&&!X.lifted||gestureEpoch!==Cradle.epoch){F=W=0;gestureEpoch=Cradle.epoch}''')
swap('bt=X.lifted===n&&!Te;W=G?0:', 'bt=X.lifted===n&&!Te&&!handsFull(I,n);W=Te?0:')
between('p.visible=W>0,p.position.set((W-1)*.25,','let K=X.hover===n','p.visible=W>0&&Cradle.veil!==n;')
swap('sx(_i),Lx(I,n,e,b,t,Fe,Se)', 'sx(_i),Lx(I,n,e,b,t,Fe,Se),p.place(_i,W)')
swap('F>0&&(se+=F*.326,', '''F>0&&(se+=F*.326,'''.strip()+'Ve+=F*(Cradle.view?.calm?0:.055*Gn(4.2*Be+e)),')
swap('_.lerp(C.set(.08,.679,-.373),F),T.lerp(C.set(.08,.679,.373),F)', '''welcome(n,_,T,p,Be,F,I.hazard.remembered.includes(n),C)''')
swap('G=F?.62*I:k?.032+.22*X-.033*Z:', 'G=F?.62*I:k?(.032+.22*X-.033*Z)*(1-P):')
swap('if(S.wet)se.z-=', 'if(P&&!S.urgent&&!Cradle.view?.calm){se.z+=P*(.011+.019*ba(A*5.5+ee*1.57));se.y+=P*(.002+.004*ld(A*5.5+ee*1.57))}if(S.wet)se.z-=')
swap('V=F?.06+.14*H+.11*I:k?.28*X-.48*Z-.065:', 'V=F?.06+.14*H+.11*I:k?ud(.28*X-.48*Z-.065,-.25,P):')
between('longPress(e,t){!e.lift&&!e.crossed&&yc(e.target)', 'down=e=>{if(this.isPaused()||this.putDown(e)',load('touch.inc'))
swap('if(!t.lift&&i>.22)', 'if(!t.handled&&i>.22)')
swap('!e.lift&&!e.crossed&&Math.hypot(t-e.x,i-e.y0)>=6', '!e.handled&&!e.crossed&&Math.hypot(t-e.x,i-e.y0)>=6')
swap('else if(t.button===0&&!t.crossed&&!t.lift){', 'else if(t.button===0&&!t.crossed&&!t.handled){')
swap('e.button>2)return;e.preventDefault();let t=e.clientX', 'e.button>2)return;Cradle.epoch++;Cradle.veil=null;e.preventDefault();let t=e.clientX')
swap('clear(){let e=this.active;this.active=null,this.wheelRest=0', '''clear(){document.getElementById("greeting").hidden=true;let e=this.active;this.active=null,this.wheelRest=0''')
swap('cancel(){let e=this.active;this.state().water.held', 'cancel(){Cradle.epoch++;let e=this.active;this.state().water.held')
swap('<div id="hold" hidden></div>', '''<canvas width="132" height="132" id="hold" hidden aria-hidden="true"></canvas><div id="greeting" role="status" hidden></div>''')
swap('#hold{border-radius:50%;','''#greeting{position:fixed;z-index:7;pointer-events:none;transform:translateX(-50%);color:#64351f;background:#fff2cd;border:2px solid #e9b264;box-shadow:0 3px 0 #74402e88,0 4px 14px #4a25154a;border-radius:24px;padding:7px 15px;font:bold clamp(14px,1.3vw,18px)/1.55 "Microsoft YaHei",sans-serif;max-width:calc(100vw - 24px);text-align:center}
#greeting:before{content:"✦";font-size:.88em;color:#b96a26;margin-right:.6em}
#hold{border-radius:50%;''')
swap('<dt>长按小人</dt><dd>提起来看一眼，松手放回原地</dd>', '<dt>长按小人</dt><dd>轻轻提起，松手放回。忙时会回你一句</dd>')
swap('pv(_i),n==="braids"','p.turn(_i,Xe),pv(_i),n==="braids"')
swap('Math.max(s,al.blink),Math.max(r.cue.thanks,','Math.max(s*(1-r.lift),al.blink),Math.max(r.lift*.85,r.cue.thanks,')
swap(r'e.follow===i?"\u8F7B\u70B9\u7ED3\u675F\u8DDF\u968F":"\u8F7B\u70B9\u8DDF\u968F\uFF0C\u6309\u4F4F\u6367\u8D77"', '''e.follow===i?"轻点结束跟随":handsFull(n,i)==="danger"?"轻点跟随":handsFull(n,i)?"轻点跟随，按住听听":"轻点跟随，按住捧起"''')
swap('get frozen(){return this.active?.button===0}', '''get frozen(){return this.active?.button===0&&!(this.view.follow&&this.view.follow===this.active.target&&!this.active.crossed)}''')
swap('sync(){let e=ym(this.yaw)', '''nearHands=0
frameHands(id,dt){
 const want=id&&this.follow===id&&!this.calm?.248*(1-hn(this.zoom,4,8.4)):0
 if(want===this.nearHands)return
 const next=this.nearHands+(want-this.nearHands)*(1-Math.exp(-dt*12))
 this.nearHands=Math.abs(want-next)<.001?want:next
 this.sync()
}
sync(){let e=ym(this.yaw)''')
swap('this.y+this.zoom*Math.sin(t),-this.focus.z+i*Math.cos(e)),this.camera.lookAt(this.focus.x,this.y,-this.focus.z)','this.y+this.nearHands+this.zoom*Math.sin(t),-this.focus.z+i*Math.cos(e)),this.camera.lookAt(this.focus.x,this.y+this.nearHands,-this.focus.z)')
swap('||!!Nt.visit?.state.travel),l.color','||!!Nt.visit?.state.travel),Nt.frameHands(yn.lifted,I),l.color')
swap('function handsFull(s,id){',load('halo.inc')+'\nfunction handsFull(s,id){')
swap('this.progress.style.setProperty("--progress",Math.min(1,i)*360+"deg")','warmPress(this.progress,i)')
swap('#greeting:before{','''canvas#hold{mask:none;background:none;border-radius:0}
#greeting:before{''')
back=src
for a,b in reversed(edit):back=back.replace(b,a)
assert back.encode()==prev.read_bytes() and len(src.encode())<8388608
run.mkdir(parents=True,exist_ok=True)
if '--try' in sys.argv:
    (base/'test-output/halo.html').write_bytes(src.encode())
    sys.exit()
page.write_bytes(src.encode())
(run/'game.html').write_bytes(src.encode())
report=dict(id='RC31',sha256=h(page),bytes=page.stat().st_size,source=h(prev),recipe=h(base/'build.py'),parts={k:h(base/k) for k in ('wax.py','honey.inc','touch.inc','kind.inc','halo.inc')},edits=len(edit))
(run/'build.json').write_text(json.dumps(report,indent=2)+'\n','utf8')
print(h(page),page.stat().st_size)
