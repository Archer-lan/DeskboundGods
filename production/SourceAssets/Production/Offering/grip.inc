      if(k.offer){
        const {grasp,lift,reach,d,h}=k.offer
        const target=food?.clone()??v(0,h,d)
        // Approach from the open arc, then roll the palms under both sides.
        const frame=spin(X,.126*lift).multiply(spin(Y,s*mix(1.16,.78,lift)))
        const meet=v(s*.357,mix(.028,.011,lift),-.058).applyQuaternion(frame).add(target)
        wrist.lerp(meet,reach)
        hand.slerp(frame.multiply(spin(X,.42*grasp)).multiply(cradle),reach)
      }
