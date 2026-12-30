"""Keep the camera checks and route driver on the same built file."""
from pathlib import Path
import subprocess,sys,json
base=Path(__file__).resolve().parent
prev=base.parent/'Rim'
dest=base.parents[2]/'Builds/Production/Loupe'
digest=json.loads((dest/'build.json').read_bytes())['sha256']
if not (prev/'foundation.py').is_file():subprocess.run([sys.executable,'prepare.py'],cwd=prev,check=True)
names=['web.py','run.py','foundation.py','open.mjs','handoff.mjs','reel.mjs','mix-audit.mjs','page.mjs','native.mjs']
names+=['QA/'+s for s in ['village.mjs','queue.mjs','embedded.mjs']]
names+=['Mozilla/'+s for s in ['firefox.mjs','page.mjs','test.mjs','orbit.mjs','night.mjs','chrome.mjs','check.py','route.mjs']]
for name in names:
    s=(prev/name).read_text('utf8').replace('RC20c','RC21').replace('Production/Rim','Production/Loupe').replace("'Rim/","'Loupe/").replace('d2811f6da5ee251ade895aabf2fcc6394b4328b297a0681add812c20dcd17dd3',digest)
    if name=='foundation.py':
        s=s.replace("review['checks']==100 and review['frames']==39","review['checks']==103 and review['frames']==40")
        s=s.replace("神明的桌面-空碟-RC20.html","神明的桌面-空碟-RC20c.html")
    if name=='open.mjs':s=s.replace('../Sunrise/game.html','../Rim/game.html')
    if name=='Mozilla/orbit.mjs':
        pos=s.index(" await p.keyboard.press('Home')")
        s=s[:pos]+""" const inspect=()=>p.evaluate(()=>({camera:__desk.snapshot().camera,at:__desk.anchors().cookie}))
 const initial=await inspect()
 await p.mouse.move(initial.at.x,initial.at.y)
 await p.mouse.wheel(0,-600)
 await p.waitForFunction(()=>__desk.snapshot().camera.zoom<50)
 await p.waitForTimeout(860)
 const close=await inspect()
 mark('wheel closes on cookie',close.camera.zoom<initial.camera.zoom*.65)
 mark('pointer retains cookie',Math.hypot(initial.at.x-close.at.x,initial.at.y-close.at.y)<4)
 await frame('close')
 await p.mouse.wheel(0,600)
 await p.waitForFunction(z=>Math.abs(__desk.snapshot().camera.zoom-z)<.01,initial.camera.zoom)
 const far=await inspect()
 mark('far stop restores framing',Math.hypot(far.camera.focus.x,far.camera.focus.z)<.01&&Math.abs(far.camera.yaw-initial.camera.yaw)<.001)
 row.lens={initial,close,far}
"""+s[pos:]
    if name=='native.mjs':
        s=s.replace("   await p.keyboard.press('Home')","""   await p.mouse.move(Math.round(w*.32),Math.round(h*.65))
   await p.mouse.wheel(0,-600);await wait(1000)
   await frame('near')
   await p.mouse.wheel(0,600);await wait(1250)
   await frame('far')
   await p.keyboard.press('Home')""").replace('Object.values(log.shots)).size,5','Object.values(log.shots)).size,7')
    if name=='reel.mjs':
        anchor="await sweepTable(1120,947,4370);log('reverse');await wait(2990)"
        assert s.count(anchor)==1
        s=s.replace(anchor,"""await sweepTable(1120,947,4370);log('reverse');await wait(1420)
    const roll=async dir=>{
      const start=Date.now()
      let sum=0
      for(let i=1;i<=56;i++){
        const t=i/56,wanted=Math.round(900*t*t*(3-2*t))
        if(wanted>sum)await p.mouse.wheel(0,(wanted-sum)*dir)
        sum=wanted
        const rest=start+1710*t-Date.now()
        if(rest>0)await wait(rest)
      }
      await wait(430)
    }
    await p.mouse.move(778,563);log('nest');await roll(-1)
    await p.mouse.down({button:'middle'})
    await sweep([778,563],[649,398],52,1040)
    await p.mouse.up({button:'middle'})
    await wait(330)
    await p.screenshot({path:fileURLToPath(new URL('Nest.jpg',deliver)),quality:95})
    report.nest=digest(new URL('Nest.jpg',deliver))
    await wait(1100)
    await p.mouse.down({button:'middle'})
    await sweep([649,398],[778,563],52,1040)
    await p.mouse.up({button:'middle'})
    await roll(1);log('restore');await wait(790)
    await p.mouse.move(120,310)""")
    if name=='page.mjs':
        s=s.replace("i of [0,1,2,3,4]","i of [0,1,2,3,4,5]").replace("pieces.count(),5","pieces.count(),6")
        s=s.replace("p.locator('#evidence a').count(),5","p.locator('#evidence a').count(),4").replace("includes('240')","includes('滚轮')")
    path=base/name
    path.parent.mkdir(exist_ok=True,parents=True)
    path.write_bytes(s.encode())

