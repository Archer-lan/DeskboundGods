"""Validate selected artifacts, collect the full timelines and render an offline review."""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile,ZIP_DEFLATED
import json,gzip,math,sys
base=Path(__file__).resolve().parent
root=base.parents[2]
builds=root/'Builds'
run=builds/'Production/Sunrise'
prev=run.parent/'Voyage'
game=builds/'神明的桌面-空碟-RC20.html'
old=builds/'神明的桌面-空碟-RC19b.html'
h=lambda p:sha256(p.read_bytes()).hexdigest()
read=lambda p:json.loads(p.read_bytes())
files=set()
def include(p,digest=None):
    assert p.is_file() and p.resolve().is_relative_to(builds) and not p.is_symlink(),p
    files.add(p)
    if digest:assert h(p)==digest,p
    return p
def log(folder,name,digest=None):
    return read(include(folder/(name+'.json'),digest))
def write(name,record):
    f=run/(name+'.json')
    f.write_text(json.dumps(record,ensure_ascii=False,indent=2)+'\n','utf8')
    include(f)
def identity():
    b=log(run,'build')
    assert b['id']=='RC20' and h(game)==b['sha256']==h(run/'game.html')
    assert h(old)=='7272b1fa5d3eb6e006f720abe14792af880ea74f2796885cea5444be0b52dcba'
    assert len(game.read_bytes())<8388608
    include(game)
    origin=read(base.parent/'Compass/asset-origin.json')
    assert len(origin['tripo'])==47 and len(origin['sound'])==15
    for file,digest in b['files'].items():assert h(root/file)==digest,file
    for f in origin['tripo'].values():assert b['files'][f['runtime']]==f['runtimeSHA256']
    for file,s in origin['sound'].items():assert b['files'][file]==s['sha256']
    web=log(run,'web')
    include(builds/web['name'],web['sha256'])
    with ZipFile(builds/web['name']) as z:
        assert z.testzip() is None and set(z.namelist())=={'index.html','licenses/three.txt'}
        assert z.read('index.html')==game.read_bytes()
    return web
def qa():
    key='QA/'+h(game)[:10]+'/'
    q=log(run,key+'queue')
    assert q['unchanged'] and not q['shared'] and q['sha256']==h(game) and len(q['points'])==345
    out={'points':len(q['points']),'shared':q['shared']}
    for slug,path,total in [('village',key+'village',187),('embedded','embedded',81)]:
        r=log(run,path)
        assert r['complete'] and r['sha256']==h(game)
        assert r.get('script',r.get('scriptSha256'))==h(base/'QA'/(slug+'.mjs'))
        assert all(k['pass'] for k in r['cases'].values())
        out[slug]=sum(len(x['checks']) for x in r['cases'].values())
        assert out[slug]==total
    return out
def browser(folder):
    d=folder/'Firefox'
    index=log(d,'current')
    engine=log(prev,'runtime')
    assert engine[1]['signature']=='Valid' and engine[0]['signature']=='Valid'
    assert folder==run
    exe=game
    sources=base/'Mozilla'
    assert h(exe)==index['sha256'] and index['script']==h(sources/'check.py')
    assert index['web']==h(builds/'DeskboundGods-RC20-Web.zip')
    assert len(index['runs'])==7 and index['complete']
    review={'hash':h(exe),'groups':{},'checks':0,'frames':0,'inputs':0,'events':0}
    for mode,v in index['runs'].items():
        r=read(include(d/v['path'],v['report']))
        assert r['sha256']==h(exe) and r['complete'] and not r['errors']
        assert r['browser']['sha256']==engine[1]['sha256'].lower() and r['mode']==mode
        assert r['boot']['size']==r['boot']['buffer']==[1920,1080]
        assert r['test']==h(sources/'test.mjs') and r['driver']==h(sources/'firefox.mjs')
        assert r['adapter']==h(sources/'page.mjs') and len(r['checks'])==v['checks']
        item={'checks':v['checks'],'timings':r['boot']['timings'],'pictures':{}}
        review['checks']+=v['checks']
        review['version']=r['browser']['version']
        for name,digest in v['frames'].items():
            include(d/name,digest)
            item['pictures'][Path(name).stem]='Firefox/'+name
            review['frames']+=1
        if mode in ('mixed','field','road'):
            p=v['paired']
            c=read(include(d/p['path'],p['report']))
            assert p['report']==r['paired']['digest'] and p['sameTrace'] and c['complete']
            assert c['sha256']==h(exe) and c['driver']==h(sources/'chrome.mjs')
            assert r['routeDriver']==c['routeDriver']==h(sources/'route.mjs')
            assert c['trace']==r['trace'] and all(r['comparison'].values())
            a,b=len(r['trace']['inputs']),len(r['trace']['log'])
            assert (a,b)==(p['inputs'],p['events'])
            review['inputs']+=a
            review['events']+=b
            item.update(inputs=a,events=b,result=r['result'])
        if mode=='orbit':
            assert all(x['inside'] for x in r['views'].values())
            assert r['restored']['before']==r['restored']['after']
            item['restored']=r['restored']['before']['yaw']
        review['groups'][mode]=item
    assert review['checks']==100 and review['frames']==39 and review['inputs']==48 and review['events']==341
    return review
