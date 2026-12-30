"""Compose the new opening without writing any previous build."""
from pathlib import Path
import subprocess,json,sys,hashlib
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parent))
from Compass import build
old=build.load
out=here.parents[2]/'Builds'
root=out/'Production/Sunrise'
one=build.once
def load(name):
    s=old(name)
    if name=='build.mjs':
        s=one(s,"'Production/Hearth'","'Production/Sunrise'").replace('RC12','RC20')
        s="import {bind as openingSetup,stage as newStage} from '../Sunrise/compose.mjs'\n"+s
        s=one(s,'  lightKit(api,','  openingSetup(api,{resolve,text,edit,additions})\n  lightKit(api,')
        s=one(s,'    const original=text(file)','    const original=file===local("Director","index.js")?newStage(text(file),edit,text):text(file)')
        s=one(s,'const packed=trays(data)',"""const packed=trays(data)
additions.push(resolve('../Linen/shade.mjs'),resolve('../Linen/closing.css'))
page=edit(page,'</head>','<style>'+text('../Linen/closing.css')+text('../Sunrise/opening.css')+'</style></head>')""")
    return s
if __name__=='__main__':
    build.load=load
    build.make()
    page=out/'神明的桌面-空碟-RC20.html'
    data=page.read_bytes()
    assert data==(root/'game.html').read_bytes()
    assert hashlib.sha256(data).hexdigest()==json.loads((root/'build.json').read_bytes())['sha256']
    assert all(t in data for t in [b'sunGlaze',b'RC20',b'@media (aspect-ratio > 1/1)',b'backdrop-filter:none'])
    assert len(data)<8388608
