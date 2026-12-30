"""Bind the field photographs to the walkthrough for this exact release."""
from guide import html,routes,p,key
import re,json
from hashlib import sha256
def digest(path):return sha256((p/path).read_bytes()).hexdigest()
t=[]
for name,title,note in [
 ('road-offer','跟着村民去看看','村民开始干活，左下角沙漏旁会出现「跟着拍」。可以先用沙漏加速。按下跟拍按钮，镜头就会跟过去。'),
 ('road-first','车轮上了桥','拖动鼠标转动视角，用滚轮调远近。等小车走到喜欢的位置，按空格或点红色快门。也可以直接点画面。'),
 ('road-return','把灯交给村里','大胡子举灯时，取景框会收起。点台灯的灯罩，再把光还给麦田。高发髻会接过村灯。'),
 ('road-relay','高发髻手里的小灯','再点一次「跟着拍」。第一盏灯由两人一起架。高发髻接着沿路送灯。键盘也能取景，左右键旋转，上下键推拉。'),
 ('farm-first','碗里的一捧水','种田时可以跟着双辫子取水。取景器里也有速度按钮，想慢慢看可以恢复原速。'),
 ('farm-wheat','麦穗快熟了','当小苗喝足水，镜头会移到种下的那一畦，等麦穗长成。按 Esc 可以随时退出。'),
 ('farm-third','第三格相片','点左下角拍过的相片可以指定位置重拍。拍满后按快门，会打开相簿，不会覆盖旧照。'),
 ('road-album','留下一整页','看相簿时村庄会暂停。选择标题保存单张照片，或把整页一起留下。菜单里也能翻相簿。关页或重开前记得保存。')]:
    a=name.split('-')[0]
    f='shoot/'+key+'/'
    r=json.loads((p/(f+a+'.json')).read_text('utf8'))
    img=name+'.jpg'
    assert r['complete'] and r['sha256'].startswith(key) and digest(f+img)==r['shots'][img]
    t.append(dict(title=title,note=note,url=f+img,time=None))
routes['photos']=t
html=html.replace('<button id="vane">','<button id="photos">跟着拍</button><button id="vane">')
html=html.replace('村里的风标 ·','带上相机 ·').replace('风向标转起来，村里就快开饭了','从一颗种子，到一桌晚饭')
html=html.replace('等新屋动工时，可以做一枚风标。','点「跟着拍」能走近村民，留下三张照片。等新屋动工时，还能做一枚风标。')
html=html.replace('<div><a href="passes/KEY/road', '<div><a href="film/KEY/Across_the_pencil.mp4">跟拍短片</a><a href="passes/KEY/prints/sheet.png">相簿样张</a><a href="passes/KEY/road')
from trailnotes import letters
html=letters(p,key,html,routes)
html=html.replace('KEY',key).replace('DATA',json.dumps(routes,ensure_ascii=False))
for href in re.findall('href="([^"]+)"',html):assert (p/href).is_file(),href
(p/'guide.html').write_text(html,encoding='utf8')
print(len(routes),sum(map(len,routes.values())))
