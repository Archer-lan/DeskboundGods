from pathlib import Path
import sys,subprocess
here=Path(__file__).resolve().parent
previous=here.parent/'Span'
if not (previous/'QA/village.mjs').exists() or not (previous/'Mozilla/fold.mjs').exists():
    subprocess.run([sys.executable,'suite.py'],cwd=previous,check=True)
files=[p for p in previous.glob('*') if p.suffix in {'.py','.mjs','.json'} and p.name not in {'source.py','proof.py','suite.py','build.mjs','readback.mjs','preferences.mjs','paired.py','compare.mjs','compareProof.py','logic.mjs','arrival.mjs','eveningCheck.mjs','meal.py','cadence.py','cadence.mjs'}]
for path in ['QA/village.mjs','QA/embedded.mjs',*('Mozilla/'+name for name in ['ask.mjs','fold.mjs','sunprint.mjs','chrome.mjs','firefox.mjs','night.mjs','page.mjs','orbit.mjs','test.mjs','route.mjs','check.py'])]:files.append(previous/path)
for file in files:
    rel=file.relative_to(previous)
    q=here/rel
    q.parent.mkdir(exist_ok=True,parents=True)
    s=file.read_text('utf8').replace('Span','FirstSnow').replace('Iris','Span').replace('RC72','RC73').replace('RC71','RC72')

    if file.name=='lineage.py':
        token="previous=load(run.parent/'Span/build.json')"
        assert s.count(token)==1
        s=s.replace(token,"previous=load(run.parent/'Iris/build.json')\nassert previous['source']==old['sha256'] and previous['embedded']==old['embedded']\nold=previous\n"+token)

    if rel.as_posix()=='Mozilla/route.mjs':
        # Read every line directly from the enlarged letter, including its
        # opening and signature. Never substitute an expected title for the DOM.
        old=" const lines=await p.evaluate(()=>document.getElementById('words').innerText)"
        assert s.count(old)==1
        s=s.replace(old,""" const ink=await p.evaluate(()=>{
   const el=id=>document.getElementById(id)
   const ids=Array.from(document.querySelectorAll('[id]'),e=>e.id)
   const title=el('folioGreeting'),box=title.getBoundingClientRect()
   return {unique:ids.length===new Set(ids).size,heading:title.innerText,signature:el('signed').innerText,
     lines:el('words').innerText,visible:box.width>1&&box.height>1&&box.top>=0&&box.bottom<=innerHeight&&
     title.closest('#typed')!==null&&getComputedStyle(title).visibility==='visible'}
 })
 mark('legible heading',ink.unique&&ink.visible&&ink.heading==='给桌边的你'&&ink.signature==='黄帽子和大家')
 const lines=ink.lines""")
        s=s.replace("'给桌边的你。'+lines","ink.heading+'。'+lines").replace("+' 黄帽子和大家。'===sheet.reply","+' '+ink.signature+'。'===sheet.reply")
        s=s.replace(" row.mail={...sheet,lines}",""" mark('close clears type',await p.evaluate(()=>['folioGreeting','words','signed'].every(k=>!document.getElementById(k).textContent)))
 row.mail={...sheet,...ink}""")
    if rel.as_posix()=='Mozilla/test.mjs':
        # Automatic rendering can already be light before the pause.
        token="     await p.click('#detail')\n     const count="
        assert s.count(token)==1
        s=s.replace(token,"""     const quality=()=>p.evaluate(()=>{
       const width=document.getElementById('desk').width
       const pressed=id=>document.getElementById(id).getAttribute('aria-pressed')==='true'
       return {width,high:pressed('detail'),automatic:pressed('autoDetail')}
     })
     row.quality=await quality()
     mark('current quality',row.quality.automatic&&row.quality.width===(row.quality.high?1920:1280))
     if(!row.quality.high){
       await p.click('#detail')
       const start=await quality()
       mark('return to high',start.width===1920&&start.high&&!start.automatic)
     }
     await p.click('#detail')
     const count=""")
        s=s.replace("mark('lite',await count()===1280)","mark('lite',await count()===1280&&!(await quality()).high&&!(await quality()).automatic)")
        s=s.replace("mark('fine',await count()===1920)","mark('fine',await count()===1920&&(await quality()).high&&!(await quality()).automatic)")
        s=s.replace("row.reload=await p.ready()","row.reload=await p.ready()\n     mark('saved fine',row.reload.buffer.join()==='1920,1080'&&(await quality()).high&&!(await quality()).automatic)")
        old="   mark('full-hd',row.boot.size.join()==='1920,1080'&&row.boot.buffer.join()==='1920,1080')"
        assert s.count(old)==1
        s=s.replace(old,"""   row.initialDetail=await p.evaluate(()=>document.getElementById('detail').getAttribute('aria-pressed'))
   const autoLight=['normal','cold'].includes(mode)&&row.initialDetail==='false'
   mark('full-hd',row.boot.size.join()==='1920,1080'&&row.boot.buffer.join()===(autoLight?'1280,720':'1920,1080'))""")
    if rel.as_posix()=='Mozilla/check.py':
        a="    assert d['boot']['size']==[1920,1080]==d['boot']['buffer']"
        assert s.count(a)==1
        s=s.replace(a,"""    assert d['boot']['size']==[1920,1080]
    if mode in ('normal','cold'):
        assert d['initialDetail'] in ('true','false')
        assert d['boot']['buffer']==([1920,1080] if d['initialDetail']=='true' else [1280,720])
    else:assert d['boot']['buffer']==[1920,1080]
    if mode=='normal':
        assert {'current quality','lite','fine','saved fine'}.issubset(set(d['checks']))""")
    if not q.exists() or q.read_bytes()!=s.encode():q.write_bytes(s.encode())
