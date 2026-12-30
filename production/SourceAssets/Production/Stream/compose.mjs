// Hooks run on the S2.1 entry before bundling. No changes to the simulation.
export function transform(s,edit,light){
  const put=(a,b)=>s=edit(s,a,b)
  s="import {density} from 'stream/Director/display'\n"+s
  put("  const world=createWorld", "  boot.dataset.phase='village'\n  get('worklight').textContent='摆好小村庄'\n  const world=createWorld")
  put("  const stack=await prepare", "  boot.dataset.phase='lamp'\n  get('worklight').textContent='点亮桌灯'\n  const stack=await prepare")
  // Present props and light trails at exactly the same instant as the lens.
  // Journal, audio, saves and input all receive the unmodified step.
  put('    world.update(s,ui);actors.update(s,ui);review(s);signal()',`    const picture=s.night.review<0?s:{...s,night:{...s.night,review:s.night.review+desk.subframe}}
    world.update(picture,ui);actors.update(s,ui);review(picture);signal()`)
  put('    frameArt(s,ui)','    frameArt(picture,ui)')
  put("    desk.update(s,dt,controls.frozen)","    updateDirector.camera(s,ui,dt)\n    desk.subframe=clock.rest/50\n    desk.update(s,dt,controls.frozen||updateDirector.filming())")
  put("Math.min(1,devicePixelRatio,Math.sqrt(2073600/Math.max(1,innerWidth*innerHeight)))","density(low)")
  put("    desk.resize()", "    desk.resize()\n    if(paused&&boot.hidden&&!gl.isContextLost())Light.paint(renderer,scene,desk.camera)")
  put("  get('guide').onclick", "  get('settingsButton').onclick=()=>section('settings')\n  get('guide').onclick")
  put("get('build').textContent=build","get('build').textContent=lab||observe?build:'第一章 · 空碟'")
  put("      advance:(n:number)=>{",`      contact:()=>{
        const plate=scene.getObjectByName('blue-rimmed dish')
        const palm=scene.getObjectByName('RT06 · supporting hand')?.parent
        return {plate:plate?.position.toArray(),palm:palm?.position.toArray(),review:s.night.review,step:s.tick}
      },
      subframe:(f:number)=>{
        if(!manual||paused||!(f>=0&&f<1))return null
        const old=clock.rest
        try{clock.rest=f*50;draw(performance.now(),0);return desk.inspect()}
        finally{clock.rest=old}
      },
      advance:(n:number)=>{`)
  put("  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause('blur')})",`  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    pause('blur')
    document.body.classList.add('lostContext')
    boot.hidden=false
    boot.innerHTML='<section><h1>画面暂时中断</h1><p>正在等待显卡恢复。</p><button id="retry">重新载入</button></section>'
    get('retry').onclick=()=>location.reload()
    if(note.open)note.close()
  })
  canvas.addEventListener('webglcontextrestored',()=>{
    if(!document.body.classList.contains('lostContext'))return
    document.body.classList.remove('lostContext')
    resize()
    draw(performance.now(),0)
    boot.hidden=true
    if(paused){note.showModal();section('menu')}
  })`)
  put("    if(!paused)return\n    paused=false", "    if(!paused||gl.isContextLost())return\n    paused=false")
  put("      if(!manual)clock.advance","      if(!manual&&!updateDirector.title())clock.advance")
  put("  draw(last,0)\n  await renderer.compileAsync","  updateDirector.open(!loaded&&!fixture,()=>{hush(false); lastDraw=last=performance.mark('desk-start').startTime},loaded?.camera)\n  draw(last,0)\n  await renderer.compileAsync")
  put("    if(paused){\n      if(reason", "    if(updateDirector.title())return\n    if(paused){\n      if(reason")
  put("  saveNow=()=>session.save", "  saveNow=()=>!updateDirector.title()&&session.save")
  put("    controls.reset();desk.reset(true)","    updateDirector.stop();controls.reset();desk.reset(true)")
  put("    panel=name","    panel=name\n    updateDirector.page(name,s)")
  put("['menu','manual','confirm','lost']", "['menu','manual','confirm','lost','card','settings']")
  put("    get(name).querySelector('button')?.focus()", "    get(name).querySelector('button:not([hidden])')?.focus({preventScroll:true})")
  if(light)put("canvas,antialias:true,","canvas,antialias:options.has('low'),")
  if(light){
    put('if(!presented)renderer.compile(scene,desk.camera)','if(!presented&&low)renderer.compile(scene,desk.camera)')
    put('  await renderer.compileAsync(scene,desk.camera)',`  await Light.prepare(renderer,scene,desk.camera)
  // Prepare the wide view once under the loading sheet in the same linear
  // render target that will actually be used after clicking the cover.
  if(updateDirector.title()){
    const hero=desk.bookmark()
    try{desk.reset(true);Light.paint(renderer,scene,desk.camera)}
    finally{desk.restore(hero)}
  }`)
  }
  const paint=light?'Light.paint(renderer,scene,desk.camera)':'renderer.render(scene,desk.camera)'
  put("  get('build').textContent=", "  updateDirector.photo(()=>"+paint+",()=>section('card'))\n  get('build').textContent=")
  put("      else controls.escape()","      else if(!updateDirector.escape())controls.escape()")
  put("    if(!paused){\n      const dt", "    if(!paused&&!document.hidden&&!gl.isContextLost()){\n      const dt")
  put("  boot.hidden=true\n  if(!loaded)", "  boot.hidden=true\n  document.body.classList.add('ready')\n  if(!loaded)")
  return s
}
export function shell(page,edit,read) {
  const decorate=raw=>raw.replace('<!--LOGO-->',read('logo.svg')).replace('<!--VILLAGE-->',read('cameo.svg'))
  const morning=decorate(read('daybreak.html')).replace(/glaze|glyphs|skyglow|\bland\b/g,id=>'dawn-'+id)
  page=edit(page,page.slice(page.indexOf('<section class="paper">'),page.indexOf('</section>',page.indexOf('<section class="paper">'))+10),morning)
  page=edit(page,'</head>','<style>'+read('daybreak.css')+'</style></head>')
  page=edit(page,'<div class="shade"></div>','<div class="shade"></div>'+decorate(read('frame.html')))
  page=edit(page,'<div class="sheet">',decorate(read('book.html')))
  page=edit(page,'</dialog>','</div></dialog>')
  page=edit(page,page.slice(page.indexOf('<dl>'),page.indexOf('</dl>')+5),read('help.html'))
  page=edit(page,'<button id="guide">看看怎么操作</button>','<button id="guide">操作指南</button>')
  page=edit(page,'<button id="resume" class="main">继续游戏</button>','<button id="resume" class="main">继续游戏</button><div class="twins">')
  page=edit(page,'<button id="find">找回物件</button>','<button id="find">找回物件</button></div>')
  page=edit(page,'<button id="restart"', '<div class="twins"><button id="journal" aria-pressed="true"><span>故事提示</span><span>开</span></button><button id="snap">留张明信片</button></div><button id="restart"')
  page=edit(page,'<section id="confirm"', '<section id="card" hidden><h1>桌边留念</h1><p id="cardMessage"></p><canvas id="print" hidden aria-label="此刻的村庄明信片"></canvas><button class="main" id="saveCard">保存到本机</button><button data-return class="quiet">返回手记</button></section><section id="confirm"')
  page=edit(page,'<canvas id="desk"', '<canvas tabindex="-1" id="desk"')
  page=edit(page,'<button id="restart" class="quiet">重新开局</button>', '<div class="twins foot"><button class="quiet" id="settingsButton">画面与镜头</button><button id="restart" class="quiet">重新开局</button></div>')
  page=edit(page,'<section id="manual"',read('options.html')+'<section id="manual"')
  page=edit(page,'</head>','<style>'+read('book.css')+'</style></head>')
  return page
}