def intervals(path,case):
    d=path/case
    assert path==run and case=='road-fine'
    row=log(d,'metrics')
    path_log=include(d/'timeline.json.gz',row['timeline'])
    raw=json.loads(gzip.decompress(path_log.read_bytes()))
    meta=log(d,'complete',row['report'])
    i=meta['identity']
    assert i==row['source'] and i['sha256']==h(game) and i['reversible']
    assert i['observer']==h(base/'observer.js') and i['wrapper']==h(base/'probe.mjs')
    assert i['driver']==h(base/'drive.mjs')
    assert row['complete'] and meta['complete'] and not meta['errors']
    vals=sorted(x[1] for x in raw['f'] if not x[4])
    frame=row['active']['frame']
    assert frame['n']==len(vals) and frame['max']==max(vals) and frame['p95']==vals[math.ceil(.95*len(vals))-1]
    assert len(row['spikes'])==frame['over50']==sum(x>50 for x in vals)
    assert raw['skips']==row['skipped']
    path_link=case+'/metrics.json'
    brief=dict(link=path_link,seconds=round(row['active']['ms']/1000,2),blocks=len(row['blocks']),skips=len(row['skipped']),**frame)
    assert i['gestures']==h(base/'playthrough.mjs')
    assert meta['steps'][-1]['event']=='restart' and meta['steps'][-1]['tick']==0
    reply=next(v for v in meta['steps'] if v['event']=='reply')
    include(d/'live-letter.png',reply['png'])
    assert i['probe']==meta['sha256'] and meta['display']['size']==[1664,936]
    brief.update(sim=row['simulation'],saving=row['saving'],seated=row['stages']['seat']['frame']['max'],reply=[reply['width'],reply['height']])
    return brief
def opening():
    shots={}
    for f,key in [(game,'report'),(old,'quick')]:
        folder='opening/'+h(f)[:10]+'/'
        s=log(run,folder+key)
        assert s['complete'] and not s['errors'] and s['sha256']==h(f) and s['script']==h(base/'open.mjs')
        assert len(s['windows'])==(8 if f==game else 1)
        for name,digest in s['shots'].items():
            include(run/folder/name,digest)
        for win in s['windows'].values():
            assert win['cover']['tick']==0 and all(q['items']==1 for q in win['frames'])
        frames=s['windows']['1280x720']['frames'][:64]
        assert [x['tick'] for x in frames]==list(range(64))
        delta=[b['child']['x']-a['child']['x'] for a,b in zip(frames,frames[1:])]
        shots['new' if f==game else 'old']={'path':folder,'windows':len(s['windows']),'reverse':round(sum(max(0,x) for x in delta),3),'maxShift':round(max(map(abs,delta)),3)}
        if f==game:
            assert max(delta)<=0 and min(delta)>-5
            assert s['windows']['1280x720-calm']['frames'][0]['camera']['zoom']>=30
    d=shots['new']['path']
    actions=log(run,d+'handoff')
    assert actions['complete'] and not actions['errors'] and actions['script']==h(base/'handoff.mjs') and actions['sha256']==h(game)
    assert len(actions['cases'])==4 and all(q['final']['camera']['zoom']>=30 for q in actions['cases'].values())
    for path,digest in actions['shots'].items():include(run/d/path,digest)
    shots['handoff']=list(actions['cases'])
    return shots

