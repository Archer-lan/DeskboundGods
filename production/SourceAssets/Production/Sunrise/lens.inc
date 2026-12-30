  // Slide only parallel to the image plane. Key the lateral position on
  // the two shots so the actor's .04-unit walk doesn't outrun the pan.
  function followDish(cam,from,to,t){
    const rad=Math.PI/180
    function anchor(v,step){
      const a=v.yaw*rad,b=v.pitch*rad,c=Math.cos(a),s=Math.sin(a)
      const x=-1.2-v.focus.x,z=.155-.04*step-v.focus.z
      const depth=v.zoom-(x*s-z*c)*Math.cos(b)-(.682-v.y)*Math.sin(b)
      const width=depth*Math.tan(.5*v.fov*rad)*2
      return {c,s,width,u:(x*c+z*s)/width}
    }
    // Actor interpolation presents the previous sim tick, including on the first step.
    const step=Math.max(0,Math.min(60,t*20-1))
    const start=anchor(from,0),end=anchor(to,60),cur=anchor(cam,step)
    const target=start.u+(end.u-start.u)*ease(t,0,3.12)
    const slide=(cur.u-target)*cur.width
    cam.focus.x+=cur.c*slide
    cam.focus.z+=cur.s*slide
  }
  // Keep the child's supporting hand on the silhouette of the dish.
  // On narrow windows, frame horizontally by increasing camera distance.
  const hero=()=>{
    const aspect=desk.camera.aspect,upright=aspect<=1
    if(upright){
      const a=90*Math.PI/180
      return shot(-1.2-.34*Math.cos(a),.155-.34*Math.sin(a),.416+.434/aspect,5.18/aspect,90,11,20)
    }
    const ultra=ease(aspect,1.78,2.32),a=89+10*ultra,k=a*Math.PI/180,span=Math.max(aspect,1.71)
    const w=Math.min(1.48,span*.465+.085*ultra),z=4.17*span/aspect
    return shot(-1.2-w*Math.cos(k),.155-w*Math.sin(k),.434,z,a,10.6,20)
  }

