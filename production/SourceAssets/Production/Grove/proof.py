"""Verify this exact HTML, its visual samples, route, recording and distribution files."""
from foundation import *
prior=builds/'神明的桌面-空碟-RC28.html'
def identity():
    b=log(run,'build')
    assert b['id']=='RC29' and b['sha256']==h(game)==h(run/'game.html')
    assert b['source']==h(prior) and h(base/'build.py')==b['recipe'] and b['story']=={f:h(base/f) for f in ('vignettes.inc','portraits.inc','portraits.css')}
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
    links={}
    for source,label in [(prior,'before'),(game,'after')]:
        path='host/'+h(source)[:10]+'/'
        r=log(run,path+'host')
        assert r['complete'] and r['sha256']==h(source) and r['script']==h(base/'host.mjs') and r['archiveCheck']==h(base/'host.py')
        for f,digest in r['files'].items():include(run/path/f,digest)
        a,b=r['cases']['normal'],r['cases']['limited']
        assert a['pass'] and b['pass'] and len(a['downloads'])==1 and not b['downloads']
        assert 'normal-save.png' in r['files'] and not a['errors'] and not b['errors']
        assert a['steps']['settingsFull']['full'] and not b['steps']['title']['enabled']
        assert any('Download is disallowed' in p for p in b['policy'])
        if source==game:
            assert [len(x['checks']) for x in (a,b)]==[28,20]
            assert a['steps']['returned']['saved']==a['steps']['card']['saved']
            for q in (a,b):
                assert q['reader']['one']['ratio']==1 and '已请求保存' in q['steps']['after']['message']
                assert q['steps']['returned']['active']=='readCard'
            links['cases']=len(a['checks'])+len(b['checks'])
        links[label]=path+'host.json'
    mail='QA/'+h(game)[:10]+'/'
    routes=read(run/mail/'village.json')['cases']
    for k in ('farm','mixed','road'):
        m=routes[k]['mail']
        assert m['checked'] and m['route']==k and m['sha256']==h(game)
        assert m['text']==m['view']['title']=='给桌边的你。'+m['words'].replace('\n','')+' 黄帽子和大家。'
        for file,digest in m['files'].items():include(run/mail/file,digest)
        assert k+'-letter.png' in m['files']
    links.update(mail=mail,host=path)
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
    summary=links
    summary.update(steer=d+'steer.json',checks=len(s['checks']),roundTrips=len(tracks),maxShift=max(tracks))
    return summary
def visits():
    path='tour/'+h(game)[:10]+'/'
    t=log(run,path+'tour')
    assert t['complete'] and not t['errors'] and t['script']==h(base/'tour.mjs') and t['sha256']==h(game)
    for f,digest in t['shots'].items():include(run/path/f,digest)
    cases=t['cases']
    assert len(cases)==4 and len(t['shots'])==24
    for key,c in cases.items():
        assert c['pass'] and len(c['spots'])==4 and len(c['checks'])==(43 if 'night' in key else 42)
        assert c['before']==c['reloaded']
        for i,v in enumerate(c['spots']):
            assert not v['hits'] and v['other']['target'] is None and key+'-spot'+str(i)+'.jpg' in t['shots']
    return dict(path=path,checks=sum(len(c['checks']) for c in cases.values()))
def pour():
    key='pour/'+h(game)[:10]+'/'
    report=log(run,key+'pour')
    assert report['sha256']==h(game) and report['script']==h(base/'pour.mjs')
    assert report['complete'] and not report['errors'] and len(report['cases'])==3
    for f,digest in report['shots'].items():include(run/key/f,digest)
    for case,q in report['cases'].items():
        assert q['pass'] and len(q['checks'])==30
        assert q['water']['draw']['pr01'] and q['water']['draw']['glaze']>0
        assert q['water']['draw']['segments']==5 and q['tail']['draw']['beads']==4
        assert q['sprinkled']['wheat']['water']==q['home']['water']-q['sprinkled']['water']==64000
        assert q['settled']['stored']==q['sprinkled']['water']-q['settled']['water']
        assert not q['blocked']['tilting'] and q['blocked']['held']=='cup'
        assert not q['cancel']['held'] and not q['cancel']['paused']
        assert not q['done']['held']
        for mark in ['body','grip','water','cap','blocked']:
            assert min(q[mark]['frame'])>=1
        for a,b in q['jump']['draw']['spans']:
            assert math.hypot(a[0]-b[0],a[2]-b[2])<.74
    return dict(path=key,checks=90,pictures=len(report['shots']))
