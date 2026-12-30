   if(before.s.night.review>=0||before.camera.seated||before.s.learned){
     const during=before.s.night.review>=0?'review':before.camera.seated?'seat':'day'
     await p.click('#guide')
     check(await p.isVisible('#sunGuide')===!!before.s.learned,'Sun hint matches discovery '+during)
     await p.click('#tabStudy')
     if(during!=='day')check(!await p.isVisible('#mapGo'),'Guide respects '+during)
     const atGuide=await snap(p)
     assert.deepEqual(atGuide.s,before.s)
     assert.deepEqual(atGuide.camera,before.camera)
     assert.deepEqual(atGuide.inputs,before.inputs)
     await p.keyboard.press('Escape')
     check(await p.evaluate(()=>document.activeElement.id==='guide'&&document.getElementById('note').open),'Guide stays paused '+during)
   }
