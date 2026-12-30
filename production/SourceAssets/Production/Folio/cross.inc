 // Read the actual ending in the modal, then pick up the same game.
 await p.click('#pause')
 await p.click('#snap')
 await p.waitForFunction(()=>!document.getElementById('turnCard').hidden)
 await p.click('#turnCard')
 await p.click('#readCard')
 await p.waitForFunction(()=>document.getElementById('folio').open)
 const sheet=await p.evaluate(()=>{
   const $=id=>document.getElementById(id)
   return {route:$('reply').dataset.route,page:$('folioPage').getAttribute('aria-label'),active:document.activeElement.id,reply:$('reply').getAttribute('aria-label')}
 })
 mark('letter and focus',sheet.route===(farm?'farm':mode)&&sheet.active==='putAway'&&sheet.page===sheet.reply)
 await p.click('#readInk')
 const lines=await p.evaluate(()=>document.getElementById('words').innerText)
 mark('typeset letter','给桌边的你。'+lines.replaceAll('\n','')+' 黄帽子和大家。'===sheet.reply)
 await frame('letter')
 await p.keyboard.press('Escape')
 mark('return to letter',await p.evaluate(()=>!document.getElementById('folio').open&&document.activeElement.id==='readCard'&&!document.getElementById('reply').hidden))
 await p.keyboard.press('Escape')
 await p.click('#resume')
 const afterMail=await snap(p)
 mark('reading preserves supper',afterMail.s.tick===s.tick&&JSON.stringify(s.night)===JSON.stringify(afterMail.s.night))
 row.mail={...sheet,lines}
