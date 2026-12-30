"""Verify the RC75 progression results against the actual player and the archived build."""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile
import json,gzip
base=Path(__file__).resolve().parent
root=base.parents[2]/'Builds'
folder=root/'Production/Relay'
h=lambda p:sha256(p.read_bytes()).hexdigest()
read=lambda name:json.loads((folder/(name+'.json')).read_text('utf8'))
game=root/'神明的桌面-空碟-RC75.html'
v=read('build')
g=v['sha256']
key=g[:10]
assert h(game)==g==h(folder/'game.html')
assert h(root/'神明的桌面-空碟-RC74.html')==v['source']
for name,digest in v['parts'].items():assert digest==h(base/name)
web=read('web')
source=read('source')
assert web['game']==source['rebuilt']==g and h(root/web['name'])==web['sha256']==source['web']
assert h(root/source['archive'])==source['sha256']
with ZipFile(root/web['name']) as z:
    assert z.testzip() is None and z.read('index.html')==game.read_bytes()
    assert set(z.namelist())=={'licenses/three.txt','index.html'}
with ZipFile(root/source['archive']) as z:
    assert z.testzip() is None
    for item in ['build.mjs', 'relay.css', 'composure.mjs', 'suite.py', 'source.py', 'proof.py', 'README.md', 'timing.mjs', 'warm.mjs', 'openingProof.py', 'guard.mjs', 'soundCheck.mjs', 'arrival.mjs', 'preferences.mjs']:
        assert z.read((base/item).resolve().relative_to(base.parents[2]).as_posix())==(base/item).read_bytes()
assert gzip.decompress((folder/'index.html.gz').read_bytes())==game.read_bytes()
cert=read('inspected')
assert cert['sha256']==g and cert['previous']==v['source'] and cert['identicalArtPayload'] and cert['identicalJSON']
line=read('lineage')
assert line['complete'] and line['sha256']==g and line['archive']==web['sha256'] and len(line['tripo'])==47 and len(line['sound'])==15
def evidence(path,script):
    x=read(path)
    assert x['complete'] and not x.get('errors') and x['sha256']==g and x['script']==h(base/script),path
    for pic,digest in x.get('shots',{}).items():assert h((folder/path).parent/pic)==digest,pic
    return x
summary={}
for case in ['story','garden','both','cap']:
    item=evidence('flow/'+key+'/'+case,'flow.mjs')
    samples={row['k']:row for row in item['samples']}
    assert samples['seed']['helper']=='farmer' and samples['patient']['p']==2
    events=item['events']
    counts=lambda k:sum(e[1]==k for e in events)
    assert all(counts(k)==1 for k in ['invite','feast','take','reviewEnd','built'])
    assert counts('tray')==7 and counts('plate')==6
    assert samples['invitation']['stock']==samples['gift']['stock']+7
    assert samples['restart']['p']==1 and samples['restart']['stock']==0
    if case in ['garden','cap']:
        assert counts('farmIndependent')==1 and counts('irrigate')>=2
    else:
        assert counts('independent')==1 and counts('lamp')==3 and samples['bridge']['p']==6
    if case=='story':
        assert samples['wheel']['p']==5 and samples['linger']['stock']>=30 and 'story-reload.jpg' in item['shots']
    if case=='both':assert samples['little']['p']==3
    summary[case]={'checks':len(item['checks']),'events':[e[:2] for e in events if e[1] in ['independent','farmIndependent','built','invite','feast','take','reviewEnd']]}
qa=evidence('QA/'+key+'/village','QA/village.mjs')
assert set(qa['cases'])=={'farm','road','mixed','rescue','requests','curios'}
for name,c in qa['cases'].items():
    assert c['pass'] and not c['errors']
    for pic,dg in c['shots'].items():assert h(folder/'QA'/key/pic)==dg['sha256']
    if name in ('farm','road','mixed'):
        o=c['outcome']
        assert 0<o['invited']<o['served']<=o['taken']<o['reviewEnd'] and len(o['sources'])==7
        assert set(o['sources'])=={'farm':{'plot'},'road':{'trip'},'mixed':{'trip','plot'}}[name]
summary['village']={name:len(c['checks']) for name,c in qa['cases'].items()}
for name in ['first','readability','handoff','words','integrity']:
    x=evidence(name+'/'+key+'/'+name,name+'.mjs')
    assert all(c.get('pass',c.get('complete')) for c in x.get('cases',{}).values())
    summary[name]=sum(len(c['checks']) for c in x.get('cases',{}).values()) or len(x['checks'])
