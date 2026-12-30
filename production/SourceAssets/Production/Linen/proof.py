"""Validate selected artifacts, collect the full timelines and render an offline review."""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile,ZIP_DEFLATED
import json,gzip,math,sys
base=Path(__file__).resolve().parent
root=base.parents[2]
builds=root/'Builds'
run=builds/'Production/Linen'
prev=run.parent/'Voyage'
pilot=run.parent/'Vellum'
game=builds/'神明的桌面-空碟-RC19b.html'
old=builds/'神明的桌面-空碟-RC19.html'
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
    diff=log(run,'diff')
    assert b['id']=='RC19b' and h(game)==b['sha256']==diff['build']==h(run/'game.html')
    assert diff['verified'] and diff['base']==h(old) and diff['style']==h(base/'closing.css')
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
    old_run=folder==prev
    exe=old if old_run else game
    sources=base.parent/'Voyage/Mozilla' if old_run else base/'Mozilla'
    assert h(exe)==index['sha256'] and index['script']==h(sources/'check.py')
    assert index['web']==h(builds/('DeskboundGods-RC19-Web.zip' if old_run else 'DeskboundGods-RC19b-Web.zip'))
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
    assert review['checks']==(91 if old_run else 100) and review['frames']==(36 if old_run else 39) and review['inputs']==48 and review['events']==341
    return review
def intervals(path,case):
    d=path/case
    src=base.parent/path.name
    page=game if path==run else old if path==prev else pilot/'game.html'
    row=log(d,'metrics')
    path_log=include(d/'timeline.json.gz',row['timeline'])
    raw=json.loads(gzip.decompress(path_log.read_bytes()))
    meta=log(d,'complete',row['report'])
    i=meta['identity']
    assert i==row['source'] and i['sha256']==h(page) and i['reversible']
    assert i['observer']==h(src/'observer.js') and i['wrapper']==h(src/'probe.mjs')
    script='drive' if case.startswith('road') else ('pour' if case.startswith('pour') else 'focus')
    assert i['driver']==h(src/(script+'.mjs'))
    assert row['complete'] and meta['complete'] and not meta['errors']
    vals=sorted(x[1] for x in raw['f'] if not x[4])
    frame=row['active']['frame']
    assert frame['n']==len(vals) and frame['max']==max(vals) and frame['p95']==vals[math.ceil(.95*len(vals))-1]
    assert len(row['spikes'])==frame['over50']==sum(x>50 for x in vals)
    assert raw['skips']==row['skipped']
    path_link=('../'+path.name+'/' if path!=run else '')+case+'/metrics.json'
    brief=dict(link=path_link,seconds=round(row['active']['ms']/1000,2),blocks=len(row['blocks']),skips=len(row['skipped']),**frame)
    if script=='focus' and case.startswith('gift'):
        t=next(v[1] for v in meta['end']['events'] if v[0]=='reviewEnd')+87
        val=max(v[1] for v in raw['f'] if not v[4] and t-6<=v[3]<t+9)
        assert row['epilogue']['localFrames']['frame']['max']==val
        brief['onset']=val
    if script=='drive':
        assert i['gestures']==h((src if path==run else base.parent/'Compass')/'playthrough.mjs')
        assert meta['steps'][-1]['event']=='restart' and meta['steps'][-1]['tick']==0
        reply=next(v for v in meta['steps'] if v['event']=='reply')
        include(d/'live-letter.png',reply['png'])
        assert i['probe']==meta['sha256'] and meta['display']['size']==[1664,936]
        brief.update(sim=row['simulation'],saving=row['saving'],seated=row['stages']['seat']['frame']['max'],reply=[reply['width'],reply['height']])
    if script=='pour':assert len(meta['trials'])==3 and len(row['blocks'])>=3
    return brief
def baseline():
    summary={'long':intervals(prev,'road-fine'),'pour':intervals(prev,'pour-fine'),
        'loaded':[intervals(prev,'loaded-fine-'+str(i)) for i in [1,2,3]]}
    return summary
def titles(path):return [intervals(path,'gift-fine-'+str(i)) for i in [1,2,3]]
def spike():
    records={}
    for root_dir,names in [(prev,['stock-cold','title-cold','flat-cold','type-cold','hidden-cold','plain-cold','cast-cold','cast-second','cast-third','cast-fourth']),
                             (pilot,['stock-final','shade-1','shade-2','matte-1','matte-2']),(run,['stock-final'])]:
        for name in names:
            d=root_dir/'endcap'/name
            data=log(d,'complete')
            src=base.parent/root_dir.name
            is_trial=root_dir==pilot and name!='stock-final'
            assert data['identity']['driver']==h(src/('trial.mjs' if is_trial else 'endcap.mjs'))
            assert data['complete'] and not data['errors'] and data['key']==name
            include(d/'timeline.json.gz')
            include(d/'view.jpg')
            records[root_dir.name+'/'+name]=data['worst'][1]
    tones=log(pilot,'tones')
    assert tones['complete'] and len(tones['cases'])==5
    assert all(c['max']<=2 and c['mean']<.16 for c in tones['cases'])
    assert tones['css']==sha256((base/'closing.css').read_bytes().splitlines()[1]).hexdigest()
    return records


def artifacts():
    data={'sha256':h(game),'web':identity(),'qa':qa(),'timing':spike(),'old':baseline(),'gifts':titles(run),'pilot':titles(pilot)}
    data['old'].update(gifts=titles(prev),firefox=browser(prev))
    data['long']=intervals(run,'road-fine')
    data['firefox']=browser(run)
    data['old']['sha256']=h(old)
    for mode,title in [('field','一穗麦，七份饭'),('road','灯火过桥'),('mixed','同桌')]:
        r=read(run/'Firefox'/read(run/'Firefox/current.json')['runs'][mode]['path'])
        assert r['closing']['shown']['title']==title and r['closing']['shown']['baked']
        assert r['closing']['before']['hidden'] and r['closing']['after']['hidden']
    assert data['long']['skips']==0 and all(t['skips']==0 for t in data['gifts'])
    assert all(t['onset']<50 for t in data['gifts'])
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
    for shot,digest in test['screens'].items():include(run/shot,digest)
    label=builds/'空碟验收-RC19b.zip'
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
    write('release',dict(candidate='RC19b',sha256=h(game),web=data['web'],review=local,source=src,verifiedLocal=True,published=False,
          pending=['R4a & S1.1 independent first-time players','Iris Xe & UHD 620','desktop Firefox','speakers','host embedding, fullscreen, input and downloads','authorization and Jam window']))
    print(local)
if __name__=='__main__':
    d=artifacts()
    render(d)
    print('Foreground',d['long'],'Firefox',d['firefox']['checks'],'Checks',d['qa'])
    if '--zip' in sys.argv:bundle(d)
