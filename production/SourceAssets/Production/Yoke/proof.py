"""Collect only evidence associated with the exact builds and verify the zipped player and preview."""
from pathlib import Path
from zipfile import ZipFile,ZIP_STORED,ZIP_DEFLATED
from tempfile import TemporaryDirectory
import hashlib,json
base=Path(__file__).resolve().parent
out=base.parents[2]/'Builds'
dest=out/'Production/Yoke'
old=out/'Production/Spool'
h=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
get=lambda f:json.loads((dest/(f+'.json')).read_text('utf8'))
build=get('build')
g,b=build['sha256'],build['source']
a,r=g[:10],b[:10]
player=out/'神明的桌面-空碟-RC49.html'
assert g==h(player)==h(dest/'game.html')
assert b==h(old/'game.html') and build['bytes']<8388608
assert build['previous']==get('../Spool/build')['embedded']
assert build['embedded']==build['previous']
assert build['headroom']==8388608-build['bytes']>=490000
assert len(get('../Spool/build')['models'])==48 and all(v['after']<=v['before'] for v in get('../Spool/build')['models'].values())
assert all(h(base/k)==d for k,d in build['parts'].items())
web,src=get('web'),get('source')
assert src['web']==web['sha256']==h(out/web['name']) and src['rebuilt']==g==web['game']
assert src['sha256']==h(out/src['archive'])
def check(name,script=None):
    d=get(name)
    assert d['sha256']==g and d['complete'] and not d.get('errors'),name
    if script:assert d['script']==h(base/script),name
    return d
# Compare the packed bytes against the runtime inputs captured on both browser paths.
digests=sorted(m['source'] for m in get('../Spool/build')['models'].values())
rec=check('receipts/'+a+'/receipts','receipts.mjs')
for case in ['normal','fallback','retry']:
    c=rec['cases'][case]
    assert c['pass'] and c['prefixOnly']==48 and c['digests']==digests
assert '浏览器需要更新' in rec['cases']['retry']['message']
assert rec['cases']['incomplete']['pass'] and '游戏文件不完整' in rec['cases']['incomplete']['message']
assert len(rec['shots'])==5
for filename,digest in rec['shots'].items():
    assert h(dest/'receipts'/a/filename)==digest
from PIL import Image,ImageChops
def panelCheck(path):
    row=get('panelTest/'+path+'/panelTest')
    assert row['complete'] and not row['errors'] and row['script']==h(base/'panelTest.mjs')
    assert row['sha256']==(g if path==a else h(dest/'trials'/path/'game.html'))
    assert row['info']['t']==2941
    for frame,digest in row['shots'].items():
        assert h(dest/'panelTest'/path/frame)==digest
    with Image.open(dest/'panelTest'/path/'filled.png') as x,Image.open(dest/'panelTest'/path/'test.png') as y:
        hist=ImageChops.difference(x,y).crop((600,557,740,596)).histogram()
        return (max(i%256 for i,v in enumerate(hist) if v),sum(v for i,v in enumerate(hist) if i%256>=4))
panel={'trial':panelCheck('a0e507d5cd'),'current':panelCheck(a)}
assert panel['trial'][1]>500 and panel['current'][1]<30
# Audit real skinned samples in the vehicle's reference frame. A small
# compression is expected on the pad. This proxy measures the octagonal
# shaft as a round cylinder. It is not a general mesh penetration test.
def pair(key):
    def read(which):
        d=get(key+'/'+which[:10]+'/'+key)
        assert d['sha256']==which and d['script']==h(base/(key+'.mjs'))
        assert d['complete'] and not d['errors'] and d['checks']
        for filename,hash_ in d['shots'].items():
            assert h(dest/key/which[:10]/filename)==hash_
        return d
    return read(b),read(g)