def flights():
    results=[]
    for mode in ['original-6-hold','game-1-hold','game-2-hold','original-7-hold']:
        prior=mode.startswith('original')
        f=old if prior else game
        prefix='flight/'+mode+'/report'
        r=log(run,prefix)
        assert r['sha']==h(f) and r['complete'] and not r['errors']
        assert r['browser']['sha256']==read(prev/'runtime.json')[1]['sha256'].lower()
        assert r['script']==h(base/'flight.mjs') and r['instrument']==h(base/'profile.js')
        probe=f.read_bytes().replace(b'<title>',b'<script>'+(base/'profile.js').read_bytes()+b'</script><title>')
        assert r['probe']==sha256(probe).hexdigest()
        times=dict(r['marks'])
        press=times['test-press']
        assert times['desk-ready']<press<times['test-drag']<times['cookie-presented']<times['test-ate']
        def sample(start,end):
            a=sorted(dt for t,dt in r['frames'] if start<=t<end)
            return dict(n=len(a),p95=a[math.ceil(.95*len(a))-1],p50=a[math.ceil(.5*len(a))-1],max=max(a),over65=sum(dt>65 for dt in a))
        results.append(dict(link=prefix+'.json',name='RC19b' if prior else 'RC20',trial=mode,ready=times['desk-ready'],title=sample(0,press+1200),drag=sample(times['test-drag'],times['test-ate']),seconds=round((r['frames'][-1][0]-r['frames'][0][0])/1000,2),**sample(0,1e8)))
    return results

def artifacts():
    data={'sha256':h(game),'web':identity(),'qa':qa(),'opening':opening(),'flights':flights(),'long':intervals(run,'road-fine'),'firefox':browser(run)}
    reel=log(run,'reel')
    sound=log(run,'mix-audit')
    assert reel['complete'] and sound['complete'] and reel['sha256']==sound['sha256']==h(game)
    assert reel['script']==h(base/'reel.mjs') and reel['mixScript']==h(base.parent/'Compass/mix.inc')
    assert not reel['errors'] and reel['state']['eaten']==6 and reel['state']['pieces']==1
    assert reel['video']==sound['video'] and sound['script']==h(base/'mix-audit.mjs')
    assert len(sound['channels'])==2 and all(c['full']==0 for c in sound['channels'])
    include(run/'FirstLight.mp4',reel['video'])
    data['tour']={'seconds':sound['seconds'],'video':reel['video'],'timeline':reel['timeline']}
    for mode,title in [('field','一穗麦，七份饭'),('road','灯火过桥'),('mixed','同桌')]:
        r=read(run/'Firefox'/read(run/'Firefox/current.json')['runs'][mode]['path'])
        assert r['closing']['shown']['title']==title and r['closing']['shown']['baked']
        assert r['closing']['before']['hidden'] and r['closing']['after']['hidden']
    assert data['long']['skips']==0
    return data
def render(data):
    write('summary',data)
    page=(base/'review.html').read_text('utf8')
    assert page.count('__REVIEW__')==1
    payload=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    assert '</script' not in payload
    (run/'index.html').write_text(page.replace('__REVIEW__',payload),'utf8')
    include(run/'index.html')
def bundle(data):
    test=log(run,'page')
    assert test['complete'] and test['sha256']==h(run/'index.html')
    src=log(run,'source')
    assert src['rebuilt']==h(game) and src['sha256']==h(builds/src['name'])
    assert test['script']==h(base/'page.mjs') and len(test['cases'])==4
    for case in test['cases']:
        assert len(case['seek'])==5
        for name in case['files']:assert builds/name in files,name
    for shot,digest in test['screens'].items():include(run/shot,digest)
    label=builds/'空碟验收-RC20.zip'
    records={p.relative_to(builds).as_posix():h(p) for p in sorted(files)}
    write('checksums',records)
    with ZipFile(label,'w',compression=ZIP_DEFLATED,compresslevel=6) as z:
        for p in sorted(files):z.write(p,p.relative_to(builds).as_posix())
        z.write(base/'README.md','说明.md')
    with ZipFile(label) as z:
        assert z.testzip() is None and len(z.namelist())==len(set(z.namelist()))
        for name,digest in records.items():assert sha256(z.read(name)).hexdigest()==digest
        assert not any('test-output' in f or f.endswith(('.exe','.dll','.dat','diagnostic.html')) for f in z.namelist())
        local=dict(name=label.name,bytes=label.stat().st_size,sha256=h(label),members=len(z.namelist()))
    write('release',dict(candidate='RC20',sha256=h(game),web=data['web'],review=local,source=src,verifiedLocal=True,published=False,
          pending=['R4a & S1.1 independent first-time players','Iris Xe & UHD 620','desktop Firefox','speakers','host embedding, fullscreen, input and downloads','authorization and Jam window']))
    print(local)
if __name__=='__main__':
    d=artifacts()
    render(d)
    print('Foreground',d['long'],'Firefox',d['firefox']['checks'],'Checks',d['qa'])
    if '--zip' in sys.argv:bundle(d)
