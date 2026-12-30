"""Verify RC53 binary identity, tests and limitations. Local measurements only."""
from pathlib import Path
import hashlib,gzip,json,statistics
from zipfile import ZipFile
from collections import Counter
root=Path(__file__).resolve().parents[3]/'Builds'
base=Path(__file__).resolve().parent
out=root/'Production/Cabinet'
def h(f):return hashlib.sha256(Path(f).read_bytes()).hexdigest()
def read(n):return json.loads((out/(n+'.json')).read_text('utf8'))
v=read('build')
game=v['sha256']
uid=game[:10]
html=root/'神明的桌面-空碟-RC53.html'
old=root/'神明的桌面-空碟-RC52.html'
assert h(html)==h(out/'game.html')==game and h(old)==v['source']
assert all(h(base/t)==sha for t,sha in v['parts'].items())
assert html.stat().st_size==v['bytes']<8*2**20
web=read('web')
assert web['game']==game and h(root/web['name'])==web['sha256'] and web['bytes']<30*2**20
with ZipFile(root/web['name']) as z:
    assert z.testzip() is None and z.read('index.html')==html.read_bytes()
    assert set(z.namelist())=={'licenses/three.txt','index.html'}
transfer=read('http')
assert transfer['source']==game and transfer['sha256']==h(out/'index.html.gz')
assert gzip.decompress((out/'index.html.gz').read_bytes())==html.read_bytes()
assert v['embedded']==v['previous']==read('../Parchment/build')['embedded']
def record(k,script,folder=False,prop='sha256'):
    r=read(k)
    assert r[prop]==game and r['complete'] and not r.get('errors'),k
    assert r.get('script',r.get('scriptSha256'))==h(base/script),k
    if folder:
        for f,sha in r['shots'].items():assert h((out/k).parent/f)==sha,f
    return r
def count(r):
    counts={}
    for name,t in r['cases'].items():
        assert t.get('pass',t.get('complete')) and not t.get('errors'),name
        assert all(c['pass'] if type(c) is dict else bool(c) for c in t['checks'])
        counts[name]=len(t['checks'])
    return counts
lineage=record('lineage','lineage.py')
assert lineage['archive']==web['sha256'] and len(lineage['tripo'])==47 and len(lineage['sound'])==15
receipt=record(f'receipts/{uid}/receipts','receipts.mjs',True)
assert all(c['pass'] for c in receipt['cases'].values())
for k in ['normal','fallback','retry']:
    assert len(set(receipt['cases'][k]['digests']))==48
assert receipt['cases']['normal']['digests']==receipt['cases']['fallback']['digests']==receipt['cases']['retry']['digests']
inspection=read('inspected')
assert inspection['previous']==v['source'] and inspection['sha256']==game
assert inspection['script']==h(base/'inspect_payload.py') and inspection['engine']==v['engine']['source']
assert inspection['cabinetLens'] and inspection['identicalArtPayload'] and inspection['identicalJSON']
assert inspection['embedded']==v['embedded']
assert inspection['packed']==[v['engine']['digest']]+[entry['hash'] for entry in v['blocks']]
integrity=record(f'integrity/{uid}/integrity','integrity.mjs')
recovered=count(integrity)
assert integrity['source']=='extracted/index.html' and sum(recovered.values())==52
assert set(recovered)=={'normal','bad-program','short-program','damaged-index','no-compression','behind','compat'}
assert all(row['engine']==inspection['engine'] for row in integrity['cases'].values())
cards=record(f'cards/{uid}/cards','cards.mjs',True)
assert len(cards['shots'])==len(cards['frames'])==27
ring=record(f'orbit/{uid}/orbit','orbit.mjs',True)
assert len(set(ring['shots'].values()))==144
for mode in ('day','night'):
    frames=ring['cases'][mode]
    assert len(frames)==73
    for i,row in enumerate(frames):
        assert row['tick']==frames[0]['tick']+i*3 and row['input']==frames[0]['input']
        assert row['day']==(mode=='day') and abs((row['yaw']-i*5+180)%360-180)<.01
        assert row['w']==1664 and row['h']==936