grips={}
for key,person,count in [('measure','driver',610),('relay','farmer',563)]:
    before,after=pair(key)
    if key=='relay':
        assert before['trace']==after['trace'] and len(after['trace'])==1056
        assert after['trace'][0]['id']=='driver' and after['trace'][-1]['id']=='farmer'
    else:
        left=[q for q in before['rows'] if q['motion']!='push']
        right=[q for q in after['rows'] if q['motion']!='push']
        assert len(left)==265 and left==right
    stats=[]
    for sample in (before,after):
        rows=[q for q in sample['rows'] if q['motion']=='push']
        assert len(rows)==count and all(q['actor']==person for q in rows)
        assert {q['delta'] for q in rows}>={0,.04,-.04} and {q['food'] for q in rows}=={0,6}
        hands=[hand for q in rows for hand in q['hands']]
        assert len(hands)==2*count and min(hand['n'] for hand in hands)>160
        pads=[hand['gap'] for hand in hands]
        stats.append(dict(samples=count,worst=-min(pads),closest=min(h['close'] for h in hands),
                          deep=sum(h['under'] for h in hands),maxGap=max(pads)))
        if sample is after:
            assert -.004<=min(pads)<=max(pads)<0
            assert all(h['under']==0 and h['close']>6 for h in hands)
            assert all(abs(hand['wrist'][2]-(.185 if i else -.185))<.0001
                       for t in rows for i,hand in enumerate(t['hands']))
    for u,v in zip(before['rows'],after['rows'],strict=True):
        assert all(u[k]==v[k] for k in ['actor','motion','phase','food','t','base','delta','height'])
    assert stats[1]['worst']<stats[0]['worst']*.13
    grips[person]=stats
before,after=pair('frame')
assert set(before['cases'])==set(after['cases'])=={'day','low','portrait','square','calm'}
compose={}
for mode,trial in after['cases'].items():
    ctrl=before['cases'][mode]
    assert trial['pass'] and ctrl['pass'] and len(trial['rows'])==805 and len(trial['turns'])==36
    for name in ['rows','turns']:
        for u,v in zip(ctrl[name],trial[name],strict=True):
            assert all(u[k]==v[k] for k in ['t','input','angle','motion','phase','food','cartYaw','cartAt','follow','pitch','yaw'])
            assert v['follow']=='driver' and abs(v['face'][0])<.58 and abs(v['face'][1])<.54
            assert max(map(abs,v['box']))<=.85
    assert len({round(t['yaw']) for t in trial['turns']})==36
    def bounds(run):
        moves=[r for r in run['rows'] if r['motion']=='push']
        assert len(moves)==610
        return dict(n=len(moves),cut=sum(r['edge']>1 for r in moves),peak=max(r['edge'] for r in moves),
                    turnCut=sum(t['edge']>1 for t in run['turns']),turnPeak=max(t['edge'] for t in run['turns']))
    compose[mode]=[bounds(ctrl),bounds(trial)]
    assert compose[mode][0]['cut'] and not compose[mode][1]['cut'] and not compose[mode][1]['turnCut']
# Keep the original boot protocol. The asset stream matches RC48.
launch={}
for key,name,digest in [('RC48','../Spool/startup',b),('RC49','startup',g)]:
    report=get(name)
    assert report['sha256']==digest and report['scriptSha256']==h((base if digest==g else base.parent/'Spool')/'startup-bench.mjs')
    assert report['sameFile'] and report['finished'] and not report['quick'] and not report.get('failure')
    assert len(report['runs'])==20 and all(t['verified'] and not t['issues'] and t['cacheHit']==t['warm'] and t['noLab'] and t['noGate'] for t in report['runs'])
    assert {q['mbit'] for q in report['summary']}=={20,8}
    launch[key]={}
    for q in report['summary']:
        rows=launch[key][q['mbit']]={}
        for phase in ['warm','cold']:
            row=q[phase]
            assert row['n']==row['verified']==5
            rows[phase]={k:row[k] for k in ['passReady','passAction','ready','firstAction','edgeToCookie']}
            assert row['passReady']==row['passAction']==5,(phase,q['mbit'],row)
