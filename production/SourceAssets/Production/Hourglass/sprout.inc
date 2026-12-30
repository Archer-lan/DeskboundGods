// A passing cup should not keep flashing instructions on the way to the cap.
 const soil=document.createElement('div')
 soil.id='seedHelp';soil.hidden=true
 soil.innerHTML='<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><path d="M15 24C15 12 25 5 29 6Q29 20 16 20M15 23Q1 22 3 11Q16 12 15 23" fill="#c6e5a0"/><path d="M16 26Q16 16 24 11M16 24Q13 18 8 16M7 27H25" fill="none" stroke="#eec977" stroke-width="2.4" stroke-linecap="round"/></svg><span role="status"></span>'
 document.body.append(soil)
 let hovered=-1,since=0
 function seedAdvice(n,held,preview){
   const w=n.water
   const i=held?.target==='cup'&&preview?.pose&&n.eaten===6&&!n.independent&&n.on&&
      n.night.invited<0&&!w.danger&&!n.hazard.joint&&!n.runtime.closed&&!n.runtime.relay&&
      !n.pending&&!n.water.rulerPending?t4(w,preview.pose):-1
   if(i!==hovered){hovered=i;since=n.tick}
   if(i<0||i>1||!w.cupLeft||(!w.tilting&&n.tick-since<6)){
      if(!soil.hidden)soil.hidden=true
      return
   }
   const plot=w.plots[i]
   const text=!plot.planted?'土里还没有种子':suppliedByVillage(n)||w.capLeft>=2*ke?'水够了，这畦让村民来浇':
    plot.assisted&&plot.water>=2*ke?'这畦浇好了，给下一畦存水吧':
    plot.assisted?'蓝瓶盖里存两碗，下一畦交给村民':'把水留在蓝瓶盖里，村民会自己浇'
   if(soil.lastElementChild.textContent!==text)soil.lastElementChild.textContent=text
   if(soil.hidden)soil.hidden=false
 }
