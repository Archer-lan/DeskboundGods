"""Collect only evidence associated with the exact builds and verify the zipped player and preview."""
from pathlib import Path
from zipfile import ZipFile,ZIP_STORED,ZIP_DEFLATED
from tempfile import TemporaryDirectory
import hashlib,json
base=Path(__file__).resolve().parent
out=base.parents[2]/'Builds'
dest=out/'Production/Grace'
old=out/'Production/Wishlight'
h=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
get=lambda f:json.loads((dest/(f+'.json')).read_text('utf8'))
build=get('build')
g,b=build['sha256'],build['source']
a,r=g[:10],b[:10]
player=out/'神明的桌面-空碟-RC44.html'
assert g==h(player)==h(dest/'game.html')
assert b==h(old/'game.html') and build['bytes']<8388608
assert build['embedded']==get('../Wishlight/build')['embedded']
assert all(h(base/k)==d for k,d in build['parts'].items())
web,src=get('web'),get('source')
assert src['web']==web['sha256']==h(out/web['name']) and src['rebuilt']==g==web['game']
assert src['sha256']==h(out/src['archive'])
def check(name,script=None):
    d=get(name)
    assert d['sha256']==g and d['complete'] and not d.get('errors'),name
    if script:assert d['script']==h(base/script),name
    return d
proof={}
for name in ['keys','sweep','pins','walk','tour','arc','input','orbit','tilt','kitten','close','glide','dolly','film','signs','letters','homecoming','beat','first']:
    proof[name]=check(name+'/'+a+'/'+name,name+'.mjs')
test=check('QA/'+a+'/village','QA/village.mjs')
assert len(test['cases'])==6 and all(row['pass'] for row in test['cases'].values())
entry=check('embedded')
assert len(entry['cases'])==4
links=check('lineage','lineage.py')
assert len(links['tripo'])==47 and len(links['sound'])==15
assert links['archive']==web['sha256']
angles=0
for v in proof['sweep']['cases'].values():
    assert v['pass'] and len(v['angles'])==42 and all(t[2]==8 and not t[3] for t in v['angles'])
    angles+=len(v['angles'])
assert angles==210 and len(proof['pins']['cases'])==6
assert len(proof['keys']['turns'])==7 and len(proof['walk']['shots'])==55
assert sum(len(c['spots']) for c in proof['tour']['cases'].values())==32
arc=get('../Wishlight/arc/'+r+'/arc')
assert arc['sha256']==b and arc['complete']
n=0
for k,row in proof['arc']['cases'].items():
    assert row['pass'] and len(row['travel'])==8
    for u,v in zip(row['travel'],arc['cases'][k]['travel'],strict=True):
        assert u['label']==v['label'] and u['frames']==v['frames']
        n+=len(u['frames'])
assert n==1690
gallery=check('gallery','gallery.mjs')
assert gallery['page']==h(dest/'index.html') and len(gallery['checks'])==60
picks=set('pigment thread parcel kitten glass rabbit tea stars books case basket roll'.split())
assert sorted(gallery['details'])==sorted([w,key] for w in [1400,860,390,320] for key in picks)
assert len(gallery['live'])==3
heard=proof['letters']
assert set(heard['cases'])==set('day thread parcel low tiny calm cancel'.split())
oldLetters=get('letters/'+r+'/letters')
assert oldLetters['complete'] and oldLetters['sha256']==b and not oldLetters['errors'] and oldLetters['script']==heard['script']
assert set(oldLetters['cases'])=={'day','thread'}
for name,case in oldLetters['cases'].items():
    assert case['pass'] and case['waiting']['t']==1000 and '心愿' in case['waiting']['text']
    assert case['waiting']['f']==heard['cases'][name]['waiting']['f']
