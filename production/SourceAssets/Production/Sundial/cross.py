"""Exercise the ZIP contents from a fresh extraction."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from hashlib import sha256
import subprocess,json
here=Path(__file__).resolve().parent
out=here.parents[2]/'Builds'
web=json.loads((out/'Production/Sundial/web.json').read_text('utf8'))
z=out/web['name']
assert sha256(z.read_bytes()).hexdigest()==web['sha256']
with TemporaryDirectory(dir=here) as tmp,ZipFile(z) as pack:
    entry=Path(pack.extract('index.html',tmp))
    assert sha256(entry.read_bytes()).hexdigest()==web['game']
    for mode in ['field','road','mixed','normal','cold','lantern','orbit']:
        peer=[]
        if mode in ['field','mixed','road']:
            subprocess.run(['node','chrome.mjs',mode],cwd=here/'Mozilla',check=True)
            ref=sorted((out/'Production/Sundial/Firefox').glob('chrome-'+mode+'-*/report.json'))[-1]
            data=json.loads(ref.read_text('utf8'))
            assert data['complete'] and data['sha256']==web['game']
            peer=[ref.parent.name]
        subprocess.run(['node','test.mjs',str(entry),mode,*peer],cwd=here/'Mozilla',check=True)
    subprocess.run(['python','check.py'],cwd=here/'Mozilla',check=True)
