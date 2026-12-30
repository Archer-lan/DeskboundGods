"""Verify the RC61 progression results against the actual player and the archived build."""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile
import json,gzip
base=Path(__file__).resolve().parent
root=base.parents[2]/'Builds'
folder=root/'Production/Waybread'
h=lambda p:sha256(p.read_bytes()).hexdigest()
read=lambda name:json.loads((folder/(name+'.json')).read_text('utf8'))
game=root/'神明的桌面-空碟-RC61.html'
v=read('build')
g=v['sha256']
key=g[:10]
assert h(game)==g==h(folder/'game.html')
assert h(root/'神明的桌面-空碟-RC60.html')==v['source']
for name,digest in v['parts'].items():assert digest==h(base/name)
web=read('web')
source=read('source')
assert web['game']==source['rebuilt']==g and h(root/web['name'])==web['sha256']==source['web']
assert h(root/source['archive'])==source['sha256']
with ZipFile(root/web['name']) as z:
    assert z.testzip() is None and z.read('index.html')==game.read_bytes()
    assert set(z.namelist())=={'licenses/three.txt','index.html'}
with ZipFile(root/source['archive']) as z:
    assert z.testzip() is None
    for item in ['build.mjs','petition.inc','trail.inc','trail.css','flow.mjs','readability.mjs','story.mjs','ordinary.mjs','ordinary.py','source.py','proof.py']:
        assert z.read('SourceAssets/Production/Waybread/'+item)==(base/item).read_bytes()
assert gzip.decompress((folder/'index.html.gz').read_bytes())==game.read_bytes()
cert=read('inspected')
assert cert['sha256']==g and cert['previous']==v['source'] and cert['identicalArtPayload'] and cert['identicalJSON']
line=read('lineage')
assert line['complete'] and line['sha256']==g and line['archive']==web['sha256'] and len(line['tripo'])==47 and len(line['sound'])==15
def evidence(path,script):
    x=read(path)
    assert x['complete'] and not x.get('errors') and x['sha256']==g and x['script']==h(base/script),path
    for pic,digest in x.get('shots',{}).items():assert h((folder/path).parent/pic)==digest,pic
    return x
summary={}
for version in ['RC59','RC60']:
    prev=h(root/('神明的桌面-空碟-'+version+'.html'))
    old=read('tests/'+prev[:10]+'/story')
    assert old['complete'] and old['sha256']==prev and old['script']==h(base/'story.mjs')
    samples={item['k']:item for item in old['samples']}
    assert samples['seed']['helper']=='driver' and samples['wait-wheel']['p']==5
    assert samples['later']['invited']<0 and samples['later']['stock']==42 and samples['later']['road'][3]==0
    summary[version]=dict(seed=samples['seed'],wheel=samples['wait-wheel'],assistance=samples['later'])
for case in ['story','garden','both','cap']:
    item=evidence('flow/'+key+'/'+case,'flow.mjs')
    samples={row['k']:row for row in item['samples']}
    assert samples['seed']['helper']=='farmer' and samples['patient']['p']==2
    events=item['events']
    counts=lambda k:sum(e[1]==k for e in events)
    assert all(counts(k)==1 for k in ['invite','feast','take','reviewEnd','built'])
    assert counts('tray')==7 and counts('plate')==6
    assert samples['invitation']['stock']==samples['gift']['stock']+7
    assert samples['restart']['p']==1 and samples['restart']['stock']==0
    if case in ['garden','cap']:
        assert counts('farmIndependent')==1 and counts('irrigate')>=2
    else:
        assert counts('independent')==1 and counts('lamp')==3 and samples['bridge']['p']==6
    if case=='story':
        assert samples['wheel']['p']==5 and samples['linger']['stock']>=30 and 'story-reload.jpg' in item['shots']
    if case=='both':assert samples['little']['p']==3
    summary[case]={'checks':len(item['checks']),'events':[e[:2] for e in events if e[1] in ['independent','farmIndependent','built','invite','feast','take','reviewEnd']]}
qa=evidence('QA/'+key+'/village','QA/village.mjs')
assert set(qa['cases'])=={'farm','road','mixed','rescue','requests','curios'}
for name,c in qa['cases'].items():
    assert c['pass'] and not c['errors']
    for pic,dg in c['shots'].items():assert h(folder/'QA'/key/pic)==dg['sha256']
    if name in ('farm','road','mixed'):
        o=c['outcome']
        assert 0<o['invited']<o['served']<=o['taken']<o['reviewEnd'] and len(o['sources'])==7
        assert set(o['sources'])=={'farm':{'plot'},'road':{'trip'},'mixed':{'trip','plot'}}[name]
summary['village']={name:len(c['checks']) for name,c in qa['cases'].items()}
for name in ['first','readability','handoff','words','integrity']:
    x=evidence(name+'/'+key+'/'+name,name+'.mjs')
    assert all(c.get('pass',c.get('complete')) for c in x.get('cases',{}).values())
    summary[name]=sum(len(c['checks']) for c in x.get('cases',{}).values()) or len(x['checks'])
real=evidence('live','ordinary.mjs')
assert real['entry']=='extracted/index.html' and real['runner']==h(base/'ordinary.py')
steps={o['event']:o for o in real['steps']}
assert all(k in steps for k in ['opening','01c-harvest','01e-cart','02a-light','03a-relay','light to farm','invitation','supper','gift','seated','restart'])
assert steps['supper']['plates']==6 and steps['gift']['taken']>=0 and steps['seated']['seated'] and not steps['restart']['food']
summary['realtimeSeconds']={k:o['sec'] for k,o in steps.items()}
summary.update(player=g,web=web['sha256'],source=source['sha256'],scope='Local scripted PC Web progression only. Human playtests, target hardware, hosting, rights and submission remain open.')
(folder/'progression.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),'utf8')
print('RC61',g,summary['realtimeSeconds'])