# Recheck every face, not only the number of screenshots.
faces=record(f'focus/{uid}/focus','focus.mjs',True)
places=json.loads((base/'subjects.json').read_text('utf8'))
assert len(places)==8 and places==v['room']['places']
modes=('day','night','low','calm','wide','slim')
assert len(faces['cases'])==len(modes)*8
for mode in modes:
    for index,(label,x,z,y,r,limit) in enumerate(places):
        key=mode+'-'+str(index)
        row=faces['cases'][key]
        assert row['name']==label and row['pass'] and row['tip']==label+' · 滚轮推近 · C 看正面'
        assert row['caption']==label+'　·　C 回到原处'
        assert row['error']<.1 and row['drift']<1.5
        assert key+'-front.jpg' in faces['shots'] and key+'.jpg' in faces['shots']
        profile=row['trail']
        assert len(profile)==31
        assert all(row['layout'][k] for k in ('quiet','onScreen','separate'))
        if mode=='low' and index==0:assert row['hitAtReturn']=='desk'
        expected=limit*(740/390 if mode=='calm' else 2 if mode=='slim' else 1)
        assert abs(row['framed']['zoom']-expected)<.01
        assert abs(row['close']['zoom']-expected)<.01
        assert abs(row['back']['pitch']-60)<.01 and row['back']['zoom']>expected*2
        if mode=='calm':
            assert len(set(t[2] for t in profile))==1
        else:
            assert len(set(t[2] for t in profile))>=15
            assert all(b[2]-a[2]<.001 for a,b in zip(profile,profile[1:]))
release=record(f'release/{uid}/release','release.mjs',True)
assert len(release['checks'])==7
motion=record(f'glance/{uid}/glance','glance.mjs',True,'game')
assert motion['movie']==h(out/'glance'/uid/'cabinet.mp4')
assert len(motion['frames'])==600 and motion['unique']>480
assert [s[0].split('　')[0] for s in motion['stops']]==['月相钟','山湖画架','玫瑰绣绷']
measurements={}
for name in ['startup','gzip','gap','gap-gzip']:
    b=read(name)
    stall='gap' in name
    compress='gzip' in name
    src=html
    assert b['sha256']==h(src) and b['sameFile'] and b['finished'] and not b.get('failure')
    assert b['scriptSha256']==h(base/('compressed.mjs' if name=='gap-gzip' else 'startup-bench.mjs'))
    assert b['setup']['serverGap']==({'afterBytes':114688,'delay':1100} if stall else None)
    assert b['setup']['encoding']==('gzip' if compress else 'identity')
    assert not b['control'] and not b['quick'] and b['setup']['repetitions']==5
    m={}
    for speed in ([20] if stall else [20,8]):
        data=[r for r in b['runs'] if r['profile']==speed]
        assert len(data)==10
        assert {(r['iteration'],r['warm']) for r in data}=={(i,t) for i in range(1,6) for t in (False,True)}
        cold=[r for r in data if not r['warm']]
        hot=[r for r in data if r['warm']]
        def cleared(r):
            limit=3000 if r['warm'] else 6000 if speed==20 else 12000
            return r['readyMs']<=limit and r['cookieSubmitMs']<=limit and r['firstActionWithinTarget'] and r['readyWithinTarget']
        for r in data:
            assert r['cacheHit']==r['warm'] and r['fetches']==int(not r['warm'])
            assert r['verified'] and r['noGate'] and r['noLab'] and r['skip'] and not r['issues']
            assert r['firstFeedbackMs']>0 and r['readyMs']<=r['clickMs']<=r['edgeMs']<=r['cookieSubmitMs']
            assert all(e['trusted'] for e in r['events'])
            if not r['warm']:
                assert r['doc']['decodedBodySize']==src.stat().st_size
                assert r['doc']['encodedBodySize']==(transfer['bytes'] if compress else src.stat().st_size)
        m[speed]=dict(cold=[t['cookieSubmitMs'] for t in cold],warm=[t['cookieSubmitMs'] for t in hot],
            download=[r['doc']['responseEnd'] for r in cold],medianReady=statistics.median(t['readyMs'] for t in cold),
            medianAfter=statistics.median(t['postDownloadMs'] for t in cold),medianDrag=statistics.median(t['cookieSubmitMs'] for t in cold),
            passCold=sum(bool(cleared(r)) for r in cold),passWarm=sum(bool(cleared(r)) for r in hot),
            latestPaint=max(r['firstFeedbackMs'] for r in data),slow=[dict(number=r['iteration'],warm=r['warm'],gaps=r['over50']) for r in data if r['over50']])
    assert len(b['restart'])==len(m) and all(i['trusted'] and i['closed'] and 0<i['eventToResetMs']<=1000 for i in b['restart'])
    measurements[name]=m
