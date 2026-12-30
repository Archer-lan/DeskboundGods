"""Assemble and re-open an offline RC38 review copy, retaining only verified evidence."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED,ZIP_STORED
from tempfile import TemporaryDirectory
import hashlib,json,sys,subprocess
base=Path(__file__).resolve().parent
out=base.parents[2]/'Builds'
dest=out/'Production/Cartography'
read=lambda p:json.loads(p.read_text('utf8'))
get=lambda name:read(dest/(name+'.json'))
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
encode=lambda d:json.dumps(d,ensure_ascii=False,indent=2)+'\n'
build=get('build')
cur,old=build['sha256'],build['source']
a,b=cur[:10],old[:10]
entry=out/'神明的桌面-空碟-RC38.html'
assert sha(entry)==sha(dest/'game.html')==cur and entry.stat().st_size<8388608
page=dest/'index.html'
video=get('LanternRoute')
assert video['sha256']==cur and video['complete'] and video['cleanEntry']
names=['灯下的田','屋后的影子','借光给车辙','河畔','把灯转回来','拉一下红绳','小村入夜','盛星星的勺子','乘风去寄信']
visits=[e for e in video['timeline'] if e['name']=='step']
assert [e['label'] for e in visits]==names
chapters=[[0,'开场']]+[[round(v['ms']/1000-.09,2),v['label']] for v in visits]
traces={}
for ident,digest,mode in [(a,cur,'live'),(b,old,'native')]:
    table=traces[ident]={}
    for suffix,device,quality in [('', 'NVIDIA GeForce RTX 5070','true'),('-amd','AMD Radeon(TM) Graphics','false')]:
        for k in range(1,5):
            tag=str(k)+suffix
            name='sequence-'+ident+'-'+tag
            row=get(name)
            assert row['script']==sha(base/'sequence.mjs') and row['sha256']==digest and row['complete'] and not row['errors']
            assert row['run']==k and row['version']==mode and row['viewport']==[1280,720]
            assert row['quality']==quality and device in row['device'] and len(row['sets'])==2
            if k<3:
                pic=name+'.jpg'
                assert set(row['shots'])=={pic} and sha(dest/pic)==row['shots'][pic]
            table[tag]=[]
            for cycle in row['sets']:
                assert cycle['start']<=cycle['open']<cycle['hover']<cycle['end']
                span=max(s['interval'] for s in cycle['samples'])
                assert span==cycle['summary']['max'] and len(cycle['samples'])==cycle['summary']['count']
                table[tag].append(span)
repeats=[]
for suffix in ('rtx','amd'):
    cycles=get('pins-'+suffix)
    assert cycles['sha256']==cur and len(cycles['sets'])==8 and cycles['complete']
    repeats.append(max(row['summary']['max'] for row in cycles['sets']))
page.write_text((base/'review.html').read_text('utf8').replace('__CURRENT__',a).replace('__PREVIOUS__',b).replace('__CHAPTERS__',encode(chapters)).replace('__TRIALS__',encode([traces[b],traces[a]])).replace('__RTX__',str(repeats[0])).replace('__AMD__',str(repeats[1])),'utf8')
if '--page' in sys.argv:sys.exit()
archive=out/'空碟验收-RC38.zip'
web=get('web')
src=get('source')
assert sha(out/web['name'])==src['web']==web['sha256'] and web['game']==src['rebuilt']==cur
assert sha(out/src['archive'])==src['sha256']
assert all(sha(base/k)==v for k,v in build['parts'].items()) and sha(base/'build.py')==build['recipe']
files={}
def add(p):
    k=p.relative_to(out).as_posix()
    assert p.resolve().is_relative_to(out.resolve()) and p.is_file() and '..' not in p.parts
    files[k]=p
def local(k):
    add(dest/k)
def driver(name,goal=cur):
    d=get(name)
    assert d['sha256']==goal and d['complete'] and not d.get('errors'),name
    local(name+'.json')
    return d
def collect(name,goal=cur):
    r=driver(name,goal)
    folder=(dest/name).parent
    for pic,digest in r.get('shots',{}).items():
        assert sha(folder/pic)==digest,(name,pic)
        add(folder/pic)
    # A diagnostic left by a failed run must not become part of a subsequent
    # passing run. Two legacy drivers store images without a separate picture map.
    if not r.get('shots'):
        for pic in folder.iterdir():
            if pic.suffix in ('.jpg','.png') and 'fail' not in pic.name:add(pic)
    return r
add(entry)
add(out/web['name'])
for k in ['index.html','web.json','source.json','build.json','Firefox/current.json']:local(k)
driver('embedded')
origin=driver('lineage')
assert origin['script']==sha(base/'lineage.py') and origin['archive']==web['sha256']
assert len(origin['tripo'])==47 and len(origin['sound'])==15 and origin['shared']['key']=='stack'
trial=collect('temper/'+a+'/temper')
control=collect('temper/'+b+'/temper',old)
assert trial['script']==control['script']==sha(base/'temper.mjs')
assert len(trial['cases'])==13 and trial['cases'].keys()==control['cases'].keys()
for key,q in trial['cases'].items():
    assert q['pass'] and not q['errors'] and q['completed']['ready'] and q['completed']['begin'] and not q['completed']['started']
    if key!='healthy':
        assert not q['screen']['ready'] and not q['screen']['begin'] and len(q['screen']['action'])==1
        assert 'same response resumes or exactly one retry' in q['checks']
assert not control['cases']['cues']['screen']['ready'] and control['cases']['early']['screen']['action']==['retry']
previousTour=collect('tour/'+b+'/tour',old)
assert all(len(t['spots'])==8 for t in previousTour['cases'].values())
assert previousTour['script']==sha(base/'tour-old.mjs')
concurrent=get('startup-parallel')
assert concurrent['sha256']==cur and concurrent['scriptSha256']==sha(base/'startup-bench.mjs')
assert concurrent['sameFile'] and concurrent['finished'] and len(concurrent['runs'])==20
assert all(not q['issues'] for q in concurrent['runs'])
local('startup-parallel.json')
startup=get('startup')
assert concurrent['finished']<startup['started']
local('startup.json')
assert startup['sameFile'] and startup['sha256']==cur and startup['finished'] and not startup['quick']
assert startup['scriptSha256']==sha(base/'startup-bench.mjs') and len(startup['runs'])==20
assert all(not t['issues'] and t['warm']==t['cacheHit'] for t in startup['runs'])
assert len(startup['restart'])==2 and all(q['closed'] and q['trusted'] and q['eventToResetMs']<1000 for q in startup['restart'])
for speed,ms in [(20,6000),(8,12000)]:
    for warm in [False,True]:
        samples=[q for q in startup['runs'] if q['profile']==speed and q['warm']==warm]
        assert len(samples)==5 and sum(q['readyMs']<=(3000 if warm else ms) for q in samples)>=4
compressed=get('gzip')
local('gzip.json')
assert compressed['scriptSha256']==startup['scriptSha256'] and compressed['finished'] and compressed['sameFile']
assert compressed['sha256']==cur and compressed['setup']['encoding']=='gzip' and startup['setup']['encoding']=='identity'
assert len(compressed['runs'])==20 and all(not t['issues'] and t['warm']==t['cacheHit'] for t in compressed['runs'])
speeds=[]
for log in [startup,compressed,concurrent]:
    for rate in [20,8]:
        samples=[r for r in log['runs'] if not r['warm'] and r['profile']==rate]
        assert len(samples)==5
        speeds.append(dict(concurrent=log is not startup,encoding=log['setup']['encoding'],mbit=rate,feedback=sum(t['firstFeedbackMs']<=1000 for t in samples),ready=sum(t['readyWithinTarget'] for t in samples),action=sum(t['firstActionWithinTarget'] for t in samples)))
bridge=collect('crossing/'+a+'/crossing')
original=collect('crossing/'+b+'/crossing',old)
assert bridge['script']==original['script']==sha(base/'crossing.mjs')
assert bridge['cases'].keys()==original['cases'].keys() and len(bridge['cases'])==5
audit={'baseline':old,'poses':0,'pictures':len(bridge['shots']),'cases':list(bridge['cases'])}
for key,case in bridge['cases'].items():
    before=original['cases'][key]
    assert case['pass'] and before['pass'] and case['checks']==before['checks']
    for step,s in case.items():
        if not isinstance(s,dict) or 'tick' not in s:continue
        d=before[step]
        assert all(s.get(k)==d.get(k) for k in ('tick','pose','pencil','cart','phase','seen','bank','ink','feed','pieces','eaten')),(key,step)
        assert max(abs(s[k]-d[k]) for k in ('yaw','zoom'))<1e-5
        audit['poses']+=1
    assert not case['red']['seen']['stable'] and not case['teal']['seen']['stable']
    if 'wet' in case:
        assert case['wet']['ink']==1 and not case['wet']['bank']['foot']
    if 'land' in case:assert case['land']['bank']['cart'] and case['land']['ink']==1
trip=bridge['cases']['1280x720-day']
assert trip['out']['cart']['food']==0 and trip['back']['cart']['food']==trip['table']['eaten']==6
for k in ['day-back','day-span','day-out','day-finish','reverse-half','short-half','short-dip','short-red']:
    name='1280x720-'+k+'.jpg'
    assert name in bridge['shots'] and name in original['shots']
current=collect('slice/'+a+'/slice')
prior=collect('slice/'+b+'/slice',old)
assert current['script']==prior['script']==sha(base/'slice.mjs')
assert current['cases'].keys()==prior['cases'].keys() and len(current['cases'])==3
for label,case in current['cases'].items():
    earlier=prior['cases'][label]
    assert case['pass'] and earlier['pass'] and case['checks']==earlier['checks']
    for tag in ('home','hold','water','reject','dish','served','end'):
        assert all(case[tag][k]==earlier[tag][k] for k in ('pieces','feed','tick','eaten','dish','zoom','yaw'))
    assert case['end']['eaten']==6 and case['end']['feed']==case['end']['pieces']==1
    assert case['water']['valid']==False and not case['reject'].get('preview')
for k in ('close','cut','lift','undo','roof','dish'):
    x,y=[d['cases']['1280x720-day'][k] for d in (current,prior)]
    assert x['tick']==y['tick'] and abs(x['zoom']-y['zoom'])<1e-5 and abs(x['yaw']-y['yaw'])<1e-5
    key=f'1280x720-day-{k}.jpg'
    assert key in current['shots'] and key in prior['shots']
again=collect('reuse/'+a+'/reuse')
assert again['script']==sha(base/'reuse.mjs')
result=again['cases']['1280x720-day']
assert result['pass'] and result['meal']['pieces']==result['meal']['feed']==1 and result['meal']['eaten']==6
tide=driver('tide')
assert tide['script']==sha(base/'tide.mjs') and len(tide['cases'])==3
for label,data in tide['cases'].items():
    assert len(data['checks'])==6 and data['pass'] and len(data['trace'])==124
    wet=[q for q in data['trace'] if q['wet']]
    assert len(set(q['y'] for q in wet))==data['levels']==20
    assert all(abs(q['waterline']-q['y'])<.0001 and abs(q['top']-.16)<.0001 for q in wet)
    assert all(not q['cart'] for q in data['trace']) and not data['trace'][-1]['wet']
    assert any(q['drops'] for q in data['trace'])==(label!='calm')
    expected=1 if label=='reversed' else 0
    assert data['trace'][20]['visible']==[f'PR03 · Bearing {expected}']
paths=collect('arc/'+a+'/arc')
reference=collect('arc/'+b+'/arc',old)
assert paths['script']==reference['script']==sha(base/'arc.mjs')
assert len(paths['cases'])==5 and paths['cases'].keys()==reference['cases'].keys()
trace={'transitions':0,'poses':0,'maxDelta':0.}
for wh,case in paths['cases'].items():
    earlier=reference['cases'][wh]
    for run in (earlier,case):
        assert run['pass'] and len(run['travel'])==8 and len(run['measure'])==3
        assert all(all(p['clear'] for p in row['safe']) for row in run['measure'])
        assert all(t['backtracks']==0 and abs(t['distance']-t['path'])<=.001 for t in run['travel'])
        t=run['timing']
        assert t['begin'][0]==t['finish'][0]>0 and t['finish'][1]-t['begin'][1]==t['stepped']
        assert t['hz']==20 and run['travel'][0]['maxError']<.00001
    assert [q['label'] for q in case['travel']]==['0-1','1-2','2-3','3-7','7-4','4-5','5-6','6-0']
    assert [q['label'] for q in earlier['travel']]==[q['label'] for q in case['travel']]
    for x,y in zip(case['travel'],earlier['travel']):
        assert x['label']==y['label'] and len(x['frames'])==len(y['frames'])
        trace['transitions']+=1
        for u,v in zip(x['frames'],y['frames']):
            delta=max(abs(u[k]-v[k]) for k in ('x','y','z','zoom','yaw','pitch','fov'))
            trace['maxDelta']=max(trace['maxDelta'],delta)
            trace['poses']+=1
assert trace['transitions']==40 and trace['maxDelta']<.00001,trace
motion=driver('rhythm')
assert motion['script']==sha(base/'rhythm.mjs') and len(motion['sets'])==3
for row in motion['sets']:
    assert sorted(row['order'])==list(range(1,9)) and len(row['events'])==32
    assert row['span']>=30000 and abs(sum(row['intervals'])-row['span'])<1
    gaps=sorted(row['intervals'])
    assert row['summary']['p95']==gaps[(len(gaps)*95-1)//100]
    assert row['summary']['max']==max(gaps) and len(row['slow'])==len([x for x in gaps if x>50])
for key,n in [('pin',24),('back',24),('map',48)]:
    a0=sorted(i['draw'] for row in motion['sets'] for i in row['events'] if i['kind']==key)
    assert len(a0)==motion['inputs'][key]['draw']['count']==n
    assert motion['inputs'][key]['draw']['p95']==a0[(n*95-1)//100]
perf=driver('meter')
measured=out/'空碟性能复测-RC38.html'
assert perf['diagnostic']==sha(measured) and perf['script']==sha(base/'meter.mjs') and perf['observer']==sha(base/'meter.inc')
assert perf['summary']['firstBlocks']>0 and len(perf['turns'])==3
add(measured)
local('meter.jpg')
local('meter-turns.jpg')
m=collect(a+'/lens')
assert m['script']==sha(base/'lens.mjs')
for key in ['road','reverse','narrow','calm']:
    end=m['cases'][key]['end']
    assert end['events'].count('take')==end['events'].count('reviewEnd')==1
assert 'skip' in m['cases']
hands=collect(a+'/hands')
ids=['child','farmer','artisan','driver','bun','braids']
for who in ids:
    case=hands['cases'][who]
    assert case['held']==who and case['cursor'] and case['returned']['follow']==who and not case['returned']['held']
assert hands['script']==sha(base/'fingers.mjs')
for name in ['cart','bringing','distress','first-bite']:
    assert not hands['cases'][name]['held']
assert hands['ledger']['food']==6 and hands['ledger']['records'][0]['rescuedBy']=='player'
inputs=collect('input/'+a+'/input')
assert inputs['script']==sha(base/'input.mjs') and len(inputs['timed'])==7 and len(inputs['checks'])>=28
for attempt in ('resume-parallel','resume-parallel2'):
    log=get(attempt)
    assert log['sha256']==cur and log['script']==sha(base/'recover.mjs') and not log['complete']
    local(attempt+'.json')
fix=driver('RC38-resume')
assert len(fix['cases'])==3 and fix['script']==sha(base/'recover.mjs')
for case in fix['cases']:
    assert case['open'] and all(case['paused'][k]==case['after'][k] for k in ['run','tick','food','life'])
count=lambda item:len(item.get('checks',[]))+sum(len(v['checks']) for v in item['cases'].values())
scale=collect('scale/'+a+'/scale')
assert scale['script']==sha(base/'scale.mjs') and count(scale)==12
checks={'scale':count(scale),'hands':len(hands['checks']),'gestures':len(inputs['checks']),'lens':count(m),'resume':len(fix['checks'])}
for section in ['host','QA','history','first','tracking','portraits','pour','tour']:
    item=collect(section+'/'+a+'/'+('village' if section=='QA' else section))
    checks[section]=count(item)
orbit=collect('orbit/'+a+'/orbit')
assert orbit['script']==sha(base/'orbit.mjs') and len(set(orbit['shots'].values()))==144
for mode in ['day','night']:
    path=orbit['cases'][mode]
    assert len(path)==73
    for i,p in enumerate(path):
        assert abs((p['yaw']-5*i+180)%360-180)<.01 and p['tick']==path[0]['tick']+3*i
        assert p['day']==(mode=='day') and p['input']==path[0]['input']
        assert (p['w'],p['h'])==(1664,936)
        if i<72:assert mode+'-'+str(i)+'.jpg' in orbit['shots']
checks['orbitFrames']=len(orbit['shots'])
keys=collect('keys/'+a+'/keys')
assert keys['script']==sha(base/'keys.mjs') and len(keys['cases'])==len(keys['turns'])==7
assert len(keys['shots'])==8
for size,items in keys['cases'].items():
    assert sorted(i['index'] for i in items)==list(range(1,9))
    assert all(i['active'] and i['key']==str(i['index']) and i['rect'][1]>=0 and i['rect'][0]>=0 for i in items)
    rotations=keys['turns'][size]
    w,h=map(int,size.split('x'))
    if w<820 or h<500:assert all(p[4]==0 for t in rotations for p in t)
    assert len(rotations)==8 and all(len(t)==8 and all(r[2]>0 and r[3]>=0 for r in t) for t in rotations)
checks['tabStops']=sum(len(c) for c in keys['cases'].values())
checks['rotatedLabels']=sum(len(row) for view in keys['turns'].values() for row in view)
pins=collect('pins/'+a+'/pins')
sweep=collect('sweep/'+a+'/sweep')
for name,record,total in [('pins',pins,6),('sweep',sweep,5)]:
    assert record['script']==sha(base/(name+'.mjs')) and len(record['cases'])==total
    for key,c in record['cases'].items():
        assert c['pass']
        for tag in ['open','turned' if name=='pins' else 'rear']:
            assert len(c[tag]['pins'])==8 and not c[tag]['bad']
        if name=='sweep':
            assert len(c['angles'])==42 and all(t[2]==8 and not t[3] for t in c['angles'])
            assert c['beforeWheel']['zoom']>c['afterWheel']['zoom']
        else:
            assert len([s for s in c['checks'] if s.startswith('select ')])==8
            assert len([s for s in c['checks'] if s.startswith('key ')])==8
    checks[name]=count(record)
for ident,digest in [(a,cur),(b,old)]:
    for tag in traces[ident]:
        (collect if tag[0] in '12' else driver)('sequence-'+ident+'-'+tag,digest)
lamp=collect('beam/'+a+'/turn')
assert lamp['script']==sha(base/'turn.mjs') and len(lamp['cases'])==6
for label,r in lamp['cases'].items():
    assert r['pass'] and r['set']['command']['intent']['type']=='aim'
    assert r['set']['on']==('night' not in label)
    for test in ('3 second hover unchanged','target visible','one command, no switch','cancel clean','restore previous direction','resize','resume'):
        assert test in r['checks']
checks['lamp']=count(lamp)
trade=collect('beam/'+a+'/cargo')
assert trade['script']==sha(base/'cargo.mjs')
l,r=[trade['cases'][k] for k in ('click','drag')]
assert l['pass'] and r['pass'] and len(l['timeline'])==541 and l['timeline']==r['timeline'] and l['final']==r['final']
assert [v[0] for v in l['timeline']]==list(range(2200,7601,10))
assert l['route']['delta']==l['farm']['delta']==1
assert l['final']['stock']==12 and l['final']['eaten']==6 and len(l['final']['lamps'])==3
assert 0<l['final']['station']<=l['final']['invited']
ordinary=collect('live')
assert ordinary['script']==sha(base/'live.mjs') and ordinary['runner']==sha(base/'live.py')
assert ordinary['entry']=='extracted/index.html'
events={e['event']:e for e in ordinary['steps']}
assert events['laid pencil']['bridge'] and events['invitation']['food']==6
assert events['supper']['plates']==6 and events['gift']['taken']>=0 and events['seated']['seated']
assert events['restart']['invited']==-1 and events['restart']['food']==0
assert ordinary['mix']['peak']>0 and ordinary['mix']['signal']>50
amd=driver('radeon')
assert amd['script']==sha(base/'pulse.mjs') and amd['inputs']['pointermove']['draw']['count']>=400
assert amd['quality']=='false' and 'AMD Radeon(TM) Graphics' in amd['device']
assert [e['label'] for e in amd['timeline']]==names
for key in ['pins-amd','pins-rtx']:
    cycle=driver(key)
    assert cycle['script']==sha(base/'flicker.mjs') and len(cycle['sets'])==8
    assert ('AMD Radeon' in cycle['device'])==(key=='pins-amd')
    assert all(max(f['interval'] for f in row['samples'])==row['summary']['max'] for row in cycle['sets'])
investigation={}
for script,modes in {"focus":"badge black clear corner key lights native plain shadow","surface":"bold edges face nocurve relief stillgold surface tone","isolate":"clock foil glyph icon keys matte rim unlit"}.items():
    for tag in modes.split():
        row=driver('check-'+tag,old)
        assert row['script']==sha(base/(script+'.mjs')) and len(row['sets'])==2 and row['mode']==tag
        investigation[tag]=[s['summary']['max'] for s in row['sets']]
assert len(investigation)==25
pulse=driver('pulse')
assert pulse['script']==sha(base/'pulse.mjs') and pulse['inputs']['pointermove']['draw']['count']>=400
assert len(pulse['sets'])==1 and pulse['sets'][0]['span']>=30000
assert [e['label'] for e in pulse['timeline']]==names
checks['pencil']=count(bridge)
assert checks['pencil']==53
checks['loading']=count(trial)
checks['arc']=count(paths)
assert checks['arc']==295
checks['slice']=count(current)
checks['reuse']=count(again)
assert checks['slice']==29 and checks['reuse']==9
tour=get('tour/'+a+'/tour')
assert tour['script']==sha(base/'tour.mjs')
assert len(tour['cases'])==4 and all(len(case['spots'])==8 for case in tour['cases'].values())
fx=get('Firefox/current')
assert fx['script']==sha(base/'Mozilla/check.py') and fx['web']==web['sha256']
for name in ('stitch','halt','dipper','balloon','map'):
    assert any(k.endswith('/'+name+'.jpg') for k in fx['runs']['orbit']['frames'])
assert fx['complete'] and fx['sha256']==cur and len(fx['runs'])==7
warnings={'Two early returns during parallel browser runs saved the session and tick but missed the camera-distance threshold. The independent run passed. See resume-parallel*.json.',
          'The first long-dwell map trial on RTX 5070 exceeded 50 ms. See pins-rtx.json.',
          'Cold start targets were missed in the parallel run. See startup-parallel.json.'}
for key,row in fx['runs'].items():
    for r in [row]+([row['paired']] if 'paired' in row else []):
        p=dest/'Firefox'/r['path']
        assert sha(p)==r['report']
        add(p)
        q=read(p)
        assert q['complete'] and q['sha256']==cur and not q['errors']
        warnings.update(q.get('warnings',[]))
    for name,digest in row['frames'].items():
        p=dest/'Firefox'/name
        assert sha(p)==digest
        add(p)
    if key in ['mixed','road','field']:assert row['paired']['sameTrace']
sync=get('sync')
local('sync.json')
assert sync['sha256']==cur and sync['script']==sha(base/'master.py') and sync['output']==video['video']
assert sync['continuousAACPackets']>0 and len(sync['offsetMs'])==2 and max(map(abs,sync['offsetMs']))<70
assert sync['menuTimesMs']==[e['ms'] for e in video['timeline'] if e['name'] in ('pause','resume')]
movies={}
arrival=collect('Arrival')
assert arrival['script']==sha(base/'arrival.mjs') and arrival['video']==sha(dest/'Arrival.mp4')
assert len(arrival['streams'])==1 and arrival['streams'][0]['nb_frames']=='1044'
call=arrival['cases']['call']['trace']
assert [row[0] for row in call]==list(range(602,950)) and all(row[3]==0 for row in call)
assert all(abs(row[1]-9.96)<.001 and abs(row[2]+36)<.001 for row in call[80:])
local('Arrival.mp4')
movies['Arrival']={'sha256':arrival['video'],'seconds':arrival['streams'][0]['duration'],'silent':True,'method':arrival['method']}
tripMovie=driver('Freight')
assert tripMovie['script']==sha(base/'freight.mjs') and tripMovie['served']==6
assert tripMovie['video']==sha(dest/'Freight.mp4') and len(tripMovie['streams'])==1
assert tripMovie['streams'][0]['nb_frames']=='936'
local('Freight.mp4')
for k,qty in [('out',0),('back',6)]:
    section=tripMovie['cases'][k]
    assert [q[0] for q in section['trace']]==list(range(section['from'],section['to']+1))
    hits=[q for q in section['trace'] if q[1]==k and q[2]==qty and q[3]>.2 and q[4]<-.2]
    assert len(hits)==section['onDeck']>=60
movies['Freight']={'sha256':tripMovie['video'],'seconds':tripMovie['streams'][0]['duration'],'silent':True,'method':tripMovie['method']}
for name in ['LanternRoute']:
    t=driver(name)
    assert t['script']==sha(base/'journey.mjs') and t['capture']['frames']>0 and t['mixScript']==sha(base/'mix.inc')
    film=name+'.mp4'
    assert sha(dest/film)==t['video']
    local(film)
    assert [e['name'] for e in t['timeline']]==['pause','resume']+['step']*len(names)
    audio=t['audio']
    # Audit signal continuity separately from the browser's currentFrame clock.
    # Keep non-monotone clock data visible as a warning and a distinct failed check.
    assert audio['counter']['errors']==audio['stereo']['duplicate']==0
    assert audio['end']-audio['first']==audio['counter']['checked']==audio['blocks']*4096
    assert audio['counter']['stampLast']==0 and audio['counter']['stampMax']<=128
    details=audio['details']
    assert len(details)==audio['timestampDiscontinuities'] and not len(details)%2
    for x,y in zip(details[::2],details[1::2]):
        assert x[0]==y[0] and x[0]-x[1]==y[1]-y[0]==128
    assert abs(audio['driftMs'])<8 and abs(float(t['streams'][0]['duration'])-float(t['streams'][1]['duration']))<.03
    if details:warnings.add('Capture clock is not monotone. See LanternRoute.json for raw currentFrame pairs. Independent audio marker and endpoints matched.')
    assert 0<audio['stereo']['loudest']<1 and audio['counter']['checked']>1000000
    assert [s['codec_name'] for s in t['streams']]==['h264','aac']
    movies[name]={'clockMonotone':not bool(details),'currentFramePairs':details,'markerSamples':audio['counter']['checked'],'seconds':t['streams'][0]['duration'],'events':t['timeline'],'sha256':t['video']}
summary={'build':cur,'payloads':{'tripo':len(origin['tripo']),'shared':1,'sound':len(origin['sound'])},'web':web['sha256'],'source':src['sha256'],'checks':checks,
 'loading':speeds,'navigation':{'frames':[v['summary'] for v in motion['sets']],'inputs':motion['inputs']},'firefox':sum(d['checks'] for d in fx['runs'].values()),'warnings':sorted(warnings),
 'sunbeam':{'samples':541,'settlement':l['final'],'input':pulse['inputs'],'amd':amd['inputs'],'investigation':investigation,'mapTrials':traces,'live':ordinary['steps']},'people':ids,'crossing':audit,'tideObserver':{'checks':count(tide),'levels':20},'cameraComparison':trace,'wafer':{'baseline':old,'cases':list(current['cases']),'pictures':len(current['shots']),'reused':result['meal']['pieces']},'sync':sync,'chapters':chapters,'films':movies,
 'status':'Local review only. Separate human groups, device and audio testing, host, rights and competition eligibility still pending.'}
(dest/'release.json').write_text(encode(summary),'utf8')
local('release.json')
play=driver('gallery')
assert play['script']==sha(base/'gallery.mjs') and play['page']==sha(page)
for name,digest in play['shots'].items():
    assert sha(dest/name)==digest
    local(name)
files['README.md']=base/'README.md'
digests={k:sha(p) for k,p in sorted(files.items())}
(dest/'checksums.json').write_text(encode(digests),'utf8')
local('checksums.json')
with ZipFile(archive,'w') as z:
    for k,p in sorted(files.items()):
        z.write(p,k,compress_type=ZIP_STORED if p.suffix in ['.jpg','.png','.mp4','.zip'] else ZIP_DEFLATED)
with TemporaryDirectory(dir=out,prefix='RC38-') as tmp, ZipFile(archive) as z:
    d=Path(tmp)
    assert z.testzip() is None and len(z.namelist())==len(set(z.namelist()))==len(files)
    z.extractall(d)
    assert all(sha(d/k)==digest for k,digest in read(d/'Production/Cartography/checksums.json').items())
    subprocess.run(['node','gallery.mjs',str(d/'Production/Cartography')],cwd=base,check=True)
result={'archive':archive.name,'sha256':sha(archive),'bytes':archive.stat().st_size,'files':len(files),'extracted':True}
(dest/'verified.json').write_text(encode(result),'utf8')
print(result,checks,summary['firefox'])

