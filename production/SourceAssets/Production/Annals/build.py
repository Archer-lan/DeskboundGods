"""Desk pop-up, history ledger and live views on the verified RC26."""
from pathlib import Path
from hashlib import sha256
import json,subprocess,sys
base=Path(__file__).resolve().parent
root=base.parents[2]
builds=root/'Builds'
run=builds/'Production/Annals'
prev=base.parent/'Brook'
prior=builds/'神明的桌面-空碟-RC26.html'
fresh=builds/'神明的桌面-空碟-RC27.html'
h=lambda f:sha256(f.read_bytes()).hexdigest()
if not prior.exists():subprocess.run([sys.executable,'build.py'],cwd=prev,check=True)
assert h(prior)=='f481d5b76d88d3928e9c35bce0e9fa47261a018c90a51910e0702960e2ba5c16'
src=prior.read_bytes().decode('utf8')
changes=[]
def swap(a,b):
    global src
    assert src.count(a)==1 and not src.count(b),a[:55]
    src=src.replace(a,b)
    changes.append((a,b))
swap('Af="RC26 ','Af="RC27 ')
swap('DeskboundGods-RC26-','DeskboundGods-RC27-')
def load(name):
    return (base/name).read_text('utf8').strip()


swap('</head>', '<style>'+load('folio.css')+'</style></head>')
marker='</section>\n    <section id="settings" hidden>'
swap(marker,load('folio.html')+'\n    <section id="settings" hidden>')
swap('function _4({desk:n,',load('woodcut.inc')+'\n'+load('leaves.inc')+'\nfunction _4({desk:n,')
swap('function b(I,X){if(I!=="menu")return;', '''function b(I,X){
 if(I==="menu"||I==="memories")browseHistory(X,I==="memories",lens=>{t();s(lens,true)},n.chronicle?.visible())
 if(I!=="menu")return;''')
swap('["menu","manual","confirm","lost","card","settings"]','["menu","manual","confirm","lost","card","settings","memories"]')
swap('jn("settingsButton").onclick=()=>R("settings")','jn("turnPages").onclick=()=>R("memories"),jn("settingsButton").onclick=()=>R("settings")')
swap('jn(B).querySelector("button:not([hidden])")?.focus','(B==="memories"?jn("fromHistory"):jn(B).querySelector("button:not([hidden])"))?.focus')
swap('||o.giftInHand||r.prayer>1||r.hazard','||o.giftInHand||r.prayer>1&&r.tick-r.runtime.lastPrayer<245||r.hazard')
swap('let Z=m(X),[q,J]=Z?', 'let Z=X.prayer>1?null:m(X),[q,J]=Z?')
swap('jn(I).hidden=B!==I;(B==="memories"?jn("fromHistory")', 'jn(I).hidden=B!==I;if(B==="memories")jn("historyList").scrollTop=0;(B==="memories"?jn("fromHistory")')
swap('if(kind==="serving"){','if(kind.startsWith("leaf:")){moment={album:kind.slice(5)}}else if(kind==="serving"){')
swap('if(clip.meal){',load('stroll.inc')+'\n  if(clip.meal){')
swap('y=m4(X,I,n.camera.aspect,wr)||q[I]', 'y=I.startsWith("leaf:")?n.frame():m4(X,I,n.camera.aspect,wr)||q[I]')
swap('function bindTableVisits(view,controls,canvas,director){',load('popup.inc')+'''
function bindTableVisits(view,controls,canvas,director){
 const book=view.chronicle=deskChronicle(view,controls)''')
swap('if(!ready()||state.travel||view.atTable())return null','''if(!ready()||state.travel)return null
   if(book.hit(x,y))return book.place
   if(view.atTable())return null''')
swap('if(!ready()||(!back&&!visible(spots[id])))return false','''if(id===book.place.id&&ready()&&!back){
     $("pause").click()
     $("turnPages").click()
     return true
   }
   if(!ready()||(!back&&!visible(spots[id])))return false''')
swap("hint.textContent=over.id===state.place?",'hint.textContent=over===book.place?"翻开村庄小史":over.id===state.place?')
swap("act.clean()\n   if(state.place", "book.update(controls.state())\n   act.clean()\n   if(state.place")


from html.parser import HTMLParser
class Pages(HTMLParser):
    def __init__(self):
        super().__init__()
        self.stack=[]
    def handle_starttag(self,tag,attrs):
        if tag=='section':
            if dict(attrs).get('id') in ('menu','memories','manual','settings','lost','card','confirm'):
                assert not self.stack, self.stack
            self.stack.append(dict(attrs).get('id'))
    def handle_endtag(self,tag):
        if tag=='section':self.stack.pop()
pages=Pages()
pages.feed(src[:src.index('</dialog>')])
assert not pages.stack
back=src
for a,b in changes[::-1]:back=back.replace(b,a)
assert back.encode()==prior.read_bytes() and len(src.encode())<8388608
run.mkdir(exist_ok=True,parents=True)
fresh.write_bytes(src.encode())
(run/'game.html').write_bytes(src.encode())
report=dict(id='RC27',sha256=h(fresh),bytes=fresh.stat().st_size,source=h(prior),recipe=h(base/'build.py'),story={f:h(base/f) for f in ('leaves.inc','popup.inc','woodcut.inc','stroll.inc','folio.html','folio.css')},changes=changes)
(run/'build.json').write_text(json.dumps(report,indent=2)+'\n','utf8')
print(h(fresh))

