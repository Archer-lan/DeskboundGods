 // Verify the real layer on the packed build at the edges of the fade.
 const title=()=>p.evaluate(()=>{
   const stage=document.getElementById('epilogue'),main=stage.querySelector('strong')
   const style=getComputedStyle(stage),bounds=main.getBoundingClientRect()
   return {hidden:stage.hidden,alpha:+style.opacity,title:main.textContent,
     contains:bounds.x>0&&bounds.y>0&&bounds.right<innerWidth&&bounds.bottom<innerHeight,
     passThrough:style.pointerEvents==='none',baked:style.backgroundImage.includes('data:image/png'),
     notice:!document.getElementById('attention').hidden}
 })
 await advance(p,83)
 const before=await title()
 await advance(p,1)
 const start=await title()
 mark('fade in from zero',before.hidden&&!start.hidden&&start.alpha===0)
 await advance(p,19)
 const shown=await title()
 mark('ending title, shade and postcard',!shown.hidden&&shown.alpha===1&&shown.passThrough&&shown.baked&&shown.contains&&shown.notice&&shown.title===(farm?'一穗麦，七份饭':mix?'同桌':'灯火过桥'))
 await frame('closing')
 await advance(p,191)
 const dim=await title()
 await advance(p,13)
 const after=await title()
 mark('fade out and keep postcard',dim.alpha>0&&dim.alpha<1&&!dim.hidden&&after.hidden&&after.notice)
 row.closing={before,start,shown,dim,after}