def timed(path,kind):
    real=evidence(path,'ordinary.mjs' if kind=='normal' else 'evening.mjs' if kind=='farm' else 'watch.mjs')
    assert real['entry']=='extracted/index.html' and real['runner']==h(base/('ordinary.py' if kind=='normal' else 'evening.py' if kind=='farm' else 'watch.py'))
    events=real['steps']
    names=[row['event'] for row in events]
    steps={row['event']:row for row in events}
    assert len(steps)==len(events)
    # Records are rounded to 0.1 s. The invitation itself stops the clock.
    for a,b in zip(events,events[1:]):
        if a['event'] in ('field-stop','relay-stop') and b['event']=='invitation':
            assert a['sec']<=b['sec'] and '月亮信' in a['message'] and b['tick']>=b['invited']>=0 and a['fast']=='false'
        else:assert a['sec']<b['sec']
    assert names[-4:]==['supper','gift','seated','restart']
    if kind=='farm':
        assert names[-12:-4]==['invitation','near-table']+['dish-'+str(i) for i in range(6)]
        assert 'fireflies.jpg' in real['shots']
    else:assert names[-5]=='invitation'
    assert steps['invitation']['food']==6 and steps['invitation']['stock']==steps['supper']['stock']+7
    assert steps['supper']['plates']==6 and steps['supper']['gift']==('plot' if kind=='farm' else 'trip')
    assert steps['gift']['taken']>=0 and steps['seated']['seated'] and not steps['restart']['food'] and steps['restart']['invited']<0
    assert real['mix']['signal']>50 and len(real['cues'])>0
    record=dict(seconds={n:steps[n]['sec'] for n in names},title=real.get('title'),stock=[steps['invitation']['stock'],steps['supper']['stock']])
    if kind!='farm':
        assert all(n in steps for n in ['opening','01c-harvest','01e-cart','02a-light','03a-relay','light to farm'])
        record['returnToInvite']=round(steps['invitation']['sec']-steps['light to farm']['sec'],2)
        record['stepsToInvite']=steps['invitation']['invited']-steps['light to farm']['tick']
    if kind!='normal':
        final=steps['field-stop' if kind=='farm' else 'relay-stop']
        assert final['fast']=='false' and not final['visible'] and '月亮信' in final['message']
        stages=[s for t,s in final['seen']]
        if kind=='road':
            assert real['title']=='灯火过桥'
            assert steps['cart-stop']['fast']=='false' and not steps['cart-stop']['visible'] and '该我们点灯了' in steps['cart-stop']['message']
            assert stages[:3]==['点亮第一盏','点亮第二盏','点亮第三盏']
            assert stages.count('粮食入篮')==2 and '试车过门' in stages
        if kind=='farm':
            assert real['title']=='一穗麦，七份饭'
            assert stages.count('浇灌小苗')==2 and '麦粒脱壳' in stages and '试背粮袋' in stages
        assert stages[-5:]==['木料 1/4','木料 2/4','木料 3/4','钉紧木板','检查新门']
        record['secondsWithDial']=round(final['dt'],2)
    return record
for route in ['farm','road']:
    summary[route+'Paced']=timed('passes/'+key+'/'+route+'/result',route)
controls=evidence('controls/'+key+'/controls','controls.mjs')
assert set(controls['cases'])=={'640x360','1280x720','1920x1080','320x640','390x740'}
for name in ['640x360','1280x720']:
    group=controls['cases'][name]
    assert len(group['checks'])==22 and group['complete']
summary['dialChecks']={k:len(c['checks']) for k,c in controls['cases'].items()}
summary['supper']={}
for case in ['cap','both','mixed']:
    x=evidence('supper/'+key+'/'+case,'mooncheck.mjs')
    assert len(x['supper'])==47 and sum('clicked' in r for r in x['supper'])==6
    assert sum('Correct plate' in c for c in x['checks'])==6
    assert sum('No food or timing' in c for c in x['checks'])==6
    assert x['supper'][27]['table']['visible'] and not x['supper'][45]['table']['visible']
    assert sum('fireflies' in c for c in x['checks'])==1
    assert sum(t[1]=='tray' for t in x['events'])==7 and sum(t[1]=='take' for t in x['events'])==1
    if case=='mixed':assert 'Six place settings contain two food sources' in x['checks']
    summary['supper'][case]=dict(checks=len(x['checks']),captions=[r['clicked'] for r in x['supper'] if 'clicked' in r])
alt=evidence('revisit/'+key+'/cap','revisit.mjs')
assert 'Reduced motion preserves the six stars' in alt['checks'] and 'Second entrance' in alt['checks']
summary['revisit']=len(alt['checks'])
summary['normal']=timed('live','normal')
assert summary['normal']['stock']==summary['roadPaced']['stock']
assert abs(summary['roadPaced']['stepsToInvite']-summary['normal']['stepsToInvite'])<50
summary['observedRatio']=round(summary['normal']['returnToInvite']/summary['roadPaced']['returnToInvite'],3)
assert 2.75<summary['observedRatio']<3.25
summary['recovery']={}
for case in ['shortfield','short','wary','shortfield-small','shortnight-small','wary-small']:
    t=evidence('edges/'+key+'/'+case,'edges.mjs')
    steps={x['k']:x for x in t['samples']}
    ev=[name for time,name in t['events']]
    assert all(ev.count(n)==c for n,c in [('tray',7),('plate',6),('take',1),('invite',1),('feast',1),('reviewEnd',1)])
    assert len(set(steps['served']['plates']+[steps['served']['gift']]))==7
    assert steps['invited-camera']['pick']=='gift' and steps['restart']['night'][0]==-1
    if case.startswith('short'):
        farm='field' in case
        wait=steps['empty']
        assert wait['night'][1]==(1 if farm else 6) and wait['stock']==0
        assert steps['restored']['plates']==wait['plates'] and not steps['restored']['dial']
        assert steps['rebuilt']['dial']==('night' not in case)
        if farm:
            assert 'recovered' in steps and ev.count('harvest')==2 and 'waterCross' not in ev
            assert len(steps['rebuilt']['path']['points'])>1
        else:
            assert not steps['empty']['bridge'] and steps['rebuilt']['bridge']
    else:
        assert ev.count('loss')>=2 and steps['served']['night'][4] and '去祭坛收礼' in steps['served']['ui'][0]
    summary['recovery'][case]=dict(checks=len(t['checks']),plates=steps['served']['plates'],gift=steps['served']['gift'],seated=steps['seated']['t'])