def trail():
    item={}
    for area in ('trail','causes'):
        location=area+'/'+h(game)[:10]+'/'
        record=log(run,location+area)
        assert record['script']==h(base/(area+'.mjs')) and record['sha256']==h(game)
        assert record['complete'] and not record['errors'] and len(record['cases'])==4
        for f,digest in record['shots'].items():include(run/location/f,digest)
        item[area]=dict(path=location,checks=sum(len(q['checks']) for q in record['cases'].values()),pictures=len(record['shots']))
        for label,q in record['cases'].items():
            assert q['pass']
            if area=='causes':
                assert q['near']['prayer']==q['scene']['prayer']==dict(rain=8,bowl=4,soil=3,door=7)[label.split('-')[-1]]
                if 'bowl' in label:assert q['source']['camera']['focus']['x']>5 and 0<q['projected']['x']<960 and 0<q['projected']['y']<540
                if 'rain' in label:assert q['other']['camera']['focus']['x']>2
                continue
            m=q['contact']['mark']
            assert m['pick']-m['begin']==9 and q['contact']['held']==m['piece'] and q['lift']['cookie']
            assert len(q['path'])==21 and all(len(step[2])==2 for step in q['path'])
            assert q['sharing']['eaten']==6 and not q['sharing']['held']
            assert [p[0] for p in q['sharing']['events']]==(['feed','refeed'] if 'redirect' in label else ['feed'])+['pickup','collect','eat']
            if 'redirect' not in label:
                for name,code in [('sprout',2),('wheel',5),('lamp',6)]:
                    assert q[name]['prayer']==q[name+'-view']['prayer']==code
    assert item['trail']['checks']==193 and item['causes']['checks']==19
    return item
def meal():
    path='first/'+h(game)[:10]+'/'
    r=log(run,path+'first')
    assert r['sha256']==h(game) and r['script']==h(base/'first.mjs')
    assert r['complete'] and len(r['cases'])==4 and not r['errors']
    for f,digest in r['shots'].items():include(run/path/f,digest)
    for (name,q),total in zip(r['cases'].items(),[40,13,12,4],strict=True):
        assert q['pass'] and len(q['checks'])==total
        if 'interrupt' in name:
            assert any('manual orbit' in k for k in q['checks'])
            continue
        assert q['bow']['cue']['bow']>.88 and q['bow']['child']=='dish'
        assert q['after']['zoom']==q['home']['zoom']
        assert not q['miss']['valid'] and '落水' in q['miss']['hint']
        assert q['dish']['valid'] and q['dish']['feed']==0 and q['end']['feed']==1
        assert q['end']['eaten']==6 and q['end']['pieces']==1
        if 'calm' not in name:assert '两端稳' in q['bridge']['hint']
        if 'day' in name:
            assert q['sun']['lamps']==3 and q['sun']['available']
            assert q['light']['n']==1 and not q['light']['available']
    return dict(path=path,checks=sum(len(q['checks']) for q in r['cases'].values()))
def movie():
    r=log(run,'reel')
    m=log(run,'mix-audit')
    assert r['complete'] and m['complete'] and r['sha256']==m['sha256']==h(game)
    assert r['script']==h(base/'reel.mjs') and r['mixScript']==h(base/'mix.inc')
    assert not r['errors'] and r['state']['eaten']==6 and r['state']['pieces']==1
    assert r['video']==m['video'] and m['script']==h(base/'mix-audit.mjs')
    assert len(m['channels'])==2 and all(c['full']==0 for c in m['channels'])
    labels={p['name']:p for p in r['timeline']}
    assert labels['begin']['ms']<labels['wish']['ms']<labels['overhead']['ms']
    assert '轻点放下' in labels['place on dish']['hint']
    assert labels['meal']['ms']<labels['sprout']['ms']<labels['tracks']['ms']<labels['brook']['ms']<labels['handled']['ms']<labels['water']['ms']<labels['soaked']['ms']<labels['dusk']['ms']
    assert labels['pause']['ms']<labels['annals']['ms']<labels['postcard']['ms']<labels['resume']['ms']<labels['paper']['ms']
    assert 4*32000<r['state']['cup']<8*32000 and not r['state']['held'] and not r['state']['drips']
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
    assert len(r['shots'])==11 and r['reload']['size']==r['boot']['size']
    for f,digest in r['shots'].items():include(folder/f,digest)
    return dict(size=r['boot']['size'],ready=r['boot']['timings']['desk-ready'],report='Desktop/natural/report.json')