offline=check('live-wish','offline.mjs')
assert offline['back'] and offline['encore']==offline['note'] and '一口' in offline['note']
assert offline['clocks']==['no mark','no return']
intro=proof['first']
assert all(c['pass'] for c in intro['cases'].values())
startup=sum(len(c['checks']) for c in intro['cases'].values())
assert startup==69
now=proof['beat']
then=get('beat/'+r+'/beat')
assert then['complete'] and then['sha256']==b and not then['errors'] and then['script']==now['script']
assert now['cases'].keys()==then['cases'].keys() and len(now['cases'])==12
beats=[]
def span(values):
    return [min(values),max(values)]
for trial in [then,now]:
    vals=[]
    for name,part in trial['cases'].items():
        rows=part['rows']
        assert part['pass'] and len(rows)==165
        assert all(t['food']==0 and t['count']==1 and t['t']==part['start']+i and t['rep']==part['start'] for i,t in enumerate(rows,1))
        visible=[t for t in rows if '一口' in t['line'] and t['alpha']>.75]
        arrive=next(t['i'] for t in rows if t['act']=='dish' and (t['x']+1.2)**2+(t['z']+2.245)**2<.05**2)
        walk=sum(t['act']=='walk' for t in visible)
        together=sum(t['act']=='dish' and t['hands']>.67 for t in visible)
        assert walk==part['tense'] and together==part['shared'] and arrive==part['arrive']
        if trial is now:
            assert visible[0]['i']>=arrive and walk==0 and together>=23 and len(visible)>=50
            assert any(t['bow']>.89 for t in visible) and any(t['look']>.85 for t in visible)
            assert part['off']==part['occluded']==0 and rows[155]['zoom']>26
        vals.append([arrive,visible[0]['i'],len(visible),walk,together])
    beats.append(dict(zip(['arrive','caption','duration','walking','overlap'],[span(col) for col in zip(*vals)],strict=True)))
for name,case in heard['cases'].items():
    assert case['pass']
    if name=='cancel':
        assert 'cancel before arrival' in case['checks'] and 'story hints disabled' in case['checks'] and 'night illustration' in case['checks']
        continue
    assert case['waiting']['t']==1000 and '心愿' in case['waiting']['text']
    assert case['letter']['n']==case['waiting']['n'] and case['end']['n']==case['waiting']['n']+1
    assert len(case['trace'])==220 and case['end']['meal']==0
    assert all(v[0]==1001+i for i,v in enumerate(case['trace']))
    if name in ('thread','parcel'):
        assert case['end']['rep']>1020 and case['peak'][1]<5.2
    if name=='day':assert case['road']['pr']==5 and case['lamp']['pr']==6
home=proof['homecoming']['cases']['listen']
assert home['frames']==len(home['trace'])==400
assert home['trace'][56][8] and home['trace'][0][5]<0<home['trace'][-1][5]
assert abs(home['trace'][-1][1]-32)<.1
assert 74<home['bow']<home['key']<395
for i in [home['bow'],home['key']]:
    t=home['trace'][i]
    assert '一口' in t[9] and t[10]>.75 and t[7]=='dish' and t[11]>.89
assert home['trace'][home['bow']][12]>.9 and home['trace'][home['key']][13]>.87
for key in ('homecoming','letters','beat','first'):
    for fn,digest in proof[key]['shots'].items():assert h(dest/key/a/fn)==digest
assert sorted(gallery['movies'])==[[1280,720,12.8,'listen.mp4'],[1664,936,3.6,'day.mp4'],[1664,936,3.6,'night.mp4'],[1664,936,22,'turn.mp4']]
log=proof['orbit']
prior=get('../Wishlight/orbit/'+r+'/orbit')
assert log['cases']==prior['cases'] and prior['sha256']==b
perf={}
stalls=check('stalls/'+a+'/stalls','stalls.mjs')
first=get('stalls/'+r+'/stalls')
assert first['sha256']==b and first['script']==stalls['script'] and first['complete'] and not first['errors']
assert stalls['browser']==first['browser']
switches={}
for mode in ['night','day']:
    timings=[]
    for row in [first,stalls]:
        t=row['cases'][mode]
        assert not t['visible'] and t['count']>400
        assert [v['kind'] for v in t['events']]==['pinKey','pointerdown','Escape','Escape','pinKey','m','m','pinKey']
        assert t['gpu']==first['cases'][mode]['gpu']
        timings.append(round(t['max'],2))
    switches[mode]=timings
