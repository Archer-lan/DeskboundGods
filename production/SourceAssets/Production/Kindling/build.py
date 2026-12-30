"""Build the RC20 material update via the locked engine source. No node_modules writes."""
from pathlib import Path
from hashlib import sha256
import json,sys
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parent))
from Sunrise import build as sunrise
build=sunrise.build
edit=build.once
root=here.parents[2]/'Builds'
out=root/'Production/Kindling'
def load(name):
    js=sunrise.load(name)
    if name=='build.mjs':
        js=js.replace("Production/Sunrise","Production/Kindling").replace('RC20','RC20b')
        js="import {wire} from '../Kindling/wire.mjs'\n"+js
        js=edit(js,'  openingSetup(api,','  wire(api,{text,edit,additions,resolve})\n  openingSetup(api,')
    return js
if __name__=='__main__':
    build.load=load
    build.make()
    data=(root/'神明的桌面-空碟-RC20b.html').read_bytes()
    assert data==(out/'game.html').read_bytes()
    assert len(data)<8388608 and b'kilnPaint' in data and b'RC20b' in data
    assert sha256(data).hexdigest()==json.loads((out/'build.json').read_bytes())['sha256']