def success(k):return all(t['passCold']==5 and t['passWarm']==5 and t['latestPaint']<=1000 for t in measurements[k].values())
startup=all(success(k) for k in ('startup','gzip'))
arrival=record(f'arrival/{uid}/stream','stream.mjs',True)
a=count(arrival)
assert set(a)=={'wait','short','bad','reload'} and sum(a.values())==70
assert arrival['cases']['wait']['requests']==1
assert all(arrival['cases'][k]['requests']==2 for k in ('short','bad','reload'))
assert all('游戏文件不完整' in arrival['cases'][k]['error'] for k in ('short','bad'))
assert all(t['motion']=='none' for t in arrival['cases']['reload']['layouts'])
assert all(t['step']=='4' and t['lit']==4 and not t['ready'] and t['cover'] for c in arrival['cases'].values() for t in c['layouts'])
picture=record(f'sync/{uid}/compare','compare.mjs',True,'game')
assert picture['source']==v['source']
pairs=picture['pairs']
assert len(pairs)==12 and {(r['mode'],r['name']) for r in pairs}=={(m,n) for m in ('high','low') for n in ('village','bridge','study','train','evening','night')}
for r in pairs:
    assert r['equalCamera'] and r['light']==r['lightWas']
    for version,field in ((52,'previous'),(53,'digest')):
        assert picture['shots'][f"{r['mode']}-{version}-{r['name']}.png"]==r[field]
    diff=r['diff']
    assert (r['digest']==r['previous'])==(diff is None)
    assert diff and diff['centre']['area']<.0005 and diff['centre']['mean']<.01 and diff['centre']['pixels']>44000
    if r['name'] in ('study','night'):assert diff['area']>.05
pixels=dict(centralPeak=max(r['diff']['centre']['peak'] for r in pairs),centralMean=max(r['diff']['centre']['mean'] for r in pairs),samples=len(pairs),identical=sum(r['diff'] is None for r in pairs),
    peak=max([(r['diff'] or {}).get('peak',0) for r in pairs]),maxMean=max([(r['diff'] or {}).get('mean',0) for r in pairs]))
embed=count(record('embedded','QA/embedded.mjs'))
village=record(f'QA/{uid}/village','QA/village.mjs')
routes=count(village)
first=count(record(f'first/{uid}/first','first.mjs',True))
stamps=count(record(f'stamps/{uid}/stamps','stamps.mjs',True))
assert [sum(g.values()) for g in (embed,routes,first,stamps)]==[77,211,69,116]
assert village['unchanged'] and set(routes)=={'farm','road','mixed','rescue','requests','curios'}
for rule in ('farm','road','mixed'):
    a1=village['cases'][rule]
    assert a1['outcome']['eaten']==6 and a1['outcome']['seatMotion']==['eat']*6
    assert a1['restart']['tick']==0 and a1['restart']['night']<0
ff={}
incomplete={}
for p in sorted((out/'Firefox').glob('*/report.json')):
    r=json.loads(p.read_text('utf8'))
    if r['sha256']!=game:continue
    name=p.parent.name
    if not r['complete']:
        incomplete[name]=r.get('failure','not complete')[:120]
        continue
    assert not r.get('errors')
    if not name.startswith('chrome-'):assert r['source']=='extracted/index.html'
    ff[name]=len(r['checks'])
for mode,n in [('normal',23),('cold',12),('orbit',39),('chrome-road',17),('road',21)]:
    assert any(c.startswith(mode+'-') and val>=n for c,val in ff.items()),mode
live=record('live','live.mjs',True)
assert live['entry']=='extracted/index.html' and live['runner']==h(base/'live.py')
events={e['event']:e for e in live['steps']}
assert events['laid pencil']['bridge'] and events['seated']['seated'] and events['seated']['food']==events['seated']['plates']==6 and events['gift']['taken']>0
assert events['restart']['tick']<20 and not events['restart']['bridge'] and events['restart']['food']==0
mix=live['mix']
assert mix['reads']>=1000 and mix['signal']>50 and mix['peak']<1 and not mix['atOrAboveFullScale']
perf={}
for mode in ['pulse','radeon']:
    r=record(mode,'pulse.mjs')
    s=r['sets'][0]
    assert s['span']>=30000 and r['inputs']['pointermove']['draw']['count']>=400
    perf[mode]=dict(times=s['summary'],span=s['span'],input=r['inputs']['pointermove']['draw'],quality=r['quality'])
