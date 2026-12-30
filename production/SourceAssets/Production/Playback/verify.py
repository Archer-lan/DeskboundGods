"""Offline regression checks. Rebuild aggregate values from run data and keep the three scopes separate."""
import json, math, statistics, sys
from pathlib import Path
from extract import builds, digest, extract, output, reference

here = Path(__file__).resolve().parent
def read(path):
    return json.loads(path.read_text('utf8'))
def stats(samples):
    return dict(n=len(samples), median=round(statistics.median(samples),3),
                p95=round(sorted(samples)[math.ceil(len(samples)*.95)-1],3),
                max=round(max(samples),3),over50=sum(x>50 for x in samples),over100=sum(x>100 for x in samples))

def route(folder, gift):
    loc = output/folder
    r = read(loc/'result.json')
    assert r['script']==digest(here/'hitches.mjs') and r['sha256']==reference
    assert r['complete'] and not r['errors'] and r['trace']==digest(loc/'frames.json')
    for name,d in r['shots'].items():
        assert digest(loc/name)==d
    steps={row['event']:row for row in r['steps']}
    assert list(steps)[-5:]==['invitation','supper','gift','seated','restart']
    assert steps['invitation']['food']==steps['supper']['plates']==6
    assert steps['seated']['seated'] and steps['seated']['gift']==gift
    assert steps['seated']['bridge']==(gift=='trip')
    assert steps['restart']['tick']==steps['restart']['food']==0 and steps['restart']['invited']==-1
    q=read(loc/'frames.json')
    for duration in (230,730):
        j=steps['hitch-'+str(duration)]
        for z in [j['old'],j['now']]:
            assert z['visible'] and z['focus'] and not z['paused']
        assert j['old']['active']=='true' and j['now']['active']==('true' if duration==230 else 'false')
        assert any(abs(start-j['old']['ts'])<12 and abs(dt-duration)<20 for start,dt in q['tasks'])
    assert steps['recover']['ok']
    seq=q['frames']
    gaps=[[round(a[0],1),round(b[0]-a[0],1)] for a,b in zip(seq,seq[1:]) if b[0]-a[0]>50]
    return dict(gpu=r['hardware'],ses=digest(loc/'result.json'),shots=len(r['shots']),clockMsOver50=gaps,
                events={k:v['sec'] for k,v in steps.items()},gift=gift,plates=6,restore=True)
def measure(name,card):
    stem=f'{name}-{card}-release-full'
    file=output/(stem+'.json')
    src=read(file)
    assert src['sha256']==reference and not src['instrument']
    assert src.get('probe',src.get('probeSha256'))==digest(here/(name+'.mjs'))
    assert src['profile']==card and len(src['runs'])==3
    times=[];subs=[];response=[];esc=[];slow=[];durations=[]
    for run in src['runs']:
        i=run['index']
        dur=run.get('durationMs',run.get('ms'))
        durations.append(dur)
        assert dur>=30000
        assert all(row[1:]==([1280,720] if card=='apu' else [1920,1080]) for row in run['buffers'])
        if name=='drags':
            env=run['env']; gpu=env['gpu']
            assert env['focus'] and env['visibility']=='visible' and not env['gated'] and not env['lab']
            assert not run['interruptions'] and run['diagnostic'] is None
            assert run['simulation']['savedMinusReconstructed']==run['simulation']['reconstructedSkippedMs']==0
            frames=run['rafGapsMs'];submit=run['submissionGapsMs']
            assert len(run['gestures'])==9
            for row in run['gestures']:
                assert row['endReached'] and row['pixelError']<=1 and row['visibleSubmissions']>=1
                response.append(row['edgeToCookieMs']);esc.append(row['escapeToGoneMs'])
        else:
            raw=output/f'{stem}-{i}.json'
            assert digest(raw)==run['sha256']
            log=read(raw);gpu=log['gpu']
            assert log['clean'] and not log['interruptions'] and log['diagnostic'] is None
            assert log['save']['tilts']==18 and 0<log['save']['cup']<256000
            arr=log['frames'][:run['frames']]
            frames=[round(b['t']-a['t'],3) for a,b in zip(arr,arr[1:])]
            submit=[round(b['submit']-a['submit'],3) for a,b in zip(arr,arr[1:])]
            assert len(run['steps'])==9
            for row in run['steps']:
                assert row['active']>2 and row['start']<=row['first']<row['up']<=row['stop']
                assert abs(row['delay']-row['stop']+row['up'])<.001
                response.append(row['delay'])
        assert ('AMD' if card=='apu' else 'NVIDIA') in gpu
        assert len(frames)==len(submit)==run['frames']-1
        times.extend(frames);subs.extend(submit)
        slow.extend([[i,j,x,y] for j,(x,y) in enumerate(zip(frames,submit)) if max(x,y)>50])
    for values,key in [(times,'intervals'),(response,'release' if name=='pour' else 'edgeToCookie')]:
        assert all(src['aggregate'][key][k]==v for k,v in stats(values).items())
    assert len(response)==27
    return dict(evidence=digest(file),gpu=gpu,draw=run['buffers'][-1][1:],seconds=round(sum(durations)/1000,3),
                frames=stats(times),submits=stats(subs),input=stats(response),cancel=stats(esc) if esc else None,slow=slow)

