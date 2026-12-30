"""Verify this exact HTML, its visual samples, route, recording and distribution files."""
from foundation import *
prior=builds/'神明的桌面-空碟-RC20c.html'
def identity():
    b=log(run,'build')
    assert b['id']=='RC21' and b['sha256']==h(game)==h(run/'game.html')
    assert b['source']==h(prior) and h(base/'build.py')==b['recipe'] and h(base/'lens.inc')==b['lens']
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
def lens():
    folders=['feel/'+h(item)[:10]+'/' for item in [prior,game]]
    summary=dict(before=folders[0]+'report.json',after=folders[1]+'report.json',farBefore=folders[0]+'side-far.jpg',farAfter=folders[1]+'side-far.jpg')
    for case,f in zip(folders,[prior,game]):
        r=log(run,case+'report')
        assert r['script']==h(base/'feel.mjs') and r['sha256']==h(f) and r['complete'] and not r['errors']
        for file,digest in r['shots'].items():include(run/case/file,digest)
        assert set(r['cases'])=={'front','side','rear'}
        for c in r['cases'].values():
            visible=sum(0<=p['x']<=1280 and 0<=p['y']<=720 for p in c['away']['corners'])
            assert visible==c['visible']
            a=c['initial']['cookie'];z=c['close']['cookie']
            assert abs(c['drift']-math.hypot(a['x']-z['x'],a['y']-z['y']))<.00001
            if f==game:assert visible==4 and c['drift']<2
    d='manual/'+h(game)[:10]+'/'
    s=log(run,d+'steer')
    assert s['complete'] and s['script']==h(base/'steer.mjs') and s['sha256']==h(game) and not s['errors']
    assert len(s['cases'])==6 and len(s['checks'])==158
    for file,digest in s['shots'].items():include(run/d/file,digest)
    tracks=[]
    for name,data in s['cases'].items():
        for angle in ['front','east','rear','west']:
            q=data[angle]
            for frame in [q['start'],q['away']]:
                assert all(0<=p['x']<=frame['width'] and 0<=p['y']<=frame['height'] for p in frame['corners'])
            assert abs(q['away']['c']['zoom']-q['start']['c']['zoom'])<.025 and len(q['path'])==29
            tracks.append(q['displacement'])
    full=s['cases']['1280x720-full']
    assert full['atPress']==full['hold']['c']==full['six']['c']==full['cancel']['c']
    assert abs((full['six']['angle']-full['pickup']['angle'])*180/math.pi-6)<.0001
    narrow=log(run,'narrow')
    assert narrow['script']==h(base/'narrow.mjs') and narrow['complete'] and not narrow['errors']
    for file,digest in narrow['pictures'].items():include(run/file,digest)
    for name,entry in narrow['cases'].items():
        if name.startswith('Loupe'):
            assert entry['sha256']==h(game) and entry['after']['eaten']==6 and entry['after']['pieces']==1
            assert entry['order']==['feed','pickup','collect','eat'] and entry['resumed']['camera']==entry['wide']['camera']
        else:assert entry['sha256']==h(prior) and not entry['home']['active']
    assert len(narrow['cases'])==4
    summary.update(steer=d+'steer.json',checks=len(s['checks']),roundTrips=len(tracks),maxShift=max(tracks))
    return summary
def movie():
    r=log(run,'reel')
    m=log(run,'mix-audit')
    assert r['complete'] and m['complete'] and r['sha256']==m['sha256']==h(game)
    assert r['script']==h(base/'reel.mjs') and r['mixScript']==h(base.parent/'Compass/mix.inc')
    assert not r['errors'] and r['state']['eaten']==6 and r['state']['pieces']==1
    assert r['video']==m['video'] and m['script']==h(base/'mix-audit.mjs')
    assert len(m['channels'])==2 and all(c['full']==0 for c in m['channels'])
    include(run/'Nest.jpg',r['nest'])
    include(run/'FirstLight.mp4',r['video'])
    return dict(seconds=m['seconds'],video=m['video'],timeline=r['timeline'],capture=r['capture'])

def native():
    folder=run/'Desktop/natural'
    r=log(folder,'report')
    assert r['complete'] and not r['errors'] and r['sha256']==h(game) and not r['boot']['lab']
    assert r['script']==h(base/'native.mjs') and r['driver']==h(base/'Mozilla/generated-native.mjs')
    assert r['adapter']==h(base/'Mozilla/page.mjs') and r['browser']['mozHeadless'] is False
    assert r['browser']['sha256']==read(prev/'runtime.json')[1]['sha256'].lower()
    assert len(r['shots'])==7 and r['reload']['size']==r['boot']['size']
    for f,digest in r['shots'].items():include(folder/f,digest)
    return dict(size=r['boot']['size'],ready=r['boot']['timings']['desk-ready'],report='Desktop/natural/report.json')
def review():
    data=dict(sha256=h(game),web=identity(),qa=qa(),lens=lens(),opening=opening(),firefox=browser(run),native=native(),tour=movie())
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
        assert len(case['seek'])==6
        for key in case['files']:assert builds/key in files,key
    for f,digest in report['screens'].items():include(run/f,digest)
    src=log(run,'source')
    assert src['rebuilt']==h(game) and src['web']==data['web']['sha256'] and src['sha256']==h(builds/src['name'])
    checks={f.relative_to(builds).as_posix():h(f) for f in sorted(files)}
    write('checksums',checks)
    output=builds/'空碟验收-RC21.zip'
    with ZipFile(output,'w',compression=ZIP_DEFLATED,compresslevel=6) as z:
        for f in sorted(files):z.write(f,f.relative_to(builds).as_posix())
        z.write(base/'README.md','说明.md')
    with ZipFile(output) as z:
        assert z.testzip() is None and len(z.namelist())==len(set(z.namelist()))
        for key,digest in checks.items():assert sha256(z.read(key)).hexdigest()==digest
        assert not any('test-output' in f or f.endswith(('.dll','.exe','.dat','diagnostic.html')) for f in z.namelist())
        bundle=dict(name=output.name,bytes=output.stat().st_size,sha256=h(output),members=len(z.namelist()))
    write('release',dict(candidate='RC21',sha256=h(game),web=data['web'],review=bundle,source=src,verifiedLocal=True,published=False,integratedTimingPassed=None,
        pending=['Investigate the isolated AMD Home stall in RC20b, repeat on target devices','R4a and S1.1 first-time players','Intel Iris Xe and UHD 620','hands-on camera, input and audio','host fullscreen and downloads','authorization, disclosure and Jam window']))
    print(bundle)
if __name__=='__main__':
    data=review()
    print(data['qa'],data['firefox']['checks'],data['lens']['maxShift'],data['tour']['seconds'])
    if '--zip' in sys.argv:package(data)

