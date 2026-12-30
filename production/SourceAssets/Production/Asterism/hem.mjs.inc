  await p.click('#seamGuide summary')
  for(const [n,view] of ['fold','three','fold'].entries()){
    if(n===1)await p.click('#hemButton')
    if(n===2)await p.locator('#hemButton').press('Enter')
    const asset='stamps/'+id+'/1280x720-night-'+view+'.jpg'
    await p.waitForFunction(url=>{
      const img=document.getElementById('hemFrame')
      return img.currentSrc.endsWith(url)&&img.complete&&img.naturalWidth===1280&&img.naturalHeight===720
    },asset)
    assert.ok(await p.evaluate(url=>{
      const large=document.getElementById('hemZoom')
      return large.href.endsWith(url)&&getComputedStyle(document.getElementById('hemDetail')).backgroundImage.includes(url)&&document.documentElement.scrollWidth<=innerWidth
    },asset))
    assert.equal(await p.innerText('#hemButton'),view==='fold'?'展开寻景图':'收起寻景图')
    if(n<2&&(width===1400||width===320))await p.locator('#seamGuide').screenshot({path:join(root,'sample-'+width+'-'+view+'.jpg'),quality:95})
    log.checks.push(['hem',width,view])
  }
  await p.click('#seamGuide summary')