second=evidence('passes/'+key+'/second/result','second.mjs')
assert second['entry']=='extracted/index.html' and second['runner']==h(base/'second.py')
moments={s['event']:s for s in second['steps']}
assert moments['first']['stock']==1 and moments['retry']['plates']==1 and moments['retry']['stock']==0
assert moments['full']['plates']==1 and moments['full']['stock']==7 and moments['supper']['plates']==6 and moments['supper']['stock']==1
assert moments['gift']['taken']>=0 and moments['seated']['seated'] and moments['restart']['invited']==-1
assert not moments['refill-stop']['visible'] and moments['refill-stop']['fast']=='false' and '继续上菜' in moments['refill-stop']['message']
summary['secondHarvest']={name:x['sec'] for name,x in moments.items()}
summary['retries']={}
before=read('../Kindlewing/again/047e5082e6/farm')
stuck=before['samples'][-1]
assert before['sha256']==read('../Kindlewing/preflight-047e5082e6/build')['sha256'] and before['script']==h(folder/'../Kindlewing/preflight-047e5082e6/again.mjs')
assert not before['complete'] and stuck['crops']==2 and stuck['k']=='failed' and stuck['building']==0
assert [e['independent'] for e in stuck['events'] if e['kind']=='harvest']==[False,False]
summary['splitBefore']={'tick':stuck['t'],'stock':[e['stock'] for e in stuck['events'] if e['kind']=='harvest']}
for name in ['farm','road-small']:
    trial=evidence('again/'+key+'/'+name,'again.mjs')
    f={s['k']:s for s in trial['samples']}
    assert f['seated']['t']>f['ready']['t'] and f['restart']['wish']==1
    assert 'Six plates and one welcome' in trial['checks'] and 'Partial state restored' in trial['checks']
    if name=='farm':
        assert f['miss']['reservoir']==f['reloaded']['reservoir']==f['reserved']['reservoir']==16000
        assert f['reserved']['t']-f['reloaded']['t']==520
        assert f['harvest']['crops']==1 and f['harvest']['reservoir']==16000
        assert [e['independent'] for e in f['harvest']['events'] if e['kind']=='harvest']==[True]
        assert len([e for e in f['harvest']['events'] if e['kind']=='irrigate'])==2
    else:assert f['reloaded']['wish']==5 and '搭稳' in f['aligned']['info'][0]
    summary['retries'][name]={'checks':len(trial['checks']),'ready':f['ready']['t'],'seated':f['seated']['t']}
sips=evidence('again/'+key+'/sips','sips.mjs')
assert len(sips['rows'])==8 and all(row['pass'] and row['invitations']==1 for row in sips['rows'])
assert all(len(row['crops'])==1 and row['crops'][0]['independent'] for row in sips['rows'][:-1])
assert [e['independent'] for e in sips['rows'][-1]['crops']]==[False,True]
summary['splitPours']=[r['run'] for r in sips['rows']]
summary['workshop']={}
for case in ['farm','road','farm-small','road-small']:
    x=evidence('workshop/'+key+'/'+case,'workshop.mjs')
    frames={s['k']:s for s in x['samples']}
    field=case.startswith('farm')
    for item in (['cup'] if field else ['pencil','lamp','return'])+['switch','gift']:
        assert any('Scene still receives clicks at '+item in c for c in x['checks'])
    if field:assert '松开空格' in frames['enough']['info'][0]
    else:assert '搭稳' in frames['placed']['info'][0]
    assert all('风标' in frames[k]['info'][2] for k in ['open','bird','boat','moon','spin','mounted','changed'])
    assert frames['restore']['art']==frames['roof']['art']==frames['mounted']['art']=='moon'
    assert frames['seated']['art']==('bird' if field else 'boat')
    assert not frames['night']['info'][0] and frames['restart']['wish']==1 and not frames['restart'].get('art')
    assert any('Four real timber loads' in c for c in x['checks'])
    summary['workshop'][case]=dict(checks=len(x['checks']),style=frames['seated']['art'])
