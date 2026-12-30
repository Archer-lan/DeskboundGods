"""Build a self contained static game and run the packed files locally."""
from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
from hashlib import sha256
from tempfile import TemporaryDirectory
import sys,json,subprocess
base=Path(__file__).resolve().parent
root=base.parents[2]
out=root/'Builds'
run=out/'Production/Hourglass'
page=out/'神明的桌面-空碟-RC76.html'
pack=out/'DeskboundGods-RC76-Web.zip'
def read(p):return json.loads(p.read_text('utf8'))
def h(p):return sha256(p.read_bytes()).hexdigest()
if '--stage' in sys.argv:page=run/'game.html'
game=h(page)
assert game==read(run/'build.json')['sha256']
assert page.stat().st_size<8*2**20
lic=next(p for p in [root/'Game/Prayer/node_modules/three/LICENSE',root/'Game/node_modules/three/LICENSE',root/'licenses/three.txt'] if p.exists())
entries={'index.html':page.read_bytes(),'licenses/three.txt':lic.read_bytes()}
with ZipFile(pack,'w') as z:
    for name,body in entries.items():
        info=ZipInfo(name,(2026,12,27,0,0,0))
        info.create_system=3
        info.external_attr=0o100644<<16
        z.writestr(info,body,ZIP_DEFLATED,compresslevel=9)
with ZipFile(pack) as z:
    assert set(z.namelist())==set(entries) and z.testzip() is None
    for k,v in entries.items():assert z.read(k)==v
assert pack.stat().st_size<30*2**20
rec={'name':pack.name,'sha256':h(pack),'bytes':pack.stat().st_size,'game':game,'files':{k:len(v) for k,v in entries.items()}}
print(rec['sha256'],rec['bytes'],flush=True)
if '--pack' not in sys.argv:
    with TemporaryDirectory(dir=base) as folder:
        d=Path(folder)/'web'/'chapter-01'
        with ZipFile(pack) as z:z.extractall(d)
        assert h(d/'index.html')==game
        subprocess.run(['node','QA/embedded.mjs',str(d)],cwd=base,check=True)
        report=sorted((base/'QA'/('embedded-'+game[:10])).glob('*/report.json'))[-1]
        tests=read(report)
        assert tests['source']=='extracted/index.html' and tests['complete'] and tests['sha256']==game
        print('Embedded checks', report.relative_to(root).as_posix(),flush=True)
        (run/'embedded.json').write_bytes(report.read_bytes())
        assert h(d/'index.html')==game and h(pack)==rec['sha256']
(run/'web.json').write_text(json.dumps(rec,ensure_ascii=False,indent=2)+'\n','utf8')

