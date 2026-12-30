"""Retarget the frozen regression programs to RC20b. Only paths, IDs and expected hashes change."""
from pathlib import Path
import json
here=Path(__file__).resolve().parent
dest=here.parents[2]/'Builds/Production/Kindling'
sha=json.loads((dest/'build.json').read_text('utf8'))['sha256']
def copy(folder,files):
    for name in files:
        s=(here.parent/folder/name).read_text('utf8')
        s=s.replace('RC19','RC20b').replace('Production/Compass','Production/Kindling').replace('Production/Voyage','Production/Kindling')
        s=s.replace("base.parent/'Compass/","base.parent/'Kindling/").replace("path='../Compass/playthrough.mjs'","path='./playthrough.mjs'")
        s=s.replace('6128744201e15743b563280e86d21b515e037bddee3bf80f8f699ca35eb89b93',sha)
        s=s.replace("join(root,'SourceAssets/Production/Kindling/test-output/moz')","join(root,'SourceAssets/Production/Voyage/test-output/moz')")
        s=s.replace("path=base/'test-output/moz'","path=base.parent/'Voyage/test-output/moz'")
        if name=='probe.mjs':
            # Attribute timing events to the same state, clock, session, UI and camera.
            s=s.replace('!Cr&&!M.title()&&Ji.advance(U-y,C),P(U,Math.max(D,0))','!Pr&&!_.title()&&Ji.advance(B-y,C),P(B,Math.max(I,0))')
            s=s.replace('Nt,M.title(),g)','Nt,_.title(),g)').replace(',_=U',',M=B')
        if name=='web.py':
            anchor="root/'Game/node_modules/three/LICENSE']"
            assert s.count(anchor)==1
            s=s.replace(anchor,"root/'Game/node_modules/three/LICENSE',root/'licenses/three.txt']")
        if name=='Mozilla/route.mjs':
            marker="await frame('seat')"
            assert s.count(marker)==1
            s=s.replace(marker,marker+'\n'+(here.parent/'Linen/closing.inc').read_text('utf8'))
        p=here/name
        p.parent.mkdir(exist_ok=True)
        p.write_bytes(s.encode('utf8'))
copy('Compass',['web.py','QA/village.mjs','QA/queue.mjs','QA/embedded.mjs','playthrough.mjs'])
copy('Voyage',['run.py','observer.js','focus.mjs','drive.mjs','metrics.mjs','probe.mjs','pour.mjs','endcap.mjs']+
    ['Mozilla/'+k for k in ['firefox.mjs','page.mjs','test.mjs','night.mjs','route.mjs','chrome.mjs','check.py','orbit.mjs']])