def history():
    d='history/'+h(game)[:10]+'/'
    r=log(run,d+'history')
    assert r['sha256']==h(game) and r['complete'] and not r['errors']
    assert r['script']==h(base/'history.mjs')
    for f,digest in r['shots'].items():include(run/d/f,digest)
    cases=r['cases']
    assert set(cases)=={'book','calm','farm','road','mixed'}
    assert len(r['shots'])==27
    for k,ct in [('book',16),('calm',6),('farm',17),('mixed',26),('road',8)]:
        assert len(cases[k]['checks'])==ct,k
    assert cases['book']['index']['start']==['book']
    assert cases['calm']['views']['pop']['yaw']==8
    assert cases['farm']['index']['water'][0]=='water'
    assert cases['farm']['index']['built'][:3]==['granary','farm','harvest']
    assert cases['road']['index']['gift']==cases['road']['index']['reloaded']
    assert cases['road']['index']['gift'][:3]==['gift','station','road']
    assert cases['road']['index']['reset']==['book']
    assert cases['farm']['origins']==['plot']*7
    assert cases['mixed']['origins'].count('plot')==3 and cases['mixed']['origins'].count('trip')==4
    m=cases['mixed']['index']
    assert m['borrowed'][:2]==['borrowed','harvest']
    assert m['lamp']==['learned']+m['borrowed']
    assert m['built']==['station','road']+m['lamp']
    return dict(path=d,checks=sum(len(q['checks']) for q in cases.values()),images=len(r['shots']))
def follows():
    def evidence(family,source,recipe):
        folder=family+'/'+h(source)[:10]+'/'
        sample=log(run,folder+family)
        assert sample['complete'] and not sample['errors']
        assert sample['script']==h(base/recipe) and sample['sha256']==h(source)
        for f,digest in sample['shots'].items():include(run/folder/f,digest)
        return folder,sample
    pairs=[]
    for source in (prior,game):
        folder,r=evidence('scout',source,'scout.mjs')
        assert set(r['cases'])=={'artisan','driver','braids','child','bun','farmer'}
        for name,views in r['cases'].items():
            assert len(views)==13 and all(v['id']==name and abs(v['zoom']-7.1)<.01 for v in views)
            assert all(abs((b['yaw']-a['yaw'])%360-30.02)<.01 for a,b in zip(views,views[1:]))
        pts=r['water']
        assert [q['tick'] for q in pts]==list(range(3126,3796))
        def mean(a,b):
            return sum(q['foot']['x'] for q in pts if a<=q['tick']<=b)/(b-a+1)
        pairs.append(dict(path=folder,toward=mean(3522,3573),back=mean(3643,3715)))
    assert pairs[0]['toward']>692 and pairs[0]['back']<585
    assert all(abs(pairs[0][k]-pairs[1][k])<3 for k in ('toward','back'))
    assert pairs[1]['toward']>692 and pairs[1]['back']<585
    for q in pts:
        assert .42<=q['foot']['x']/1280<=.58
        if q['motion'] in ('bowl','scoop','water','pour'):
            assert .50<=q['foot']['y']/720<=.62
            assert {'bowl':'端碗去取水','scoop':'舀一碗水','water':'送水去麦田','pour':'给麦苗浇水'}[q['motion']] in q['ui']
    controls,c=evidence('tracking',game,'tracking.mjs')
    assert len(c['checks'])==20 and len(set(c['sequence']))==6
    assert set(q['phase'] for q in c['bridge'])=={'out','load','back','unload'}
    assert any(q['anchor']['height']>.65 and q['food'] and '推车运粮' in q['label'] for q in c['bridge'])
    film,f=evidence('footsteps',game,'footsteps.mjs')
    assert f['marks']==dict(artisan=0,braids=160,driver=440)
    assert len(f['frames'])==640 and len(f['streams'])==1 and len(f['shots'])==9
    for start,end,name in [(0,160,'artisan'),(160,440,'braids'),(440,640,'driver')]:
        frames=f['frames'][start:end]
        for k,row in enumerate(frames):
            assert row[1]==name and row[0]==frames[0][0]+k
    stream=f['streams'][0]
    assert stream['codec_name']=='h264' and float(stream['duration'])==32
    assert [stream['width'],stream['height']]==[1280,720]
    include(run/'Footsteps.mp4',f['video'])
    return dict(cameras=pairs,path=film,tracks=controls,controls=len(c['checks']),video=f['video'])
