"""Verify RC60 binary identity, tests and limitations. Local measurements only."""
from pathlib import Path
import hashlib,gzip,json,statistics
from zipfile import ZipFile
from collections import Counter
root=Path(__file__).resolve().parents[3]/'Builds'
base=Path(__file__).resolve().parent
out=root/'Production/Wellspring'
def h(f):return hashlib.sha256(Path(f).read_bytes()).hexdigest()
def read(n):return json.loads((out/(n+'.json')).read_text('utf8'))
v=read('build')
game=v['sha256']
uid=game[:10]
html=root/'神明的桌面-空碟-RC60.html'
old=root/'神明的桌面-空碟-RC59.html'
# Check that normal play still uses the exact RC59 simulation and camera code.
from inspect_payload import unpack
past=unpack(old.read_bytes())[0]
now=unpack(html.read_bytes())[0]
for tag in [b'Af="RC59 ',b'DeskboundGods-RC59-']:
    assert past.count(tag)==1
    past=past.replace(tag,tag.replace(b'59',b'60'))
# Only the preparation order and the two version strings may change.
for before,after in [["let breathing=a4(n,a,e);","let breathing=s?.decor?.update\nif(breathing){\n n.background?.dispose();n.background=null\n n.add(...s.decor.layer.children)\n}else breathing=a4(n,a,e);"],["e.compile(n,t.camera);let d=Gg(t,l);d.prime(e),Wg.set(e,{lens:d,day:l})","e.compile(n,t.camera)\nconst layer=new st,update=a4(layer,l,t)\ne.compile(layer,t.camera,n)\nlet d=Gg(t,l);d.prime(e),Wg.set(e,{lens:d,day:l,decor:{layer,update}})"],["if(so.dataset.step===\"4\"){","let craftScene\nif(so.dataset.step===\"4\"){"],["Xg.get(e)?.queue(e,n,Nt.camera)","{\n  craftScene=Cv(n,h.paint,r,Nt)\n  Xg.get(e)?.queue(e,n,Nt.camera)\n  for(const program of e.info.programs){program.getUniforms();program.getAttributes()}\n }"],["T=Cv(n,h.paint,r,Nt,w)","T=craftScene??Cv(n,h.paint,r,Nt,w)"]]:
    token=before.encode()
    assert past.count(token)==1
    past=past.replace(token,after.encode())
assert past==now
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
assert v['embedded']==v['previous']==read('../Footlight/build')['embedded']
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
        assert row['name']==label and row['pass'] and row['tip']==label+' · 轻点走近 · C 看正面'
        assert row['caption']==label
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
words=record(f'words/{uid}/words','words.mjs',True)
assert len(words['checks'])==3 and words['onShelf']['visibility']=='hidden'
assert words['request']['visibility']=='visible' and words['request']['opacity']>.95
assert not words['request']['hidden'] and words['request']['fits'] and '一口能分给大家' in words['request']['text']
assert set(words['shots'])=={'spoken.jpg','from-book.jpg','action.jpg'}
motion=record(f'glance/{uid}/glance','glance.mjs',True,'game')
assert motion['movie']==h(out/'glance'/uid/'cabinet.mp4')
assert len(motion['frames'])==600 and motion['unique']>480
assert [s[0].split('　')[0] for s in motion['stops']]==['月相钟','观星图册','卷图','小沙漏','橘猫']
tour=read('build')['room']['tour']
assert tour==json.loads((base/'tour.json').read_text('utf8')) and len(tour)==len({p[1] for p in tour})==20
walk=record(f'walk/{uid}/walk','walk.mjs',True)
profiles={'day':(1280,720),'night':(1280,720),'low':(640,360),'calm':(390,740),'thin':(320,640),'wide':(1720,660)}
assert walk['cases'].keys()==profiles.keys()
offsets=[]
for profile,row in walk['cases'].items():
    w,hgt=profiles[profile]
    assert row['pass'] and (row['width'],row['height'])==(w,hgt) and len(row['checks'])==7
    assert len(row['items'])==20
    for i,(item,place) in enumerate(zip(row['items'],tour)):
        assert f'{profile}-{i}.jpg' in walk['shots']
        assert item['actual']==place[0] and item['visible'] and item['layout']==dict(within=True,safe=True,ok=True)
        assert item['offset']<.1 and abs(item['camera']['zoom']-place[4]/min(w/hgt,1))<.001
        assert abs(item['camera']['yaw']-place[5])<.001 and abs(item['camera']['pitch']-place[6])<.001
        offsets.append(item['offset'])
