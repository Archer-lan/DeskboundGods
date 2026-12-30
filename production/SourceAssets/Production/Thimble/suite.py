from pathlib import Path
import sys,subprocess
here=Path(__file__).resolve().parent
previous=here.parent/'Sunprint'
if not (previous/'QA/village.mjs').exists():
    subprocess.run([sys.executable,'suite.py'],cwd=previous,check=True)
files=[p for p in previous.glob('*') if p.suffix in {'.py','.mjs','.json'} and p.name not in {'source.py','proof.py','suite.py','build.mjs'}]
for path in ['QA/village.mjs','QA/embedded.mjs',*('Mozilla/'+name for name in ['sunprint.mjs','chrome.mjs','firefox.mjs','night.mjs','page.mjs','orbit.mjs','test.mjs','route.mjs','check.py'])]:files.append(previous/path)
for file in files:
    rel=file.relative_to(previous)
    q=here/rel
    q.parent.mkdir(exist_ok=True,parents=True)
    s=file.read_text('utf8').replace('Sunprint','Thimble').replace('Kindlewing','Sunprint').replace('RC66','RC67').replace('RC65','RC66')
    if file.name=='lineage.py':
        token="previous=load(run.parent/'Sunprint/build.json')"
        assert s.count(token)==1
        s=s.replace(token,"""previous=load(run.parent/'Kindlewing/build.json')
assert previous['source']==old['sha256'] and previous['embedded']==old['embedded']
old=previous
"""+token)
    if rel.as_posix()=='Mozilla/firefox.mjs':
        # Under parallel replays Windows can hold profile files past browser.close.
        # Wait for exit and allow transient sharing violations to settle.
        s=s.replace('i<35&&child.exitCode','i<110&&child.exitCode').replace('maxRetries:4,retryDelay:250','maxRetries:10,retryDelay:300')
    if rel.as_posix()=='gallery.py':
        token="html=html.replace('KEY',key)"
        s=s.replace(token,"from trailnotes import letters\nhtml=letters(p,key,html,routes)\n"+token)
    if rel.as_posix()=='browse.mjs':
        s=s.replace("'vane','photos']","'vane','photos','letters']").replace("if(mode==='photos'&&j===3", "if(mode==='letters'&&j===4&&width===1280)await p.screenshot({path:resolve(r,'letters.jpg'),quality:92})\n     if(mode==='photos'&&j===3")
    if rel.as_posix()=='Mozilla/route.mjs':
        # The previous rendered frame may still hide the carried cookie.
        # Present the cancellation before looking up its next visible anchor.
        token="    mark('cancelled',!(await get()).pieces)"
        assert s.count(token)==1
        s=s.replace(token,token+"""
    const afterCancel=(await get()).tick
    assert.ok(await advance(p,0))
    assert.equal((await get()).tick,afterCancel)""")
    if not q.exists() or q.read_bytes()!=s.encode():q.write_bytes(s.encode())
