"""Use the same seven cross-browser checks as RC20b, including ordinary entries."""
from pathlib import Path
here=Path(__file__).resolve().parent
prev=here.parent/'Kindling'
for name in ['run.py','Mozilla/check.py','Mozilla/chrome.mjs','Mozilla/night.mjs','Mozilla/route.mjs','page.mjs']:
    s=(prev/name).read_text('utf8').replace('Kindling','Rim').replace('RC20b','RC20c')
    if name=='page.mjs':
        start=s.index('   assert.equal(info.stats,6)')
        end=s.index('   assert.ok(info.total',start)
        s=s[:start]+"""   assert.equal(await p.locator('#evidence a').count(),5)
   assert.ok((await p.locator('#fix').innerText()).includes('240'))
"""+s[end:]
        s=s.replace('   const label=()=>p.textContent',"""   const map=p.locator('#tourMap button'),words=p.locator('#places button')
   assert.equal(await map.count(),7)
   assert.equal(await words.count(),7)
   for(const hour of [1,0]){
      await p.locator('#timeOfDay button').nth(hour).click()
      for(let n=6;n>=0;n--){
        await (hour?map:words).nth(n).click()
        assert.equal(await map.nth(n).getAttribute('aria-pressed'),'true')
        assert.equal(await words.nth(n).getAttribute('aria-pressed'),'true')
        assert.equal(await map.nth(n).getAttribute('aria-label'),await p.locator('#place').innerText())
        const ok=await p.evaluate(async hour=>{
          const photo=document.querySelector('#detailView'),view=document.querySelector('#crop')
          await photo.decode()
          const a=photo.getBoundingClientRect(),b=view.getBoundingClientRect()
          return a.left<=b.left+1&&a.top<=b.top+1&&a.right>=b.right-1&&a.bottom>=b.bottom-1
             &&view.href===photo.src&&photo.src.endsWith(hour?'dusk.jpg':'wide.jpg')
             &&document.documentElement.scrollWidth<=innerWidth
        },hour)
        assert.ok(ok,'Frame must fill the detail view')
      }
      if(width===1440||width===390){
        const file='tour-'+width+'-'+hour+'.jpg'
        await p.locator('#around').screenshot({path:join(root,file),quality:93})
        report.screens[file]=hash(join(root,file))
      }
   }
   await p.evaluate(()=>window.scrollTo(0,0))
"""+'   const label=()=>p.textContent')
    (here/name).write_bytes(s.encode('utf8'))
s=(prev/'proof.py').read_text('utf8')
s=s[:s.index('def identity():')]+s[s.index('def qa():'):s.index('def opening():')]+s[s.index('def opening():'):s.index('def flights():')]+s[s.index('def render(data):'):s.index('def bundle(data):')]
s=s.replace('RC20b','RC20c').replace('Production/Kindling','Production/Rim')
(here/'foundation.py').write_bytes(s.encode('utf8'))