drifts=[];returns=[];tilts=[]
for light in ['day','night']:
    c=record(f'click/{uid}/{light}/click','click.mjs',True)
    assert len(c['cases'])==20 and c['night']==(light=='night')
    for i,p in enumerate(tour):
        row=c['cases'][str(i)]
        assert row['name']==row['arrived']==p[0] and row['pass'] and row['delta']<.001
        assert row['entry']['label']==p[0]+(' · 轻点摸摸' if p[0]=='橘猫' else ' · 轻点走近')+' · C 看正面'
        if i==0:assert row['doubleKept'] and row['dragIgnored']
        if p[0]=='橘猫':assert row['pet']
        returns.append(row['delta'])
for mode in ['day-all','day-atlas','night-atlas']:
    rot=record(f'turning/{uid}/{mode}/turning','turning.mjs',True)
    assert rot['offScreen']==0 and rot['night']==mode.startswith('night')
    assert len(rot['shots'])==(136 if mode=='day-all' else 35)
    for row in rot['cases'].values():
        assert row['inputDelta']==0
        for t in row['frames']:
            assert t['visible'] and t['drift']<.01
            drifts.append(t['drift'])
    if rot['atlas']:
        angles={t['label']:t['pitch'] for t in rot['cases']['1']['frames']}
        assert abs(angles['low90']-58)<.01 and abs(angles['low-90']-48)<.01
        tilts.append([angles['low90'],angles['low-90']])
hand=record(f'handoff/{uid}/handoff','handoff.mjs',True)
assert hand['cases'].keys()=={'mid','key','wish','calm'}
for k,t in hand['cases'].items():
    assert t['pass'] and t['visibility']=='visible' and t['start']['focus']==('moving' if k=='mid' else 'view')
    assert not t['home']['focus'] and t['home']['zoom']==32 and abs(t['home']['yaw'])<.01
    assert not t['home']['bridge'] and t['end']['bridge']
    if k=='wish':assert t['bow']['bow']>.88 and not t['bow']['focus']
paths=record(f'paths/{uid}/paths','paths.mjs',True)
assert set(paths['shots'])=={f'{i}.jpg' for i in range(4*len(tour))}
assert len(paths['cases'])==len(tour)
for i,place in enumerate(tour):
    path=paths['cases'][str(i)]
    assert path['from']==place[0] and path['to']==tour[(i+1)%len(tour)][0]
    assert len(path['steps'])>8 and path['steps'][0][-1]=='moving' and path['steps'][-1][-1]=='view'
studies=dict(transitions=len(paths['cases']),samples=len(paths['shots']),words=words['checks'],items=[t[0] for t in tour],framing=len(offsets),maxOffset=max(offsets),turning=len(drifts),maxDrift=max(drifts),sideViews=tilts,entries=len(returns),returnError=max(returns),handoffs=list(hand['cases']))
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
arrivalCounts=count(arrival)
assert set(arrivalCounts)=={'wait','short','bad','reload'} and sum(arrivalCounts.values())==70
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
    for version,field in ((59,'previous'),(60,'digest')):
        assert picture['shots'][f"{r['mode']}-{version}-{r['name']}.png"]==r[field]
    diff=r['diff']
    assert (r['digest']==r['previous'])==(diff is None)
    # The title treatment must preserve gameplay across the entire frame.
    if diff:
        assert diff['centre']['area']<.0005 and diff['centre']['mean']<.01 and diff['centre']['pixels']>44000
        assert diff['centre']['peak']<=1 and diff['peak']<=8 and diff['mean']<.01
