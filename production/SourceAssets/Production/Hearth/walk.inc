      // Keep world state unchanged. Turn through the last step before
      // fitting each lantern. The column may be on either shoulder.
      if(a.id==='bun'&&s.runtime.relay>160&&s.runtime.relay<600){
        const t=s.runtime.relay+f
        const u=s.runtime.relay>415?500:280
        const w=T.MathUtils.smoothstep(t,u-10,u+6)*(1-T.MathUtils.smoothstep(t,u+120,u+135))
        if(w>0&&(person.motion==='lit'||person.motion==='place')){
          const stand=u===280&&s.lamps[1]?s.lamps[1]:pin(s,u===280?10.8:16.8)
          const angle=2.686
          // Limit the visual adjustment on unusually oblique bridges.
          const x=stand.x-.446*Math.cos(angle),z=stand.z-.446*Math.sin(angle)
          const weight=w*(1-T.MathUtils.smoothstep(Math.hypot(x-p.pose.x,z-p.pose.z),.52,1.13))
          p.pose.x+=weight*(x-p.pose.x)
          p.pose.z+=weight*(z-p.pose.z)
          const base=person.motion==='place'?person.angle-Math.PI*.5:person.angle
          p.pose.angle=base+(angle-base)*w
        }
      }
