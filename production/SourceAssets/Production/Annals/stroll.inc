  if(clip.album){
    const kind=clip.album
    let aim
    if(kind==="book")aim=wr(13.467,-5.864,1.541,4.87*ratio,8,25)
    else if(kind==="plot")aim=wr(-5.4,.27,.47,8.76*ratio,-12,29)
    else if(kind==="road")aim=m4(state,"lanterns",n.camera.aspect,wr)||wr(4.45,-.46,.46,17.36*ratio,-9,35)
    else if(kind==="granary"||kind==="station"){
      const a=state.night[kind].pose
      aim=wr(a.x,a.z,1.005,9.85*ratio,kind==="station"?-132:58,30)
    }
    else if(kind==="feast")aim=wr(-2.8,-6.9,.56,9.4*ratio,7,37)
    else aim=wr(-1.7,-3.08,.56,6.12*ratio,7,26)
    const travel=sd(g,aim,1.69)
    const leg=age-travel
    if(leg>7.3)return exit()
    if(!w()){n.take(aim);return}
    // Go up and over tall props when starting on the opposite side of the desk.
    const across=Math.hypot(g.focus.x-aim.focus.x,g.focus.z-aim.focus.z)>8&&g.zoom<23
    const crest=across?wr((g.focus.x+aim.focus.x)*.5,(g.focus.z+aim.focus.z)*.5,1,32*ratio,qg(g.yaw+.5*qg(aim.yaw-g.yaw)),54):null
    const u=cl(age,0,travel+(across?.88:0))
    const target=crest?(u<=.5?ad(g,crest,cl(u,0,.5)):ad(crest,aim,cl(u,.5,1))):ad(g,aim,u)
    const pan=cl(leg,1,5.6)
    const shot={...target,yaw:qg(target.yaw-11*pan),zoom:target.zoom*(1-.049*pan)}
    n.take(ad(shot,n.overview(),cl(leg,5.6,7.3)))
    return
  }