def portraits():
    d='portraits/'+h(game)[:10]+'/'
    r=log(run,d+'portraits')
    assert r['sha256']==h(game) and r['complete'] and not r['errors'] and r['script']==h(base/'portraits.mjs')
    assert len(r['shots'])==28 and len(r['checks'])==107
    for key,digest in r['shots'].items():include(run/d/key,digest)
    s=r['samples']
    v={}
    people=['child','braids','farmer','driver','artisan','bun']
    for person in people:
        assert s[person]['id']==person and s[person]['tick']==s['start']['tick']
        n=s['night-'+person]
        assert n['job']=='eat' and n['place']=='长桌旁' and n['id']==person
    assert len({s['night-'+key]['line'] for key in people})==6
    assert s['key']['id']=='child' and s['last']['id']=='bun' and 'id' not in s['clear']
    assert s['cargo']['place']==s['cross']['place']=='铅笔桥上'
    assert '推着小车' in s['cross']['text'] and '推车运粮' in s['cargo']['text']
    for key in ('sow','bowl','scoop','water','pour'):assert s[key]['job']==key
    for width in [320,390,640,760]:
        a=s['size'+str(width)]
        assert a['sw']<=a['cw']+1 and a['tick']==3738
    for name in r['shots']:
        key=name[:-4]
        if key in s and s[key].get('place'):
            v[key]={k:s[key][k] for k in ('id','place','text','line','side')}
    return dict(path=d,checks=len(r['checks']),views=v)
def measurements():
    for source in [prior,game]:
        path='beat/'+h(source)[:10]+'/'
        r=log(run,path+'beat')
        assert r['sha256']==h(source) and r['script']==h(base/'beat.mjs') and not r['errors'] and r['complete']
        assert 'AMD Radeon(TM) Graphics' in r['device'] and len(r['runs'])==6
        for i,v in enumerate(r['runs']):
            e={k[0]:k[1] for k in v['marks']}
            assert v['kind']==['click','mouse'][i%2]
            assert e['pointerdown']<=e['click']<=e['closed']<=e['raf1']<=e['raf2']
            assert v['first']==e['raf1']-e['click'] and v['second']==e['raf2']-e['click']
            assert v['work']==e['closed']-e['click']
            q=[f[0] for f in v['frames'] if f[0]>e['click']]
            assert v['peak']==max(a-b for a,b in zip(q[1:],q))
    for name,source,recipe in [('beat/'+h(prior)[:10]+'/chain',prior,'chain.mjs'),('Radeon/complete',game,'return.mjs')]:
        c=log(run,name)
        assert c['sha256']==h(source) and c['script']==h(base/recipe) and c['complete'] and not c['errors']
        label=next(m for m in c['turns']['events'] if m['id']=='historyLive')
        section=c['intervals']['paper']
        assert section['from']<=label['source']<=label['at']<=label['handled']<=label['one']<=label['two']<section['from']+section['span']
def review():
    data=dict(sha256=h(game),web=identity(),portraits=portraits(),follow=follows(),history=history(),qa=qa(),lens=lens(),visits=visits(),trail=trail(),pour=pour(),meal=meal(),opening=opening(),firefox=browser(run),native=native(),tour=movie())
    for mode,title in [('field','一穗麦，七份饭'),('road','灯火过桥'),('mixed','同桌')]:
        group=read(run/'Firefox'/read(run/'Firefox/current.json')['runs'][mode]['path'])
        assert group['closing']['shown']['title']==title and group['closing']['shown']['baked']
        assert group['mail']['route']==('farm' if mode=='field' else mode) and group['mail']['page']==group['mail']['reply']
        assert group['closing']['before']['hidden'] and group['closing']['after']['hidden']
    render(data)
    return data

