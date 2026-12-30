"""Package the two public builds after npm run build:game. Python 3 standard library."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from hashlib import sha256
base=Path(__file__).resolve().parent
license_data=(base/'licenses/three.txt').read_bytes()
for version,folder,file in [(75,base/'showcase',base/'showcase/Play.html'),(76,base,base.parent/'public/play.html')]:
    data=file.read_bytes()
    path=folder/('DeskboundGods-RC%d-Web.zip'%version)
    with ZipFile(path,'w') as z:
        for name,content in [('index.html',data),('licenses/three.txt',license_data)]:
            info=ZipInfo(name,(2026,12,30,0,0,0))
            info.external_attr=0o100644<<16
            info.create_system=3
            z.writestr(info,content,ZIP_DEFLATED,compresslevel=9)
    with ZipFile(path) as z:
        assert z.testzip() is None and z.read('index.html')==data and z.read('licenses/three.txt')==license_data
    print(version,sha256(path.read_bytes()).hexdigest(),len(data))
view=base/'showcase'
(view/'SHA256.txt').write_bytes(''.join(sha256(f.read_bytes()).hexdigest()+'  '+f.name+'\n' for f in sorted(view.iterdir()) if f.is_file() and f.name!='SHA256.txt').encode())