grain=check('grain/'+a+'/grain','grain.mjs')
haulMovie=dest/'grain'/a/'grain.mp4'
assert h(haulMovie)==grain['video'] and len(grain['trace'])==540
for name,digest in grain['shots'].items():
    assert h(dest/'grain'/a/name)==digest
assert grain['trace'][0][1]=='load' and grain['trace'][-1][1:3]==['back',6]
assert all(t[3]=='driver' and t[6]==grain['trace'][0][6] and not t[11] for t in grain['trace'])
proof={}
for name in ['keys','sweep','pins','walk','tour','arc','input','orbit','tilt','kitten','close','glide','dolly','film','signs','letters','homecoming','beat','first','stamps','stargaze','paths','gesture','tracking','portage','butterfly','booklet','desk']:
    proof[name]=check(name+'/'+a+'/'+name,name+'.mjs')
guide=proof['booklet']
for mode,expected in [('day',90),('calm',32)]:
    case=guide['cases'][mode]
    assert case['pass'] and len(case['checks'])==expected
    for size,panels in case['index'].items():
        assert len(panels)==3 and all(t['fit'] and t['safe'] and not t['body'][0] for t in panels)
    trace=case['views']
    assert trace['empty']['on']==trace['reset']['on']==[]
    assert trace['part']['on']==[1,4,6] and '画家的脚印' in trace['part']['next']
    assert trace['full']['on']==list(range(1,9))
real=proof['desk']
assert len(real['names'])==4 and len(real['checks'])>=15
assert real['scroll'][0][1]>60 and real['scroll'][1][0]==real['scroll'][1][1]
test=check('QA/'+a+'/village','QA/village.mjs')
assert len(test['cases'])==6 and all(row['pass'] for row in test['cases'].values())
for route in ['road','farm','mixed']:
    for point in ('seat','review'):
        assert 'Guide respects '+point in test['cases'][route]['checks']
entry=check('embedded')
assert len(entry['cases'])==4
links=check('lineage','lineage.py')
assert len(links['tripo'])==47 and len(links['sound'])==15
assert links['archive']==web['sha256']
assert sorted([v['sha256'] for v in links['tripo'].values()]+[links['shared']['sha256']])==digests
angles=0
for v in proof['sweep']['cases'].values():
    assert v['pass'] and len(v['angles'])==42 and all(t[2]==8 and not t[3] for t in v['angles'])
    angles+=len(v['angles'])
assert angles==210 and len(proof['pins']['cases'])==6
assert len(proof['keys']['turns'])==7 and len(proof['walk']['shots'])==55
assert sum(len(c['spots']) for c in proof['tour']['cases'].values())==32
arc=get('../Spool/arc/'+r+'/arc')
assert arc['sha256']==b and arc['complete']
n=0
for k,row in proof['arc']['cases'].items():
    assert row['pass'] and len(row['travel'])==8
    for u,v in zip(row['travel'],arc['cases'][k]['travel'],strict=True):
        assert u['label']==v['label'] and u['frames']==v['frames']
        n+=len(u['frames'])
