     stampPaper(luminous)
     if(post){
        const n=lampCount++,stop=[160,400,600][n]
        const pre=new T.Mesh(shaft,mat)
        pre.name='Carved base '+(n+1);pre.castShadow=pre.receiveShadow=true
        pre.visible=false;pre.raycast=()=>{}
        scene.add(pre)
        moves.push((s,ui)=>{
          const t=s.runtime.relay+T.MathUtils.clamp(ui.time*20-s.tick,0,.999)
          const begin=n===1?307:n===2?523:97
          pre.visible=!ref.visible&&s.bridge.foot&&t>=begin&&t<stop&&!s.pending
          if(pre.visible){
             const q=pin(s,[3.6,10.8,16.8][n])
             const rise=T.MathUtils.smoothstep(t,begin,stop-6)
             pre.position.set(q.x,0,-q.z)
             pre.scale.setScalar(.65+.35*rise)
             pre.scale.y=.008+.992*rise
          }
        })
     }