control=read(f'control/{uid}/compare')
assert control['script']==h(base/'control.mjs') and control['source']==control['game']==v['source']
assert control['complete'] and not control['errors'] and len(control['pairs'])==12
for file,digest in control['shots'].items():assert h(out/'control'/uid/file)==digest
for r in control['pairs']:
    assert r['equalCamera'] and r['light']==r['lightWas']
    assert not r['diff'] or (r['diff']['centre']['peak']<=1 and r['diff']['peak']<=8 and r['diff']['mean']<.01)
pixels=dict(centerExact=all(not r['diff'] or r['diff']['centre']['peak']==0 for r in pairs),samples=len(pairs),identical=sum(r['diff'] is None for r in pairs),
    peak=max((r['diff'] or {}).get('peak',0) for r in pairs),center=max(r['diff']['centre']['peak'] if r['diff'] else 0 for r in pairs),
    maxMean=max((r['diff'] or {}).get('mean',0) for r in pairs),controlPeak=max((r['diff'] or {}).get('peak',0) for r in control['pairs']))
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
    tourSet=r['tour']
    assert tourSet['stops']==studies['items']
    window=s['intervals'][tourSet['from']:tourSet['to']-1]
    assert len(window)==tourSet['summary']['count']>500 and max(window)==tourSet['summary']['max']
    assert tourSet['slow']==[i for i in window if i>50]
    perf[mode]=dict(device=r['device'],room=tourSet['summary'],gaps=tourSet['slow'],times=s['summary'],span=s['span'],input=r['inputs']['pointermove']['draw'],quality=r['quality'])
repeats={}
for mode,suffix in [('pulse',''),('radeon','-amd')]:
    r=record(f'repeat-{uid}{suffix}','repeat.mjs')
    assert r['route']==studies['items'] and len(r['sets'])==2
    assert r['device']==perf[mode]['device'] and r['quality']==perf[mode]['quality']
    trials=[]
    for i,s in enumerate(r['sets']):
        rows=s['rows']
        assert s['pass']==i+1 and [t['label'] for t in rows]==studies['items']+['返回']
        assert all(t['summary']['count']>0 and t['view']>0 for t in rows)
        assert len(s['transitions'])>=42 and s['summary']['count']>=500
        trials.append(dict(sequence=s['pass'],spanMs=s['spanMs'],full=s['summary'],parcel=rows[12]['summary']['max'],back=rows[20]['summary']['max'],gaps=[[t['label'],g['ms']] for t in rows for g in t['gaps'] if g['ms']>50]))
    repeats[mode]=trials
# Physical-button repeats, not direct calls into the game. Test both sides of the guard.
greeting=record(f'greeting/{uid}/greeting','greeting.mjs',True)
rows=greeting['checks']
assert len(rows)==11 and all(t['pass'] and not t['s']['lab'] for t in rows)
oldId=v['source'][:10]
for report in (greeting,):
    for i,name in enumerate(['begin','home']):
        a,b=report['checks'][i]['s']['down'][-2:]
        assert (a[0],b[0])==(name,'desk') and b[2:]==a[2:] and 0<b[1]-a[1]<=310
edge=record(f'boundary/{uid}/boundary','boundary.mjs')
assert len(edge['checks'])==13 and all(t['pass'] and not t['s']['lab'] for t in edge['checks'])
studies['greeting']=dict(passed=len(rows),bounds=len(edge['checks']))
start=record(f'opening-tests/{uid}/final','firstframe.mjs',False,'game')
oldStart=read(f'../Footlight/opening-tests/{oldId}/final')
assert oldStart['game']==v['source'] and oldStart['script']==h(base/'../Footlight/firstframe.mjs') and oldStart['complete'] and not oldStart['errors']
starts={}
for label,t in [('before',oldStart),('now',start)]:
    assert not t['record'] and len(t['tests'])==t['runs']==12
    for i,u in enumerate(t['tests']):
        assert u['i']==i and u['n']>=25 and u['button']==['whole','begin'][i%2] and u['fhd']==(i%4<2)
        assert u['first']>0 and u['toStart']>=0
    group={}
    for button in ('whole','begin'):
        trials=[u for u in t['tests'] if u['button']==button]
        group[button]=dict(first=max(u['first'] for u in trials),gap=max(u['max'][1] for u in trials),submitGap=max(u['post'][2] for u in trials),count=len(trials),over50=sum(u['max'][1]>50 for u in trials),slowSubmit=sum(u['post'][2]>50 for u in trials))
    starts[label]=group
