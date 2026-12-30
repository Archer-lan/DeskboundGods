from pathlib import Path
import sys,subprocess
here=Path(__file__).resolve().parent
previous=here.parent/'Iris'
if not (previous/'QA/village.mjs').exists() or not (previous/'Mozilla/fold.mjs').exists():
    subprocess.run([sys.executable,'suite.py'],cwd=previous,check=True)
files=[p for p in previous.glob('*') if p.suffix in {'.py','.mjs','.json'} and p.name not in {'source.py','proof.py','suite.py','build.mjs','readback.mjs','preferences.mjs','paired.py','compare.mjs','compareProof.py','logic.mjs','arrival.mjs','eveningCheck.mjs','meal.py','cadence.py','cadence.mjs'}]
for path in ['QA/village.mjs','QA/embedded.mjs',*('Mozilla/'+name for name in ['ask.mjs','fold.mjs','sunprint.mjs','chrome.mjs','firefox.mjs','night.mjs','page.mjs','orbit.mjs','test.mjs','route.mjs','check.py'])]:files.append(previous/path)
for file in files:
    rel=file.relative_to(previous)
    q=here/rel
    q.parent.mkdir(exist_ok=True,parents=True)
    s=file.read_text('utf8').replace('Iris','Span').replace('Supperbell','Iris').replace('RC71','RC72').replace('RC70','RC71')

    if file.name=='lineage.py':
        token="previous=load(run.parent/'Iris/build.json')"
        assert s.count(token)==1
        s=s.replace(token,"previous=load(run.parent/'Supperbell/build.json')\nassert previous['source']==old['sha256'] and previous['embedded']==old['embedded']\nold=previous\n"+token)

    if file.name=='checkpoints.py':
        for old,new in [
         ('看见「两端稳了」就可以放下。若握住笔尖，星星会随握笔处移动。路通了还没发车，就去看对岸的光。','请村民指路后，铅笔旁的小图标会随角度转动。看到「两端搭稳」时，拖着笔就松手，点着拿起就再点一下。'),
         ('选好后，镜头回到桌边，星星会飞向需要的工具。按 G 也能选择第一项。选了哪条都能改主意。','星星会飞向工具。按 G 也能选择第一项。拿起物件后可以慢慢对准，放下或取消时星星才会收起。随时可以改主意。'),
         ('空车出发后，村民会装粮、过桥、卸粮。这一趟还需要灯光。等大胡子举灯，再把台灯转回来。','跟着星星搭好桥，红头巾还在等光时，可以点他身边的「给我指路」。等大胡子举灯，再把光还给麦田。')]:
            assert s.count(old)==1
            s=s.replace(old,new)
    if file.name=='guide.py':
        assert '星星提示「桥已搭稳」' in s
        s=s.replace('星星提示「桥已搭稳」','星星提示「两端搭稳」')
    if not q.exists() or q.read_bytes()!=s.encode():q.write_bytes(s.encode())
