    log('pause');await p.click('#pause');await wait(420);await p.click('#snap');log('postcard')
    await p.mouse.move(100,335);await wait(1600);await p.click('#readCard')
    await wait(1160);await p.mouse.move(650,313)
    for(let i=0;i<13;i++){await p.mouse.wheel(0,-18);await wait(50)}
    await wait(1100);await p.click('#fitInk');await p.mouse.move(110,410)
    await wait(1500);await p.keyboard.press('Escape');await wait(315)
    await p.keyboard.press('Escape');await wait(315);await p.click('#resume');log('resume')
    await p.mouse.move(100,331);await wait(1400)
