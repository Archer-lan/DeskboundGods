  const front=p.locator('#front')
  await front.scrollIntoViewIfNeeded()
  await p.evaluate(()=>scrollTo(0,0))
  await p.waitForFunction(()=>[...document.querySelectorAll('#front img')].length===3&&[...document.querySelectorAll('#front img')].every(img=>img.complete&&img.naturalWidth===1664))
  const group=p.locator('#flip button')
  async function view(n,shot=true){
    const result=await front.evaluate((node,n)=>{
      const frame=node.getBoundingClientRect(),buttons=[...node.querySelectorAll('button,a')]
      const bounds=buttons.every(el=>{
        const r=el.getBoundingClientRect()
        return r.x>=frame.x-1&&r.right<=frame.right+1&&r.top>=frame.top&&r.bottom<=frame.bottom+1&&r.height>=28
      })
      const click=buttons.every(el=>{
        const r=el.getBoundingClientRect()
        return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      })
      const text=node.querySelector('#verse')
      return {bounds,click,sel:node.dataset.view,active:node.querySelectorAll('button[aria-pressed=true]').length,
        page:document.documentElement.scrollWidth<=innerWidth,text:text.innerText,selected:buttons.filter(el=>el.tagName==='BUTTON')[n].getAttribute('aria-pressed')}
    },n)
    assert.ok(result.bounds&&result.click&&result.page&&result.active===1&&result.selected==='true'&&result.sel===''+n&&result.text.includes(['孩子','黄铅笔','一盏灯'][n]),width+' '+JSON.stringify(result))
    await p.waitForFunction(n=>[...document.querySelectorAll('#front img')].every((el,i)=>+getComputedStyle(el).opacity===(i===n?1:0)),n)
    if(shot)await front.screenshot({path:join(root,'poster-'+width+'-'+n+'.jpg'),quality:96})
    ;(log.covers??=[]).push([width,n,result.text])
  }
  await view(0)
  await group.nth(1).click();await view(1)
  await group.nth(1).press('ArrowRight');await view(2)
  await group.nth(2).press('Home');await view(0,false)
  await p.locator('#front a[href="#stage"]').click()
  assert.ok(p.url().endsWith('#stage'))
