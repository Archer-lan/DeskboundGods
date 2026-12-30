"""Illustrate only actions verified against this candidate."""
from hashlib import sha256
import json
def letters(p,key,html,routes):
    rows=routes['letters']=[]
    for route,case,picture,title,note in [
      ('response','farm','offer-cup','宽檐帽想说的话','第一餐之后，麦田和粮路任选一条。若种子一直在等雨，宽檐帽会招呼你。想自己琢磨，可以先不点。'),
      ('response','farm','cup','把水留在瓶盖里','点「给我指路」，再拿条纹杯。跟着星星移到蓝瓶盖上方，按住空格。看到水够了就松开，右键收杯。'),
      ('halo','farm','ask','明明有水，为什么不动','如果双辫子还在原地等，点左下角的问号，再选「问麦田」。从口信也可以请村民指路。'),
      ('halo','farm','light-drop','照亮两块麦田','瓶盖有水而田里背光，就把台灯转回来。让光圈照到两块田中间，双辫子才看得清取水的路。'),
      ('response','road','offer-pencil','另一种办法','想从对岸运粮，试试桌边的黄铅笔。要是没接上路，红头巾会告诉你车轮卡在了哪里。'),
      ('response','road','bridge','握住哪里，星星就指哪里','横放的铅笔拿起来后按一次 E。再把鼠标移到星星上，两头都亮起绿勾就松手。点拿模式下再点一次放好。'),
      ('response','road','lamp','先借台灯照一趟','点台灯的灯罩，把光圈移到对岸的车辙。让小车借光往返一趟。'),
      ('response','road','offer-return','大胡子来接班','有人举起小灯时，把大灯的光还给麦田。村民会一路点起三盏灯，靠自己的灯把粮运回来。')
    ]:
        stem=route+'/'+key+'/'
        record=json.loads((p/(stem+case+'.json')).read_text('utf8'))
        shot=case+'-'+picture+'.jpg'
        assert record['complete'] and record['sha256'].startswith(key)
        assert sha256((p/(stem+shot)).read_bytes()).hexdigest()==record['shots'][shot]
        rows.append(dict(url=stem+shot,title=title,note=note,time=None))
    html=html.replace('<button id="star">','<button id="letters">问问村民</button><button id="star">')
    return html.replace('找物件，选「跟着星星」。','卡住时，试试「问问村民」。')