craft=evidence('passes/'+key+'/crest/result','artisan.mjs')
assert craft['entry']=='extracted/index.html' and craft['runner']==h(base/'artisan.py')
ordered={e['event']:e for e in craft['steps']}
assert ordered['selected']['food']==ordered['supper']['plates']==6 and ordered['selected']['stock']==7
assert ordered['gift']['taken']>=0 and ordered['seated']['seated'] and ordered['restart']['invited']<0
assert ordered['field-stop']['fast']=='false' and craft['title']=='一穗麦，七份饭'
summary['vaneRun']={name:q['sec'] for name,q in ordered.items()}
summary['photos']={}
from struct import unpack
for name in ['farm','road','farm-small','road-small']:
    shot=evidence('shoot/'+key+'/'+name,'shoot.mjs')
    f={y['k']:y for y in shot['samples']}
    assert f['offer']['ready'] and not f['offer']['active']
    assert all(f[k]['active'] and f[k]['count']==i for i,k in enumerate(['first','second','third'],1))
    assert not f['invite']['active'] and f['invite']['b']==1800 and f['seated']['poses'][0]<2
    if 'road' in name:assert not f['return']['active'] and '点亮' in f['relay']['place']
    pic=(folder/'shoot'/key/(name+'-sunSave.png')).read_bytes()
    w,ht=unpack('>II',pic[16:24])
    assert pic[:8]==bytes.fromhex('89504e470d0a1a0a') and w==1140 and ht>2100
    assert (folder/'shoot'/key/(name+'-sunOne.jpg')).read_bytes().startswith(bytes.fromhex('ffd8ff'))
    summary['photos'][name]=dict(checks=len(shot['checks']),sheet=[w,ht],stages=[f[k]['place'] for k in ['first','second','third']])
summary['photoControls']={}
for name in ['farm','farm-small','offline']:
    res=evidence('reprint/'+key+'/'+name,'reprint.mjs')
    f={y['k']:y for y in res['samples']}
    assert f['restored']['t']==f['paused']['t'] and f['work']['active'] and not f['called']['active']
    assert all(label in res['checks'] for label in ('Only the chosen frame changes','Restart clears the roll','Orbit and optical zoom','Invitation automatically returns the desk','Framing never fires shutter'))
    if name=='farm-small':assert 'Static view in reduced motion' in res['checks']
    summary['photoControls'][name]=len(res['checks'])
start=evidence('passes/'+key+'/prints/result','prints.mjs')
assert start['entry']=='extracted/index.html' and start['runner']==h(base/'prints.py')
times={e['event']:e for e in start['steps']}
assert times['gift']['taken']>=0 and times['seated']['seated'] and times['restart']['invited']<0
assert times['invitation']['stock']==7 and times['supper']['plates']==6 and len(times['album']['labels'])==3
assert 'sheet.png' in start['shots'] and start['title']=='一穗麦，七份饭'
assert times['shutter-1']['sec']<times['shutter-2']['sec']<times['shutter-3']['sec']<times['returned']['sec']<times['supper']['sec']
summary['cameraRun']={k:r['sec'] for k,r in times.items()}
summary['cameraTitles']=times['album']['labels']
fire=read('Firefox/current')
assert fire['complete'] and fire['sha256']==g and fire['web']==web['sha256'] and len(fire['runs'])==7
for run in fire['runs'].values():
    assert h(folder/'Firefox'/run['path'])==run['report']
summary['firefox']={k:r['checks'] for k,r in fire['runs'].items()}
summary['letters']={}
for route in ('field','road','mixed'):
    run=fire['runs'][route]
    for part in (run,run['paired']):
        f=folder/'Firefox'/part['path']
        log=json.loads(f.read_text('utf8'))
        assert log['complete'] and log['sha256']==g and h(f)==part['report']
        assert log['routeDriver']==h(base/'Mozilla/route.mjs')
        sheet=log['mail']
        assert sheet['visible'] and sheet['unique'] and sheet['heading']=='给桌边的你' and sheet['signature']=='黄帽子和大家'
        assert sheet['heading']+'。'+''.join(sheet['lines'].splitlines())+' '+sheet['signature']+'。'==sheet['reply']
        assert 'close clears type' in log['checks']
        summary['letters'][f.parent.name]=sheet['reply']
assert len(summary['letters'])==6
summary['composition']={}
for name in ['farm','farm-small','road','road-small']:
    track=evidence('sight/'+key+'/'+name,'sight.mjs')
    counts=track['projections']
    assert {c['kind'] for c in counts}==({'irrigation'} if name.startswith('farm') else {'trip','light'})
    samples=[s for s in track['samples'] if s['period']]
    assert len(samples)==sum(c['inside'] for c in counts)==sum(c['valid'] for c in counts)
    assert all(0.025<s['x']<0.975 and .12<s['y']<.815 and not s['covered'] for s in samples)
    summary['composition'][name]=counts