diag=check('stalls/'+a+'/probe-profile2-night','probe.mjs')
assert diag['cases']['night']['count']>400 and not diag['cases']['night']['visible']
for mode in ('pulse','radeon'):
    row=check(mode,'pulse.mjs')
    assert len(row['timeline'])==9 and row['inputs']['pointermove']['draw']['count']>400
    perf[mode]=dict(device=row['device'],quality=row['quality'],interval=row['sets'][0]['summary'],input=row['inputs']['pointermove']['draw'])
fx={}
for folder in sorted((dest/'Firefox').glob('*')):
    if folder.is_dir() and (folder/'report.json').exists():
        report=get('Firefox/'+folder.name+'/report')
        if report['sha256']==g:
            assert report['complete'] and not report['errors']
            fx[folder.name]=len(report['checks'])
assert any(k.startswith('orbit-') for k in fx) and any(k.startswith('road-') for k in fx)
tilt,kitty,close=map(proof.get,('tilt','kitten','close'))
assert len(tilt['cases'])==80 and len(tilt['shots'])==90
for key,cam in tilt['cases'].items():
    _,_,pitch,m=key.split('-')
    assert abs(cam['pitch']-int(pitch))<.01 and abs((cam['yaw']-45*int(m)+180)%360-180)<.01
assert set(kitty['cases'])=={'day','night','low','calm'} and len(kitty['shots'])==12
assert set(close['cases'])=={'day','night'} and len(close['shots'])==6
for name in ('walk','tilt','close','kitten'):
    for fn,digest in proof[name]['shots'].items():
        assert h(dest/name/a/fn)==digest
    if name in ('close','kitten'):
        for row in proof[name]['cases'].values():
            assert row['pass'] and row['hover'] and row['during']>max(row['before'],row['after'])+45
# Recompute the angular sweep and screen clearance directly from the samples.
sweep=proof['glide']
baseline=get('glide/'+r+'/glide')
assert baseline['complete'] and not baseline['errors'] and baseline['sha256']==b
assert baseline['script']==sweep['script'] and len(sweep['cases'])==12
stats=[]
for logbook in [baseline,sweep]:
    stepped=clipped=0
    minimum=solid=1
    scale=0
    for name in sweep['cases']:
        part=logbook['cases'][name]
        trace=part['trail']
        assert len(trace)==181
        assert all(abs((t['yaw']-i*2+540)%360-180)<.01 and abs(int(name.split('-')[-1])-t['pitch'])<.01 and not t['steps'] for i,t in enumerate(trace))
        z=[t['zoom'] for t in trace]
        scale=max(scale,max(z)/min(z))
        for t in trace[1:]:
            stepped+=1
            clipped+=t['actual']<0
            minimum=min(minimum,t['actual'])
            solid=min(solid,*t['edges'])
    stats.append(dict(steps=stepped,clipped=clipped,clearance=minimum,box=solid,maxRatio=scale))
assert stats[0]['steps']==stats[1]['steps']==2160 and stats[1]['maxRatio']<=1.000001
assert stats[0]==stats[1] and not stats[1]['clipped'] and stats[1]['box']>.03
assert baseline['cases']==sweep['cases']
contacts=proof['dolly']['cases']
assert len(contacts)==46
hints=proof['signs']['cases']
assert set(hints)==set(k for k in contacts if not k.endswith('-village'))
assert len(hints)==42
for k,row in hints.items():
    assert row['pass'] and not row['immediate'] and '滚轮推近' in row['text'] and row['box']['height']>0
    if k.endswith('-kitten'):assert '轻点摸摸' in row['text']
    assert k.split('-')[1] in picks
