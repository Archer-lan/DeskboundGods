// Reuse the three painted strokes on the tapping hand. At the full
      // table, let the sound travel past the rim, clear of the child's eyes.
      const distance=Math.hypot(k.ui.eye.x-root.position.x,k.ui.eye.z+root.position.z)
      const far=ramp(distance,7,22)
      const age=t-(t<3.65?3.25:3.72)
      const arc=ramp(age,-.025,.056)*(1-ramp(age,.105,.315))
      ticks.visible=arc>.04
      if(ticks.visible){
        const travel=far*ramp(age,-.025,.315)
        toFigure(ticks.position,center.clone().add(v(-.166-.19*far-.13*travel,.085+.03*far+.1*travel,-.333+.19*far)),scale)
        ticks.rotation.x=.76*far
        ticks.scale.setScalar((.88+1.54*far)*Math.sqrt(arc))
      }
