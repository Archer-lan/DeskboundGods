"""Build RC12a from the exact RC12 sources, changing only the alternate
shoulder approach and camera subject. Keep the RC12 entry points untouched."""
from pathlib import Path
import subprocess
here=Path(__file__).resolve().parent
def load(name):return (here/name).read_text('utf8')
def once(text,a,b):
    assert text.count(a)==1,a
    return text.replace(a,b)
def make():
    import json
    js=load('build.mjs').replace('RC12','RC12a').replace("'Production/Hearth'","'Production/HearthFit'")
    walk=load('walk.inc')
    fit=load('approach.inc')
    pose="""      if(a.id==='bun'){
        const fit=shoulderPose(s,p.pose,s.runtime.relay+f,pin)
        if(fit)Object.assign(p.pose,fit)
        else {
"""+walk+"\n        }\n      }"
    js=once(js,"text('../Hearth/walk.inc')",json.dumps(pose))
    js=once(js,'base="import {peg as pin}', 'base='+json.dumps(fit+'\n')+'+"import {peg as pin}')
    # Only the optional follow camera reads the alternate visual position.
    camera="import {peg as pin} from '../../../Game/Prayer/src/sim/board.ts'\n"+fit+"\n"+once(load('parade.js'),'bun=s.people.bun','bun=shoulderPose(s,s.people.bun,t,pin)||s.people.bun')
    js=once(js,"  api.onResolve({filter:/^village-parade$/",r"""  additions.push(resolve('../Hearth/refit.py'),resolve('../Hearth/approach.inc'))
  api.onLoad({filter:/[\\/]Hearth[\\/]parade\.js$/},()=>({loader:'js',contents:"""+json.dumps(camera)+"""}))
  api.onResolve({filter:/^village-parade$/""")
    subprocess.run(['node','--input-type=module'],input=js.encode('utf8'),cwd=here,check=True)
if __name__=='__main__':make()