studies['opening']=starts
# Window changes and button locations.
reflow=record(f'reflow/{uid}/reflow','reflow.mjs',True)
sizes=count(reflow)
assert sizes=={'default':50,'calm':50}
for row in reflow['cases'].values():
    scenes={s['label']:s for s in row['scenes']}
    assert scenes['clock']['buttons']==scenes['parcel']['buttons']
    assert scenes['hourglass']['name']=='小沙漏'
    assert scenes['midflight']['width']==320 and scenes['midflight']['name']=='小沙漏'
    assert abs(scenes['resized-1']['zoom']-28)<.001 and scenes['resized-1']['name']=='卷图'
    assert scenes['resized-2']['width']==390
studies['reflow']=sizes
threeRuns={}
for mode,suffix in [('pulse',''),('radeon','-amd')]:
    r=record(f'onset-{uid}{suffix}','onset.mjs')
    assert r['route']==studies['items'] and len(r['sets'])==1
    assert r['device']==perf[mode]['device'] and r['quality']==perf[mode]['quality']
    power=r['sets'][0]
    assert [n['name'] for n in power['onsets']]==r['route']+['返回']
    assert all(0<=t['adopted']<=t['draw']+.02 for t in power['onsets'])
    assert power['delay']['count']==21 and max(n['draw'] for n in power['onsets'])==power['delay']['max']
    windows=[perf[mode]['room'],repeats[mode][0]['full'],power['summary']]
    # No artificial frame capping. Enforce both median and P95 within each run.
    limits=(17.5,20) if mode=='pulse' else (33.5,36)
    r0=read(mode)
    begin=r0['tour']['from']
    finish=r0['tour']['to']-1
    spans=[round(sum(r0['sets'][0]['intervals'][begin:finish]),1),repeats[mode][0]['spanMs'],power['spanMs']]
    assert min(spans)>=30000
    summary=dict(windows=windows,spans=spans,delay=power['delay'],within=all(q['median']<=limits[0] and q['p95']<=limits[1] for q in windows))
    rows=[row for row in power['rows']]
    summary['additionalGaps']=[[row['label'],g['ms']] for row in rows for g in row['gaps'] if g['ms']>50]
    summary['over50']=sum(len(g) for g in [perf[mode]['gaps'],repeats[mode][0]['gaps'],summary['additionalGaps']])
    summary['worst']=max(w['max'] for w in windows)
    threeRuns[mode]=summary
# A first trip starts on V. Per-object click rows exclude the move to the overview.
# Distinguish a count from a lower bound when the original probe retained only the maximum.
for mode,suffix in [('pulse',''),('radeon','-amd')]:
    summary=threeRuns[mode]
    observed=summary.pop('over50')
    overview=[]
    for method in ('repeat','onset'):
        trial=read(f'{method}-{uid}{suffix}')['sets'][0]
        largest=trial['summary']['max']
        rows=trial['rows']
        maxAfter=max(c['summary']['max'] for c in rows)
        before=trial['summary']['count']-sum(c['summary']['count'] for c in rows)
        assert before>0 and largest>=maxAfter
        extra=largest>50 and largest>maxAfter
        observed+=int(extra)
        overview.append(dict(method=method,intervals=before,maxAfter=maxAfter,whole=largest,
            unassignedPeak=largest if largest>maxAfter else None,extraSlowDetected=extra))
    summary['over50Minimum']=observed
    summary['overview']=overview
entry=record('entrance','entrance.mjs')
assert entry['previous']==v['source']
assert [r['game'] for r in entry['cases']]==[[v['source'],game][k] for k in [0,1,1,0,1,0,0,1]]
scans=[]
for r in entry['cases']:
    assert not r['errors'] and r['device']==perf['pulse']['device'] and r['quality']=='true'
    assert r['key']-r['start']>6000
    f=r['frames']
    assert len(f)>300
    scans.append(dict(game=r['game']))
    for field,control,duration in [('arrival','start',1350),('overview','key',float('inf'))]:
        # Probe saves frame timestamps rounded to 0.01 ms. Compare strictly interior samples.
        samples=[(b[0]-a[0],b[1]-a[1]) for a,b in zip(f,f[1:]) if .011<b[2]-r[control]<duration-.011]
        assert len(samples)>=44
        for i,k in enumerate(('frame','submit')):
            stats=r[field][k]
            assert len(samples)<=stats['count']<=len(samples)+2
            assert max(pair[i] for pair in samples)<=stats['max']+.011
            if len(samples)==stats['count']:assert abs(max(pair[i] for pair in samples)-stats['max'])<.011
        scans[-1][field]=[r[field]['frame']['max'],r[field]['submit']['max']]
