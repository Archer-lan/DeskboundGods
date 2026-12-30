"""Verify the RC63 progression results against the actual player and the archived build."""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile
import json,gzip
base=Path(__file__).resolve().parent
root=base.parents[2]/'Builds'
folder=root/'Production/Moonseed'
h=lambda p:sha256(p.read_bytes()).hexdigest()
read=lambda name:json.loads((folder/(name+'.json')).read_text('utf8'))
game=root/'神明的桌面-空碟-RC63.html'
v=read('build')
g=v['sha256']
key=g[:10]
assert h(game)==g==h(folder/'game.html')
assert h(root/'神明的桌面-空碟-RC62.html')==v['source']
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
    for item in ['build.mjs', 'moon.inc', 'moon.css', 'README.md', 'suite.py', 'evening.mjs', 'evening.py', 'mooncheck.mjs', 'revisit.mjs', 'source.py', 'proof.py', 'verify_local.py']:
        assert z.read('SourceAssets/Production/Moonseed/'+item)==(base/item).read_bytes()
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
def timed(path,kind):
    real=evidence(path,'ordinary.mjs' if kind=='normal' else 'evening.mjs' if kind=='farm' else 'watch.mjs')
    assert real['entry']=='extracted/index.html' and real['runner']==h(base/('ordinary.py' if kind=='normal' else 'evening.py' if kind=='farm' else 'watch.py'))
    events=real['steps']
    names=[row['event'] for row in events]
    steps={row['event']:row for row in events}
    assert len(steps)==len(events)
    assert all(events[i]['sec']<events[i+1]['sec'] for i in range(len(events)-1))
    assert names[-4:]==['supper','gift','seated','restart']
    if kind=='farm':
        assert names[-12:-4]==['invitation','near-table']+['dish-'+str(i) for i in range(6)]
        assert 'fireflies.jpg' in real['shots']
    else:assert names[-5]=='invitation'
    assert steps['invitation']['food']==6 and steps['invitation']['stock']==steps['supper']['stock']+7
    assert steps['supper']['plates']==6 and steps['supper']['gift']==('plot' if kind=='farm' else 'trip')
    assert steps['gift']['taken']>=0 and steps['seated']['seated'] and not steps['restart']['food'] and steps['restart']['invited']<0
    assert real['mix']['signal']>50 and len(real['cues'])>0
    record=dict(seconds={n:steps[n]['sec'] for n in names},title=real.get('title'),stock=[steps['invitation']['stock'],steps['supper']['stock']])
    if kind!='farm':
        assert all(n in steps for n in ['opening','01c-harvest','01e-cart','02a-light','03a-relay','light to farm'])
        record['returnToInvite']=round(steps['invitation']['sec']-steps['light to farm']['sec'],2)
        record['stepsToInvite']=steps['invitation']['invited']-steps['light to farm']['tick']
    if kind!='normal':
        final=steps['field-stop' if kind=='farm' else 'relay-stop']
        assert final['fast']=='false' and not final['visible'] and '月亮信' in final['message']
        stages=[s for t,s in final['seen']]
        if kind=='road':
            assert real['title']=='灯火过桥'
            assert steps['cart-stop']['fast']=='false' and not steps['cart-stop']['visible'] and '该我们点灯了' in steps['cart-stop']['message']
            assert stages[:3]==['点亮第一盏','点亮第二盏','点亮第三盏']
            assert stages.count('粮食入篮')==2 and '试车过门' in stages
        if kind=='farm':
            assert real['title']=='一穗麦，七份饭'
            assert stages.count('浇灌小苗')==2 and '麦粒脱壳' in stages and '试背粮袋' in stages
        assert stages[-5:]==['木料 1/4','木料 2/4','木料 3/4','钉紧木板','检查新门']
        record['secondsWithDial']=round(final['dt'],2)
    return record
for route in ['farm','road']:
    summary[route+'Paced']=timed('passes/'+key+'/'+route+'/result',route)
controls=evidence('controls/'+key+'/controls','controls.mjs')
assert set(controls['cases'])=={'640x360','1280x720','1920x1080','320x640','390x740'}
for name in ['640x360','1280x720']:
    group=controls['cases'][name]
    assert len(group['checks'])==22 and group['complete']
summary['dialChecks']={k:len(c['checks']) for k,c in controls['cases'].items()}
summary['supper']={}
for case in ['cap','both','mixed']:
    x=evidence('supper/'+key+'/'+case,'mooncheck.mjs')
    assert len(x['supper'])==47 and sum('clicked' in r for r in x['supper'])==6
    assert sum('Correct plate' in c for c in x['checks'])==6
    assert sum('No food or timing' in c for c in x['checks'])==6
    assert x['supper'][27]['table']['visible'] and not x['supper'][45]['table']['visible']
    assert sum('fireflies' in c for c in x['checks'])==1
    assert sum(t[1]=='tray' for t in x['events'])==7 and sum(t[1]=='take' for t in x['events'])==1
    if case=='mixed':assert 'Six place settings contain two food sources' in x['checks']
    summary['supper'][case]=dict(checks=len(x['checks']),captions=[r['clicked'] for r in x['supper'] if 'clicked' in r])
alt=evidence('revisit/'+key+'/cap','revisit.mjs')
assert 'Reduced motion preserves the six stars' in alt['checks'] and 'Second entrance' in alt['checks']
summary['revisit']=len(alt['checks'])
summary['normal']=timed('live','normal')
assert summary['normal']['stock']==summary['roadPaced']['stock']
assert abs(summary['roadPaced']['stepsToInvite']-summary['normal']['stepsToInvite'])<50
summary['observedRatio']=round(summary['normal']['returnToInvite']/summary['roadPaced']['returnToInvite'],3)
assert 2.75<summary['observedRatio']<3.25
summary.update(player=g,web=web['sha256'],source=source['sha256'],scope='Local scripted gameplay only. First-time human players, target hardware, live hosting, rights and submission remain outstanding.')
(folder/'progression.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),'utf8')
print('RC63',g,summary['normal'],summary['roadPaced'],summary['farmPaced'])
