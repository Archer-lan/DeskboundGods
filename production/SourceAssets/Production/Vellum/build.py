"""Build RC19a from the same source graph. Do not modify RC19 or its evidence."""
from pathlib import Path
import hashlib,json,sys
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parent))
from Compass import build
old=build.load
out=here.parents[2]/'Builds'
root=out/'Production/Vellum'
h=lambda b:hashlib.sha256(b).hexdigest()
def load(name):
    s=old(name)
    if name=='build.mjs':
        s=build.once(s,"'Production/Hearth'","'Production/Vellum'").replace('RC12','RC19a')
        s=build.once(s,'const packed=trays(data)',"""const packed=trays(data)
additions.push(resolve('../Vellum/build.py'),resolve('../Vellum/closing.css'))
page=edit(page,'</head>','<style>'+text('../Vellum/closing.css')+'</style></head>')""")
    return s
if __name__=='__main__':
    build.load=load
    build.make()
    old_page=(out/'神明的桌面-空碟-RC19.html').read_bytes()
    assert h(old_page)=='6128744201e15743b563280e86d21b515e037bddee3bf80f8f699ca35eb89b93'
    css=(here/'closing.css').read_bytes()
    expected=old_page.replace(b'Af="RC19 ',b'Af="RC19a ',1).replace(b'DeskboundGods-RC19-',b'DeskboundGods-RC19a-',1)
    expected=expected.replace(b'</head>',b'<style>'+css+b'</style></head>',1)
    actual=(root/'game.html').read_bytes()
    assert h(actual)==json.loads((root/'build.json').read_bytes())['sha256']
    assert actual==(out/'神明的桌面-空碟-RC19a.html').read_bytes()==expected, (h(expected),h(actual))
    (root/'diff.json').write_text(json.dumps(dict(base=h(old_page),build=h(actual),css=css.decode(),allow=['debug build label and save ID','diagnostic filename','epilogue style'],verified=True),indent=2),'utf8')
