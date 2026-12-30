    k.offer=handoff(k)
    if(k.offer){
       const v=k.offer
       figure.rotation.y+=v.delta
       source=undefined
       tracked=carrying?r.giftInHand:undefined
       stamp=0
       last=v.angle;prev=m
       return carrying
    }
