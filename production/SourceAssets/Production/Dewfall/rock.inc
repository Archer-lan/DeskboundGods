  // Space changes the simulation immediately. Ease only the ceramic pose
  // during the last airborne beads. Re-gripping, reset and reduced motion
  // all start from the authoritative tilt.
  const quiet=matchMedia('(prefers-reduced-motion: reduce)')
  let carrier:State|null=null,up=false,settleAt=-2,source=0,shown=0
  function visualPressure(s:State,ui:UiFrame,lift:boolean){
    const w=s.water,t=ui.time
    if(!lift||carrier!==s||quiet.matches){
      carrier=lift?s:null
      up=w.tilting;settleAt=-2
      return shown=lift?w.tilt/8:0
    }
    if(up!==w.tilting){
      settleAt=t
      up=w.tilting
      source=shown
    }
    const u=T.MathUtils.smoothstep(t-settleAt,0,.17)
    const sub=T.MathUtils.clamp(t*20-s.tick,0,1)
    const wanted=up?Math.min(1,(w.tilt+sub)/8):0
    return shown=up?Math.max(wanted,source*(1-u)):source*(1-u)
  }
