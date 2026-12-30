from pathlib import Path
import json
p=Path('../../../Builds/Production/Kindlewing')
from hashlib import sha256
key=json.loads((p/'build.json').read_text("utf8"))['sha256'][:10]
routes={}
for mode in ['road','farm']:
    stem='passes/'+key+'/'+mode+'/'
    record=json.loads((p/(stem+'result.json')).read_text('utf8'))
    assert record['complete'] and record['sha256'].startswith(key)
    byName={x['event']:x for x in record['steps']}
    rows=routes[mode]=[]
    def add(img,title,note,sec=None):
        path=img+'.jpg'
        assert sha256((p/(stem+path)).read_bytes()).hexdigest()==record['shots'][path]
        rows.append({'url':stem+path,'title':title,'note':note,'time':sec})
    def stage(group,label,note,title=None,last=False):
        choices=byName[group+'-stop']['seen']
        i=[j for j,x in enumerate(choices) if x[1]==label][-1 if last else 0]
        add(group+'-%02d'%(i+1),title or label,note,choices[i][0])
    add('01a-meal','第一块饼干','把右上方的饼干拖到村里的蓝边碟，松手，让六个人分享第一餐。')
    add('01b-seed','宽檐帽在田边等你','种子已经埋进土里。可以帮村民自己种麦，也可以为小车搭桥。按 Home 回到全桌，点左下角问号看做法。')
    if mode=='road':
        add('02-crossings','让铅笔搭住两岸','把黄铅笔拖到水沟上，从初始横向按一次 E，顺着车辙放稳。看到两个绿勾再松手。',byName['laid pencil']['sec'])
        add('03-bridge','把光借给车夫','点右上方的台灯罩，再点远岸的车辙。左下角沙漏出现时，可以点它快进。',byName['light to bridge']['sec'])
        stage('cart','装粮 3/6','小车到达饼干盒。留意左下角的金线和装粮数。想慢慢看时，再点一次沙漏。','第一车粮')
        add('03a-relay','等你交灯','沙漏在大胡子举灯时停下。点台灯罩，再点左边两畦田之间。这样村民就可以接手。',byName['03a-relay']['sec'])
        stage('relay','点亮第二盏','再点沙漏可以快进。第一盏留在近岸，第二盏正送到对岸。','三盏小灯依次点亮')
        stage('relay','满载回村','借过光的那车粮照常入篮，随后小车自己往返一趟。','靠自己的灯运粮',True)
        stage('relay','试车过门','大胡子先试试新门能不能通过小车。碰到障碍，移开挡路的物件。','试走驿站')
        group='relay'
    else:
        add('01c-harvest','问麦田','在全桌点左下角的问号，选「问麦田」，再点「再说详细点」。',byName['01c-harvest']['sec'])
        add('04-water','一盖清水','点条纹杯的杯身，移到田边蓝盖上，按住空格至「水够了」或「瓶盖已满」。松开空格，右键收杯。')
        stage('field','端水回田','台灯留在麦田这边。点沙漏可以快进，等双辫子来回走两趟。')
        stage('field','麦苗长高','金线在田里的作物生长时跟着走。点一下沙漏回到原速，或点村民跟着走一段。')
        stage('field','麦穗渐熟','麦穗开始发黄，再晒一会儿太阳就可以收割了。')
        stage('field','麦粒脱壳','宽檐帽自己收麦，脱粒，装进公共篮。独立收成足够七份。','七份晚餐')
        stage('field','试背粮袋','试门时临时借出一袋麦子，试过会放回来。无需再次浇水。','试走粮仓')
        group='field'
    stage(group,'木料 2/4','四捆木料已送来两捆。金线对应整栋建筑的进度。','一捆捆把木料搬回来')
    stage(group,'钉紧木板','木料齐了。工匠把木板牢牢钉好，再检查一遍新门。')
    add('05-letter','月亮信','沙漏自动收起。点台灯红绳，等大家坐下，轮流端菜。',byName['invitation']['sec'])
    if mode=='farm':
        add('place-1','是谁的月牙盘？','点左上角「去看夜宴」，再点月牙餐盘。金色光点会引你找到取餐的人。等食物入盘，再点一次就能看见这份粮的来历。',byName['dish-1']['sec'])
        add('fireflies','把星光留给客人','点过六只盘子，六颗星飞向空着的蓝边碟。若选择减少动态效果，星星就留在盘沿。餐盘不影响开席。')
    else:
        add('06-lanterns','等六人开席','点左上角「去看夜宴」可以走近长桌。在全桌看也可以，村民会自己端菜。')
        rows[-1]['note']+=' 等「看看你的座位」出现，就能去收礼。'
    add('07-feast','长桌上的第七份','点蓝边小碟收下回礼。村民在这张桌子边给你留了一个座位。',byName['supper']['sec'])
    if mode=='road':
        add('08-gift','回想桥上那盏灯','收下小碟，回望大家怎样学会自己照亮粮路。',byName['gift']['sec'])
    add('09-ending',record['title'],'看完回礼，可以留一张明信片，也可以在暂停菜单中重新开局。',byName['seated']['sec'])
