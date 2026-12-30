const faster=p.locator('#paceChoice')
    await faster.waitFor({state:'visible',timeout:72000})
    const pointButton=async id=>{
      const target=await p.locator(id).boundingBox();assert.ok(target)
      await p.mouse.move(target.x+target.width-26,target.y+target.height*.5)
    }
    const stall=async()=>p.evaluate(async()=>{
       const frame=()=>new Promise(r=>requestAnimationFrame(r))
       await frame()
       const t=performance.now()
       while(performance.now()-t<655){}
       await frame();await frame();await frame()
    })
    await pointButton('#paceChoice')
    await p.mouse.down();await stall();await p.mouse.up()
    await delay(350)
    assert.ok(!await pressed())
    const recover=p.locator('#paceResume')
    assert.match(await recover.innerText(),/保持原速/)
    rec('held-down',{fast:await pressed(),prompt:await recover.innerText()})
    await shot('still')
    await delay(8250)
    assert.ok(!await pressed()&&await recover.isVisible())
    const samples=[]
    for(const [width,height] of [[1920,1080],[1041,540],[1040,540],[901,516],[900,516],[778,420],[777,420],[640,360],[606,420],[605,480],[580,350],[495,360],[480,360],[479,320],[390,740],[361,600],[360,610],[320,640],[1280,720]]){
       await p.setViewportSize({width,height})
       await delay(170)
       const frame=await p.evaluate(()=>{
         const $=id=>document.getElementById(id)
         const r=$('waypost').getBoundingClientRect()
         const button=$('paceResume'),target=button.getBoundingClientRect()
         const clash=Array.from(document.querySelectorAll('button,#chapterNote')).filter(el=>{
            if(!el.getClientRects().length||$('waypost').contains(el)||getComputedStyle(el).visibility==='hidden'||Number(getComputedStyle(el).opacity)<.05)return false
            const b=el.getBoundingClientRect()
            return Math.min(b.right,r.right)>Math.max(b.left,r.left)+1&&Math.min(b.bottom,r.bottom)>Math.max(b.top,r.top)+1
         }).map(el=>el.id||el.className)
         return {width:innerWidth,height:innerHeight,stage:$('waypost').dataset.stage,box:[r.x,r.y,r.right,r.bottom],clash,
           hit:button.contains(document.elementFromPoint(target.x+target.width*.7,target.y+target.height/2)),
           visible:!!target.width&&tagName(button),ok:r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight}
         function tagName(el){return el.innerText}
       })
       samples.push(frame);log.geometry=samples;dump()
       if(frame.clash.length||!frame.ok||[320,480,580,606,640,900,1280].includes(width))await shot('resume-'+width)
    }
    assert.ok(samples.every(s=>!s.clash.length&&s.hit&&s.ok&&s.visible))
    await recover.focus()
    await p.keyboard.press('Space')
    await delay(310)
    assert.ok(await pressed()&&await faster.isVisible())
    rec('keyboard',{fast:true})
    await pointButton('#paceChoice');await p.mouse.down();await stall();await p.mouse.up();await delay(410)
    assert.ok(!await pressed()&&await recover.isVisible())
    assert.match(await recover.innerText(),/已回原速/)
    await shot('again')
    await p.click('#sundial');await delay(320)
    assert.ok(await pressed()&&!await recover.isVisible())
    rec('hourglass',{fast:true})
    await p.click('#pause');await delay(380);await p.click('#resume');await delay(810)
    assert.ok(!await pressed()&&!await recover.isVisible()&&!await faster.isVisible())
    assert.deepEqual(log.errors,[])
    rec('pause',{restored:true})
    log.complete=true
