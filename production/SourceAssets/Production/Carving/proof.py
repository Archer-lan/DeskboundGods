"""Assemble and re-open an offline RC30 review copy, retaining only verified evidence."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED,ZIP_STORED
from tempfile import TemporaryDirectory
import hashlib,json,sys,subprocess
base=Path(__file__).resolve().parent
out=base.parents[2]/'Builds'
dest=out/'Production/Carving'
read=lambda p:json.loads(p.read_text('utf8'))
get=lambda name:read(dest/(name+'.json'))
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
encode=lambda d:json.dumps(d,ensure_ascii=False,indent=2)+'\n'
build=get('build')
cur,old=build['sha256'],build['source']
a,b=cur[:10],old[:10]
entry=out/'神明的桌面-空碟-RC30.html'
assert sha(entry)==sha(dest/'game.html')==cur and entry.stat().st_size<8388608
page=dest/'index.html'
page.write_text((base/'review.html').read_text('utf8').replace('__CURRENT__',a).replace('__PREVIOUS__',b),'utf8')
if '--page' in sys.argv:sys.exit()
archive=out/'空碟验收-RC30.zip'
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
    for pic in folder.iterdir():
        if pic.suffix in ('.jpg','.png'):add(pic)
    return r
add(entry)
add(out/web['name'])
for k in ['index.html','web.json','source.json','build.json','Firefox/current.json']:local(k)
driver('embedded')
perf=driver('meter')
measured=out/'空碟性能复测-RC30.html'
assert perf['diagnostic']==sha(measured) and perf['script']==sha(base/'meter.mjs') and perf['observer']==sha(base/'meter.inc')
assert perf['summary']['firstBlocks']>0 and len(perf['turns'])==3
add(measured)
local('meter.jpg')
local('meter-turns.jpg')
m=collect(a+'/lens')
prior=collect(b+'/lens',old)
assert m['script']==prior['script']==sha(base/'lens.mjs')
assert set(prior['cases'])=={'road','reverse','narrow','calm'}
for k,d in prior['cases'].items():
    end=m['cases'][k]['end']
    assert d['end']['digest']==end['digest'] and end['events'].count('take')==end['events'].count('reviewEnd')==1
assert 'skip' in m['cases']
bounds=lambda r:r['cases']['narrow']['views']['97']['rect']
assert bounds(prior)[0]<0 and bounds(prior)[2]>390 and 0<bounds(m)[0]<bounds(m)[2]<390
repro=driver('RC29-resume',old)
fix=driver('RC30-resume')
assert not repro['cases'][0]['open'] and len(fix['cases'])==3 and fix['script']==repro['script']==sha(base/'recover.mjs')
for case in fix['cases']:
    assert case['open'] and all(case['paused'][k]==case['after'][k] for k in ['run','tick','food','life'])
count=lambda item:len(item.get('checks',[]))+sum(len(v['checks']) for v in item['cases'].values())
checks={'lens':count(m),'resume':len(fix['checks'])}
for section in ['host','QA','history','first','tracking','portraits','pour','tour']:
    item=collect(section+'/'+a+'/'+('village' if section=='QA' else section))
    checks[section]=count(item)
fx=get('Firefox/current')
assert fx['complete'] and fx['sha256']==cur and len(fx['runs'])==7
warnings=set()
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
movies={}
for name,story in [('Lanterns','lamp'),('Wheat','water')]:
    t=driver(name)
    assert t['script']==sha(base/'take.mjs') and t['mixScript']==sha(base/'mix.inc')
    film=name+'.mp4'
    assert sha(dest/film)==t['video']
    local(film)
    start,end=t['start'],t['state']
    assert start['story']==end['story']==story and end['takes']==end['ends']==1
    assert all(start[k]==end[k] for k in ['food','stock','gift','served'])
    audio=t['audio']
    assert audio['timestampDiscontinuities']==audio['counter']['errors']==audio['stereo']['duplicate']==0
    assert 0<audio['stereo']['loudest']<1 and audio['counter']['checked']>1000000
    assert [s['codec_name'] for s in t['streams']]==['h264','aac']
    movies[name]={'seconds':t['streams'][0]['duration'],'events':t['timeline'],'sha256':t['video']}
summary={'build':cur,'web':web['sha256'],'source':src['sha256'],'checks':checks,
 'firefox':sum(d['checks'] for d in fx['runs'].values()),'warnings':sorted(warnings),
 'paired':list(prior['cases']),'narrow':[bounds(prior),bounds(m)],'films':movies,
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
with TemporaryDirectory(dir=out,prefix='RC30-') as tmp, ZipFile(archive) as z:
    d=Path(tmp)
    assert z.testzip() is None and len(z.namelist())==len(set(z.namelist()))==len(files)
    z.extractall(d)
    assert all(sha(d/k)==digest for k,digest in read(d/'Production/Carving/checksums.json').items())
    subprocess.run(['node','gallery.mjs',str(d/'Production/Carving')],cwd=base,check=True)
result={'archive':archive.name,'sha256':sha(archive),'bytes':archive.stat().st_size,'files':len(files),'extracted':True}
(dest/'verified.json').write_text(encode(result),'utf8')
print(result,checks,summary['firefox'])

