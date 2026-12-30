 const trail=async (phase,expected,open)=>{
   const x=await p.locator('#pinKey').evaluate(el=>{
     const row=el.querySelector('#pinTrail'), svg=el.querySelector('svg'), q=el.getBoundingClientRect()
     const ink=new Range();ink.selectNodeContents(el.lastChild)
     const parts=[...row.children],left=parts[0].getBoundingClientRect(),right=parts[7].getBoundingClientRect()
     const r=row.getBoundingClientRect(), text=ink.getBoundingClientRect(),pic=svg.getBoundingClientRect()
     return {name:el.lastChild.textContent,attr:el.getAttribute('aria-pressed'),hint:el.getAttribute('aria-description'),
       aria:row.getAttribute('aria-hidden'),seen:parts.flatMap((e,i)=>e.hasAttribute('data-seen')?[i+1]:[]),
       layout:[q.width,q.height,q.x,q.y],top:r.y-Math.max(pic.bottom,text.bottom),bottom:q.bottom-r.bottom,
       fits:q.left>=1 && q.right<=innerWidth-1 && left.left-q.left>=6 && q.right-right.right>=6 && q.height>=33,
       colors:parts.map(e=>getComputedStyle(e).backgroundColor),
       hit:parts.every(e=>{let c=e.getBoundingClientRect();return c.width===4&&c.height>=2&&el.contains(document.elementFromPoint(c.x+2,c.y+1))})}
   })
   assert.equal(x.name,open?'收起':'寻景')
   assert.equal(x.attr,String(open))
   assert.equal(x.aria,'true')
   assert.equal(x.hint,expected.length===8?'八颗星，都寄给你':'已到过 '+expected.length+' 处')
   assert.deepEqual(x.seen,expected)
   assert.ok(x.fits&&x.hit&&x.top>=0&&x.bottom>=2,JSON.stringify(x))
   assert.equal(new Set(x.colors).size,expected.length>0&&expected.length<8?2:1)
   ;(r.seam??={})[phase]=x
 }