turns=details=board=0
for name,c in contacts.items():
    assert abs(c['back']['zoom']-c['start']['zoom'])<.002 and c['end']['zoom']<c['start']['zoom']
    assert max(abs(x) for x in c['back']['focus'].values())<.001
    if name.endswith('-village'):
        board+=1
        assert c['drift']<3
    else:
        details+=1
        assert c['drift']<.1
        if name.startswith('day-'):
            assert len(c['orbit'])==8 and all(v['d']<.01 and abs(v['c']['zoom']-c['end']['zoom'])<.01 for v in c['orbit'])
            turns+=8
assert details==42 and board==4 and turns==96
for book in ['glide','dolly','signs']:
    for name,digest in proof[book]['shots'].items():assert h(dest/book/a/name)==digest
movie=proof['film']['cases']['turn']
clip=dest/'film'/a/'turn.mp4'
traj=movie['trace']
assert movie['frames']==len(traj)==880 and movie['rate']==40 and h(clip)==movie['video']
steps=[(traj[i][0]-traj[i-1][0]+540)%360-180 for i in range(72,552)]
assert abs(sum(steps)-360)<.01 and min(steps)>=0 and max(steps)<1.51
assert all(abs(t[2]-traj[72][2])<.0001 for t in traj[72:552])
assert traj[631][2]<19.1 and traj[-1][7] is False and traj[-1][6]==1
# Each album entry uses two actual game frames, bundled for offline use.
wishMovie=dest/'homecoming'/a/'listen.mp4'
assert h(wishMovie)==home['video']
files=[dest/'index.html',player,out/web['name'],clip,wishMovie,dest/'homecoming'/a/'grace.jpg']
for mode,row in close['cases'].items():
    video=dest/'close'/a/(mode+'.mp4')
    assert h(video)==row['video'] and row['frames']==144 and row['zoomResidual']<1e-8
    files.append(video)
for key in sorted(picks):
    for kind in ['dolly','signs']:
        name='1280-day-'+key+'.jpg'
        assert name in proof[kind]['shots']
        files.append(dest/kind/a/name)
for folder,meal in [(dest/'orbit'/a,log)]:
    assert len(meal['shots'])==144
    for name,digest in meal['shots'].items():
        assert h(folder/name)==digest
        files.append(folder/name)
preview=out/'空碟书房漫游-RC44.zip'
with ZipFile(preview,'w',ZIP_DEFLATED) as z:
    for f in files:z.write(f,f.relative_to(out).as_posix(),compress_type=ZIP_STORED if f.suffix in ['.jpg','.zip'] else ZIP_DEFLATED)
with TemporaryDirectory(dir=out,prefix='Study-') as tmp,ZipFile(preview) as z:
    assert z.testzip() is None and len(z.namelist())==len(files)
    z.extractall(tmp)
    assert all(h(f)==h(Path(tmp)/f.relative_to(out)) for f in files)
result=dict(game=g,rc43To44MaxMs=switches,firstChecks=startup,beat20Hz=beats,hero=home['key'],letterChecks={k:len(c['checks']) for k,c in heard['cases'].items()},returnPeaks={k:c['peak'] for k,c in heard['cases'].items() if 'peak' in c},hover=len(hints),album=len(gallery['details']),live=gallery['live'],framing=stats,details=details,board=board,detailTurns=turns,tilt=len(tilt['cases']),cat=list(kitty['cases']),closeups=gallery['movies'],web=web['sha256'],source=src['sha256'],preview=h(preview),angles=angles,poses=n,orbit=len(log['shots']),
            firefox=fx,perf=perf,routeChecks={k:len(v['checks']) for k,v in test['cases'].items()},gallery=len(gallery['checks']),localOnly=True)
(dest/'verified.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),'utf8')
print(result)
