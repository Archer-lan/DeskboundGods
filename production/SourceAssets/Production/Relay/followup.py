from pathlib import Path
import subprocess,sys
base=Path(__file__).resolve().parent
tasks=[['workshop.mjs','farm'],['workshop.mjs','road'],['workshop.mjs','farm-small'],['workshop.mjs','road-small'],['again.mjs','farm'],['again.mjs','road-small'],['sips.mjs']]
for script,*args in tasks[int(sys.argv[1])::2]:
    print(script,args,flush=True)
    subprocess.run(['node',script,'RC75',*args],cwd=base,check=True)
