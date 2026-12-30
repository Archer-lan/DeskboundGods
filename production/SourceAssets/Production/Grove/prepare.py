"""Generate RC29 browser runners using the checked RC28 family."""
from pathlib import Path
import json,subprocess,sys
base=Path(__file__).resolve().parent
prev=base.parent/'Canopy'
dest=base.parents[2]/'Builds/Production/Grove'
digest=json.loads((dest/'build.json').read_bytes())['sha256']
if not (prev/'foundation.py').is_file():subprocess.run([sys.executable,'prepare.py'],cwd=prev,check=True)
names=['web.py','run.py','foundation.py','open.mjs','handoff.mjs','reel.mjs','mix-audit.mjs','page.mjs','native.mjs','steer.mjs','host.py','host.mjs','mix.inc','adapters.py','return.mjs','tour.mjs','first.mjs','trail.mjs','causes.mjs','pour.mjs','history.mjs','book-time.mjs','scout.mjs','tracking.mjs','footsteps.mjs','follow-time.mjs']
names+=['QA/'+s for s in ['village.mjs','queue.mjs','embedded.mjs']]
names+=['Mozilla/'+s for s in ['firefox.mjs','page.mjs','test.mjs','orbit.mjs','night.mjs','chrome.mjs','check.py','route.mjs']]
for name in names:
    if len(sys.argv)>1 and name not in sys.argv[1:]:continue
    s=(prev/name).read_text('utf8').replace('RC28','RC29').replace('Production/Canopy','Production/Grove').replace("'Canopy/","'Grove/").replace('eabe3ddf8a3fa22bde3dd5d639ed0a985c51d39a3e90eabe2f84699364c15c2a',digest)
    def once(k,v):
        global s
        assert s.count(k)==1,(name,k)
        s=s.replace(k,v)
    if name=='foundation.py':
        once('神明的桌面-空碟-RC27.html','神明的桌面-空碟-RC28.html')
    if name=='open.mjs':once('../Annals/game.html','../Canopy/game.html')
    if name=='host.py':s=s.replace("'Canopy'","'Grove'").replace("'Annals'","'Canopy'")
    if name=='host.mjs':once("==='Canopy'","==='Grove'")
    if name=='scout.mjs':once('../Annals/game.html','../Canopy/game.html')
    if name=='return.mjs':
        once("window.reads=[]", "window.reads=[]"+'\n'+"   const spans=window.turns={events:[],tasks:[]}\n   if(PerformanceObserver.supportedEntryTypes.includes('longtask'))new PerformanceObserver(list=>{\n     for(const a of list.getEntries())spans.tasks.push([a.startTime,a.duration])\n   }).observe({type:'longtask'})\n   document.addEventListener('click',evt=>{\n     const id=evt.target.closest('button')?.id\n     if(!['turnPages','historyLive','pause','resume'].includes(id))return\n     const at=performance.now(),m={id,at,source:evt.timeStamp}\n     spans.events.push(m)\n     queueMicrotask(()=>m.dispatch=performance.now())\n     requestAnimationFrame(t=>{m.one=performance.now();m.vsync=t;requestAnimationFrame(()=>m.two=performance.now())})\n   },true)\n   window.addEventListener('click',evt=>{\n     const last=spans.events.at(-1)\n     if(last&&evt.target.closest('button')?.id===last.id)last.handled=performance.now()\n   })")
        once('log.frames=runs;', 'log.turns=await p.evaluate(()=>turns);log.frames=runs;')
    if name=='Mozilla/page.mjs':
        once("const key=k=>({Space:",r"const key=k=>({ArrowRight:'\ue014',ArrowLeft:'\ue012',Space:")
    if name=='Mozilla/test.mjs':
        once("       await p.click('#turnPages')","""       await p.keyboard.press('ArrowRight')
       await wait(320)
       mark('child cameo',await p.evaluate(()=>document.querySelector('#whoNow').innerText.includes('黄帽子')&&!!document.querySelector('#miniScene svg')))
       await p.keyboard.press('ArrowLeft')
       await wait(330)
       mark('lamp keeper cameo',await p.evaluate(()=>document.querySelector('#whoNow').innerText.includes('高发髻')&&!!document.querySelector('#whereNow').innerText))
       await frame('faces')
       await p.click('#turnPages')""")
    if name=='foundation.py':
        once("review['checks']==131 and review['frames']==49","review['checks']==133 and review['frames']==50")
    if name=='page.mjs':
        once('   const pieces=p.locator',"""   const faces=p.locator('#roster button')
   assert.equal(await faces.count(),6)
   const portraits=[]
   for(let j=0;j<6;j++){
     if(j===0)await faces.first().click()
     else await p.keyboard.press('ArrowRight')
     assert.equal(await faces.nth(j).getAttribute('aria-pressed'),'true')
     const name=await faces.nth(j).textContent()
     const samples=await p.evaluate(async()=>{
       const photos=[...document.querySelectorAll('#paperPair img')]
       await Promise.all(photos.map(image=>image.decode()))
       return photos.map(image=>({width:image.naturalWidth,height:image.naturalHeight,url:image.src,alt:image.alt}))
     })
     assert.equal(samples.length,2)
     for(const a of samples){
       assert.ok(a.width===1280&&a.height===720&&a.alt.startsWith(name)&&existsSync(fileURLToPath(a.url)))
       targets.add(a.url)
     }
     assert.notEqual(samples[0].url,samples[1].url)
     assert.ok(samples[1].alt.includes('吃饭'))
     portraits.push(name)
   }
   await p.keyboard.press('Home')
   assert.equal(await faces.first().getAttribute('aria-pressed'),'true')
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   await p.evaluate(()=>window.scrollTo(0,0))
   const pieces=p.locator""")
        once('files,actions:27','files,portraits,actions:27')
    destfile=base/name
    destfile.parent.mkdir(exist_ok=True,parents=True)
    destfile.write_bytes(s.encode())

