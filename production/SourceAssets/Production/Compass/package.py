"""RC19 local evidence, reproducible source and independent review bundle."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from tempfile import TemporaryDirectory
from hashlib import sha256
import json,re,sys,subprocess
base=Path(__file__).resolve().parent
root=base.parents[2]
game=root/'Game/Prayer'
out=root/'Builds'
run=out/'Production/Compass'
page=out/'神明的桌面-空碟-RC19.html'
def digest(p):return sha256(p.read_bytes()).hexdigest()
def read(p):return json.loads(p.read_text('utf8'))
def load(k):return read(run/(k+'.json'))
def write(k,value):(run/(k+'.json')).write_text(json.dumps(value,indent=2,ensure_ascii=False)+'\n','utf8')
def bundle(name,files):
    dest=out/name
    with ZipFile(dest,'w',compression=ZIP_DEFLATED,compresslevel=6) as z:
        for key,p in sorted(files.items()):
            assert not Path(key).is_absolute() and '..' not in Path(key).parts and p.is_file(),key
            z.write(p,key)
    with ZipFile(dest) as z:
        assert z.testzip() is None and set(z.namelist())==set(files)
        for key,p in files.items():assert z.read(key)==p.read_bytes(),key
    return dict(name=name,bytes=dest.stat().st_size,files=len(files),sha256=digest(dest))

h=digest(page)
build=load('build')
assert h==build['sha256']==digest(run/'game.html') and build['id']=='RC19' and page.stat().st_size<8388608
sources={path:root/path for path in build['files']}
for key,f in sources.items():assert digest(f)==build['files'][key],key
origin=read(base/'asset-origin.json')
assert len(origin['tripo'])==47 and len(origin['sound'])==15
assert all(row['runtimeSHA256']==build['files'][row['runtime']] for row in origin['tripo'].values())
assert all(t['sha256']==build['files'][k] for k,t in origin['sound'].items())
write('assets',dict(sha256=h,origin=digest(base/'asset-origin.json'),originGame=origin['sha256'],tripo={k:v['runtimeSHA256'] for k,v in origin['tripo'].items()},sound={k:v['sha256'] for k,v in origin['sound'].items()}))
def add(p):sources[p.relative_to(root).as_posix()]=p
for p in [out/'试玩-R4b.html',out/'SampleA_Evidence/EmptyDish/build.json',out/'神明的桌面-空碟-RC14.html',out/'神明的桌面-空碟-RC18.html',game/'package-lock.json',game/'package.json',game/'tsconfig.json',game/'tools/serve.mjs',base/'asset-origin.json',base/'review.html',run/'assets.json',base/'README.md']:add(p)
for p in ['trade.mjs','vocation.js']:add(base.parent/'Atlas'/p)
add(base.parent/'B/PR05/PR05-play.json')
for folder in [base,base/'QA',game/'tests']:
    for p in folder.iterdir():
        if p.is_file() and p.suffix in ['.js','.mjs','.py','.css','.inc','.md'] and p.stem not in ['scenery-check','scenery-frame']:add(p)
for p in (game/'src').rglob('*'):
    if p.is_file():add(p)
for parent in [root/'Game',game]:
    for rel in ['three/LICENSE','esbuild/LICENSE.md']:
        p=parent/'node_modules'/rel
        if p.is_file():sources['licenses/'+p.parent.name+'.txt']=p
sources['README.md']=base/'README.md'
assert not any(k.endswith(('.wav','.dat')) or 'node_modules' in k for k in sources)
source=bundle('空碟源码-RC19.zip',sources)
(game/'test-output').mkdir(parents=True,exist_ok=True)
with TemporaryDirectory(dir=game/'test-output',prefix='compass-') as folder:
    with ZipFile(out/source['name']) as z:z.extractall(folder)
    rebuilt=Path(folder)
    subprocess.run([sys.executable,'build.py'],cwd=rebuilt/base.relative_to(root),check=True)
    assert digest(rebuilt/page.relative_to(root))==h
print('Source archive checked',source,flush=True)
if '--source' in sys.argv:sys.exit(0)
web=load('web')
assert web['game']==h and digest(out/web['name'])==web['sha256']
qa='QA/'+h[:10]+'/'
reports=['complete','paths','edge','details','meter','repeat','shelf','reel','mix-audit','embedded','aspect',qa+'village']
for report in reports:
    r=load(report)
    assert r['complete'] and r['sha256']==h,report
full=load('complete')
assert full['web']['sha256']==web['sha256'] and full['script']==digest(base/'playthrough.mjs') and full['wrapper']==digest(base/'playthrough.py')
assert full['steps'][-1]['event']=='restart' and full['steps'][-1]['tick']==0
assert next(x for x in full['steps'] if x['event']=='reply')['png']==digest(run/'live-letter.png')
for name,frame in full['shots'].items():
    assert Path(name).name==name and digest(run/'Complete'/name)==frame['sha256']
for v in load('details')['views']:assert digest(run/(v['name']+'.jpg'))==v['hash']
assert load('paths')['reference']==load('shelf')['RC18']
assert load('edge')['finish']['served']==6 and load('edge')['before']==load('edge')['after']
probe=out/'空碟性能复测-RC19.html'
assert digest(probe)==load('meter')['diagnostic']==load('repeat')['diagnostic']
net=load('gzip')
assert net['sha256']==h and net['sameFile'] and net['scriptSha256']==digest(base/'startup-bench.mjs')
assert len(net['runs'])==20 and all(row['verified'] for row in net['runs'])
assert len(load('repeat')['runs'])==2
for trial in load('repeat')['runs']:
    assert trial['completed']==20 and any(len(segment['blocks'])>=3 for segment in trial['records'])
    assert len(trial['groups'])==4 and all(v['timing']['samples']==20 for v in trial['groups'])
art=base/'test-output'
rail=read(art/('rail-'+h[:10]+'.json'))
assert rail['complete'] and rail['sha256']==h and not rail['errors']
assert read(art/'rail-check.json')['success']
wood=read(art/'RC19.json')
assert not wood['errors'] and wood['sha256']==h and len(wood['samples'])>=20
prior=read(art/'RC18.json')
assert prior['sha256']==load('shelf')['RC18'] and not prior['errors']
before=read(art/'mallet-before.json')
after=read(art/'mallet-after.json')
assert len(after)==2 and all(len(v['sample'])==5 and all(k['frames']==0 for k in v['sample']) for v in after)
write('workshop',dict(sha256=h,prior=prior,now=wood,before=before,after=after))
write('railway',dict(sha256=h,live=rail,geometry=read(art/'rail-check.json')))
assert load('reel')['video']==load('mix-audit')['video']==digest(run/'VillageDay.mp4')
assert load('aspect')['firstMeal']
q=load(qa+'queue')
assert q['sha256']==h and q['unchanged'] and q['shared']==0 and q['projected']==0
checks={k:len(v['checks']) for k,v in load(qa+'village')['cases'].items()}
assert len(checks)==6 and sum(checks.values())>=187
shot=read(base/'vocation-frames.json')
hit=read(base/'scenery-RC19.json')
assert hit['htmlSha256']==shot['build']==h and not hit['errors'] and not shot['errors']
assert len(shot['seen'])==12 and shot['meal'][-1]['eaten']==6
for v in hit['views']:
    assert len(v['hits'])==13 and all(i['inside'] and i['hit']==k for k,i in v['hits'].items())
for s in ['vocation-frames','vocation-results','scenery-RC19']:write(s,read(base/(s+'.json')))
assert digest(out/'神明的桌面-空碟-RC18.html')==load('shelf')['RC18']
for name,row in load('shelf')['frames'].items():assert digest(run/(name+'.jpg'))==row['hash']
review_html=(base/'review.html').read_text(encoding='utf8')
for item in load('reel')['timeline']:
    review_html=review_html.replace('@'+item['name']+'@',str(max(0,item['ms']-510)/1000))
assert not re.search('data-time="@',review_html)
(run/'index.html').write_text(review_html,encoding='utf8')
includes=[run/'index.html',run/'railway.json',run/'workshop.json',run/'gzip.json',probe,run/'meter.jpg',run/'timing-fine.jpg',run/'timing-lite.jpg']
includes.extend(run/'Complete'/k for k in full['shots'])
for href in set(re.findall(r'(?:href|src)="([^"]+)"',(run/'index.html').read_text('utf8'))):
    if href=='release.json':continue
    f=(run/href).resolve()
    assert f.is_file() and f.is_relative_to(out),href
    includes.append(f)
info=dict(id='RC19',status='local candidate only',pending=['human first plays','target devices','Firefox','production host','submission rights and schedule','owner approval'],sha256=h,bytes=page.stat().st_size,web=web,source=source,
   realTime=dict(started=full['started'],finished=full['finished'],screens=len(full['shots']),records=len(full['steps']),reply=digest(run/'live-letter.png')),
   startup=[{'rate':rate,'warm':warm,'within':sum(r['firstActionWithinTarget'] for r in net['runs'] if r['profile']==rate and r['warm']==warm)} for rate in (20,8) for warm in (False,True)],
   embedded={k:len(v['checks']) for k,v in load('embedded')['cases'].items()},performance=load('repeat')['diagnostic'],
   tests=checks,total=sum(checks.values()),queueSamples=len(q['points']),queueShared=q['shared'],queueProjected=q['projected'],roles=shot['seen'],
   targets=[[v['width'],v['height'],len(v['hits'])] for v in hit['views']],video=load('reel')['video'],seconds=float(load('reel')['streams'][0]['duration']),
   pictures={f.name:digest(f) for f in includes if f.suffix=='.jpg'})
write('release',info)
for size in ['1024','1280','1620']:
    record=load(size+'-orbit')
    assert record['complete'] and record['sha256']==h
    for view in ['atlas','east','reverse','west','diagonal','evening']:
        shot=record['frames'][view]
        assert shot['inside'] and shot['sha256']==digest(run/(size+'-'+view+'.jpg'))
    includes.append(run/(size+'-orbit.json'))
for k in ['release','assets','build','web','scenery-RC19','vocation-frames','vocation-results',qa+'queue']+reports:includes.append(run/(k+'.json'))
includes.extend((run/qa).glob('*.jpg'))
review={f.relative_to(out).as_posix():f for f in includes}
for name in ['RC18-343.jpg','RC19-343.jpg','RC19-300.jpg','rail-'+h[:10]+'-stop.jpg','rail-'+h[:10]+'-restarted.jpg']:
    review['Production/Compass/Proof/'+name]=art/name
review['README.md']=base/'README.md'
review['licenses/three.txt']=sources['licenses/three.txt']
print('Review archive checked',bundle('空碟验收-RC19.zip',review))