frames={
    'shortfield':[
      ('before-help','只剩一份晚饭','开局直接给蓝瓶盖装水，第一茬麦子先分给村民六份。若只剩一份，左下角的口信会提醒你还差六份。'),
      ('empty','长桌上只有一盘','这时关灯也可以摆桌。看到空盘时按 Home 回到全桌，拉红绳重新开灯。'),
      ('resolve','补满蓝瓶盖','把灯照在两片田之间。点杯身，对准蓝瓶盖，按住空格至「水够了」或「瓶盖已满」。松手，右键收杯。'),
      ('rebuilt','去取第二盖水','双辫子离开长桌，从粮仓旁边走回田里。让台灯留在麦田，等她取水。'),
      ('recovered','等第二次收成','需要离开一会儿时可以暂停。恢复游戏后点左下角的沙漏，等作物成熟。'),
      ('enough','继续上菜','七份新粮入篮，桌上的一盘还在。拉一下红绳关灯，村民继续上菜。'),
      ('invited-camera','第七份也有了','点「看看你的座位」，轻点蓝边小碟。七份新粮用了六份，篮子里还会剩下一份。'),
      ('seated','最后一位客人','等镜头回到桌边，点左上角的明信片，把这顿饭留下来。')],
    'short':[
      ('building','桥收得太早','第一车粮用来吃第一餐，第二车带回六份。若这时收起铅笔，虽然驿站照常落成，却还缺一份晚餐。'),
      ('empty','只剩蓝边碟空着','桌上六盘已齐。按 Home 回到全桌，看看桥是否还在，村灯是否还亮着。'),
      ('resolve','把两岸重新接上','拉红绳开灯后可以问红头巾。沿车辙放回铅笔，等两端绿勾出现再松手。三盏村灯还亮着时也可以直接在夜里搭桥。'),
      ('rebuilt','给车夫留条路','车夫会自己再去一趟。开灯时可以点沙漏，等新粮入篮。别急着挪走桥。'),
      ('restored','粮食到了','第一份新粮入篮就够了。沙漏会收起。如果开着灯，再拉一次红绳。'),
      ('invited-camera','你也有一份','之前的六盘都在。等蓝边小碟递到你面前，点一下就能收礼。'),
      ('lift','灯光照过的路','大家送来了桥那头的饼干。'),
      ('seated','和大家坐在一起','看完回礼，从暂停菜单可以重新开始。')],
    'wary':[
      ('loss1','粮路漫水','满载的小车过桥时遭遇漫水，先让村民上岸。保持通道畅通，纸巾可以帮忙吸水。'),
      ('loss2','再一次停运','如果接连两次因你倒的水停运，村民可能开始戒备。回礼会换一个地方。'),
      ('building','重新通车','等路干了，让车夫把粮送回家。大胡子举灯后，把台灯转回田边，让小车独立往返。'),
      ('near','照常开席','收到邀请后拉红绳关灯，靠近长桌，看看食物来自哪里。'),
      ('served','看看祭坛','六盘都在桌上，蓝边碟却在后面的祭坛上。点左上角「去祭坛收礼」。'),
      ('invited-camera','木雕前的小碟','留给你的晚餐就在木雕前。轻点蓝边小碟。'),
      ('lift','收下这份晚餐','手掌托起了碟子。等大家举杯，留意接下来的木雕。'),
      ('carving','掌心里的灯路','台灯照过的那段路，如今有村民自己的灯了。')]}
