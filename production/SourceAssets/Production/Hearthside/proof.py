"""Collect only evidence associated with the exact builds and verify the zipped player and preview."""
from pathlib import Path
from zipfile import ZipFile,ZIP_STORED,ZIP_DEFLATED
from tempfile import TemporaryDirectory
import hashlib,json
base=Path(__file__).resolve().parent
out=base.parents[2]/'Builds'
dest=out/'Production/Hearthside'
old=out/'Production/Cartography'
h=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
get=lambda f:json.loads((dest/(f+'.json')).read_text('utf8'))
build=get('build')
g,b=build['sha256'],build['source']
a,r=g[:10],b[:10]
player=out/'神明的桌面-空碟-RC39.html'
assert g==h(player)==h(dest/'game.html')
assert b==h(old/'game.html') and build['bytes']<8388608
assert build['embedded']==get('../Cartography/build')['embedded']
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
for name in ['keys','sweep','pins','walk','tour','arc','input','orbit']:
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
arc=get('../Cartography/arc/'+r+'/arc')
assert arc['sha256']==b and arc['complete']
n=0
for k,row in proof['arc']['cases'].items():
    assert row['pass'] and len(row['travel'])==8
    for u,v in zip(row['travel'],arc['cases'][k]['travel'],strict=True):
        assert u['label']==v['label'] and u['frames']==v['frames']
        n+=len(u['frames'])
assert n==1690
gallery=check('gallery','gallery.mjs')
assert gallery['page']==h(dest/'index.html') and len(gallery['checks'])==56
log=proof['orbit']
prior=get('../Cartography/orbit/'+r+'/orbit')
assert log['cases']==prior['cases'] and prior['sha256']==b
perf={}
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
# The new preview contains both sets of stills, with no dependencies on the game assets at runtime.
files=[dest/'index.html',player,out/web['name']]
for folder,meal in [(dest/'orbit'/a,log),(old/'orbit'/r,prior)]:
    assert len(meal['shots'])==144
    for name,digest in meal['shots'].items():
        assert h(folder/name)==digest
        files.append(folder/name)
preview=out/'空碟书房漫游-RC39.zip'
with ZipFile(preview,'w',ZIP_DEFLATED) as z:
    for f in files:z.write(f,f.relative_to(out).as_posix(),compress_type=ZIP_STORED if f.suffix in ['.jpg','.zip'] else ZIP_DEFLATED)
with TemporaryDirectory(dir=out,prefix='Study-') as tmp,ZipFile(preview) as z:
    assert z.testzip() is None and len(z.namelist())==len(files)
    z.extractall(tmp)
    assert all(h(f)==h(Path(tmp)/f.relative_to(out)) for f in files)
result=dict(game=g,web=web['sha256'],source=src['sha256'],preview=h(preview),angles=angles,poses=n,orbit=len(log['shots']),
            firefox=fx,perf=perf,routeChecks={k:len(v['checks']) for k,v in test['cases'].items()},gallery=len(gallery['checks']),localOnly=True)
(dest/'verified.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),'utf8')
print(result)
