  // Keep the character and the live lens in place as the title dissolves.
  // The animation never owns the canvas, the simulation clock or keyboard focus.
  let curtainTimer
  function finishCover(){
    clearTimeout(curtainTimer)
    if(!cover.classList.contains('leaving'))return
    cover.hidden=true
    cover.classList.remove('leaving')
    cover.inert=false
    cover.removeAttribute('aria-hidden')
  }
  cover.addEventListener('animationend',e=>{
    if(e.target===cover&&e.animationName==='morningClear')finishCover()
  })
  function leaveCover(intro){
    canvas.focus({preventScroll:true})
    if(!intro||!motion()||document.hidden){cover.hidden=true;return}
    cover.inert=true
    cover.setAttribute('aria-hidden','true')
    cover.classList.add('leaving')
    curtainTimer=setTimeout(finishCover,560)
  }
  canvas.addEventListener('pointerdown',finishCover,true)
  canvas.addEventListener('wheel',finishCover,{passive:true,capture:true})
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'||e.key==='Home'||e.key==='Tab')finishCover()
  },true)
  document.addEventListener('visibilitychange',()=>{if(document.hidden)finishCover()})

