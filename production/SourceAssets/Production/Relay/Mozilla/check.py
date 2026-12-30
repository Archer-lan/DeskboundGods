"""Check the seven Windows Firefox replays against this build and its actual ZIP entry."""
from pathlib import Path
import json,hashlib,zipfile
here=Path(__file__).resolve().parent
root=here.parents[3]
base=root/'Builds/Production/Relay'
folder=base/'Firefox'
read=lambda file:json.loads(file.read_text('utf8'))
hashfile=lambda file:hashlib.sha256(file.read_bytes()).hexdigest()
game=hashfile(base.parent/'Relay/game.html')
web=read(base.parent/'Relay/web.json')
archive=root/'Builds'/web['name']
assert hashfile(archive)==web['sha256']
with zipfile.ZipFile(archive) as z:
    assert hashlib.sha256(z.read('index.html')).hexdigest()==game==web['game']
expected='7ed19f3f8f3a35b52e849b16db172f15a2bae0b858cff7511db2143b0bf3122e'
record=dict(sha256=game,script=hashfile(Path(__file__)),web=web['sha256'],runs={},complete=False)
for mode in ['normal','cold','field','mixed','road','lantern','orbit']:
    f=sorted(folder.glob(mode+'-*/report.json'))[-1]
    d=read(f)
    assert d['complete'] and not d['errors'] and d['sha256']==game and d['mode']==mode,mode
    assert d['browser']['sha256']==expected and d['browser']['version']=='162.0.2'
    assert d['boot']['size']==[1920,1080]
    if mode in ('normal','cold'):
        assert d['initialDetail'] in ('true','false')
        assert d['boot']['buffer']==([1920,1080] if d['initialDetail']=='true' else [1280,720])
    else:assert d['boot']['buffer']==[1920,1080]
    if mode=='normal':
        assert {'current quality','lite','fine','saved fine'}.issubset(set(d['checks']))
    assert d['test']==hashfile(here/'test.mjs') and d['driver']==hashfile(here/'firefox.mjs') and d['adapter']==hashfile(here/'page.mjs')
    if mode in ('field','mixed','road'):
        assert d['routeDriver']==hashfile(here/'route.mjs')
        assert d['comparison']['night'] and d['comparison']['orderedInputs']
    if mode=='orbit':
        assert d['routeDriver']==hashfile(here/'orbit.mjs') and len(d['screens'])>=4
    if mode=='lantern':
        assert d['routeDriver']==hashfile(here/'night.mjs') and len(d['lamps'])==3
        assert d['screens']==['rise','night','bridge','post','all']
    k=f.parent.name
    row={'path':k+'/report.json','report':hashfile(f),'checks':len(d['checks']),'frames':{}}
    for name in d['screens']:
        img=f.parent/(name+'.jpg')
        assert img.is_file() and img.stat().st_size>=25000
        row['frames'][k+'/'+img.name]=hashfile(img)
    if mode in ('mixed','field','road'):
        other=sorted(folder.glob('chrome-'+mode+'-*/report.json'))[-1]
        control=read(other)
        assert control['complete'] and control['sha256']==game and not control['errors']
        assert control['driver']==hashfile(here/'chrome.mjs') and control['routeDriver']==d['routeDriver']
        assert control['boot']['size']==[1920,1080] and control['trace']==d['trace']
        row['paired']={'path':other.parent.name+'/report.json','report':hashfile(other),'sameTrace':True,'inputs':d['inputs'],'events':d['events']}
    record['runs'][mode]=row
    print(mode,row['checks'],len(d['screens']),len(d['warnings']))
record['complete']=True
(folder/'current.json').write_text(json.dumps(record,indent=2),'utf8')
