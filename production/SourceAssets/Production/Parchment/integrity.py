"""Exercise the ZIP contents from a fresh extraction."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from hashlib import sha256
import subprocess,json
here=Path(__file__).resolve().parent
out=here.parents[2]/'Builds'
web=json.loads((out/'Production/Parchment/web.json').read_text('utf8'))
z=out/web['name']
assert sha256(z.read_bytes()).hexdigest()==web['sha256']
with TemporaryDirectory(dir=here) as tmp,ZipFile(z) as pack:
    entry=Path(pack.extract('index.html',tmp))
    assert sha256(entry.read_bytes()).hexdigest()==web['game']
    subprocess.run(['node','integrity.mjs',str(entry)],check=True,cwd=here)