studies['entrySamples']=scans
curtain=record(f'curtain/{uid}/curtain','curtain.mjs',True)
assert count(curtain)=={'pointer':6,'key':5,'desk':6,'quiet':6,'small':6,'wide':5,'portrait':4,'thin':4}
assert len(curtain['shots'])==26 and {x['mode'] for x in curtain['cases'].values()}=={'mouse','key','touch'}
for c in curtain['cases'].values():
    after=c['after']
    assert after['clicks']==[c['goal']] and after['starts']==1 and after['focus']=='desk'
    assert not after['lab'] and not after['paused']
    if c['quiet'] or c['goal']=='whole':assert not after['film']
    else:assert len(after['film'])>=4 and all(f[2] for f in after['film']) and any(.1<f[1]<.9 for f in after['film'])
    if c['mode']=='key':
        assert c['tabs'][-1]==c['goal'] and c['focus']['focused'] and c['focus']['outline']!='none'
    if c['mode']=='mouse':
        assert c['hover']['filter']==c['press']['filter']=='none' and c['hover']['light']>.96 and c['press']['light']<.01
studies['curtain']=count(curtain)
dwell=record('dwell','dwell.mjs')
assert dwell['previous']==v['source'] and len(dwell['cases'])==8
assert len(set((c['browser'],c['device'],c['quality']) for c in dwell['cases']))==1
numbers=[]
for i,c in enumerate(dwell['cases']):
    assert not c['errors'] and c['quality']=='true' and c['game']==[v['source'],game][[0,1,1,0,1,0,0,1][i]]
    assert tuple(c['viewport'][k] for k in ('width','height'))==((1920,1080) if i%4<2 else (1280,720))
    assert [e['kind'] for e in c['events']]==['pointermove','pointerdown','pointerup']
    hover,down,up=[r['at'] for r in c['events']]
    assert down-hover>=400 and up-down>=150 and c['started']>=up
    sample=dict(game=c['game'],width=c['viewport']['width'])
    f=c['frames']
    for field,start,stop in [('hover',hover,down),('press',down,up),('release',up,up+1350)]:
        interior=[(p,q) for p,q in zip(f,f[1:]) if start+.011<q[2]<stop-.011]
        assert len(interior)>=(20 if field=='release' else 2 if field=='hover' else 1)
        for axis,kind in enumerate(('frame','submit')):
            dist=c[field][kind]
            high=max(q[axis]-p[axis] for p,q in interior)
            assert len(interior)<=dist['count']<=len(interior)+2 and high<=dist['max']+.011
            if len(interior)==dist['count']:assert abs(high-dist['max'])<.011
        sample[field]=[c[field]['frame']['max'],c[field]['submit']['max']]
    numbers.append(sample)
studies['dwell']=numbers

