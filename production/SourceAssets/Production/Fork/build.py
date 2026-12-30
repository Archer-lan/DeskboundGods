"""Layer staged collection, altar miniatures and voluntary observation shots over the byte-verified RC24."""
from pathlib import Path
from hashlib import sha256
import json,subprocess,sys
base=Path(__file__).resolve().parent
root=base.parents[2]
builds=root/'Builds'
run=builds/'Production/Fork'
prev=base.parent/'Palm'
prior=builds/'神明的桌面-空碟-RC24.html'
fresh=builds/'神明的桌面-空碟-RC25.html'
h=lambda f:sha256(f.read_bytes()).hexdigest()
if not prior.exists():subprocess.run([sys.executable,'build.py'],cwd=prev,check=True)
assert h(prior)=='cfacdcb713b502c5dab598649d4346b555272183b471255a9c0aaf93740d4b85'
src=prior.read_bytes().decode('utf8')
changes=[]
def swap(a,b):
    global src
    assert src.count(a)==1 and not src.count(b),a[:55]
    src=src.replace(a,b)
    changes.append((a,b))
swap('Af="RC24 ','Af="RC25 ')
swap('DeskboundGods-RC24-','DeskboundGods-RC25-')
def load(name):
    return (base/name).read_text('utf8').strip()

# The original skeleton already has two-handed contact for the shelf.
swap(src[src.index('function SR(n){'):src.index('function TR(n){')],load('serve.inc')+'\n')
swap('I.prayer===1&&!ze&&q>19', 'I.prayer===1&&!I.runtime.giftInHand&&!I.gifts.length&&!ze&&q>19')
swap('function P(I,invited=false){',load('passage.inc')+'\nfunction P(I,invited=false){')
swap('invited&&I==="wish"&&X.prayer===1&&X.tick===X.replay?p="listen"', 'invited&&beginPassage(I,X)?0:invited&&I==="wish"&&X.prayer===1&&X.tick===X.replay?p="listen"')
swap('if(p==="listen"){listenToChild','if(p==="passage"){passageFrame(I,X,Z);return}if(p==="listen"){listenToChild')
swap('p==="look"||p==="listen"?(N()', 'p==="look"||p==="listen"||p==="passage"?(N()')
swap('n.flight=()=>p==="listen"?{mode:', 'n.flight=()=>p==="listen"||p==="passage"?{mode:')
swap('p==="back"||p==="listen")&&n.reset', 'p==="back"||p==="listen"||p==="passage")&&n.reset')
swap('return{page:b,tick:B}', 'return{page:b,tick:B,note:H}')
swap('function $_(n,e){',load('votive.inc')+'\nfunction $_(n,e){')
swap(src[src.index('let o=new ie;',src.index('function $_(n,e){')):src.index('r.add(o.mesh("offering')], 'let o=claySeed();')
swap('let f=wl();f.name="offering','let f=wagonToken(i);f.name="offering')
swap('let d=h.lamp;return d.material=i,','let d=h.lamp;dressTokens(i,a,c,l,d);return d.material=i,')
# Keep a lane for the camera return control when captions span a small landscape window.
swap('</head>',"""<style>
@media (min-width:480px) and (max-width:840px) and (min-aspect-ratio:1/1) {
 body:has(#home:not([hidden])) #chapterNote {
   left:calc(50% - 66px); max-width:calc(100vw - 166px);
   padding-inline:10px; bottom:clamp(14px,3.5vh,37px);
 }
 body:has(#home:not([hidden])) #chapterNote::before,
 body:has(#home:not([hidden])) #chapterNote::after {margin-inline:7px}
}
@media (max-width:479px), (max-width:840px) and (max-aspect-ratio:1/1) {
 body:has(#home:not([hidden])) #chapterNote { bottom:max(14vh,69px) }
}
</style></head>""")
back=src
for a,b in changes[::-1]:back=back.replace(b,a)
assert back.encode()==prior.read_bytes() and len(src.encode())<8388608
run.mkdir(exist_ok=True,parents=True)
fresh.write_bytes(src.encode())
(run/'game.html').write_bytes(src.encode())
report=dict(id='RC25',sha256=h(fresh),bytes=fresh.stat().st_size,source=h(prior),recipe=h(base/'build.py'),story={f:h(base/f) for f in ('serve.inc','passage.inc','votive.inc')},changes=changes)
(run/'build.json').write_text(json.dumps(report,indent=2)+'\n','utf8')
print(h(fresh))