assert n==1690
# Compare the same game time and inputs at each camera sample.
# RC46's spring is inlined verbatim. Verify its isolated checks and compare
# current screen movement to both the previous build and its RC45 control.
prev=base.parent/'Spool'
earlier=base.parent/'Handrail'
rates=get('../Handrail/rates')
assert rates['sha256']==get('../Wayfinder/build')['source'] and rates['script']==h(earlier/'rates.mjs')
baselineHash=get('../Handrail/build')['source']
paths45=get('../Handrail/paths/'+baselineHash[:10]+'/paths')
assert baselineHash==paths45['sha256'] and paths45['complete'] and paths45['script']==h(earlier/'paths.mjs')
assert len(rates['cases'])==7 and rates['maxError']<1e-10
stability={}
for key in ('paths','gesture'):
    oldRun=get(('../Spool/' if key=='paths' else '')+key+'/'+r+'/'+key)
    assert oldRun['sha256']==b and oldRun['script']==h((prev if key=='paths' else base)/(key+'.mjs'))
    assert oldRun['complete'] and not oldRun['errors']
    assert oldRun['cases'].keys()==proof[key]['cases'].keys()
    for name,trial in proof[key]['cases'].items():
        control=oldRun['cases'][name]
        assert control['pass'] and trial['pass']
        rows=trial['rows']
        if key=='paths':
            assert len(rows)==trial['center']==240
            for left,right in zip(control['rows'],rows,strict=True):
                assert all(left[k]==right[k] for k in ('t','follow','height','x','z','state','job','food','inputs'))
            def gap(c):
                ys=[row['py'] for row in c['rows']]
                return max(ys)-min(ys)
            assert gap(trial)<1.6 and gap(trial)<gap(paths45['cases'][name])*.07 and abs(gap(trial)-gap(control))<.25
            stability[name]=dict(span=[gap(control),gap(trial)],width=trial['w'],height=trial['h'])
        else:
            assert len(rows)==34 and control['held']==trial['held']==8
            assert all(t['tick']==p['tick'] and t['motion']==p['motion'] and t['lift']==p['lift'] and t['actions']==p['actions']==0 for t,p in zip(control['rows'],rows,strict=True))
            assert trial['errorPx']<.1 and abs(trial['returnPx'])<4
            if trial['mode']=='calm':assert abs(trial['rise'])<2
            else:assert max(abs(trial[q]) for q in ['impact','fall'])<trial['h']*.038
            stability[name]={k:[control[k],trial[k]] for k in ['errorPx','impact','fall','returnPx']}
assert len(stability)==18
assert len(proof['tracking']['checks'])==20
cart=proof['portage']['rows']
busy=[q for q in cart if q['text']]
assert len(cart)==875 and all(t['id']=='driver' and t['t']==2476+i and not t['lift'] for i,t in enumerate(cart))
assert len(busy)==35 and all(t['motion']=='push' and t['dx']<.1 and t['clear']>70 for t in busy)
assert max(t['h'] for t in busy)>.66 and min(t['h'] for t in busy)==.63
cartInfo=dict(samples=len(cart),words=len(busy),clearance=min(t['clear'] for t in busy),error=max(t['dx'] for t in busy))
for key in ['gesture','paths','portage','butterfly','tracking','desk','booklet']:
    for fn,digest in proof[key]['shots'].items():assert h(dest/key/a/fn)==digest
child=proof['butterfly']['cases']['child']
at=child['at']
assert len(child['trace'])==child['frames']==380 and child['trace'][at+5][9]
assert all(t[8]=='child' for t in child['trace'][at+10:at+48])
assert len(set(t[4] for t in child['trace']))==1 and child['trace'][-1][1]>40
handMovie=dest/'butterfly'/a/'butterfly.mp4'
assert h(handMovie)==child['video']
release={}
for version,digest in [('RC48',b),('RC49',g)]:
    runs=[]
    for index in [1,2]:
        sample=get('settle/'+digest[:10]+'/run-'+str(index))
        assert sample['complete'] and not sample['errors'] and sample['sha256']==digest and sample['script']==h(base/'settle.mjs')
        assert len(sample['series'])==17 and all(x[5]=='child' for x in sample['series'])
        dy=sample['compose']['stop']['at']['y']-sample['compose']['before']['at']['y']
        assert dy==sample['offset'] and (abs(dy)<4)==sample['inside']
        runs.append(dict(offset=dy,underFour=sample['inside']))
    release[version]=runs