# Retain the expanded centre crop in addition to the full frame.
from PIL import Image,ImageChops,ImageStat
coverage=[]
for row in pairs:
    pair=[out/'sync'/uid/f"{row['mode']}-{ver}-{row['name']}.png" for ver in (59,60)]
    previousScene,currentScene=[Image.open(f).convert('RGB') for f in pair]
    assert previousScene.size==currentScene.size
    width,height=previousScene.size
    change=ImageChops.difference(previousScene,currentScene)
    half=change.crop((width//4,height//4,3*width//4,3*height//4))
    peak=max(hi for lo,hi in half.getextrema())
    mean=statistics.mean(ImageStat.Stat(half).mean)
    assert peak<=8 and mean<.01
    region=change.point([int(n>8)*255 for n in range(256)]*3).getbbox()
    assert not region
    coverage.append(dict(scene=row['name'],quality=row['mode'],centreHalfPeak=peak,centreHalfMean=mean,largeBox=region))
studies['preserved']=coverage
passage=record(f'passage/{uid}/passage','passage.mjs',True)
assert len(passage['shots'])==24 and len(passage['cases'])==6
studies['passage']=[]
for mode in ['day','night']:
    for route in ['file','old','stream']:
        q=passage['cases'][route+'-'+mode]
        assert q['complete'] and q['game']==(v['source'] if route=='old' else game)
        if route!='file':
            assert q['early']['phase']=='model' and q['held']['phase']=='render' and q['held']['step']=='4'
            assert all(t['busy'] and t['inert'] and not t['playing'] and t['marks']==[0,0,0] for t in (q['early'],q['held']))
        assert q['poses']==passage['cases']['file-'+mode]['poses'] and len(q['poses'])==4
        for k,pose in enumerate(q['poses']):
            assert bool(pose['on'])==(mode=='day')
            assert abs(pose['yaw']-[45,135,-135,-45][k])<.02
            if route=='stream':continue
            left,right=[Image.open(out/'passage'/uid/f'{tag}-{mode}-{k}.png').convert('RGB') for tag in [route,'stream']]
            assert left.size==right.size==(1280,720)
            diff=ImageChops.difference(left,right)
            peak=max(b for a,b in diff.getextrema())
            avg=statistics.mean(ImageStat.Stat(diff).mean)
            assert peak<=8 and avg<.01,(mode,route,k,peak,avg)
            studies['passage'].append(dict(route=route,mode=mode,view=k,peak=peak,average=avg))
assert len(studies['passage'])==16
bays=record(f'bays/{uid}/bays','bays.mjs',True)
prior=read(f'bays/{oldId}/bays')
assert prior['sha256']==v['source'] and prior['complete'] and not prior['errors'] and prior['script']==bays['script']
assert len(prior['shots'])==len(bays['shots'])==32
for f,sha in prior['shots'].items():assert h(out/'bays'/oldId/f)==sha
for mode in ['day','night']:
    poses=bays['cases'][mode]
    assert poses==prior['cases'][mode] and len(poses)==16
    assert len({frame['input'] for frame in poses})==1 and all(frame['day']==(mode=='day') for frame in poses)
    assert {round(frame['yaw']) for frame in poses}>={-135,-90,-45,0,45,90,135}
    assert min(round(frame['pitch']) for frame in poses)==28 and max(round(frame['pitch']) for frame in poses)==78
gear=record(f'clock/{uid}/clock','clock.mjs',True)
assert len(gear['shots'])==8 and set(gear['cases'])=={'turn','calm'}
for mode,case in gear['cases'].items():
    frames=case['frames']
    assert len(frames)==4
    for i,frame in enumerate(frames[1:]):
        assert frame['tick']==frames[0]['tick']+10*(i+1)
        values=[s['changed'] for s in frame['diff']]
        assert values[2]<=8 and (min(values[:2])>=220 if mode=='turn' else max(values[:2])<=8)
nightBack=record(f'turning/{uid}/night-all/turning','turning.mjs',True)
assert nightBack['offScreen']==0 and nightBack['maximumDrift']<1.5 and len(nightBack['shots'])==136
studies['solstice']=dict(angles=32,backs=len(nightBack['shots']),clock={k:[x['diff'] for x in case['frames']] for k,case in gear['cases'].items()})
sustained=read('sustained')
assert sustained['sha256']==game and sustained['probeSha256']==h(base/'sustained.mjs')
assert sustained['finished'] and not sustained.get('failure') and len(sustained['runs'])==3
for x in sustained['runs']:
    assert x['durationMs']>=30000 and len(x['gestures'])==9 and not x['interruptions']
    assert all(g['pixelError']<.2 and abs(g['endErrorX'])<.2 and g['endReached'] and 25.8<=g['rise']<=102.2 and 25.8<=g['endRise']<=102.2 for g in x['gestures'])
    assert abs(x['simulation']['savedMinusReconstructed'])<=1
motionStats=dict(tours=threeRuns,sustained=sustained['aggregate'],ticks=[x['simulation'] for x in sustained['runs']])
clip=record(f'opening/{uid}/opening','opening.mjs',True,'game')
assert len(clip['frames'])==600 and clip['unique']>400 and clip['marks']['desk-start']>clip['marks']['desk-ready']
assert clip['movie']==h(out/'opening'/uid/'letter.mp4')
album=read('unpacked')
preview=root/'空碟书房漫游-RC60.zip'
assert h(preview)==album['preview'] and album['movie']==clip['movie'] and album['game']==game
assert album['checks']['original']==album['checks']['extracted']==h(out/'gallery.json')
gallery=record('gallery','gallery.mjs')
assert h(out/'index.html')==gallery['page'] and len(gallery['corners'])==160 and len(gallery['movies'])==9 and len(gallery['checks'])==73
assert [(i,n) for i,n,_ in gallery['covers']]==[(i,n) for i in (1400,860,390,320) for n in (0,1,2,0)]
for width in (1400,860,390,320):
    for light in ('day','night'):
        assert [label for w,k,label in gallery['corners'] if w==width and k==light]==studies['items']
with ZipFile(preview) as z:
    assert (out/'glance'/uid/'cabinet.mp4').relative_to(root).as_posix() in z.namelist()
    for mode in ('day','night'):
        for i in range(20):
            still=f'{mode}-{i}-print.jpg'
            assert (out/'walk'/uid/still).relative_to(root).as_posix() in z.namelist()
            assert h(out/'walk'/uid/still)==walk['shots'][still]
    for shot in ring['shots']:
        assert (out/'orbit'/uid/shot).relative_to(root).as_posix() in z.namelist()
    for plate in ('child16.jpg','night6.jpg','road3076.jpg'):
        card=out/'cards'/uid/plate
        assert card.relative_to(root).as_posix() in z.namelist() and h(card)==cards['shots'][plate]
    assert z.testzip() is None and len(z.namelist())==240
    for p in z.namelist():assert z.read(p)==(root/p).read_bytes(),p
source=read('source')
with ZipFile(root/source['archive']) as z:
    assert z.testzip() is None and len(z.namelist())==source['files']
    for name in ["build.mjs","tour.json","subjects.json","suite.py","proof.py","source.py","README.md","passage.mjs"]:
        assert z.read('SourceAssets/Production/Wellspring/'+name)==(base/name).read_bytes()
assert h(root/source['archive'])==source['sha256'] and source['rebuilt']==game and source['web']==web['sha256']
summary=dict(game=game,web=web['sha256'],preview=h(preview),source=source['sha256'],boot=measurements,
  localOnly=True,standardStartupTargetsMet=startup,stallIdentityMet=success('gap'),stallGzipMet=success('gap-gzip'),
  study=studies,engine=inspection['engine'],orbit=len(ring['shots']),recovered=recovered,covers=len(gallery['covers']),arrival=arrivalCounts,pixels=pixels,embedded=embed,firefox=ff,firefoxAborted=incomplete,village=routes,first=first,stamps=stamps,
  performance=motionStats,perf=perf,repeats=repeats,live={k:e['sec'] for k,e in events.items()},mix={k:mix[k] for k in ('signal','reads','peak','gaps')},
  camera=dict(subjects=[t[0] for t in places],rows=len(faces['cases']),switches=len(gallery['corners']),maxOffset=max(r['error'] for r in faces['cases'].values()),freeWheelOffset=max(r['drift'] for r in faces['cases'].values()),release=release['checks'],movie=motion['movie'],unique=motion['unique'],maxGap=motion['maxAfterStart']),
  movie=clip['movie'],gallery=len(gallery['checks']),audit=h(base/'proof.py'),
  stillOpen=['Real players R4a and S1.1','Target devices','Host and outer iframe timing','Rights and event eligibility'])
(out/'verified.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),'utf8')
print(game,'standard:',startup,'additional stall:',success('gap'),'compressed stall:',success('gap-gzip'))
if not startup:raise SystemExit('Normal startup target not met')
if not success('gap') or not success('gap-gzip'):raise SystemExit('Additional transfer-stall challenge still open. See verified.json')