oldFrame=read('../Sunprint/sight/e662167eea/farm-small')
assert not oldFrame['complete'] and oldFrame['script']==h(folder/'../Sunprint/preflight-e662167eea/sight.mjs')
assert oldFrame['sha256']==read('../Sunprint/preflight-e662167eea/build')['sha256']
summary['beforeTripod']=oldFrame['projections'][0]
summary['cameraSamples']=sum(s['valid'] for cases in summary['composition'].values() for s in cases)
snapshots=read('Firefox/photos')
assert snapshots['sha256']==g
snapPath='Firefox/'+snapshots['path']+'/report'
assert h(folder/(snapPath+'.json'))==snapshots['report']
shot=read(snapPath)
assert shot['sha256']==g and shot['complete'] and not shot['errors'] and len(snapshots['images'])==3
assert shot['test']==h(base/'Mozilla/sunprint.mjs') and shot['exposures']==snapshots['images']
assert shot['driver']==h(base/'Mozilla/firefox.mjs') and shot['adapter']==h(base/'Mozilla/page.mjs')
assert shot['sheet']==[1140,2281] and 'invitation after photos' in shot['checks']
summary['firefoxCamera']=snapshots['images']
summary['letterRoutes']={}
for name in ['farm','road','farm-small','road-small']:
    taken=evidence('response/'+key+'/'+name,'response.mjs')
    positions=[q['cue'] for q in taken['positions']]
    assert positions==(['cup'] if name.startswith('farm') else ['bridge','lamp','relay'])
    assert 'Seated after gift' in taken['checks'] and 'Restart clears local offer' in taken['checks']
    assert taken['checks'].count('Offering help changes no food, action or time')==len(positions)
    classic=evidence('pointer/'+key+'/'+name,'pointer.mjs')
    assert [q['cue'] for q in classic['positions']]==positions and classic['samples'][-1]['k']=='invited'
    sightline=evidence('shelter/'+key+'/'+name,'shelter.mjs')
    assert not sightline['under'] and len(sightline['period'])==len(sightline['track'])>39
    count=0
    for point in sightline['track']:
        assert len(point['all'])>=19
        b=point['pos']
        assert b['x']>0 and b['y']>0
        for a in point['all'].values():
            x,y=a['x'],a['y']
            dx=max(b['x']-x,x-b['x']-b['width'],0)
            dy=max(b['y']-y,y-b['y']-b['height'],0)
            assert dx**2+dy**2>=36
            count+=1
    summary['letterRoutes'][name]=dict(controls=positions,frames=len(sightline['track']),anchors=count,checks=len(taken['checks'])+len(classic['checks']))
summary['firstTurn']={}
for name in ['road','road-small']:
    turns=evidence('grip/'+key+'/'+name,'grip.mjs')
    assert [q['cue'] for q in turns['positions']]==['grip-e','grip-wheel','grip-q','grip-after','grip-click']
    assert all('搭稳' in q['label'] for q in turns['positions'])
    assert 'Click-to-carry puts down' in turns['checks']
    summary['firstTurn'][name]=len(turns['checks'])
summary['fieldLight']={}
for name in ['farm','farm-small']:
    water=evidence('halo/'+key+'/'+name,'halo.mjs')
    assert water['atEnd']['lamp']['x']<0 and water['atEnd']['wait']!='缺光'
    assert sum(water['atEnd']['water'])>0 and water['samples'][-1]['k']=='invited'
    assert '麦田' in water['targets'][0]['dest']['label']
    summary['fieldLight'][name]=water['atEnd']
legacy=read('../Thimble/build')['source']
oldkey=legacy[:10]
for tool,name in [('halo','farm'),('pointer','road')]:
    path='../Thimble/'+tool+'/'+oldkey+'/'+name
    log=read(path)
    assert not log['complete'] and log['sha256']==legacy and log['script']==h(folder/'../Thimble/before-placement'/(tool+'.mjs'))
    for k,digest in log['shots'].items():assert h((folder/path).parent/k)==digest
    if tool=='halo':
        assert log['atEnd']['wait']=='缺光' and log['atEnd']['lamp']['x']>0 and '车辙' in log['targets'][0]['dest']['label']
        summary['misdirected']=log['atEnd']
    else:assert 'Can span river' in log['failure']
earlier=read('../Thimble/shelter/f40dd81367/road-small')
assert not earlier['complete'] and earlier['script']==h(folder/'../Thimble/before-placement/shelter.mjs') and any(t['name']=='altar' for t in earlier['under'])
summary['blockedBefore']=sum(x['name']=='altar' for x in earlier['under'])
notices=read('Firefox/letter')
assert notices['sha256']==g and notices['web']==web['sha256']
summary['mozillaHints']={}
for mode,kinds in [('fieldnote',['cropLight']),('roadnote',['pencil','lamp','return'])]:
    event=notices['runs'][mode]
    path='Firefox/'+event['path']+'/report'
    assert h(folder/(path+'.json'))==event['report']
    case=read(path)
    assert case['sha256']==g and case['complete'] and not case['errors']
    assert case['test']==h(base/'Mozilla/fold.mjs') and case['driver']==h(base/'Mozilla/firefox.mjs') and case['adapter']==h(base/'Mozilla/page.mjs')
    assert 'seated' in case['checks'] and 'fresh run' in case['checks']
    assert [a['kind'] for a in case['signs']]==kinds
    assert case['signs']==event['signs']
    summary['mozillaHints'][mode]=len(case['checks'])
