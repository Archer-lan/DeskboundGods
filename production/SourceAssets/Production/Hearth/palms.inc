          // A low cradle at the end of the crossing leads continuously
          // into the lift. The two adult IK targets share the actual rim.
          if(id==='bun'&&!dark&&s.runtime.relay>160&&s.runtime.relay<600){
            const tick=s.runtime.relay+clamp(now/STEP-s.tick)
            const stop=s.runtime.relay<=400?280:500
            const turnIn=smooth(tick,stop-12,stop+7)
            const dock=smooth(tick,stop+16,stop+(stop===280?110:91))
            const raise=smooth(tick,stop===280?161:403,stop===280?184:422)
            const q=pin(s,stop===280?10.8:16.8)
            const dx=q.x-root.position.x,dz=q.z+root.position.z
            const offsetX=dx*cos(root.rotation.y)+dz*sin(root.rotation.y)
            const offsetZ=dx*sin(root.rotation.y)-dz*cos(root.rotation.y)
            const within=1-smooth(Math.hypot(offsetX-.446,offsetZ),.27,.69)
            const seat=within*dock
            const travel=raise*(1-turnIn)
            const unfold=stop===280?smooth(tick,161,171):smooth(tick,404,415)
            lamp.scale.setScalar(.06+.94*unfold)
            lamp.visible=unfold>0&&s.runtime.relay!==400
            lamp.position.set(.41+.022*travel+seat*(offsetX-.41),
              .47+.22*travel+.036*turnIn+.443*dock+bob*(1-dock)-seat*root.position.y,
              .035+.162*travel+seat*(offsetZ-.035))
            lamp.rotation.z=-.068*travel
            light(true,now)
            right.copy(lamp.position);left.copy(lamp.position)
            right.z+=.10;left.z-=.113
            look=-.12+.25*travel+.425*dock
            turn=-.22*travel
            break
          }