assert all(p['underFour'] for p in release['RC49'])
assert len(proof['input']['checks'])==28
gallery=check('gallery','gallery.mjs')
assert gallery['page']==h(dest/'index.html') and len(gallery['checks'])==61 and 'grain link' in gallery['checks']
picks=set('pigment thread parcel kitten glass rabbit tea stars books case basket roll'.split())
assert sorted(gallery['details'])==sorted([w,key] for w in [1400,860,390,320] for key in picks)
assert gallery['trail']==['1 书顶的蓝鸟，已看过','2 画家的脚印，已看过']
assert len(gallery['live'])==3 and len(gallery['post'])==32
scenes=proof['stamps']
assert len(scenes['cases'])==5 and len(scenes['shots'])==20
stops=sum(len(x['checks']) for x in scenes['cases'].values())
assert stops==116
for kind,sc in scenes['cases'].items():
    assert sc['pass'] and sc['spots'][0]['stars']==0
    assert any(x['stars']==8 and x['seal'] for x in sc['spots'])
    assert all(x['stars']==x['dots']==len(x['visited']) and x['all']==(x['stars']==8) and x['actions']==sc['spots'][0]['actions'] for x in sc['spots'])
    if kind.endswith('-day'):
        assert 'restore after reload' in sc['checks'] and sc['spots'][-1]['stars']==0
    if not kind.endswith('calm'): assert 'cancel before arrival' in sc['checks']
for name,digest in scenes['shots'].items():assert h(dest/'stamps'/a/name)==digest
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
assert [step[1] for step in offline['path']]==['desk','atlas','attention']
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
reel=proof['stargaze']['cases']['stars']
assert reel['frames']==len(reel['trace'])==950
assert len(set(reel['trace'][i][7] for i in reel['arrival']))==8
assert len(set(t[5] for t in reel['trace']))==1
assert all(not t[4] and t[8]==(t[6]==8 and bool(t[7])) for t in reel['trace'])
assert reel['trace'][-1][6]==8 and reel['trace'][-1][9]
starsMovie=dest/'stargaze'/a/'constellation.mp4'
assert h(starsMovie)==reel['video']
assert sorted(gallery['movies'])==[[1280,720,12.8,'listen.mp4'],[1280,720,15.2,'butterfly.mp4'],[1280,720,18,'grain.mp4'],[1280,720,38,'constellation.mp4'],[1664,936,3.6,'day.mp4'],[1664,936,3.6,'night.mp4'],[1664,936,22,'turn.mp4']]
log=proof['orbit']
prior=get('../Spool/orbit/'+r+'/orbit')
assert log['cases']==prior['cases'] and prior['sha256']==b
difference=check('compare','compare.py')
assert difference['source']==b and difference['cases'].keys()==log['shots'].keys()
assert len(difference['cases'])==144 and all(row['meanAbs']<2 and row['fractionOver24']<.01 for row in difference['cases'].values())
# Every capture opens a fresh browser. Include all adjacent game callbacks
# up to 1.20 seconds from V and separate intervals for both later presses.
def entry(path,expected,script):
    trial=get(path)
    assert trial['sha256']==expected and trial['complete'] and not trial['errors']
    assert trial['script']==h((prev if expected==b else base)/script)
    mode=next(iter(trial['cases'].values()))
    events=mode['events']
    assert [v['kind'] for v in events[:3]]==['v','pinKey','pointerdown']
    assert not mode['visible'] and events[1]['at']>events[0]['at']+1200 and events[2]['at']>events[1]['at']+400
    frames=trial['frames']
    assert len(frames)==mode['count']>300
    def peak(t,ms):
        start=t['at']
        points=[f[0] for f in frames if start<=f[0]<start+ms]
        assert len(points)>=12
        return round(max(y-x for x,y in zip(points,points[1:])),1)
    return dict(overview=[peak(t,1200) for t in events if t['kind']=='v'],stamp=peak(events[1],400),visit=peak(events[2],460),overall=round(mode['max'],1))
