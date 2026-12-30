"""A local companion to the checked release. It never changes player state."""
import json
from hashlib import sha256
from pathlib import Path
here=Path(__file__).resolve().parent
root=here.parents[2]/'Builds'
out=root/'Production/Relay'
sha=lambda f:sha256(f.read_bytes()).hexdigest()
uid=sha(root/'神明的桌面-空碟-RC75.html')
assert uid==json.loads((out/'build.json').read_text('utf8'))['sha256']
key=uid[:10]
data=[
 ('听到祈愿之后','起步','这次想怎么帮忙','第一餐后，点左上方的种子心愿。听宽檐帽说完，可以选「带我找水」或「一起搭桥」。点叉收起，留给自己慢慢琢磨。','星星会飞向工具。按 G 也能选择第一项。拿起物件后可以慢慢对准，放下或取消时星星才会收起。随时可以改主意。', 'answer','farm','seed'),
 ('种子一直在', '麦田', '先让双辫子有水可取', '拿起条纹杯，把杯口移到桌子左边的蓝瓶盖上方。按住空格，等到「水够了」或「瓶盖已满」，松开空格，右键收杯。', '双辫子从瓶盖舀水，往麦田走。只浇湿泥土也能出苗，想让村民学会种田，还要在瓶盖里留足两碗水。', 'response','farm','cup'),
 ('只倒了一点水', '麦田', '看看两只小碗','让杯口对准蓝瓶盖。看画面上方的两只碗，按住空格，看到「水够了」松手。可以分几次把水接够。','等水落下，碗里的两个勾说明已经攒够了水。右键收杯，双辫子就能自己取水。不必把瓶盖灌到漫出来。', 'answer','farm','partial'),
 ('瓶盖已经满了', '麦田', '让两畦麦子都见到光', '先看看田里的明暗。若提示缺光，点亮台灯，点灯罩，把光圈移到两块田中间。别把杯子或铅笔留在路上。', '双辫子会一趟趟把水送到苗根。等村民自己完成这一茬的浇灌、收割和入篮，粮仓就有机会开工。沙漏亮起时可以快进。', 'halo','farm','light-drop'),
 ('车轮过不去', '粮路', '在两岸的车辙之间架桥', '握住桌子下方的黄铅笔。从初始横向按一次 E 转向，移动到两岸之间。按 Q 可以往回转。两端都出现绿色勾，再松开。', '请村民指路后，铅笔旁的小图标会随角度转动。看到「两端搭稳」时，拖着笔就松手，点着拿起就再点一下。', 'response','road','bridge'),
 ('搭好了还不走', '粮路', '把光借给小车', '台灯亮着时，点灯罩，把光圈移到河对岸的车辙。让红头巾把空车拉过去，再把第一车粮拉回来。', '跟着星星搭好桥，红头巾还在等光时，可以点他身边的「给我指路」。等大胡子举灯，再把光还给麦田。', 'response','road','lamp'),
 ('谁来掌灯', '粮路', '听听大胡子怎么说','等第一车粮回来，点「看大胡子举灯」。在近景里选「把光还给麦田」。','跟着星星点灯罩、再点田间的落点。三盏村灯会逐一点起来。', 'answer','road','kindle'),
 ('运回粮还没动工', '粮路', '把夜路交给村民', '大胡子举灯后，点台灯罩，把光照回麦田。保留铅笔桥。看村民沿路点亮三盏灯，再让小车完整地跑一趟。', '当小车在村灯下独立送回粮食，木匠会去建驿站。一直帮忙照桥可以攒很多粮，却看不到村民自己接手。', 'response','road','relay'),
 ('开饭还缺粮', '夜宴', '桌上的菜会留着', '如果刚好只摆出一盘，按 Home 回桌，拉红绳开灯。给瓶盖补水、照亮麦田，或把断桥重新架好。', '村民接着准备缺的份数。看到「继续上菜」后再拉红绳。六份给村民，另留一份回礼。', 'passes','second','one-plate'),
 ('收到月亮信', '夜宴', '拉红绳，等大家开席', '拉台灯的红绳，点「去看夜宴」。可以点盘子看谁在送菜，或点「摇铃加速」让上菜快一倍。第七份摆好时会恢复原速，等村民递给你再点蓝边碟。', '有时小碟会放在祭坛上，点「去祭坛收礼」就能靠近。收礼后镜头会带你去最后一个座位。', 'passes','letters','08-gift')]
for i,row in enumerate(data):
    sect,who,shot=row[-3:]
    name=(who+'-' if sect!='passes' else '')+shot+'.jpg'
    folder=out/sect/key
    if sect=='passes':folder=folder/who
    rec=json.loads((folder/('result.json' if sect=='passes' else who+'.json')).read_text('utf8'))
    assert rec['complete'] and rec['sha256']==uid and sha(folder/name)==rec['shots'][name]
    data[i]=[*row[:5],(folder/name).relative_to(out).as_posix()]
