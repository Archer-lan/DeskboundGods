"""Re-open the playable ZIP. Check actual payloads against runtime files and origin records."""
from base64 import b64decode
from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile
import gzip,json,re
base=Path(__file__).resolve().parent
root=base.parents[2]
run=root/'Builds/Production/Relay'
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
assert digest(data)==meta['game']==h(run/'game.html')==h(root/'Builds'/'神明的桌面-空碟-RC75.html')
from inspect_payload import unpack
engine,blocks,transport=unpack(data)
assert digest(engine)==load(run/'build.json')['engine']['source']
assert list(map(lambda s:len(json.loads(s)),blocks))==[6,5,37,15]
assert list(map(lambda s:digest(s.encode()),blocks))==load(run/'build.json')['embedded']
# This decoder is independent of the JS encoder and the in-game reader.
# Reassemble the little-endian words from separate byte planes, treating
# each column as a separate uninterrupted sequence of vertex components.
import struct
def restore(b):
    if b[:4]==b'glTF':
        return b
    magic,n,size=struct.unpack_from('<4sII',b)
    assert magic==b'SPL1' and len(b)==size+12*(n+1)
    body=bytearray(b[-size:])
    prior=0
    for i in range(n):
        offset,length,width,word,scheme=struct.unpack_from('<IIBBB',b,12*(i+1))
        assert 0<width<=32 and word in (1,2,4) and scheme in (0,1,2)
        assert prior<=offset and offset+length<=size and width%word==0 and length%width==0
        prior=offset+length
        rows=length//width
        shard=body[offset:prior]
        for col in range(0,width,word):
            planes=[shard[c*rows:(c+1)*rows] for c in range(col,col+word)]
            last=0
            for row,octets in enumerate(zip(*planes,strict=True)):
                v=int.from_bytes(bytes(octets),'little')
                if scheme==1:
                    v=last+(v//2 if not v%2 else -(v//2)-1)
                elif scheme==2:
                    v^=last
                last=v%(256**word)
                place=offset+col+row*width
                body[place:place+word]=last.to_bytes(word,'little')
    return bytes(body)
# Resolve by the bytes in the player. Several character and prop keys are aliases.
def packed(rows,model):
    table={}
    for row in rows:
        for key,v in json.loads(row).items():
            b=b64decode(v,validate=True)
            if model:
                b=restore(gzip.decompress(b))
                assert b[:4]==b'glTF' and int.from_bytes(b[8:12],'little')==len(b)
            code=digest(b)
            assert code not in table and key not in [t['key'] for t in table.values()]
            table[code]=dict(key=key,bytes=len(b),sha256=code)
    return table
models=packed(blocks[:3],True)
sound=packed(blocks[3:],False)
previous=load(run.parent/'Asterism/build.json')
yoke=load(run.parent/'Yoke/build.json')
assert previous['source']==yoke['sha256'] and previous['embedded']==yoke['embedded']
current=load(run/'build.json')
chime=load(run.parent/'Chime/build.json')
assert chime['source']==previous['sha256'] and chime['embedded']==previous['embedded']
previous=load(run.parent/'Parchment/build.json')
assert previous['source']==chime['sha256'] and previous['embedded']==chime['embedded']
old=previous
previous=load(run.parent/'Cabinet/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
previous=load(run.parent/'Alcove/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
previous=load(run.parent/'Lacquer/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
previous=load(run.parent/'Threshold/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
previous=load(run.parent/'Portico/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
previous=load(run.parent/'Solstice/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
previous=load(run.parent/'Footlight/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
previous=load(run.parent/'Wellspring/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
previous=load(run.parent/'Waybread/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
previous=load(run.parent/'Sundial/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
previous=load(run.parent/'Moonseed/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
previous=load(run.parent/'Reedlight/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
previous=load(run.parent/'Kindlewing/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
previous=load(run.parent/'Sunprint/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
previous=load(run.parent/'Thimble/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
previous=load(run.parent/'Darkroom/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
previous=load(run.parent/'Dipper/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
previous=load(run.parent/'Supperbell/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
previous=load(run.parent/'Iris/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
previous=load(run.parent/'Span/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
previous=load(run.parent/'FirstSnow/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
previous=load(run.parent/'Waypost/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
assert current['source']==previous['sha256'] and current['previous']==previous['embedded']
assert current['embedded']==previous['embedded']
packedMeta=load(run.parent/'Spool/build.json')
assert packedMeta['sha256']==yoke['source'] and packedMeta['embedded']==previous['embedded']
assert len(packedMeta['models'])==len(models)==48
assert all(packedMeta['models'][item['key']]['source']==d for d,item in models.items())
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
