"""Build a portable before-and-after light table from real frames only."""
from pathlib import Path
import base64,json,hashlib
here=Path(__file__).resolve().parent
out=here.parents[2]/'Builds/Production/Solstice'
read=lambda p:json.loads(p.read_text('utf8'))
h=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
v=read(out/'build.json')
order=[v['source'],v['sha256']]
labels=[
    ('月兔与观星窗','针线柜上方挂着一只睡在月牙里的兔子。',3),
    ('日轮与山湖','画师的日轮下嵌了雪山和湖水，和画架上的风景相呼应。',9),
    ('果林深处','窗帘缀上小穗，金边灯笼挂在两侧。',1),
    ('城里的晚信','布兔背后，两架信箱柜正对远处的城堡。',7),
    ('针线柜','毛线团、蘑菇和缝线小旗认得出裁缝的角落。',4),
    ('画室','帆船与调色板之间，细窄的灯光落在护墙板上。',10),
    ('茶点时分','沿着桌边的轨道，找找茶杯旁的饼干。',6),
    ('四角全览','从村庄抬头，左右两面墙有了各自的故事。',0),
    ('月相钟的背面','黄铜齿轮藏在深色表壳里。游戏中它们反向转动。','0'),
    ('画架的背面','两张冷暖色卡分列在支架两侧。','3'),
    ('绣绷的背面','沿着针脚，还能认出正面的花。','5'),
    ('信箱的背面','插销、合页和小门都在收信人这一侧。','7')]
items=[]
evidence=[]
for name,caption,point in labels:
    item=dict(title=name,caption=caption)
    for light in ['day','night']:
        images=[]
        poses=[]
        for digest in order:
            uid=digest[:10]
            if type(point)==int:
                p=out/'bays'/uid
                log=read(p/'bays.json')
                assert log['script']==h(here/'bays.mjs')
                poses.append(log['cases'][light][point])
                src=p/(light+'-'+str(point)+'.jpg')
            else:
                anchor=out.parent/'Portico' if digest==order[0] and light=='day' else out
                p=anchor/'turning'/uid/(light+'-all')
                log=read(p/'turning.json')
                assert log['script']==h(here.parent/anchor.name/'turning.mjs')
                case=log['cases'][point]
                assert case['inputDelta']==0
                poses.append(next(s for s in case['frames'] if s['label']=='shallow180'))
                src=p/(point+'-shallow180.jpg')
            assert log['complete'] and not log['errors'] and log['sha256']==digest and log['shots'][src.name]==h(src)
            images.append(base64.b64encode(src.read_bytes()).decode('ascii'))
            evidence.append(dict(source=src.relative_to(out.parent).as_posix(),sha256=h(src)))
        a,b=poses
        assert all(abs(a[k]-b[k])<.001 for k in ('yaw','pitch','zoom')) and a.get('tick')==b.get('tick')
        if type(point)==str: assert max(abs(a['focus'][k]-b['focus'][k]) for k in ('x','z'))<.001
        item[light]=images
    items.append(item)
dest=out.parents[1]/'空碟书房对照-RC58.html'
data=(here/'lamps.html').read_text('utf8')
assert data.count('__IMAGES__')==1
dest.write_bytes(data.replace('__IMAGES__',json.dumps(items,ensure_ascii=False,separators=(',',':'))).encode('utf8'))
meta=dict(page=h(dest),bytes=dest.stat().st_size,script=h(here/'plates.py'),html=h(here/'lamps.html'),files=evidence,sources=order,complete=True)
(out/'plates.json').write_text(json.dumps(meta,ensure_ascii=False,indent=2),'utf8')
print(len(evidence),dest.stat().st_size)
