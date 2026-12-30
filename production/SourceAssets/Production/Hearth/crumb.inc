    // Only the biscuit crosses the whole table on the very first gesture.
    // Lock the geometry while changing glyphs. Avoid reading layout on input.
    if(side==='crumb'){
      const compact=innerWidth<=840||innerHeight<=500
      const w=Math.min(innerWidth-18,compact?186:218), h=compact?35:40
      const margin=9, gap=compact?28:36
      const right=pt.x+(compact?17:21)
      let x=clamp(right,margin,innerWidth-w-margin)
      const neutral=pt.y-gap-h
      let y=neutral
      // Keep the horizontal bearing, even when only a portion of the label
      // fits to the right. Approach each head gradually instead of jumping
      // by a whole line when a point first intersects the label rectangle.
      for(const person of Object.values(people)){
        const a=desk.project(person,.66),b=desk.project(person,0)
        const r=clamp(Math.hypot(a.x-b.x,a.y-b.y)*.77,13,60)
        const separation=Math.max(0,x-a.x-r,a.x-x-w-r)
        const passed=Math.max(0,neutral-a.y-r)
        y=Math.min(y,a.y-r-h-3+separation*.78+passed*2.35)
      }
      // Let the user skim the top edge without covering the biscuit.
      if(pt.y<h+margin+gap*.72&&x<pt.x+12){
        x=Math.max(margin,pt.x-w-18)
        if(x+w>pt.x-10)y=pt.y+gap+8
      }
      el.style.transform='translate3d('+Math.round(x)+'px,'+Math.round(clamp(y,margin,innerHeight-h-margin))+'px,0)'
      prior=null
      return
    }
