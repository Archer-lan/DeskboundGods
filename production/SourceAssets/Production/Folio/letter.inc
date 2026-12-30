   {
     const before=await snap(p),mail=row.mail={files:{},sha256:id}
     const capture=async tag=>{
       const name=key+'-'+tag+'.jpg',path=resolve(out,name)
       await p.screenshot({path,quality:94})
       mail.files[name]=hash(path)
     }
     await p.click('#pause');await p.click('#snap')
     await p.waitForSelector('#print')
     assert(await p.isVisible('#turnCard'))
     await p.click('#turnCard');await p.waitForTimeout(200)
     await capture('letter')
     const data=await p.evaluate(()=>{
       const c=document.getElementById('reply')
       return {text:c.getAttribute('aria-label'),route:c.dataset.route,raw:c.toDataURL('image/png').split(',')[1]}
     })
     const {text,route,raw}=data
     const download=p.waitForEvent('download')
     await p.click('#saveCard')
     const file=await download,name=key+'-letter.png',path=resolve(out,name)
     await file.saveAs(path)
     assert.equal(sha(Buffer.from(raw,'base64')),hash(path))
     mail.files[name]=hash(path)
     Object.assign(mail,{text,route,download:file.suggestedFilename(),tick:before.s.tick})
     await p.click('#reply')
     await p.waitForSelector('#folio')
     const peek=()=>p.evaluate(()=>{
       const c=document.querySelector('#folioPage'),r=c.getBoundingClientRect(),k=document.querySelector('#tools')
       return {w:c.width,h:c.height,title:c.getAttribute('aria-label'),width:r.width,left:r.left,top:r.top,right:r.right,bottom:r.bottom,toolbar:k.scrollWidth,edge:k.getBoundingClientRect().top}
     })
     mail.view=await peek()
     assert.equal(mail.view.title,text)
     assert.equal(mail.view.w,2220)
     assert.equal(mail.view.h,1275)
     await capture('opened')
     await p.keyboard.press('t')
     mail.words=await p.innerText('#words')
     assert.equal(('给桌边的你。'+mail.words.replaceAll('\n','')+' 黄帽子和大家。'),text)
     await capture('reading')
     await p.click('#readInk')
     if(key==='mixed'){
      await p.setViewportSize({width:640,height:360});await p.waitForTimeout(200)
      mail.small=await peek();await capture('small')
      assert(mail.small.top>=0&&mail.small.bottom<=mail.small.edge)
      await p.click('#readInk')
      await capture('words')
      assert((await p.innerText('#words')).includes('车轮声'))
      await p.keyboard.press('t')
      await p.click('#fitInk');await capture('fitted')
      await p.setViewportSize({width:360,height:640});await p.waitForTimeout(240)
      mail.narrow=await peek()
      assert.ok(mail.narrow.toolbar<=360&&mail.narrow.left>0)
      await capture('portrait')
      await p.keyboard.press('t')
      await capture('words-portrait')
      await p.click('#readInk')
      await p.setViewportSize(viewport);await p.waitForTimeout(240)
     }
     await p.keyboard.press('Escape')
     assert(await p.isVisible('#reply')&&!await p.isVisible('#folio'))
     await p.click('#turnCard')
     assert(await p.isVisible('#print')&&!await p.isVisible('#reply')&&!(await p.innerText('#cardMessage')).includes('请求'))
     await p.keyboard.press('Escape');await p.click('#resume')
     const after=await snap(p)
     assert.equal(after.s.tick,before.s.tick)
     assert.deepEqual(after.s.night,before.s.night)
     assert.deepEqual(after.s.log,before.s.log)
     mail.checked=true
   }
