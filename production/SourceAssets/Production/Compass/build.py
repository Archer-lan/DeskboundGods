"""RC19. Village shifts and three working desk curios."""
from pathlib import Path
import subprocess
here=Path(__file__).resolve().parent.parent/'Hearth'
def load(name):return (here/name).read_text('utf8')
def once(text,a,b):
    assert text.count(a)==1,a
    return text.replace(a,b)
def make():
    import json
    js=load('build.mjs').replace('RC12','RC19').replace("'Production/Hearth'","'Production/Compass'")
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
    js="""import {updateDirector as arriveTitle,updateSound as connectOutput,updateCover as coverArt} from '../Daylight/rewrite.mjs'
"""+js
    js=once(js,"return file===local('Director','index.js')||file===local('Director','story.js')?director(file,original,edit):original","""if(file===local('Director','index.js'))return arriveTitle(director(file,original,edit),edit,text)
    return file===local('Director','story.js')?director(file,original,edit):original""")
    js=once(js,"    return {contents:s,loader:'js'}\n  })\n  api.onResolve({filter:/^stream", "    return {contents:connectOutput(s,edit,text),loader:'js'}\n  })\n  api.onResolve({filter:/^stream")
    js=once(js,"return describeGrip(original,edit)","""return describeGrip(edit(original,"if(e.code!=='Space')return","if(e.code!=='Space'||(!a?.crossed&&e.target instanceof HTMLElement&&e.target.closest('button')))return"),edit)""")
    js=once(js,"i<8&&!document.hidden&&performance.now()-startWarm<550", "i<160&&!document.hidden&&performance.now()-startWarm<550")
    js=once(js,"        draw(performance.now(),0)\n        if(i>=3&&(!sync","        if(i<=3)draw(performance.now(),0)\n        if(i>=3&&(!sync")
    js=once(js,"        if(i>=3&&(!sync", """        if(i===0&&updateDirector.title()){
          boot.classList.add('dawn')
          document.body.classList.add('ready')
        }
        // A WebGL fence does not include compositor work on the title.
        // Finish the visible loading animation before the first playable frame.
        if(i>=3&&boot.getAnimations?.().some(a=>a.animationName==='unveil'&&a.playState==='running'))continue
        if(i>=3&&(!sync""")
    js=once(js,'const packed=trays(data)',"""page=coverArt(page,edit,text)
for(const name of ['rewrite.mjs','build.py','morning.css','arrive.inc','sound-button.html','voice.inc'])additions.push(resolve('../Daylight',name))
const packed=trays(data)""")
    js="""import {installDew,armGuide} from '../Dewfall/parts.mjs'
"""+js
    js=once(js,"const plugin={name:'offering-entry',setup(api){","""const plugin={name:'offering-entry',setup(api){
  installDew(api,{text,edit,resolve,additions,supportDetail})
""")
    js=once(js,"if(file===local('Hands','index.js'))return edit(handArt(","if(file===local('Hands','index.js'))return armGuide(edit(handArt(")
    js=once(js,'    if(file===local(\'Director\',\'index.js\'))return arriveTitle','    ,edit,text)\n    if(file===local(\'Director\',\'index.js\'))return arriveTitle')
    js="import {fitView,fitHands,fitStage} from '../Vista/adapt.mjs'\n"+js
    js=once(js,"s=hold(frameView(s,edit),edit)","s=fitView(hold(frameView(s,edit),edit),edit)")
    js=once(js,'return describeGrip(edit(original,', 'return describeGrip(edit(fitHands(original,edit),')
    js=once(js,"s=speed(s,edit)", "s=fitStage(speed(s,edit),edit)")
    js=once(js,'const packed=trays(data)',"""for(const name of ['build.py','adapt.mjs','caption.css'])additions.push(resolve('../Vista',name))
page=edit(page,'</head>','<style>'+text('../Vista/caption.css')+'</style></head>')
const packed=trays(data)""")
    js="import {integrate} from '../Compass/patch.mjs'\n"+js
    js=once(js,'  installDew(api,', '  integrate(api,{text,edit,resolve,additions})\n  installDew(api,')
    js=once(js,"s=fitStage(speed(s,edit),edit)", "s=livingStage(fitStage(speed(s,edit),edit),edit)")
    js=once(js,"fitHands(original,edit)","livingHands(fitHands(original,edit),edit)")
    js=once(js,"armGuide(edit(handArt(original,","armGuide(edit(handArt(handInfo(original,edit),")
    js=once(js,"?director(file,original,edit):original","?livingStory(director(file,original,edit),edit):original")
    js=once(js,"wall(text(path),'LAND.station')","wall(returnDriver(text(path),edit),'LAND.station')")
    js=once(js,'    const s=edit(firstSeat,','    const s=applyTrade(edit(firstSeat,')
    js=once(js,"mealShape(s,id,index,held,portion,motion,t)`)","mealShape(s,id,index,held,portion,motion,t)`),edit)")
    js=once(js,"const packed=trays(data)","page=fablePage(page,edit,text)\nconst packed=trays(data)")
    js="import {livingStage,livingHands,handInfo,livingStory,returnDriver,applyTrade,fablePage} from '../Compass/patch.mjs'\n"+js
    js=once(js,'connectOutput(s,edit,text)', 'connectOutput(chime(s,edit),edit,text)')
    js=once(js,'arriveTitle(director(file,original,edit),edit,text)','arriveTitle(listenHere(director(file,original,edit),edit),edit,text)')
    js=once(js,'s=fitView(hold(frameView(s,edit),edit),edit)','s=portraits(fitView(hold(frameView(s,edit),edit),edit),edit)')
    js="import {portraits,chime,listenHere} from '../Compass/patch.mjs'\n"+js
    subprocess.run(['node','--input-type=module'],input=js.encode('utf8'),cwd=here,check=True)
if __name__=='__main__':make()
