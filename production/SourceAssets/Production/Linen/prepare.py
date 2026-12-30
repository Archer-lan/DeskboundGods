"""Retarget the frozen regression programs to RC19b. Only paths, IDs and expected hashes change."""
from pathlib import Path
import json
here=Path(__file__).resolve().parent
dest=here.parents[2]/'Builds/Production/Linen'
sha=json.loads((dest/'diff.json').read_text())['build']
def copy(folder,files):
    for name in files:
        s=(here.parent/folder/name).read_text('utf8')
        s=s.replace('RC19','RC19b').replace('Production/Compass','Production/Linen').replace('Production/Voyage','Production/Linen')
        s=s.replace("base.parent/'Compass/","base.parent/'Linen/").replace("path='../Compass/playthrough.mjs'","path='./playthrough.mjs'")
        s=s.replace('6128744201e15743b563280e86d21b515e037bddee3bf80f8f699ca35eb89b93',sha)
        s=s.replace("join(root,'SourceAssets/Production/Linen/test-output/moz')","join(root,'SourceAssets/Production/Voyage/test-output/moz')")
        s=s.replace("path=base/'test-output/moz'","path=base.parent/'Voyage/test-output/moz'")
        if name=='web.py':
            anchor="root/'Game/node_modules/three/LICENSE']"
            assert s.count(anchor)==1
            s=s.replace(anchor,"root/'Game/node_modules/three/LICENSE',root/'licenses/three.txt']")
        if name=='Mozilla/route.mjs':
            marker="await frame('seat')"
            assert s.count(marker)==1
            s=s.replace(marker,marker+'\n'+(here/'closing.inc').read_text('utf8'))
        p=here/name
        p.parent.mkdir(exist_ok=True)
        p.write_bytes(s.encode('utf8'))
copy('Compass',['web.py','QA/village.mjs','QA/queue.mjs','QA/embedded.mjs','playthrough.mjs'])
copy('Voyage',['run.py','observer.js','focus.mjs','drive.mjs','metrics.mjs','probe.mjs','pour.mjs','endcap.mjs']+
    ['Mozilla/'+k for k in ['firefox.mjs','page.mjs','test.mjs','night.mjs','route.mjs','chrome.mjs','check.py','orbit.mjs']])
