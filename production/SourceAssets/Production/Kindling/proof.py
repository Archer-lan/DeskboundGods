"""Validate selected artifacts, collect the full timelines and render an offline review."""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile,ZIP_DEFLATED
import json,gzip,math,sys
base=Path(__file__).resolve().parent
root=base.parents[2]
builds=root/'Builds'
run=builds/'Production/Kindling'
prev=run.parent/'Voyage'
game=builds/'神明的桌面-空碟-RC20b.html'
old=builds/'神明的桌面-空碟-RC20.html'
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
    assert b['id']=='RC20b' and h(game)==b['sha256']==h(run/'game.html')
    assert h(old)=='a50c5aaf6cbe6dc7cb69fa2f9c83a306c9a478c5f762a5ce6e6a9dc6af4eaf60'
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
    assert index['web']==h(builds/'DeskboundGods-RC20b-Web.zip')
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
    assert path==run and case in ('road-lite','road-fine')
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
    dropped=sum(max(0,dt) for tick,dt in raw['skips'])
    # Clock.skipped is cumulative. New game resets it. A negative delta at
    # step zero records a reset, never an extra stall nor a negative skip.
    assert all(dt>0 or tick==0 for tick,dt in raw['skips'])
    assert dropped%50==0
    brief=dict(link=path_link,seconds=round(row['active']['ms']/1000,2),blocks=len(row['blocks']),skips=dropped//50,droppedMs=dropped,**frame)
    assert i['gestures']==h(base/'playthrough.mjs')
    assert meta['steps'][-1]['event']=='restart' and meta['steps'][-1]['tick']==0
    reply=next(v for v in meta['steps'] if v['event']=='reply')
    include(d/'live-letter.png',reply['png'])
    assert i['probe']==meta['sha256']
    if case=='road-lite':
        adapter=log(run,'radeon')
        assert meta['display']['size']==[1280,720]
        assert meta['preset']=='lite' and adapter['matched'] and meta['display']['device']==adapter['renderer']
        assert 'AMD Radeon(TM) Graphics' in adapter['renderer']
        brief['adapter']=adapter['renderer']
    else:
        assert meta['display']['size']==[1664,936] and meta['preset']=='fine'
        brief['adapter']=meta['display']['device']
        assert 'RTX 5070' in brief['adapter']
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
    for mode in ['original-1-hold','game-1-hold','game-2-hold','original-2-hold']:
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
        assert len(r['programs'])==(71 if prior else 52)
        def sample(start,end):
            a=sorted(dt for t,dt in r['frames'] if start<=t<end)
            return dict(n=len(a),p95=a[math.ceil(.95*len(a))-1],p50=a[math.ceil(.5*len(a))-1],max=max(a),over65=sum(dt>65 for dt in a))
        results.append(dict(link=prefix+'.json',name='RC20' if prior else 'RC20b',trial=mode,ready=times['desk-ready'],programs=len(r['programs']),first=times['desk-presented'],title=sample(0,press+1200),drag=sample(times['test-drag'],times['test-ate']),seconds=round((r['frames'][-1][0]-r['frames'][0][0])/1000,2),**sample(0,1e8)))
    return results

def images():
    overview={'pairs':0,'same':0,'within2':0,'max':0,'above2':0,'programs':{},'samples':{}}
    for control,gamefile,key,script in [(True,old,'quick','repeat'),(False,game,'report','pixels')]:
        folder=('control' if control else 'frames')+'/'+h(gamefile)[:10]+'/'
        data=log(run,folder+key)
        assert data['source']==h(old) and data['target']==h(gamefile) and data['script']==h(base/(script+'.mjs'))
        assert data['complete'] and not data['errors']
        assert set(data['cases'])==({'fine'} if control else {'fine','lite'})
        for preset,frames in data['cases'].items():
            assert len(frames)==18 and frames['night']['after']['eaten']==6 and not frames['night']['after']['light']
            programs=[71,52] if preset=='fine' else [60,41]
            for name,row in frames.items():
                a,b=row['before'],row['after']
                for k in ('tick','camera','light','size','preview','eaten'):
                    assert a.get(k)==b.get(k),(name,k)
                if name in ('cookie','pencil','eraser','cup','ruler','cap'):assert a['preview']==name
                for i,m in enumerate((a,b)):
                    assert m['code']==0 and m['programs']==programs[0 if control else i]
                    path=run/folder/m['file']
                    assert h(path)==m['hash'] and path.stat().st_size>340000
                    if not control and name in ('cookie','ruler','night') and preset=='fine':
                        include(path)
                        overview['samples'].setdefault(name,[]).append(folder+m['file'])
                if control:continue
                diff=row['diff']
                overview['pairs']+=1
                overview['same']+=int(a['hash']==b['hash'])
                overview['within2']+=int(diff['max']<=2)
                overview['max']=max(overview['max'],diff['max'])
                overview['above2']+=diff['over2']
                overview['programs'][preset]=programs
        if control:overview['selfMatch']=sum(r['before']['hash']==r['after']['hash'] for r in data['cases']['fine'].values())
        else:overview['link']=folder+key+'.json'
    edge=log(run,'edge')
    assert edge['complete'] and not edge['errors'] and len(edge['runs'])==4 and edge['script']==h(base/'edge.mjs')
    overview['edge']=[]
    for r in edge['runs']:
        assert len(r['out'])==40 and r['hash']==h(game if r['id']=='Kindling' else old)
        assert r['size']==[1664,936] and r['preview']=='cookie' and r['tick']==277
        overview['edge'].append({'build':r['id'],'max':max(o['max'] for o in r['out']),'width':1664-min(o['first'] for o in r['out'])})
    return overview

def returns():
    device=log(run,'radeon')['renderer']
    tests=[]
    for key in ['old-1','new-1','new-2','old-2']:
        prefix='return/'+key+'/'
        meta=log(run,prefix+'complete')
        timeline=include(run/(prefix+'timeline.json.gz'))
        raw=json.loads(gzip.decompress(timeline.read_bytes()))
        i=meta['identity']
        assert meta['complete'] and not meta['errors'] and meta['preset']=='lite'
        assert meta['steps'][-1]['event']=='看不清的路'
        assert meta['display']==dict(size=[1280,720],device=device)
        assert i['reversible'] and i['sha256']==h(old if key.startswith('old') else game) and i['probe']==meta['sha256']
        for k,path in [('driver','return.mjs'),('fullDriver','drive.mjs'),('wrapper','generated-probe-'+key+'.mjs'),('gestures','playthrough.mjs'),('observer','observer.js')]:
            assert i[k]==h(base/path)
        actions=[(t,event,name) for t,event,name,*_ in raw['inputs'] if event in ('click','keydown')]
        assert [(v[1],v[2]) for v in actions[-3:]]==[('click','pause'),('click','resume'),('keydown','Home')]
        home=actions[-1][0]
        assert raw['f'][-1][0]>=home+1000
        frames=[x[1] for x in raw['f'] if not x[4] and home<=x[0]<=home+1000]
        dropped=sum(max(0,dt) for tick,dt in raw['skips'])
        assert dropped%50==0 and len(frames)>0
        tests.append(dict(key=key,n=len(frames),max=max(frames),skips=dropped//50,home=home,link=prefix+'complete.json',timeline=h(timeline)))
    return tests

def desktop():
    d=run/'Desktop'
    index=log(d,'current')
    assert index['complete'] and index['recipe']==h(base/'desktop.py')
    assert index['sha256']==h(game) and index['archive']==h(builds/'DeskboundGods-RC20b-Web.zip')
    for name,src in [('test','test'),('driver','firefox')]:
        assert index[name]==h(base/('Mozilla/generated-window-'+src+'.mjs'))
    result={}
    assert set(index['profiles'])=={'normal','cold','orbit'}
    for mode,entry in index['profiles'].items():
        f=d/entry['folder']
        r=log(f,'report',entry['report'])
        assert r['complete'] and not r['errors'] and r['mode']==mode
        assert r['sha256']==h(game) and r['test']==index['test'] and r['driver']==index['driver']
        assert r['adapter']==h(base/'Mozilla/page.mjs')
        assert r['browser']['sha256']==read(prev/'runtime.json')[1]['sha256'].lower()
        assert not r['browser']['headless'] and r['browser']['mozHeadless'] is False
        w=r['window']
        assert w['focused'] and w['visible'] and w['viewport']==r['boot']['buffer']==[1920,1080]
        assert len(entry['frames'])==len(r['screens'])>0
        for filename,digest in entry['frames'].items():include(f/filename,digest)
        if mode=='orbit':
            assert r['routeDriver']==h(base/'Mozilla/orbit.mjs')
            assert all(v['inside'] for v in r['views'].values()) and r['restored']['before']==r['restored']['after']
        else:
            assert not r['boot']['lab'] and 'cookie drag' in r['checks'] and 'restart' in r['checks']
        result[mode]=dict(link='Desktop/'+entry['folder']+'/report.json',ready=r['boot']['timings']['desk-ready'],window=w,checks=len(r['checks']),frames=len(r['screens']))
    return result

def native():
    d=run/'Desktop/natural'
    r=log(d,'report')
    assert r['complete'] and not r['errors'] and r['sha256']==h(game)
    assert r['script']==h(base/'native.mjs') and r['driver']==h(base/'Mozilla/generated-native.mjs')
    assert r['adapter']==h(base/'Mozilla/page.mjs')
    assert r['browser']['mozHeadless'] is False and r['browser']['sha256']==read(prev/'runtime.json')[1]['sha256'].lower()
    assert r['boot']['size']==r['reload']['size'] and r['boot']['focused'] and not r['boot']['lab']
    assert len(r['shots'])==5
    for f,digest in r['shots'].items():include(d/f,digest)
    return dict(size=r['boot']['size'],ready=r['boot']['timings']['desk-ready'],link='Desktop/natural/report.json')
def layers():
    r=log(run,'stages')
    assert r['complete'] and not r['errors'] and r['script']==h(base/'stages.mjs')
    assert len(r['runs'])==4
    frames=[]
    for v in r['runs']:
        assert v['hash']==h(game if v['id']=='Kindling' else old) and len(v['out'])==40
        for sample in v['out']:
            plate,soft,final=sample[-3:]
            assert [a['w'] for a in (plate,soft,final)]==[1664,832,1664]
            assert not plate['rgb'] and not soft['rgb']
            frames.append((soft['alpha'],final['rgb']))
    return dict(n=len(frames),contact=max(a for a,b in frames),final=max(b for a,b in frames),varied=sum(b>2 for a,b in frames))
def artifacts():
    data={'sha256':h(game),'web':identity(),'qa':qa(),'images':images(),'opening':opening(),'flights':flights(),'returns':returns(),'long':intervals(run,'road-fine'),'integrated':intervals(run,'road-lite'),'firefox':browser(run),'desktop':desktop(),'native':native(),'layers':layers()}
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
    label=builds/'空碟验收-RC20b.zip'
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
    write('release',dict(candidate='RC20b',sha256=h(game),web=data['web'],review=local,source=src,verifiedLocal=True,published=False,integratedTimingPassed=data['integrated']['skips']==0 and data['integrated']['atLeast100']==0,
          pending=['AMD return after pause and Home','R4a & S1.1 independent first-time players','Iris Xe & UHD 620','hands-on control feel','speakers','host embedding, fullscreen, input and downloads','authorization and Jam window']))
    print(local)
if __name__=='__main__':
    d=artifacts()
    render(d)
    print('Foreground',d['long'],'Firefox',d['firefox']['checks'],'Checks',d['qa'])
    if '--zip' in sys.argv:bundle(d)