performance={}
for name,digest in [('RC48',b),('RC49',g)]:
    prefix=('../Spool/' if digest==b else '')+'stalls/'+digest[:10]+'/'
    night=entry(prefix+'entry-control-night',digest,'reveal.mjs')
    day=entry(prefix+'entry-control-day',digest,'reveal.mjs')
    assert len(day['overview'])==len(night['overview'])==3
    trace=entry(prefix+'entry-profile-night',digest,'reveal.mjs')
    batch=[entry(prefix+'chip-pass'+str(i)+'-night',digest,'chip.mjs') for i in [1,2,3]]
    performance[name]={'night':night,'day':day,'traced':trace,'cold':batch}
igpu={}
for mode in ('night','day'):
    name='stalls/'+a+'/entry-igpu-'+mode
    assert 'AMD Radeon' in get(name)['cases'][mode]['gpu']
    igpu[mode]=entry(name,g,'integrated.mjs')
    assert len(igpu[mode]['overview'])==3
perf={}
stalls=check('stalls/'+a+'/stalls','stalls.mjs')
first=get('../Spool/stalls/'+r+'/stalls')
assert first['sha256']==b and first['script']==h(prev/'stalls.mjs') and first['complete'] and not first['errors']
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
            if folder.name.startswith('orbit-'):
                assert report['routeDriver']==h(base/'Mozilla/orbit.mjs')
                assert 'guide reads all eight after reload' in report['checks'] and 'guide goes to the study' in report['checks']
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
files=[haulMovie,dest/'grain'/a/'home.jpg',dest/'booklet'/a/'day-three.jpg',handMovie,dest/'butterfly'/a/'hands.jpg',starsMovie,dest/'index.html',player,out/web['name'],clip,wishMovie,dest/'homecoming'/a/'grace.jpg']
for file in sorted(set(f for _,f in gallery['post'])):
    assert h(dest/file)==proof['tour']['shots'][Path(file).name]
    files.append(dest/file)
files.append(dest/'stamps'/a/'1280x720-night-letter.jpg')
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
preview=out/'空碟书房漫游-RC49.zip'
with ZipFile(preview,'w',ZIP_DEFLATED) as z:
    for f in files:z.write(f,f.relative_to(out).as_posix(),compress_type=ZIP_STORED if f.suffix in ['.jpg','.zip'] else ZIP_DEFLATED)
with TemporaryDirectory(dir=out,prefix='Study-') as tmp,ZipFile(preview) as z:
    assert z.testzip() is None and len(z.namelist())==len(files)
    z.extractall(tmp)
    assert all(h(f)==h(Path(tmp)/f.relative_to(out)) for f in files)
result=dict(game=g,panel=panel,comparison=difference["stats"],hands=grips,cartViews=compose,launch=launch,grain=grain['video'],hold=release,rc48To49MaxMs=switches,guide={key:len(value['checks']) for key,value in guide['cases'].items()},guideLive=real['checks'],priorResponse=rates['maxError'],portraits=stability,portage=cartInfo,integrated=igpu,stamps=stops,post=len(gallery['post']),reveal=performance,firstChecks=startup,beat20Hz=beats,hero=home['key'],letterChecks={k:len(c['checks']) for k,c in heard['cases'].items()},returnPeaks={k:c['peak'] for k,c in heard['cases'].items() if 'peak' in c},hover=len(hints),album=len(gallery['details']),live=gallery['live'],framing=stats,details=details,board=board,detailTurns=turns,tilt=len(tilt['cases']),cat=list(kitty['cases']),closeups=gallery['movies'],web=web['sha256'],source=src['sha256'],preview=h(preview),angles=angles,poses=n,orbit=len(log['shots']),
            firefox=fx,perf=perf,routeChecks={k:len(v['checks']) for k,v in test['cases'].items()},gallery=len(gallery['checks']),localOnly=True)
(dest/'verified.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),'utf8')
print('OK',g,result['gallery'],result['routeChecks'],result['firefox'],result['preview'])
