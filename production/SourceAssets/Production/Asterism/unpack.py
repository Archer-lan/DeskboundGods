from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
import subprocess,json,hashlib
root=Path('../../../Builds').resolve()
dest=root/'Production/Asterism'
proof=json.loads((dest/'verified.json').read_text('utf8'))
z=root/'空碟书房漫游-RC50.zip'
assert hashlib.sha256(z.read_bytes()).hexdigest()==proof['preview']
with TemporaryDirectory(dir=root,prefix="UnpackRC50-") as folder, ZipFile(z) as pack:
    assert all((Path(folder)/key).resolve().is_relative_to(Path(folder)) for key in pack.namelist())
    pack.extractall(folder)
    script=Path('gallery.mjs').read_text('utf8')
    test=script[:script.index('const root=')]+'const root='+json.dumps(Path(folder,'Production/Asterism').as_posix())+',id='+json.dumps(proof['game'][:10])+'\n'+script[script.index('const h='):script.index('const build=')]+script[script.index('const page='):script.index('const tour=')]+script[script.index('const log='):]
    subprocess.run(['node','--input-type=module'],input=test.encode('utf8'),check=True)
    r=json.loads(Path(folder,'Production/Asterism/gallery.json').read_text('utf8'))
    assert r==json.loads((dest/'gallery.json').read_text('utf8'))
    report=dict(archive=proof['preview'],files=len(pack.namelist()),check=r)
    (dest/'unpacked.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),'utf8')
    print('identical after unpacking',len(pack.namelist()),len(r['details']),r['live'])
