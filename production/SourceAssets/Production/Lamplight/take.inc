  const scene=label=>log('step',{label})
  const hint=async label=>p.waitForFunction(k=>!document.getElementById('hint').hidden&&document.getElementById('hint').innerText.includes(k),label)
  // Use real pointer events at an even pace for the recording.
  let x0=927,y0=76
  const glide=async(x,y,n)=>{
    const from=Date.now()
    for(let i=1;i<=n;i++){
      const t=i/n,k=t*t*(3-2*t)
      await p.mouse.move(x0+(x-x0)*k,y0+(y-y0)*k)
      const gap=from+17*i-Date.now()
      if(gap>1)await wait(gap)
    }
    x0=x;y0=y
  }
  const shade=async()=>{x0=927;y0=76;await p.mouse.move(927,76);await wait(500);await hint('灯罩');await wait(630)}
  const leave=async()=>{await p.mouse.move(45,432);await wait(1130)}
  const home=async()=>{await p.keyboard.press('Home');await leave();await wait(500)}
  const pin=async(i,title)=>{
    const el=p.locator('#postmarks button').nth(i)
    await el.hover();await wait(450);await el.click()
    assert.equal(await p.innerText('#edgeName'),title)
    await leave();await wait(3510);await p.keyboard.press('Escape')
    await p.waitForFunction(()=>!document.getElementById('postmarks').hidden)
  }
  scene('灯下的田')
  await shade()
  await p.mouse.click(927,76);await hint('移向桌面');await wait(760)
  await glide(275,408,84);await hint('轻点照这里');await wait(1240)
  scene('屋后的影子')
  await glide(500,239,84)
  await hint('这里背光');await wait(1540)
  await p.keyboard.press('Escape');await leave()
  scene('借光给车辙')
  await shade();await p.mouse.click(927,76);await wait(750)
  await glide(580,382,85);await wait(590)
  await glide(894,332,81);await hint('轻点照这里');await wait(1060)
  await p.mouse.click(894,332);await leave()
  scene('河畔')
  await p.mouse.move(898,334);await p.mouse.wheel(0,-590);await wait(1620)
  x0=898;y0=334;await p.mouse.down({button:'right'});await glide(731,358,92);await p.mouse.up({button:'right'});await wait(1420)
  await leave()
  await home()
  scene('把灯转回来')
  await shade();await p.mouse.down();await glide(631,368,65)
  await hint('移动光圈');await wait(610)
  await glide(275,408,84);await wait(710);await p.mouse.up()
  await leave()
  scene('拉一下红绳')
  await p.mouse.move(846,171);await hint('关灯');await wait(830)
  await p.mouse.click(846,171);await leave();await wait(1340)
  scene('小村入夜')
  await p.keyboard.press('v');await p.waitForSelector('#pinKey',{timeout:4000})
  await wait(1200);await p.click('#pinKey');await leave()
  scene('盛星星的勺子')
  await pin(5,'盛星星的勺子')
  scene('乘风去寄信')
  await pin(7,'乘风去寄信')
  await wait(500);await p.keyboard.press('Escape');await wait(880)
  await home();await wait(540)
  console.log('lamp',report.timeline)