def package(data):
    measurements()
    if not (run/'meter.json').exists():
        import subprocess
        subprocess.run(['node','meter.mjs'],cwd=base,check=True)
    meter=log(run,'meter')
    assert meter['complete'] and not meter['errors'] and meter['sha256']==h(game)
    assert meter['script']==h(base/'meter.mjs') and meter['observer']==h(base/'meter.inc')
    assert meter['summary']['firstBlocks']>=1 and len(meter['turns'])==3
    assert [row['type'] for row in meter['turns']]==['继续游戏','从手记跟随村民','从村史看现场']
    assert all(row['first']>=row['dispatch']>=0 and row['next']>=0 for row in meter['turns'])
    include(builds/'空碟性能复测-RC29.html',meter['diagnostic'])
    include(run/'meter.jpg')
    include(run/'meter-turns.jpg')
    t=log(run,'Radeon/complete')
    assert t['complete'] and not t['errors'] and t['sha256']==h(game) and t['script']==h(base/'return.mjs')
    assert 'AMD Radeon(TM) Graphics' in t['device'] and t['preset']=='lite'
    assert len(t['keys'])==2 and all(k in [s['event'] for s in t['steps']] for k in ['picked by click','shared first biscuit','meal auto return','laid pencil','看不清的路'])
    assert set(t['intervals'])=={'robin','paint','post','jam','back','dark','rear','read','resume','cup','pour','paper'}
    for k,v in t['intervals'].items():
        q=sorted(b-a for a,b in zip(t['frames'],t['frames'][1:]) if b>v['from'] and a<=v['from']+v['span'])
        assert len(q)==v['n'] and v['longest']==max(q) and v['p95']==q[math.ceil(.95*len(q))-1]
    if (run/'Radeon/paper.json').exists():
        extra=log(run,'Radeon/paper')
        assert extra['complete'] and not extra['errors'] and extra['sha256']==h(game) and extra['script']==h(base/'book-time.mjs')
        assert len(extra['runs'])==3 and 'AMD Radeon(TM) Graphics' in extra['device']
        for visit in extra['runs']:
            a=visit['frames']
            x=sorted(b-c for b,c in zip(a[1:],a))
            assert len(x)==visit['n'] and x[-1]==visit['peak'] and visit['first']==a[0]-visit['start'] and visit['p95']==x[math.ceil(len(x)*.95)-1]
    follow=log(run,'Radeon/following')
    assert follow['complete'] and not follow['errors'] and follow['sha256']==h(game)
    assert 'AMD Radeon(TM) Graphics' in follow['device'] and follow['script']==h(base/'follow-time.mjs')
    assert [q['id'] for q in follow['runs']]==['baseline','artisan','bun','farmer']
    for row in follow['runs']:
        v=row['frames']
        times=sorted(y-x for x,y in zip(v,v[1:]))
        assert len(times)==row['n'] and row['p95']==times[math.ceil(.95*len(times))-1]
        assert times[-1]==row['peak'] and sum(t>50 for t in times)==row['over50']
    report=log(run,'page')
    assert report['complete'] and not report['errors'] and report['script']==h(base/'page.mjs')
    assert report['sha256']==h(run/'index.html') and len(report['cases'])==4
    for case in report['cases']:
        assert len(set(case['portraits']))==6
        assert len(case['seek'])==14 and case['actions']==27 and case['corners']==4
        for key in case['files']:assert builds/key in files,key
    for f,digest in report['screens'].items():include(run/f,digest)
    with ZipFile(builds/'空碟源码-RC29.zip') as source_zip:
        for recipe in ('README.md','proof.py','meter.mjs','meter.inc','prepare.py','source.py'):
            assert source_zip.read((base/recipe).relative_to(root).as_posix())==(base/recipe).read_bytes()
    src=log(run,'source')
    assert src['rebuilt']==h(game) and src['web']==data['web']['sha256'] and src['sha256']==h(builds/src['name'])
    checks={f.relative_to(builds).as_posix():h(f) for f in sorted(files)}
    write('checksums',checks)
    output=builds/'空碟验收-RC29.zip'
    with ZipFile(output,'w',compression=ZIP_DEFLATED,compresslevel=6) as z:
        for f in sorted(files):z.write(f,f.relative_to(builds).as_posix())
        z.write(base/'README.md','说明.md')
    with ZipFile(output) as z:
        assert z.testzip() is None and len(z.namelist())==len(set(z.namelist()))
        for key,digest in checks.items():assert sha256(z.read(key)).hexdigest()==digest
        assert not any('test-output' in f or f.endswith(('.dll','.exe','.dat','diagnostic.html')) for f in z.namelist())
        bundle=dict(name=output.name,bytes=output.stat().st_size,sha256=h(output),members=len(z.namelist()))
    write('release',dict(candidate='RC29',sha256=h(game),web=data['web'],review=bundle,source=src,verifiedLocal=True,published=False,integratedTimingPassed=None,localRadeonCallbacks=t['intervals'],
        pending=['Investigate the isolated AMD Home stall in RC20b, repeat on target devices','R4a and S1.1 first-time players','Intel Iris Xe and UHD 620','hands-on camera, input and audio','host fullscreen and downloads','authorization, disclosure and Jam window']))
    print(bundle)
if __name__=='__main__':
    data=review()
    print(data['qa'],data['firefox']['checks'],data['lens']['maxShift'],data['tour']['seconds'])
    if '--zip' in sys.argv:package(data)

