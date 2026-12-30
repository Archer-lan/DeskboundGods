export function revise(edit,read){
 for(const flag of ['Af="RC75 ','DeskboundGods-RC75-'])edit(flag,flag.replace('75','76'))
 edit(' function cancel(){\n   if(scene&&(remaining>0||active))',read('pace.inc')+'\n function cancel(){\n   clearReturn()\n   if(scene&&(remaining>0||active))')
 const keys="pace.onkeydown=e=>{if(e.code==='Enter'||e.code==='Space'){e.stopImmediatePropagation();if(e.repeat)e.preventDefault()}}"
 edit(keys,keys+'\n   mountReturn()')
 edit('if(!(remaining||active))return', `if(heldBack&&!canReturn(n))cancel()
   if(!(remaining||active))return
   if(dt>500&&canReturn(n)){afterGap();return}`)
 edit('if(card.hidden)card.hidden=false\n   if(fast||remaining', 'if(card.hidden)card.hidden=false\n   if(heldBack&&!canReturn(n))cancel()\n   if(fast||remaining')
 edit('function inside(e){return !!pace&&pace.contains(e.target)}','function inside(e){return !!pace&&pace.contains(e.target)||heldBack&&(e.code==="Tab"||resume.contains(e.target))}')
 edit('function VC(state,preview,controls,time){',read('watering.inc')+'\nfunction VC(state,preview,controls,time){')
 edit('x=VC(c,f,t,d),m=f?.id=', 'x=wateringHint(c,f,t,d),m=f?.id=')
 edit(' function measure(n,held,preview){',read('sprout.inc')+'\n function measure(n,held,preview){\n    seedAdvice(n,held,preview)')
 edit("const text=pending&&w.tilting?", "const enough=!n.independent&&!n.hazard.joint&&suppliedByVillage(n)\n    const text=enough&&!full?(w.tilting?'水够了 · 松开空格':'这畦的水够了'):pending&&w.tilting?")
 edit("if(level?.due>=.8)return w.tilting?", "if(level?.due>=.8||!n.independent&&!n.hazard.joint&&suppliedByVillage(n))return w.tilting?")
 edit('对准蓝色瓶盖，按住空格到「瓶盖已满」。松开空格，右键收回杯子。','对准蓝色瓶盖，按住空格到「水够了」就松开。两个勾都亮了，右键收杯。')
 edit('种子已经下地了。给小苗一点水，或者给我们留一盖水。','往蓝瓶盖里存两碗水，这畦苗交给我们吧。')
 edit(' 也可以直接浇有苗的田，先救活这一茬。',' 直接浇能救苗。想让村民学会浇田，留一畦给他们从头浇。')
 edit('可以给麦田浇水，也可以帮小车过河取粮。','在蓝瓶盖里存水，或帮小车过河取粮。')
 edit('if(dry&&w.capLeft<2*ke){',`if(preparingNext(n)&&w.cupLeft){
    return ["water","给下一畦存水","双辫子","这一畦你帮我浇了。下一畦，我想自己试试。",cap+" 留住田边的光，等我从头浇完下一畦。"]
  }
  if(dry&&w.capLeft<2*ke){`)
 edit("&&n.water.cupLeft&&n.water.plots.some(q=>q.planted&&q.water<2*ke))return 'cup'", "&&n.water.cupLeft&&(preparingNext(n)||n.water.plots.some(q=>q.planted&&q.water<2*ke)))return 'cup'")
 edit("topUp?'还差一点水':'小苗渴了'", "preparingNext(n)?'给下一畦存水':topUp?'还差一点水':'小苗渴了'")
}
