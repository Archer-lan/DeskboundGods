"""Replay the actual web archive in two cross-origin frames with different policies."""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile
from tempfile import TemporaryDirectory
import json,subprocess,sys
base=Path(__file__).resolve().parent
builds=base.parents[2]/'Builds'
folder=sys.argv[1] if len(sys.argv)>1 else 'Folio'
assert folder in ['Loupe','Folio']
src=builds/'Production'/folder
web=json.loads((src/'web.json').read_bytes())
archive=builds/web['name']
h=lambda f:sha256(f.read_bytes()).hexdigest()
assert h(archive)==web['sha256']
with TemporaryDirectory(dir=base,prefix='local-') as d:
    with ZipFile(archive) as z:
        assert z.testzip() is None
        entry=Path(z.extract('index.html',d))
    assert h(entry)==web['game']==h(src/'game.html')
    subprocess.run(['node','host.mjs',str(entry),folder],cwd=base,check=True)

