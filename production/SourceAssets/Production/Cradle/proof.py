"""Assemble and re-open an offline RC31 review copy, retaining only verified evidence."""
from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED,ZIP_STORED
from tempfile import TemporaryDirectory
import hashlib,json,sys,subprocess
base=Path(__file__).resolve().parent
out=base.parents[2]/'Builds'
dest=out/'Production/Cradle'
read=lambda p:json.loads(p.read_text('utf8'))
get=lambda name:read(dest/(name+'.json'))
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
encode=lambda d:json.dumps(d,ensure_ascii=False,indent=2)+'\n'
build=get('build')
cur,old=build['sha256'],build['source']
a,b=cur[:10],old[:10]
entry=out/'神明的桌面-空碟-RC31.html'
assert sha(entry)==sha(dest/'game.html')==cur and entry.stat().st_size<8388608
page=dest/'index.html'
video=get('Hello')
assert video['sha256']==cur and video['complete'] and video['cleanEntry']
names=['黄帽子','双辫子','宽檐帽','红头巾','大胡子','高发髻']
greetings=[e for e in video['timeline'] if e['name']=='greet']
assert len(greetings)==6
chapters=[[0,'开场']]
for step in greetings:
    label=step['label']
    title='黄帽子' if label=='child' else next(name for name in names if name in label)
    chapters.append([round(step['ms']/1000-.87,2),title])
assert {v for _,v in chapters[1:]}==set(names)
page.write_text((base/'review.html').read_text('utf8').replace('__CURRENT__',a).replace('__PREVIOUS__',b).replace('__CHAPTERS__',encode(chapters)),'utf8')
if '--page' in sys.argv:sys.exit()
archive=out/'空碟验收-RC31.zip'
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
cold=driver('latency')
assert cold['prior']==old and cold['script']==sha(base/'latency.mjs')
assert len(cold['rows'])==6 and all(item['entry'] and item['samples']>20 for item in cold['rows'])
for version in ('RC30','RC31'):
    assert len([row for row in cold['rows'] if row['name']==version])==3
perf=driver('meter')
measured=out/'空碟性能复测-RC31.html'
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
prior=collect(b+'/hands',old)
ids=['child','farmer','artisan','driver','bun','braids']
for who in ids:
    case=hands['cases'][who]
    assert case['held']==who and case['cursor'] and case['returned']['follow']==who and not case['returned']['held']
assert hands['script']==prior['script']==sha(base/'fingers.mjs')
for name in ['cart','bringing','distress','first-bite']:
    assert prior['cases'][name]['held'] and not hands['cases'][name]['held']
assert prior['ledger']==hands['ledger'] and hands['ledger']['food']==6 and hands['ledger']['records'][0]['rescuedBy']=='player'
inputs=collect('input/'+a+'/input')
assert inputs['script']==sha(base/'input.mjs') and len(inputs['timed'])==7 and len(inputs['checks'])>=28
fix=driver('RC31-resume')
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
sync=get('sync')
local('sync.json')
assert sync['sha256']==cur and sync['script']==sha(base/'master.py') and sync['output']==video['video']
assert sync['continuousAACPackets']>0 and len(sync['offsetMs'])==2 and max(map(abs,sync['offsetMs']))<70
assert sync['menuTimesMs']==[e['ms'] for e in video['timeline'] if e['name'] in ('pause','resume')]
movies={}
for name in ['Hello']:
    t=driver(name)
    assert t['script']==sha(base/'hello.mjs') and t['mixScript']==sha(base/'mix.inc')
    film=name+'.mp4'
    assert sha(dest/film)==t['video']
    local(film)
    assert len([e for e in t['timeline'] if e['name']=='release'])==6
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
    if details:warnings.add('Capture clock is not monotone. See Hello.json for raw currentFrame pairs. Independent audio marker and endpoints matched.')
    assert 0<audio['stereo']['loudest']<1 and audio['counter']['checked']>1000000
    assert [s['codec_name'] for s in t['streams']]==['h264','aac']
    movies[name]={'clockMonotone':not bool(details),'currentFramePairs':details,'markerSamples':audio['counter']['checked'],'seconds':t['streams'][0]['duration'],'events':t['timeline'],'sha256':t['video']}
summary={'build':cur,'web':web['sha256'],'source':src['sha256'],'checks':checks,
 'firefox':sum(d['checks'] for d in fx['runs'].values()),'warnings':sorted(warnings),
 'people':ids,'firstPress':cold['rows'],'sameLedger':True,'chapters':chapters,'films':movies,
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
with TemporaryDirectory(dir=out,prefix='RC31-') as tmp, ZipFile(archive) as z:
    d=Path(tmp)
    assert z.testzip() is None and len(z.namelist())==len(set(z.namelist()))==len(files)
    z.extractall(d)
    assert all(sha(d/k)==digest for k,digest in read(d/'Production/Cradle/checksums.json').items())
    subprocess.run(['node','gallery.mjs',str(d/'Production/Cradle')],cwd=base,check=True)
result={'archive':archive.name,'sha256':sha(archive),'bytes':archive.stat().st_size,'files':len(files),'extracted':True}
(dest/'verified.json').write_text(encode(result),'utf8')
print(result,checks,summary['firefox'])

