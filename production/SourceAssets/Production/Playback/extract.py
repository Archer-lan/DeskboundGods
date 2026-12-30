"""Recreate the two verified game files in the offline test directory."""
from pathlib import Path
from hashlib import sha256
from zipfile import ZipFile

builds = Path(__file__).resolve().parents[3]/'Builds'
output = builds/'Production/Playback'
web = builds/'DeskboundGods-RC75-Web.zip'
reference = '9e16fd1ce9dc759bdbf36d7738fff9c434c8c37901fba1c28fadb39af3489fd9'

def digest(path):
    return sha256(path.read_bytes()).hexdigest()

def extract():
    assert digest(web) == 'c1795bacf48afd1fdca9919e9ef1a839df133ecc6d33188701b5f0229ef334f5'
    with ZipFile(web) as archive:
        assert archive.namelist() == ['index.html','licenses/three.txt']
        for filename in archive.namelist():
            data = archive.read(filename)
            dst = output/'release'/filename
            if dst.exists():
                assert dst.read_bytes() == data
            else:
                dst.parent.mkdir(parents=True, exist_ok=True)
                dst.write_bytes(data)
    assert digest(output/'release/index.html') == digest(builds/'神明的桌面-空碟-RC75.html') == reference

if __name__ == '__main__':
    extract()
    print(reference)
