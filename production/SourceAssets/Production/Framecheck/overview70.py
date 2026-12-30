from audit70 import base,here,hashfile,load,sha
from pathlib import Path
import json
f=base/'report.json'
a=load(f)
assert a['build']==sha and a['tooling']['audit70.py']==hashfile(here/'audit70.py')
assert len(a['runs'])==10
t=(here/'timings.html').read_text('utf8')
assert t.count('__RC70__')==1 and all(len(row['series'])==3 for row in a['runs'].values())
s=t.replace('__RC70__',f.read_text('utf8').replace('<',r'\u003c'))
(base/'report.html').write_bytes(s.encode('utf8'))
print(hashfile(base/'report.html'),len(s))
