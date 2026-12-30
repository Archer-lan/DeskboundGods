"""Run the unmodified RC19 web ZIP in Chromium, then verify and copy evidence.

Requires Python 3, Node, a local Chrome binary (or CHROME), and npm ci in
Game/Prayer. Run build.py and web.py in this directory before this script.
No QA fixtures, game clock changes or private observation mode.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile
from hashlib import sha256
import json
import subprocess
import shutil

base = Path(__file__).resolve().parent
out = base.parents[2] / 'Builds'
output = out / 'Production' / 'Compass'


def read(p):
    return json.loads(p.read_text(encoding='utf8'))


def digest(p):
    return sha256(p.read_bytes()).hexdigest()


def main():
    web = read(output / 'web.json')
    build = read(output / 'build.json')
    assert build['id'] == 'RC19'
    assert web['game'] == build['sha256']
    assert web['name'] == 'DeskboundGods-RC19-Web.zip'
    path = out / web['name']
    assert digest(path) == web['sha256']
    assert path.stat().st_size == web['bytes']
    assert digest(out / '神明的桌面-空碟-RC19.html') == web['game']
    with TemporaryDirectory(prefix='playthrough-', dir=base) as tmp:
        with ZipFile(path) as z:
            assert sorted(z.namelist()) == ['index.html', 'licenses/three.txt']
            assert z.testzip() is None
            assert {i.filename: i.file_size for i in z.infolist()} == web['files']
            z.extractall(tmp)
        game = Path(tmp) / 'index.html'
        assert digest(game) == web['game']
        print('RC19 web SHA-256', web['sha256'], 'entry', web['game'], flush=True)
        subprocess.run(['node', 'playthrough.mjs', str(game)], cwd=base, check=True)
        assert digest(game) == web['game'] and digest(path) == web['sha256']
    run = output / 'Runs' / web['game'][:12]
    info = read(run / 'complete.json')
    assert info['entry'] == 'extracted/index.html'
    assert info['build'] == 'RC19' and info['sha256'] == web['game']
    assert info['complete'] and not info['errors']
    assert info['script'] == digest(base / 'playthrough.mjs')
    assert read(output / 'build.json')['sha256'] == info['sha256']
    assert read(output / 'web.json') == web
    reply = next(e for e in info['steps'] if e['event'] == 'reply')
    assert digest(run / 'live-letter.png') == reply['png']
    assert (run / 'live-letter.png').stat().st_size == reply['bytes']
    assert info['steps'][-1]['event'] == 'restart'
    info['web'] = {k: web[k] for k in ['name', 'sha256', 'game', 'bytes']}
    info['wrapper'] = digest(Path(__file__))
    (run / 'complete.json').write_text(json.dumps(info, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
    shutil.copyfile(run / 'live-letter.png', output / 'live-letter.png')
    target = output / 'Complete'
    target.mkdir(exist_ok=True)
    assert {'01-prayer.jpg', '09-ending.jpg', '11-reply.jpg'} <= set(info['shots'])
    for name, shot in info['shots'].items():
        assert Path(name).name == name and name.endswith('.jpg')
        source = run / 'Complete' / name
        assert digest(source) == shot['sha256']
        shutil.copyfile(source, target / name)
    shutil.copyfile(run / 'complete.json', output / 'complete.json')
    print('Verified', len(info['steps']), 'events and PNG', reply['png'], flush=True)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run Python without -O to retain the verification checks')
    main()
