from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from hashlib import sha256
import json,subprocess,sys
base=Path(__file__).resolve().parent
out=base.parents[2]/'Builds'
web=json.loads((out/'Production/Moonseed/web.json').read_text('utf8'))
path=out/web['name']
assert sha256(path.read_bytes()).hexdigest()==web['sha256']
with TemporaryDirectory(dir=base) as folder:
    with ZipFile(path) as z:
        assert set(z.namelist())=={'index.html','licenses/three.txt'} and z.testzip() is None
        z.extractall(folder)
    game=Path(folder)/'index.html'
    assert sha256(game.read_bytes()).hexdigest()==web['game']
    subprocess.run(['node','evening.mjs',str(game),sys.argv[1]],cwd=base,check=True)

