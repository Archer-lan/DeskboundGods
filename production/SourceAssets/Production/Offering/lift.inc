      if(k.holdingCrumb&&k.offer){
        const {lift,d,h}=k.offer
        food.lerp(v(0,h,d),1-lift)
        food.y+=.122*sin(PI*lift)
      }
