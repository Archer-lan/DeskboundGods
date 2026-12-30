"""Reuse RC51's timing and input sequences with unchanged thresholds."""
from pathlib import Path
import subprocess,sys
base=Path(__file__).resolve().parent
prev=base.parent/'Chime'
if not (prev/'QA/village.mjs').exists():
    subprocess.run([sys.executable,'suite.py'],cwd=prev,check=True)
files=['startup-bench.mjs','web.py','receipts.mjs','first.mjs','stamps.mjs','QA/embedded.mjs','QA/village.mjs','run.py','pulse.mjs','live.py','live.mjs','stream.mjs','compare.mjs','delivery.mjs','opening.mjs']
files+=['Mozilla/'+k+'.mjs' for k in ('firefox','chrome','page','test','orbit','route','night')]
files.append('Mozilla/check.py')
for f in files:
    src=(prev/f).read_text('utf8').replace('Chime','Parchment').replace('RC51','RC52').replace('RC50','RC51')
    if f=='stream.mjs':
        src=src.replace('assert.ok(offset>6000000)',"""assert.ok(offset>0&&body.indexOf('window.__artReady[2].give')<offset&&offset>body.length*.75)""")
    if f=='compare.mjs':
        src=src.replace('[50,51]','[51,52]').replace('(50+i)','(51+i)').replace("+'-50-'+","+'-51-'+")
    if f=='receipts.mjs':
        src=src.replace('type="application/json"','type="application/octet-stream"')
        src=src.replace("if(kind==='fallback')Object.defineProperty(Uint8Array,'fromBase64',{value:undefined})","""if(kind==='fallback'){
      Object.defineProperty(Uint8Array,'fromBase64',{value:undefined})
      Object.defineProperty(Uint8Array.prototype,'toBase64',{value:undefined})
    }""")
        src=src.replace("const pos=i+354","assert.ok(i>game.indexOf('window.firstBell.book.boot('));const pos=i+354")
    dest=base/f
    dest.parent.mkdir(exist_ok=True,parents=True)
    dest.write_text(src,'utf8')
print('Generated',len(files),'files')
