"""Assemble the offline scrapbook using checked RC50 captures and RC52 startup and player."""
from zipfile import ZipFile, ZIP_STORED
from pathlib import Path
from tempfile import TemporaryDirectory
import hashlib,json,subprocess
here=Path(__file__).resolve().parent
root=here.parents[2]/'Builds'
dest=root/'Production/Parchment'
read=lambda p:json.loads(p.read_text('utf8'))
h=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
meta=read(dest/'build.json')
web=read(dest/'web.json')
old=root/'空碟书房漫游-RC50.zip'
assert h(old)=='7ad77d18c941a1eba7402bac7d4a993fe5222e0b1b1c72d6282201d6e3e63b49'
pack=root/'空碟书房漫游-RC52.zip'
page=root/'神明的桌面-空碟-RC52.html'
assert h(page)==meta['sha256']==web['game']
assert h(root/web['name'])==web['sha256']
prev='a9b12fbdb4'
key=meta['sha256'][:10]
movie=dest/'opening'/key
stream=dest/'arrival'/key
clip=read(movie/'opening.json')
record=read(stream/'stream.json')
assert clip['game']==record['sha256']==meta['sha256']
assert clip['complete'] and record['complete'] and clip['movie']==h(movie/'letter.mp4')
sky=stream/'wait-1280x720-sky.jpg'
assert h(sky)==record['shots'][sky.name]
(movie/'sky.jpg').write_bytes(sky.read_bytes())
items=[movie/'sky.jpg',movie/'letter.mp4',page,root/web['name'],dest/'index.html']
from layout import render
cards=dest/'cards'/key
record=read(cards/'cards.json')
assert record['complete'] and record['sha256']==meta['sha256']
for name in ['child16.jpg','road3076.jpg','night6.jpg']:
    assert h(cards/name)==record['shots'][name]
    items.append(cards/name)
orbit=dest/'orbit'/key
ring=read(orbit/'orbit.json')
assert ring['complete'] and ring['sha256']==meta['sha256'] and ring['script']==h(here/'orbit.mjs')
assert len(ring['shots'])==144
for name,digest in ring['shots'].items():
    assert h(orbit/name)==digest
    items.append(orbit/name)
with ZipFile(old) as z:
    assert z.testzip() is None
    for k in z.namelist():
        if not k.startswith('Production/Asterism/') or k.startswith('Production/Asterism/orbit/'):continue
        d=dest/Path(k).relative_to('Production/Asterism')
        assert d.resolve().is_relative_to(dest) and not d.is_symlink()
        d.parent.mkdir(parents=True,exist_ok=True)
        if d==dest/'index.html':
            s=z.read(k).decode('utf8').replace('RC50','RC52').replace('orbit/'+prev+'/','orbit/'+key+'/')
            assert s.count('orbit/'+key+'/')==2
            s=s.replace(':is(#letters,#faces,#grain)',':is(#arrival,#letters,#faces,#grain)')
            s=s.replace('<a href="#post">','<a href="#arrival">云上的来信　↓</a><a href="#post">')
            target='<section id="post"'
            assert s.count(target)==1
            s=s.replace(target,(here/'album.html').read_text('utf8').replace('__GAME__',key)+'\n'+target)
            s=s.replace('本机实景　·　每 5° 取一帧　·　未发布','试玩与开场为 RC52　·　其余画面与影片录自 RC50　·　未发布')
            d.write_bytes(render(s,key,dest).encode('utf8'))
        else:
            assert prev in d.parts
            d.write_bytes(z.read(k));items.append(d)
assert len(set(items))==len(items)==198
res=dict(game=h(page),movie=h(movie/'letter.mp4'),previous=h(old),files=len(items),checks={})
with ZipFile(pack,'w',ZIP_STORED) as z:
    for p in items:z.write(p,p.relative_to(root).as_posix())
res['preview']=h(pack)
with TemporaryDirectory(prefix='Parchment-',dir=root) as tmp, ZipFile(pack) as z:
    assert z.testzip() is None
    assert all((Path(tmp)/k).resolve().is_relative_to(Path(tmp)) for k in z.namelist())
    z.extractall(tmp)
    for p in items:assert h(p)==h(Path(tmp)/p.relative_to(root))
    for tag,folder in [('original',dest),('extracted',Path(tmp)/'Production/Parchment')]:
        subprocess.run(['node','gallery.mjs',str(folder),prev],cwd=here,check=True)
        report=read(folder/'gallery.json')
        assert report['complete'] and len(report['movies'])==8 and len(report['checks'])==73 and len(report['covers'])==16
        if tag=='original': initial=report
        else:assert initial==report
        res['checks'][tag]=h(folder/'gallery.json')
assert len(set(res['checks'].values()))==1
(dest/'unpacked.json').write_text(json.dumps(res,indent=2),'utf8')
print(res)