direct=evidence('passes/'+key+'/letters/result','lanes.mjs')
assert direct['entry']=='extracted/index.html' and direct['runner']==h(base/'lanes.py') and direct['title']=='灯火过桥'
marks={e['event']:e for e in direct['steps']}
assert marks['laid pencil']['bridge'] and marks['supper']['plates']==6 and marks['seated']['seated'] and marks['restart']['invited']<0
order=['asked-pencil','star-pencil','laid pencil','asked-lamp','star-lamp','cart-start','cart-stop','asked-return','star-return','relay-start','relay-stop','invitation','supper','gift','seated','restart']
assert all(marks[k]['sec']<=marks[q]['sec'] for k,q in zip(order,order[1:]))
summary['starRun']={k:marks[k]['sec'] for k in order}
movie=read('film/'+key+'/film')
assert movie['sha256']==g and movie['script']==h(base/'ride.mjs') and movie['complete'] and not movie['errors']
assert h(folder/'film'/key/'Across_the_pencil.mp4')==movie['movie'] and int(movie['info'][0]['nb_frames'])==movie['total']
summary['rideFilm']=movie['info'][0]
summary['asyncPhotos']={}
for case in ['farm','direct']:
    v=evidence('late/'+key+'/'+case,'late.mjs')
    assert 'Failed replacement keeps the original photo' in v['checks'] and 'No stale photo in storage' in v['checks']
    assert 'No late reopening of the album after resume' in v['checks']
    summary['asyncPhotos'][case]=len(v['checks'])
summary['replies']={}
for route in ['farm','farm-small','road','road-small','fork','fork-small']:
    d=evidence('answer/'+key+'/'+route,'answer.mjs')
    frames={r['k']:r for r in d['samples']}
    assert frames['seed']['wish']==2 and all(k in frames['seed']['info'][1] for k in ['带我找水','一起搭桥'])
    assert frames['seated']['z']<2 and 'Restart clears local offer' in d['checks']
    if route.startswith('farm'):
        assert frames['partial']['info'][2] and frames['enough']['info'][2]=='两碗齐了'
    else:
        assert ('wheel' in frames)==route.startswith('road')
        assert '搭稳' in frames['bridge']['info'][0] and '点亮对岸' in frames['lamp']['info'][0] and '留在田间' in frames['relay']['info'][0]
    summary['replies'][route]=dict(checks=len(d['checks']),cues=[s for s in frames if s.startswith('answer-')])
edge=evidence('corners/'+key+'/farm','corners.mjs')
assert len(edge['sizes'])==18 and len(set((v['width'],v['height']) for v in edge['sizes']))==8
assert all(s['in'] and not s['missed'] for s in edge['sizes'])
assert 'Star and reserve agree during pour' in edge['checks'] and 'Real harvest follows early release' in edge['checks']
summary['corners']={'screens':len(edge['sizes']),'checks':len(edge['checks'])}
summary['reloads']={}
for r,count in [('road',10),('cap',5)]:
    log=evidence('recovery/'+key+'/'+r,'restore.mjs')
    assert sum(s.startswith('Reload paused') for s in log['checks'])==count
    x={s['k']:s for s in log['samples']}
    assert x['seed-back']['p']==2 and x['restart']['p']==1 and x['gift-back']['taken']<0
    if r=='road':assert x['wheel-back']['p']==x['waiting']['p']==5 and x['bridge-back']['bridge']
    actions=[v[1]for v in log['events']]
    assert all(actions.count(k)==1 for k in ('invite','feast','take','built','reviewEnd')) and actions.count('plate')==6
    summary['reloads'][r]=count
summary['direct']={}
for name in ['sow','cross']:
    gamepath='passes/'+key+'/'+name+'/result'
    run=evidence(gamepath,'respond.mjs')
    assert run['entry']=='extracted/index.html' and run['runner']==h(base/'respond.py')
    story={s['event']:s for s in run['steps']}
    assert story['invitation']['food']==story['supper']['plates']==6 and story['seated']['seated'] and story['restart']['invited']<0
    kinds=['cup'] if name=='sow' else ['pencil','lamp','return']
    assert run['mix']['signal']>50 and story['supper']['gift']==('plot' if name=='sow' else 'trip')
    for kind in kinds:assert story['choose-'+kind]['sec']<story['find-'+kind]['sec']<story['drop-'+kind]['sec']
    if name=='sow':assert story['enough']['note']=='两碗齐了'
    else:assert story['laid pencil']['bridge']
    summary['direct'][name]={s['event']:s['sec'] for s in run['steps']}
ff=read('Firefox/replies')
summary['replyFirefox']={}
assert ff['sha256']==g and ff['web']==web['sha256']
for name,steps in [('seedreply',['cup']),('cartreply',['pencil','lamp','return'])]:
    entry=ff['runs'][name]
    path='Firefox/'+entry['path']+'/report'
    assert h(folder/(path+'.json'))==entry['report']
    result=read(path)
    assert result['sha256']==g and result['complete'] and not result['errors'] and result['test']==h(base/'Mozilla/ask.mjs')
    assert result['driver']==h(base/'Mozilla/firefox.mjs') and result['adapter']==h(base/'Mozilla/page.mjs')
    assert [d['kind'] for d in result['signs']]==steps and result['signs']==entry['signs']
    assert 'seated' in result['checks'] and 'fresh run' in result['checks']
    summary['replyFirefox'][name]=len(result['checks'])
panels=read('checkpoints/'+key+'/result')
assert panels['player']==g and panels['complete'] and len(panels['views'])==30
assert panels['page']==h(folder/'checkpoints.html') and panels['tester']==h(base/'checkpoints.mjs') and panels['source']==h(base/'checkpoints.py')
summary['supportViews']=len(panels['views'])