for name,items in frames.items():
    stem='edges/'+key+'/'
    rec=json.loads((p/(stem+name+'.json')).read_text('utf8'))
    assert rec['complete'] and rec['sha256'].startswith(key)
    rows=routes[name]=[]
    for pic,title,note in items:
        f=name+'-'+pic+'.jpg';assert sha256((p/(stem+f)).read_bytes()).hexdigest()==rec['shots'][f]
        rows.append({'url':stem+f,'title':title,'note':note,'time':None})
for section,group in {
 'star':[
  ('farm-cup-note','先问宽檐帽','第一餐后回全桌，点左下角的问号，再选「问麦田」。想自己猜，可以先听他说一句。'),
  ('farm-cup-take','星星找到条纹杯','点「指给我看」，星星会飞到要拿的东西上。点杯身或按住鼠标左键，就能把水送到田边。'),
  ('farm-cup-place','把水留在蓝盖里','把杯口移到田边的蓝瓶盖上。等星星提示「按住空格倒水」，再按住空格。'),
  ('farm-enough','等最后几滴落下','看到「水够了」就松开空格。空中的水也算数，右键收杯，让双辫子自己端水。'),
  ('road-pencil-note','车轮为什么停下了','问粮路能直接切换到车夫的口信。种田和运粮选一条就能开席。铅笔如果已经被挪走了，星星也能找到它。'),
  ('road-pencil-take','找到黄铅笔','让红头巾指一指黄铅笔，拿起它就能看到要接通的两岸。'),
  ('road-pencil-place','给两岸搭座桥','拿起黄铅笔，顺着车辙摆。若还是横放，按一次 E。看到两端的绿色勾再放手。'),
  ('road-placed','两岸已经接通','星星提示「桥已搭稳」时放下铅笔。留它在原地，小车才能往返。'),
  ('road-lamp-take','车夫看不清路','搭好桥再问粮路。这回星星指向台灯罩。点灯罩，移动光圈。'),
  ('road-lamp-place','把光借给小车','再点桥对岸的车辙。等第一车粮回来，留意大胡子的灯。'),
  ('road-shine-field','放手让他们走','大胡子举灯后，再点灯罩，把光送回左边两块田之间。看三盏村灯依次点亮。')],
 'vane':[
  ('farm-building','等大胡子备料','村民独立收成或独立运粮后，先试新屋的门。等他们开始备料，左下角就可以「选个风标」。'),
  ('farm-bird','木匠台上的青鸟','点青鸟，看看尾羽和翅膀上的金点。选择期间村民仍在劳动。'),
  ('farm-boat','风里的帆船','可以用左右方向键在三个样式中挑选。'),
  ('farm-moon','弯月和小星星','想让弯月转一圈，点「吹一吹」。减少动态效果时风标会停住。'),
  ('farm-set','留给新屋','选好后点「留给新屋」。等木料送齐，屋顶就会盖起来。可用沙漏快进。'),
  ('farm-mounted','看风标','封顶后点「看风标」，能从近处看看刚才选的弯月。这个时候也可以改选。'),
  ('farm-changed','一枚新的屋顶记号','选青鸟，点「装上屋顶」。按 Esc 会保留上次选好的风标。'),
  ('road-changed','驿站的帆船','运粮也能做风标。选不选都可以收到月亮信。回到全桌，拉红绳去赴宴。')]
}.items():
    rows=routes[section]=[]
    stem='workshop/'+key+'/'
    for pic,title,note in group:
        f=pic+'.jpg'
        rec=json.loads((p/(stem+pic.split('-')[0]+'.json')).read_text('utf8'))
        assert rec['complete'] and rec['sha256'].startswith(key)
        assert sha256((p/(stem+f)).read_bytes()).hexdigest()==rec['shots'][f]
        rows.append({'url':stem+f,'title':title,'note':note,'time':None})
