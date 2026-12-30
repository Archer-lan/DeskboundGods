  // The short gold front is the water that has left the cup. The turquoise
  // back is what has actually landed. Keep the centre open to the stream.
  function rim(q,m,h){
    const center=proj(q,h)
    const front=Math.atan2(-desk.camera.position.z-q.z,desk.camera.position.x-q.x)
    const ratio=Math.hypot(center.x-proj({x:q.x+.5,z:q.z},h).x,center.y-proj({x:q.x+.5,z:q.z},h).y)
    const r=clamp(.5*24/Math.max(1,ratio),.36,.73)
    const span=TAU-.50
    function lane(from,to,tone,width,opacity){
      if(to-from<.001)return
      const steps=Math.max(2,Math.ceil((to-from)*40))
      let path=''
      for(let i=0;i<=steps;i++){
        const a=front+Math.PI-.25-span*(from+(to-from)*i/steps)
        const p=proj({x:q.x+r*Math.cos(a),z:q.z+r*Math.sin(a)},h)
        path+=(i?'L':'M')+xy(p)
      }
      line(path,tone,width,opacity)
    }
    lane(0,1,'water',2.6,.50)
    lane(m.fill,m.due,'warm',3.6,1)
    lane(0,Math.min(1,m.fill),m.fill>=1?'ok':'wave',3.8,1)
    if(m.due>=1){
      const x=center.x,y=center.y
      line('M'+f(x-5)+' '+f(y)+'l3.4 3.6 7-7.3','ok',2.75)
    }
  }
