"""Reproduce the independent camera, pointer, and recovery passes."""
from pathlib import Path
import subprocess,sys
base=Path(__file__).resolve().parent
groups={
  'farm':[('halo','farm'),('response','farm'),('response','farm-small'),('halo','farm-small'),('pointer','farm'),('pointer','farm-small')],
  'road':[('response','road'),('response','road-small'),('pointer','road'),('pointer','road-small')],
  'cover':[('shelter','farm'),('shelter','farm-small'),('shelter','road'),('shelter','road-small'),('grip','road'),('grip','road-small')],
  'station':[('sight','road'),('sight','road-small'),('shoot','road'),('shoot','road-small')],
  'granary':[('sight','farm'),('sight','farm-small'),('shoot','farm'),('shoot','farm-small')],
  'pause':[('reprint','offline'),('reprint','farm'),('reprint','farm-small')],
}
for key in sys.argv[1:] or groups.keys():
    for module,case in groups[key]:
        print(module,case,flush=True)
        subprocess.run(['node',module+'.mjs','stage',case],cwd=base,check=True)