summary['service']={}
for name in ['farm','road']:
    seq=evidence('bell/'+key+'/'+name+'/result','serve.mjs')
    assert seq['runner']==h(base/'serve.py') and seq['entry']=='extracted/index.html'
    seen=seq['steps']
    by={item['event']:item for item in seen}
    assert by['ready']['stock']==by['invitation']['stock']-7 and by['ready']['plates']==6
    assert by['ready']['gift']==('plot' if name=='farm' else 'trip')
    assert by['ready']['served']<0 and by['ready']['taken']<0 and by['supper']['taken']<0 and by['gift']['taken']>=0
    assert by['seated']['seated'] and by['restart']['invited']<0 and by['restart']['stock']==0
    notes=[a for a in seen if a['event']=='plates']
    marks=[a['n'] for a in notes]
    assert marks[0]==0 and marks[-1]==7 and marks==sorted(set(marks))
    assert all((a['fast']=='true')==(a['n']!=7) and a['disabled']==(a['n']==7) for a in notes)
    if name=='road':assert 'pause-home-keyboard' in by
    assert seq['mix']['signal']>50
    normal=evidence('passes/'+key+'/'+name+'/result','evening.mjs' if name=='farm' else 'watch.mjs')
    actual={a['event']:a for a in normal['steps']}
    delta=lambda events:round(events['supper']['sec']-events['invitation']['sec'],1)
    assert normal['title']==seq['title'] and delta(by)<delta(actual)
    summary['service'][name]=dict(ordinary=delta(actual),withBell=delta(by),ringToSeventh=round(by['ready']['elapsed'],2),plates=marks,title=seq['title'],restart=by['restart']['sec'])
for name in ['shortfield','short','shortfield-small','shortnight-small']:
    item=evidence('edges/'+key+'/'+name,'edges.mjs')
    assert 'No bell when supper is short' in item['checks']
summary['consider']={}
for name in ['road','road-click','road-small','road-click-small','road-layout','farm','farm-small']:
    log=evidence('consider/'+key+'/'+name,'consider.mjs')
    assert log['alive']
    v={a['k']:a for a in log['samples']}
    brief={'checks':len(log['checks'])}
    if name.startswith('farm'):
        assert v['harvest']['t']>v['long-cup']['t'] and 'Slow pour produces real wheat' in log['checks']
    else:
        assert v['seated']['t']>v['invited']['t']>v['ready']['t']
        assert 'Restart clears the trail' in log['checks'] and 'Cancel restores initial pencil' in log['checks']
        cues=log['preview']
        assert all(row['guided'] and not row['plain'] for row in cues.values())
        assert cues['ready']['face']=='ready' and ('轻点放下' if 'click' in name else '松手放下') in cues['ready']['cue']
        assert '两次' in cues['wrong-way']['cue'] and '向上' in cues['tilted']['cue']
        assert name=='road-layout' or v['thinking']['t']-v['aligned']['t']>=338
        assert [r['kind'] for r in log['notes']]==['lamp','return']
        assert all(r['actual']==r['kind'] and r['visible'] and r['elapsed']<=66 for r in log['notes'])
        brief.update(steps=[r['elapsed'] for r in log['notes']],cue=cues['ready']['cue'])
        if name=='road-layout':
            lines=log['captions']
            assert len(lines)==20 and len(set((r['width'],r['height']) for r in lines))==9
            assert all(r['visible'] and r['inside'] and not r['bad'] and r['text'] and r['edge'] for r in lines)
            brief.update(views=len(lines),texts=list(dict.fromkeys(r['text'] for r in lines)))
    summary['consider'][name]=brief
summary['patient']={}
for name in ['crossing','wheat']:
    log=evidence('patient/'+key+'/'+name+'/result','patient.mjs')
    assert log['runner']==h(base/'patient.py') and log['entry']=='extracted/index.html'
    v={a['event']:a for a in log['steps']}
    held={}
    for k in (['pencil','lamp'] if name=='crossing' else ['cup']):
        assert v['find-'+k]['sec']<v['still-'+k]['sec']<v['drop-'+k]['sec']
        held[k]=v['still-'+k]['held']
        assert held[k]>=17000
    if name=='crossing':
        assert 'wrong-way.jpg' in log['shots'] and '轻点放下' in v['drop-pencil']['cue']
        assert '对岸' in v['choose-lamp']['text'] and '掌灯' in v['choose-return']['text']
        assert v['choose-return']['sec']>v['cart-stop']['sec']
    else:assert v['enough']['note']=='两碗齐了'
    assert v['supper']['plates']==6 and v['supper']['gift']==('plot' if name=='wheat' else 'trip')
    assert v['gift']['taken']>=0 and v['seated']['seated'] and v['restart']['invited']<0
    summary['patient'][name]=dict(held=held,restart=v['restart']['sec'],title=log['title'])