def verify_portable(result):
    about=read(output/'bench.json')
    assert about['source']==reference and about['sha256']==digest(builds/about['file'])!=reference
    for k,v in about['parts'].items():
        assert digest(here/k)==v
    data=dict(build=about['sha256'],scope='Additional instrumented local test only. Fresh measurements on reload.',runs={})
    keys=set('schema game reference scope browser frames submissions activeSeconds firstMs cookie cup tick storage saveTotal lastTick lastStage restarts skippedMs partitions tail dropped sizes windows stages issues'.split())
    for name in ['local-chrome-quick','local-edge-quick','local-chrome-full']:
        folder=output/name
        proof=read(folder/'proof.json')
        assert proof['build']==about['sha256'] and proof['probe']==digest(here/'portableTest.mjs')
        assert proof['ok'] and not proof['errors'] and not proof['external']
        for fn,h in proof['files'].items():
            assert digest(folder/fn)==h
        basic=read(folder/'basic.json')
        model=read(folder/'model.json')
        resumed=read(folder/'resumed.json')
        assert proof['profile'] in model.pop('renderer')
        assert model==basic and set(basic)==set(resumed)==keys
        assert basic['reference']==reference and all(not x for x in basic['issues'].values())
        assert basic['frames']['n']==basic['submissions']['n']==sum(x['n'] for x in basic['stages'].values())
        assert basic['cookie']['n']==basic['cup']['n']==proof['n']
        assert .7<=resumed['activeSeconds']-basic['activeSeconds']<=1.65 and resumed['partitions']>basic['partitions']
        if proof['full']:
            assert basic['activeSeconds']>=103 and len(basic['windows'])>=3
            assert basic['tick']['n']>=2040 and basic['storage']['n']>=20
            assert all(z['span']>=30000 for z in basic['windows'])
        else:
            assert proof['restored'] and proof['n']==2
            reloaded=read(folder/'reloaded.json')
            assert set(reloaded)==keys and reloaded['lastTick']>resumed['lastTick']
            assert reloaded['cookie']['n']==reloaded['cup']['n']==0
        data['runs'][name]=dict(proof=digest(folder/'proof.json'),report=digest(folder/'basic.json'),
                restored=proof.get('restored'),browser=proof['browser'],wall=round(proof['elapsed'],2),
                **{k:basic[k] for k in ('activeSeconds','frames','submissions','cookie','cup','storage','tick','skippedMs','tail','sizes','windows')})
        print(name,basic['browser'],basic['activeSeconds'],basic['tick']['n'],basic['storage']['n'],basic['skippedMs'])
    result['portable']=data

def main():
    extract()
    result=dict(game=reference,routeScope='Injected stalls, pauses and captures. Not a benchmark.',
                routes={k:route(k,v) for k,v in [('farm-apu-01','plot'),('road-rtx-01','trip')]},
                scope='Unchanged game, desktop Chrome, WebGL submissions only. Separate profiles.',
                tests={k+'-'+gpu:measure(k,gpu) for k in ('drags','pour') for gpu in ('apu','rtx')})
    for k,v in result['tests'].items():
        print(k,v['frames'],v['input'],len(v['slow']))
    if '--game-only' in sys.argv:return
    verify_portable(result)
    (output/'evidence.json').write_bytes((json.dumps(result,ensure_ascii=False,indent=2)+'\n').encode())

if __name__=='__main__':main()
