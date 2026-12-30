"""Retain original tests and repeat all seven visits with the new wafer."""
from pathlib import Path
import sys,subprocess
base=Path(__file__).resolve().parent
prev=base.parent/'Spindle'
if not (prev/'QA/village.mjs').is_file():
    subprocess.run([sys.executable,'suite.py'],cwd=prev,check=True)
files=['arc.mjs','meter.inc','meter.mjs','web.py','run.py','lens.mjs','recover.mjs','history.mjs','first.mjs','portraits.mjs','tracking.mjs','tour.mjs','pour.mjs','host.mjs','host.py','mix.inc','fingers.mjs','input.mjs','scale.mjs']
files+=['QA/'+k+'.mjs' for k in ['embedded','village','queue']]
files+=['Mozilla/'+k+'.mjs' for k in ['firefox','chrome','orbit','page','test','route','night']]
files.append('Mozilla/check.py')
for file in files:
    text=(prev/file).read_text('utf8').replace('Spindle','Shortbread').replace('RC32','RC33')
    if file=='arc.mjs':
        # Both releases use the seven-stop curve introduced in RC32.
        text=text.replace('RC31','RC32').replace("const prev=process.argv.includes('--old')","const prev=false,baseline=process.argv.includes('--old')")
        text=text.replace('file=resolve(root,prev?', 'file=resolve(root,baseline?')
    target=base/file
    target.parent.mkdir(parents=True,exist_ok=True)
    target.write_text(text,'utf8')
print(len(files),'prepared')