again='again/'+key+'/'
retry=json.loads((p/(again+'farm.json')).read_text('utf8'))
img='farm-cup-note.jpg'
assert retry['complete'] and retry['sha256'].startswith(key) and sha256((p/(again+img)).read_bytes()).hexdigest()==retry['shots'][img]
routes['star'].insert(4,{'url':again+img,'title':'只倒了半碗怎么办？','note':'水会留在蓝盖里。再问麦田，点「指给我看」，接着往同一个瓶盖里添水。攒够两碗后双辫子自己来回走两趟。她去取水时，把杯子收回来就好。','time':None})
html="""<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>村里的风标 · 空碟 RC65 试玩手册</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#faf1df;color:#38261e;font:16px/1.65 "Microsoft YaHei UI",system-ui,sans-serif}
main{margin:auto;max-width:1260px;padding:clamp(15px,3vw,46px)}
a{color:#125953;text-underline-offset:4px}h1,h2{font-family:"Songti SC",SimSun,serif;line-height:1.32;text-wrap:balance}
h1{font-size:clamp(26px,3.5vw,43px);margin:25px 0 5px}h2{margin:13px 0;font-size:clamp(21px,2vw,26px)}
header,nav,footer,section,aside div{display:flex;align-items:center;flex-wrap:wrap;gap:9px}header,footer,section,aside div{justify-content:space-between}
header,footer{font-size:14px;color:#694b35}header strong{letter-spacing:.08em}a.play{padding:5px 17px;border-radius:50px;background:#15534c;color:#fff8da;text-decoration:none}
p{margin:0 0 19px}button{cursor:pointer;font:inherit;font-weight:600;color:#61412c;background:#fff9ea;border:1px solid #c4a77e;padding:6px 14px;border-radius:24px}
button[aria-pressed=true],#next{background:#15534c;color:#fff6d9;border-color:#15534c}button:disabled{opacity:.38;cursor:auto}button:focus-visible,a:focus-visible{outline:3px solid #ce6932;outline-offset:2px}
button:hover:enabled{box-shadow:0 2px 5px #76532445}
article{margin:17px 0 10px;background:#fffbef;border:1px solid #e2c8a2;border-radius:18px;overflow:hidden;display:grid;grid-template-columns:minmax(0,2.55fr) minmax(270px,1fr);box-shadow:0 9px 30px #61350b12}article>a{display:flex;align-items:center;background:#35221e}
img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:contain}
aside{align-self:stretch;padding:clamp(16px,2vw,30px);display:flex;flex-direction:column}small,#time{font-size:14px;color:#855020;font-weight:bold}aside div{margin-top:auto;font-size:14px}aside button{font-size:14px;padding:5px 14px}
#points{margin:14px 0 21px;display:flex;gap:5px}#points button{border:0;display:block;flex:1;position:relative;background:none;min-width:0;padding:10px 0}
#points button:before{content:"";height:7px;background:#e6d2ae;border-radius:3px;display:block}#points [aria-current=true]:before{background:#a45024}#points button:hover:before{background:#217563}
footer{border-top:1px solid #deceac;padding-top:17px}footer a{margin-right:10px}
@media(max-width:820px){article{grid-template-columns:1fr}h2{margin:6px 0}header strong{letter-spacing:0}p{font-size:15px}h1{margin-top:16px}aside div{gap:4px}}
</style>
<main><header><strong>神明的桌面　/　空碟　·　RC65</strong><a class="play" href="../../神明的桌面-空碟-RC65.html">进入游戏 ↗</a></header>
<h1>风向标转起来，村里就快开饭了</h1><p>第一餐后，帮村民种麦或运粮。村民忙起来时，试试左下角的小沙漏。想找物件，选「跟着星星」。等新屋动工时，可以做一枚风标。以下含结局。</p>
<section><nav><button id="star">跟着星星</button><button id="road">跟车去运粮</button><button id="farm">陪他们种麦</button><button id="vane">选个风标</button><button id="shortfield">缺六份粮</button><button id="short">缺一份粮</button><button id="wary">回礼在祭坛</button></nav><small id="span"></small></section>
<article><a id="open" target="_blank" rel="noopener" title="在新窗口看原图"><img id="img" width="1280" height="720"></a>
<aside aria-live="polite"><small id="time"></small><h2 id="name"></h2><p id="note"></p><div><button id="prev">上一张</button><span id="pos"></span><button id="next">下一张</button></div></aside></article>
<nav id="points" aria-label="跳到指定步骤"></nav>
<footer><span>方向键翻页，点图放大。时间取自本机操作记录，补充路线按场景展示。</span><div><a href="passes/KEY/road/result.json">运粮记录</a><a href="passes/KEY/farm/result.json">农耕记录</a></div></footer></main>
<script>
const paths=DATA,$=id=>document.getElementById(id)
let mode='',i=0
function show(j){
 const list=paths[mode];if(j<0||j>=list.length)return;i=j
 const row=list[i]
 $('time').textContent=$(mode).textContent+'　·　'+(row.time==null?'桌面操作':'第 '+row.time+' 秒')
 $('name').textContent=row.title;$('note').textContent=row.note;$('img').alt=row.title
 $('img').src=$('open').href=row.url
 $('prev').disabled=!j;$('next').textContent=j===list.length-1?'回开头':'下一张'
 $('pos').textContent=(j+1)+' / '+list.length
 Array.from($('points').children).forEach((b,k)=>b.setAttribute('aria-current',String(k===j)))
}
function change(m){
 mode=m
 $('span').textContent=paths[m].length+' 张实机截图'
 for(const k of Object.keys(paths))$(k).setAttribute('aria-pressed',String(k===m))
 $('points').replaceChildren(...paths[m].map((p,j)=>{const b=document.createElement('button');b.title=(j+1)+'　'+p.title;b.setAttribute('aria-label',b.title);b.onclick=()=>show(j);return b}))
 show(0)
}
for(const k of Object.keys(paths))$(k).onclick=()=>change(k)
$('prev').onclick=()=>show(i-1);$('next').onclick=()=>show((i+1)%paths[mode].length)
document.addEventListener('keydown',e=>{if(e.altKey||e.metaKey||e.ctrlKey)return;if(e.key==='ArrowRight')show(i+1);if(e.key==='ArrowLeft')show(i-1)})
function visit(){
 const page=location.hash.slice(1)
 const jump={seed:['star',1],refill:['star',4],wheel:['star',6],supper:['farm',paths.farm.findIndex(q=>q.url.endsWith('/place-1.jpg'))]}
 const [mode,step]=Object.hasOwn(jump,page)?jump[page]:[Object.hasOwn(paths,page)?page:'star',0]
 change(mode)
 show(step)
}
window.addEventListener('hashchange',visit)
visit()
</script></html>"""
(p/'guide.html').write_text(html.replace("KEY",key).replace("DATA",json.dumps(routes,ensure_ascii=False)),encoding='utf8')
print([len(v) for v in routes.values()])
