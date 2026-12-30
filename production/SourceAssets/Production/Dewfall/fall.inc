      const start=releaseAt.get(d)!
      const cap=s.water.held!=='cap'&&Math.hypot(d.at.x-s.water.cap.x,d.at.z-s.water.cap.z)<=1.06
      const floor=cap?.11+.33*s.water.capLeft/(2.5*U):surfaceAt(s,d.at)
      // Keep every bead on the original world-space trajectory. The input
      // queue, rather than the free camera or its frame rate, owns contact.
      const t=(5-d.left+T.MathUtils.clamp(ui.time*20-s.tick,0,1))/5
      const y=(f:number)=>start-(start-floor)*f*(.58+.42*f)
      const attached=s.water.tilting&&s.water.stream>0&&d.left===5&&Math.hypot(d.at.x-s.water.aim.x,d.at.z-s.water.aim.z)<.14
      const hi=attached?height:y(t),lo=y(Math.min(1,t+.2))
