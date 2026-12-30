"""Recheck the unpacked game in a headed Firefox process, with ephemeral profiles only."""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from hashlib import sha256
import json,os,subprocess,sys
base=Path(__file__).resolve().parent
moz=base/'Mozilla'
builds=base.parents[2]/'Builds'
records=builds/'Production/Kindling'
dest=records/'Desktop'
temp=base.parent/'Voyage/test-output/moz'
temp.mkdir(exist_ok=True,parents=True)
dest.mkdir(exist_ok=True,parents=True)
sha=lambda f:sha256(f.read_bytes()).hexdigest()
read=lambda f:json.loads(f.read_bytes())
exe=Path(os.environ.get('DBG_FIREFOX',temp/'core/firefox.exe'))
assert not os.environ.get('MOZ_HEADLESS')
assert sha(exe)=='7ed19f3f8f3a35b52e849b16db172f15a2bae0b858cff7511db2143b0bf3122e'
web=read(records/'web.json')
zipfile=builds/web['name']
assert sha(zipfile)==web['sha256']
def adapt(name,changes):
    data=(moz/name).read_text('utf8')
    for a,b in changes:
        assert data.count(a)==1,a
        data=data.replace(a,b)
    path=moz/('generated-window-'+name)
    path.write_bytes(data.encode('utf8'))
    return sha(path)
driver=adapt('firefox.mjs',[
    ("Kindling/Firefox","Kindling/Desktop"),
    ("headless=true","headless=false"),
    ("const prefs={","const prefs={\n 'media.volume_scale':'0.0',"),
    ("platform:capabilities.platformName,headless","platform:capabilities.platformName,headless,mozHeadless:capabilities['moz:headless']??null")])
test=adapt('test.mjs',[
    ("from './firefox.mjs'","from './generated-window-firefox.mjs'"),
    ("sha('firefox.mjs')","sha('generated-window-firefox.mjs')"),
    ("sha('test.mjs')","sha('generated-window-test.mjs')"),
    ("row.boot=await p.ready()", """row.boot=await p.ready()
   row.window=await p.evaluate(()=>{
     const gl=document.querySelector('#desk').getContext('webgl2'),debug=gl.getExtension('WEBGL_debug_renderer_info')
     return {size:[outerWidth,outerHeight],viewport:[innerWidth,innerHeight],screen:[screen.width,screen.height],visible:!document.hidden,focused:document.hasFocus(),renderer:debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)}
   })
   console.log('window',row.window)
   mark('headed Firefox',!p.info.headless&&p.info.mozHeadless!==true&&row.window.visible&&row.window.focused)""")])
out=dict(driver=driver,test=test,recipe=sha(Path(__file__)),complete=False,sha256=web['game'],archive=web['sha256'],profiles={})
jobs=sys.argv[1:] or ['normal','cold','orbit']
with TemporaryDirectory(dir=temp,prefix='desktop-') as folder:
    with ZipFile(zipfile) as archive:
        assert archive.testzip() is None
        entry=Path(archive.extract('index.html',folder))
    assert sha(entry)==web['game']==sha(builds/'神明的桌面-空碟-RC20b.html')
    for mode in jobs:
        assert mode in ['normal','cold','orbit']
        prior=set(dest.glob(mode+'-*'))
        subprocess.run(['node','generated-window-test.mjs',str(entry),mode],cwd=moz,check=True,timeout=150)
        d,=set(dest.glob(mode+'-*'))-prior
        report=read(d/'report.json')
        assert report['complete'] and report['driver']==driver and report['test']==test and not report['errors']
        out['profiles'][mode]={'folder':d.name,'report':sha(d/'report.json'),'frames':{p.name:sha(p) for p in d.glob('*.jpg')}}
assert sha(zipfile)==web['sha256']
if not sys.argv[1:]:
    out['complete']=True
    (dest/'current.json').write_text(json.dumps(out,indent=2)+'\n','utf8')

