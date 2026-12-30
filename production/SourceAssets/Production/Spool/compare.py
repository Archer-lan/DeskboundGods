"""Measure visual differences on the full turn in both lighting states."""
from pathlib import Path
from PIL import Image,ImageChops
import hashlib,json
base=Path(__file__).resolve().parent
root=base.parents[2]/'Builds/Production'
dest=root/'Spool'
def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()
def load(path):
    return json.loads(path.read_text('utf8'))
def capture(directory):
    key=digest(directory/'game.html')
    folder=directory/'orbit'/key[:10]
    log=load(folder/'orbit.json')
    assert log['complete'] and not log['errors'] and log['sha256']==key
    assert len(log['shots'])==144
    return key,folder,log
before,left,c=capture(root/'Wayfinder')
after,right,d=capture(dest)
assert before==load(dest/'build.json')['source']
assert c['cases']==d['cases'] and c['shots'].keys()==d['shots'].keys()
cases={}
for name,value in d['shots'].items():
    assert digest(left/name)==c['shots'][name] and digest(right/name)==value
    with Image.open(left/name) as x,Image.open(right/name) as y:
        assert x.mode==y.mode=='RGB' and x.size==y.size
        hist=ImageChops.difference(x,y).histogram()
        total=3*x.width*x.height
        assert len(hist)==768 and sum(hist)==total
        mean=sum(i%256*n for i,n in enumerate(hist))/total
        big=sum(n for i,n in enumerate(hist) if i%256>24)/total
        cases[name]=dict(meanAbs=round(mean,5),fractionOver24=round(big,7))
stats={}
for mode in ['day','night']:
    samples=[(key,r) for key,r in cases.items() if key.startswith(mode+'-')]
    assert len(samples)==72
    stats[mode]=dict(meanAbs=round(sum(t['meanAbs'] for _,t in samples)/72,5),
                     peak=max(samples,key=lambda t:t[1]['meanAbs']),
                     highestFraction=max(samples,key=lambda t:t[1]['fractionOver24']))
    print(mode,stats[mode])
report=dict(sha256=after,source=before,script=digest(Path(__file__)),cases=cases,
            stats=stats,complete=True)
(dest/'compare.json').write_text(json.dumps(report,indent=2),'utf8')
