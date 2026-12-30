"""Build the internal side by side camera review. Uses real gallery stills and measured intervals."""
from pathlib import Path
import json,hashlib
base=Path(__file__).resolve().parent
dest=base.parents[2]/'Builds/Production/Lacquer'
read=lambda f:json.loads(f.read_text('utf8'))
checksum=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
def version(folder,prefix):
    b=dest.parent/folder
    metadata=read(b/'build.json')
    sha=metadata['sha256']
    assert checksum(b/'game.html')==sha
    uid=sha[:10]
    names=[r[0] for r in metadata['room']['tour']]+['返回']
    chips=[]
    walk=read(b/f'walk/{uid}/walk.json')
    assert walk['complete'] and walk['sha256']==sha
    for n in [f'night-{i}.jpg' for i in range(20)]+['night-survey.jpg','thin-2.jpg']:
        assert walk['shots'][n]==checksum(b/'walk'/uid/n)
    for suffix in ['', '-amd']:
        file='repeat-'+uid+suffix+'.json'
        rec=read(b/file)
        assert rec['sha256']==sha and rec['complete'] and not rec['errors'] and rec['viewport']==[1280,720]
        assert rec['script']==checksum(base.parent/folder/'repeat.mjs')
        laps=[]
        for s in rec['sets']:
            assert [r['label'] for r in s['rows']]==names
            laps.append([r['summary']['max'] for r in s['rows']])
        assert len(laps)==2
        chips.append(dict(laps=laps,url=prefix+file))
    return dict(base=prefix,id=uid,name=metadata['id'],route=names,chips=chips)
data=[version('Alcove','../Alcove/'),version('Lacquer','')]
assert data[0]['route']==data[1]['route']
text=(base/'review.html').read_text('utf8')
text=text.replace('/ID/','/'+data[1]['id']+'/').replace('/PRE/','/'+data[0]['id']+'/').replace('=DATA,','='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+',')
(dest/'review.html').write_text(text,'utf8')
print(checksum(dest/'review.html'))