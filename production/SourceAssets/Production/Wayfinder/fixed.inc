  // A manual step draws once with P(performance.now(), .05). When measuring
  // a press, hold the regular N callback so wall-clock frames cannot enter
  // this fixed-clock sequence between pointerdown, samples and screenshots.
  // Leave the renderer, resize, pointer and keyboard handlers intact.
  await p.addInitScript(()=>{
    const raf=requestAnimationFrame.bind(window)
    window.requestAnimationFrame=fn=>raf(t=>{
      if(!window.samplingPress||fn.name!=='N')return fn(t)
      window.heldDraw=fn
    })
    addEventListener('pointerdown',e=>{
      if(window.handFrame&&e.button===0)window.samplingPress=true
    },true)
  })
