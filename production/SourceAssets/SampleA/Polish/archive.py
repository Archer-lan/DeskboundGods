"""Verify and package only the current playable art sample, its evidence and its source."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from hashlib import sha256
from tempfile import TemporaryDirectory
import json,subprocess
live=Path(__file__).resolve().parent
root=live.parents[2]
out=root/'Builds'
game=root/'Game/Prayer'
proof=out/'SampleA_Evidence/Polish'
page=out/'双辫子试玩-A5.html'
def sha(p):
    return sha256(p.read_bytes()).hexdigest()
def data(n):
    return json.loads((proof/(n+'.json')).read_text(encoding='utf-8'))
def verify(p,d):
    assert p.is_file() and sha(p)==d,p
def bundle(name,folder,paths):
    items={p.relative_to(folder).as_posix():p for p in paths}
    path=out/name
    with ZipFile(path,'w',compression=ZIP_DEFLATED,compresslevel=8) as z:
        for name,p in sorted(items.items()):
            z.write(p,name)
    with ZipFile(path) as z:
        assert z.testzip() is None and set(z.namelist())==set(items)
        for name,p in items.items():
            assert z.read(name)==p.read_bytes()
    print(path.name,len(items),path.stat().st_size)
    return {'sha256':sha(path),'files':len(items),'bytes':path.stat().st_size}
b=data('build')
h=sha(page)
assert page.stat().st_size==b['bytes'] and h==b['sha256']
verify(out/'试玩-R4b.html',b['sourceGame'])
src=set()
for key,digest in b['files'].items():
    verify(root/key,digest)
    src.add(root/key)
proofs={page,proof/'index.html',proof/'build.json',proof/'review.json',proof/'grip.log'}
for name in ['film','garden','interact','paths','geometry']:
    r=data(name)
    assert r['sha256']==h
    proofs.add(proof/(name+'.json'))
    if name in ['film','garden']:
        filename='meal.mp4' if name=='film' else 'garden.mp4'
        verify(proof/filename,r['video'])
        proofs.add(proof/filename)
        verify(live/('run.mjs' if name=='film' else 'garden.mjs'),r['script'])
        assert len(r['samples'])==(640 if name=='film' else 480)
        assert all(s['fit'] and not s['gray'] and s['meshCount']==2 for s in r['samples'])
        for shot in r['shots']:
            verify(proof/shot['name'],shot['hash'])
            proofs.add(proof/shot['name'])
    if name=='paths':
        verify(live/'paths.mjs',r['tool'])
        assert r['pass'] and not r['issues'] and len(r['routes'])==3
        for item in r['routes'].values():
            verify(root/item['reference'],item['sourceSHA256'])
            src.add(root/item['reference'])
            assert all(item['comparison'][f] for f in ('night','inputs','log'))
            assert len(item['identity']['models'])==1 and item['restart']['samePose']
            for shot in item['shots']:
                proofs.add(proof/shot['name'])
    if name=='interact':
        verify(live/'interact.mjs',r['script'])
        assert len(r['layouts'])==3 and len(r['deliveries'])==5 and not r['errors']
        for delivery in r['deliveries']:
            assert delivery['portionsAtMeal']==6 and delivery['firstSmile']>delivery['moments'][3][0]
            assert delivery['wave']['joy']==1
        for shot,digest in r['shots'].items():
            verify(proof/(shot+'.png'),digest)
            proofs.add(proof/(shot+'.png'))
    if name=='geometry':
        for file,digest in r['files'].items():
            verify(live/file,digest)
        verify(proof/'grip.log',r['bodyLog'])
        assert sum(x['frames'] for x in r['bowl'][-1]['measures'].values())==808
        water=r['water']
        for file,digest in water['source'].items():
            verify(live/file,digest)
            src.add((live/file).resolve())
        assert water['pass'] and water['samples']==3008 and water['maxYSpreadH']<1e-6
        stats=r['bowl'][-1]['stats']
        assert stats['bothPass']==108 and stats['bothValid']==252
review=data('review')
verify(proof/'index.html',review['sha256'])
assert review['playable'] and not review['errors'] and len(review['times'])==12
assert all(k.split('#')[0] in {p.name for p in proofs} for k in review['links'])
src.update([p for p in live.iterdir() if p.is_file() and p.suffix in {'.md','.js','.mjs','.py','.html'}])
src.update([game/f for f in ['package.json','package-lock.json','tsconfig.json','vite.config.ts']])
src.update([game/'tests'/f for f in ['browser.mjs','play.mjs','meal.mjs']])
src.update([game/'tools/serve.mjs',out/'试玩-R4b.html',out/'SampleA_Evidence/EmptyDish/build.json',live.parent/'Origins.json'])
sources='双辫子源码-A5.zip'
code=bundle(sources,root,src)
media=bundle('双辫子验收-A5.zip',out,proofs)
# Rebuild with shared dependencies in a fresh, isolated working directory.
(game/'test-output').mkdir(exist_ok=True)
with TemporaryDirectory(dir=game/'test-output',prefix='a5-') as tmp:
    folder=Path(tmp)
    with ZipFile(out/sources) as archive:
        assert all((folder/key).resolve().is_relative_to(folder) for key in archive.namelist())
        archive.extractall(folder)
    stage=folder/live.relative_to(root)
    result=subprocess.run(['node','build.mjs'],cwd=stage,capture_output=True)
    assert result.returncode==0,result.stderr[-500:]
    verify(folder/page.relative_to(root),h)
with TemporaryDirectory(dir=game/'test-output',prefix='a5-proof-') as tmp:
    folder=Path(tmp)
    with ZipFile(out/'双辫子验收-A5.zip') as z:
        assert all((folder/key).resolve().is_relative_to(folder) for key in z.namelist())
        z.extractall(folder)
    for p in proofs:
        verify(folder/p.relative_to(out),sha(p))
report={'page':h,'source':code,'proof':media,'repeatedBuild':True,'sharedDependencies':True,'scope':'A5, internal checks only','evidence':{p.relative_to(out).as_posix():sha(p) for p in sorted(proofs)}}
(proof/'release.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Rebuilt',h)