page="""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>空碟 · 桌边指路</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#fcf2da;color:#472b1d;font:16px/1.7 "Microsoft YaHei UI",sans-serif}
main{max-width:1300px;margin:auto;padding:clamp(14px,3vw,44px)}
header,footer{display:flex;align-items:center;justify-content:space-between;gap:15px;flex-wrap:wrap}
header{border-bottom:1px solid #cdb990;padding-bottom:12px}a{color:#15544b;text-underline-offset:5px}h1,h2{line-height:1.2;font-family:KaiTi,STKaiti,serif;margin:0}
h1{font-size:clamp(24px,3vw,38px)}h2{font-size:clamp(22px,2.4vw,30px)}
.intro{margin:18px 0 23px}.spread{display:grid;grid-template-columns:236px minmax(0,1fr);gap:28px}nav{display:flex;flex-direction:column;gap:8px}
button{background:#fff8e6;border:1px solid #ceba8f;border-radius:10px;color:inherit;cursor:pointer;font:inherit;text-align:left;padding:10px 14px}
button span{color:#9f4a27;font-size:.82em;padding-right:11px}button:hover{background:#ffe2a4}button[aria-current=true]{color:#fff9ea;background:#11544c;border-color:#11544c}
button[aria-current=true] span{color:#ffd779}
button:focus-visible,a:focus-visible{outline:3px solid #bc4620;outline-offset:2px}
figure{margin:0}img{display:block;width:100%;border-radius:7px;box-shadow:0 4px 15px #582e181f;aspect-ratio:16/9;object-fit:contain;background:#f0dfb7}
footer{margin:16px 0 10px}small{color:#78563f}p{margin:8px 0}aside{border-left:4px solid #cb9436;padding:4px 15px;background:#f7e8c5}
nav small{margin-top:12px}#toggle{color:#165349;border-color:#9eb5a6;padding:6px 11px}
@media(min-width:861px) and (max-height:900px){
main{max-width:clamp(940px,155vh,1300px);padding:15px 24px}header{padding-bottom:8px}h1{font-size:30px}.intro{margin:10px 0 15px}footer{margin:11px 0 4px}h2{font-size:25px}.spread{grid-template-columns:220px minmax(0,1fr);gap:24px}nav button{padding:9px 12px}p{margin:6px 0}
}
@media(max-width:860px){.spread{display:block}nav{flex-direction:row;flex-wrap:wrap;gap:5px;justify-content:flex-start;margin:12px 0}nav small{display:none}
nav button{font-size:14px;padding:6px 9px}button span{display:none}.intro{margin:12px 0}body{font-size:15px}footer{gap:9px}}
</style></head>
<body><main><header><h1>空碟 · 桌边指路</h1><a href="guide.html#letters">完整图解（含结局）</a></header>
<p class="intro">听到心愿，<b>种田和运粮任选一条</b>，也可以两边都帮。村民自己完成一次收成或运输，就有了建新屋的本事。</p>
<div class="spread"><nav aria-label="遇到的困难"></nav><article>
<figure><a id="large" target="_blank" rel="noopener" title="新标签页看大图"><img alt=""></a></figure>
<div aria-live="polite"><footer><h2></h2><button type="button" id="toggle" aria-expanded="false" aria-controls="after">接下来会怎样？</button></footer>
<p id="do"></p><aside hidden id="after"></aside></div></article></div>
</main><script>
const list=ROWS,nav=document.querySelector('nav'),el=id=>document.getElementById(id)
const btn=list.map(([title,group],i)=>{
 const b=document.createElement('button'),s=document.createElement('span')
 s.textContent=group;b.append(s,title);nav.appendChild(b);b.onclick=()=>{location.hash=String(i+1);render(i)};return b
})
const info=document.createElement('small')
info.textContent='没看到提示时，按 Home 回全桌。点左下角问号，问麦田或粮路，再选「指给我看」。画面来自本地试玩 RC75。'
nav.append(info)
function expand(show){el('toggle').setAttribute('aria-expanded',String(show));el('after').hidden=!show;el('toggle').textContent=show?'收起后续提示':'接下来会怎样？'}
function render(i){
 if(!list[i])i=0
 const [issue,group,title,step,after,file]=list[i]
 btn.forEach((b,j)=>b.setAttribute('aria-current',String(i===j)))
 document.querySelector('h2').textContent=title
 const img=document.querySelector('img');img.alt=issue+' · '+title;img.src=file;el('large').href=file
 el('do').textContent=step;el('after').textContent=after;expand(false)
}
el('toggle').onclick=()=>expand(el('after').hidden)
window.onhashchange=()=>render(Number(location.hash.slice(1))-1);window.onhashchange()
</script></body></html>"""
(out/'checkpoints.html').write_bytes(page.replace('ROWS',json.dumps(data,ensure_ascii=False)).encode())
print(uid,len(data))
