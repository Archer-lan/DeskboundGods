"""Verify this exact HTML, its visual samples, route, recording and distribution files."""
from foundation import *
prior=builds/'神明的桌面-空碟-RC20b.html'
def identity():
    b=log(run,'build')
    assert b['id']=='RC20c' and b['inverseChecked'] and b['sha256']==h(game)==h(run/'game.html')
    assert b['source']==h(prior) and h(base/'build.py')==b['script']
    raw=game.read_bytes()
    for a,u in b['changes'][::-1]:
        assert raw.count(u.encode())==1
        raw=raw.replace(u.encode(),a.encode())
    assert raw==prior.read_bytes()
    include(game)
    web=log(run,'web')
    with ZipFile(include(builds/web['name'],web['sha256'])) as z:
        assert z.testzip() is None and set(z.namelist())=={'index.html','licenses/three.txt'}
        assert z.read('index.html')==game.read_bytes()
    return web
def edges():
    d='frames/'+h(game)[:10]+'/'
    r=log(run,d+'report')
    assert r['source']==h(prior) and r['target']==h(game) and r['script']==h(base/'pixels.mjs')
    assert r['complete'] and not r['errors'] and set(r['cases'])=={'fine','lite'}
    record=dict(link=d+'report.json',samples={},groups={})
    for mode,frames in r['cases'].items():
        assert len(frames)==18
        for name,row in frames.items():
            for side in ['before','after']:
                f=row[side]
                assert not f['code'] and h(run/d/f['file'])==f['hash']
                if mode=='fine' and name in ['cookie','ruler','night']:
                    include(run/d/f['file'])
                    record['samples'].setdefault(name,[]).append(d+f['file'])
            for key in ['tick','camera','light','size','preview','eaten','programs']:
                assert row['before'].get(key)==row['after'].get(key)
            diff=row['diff']
            if diff['max']>0:assert diff['interiorMax']<=2 and diff['interiorCount']==0
        record['groups'][mode]=dict(pairs=len(frames),same=sum(f['diff']['max']==0 for f in frames.values()),max=max(f['diff']['max'] for f in frames.values()),interior=max(f['diff'].get('interiorMax',0) for f in frames.values()))
    for test in ['edge','stages']:
        logdata=log(run,test)
        assert logdata['complete'] and not logdata['errors'] and logdata['script']==h(base/(test+'.mjs'))
        assert len(logdata['runs'])==8
        prevs=[];results=[];alpha=[]
        for r in logdata['runs']:
            assert r['hash']==h(game if r['id']=='Rim' else prior)
            assert len(r['out'])==40 and r['size']==[1664,936] and r['preview']=='cookie' and r['tick']==277 and r['code']==0
            for line in r['out']:
                dest=results if r['id']=='Rim' else prevs
                if test=='edge':dest.append(line['max'])
                else:
                    assert [v['w'] for v in line[-3:]]==[1664,832,1664]
                    dest.append(line[-1]['rgb'])
                    if r['id']=='Rim':alpha.append(line[-2]['alpha'])
        assert len(results)==240 and len(prevs)==80 and max(results)==0
        if test=='edge':record.update(frames=len(results),max=max(results),previous=max(prevs))
        else:record.update(staged=len(results),stagedMax=max(results),stagedPrevious=max(prevs),alphaMax=max(alpha))
    return record
def movie():
    r=log(run,'reel')
    m=log(run,'mix-audit')
    assert r['complete'] and m['complete'] and r['sha256']==m['sha256']==h(game)
    assert r['script']==h(base/'reel.mjs') and r['mixScript']==h(base.parent/'Compass/mix.inc')
    assert not r['errors'] and r['state']['eaten']==6 and r['state']['pieces']==1
    assert r['video']==m['video'] and m['script']==h(base/'mix-audit.mjs')
    assert len(m['channels'])==2 and all(c['full']==0 for c in m['channels'])
    include(run/'FirstLight.mp4',r['video'])
    return dict(seconds=m['seconds'],video=m['video'],timeline=r['timeline'],capture=r['capture'])

def review():
    data=dict(sha256=h(game),web=identity(),qa=qa(),images=edges(),opening=opening(),firefox=browser(run),integrated=intervals(run,'road-lite'),tour=movie())
    for mode,title in [('field','一穗麦，七份饭'),('road','灯火过桥'),('mixed','同桌')]:
        group=read(run/'Firefox'/read(run/'Firefox/current.json')['runs'][mode]['path'])
        assert group['closing']['shown']['title']==title and group['closing']['shown']['baked']
        assert group['closing']['before']['hidden'] and group['closing']['after']['hidden']
    render(data)
    return data

def package(data):
    report=log(run,'page')
    assert report['complete'] and not report['errors'] and report['script']==h(base/'page.mjs')
    assert report['sha256']==h(run/'index.html') and len(report['cases'])==4
    for case in report['cases']:
        assert len(case['seek'])==5
        for key in case['files']:assert builds/key in files,key
    for f,digest in report['screens'].items():include(run/f,digest)
    src=log(run,'source')
    assert src['rebuilt']==h(game) and src['web']==data['web']['sha256'] and src['sha256']==h(builds/src['name'])
    checks={f.relative_to(builds).as_posix():h(f) for f in sorted(files)}
    write('checksums',checks)
    output=builds/'空碟验收-RC20c.zip'
    with ZipFile(output,'w',compression=ZIP_DEFLATED,compresslevel=6) as z:
        for f in sorted(files):z.write(f,f.relative_to(builds).as_posix())
        z.write(base/'README.md','说明.md')
    with ZipFile(output) as z:
        assert z.testzip() is None and len(z.namelist())==len(set(z.namelist()))
        for key,digest in checks.items():assert sha256(z.read(key)).hexdigest()==digest
        assert not any('test-output' in f or f.endswith(('.dll','.exe','.dat','diagnostic.html')) for f in z.namelist())
        bundle=dict(name=output.name,bytes=output.stat().st_size,sha256=h(output),members=len(z.namelist()))
    write('release',dict(candidate='RC20c',sha256=h(game),web=data['web'],review=bundle,source=src,verifiedLocal=True,published=False,integratedTimingPassed=False,
        pending=['Investigate the isolated AMD Home stall in RC20b, repeat on target devices','R4a and S1.1 first-time players','Intel Iris Xe and UHD 620','hands-on camera, input and audio','host fullscreen and downloads','authorization, disclosure and Jam window']))
    print(bundle)
if __name__=='__main__':
    data=review()
    print(data['qa'],data['firefox']['checks'],data['integrated']['max'],data['tour']['seconds'])
    if '--zip' in sys.argv:package(data)

