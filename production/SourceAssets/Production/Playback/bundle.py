from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
import json
from extract import builds, output, digest, reference, extract
from verify import main

def bundle():
    main()
    results=json.loads((output/'evidence.json').read_text('utf8'))
    assert results['game']==reference
    page=builds/'空碟验机-RC75.html'
    assert results['portable']['build']==digest(page)
    path=builds/'空碟验机-RC75.zip'
    content={'index.html':page,'licenses/three.txt':output/'release/licenses/three.txt',
             '使用说明.txt':Path(__file__).with_name('help.txt')}
    with ZipFile(path,'w',compression=ZIP_DEFLATED) as zipfile:
        for k,src in content.items():
            item=ZipInfo(k,(2026,12,30,0,0,0))
            item.external_attr=0o100644<<16
            zipfile.writestr(item,src.read_bytes(),compress_type=ZIP_DEFLATED,compresslevel=9)
    with ZipFile(path) as zipfile:
        assert zipfile.testzip() is None and zipfile.namelist()==list(content)
        for name,src in content.items():
            assert zipfile.read(name)==src.read_bytes()
    extract()
    record=dict(sha256=digest(path),bytes=path.stat().st_size,name=path.name,
                entries={k:digest(f) for k,f in content.items()},proof=digest(output/'evidence.json'))
    (output/'bundle.json').write_bytes(json.dumps(record,ensure_ascii=False,indent=2).encode())
    print(record['sha256'],record['bytes'])

if __name__=='__main__':bundle()
