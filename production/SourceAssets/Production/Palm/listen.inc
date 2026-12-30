// The child can be returning from any of three jobs. Keep the dish and
// the approach in frame, then ease in as the path bends around the plate.
function listenToChild(state,clock,dt){
  const child=state.people.child
  const age=clock.time-state.replay/20
  if(state.prayer!==1||state.eaten>=6||age>5.55){
    if(!w()){p="";n.reset(true);return}
    g=n.frame();b=0;p="back";return
  }
  const fit=v()
  const path=wr(-1.66,-3.60,.51,9.1*fit,5,34)
  if(!w()){n.take(path);return}
  const near=wr(-1.17,-2.66,.59,4.63*fit,9,22,31)
  // Let the child's footsteps control the last part of the push-in.
  const away=Math.hypot(child.x+1.2,child.z+2.245)
  const toward=1-cl(away,.06,2.36)
  const goal=Zg(path,near,toward)
  if(!b)y=goal
  const dtSafe=Math.min(.1,dt)
  y=Zg(y,goal,1-Math.exp(-dtSafe*5))
  const take=cl(b+=dt,0,sd(g,path,1.12))
  n.take(ad(g,y,take))
}
