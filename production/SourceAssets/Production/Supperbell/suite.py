from pathlib import Path
import sys,subprocess
here=Path(__file__).resolve().parent
previous=here.parent/'Dipper'
if not (previous/'QA/village.mjs').exists() or not (previous/'Mozilla/fold.mjs').exists():
    subprocess.run([sys.executable,'suite.py'],cwd=previous,check=True)
files=[p for p in previous.glob('*') if p.suffix in {'.py','.mjs','.json'} and p.name not in {'source.py','proof.py','suite.py','build.mjs','readback.mjs'}]
for path in ['QA/village.mjs','QA/embedded.mjs',*('Mozilla/'+name for name in ['ask.mjs','fold.mjs','sunprint.mjs','chrome.mjs','firefox.mjs','night.mjs','page.mjs','orbit.mjs','test.mjs','route.mjs','check.py'])]:files.append(previous/path)
for file in files:
    rel=file.relative_to(previous)
    q=here/rel
    q.parent.mkdir(exist_ok=True,parents=True)
    s=file.read_text('utf8').replace('Dipper','Supperbell').replace('Darkroom','Dipper').replace('RC69','RC70').replace('RC68','RC69')

    if file.name=='lineage.py':
        token="previous=load(run.parent/'Dipper/build.json')"
        assert s.count(token)==1
        s=s.replace(token,"previous=load(run.parent/'Darkroom/build.json')\nassert previous['source']==old['sha256'] and previous['embedded']==old['embedded']\nold=previous\n"+token)

    if file.name=='edges.mjs':
        marker="  const paused=await read('empty',360,true)"
        assert s.count(marker)==1
        s=s.replace(marker,marker+"\n  check(await p.isVisible('#moonTable')&&!await p.isVisible('#dinnerBell'),'No bell when supper is short')")
    if file.name=='checkpoints.py':
        marker="粮食够了，拉台灯的红绳。等村民端菜，点餐盘可以看看谁在送晚餐。礼物出现后，点蓝边小碟。"
        assert s.count(marker)==1
        s=s.replace(marker,"拉台灯的红绳，点「去看夜宴」。可以点盘子看谁在送菜，或点「摇铃加速」让上菜快一倍。第七份摆好时会恢复原速，等村民递给你再点蓝边碟。")
    if not q.exists() or q.read_bytes()!=s.encode():q.write_bytes(s.encode())
