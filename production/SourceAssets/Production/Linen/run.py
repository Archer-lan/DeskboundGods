"""Firefox replays of the actual extracted RC19b build. Use a fresh temporary profile for each run."""
from pathlib import Path
from zipfile import ZipFile
from hashlib import sha256
from tempfile import TemporaryDirectory
import os,sys,json,subprocess
base=Path(__file__).resolve().parent
build=base.parents[2]/'Builds'
dest=build/'Production/Linen'
fx=dest/'Firefox'
fx.mkdir(parents=True,exist_ok=True)
data=lambda p:json.loads(p.read_text('utf8'))
h=lambda p:sha256(p.read_bytes()).hexdigest()
meta=data(build/'Production/Linen/web.json')
entry=build/'神明的桌面-空碟-RC19b.html'
archive=build/meta['name']
assert meta['game']==h(entry)==h(build/'Production/Linen/game.html')
assert h(archive)==meta['sha256']
path=base.parent/'Voyage/test-output/moz'
path.mkdir(exist_ok=True,parents=True)
exe=Path(os.environ.get('DBG_FIREFOX',path/'core/firefox.exe'))
assert h(exe).lower()=='7ed19f3f8f3a35b52e849b16db172f15a2bae0b858cff7511db2143b0bf3122e'
run=lambda *args:subprocess.run(['node',*args],cwd=base/'Mozilla',check=True)
jobs=sys.argv[1:] or ['normal','cold','orbit','field','mixed','road','lantern']
with TemporaryDirectory(dir=path,prefix='entry-') as tmp:
    f=Path(tmp)/'index.html'
    with ZipFile(archive) as z:
        assert z.testzip() is None
        z.extract('index.html',tmp)
    assert h(f)==meta['game']
    for mode in jobs:
        pair=[]
        print('checking',mode,flush=True)
        if mode in ('field','mixed','road'):
            run('chrome.mjs',mode)
            pair=[sorted(fx.glob('chrome-'+mode+'-*/report.json'))[-1].parent.name]
        run('test.mjs',str(f),mode,*pair)
        assert h(f)==h(entry)==meta['game']
assert h(archive)==meta['sha256']
if not sys.argv[1:]:subprocess.run([sys.executable,'check.py'],cwd=base/'Mozilla',check=True)
