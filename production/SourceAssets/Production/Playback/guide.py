"""Single-file, offline, optional visual help. Never link it from the two first-play builds."""
from extract import output, builds, digest, reference
from base64 import b64encode
from pathlib import Path
import json

here=Path(__file__).resolve().parent
image={}
refs={}
routes={}
for path,folder in [('farm','farm-apu-01'),('road','road-rtx-01')]:
    root=output/folder
    r=json.loads((root/'result.json').read_text('utf8'))
    assert r['complete'] and r['sha256']==reference
    routes[path]=dict(end=r['title'],seat=next(z['sec'] for z in r['steps'] if z['event']=='seated'))
    for fn,sha in r['shots'].items():
        key=path+'/'+fn[:-4]
        f=root/fn
        assert digest(f)==sha
        image[key]='data:image/jpeg;base64,'+b64encode(f.read_bytes()).decode('ascii')
        refs[key]=sha

def card(picture,title,do,check,*pins):
    return dict(pic=picture,title=title,do=do,check=check,pins=pins)
start=card('farm/01b-seed','种子在等什么？','小苗已经种下。看完宽檐帽的口信，选「带我找水」或「一起搭桥」。','先选一条就能走到晚餐。找不到物件时，打开口信，选「指给我看」。',[603,100,'带我找水'],[728,100,'一起搭桥'])
first=card('farm/01a-meal','先让六个人吃上第一口','从右上角拖一块饼干，放在桌上的蓝边小碟。看到「放到碟里」再松开。','等左上角出现「一颗种子」，点它听宽檐帽的请求。',[1129,166,'拿一块'],[564,456,'放这里'])
water=card('farm/04-water','把水留在瓶盖里','点条纹杯，移到左边的蓝瓶盖上。按住空格直到提示「瓶盖已满」，松开空格，右键收回杯子。','瓶盖里有水，村民开始舀水。这次实测灌满一次后，村民就接手了。',[178,227,'端杯子'],[101,368,'装满瓶盖'])
field=card('farm/choice','让村民自己收麦','看上方的路标从浇地走到收麦、盖粮仓。可以跟着拍，也可以等左下角沙漏出现后快进。','田里有麦子在长或有人背粮，就让他们接着干。看到「月亮信」再碰灯绳。',[392,365,'看田地'],[46,632,'看沙漏'])
wheel=card('road/02-crossings','车轮要过河','把桌下方的黄铅笔拖到河上。横着时按一次 E，或滚动滚轮调方向。让铅笔斜跨两岸车辙。','两头都出现绿勾，提示可以放下时再松手。接着还要照亮对岸。',[748,411,'村口'],[923,312,'对岸'])
light=card('road/aim-bridge','桥搭好了，车还没动','点右上角的台灯罩，再点铅笔桥另一头的车辙。保持灯光照在那里，等小车走完第一趟。','看到「该我们点灯了」再把灯转回来。太早收灯，车还看不清路。',[927,76,'点灯罩'],[893,334,'照向远岸'])
back=card('road/aim-field','让大胡子接过灯火','大胡子举灯后，再点一次台灯罩。这次点左边麦田旁的小路，把光移回去。','看到「村灯接力」就可以松手了。等三盏灯亮起，小车会再跑一趟。',[927,76,'再点灯罩'],[275,411,'照回麦田'])
pages={'start':start,'first':first,'water':water,'field':field,'wheel':wheel,'light':light,'back':back}
paths={}
for k,v in routes.items():
    wait=card(k+'/after-stall','看一眼沙漏','若长停顿后左下角从「×3」变回「快进」，点一下沙漏就能恢复三倍速。想慢慢看就让它保持原速。','工序还在变，村民还在动，就可以继续等。收到月亮信时快进自动结束。',[45,631,'切换速度'],[664,42,'看工序'])
    letter=card(k+'/05-letter','等来月亮信，再关灯','左上角出现「月亮信」时，点台灯旁挂着月亮牌子的红绳，让村庄入夜。','桌上亮起小灯。等六份餐点摆好，再点左上角关于座位的口信。',[133,40,'等来信'],[846,171,'点灯绳'])
    plate=card(k+'/07-feast','接过第七份晚餐','镜头靠近餐桌后，点靠近自己的蓝边小碟。等村民送出回礼。','回礼播放结束后会出现结局题字。',[670,416,'蓝边小碟'])
    ending=card(k+'/09-ending',v['end'],'你坐下了。六个人从那块饼干里分到第一顿饭，现在他们给你留了一份。','这次实测从打开页面到入座共 '+str(v['seat'])+' 秒，包含看提示、刻意停顿及恢复。结局后已验证重新开局。')
    for id_,page in zip(('wait','letter','plate','end'),(wait,letter,plate,ending)):pages[k+id_]=page
    paths[k]=['first','start']+(['water','field'] if k=='farm' else ['wheel','light','back'])+[k+s for s in ('wait','letter','plate','end')]
chosen=sorted(set(q['pic'] for q in pages.values()))
payload=json.dumps(dict(pages=pages,paths=paths,images={x:image[x] for x in chosen}),ensure_ascii=False,separators=(',',':'))
file=builds/'空碟祈愿图解-RC75.html'
src=(here/'guide.html').read_text('utf8')
assert src.count('/*DATA*/')==1
file.write_bytes(src.replace('/*DATA*/',payload).encode())
record=dict(file=file.name,sha256=digest(file),bytes=file.stat().st_size,photos={x:refs[x] for x in chosen},source=reference)
(output/'guide.json').write_bytes(json.dumps(record,ensure_ascii=False,indent=2).encode())
print(record['bytes'],len(chosen))
