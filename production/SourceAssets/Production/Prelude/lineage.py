"""Re-open the playable ZIP. Check actual payloads against runtime files and origin records."""
from base64 import b64decode
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile
import gzip,json,re
base=Path(__file__).resolve().parent
root=base.parents[2]
run=root/'Builds/Production/Prelude'
load=lambda p:json.loads(p.read_text('utf8'))
digest=lambda b:sha256(b).hexdigest()
h=lambda p:digest(p.read_bytes())
short=lambda p:p.resolve().relative_to(root).as_posix()
meta=load(run/'web.json')
web=root/'Builds'/meta['name']
assert h(web)==meta['sha256']
with ZipFile(web) as z:
    assert z.testzip() is None and sorted(z.namelist())==['index.html','licenses/three.txt']
    data=z.read('index.html')
    licenseText=z.read('licenses/three.txt')
    assert b'Permission is hereby granted' in licenseText
assert digest(data)==meta['game']==h(run/'game.html')==h(root/'Builds'/'神明的桌面-空碟-RC36.html')
blocks=re.findall(r'<script [^>]*type="application/json">(.*?)</script>',data.decode(),re.S)
assert list(map(lambda s:len(json.loads(s)),blocks))==[6,5,37,15]
assert list(map(lambda s:digest(s.encode()),blocks))==load(run/'build.json')['embedded']
# Resolve by the bytes in the player. Several character and prop keys are aliases.
def packed(rows,model):
    table={}
    for row in rows:
        for key,v in json.loads(row).items():
            b=b64decode(v,validate=True)
            if model:
                b=gzip.decompress(b)
                assert b[:4]==b'glTF' and int.from_bytes(b[8:12],'little')==len(b)
            code=digest(b)
            assert code not in table and key not in [t['key'] for t in table.values()]
            table[code]=dict(key=key,bytes=len(b),sha256=code)
    return table
models=packed(blocks[:3],True)
sound=packed(blocks[3:],False)
source=load(root/'Builds/Production/Finale/sources.json')
origins={}
for key,o in source['tripo'].items():
    rec=root/o['record']
    r=load(rec)
    if 'items' in r:
        entries=[row for row in r['items'] if row['id']==key]
        assert len(entries)==1
        r=entries[0]
    assert r['id']==key and r['taskId'] and r['modelId']
    assert r['generationStatus']==r['exportStatus']=='success'
    raw=rec.parent/r['rawFile']
    assert short(raw)==o['raw'] and h(raw)==o['sha256']==r['rawMetadata']['sha256'].lower()
    game=root/o['runtime']
    assert h(game)==o['runtimeSHA256']
    payload=models.pop(h(game))
    origins[key]=dict(record=short(rec),raw=short(raw),rawHash=h(raw),runtime=short(game),**payload)
shared=root/'Game/Prayer/public/assets/offcuts.glb'
other=models.pop(h(shared))
assert len(origins)==47 and not models and other['key']=='stack'
audio={}
for rec in (base.parent/'Audio/mix.json',base.parent/'Assembly/Score/mix.json'):
    for clip in load(rec)['clips']:
        f=rec.parent/clip['file']
        assert h(f)==clip.get('sha256',clip.get('output'))
        payload=sound.pop(h(f))
        audio[payload['key']]=dict(record=short(rec),runtime=short(f),**payload)
assert len(audio)==15 and not sound
result=dict(sha256=digest(data),archive=h(web),script=h(base/'lineage.py'),three=digest(licenseText),
    scope='Local byte comparison only. No licensing, eligibility or public deployment decision.',
    tripo=origins,shared=dict(runtime=short(shared),**other),sound=audio,complete=True)
(run/'lineage.json').write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n','utf8')
print(len(origins),'Tripo',len(audio),'audio',other['key'],'other',h(web))