summary['composure']={}
for path in ('road','field'):
    log=evidence('composure/'+key+'/'+path,'composure.mjs')
    stages=['start','transport','building']
    coords={}
    for phase in stages:
        samples=[s for s in log['samples'] if s['point']==phase]
        assert len(samples)==26 and len(set(tuple(r['view']) for r in samples))==26
        for r in samples:
            assert r['guard'] and r['hit'] and r['active'] and not r['block'] and r['show']
            assert 0<=r['box'][0]<r['box'][2]<=r['view'][0] and 0<=r['box'][1]<r['box'][3]<=r['view'][1]
            assert coords.setdefault(tuple(r['view']),r['target'])==r['target']
    assert len(coords)==26
    summary['composure'][path]={'layouts':len(coords),'samples':len(stages)*len(coords),'steady':True}
summary['journeys']={}
for path,scenario in [('road','road'),('field','farm')]:
    layout=evidence('stamps/'+key+'/'+path,'stamps.mjs')
    sizes=[r for r in layout['samples'] if r['point']=='size']
    assert len(sizes)==11 and len(set(tuple(v['view']) for v in sizes))==11
    assert all(i['hit'] and i['active'] and not i['block'] and i['show'] and i['box'][0]>=0 and i['box'][2]<=i['view'][0] for i in sizes)
    assert any(x['point']=='building' and x['stage']=='2' and not x['active'] for x in layout['samples'])
    assert layout['samples'][-1]['point']=='invite' and not layout['samples'][-1]['show']
    if path=='field':assert sum(s.startswith('No extra bowl') for s in layout['checks'])==14
    script=evidence('journey/'+key+'/'+scenario+'/result','idleVillage.mjs')
    assert script['entry']=='extracted/index.html' and script['runner']==h(base/'idleVillage.py')
    assert len(script['cues'])>0 and script['mix']['signal']>50
    steps={i['event']:i for i in script['steps']}
    track=script['passage']
    offer=next(s for s in track if s['available'])
    first=next(s for s in track if s['moving'])
    assert 7<=first['time']-offer['time']<12
    assert not track[-1]['moving'] and not track[-1]['card'] and '月亮信' in track[-1]['letter']
    assert all(s['moving'] and s['available'] and s['card'] for s in track[track.index(first):-1])
    assert {s['stage'] for s in track[:-1]}=={'0','1','2'}
    assert any(s['moving'] and s['stage']=='2' and s['job']=='检查新门' for s in track)
    if path=='field':
        assert all('再添一点水' not in s['letter'] and '垂头的嫩芽' not in s['next'] for s in track if s['stage']=='1')
        assert first['stage']=='1'
    else:
        assert first['stage']=='0'
        assert any(s['tag']=='自己运粮' for s in track)
        assert steps['light to farm']['sec']<first['time']
    assert steps['supper']['plates']==6 and steps['gift']['taken']>=0 and steps['seated']['seated'] and steps['restart']['invited']<0
    origin='light to farm' if path=='road' else 'field-start'
    summary['journeys'][path]=dict(approach=origin,sizes=len(sizes),begin=steps[origin]['sec'],offer=offer['time'],fast=first['time'],invite=steps['invitation']['sec'],
        wait=round(steps['invitation']['sec']-steps[origin]['sec'],1),seated=steps['seated']['sec'],restart=steps['restart']['sec'])
assert summary['journeys']['road']['wait'] < summary['normal']['returnToInvite']*.55
import subprocess,sys
subprocess.run(['node','timing.mjs'],cwd=base,check=True)
subprocess.run(['node','guard.mjs'],cwd=base,check=True)
subprocess.run([sys.executable,'openingProof.py'],cwd=base,check=True)
start=read('opening')
assert start['game']==g and start['previous']==read('build')['source'] and start['script']==h(base/'openingProof.py')
summary['opening']=dict(proof=h(folder/'opening.json'),input=start['now']['network']['input'],gaps=start['now']['network']['raf'])
summary['mixers']={}
for name in ('ordinary','timeout'):
    rel=key+'/mixers/'+name
    log=read(rel)
    assert log['script']==h(base/'soundCheck.mjs') and log['game']==g and log['complete'] and not log['errors']
    history={e['label']:e for e in log['events']}
    assert all(e['clean'] for e in log['events'])
    if name=='timeout':
        first,second=history['start']['taps']
        assert first['state']=='closed' and history['start']['forced'] and second['born']-first['born']>=1750
    tap=lambda label:history[label]['taps'][-1]
    for k in ('start','returned','unmuted'):
        assert tap(k)['signal']>14 and 0<tap(k)['peak']<1
    for k,n in [('muted','unmuted'),('auto-pause','returned')]:
        assert tap(k)['signal']==tap(k+' end')['signal']<tap(n)['signal']
    assert history['muted']['enabled']=='false' and history['unmuted']['enabled']=='true'
    summary['mixers'][name]=dict(proof=h(folder/(rel+'.json')),blur=log['blur'],contexts=len(history['start']['taps']),signal=tap('unmuted')['signal'])
summary.update(player=g,web=web['sha256'],source=source['sha256'],scope='Local scripted gameplay only. First-time human players, target hardware, live hosting, rights and submission remain outstanding.')
(folder/'progression.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),'utf8')
print('RC75',g,summary['normal'],summary['roadPaced'],summary['farmPaced'])