clip=record(f'opening/{uid}/opening','opening.mjs',True,'game')
assert len(clip['frames'])==600 and clip['unique']>400 and clip['marks']['desk-start']>clip['marks']['desk-ready']
assert clip['movie']==h(out/'opening'/uid/'letter.mp4')
album=read('unpacked')
preview=root/'空碟书房漫游-RC53.zip'
assert h(preview)==album['preview'] and album['movie']==clip['movie'] and album['game']==game
assert album['checks']['original']==album['checks']['extracted']==h(out/'gallery.json')
gallery=record('gallery','gallery.mjs')
assert h(out/'index.html')==gallery['page'] and len(gallery['corners'])==64 and len(gallery['movies'])==9 and len(gallery['checks'])==73
assert [(i,n) for i,n,_ in gallery['covers']]==[(i,n) for i in (1400,860,390,320) for n in (0,1,2,0)]
with ZipFile(preview) as z:
    assert (out/'glance'/uid/'cabinet.mp4').relative_to(root).as_posix() in z.namelist()
    for mode in ('day','night'):
        for i in range(8):
            assert (out/'focus'/uid/f'{mode}-{i}-front.jpg').relative_to(root).as_posix() in z.namelist()
    for shot in ring['shots']:
        assert (out/'orbit'/uid/shot).relative_to(root).as_posix() in z.namelist()
    for plate in ('child16.jpg','night6.jpg','road3076.jpg'):
        card=out/'cards'/uid/plate
        assert card.relative_to(root).as_posix() in z.namelist() and h(card)==cards['shots'][plate]
    assert z.testzip() is None and len(z.namelist())==216
    for p in z.namelist():assert z.read(p)==(root/p).read_bytes(),p
source=read('source')
with ZipFile(root/source['archive']) as z:
    assert z.testzip() is None and len(z.namelist())==source['files']
    for name in ['compare.mjs','build.mjs','proof.py','suite.py','focus.mjs','README.md','cabinet.css','cabinet.html','caption.css','source.py','portrait.inc','craft.inc','joinery.inc','swing.inc','prints.inc','glance.mjs','release.mjs']:
        assert z.read('SourceAssets/Production/Cabinet/'+name)==(base/name).read_bytes()
assert h(root/source['archive'])==source['sha256'] and source['rebuilt']==game and source['web']==web['sha256']
summary=dict(game=game,web=web['sha256'],preview=h(preview),source=source['sha256'],boot=measurements,
  localOnly=True,standardStartupTargetsMet=startup,stallIdentityMet=success('gap'),stallGzipMet=success('gap-gzip'),
  engine=inspection['engine'],orbit=len(ring['shots']),recovered=recovered,covers=len(gallery['covers']),arrival=a,pixels=pixels,embedded=embed,firefox=ff,firefoxAborted=incomplete,village=routes,first=first,stamps=stamps,
  perf=perf,live={k:e['sec'] for k,e in events.items()},mix={k:mix[k] for k in ('signal','reads','peak','gaps')},
  camera=dict(subjects=[t[0] for t in places],rows=len(faces['cases']),switches=len(gallery['corners']),maxOffset=max(r['error'] for r in faces['cases'].values()),freeWheelOffset=max(r['drift'] for r in faces['cases'].values()),release=release['checks'],movie=motion['movie'],unique=motion['unique'],maxGap=motion['maxAfterStart']),
  movie=clip['movie'],gallery=len(gallery['checks']),audit=h(base/'proof.py'),
  stillOpen=['Real players R4a and S1.1','Target devices','Host and outer iframe timing','Rights and event eligibility'])
(out/'verified.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),'utf8')
print(game,'standard:',startup,'additional stall:',success('gap'),'compressed stall:',success('gap-gzip'))
if not startup:raise SystemExit('Normal startup target not met')
if not success('gap') or not success('gap-gzip'):raise SystemExit('Additional transfer-stall challenge still open. See verified.json')
