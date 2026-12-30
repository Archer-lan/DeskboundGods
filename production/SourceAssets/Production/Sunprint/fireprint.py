"""Exercise the ZIP contents from a fresh extraction."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from hashlib import sha256
import subprocess,json
here=Path(__file__).resolve().parent
out=here.parents[2]/'Builds'
web=json.loads((out/'Production/Sunprint/web.json').read_text('utf8'))
z=out/web['name']
assert sha256(z.read_bytes()).hexdigest()==web['sha256']
with TemporaryDirectory(dir=here) as tmp,ZipFile(z) as pack:
    entry=Path(pack.extract('index.html',tmp))
    assert sha256(entry.read_bytes()).hexdigest()==web['game']
    subprocess.run(['node','sunprint.mjs',str(entry)],cwd=here/'Mozilla',check=True)
    reports=out/'Production/Sunprint/Firefox'
    chosen=sorted(reports.glob('sunprint-*/report.json'))[-1]
    report=json.loads(chosen.read_text('utf8'))
    assert report['complete'] and not report['errors'] and report['sha256']==web['game']
    result=dict(path=chosen.parent.name,sha256=report['sha256'],report=sha256(chosen.read_bytes()).hexdigest(),images=report['exposures'])
    (reports/'photos.json').write_text(json.dumps(result,indent=2,ensure_ascii=False),'utf8')
