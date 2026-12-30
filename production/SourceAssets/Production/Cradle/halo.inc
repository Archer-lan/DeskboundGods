// Two short arcs gather at the shoulders. Avoid an animated CSS mask.
function warmPress(el,f){
 const brush=el.getContext('2d',{willReadFrequently:true})
 const ratio=el.width/44
 brush.setTransform(ratio,0,0,ratio,22*ratio,22*ratio)
 brush.clearRect(-22,-22,44,44)
 const time=Ee.clamp((f-.2)/.8,0,1)
 brush.globalAlpha=Math.min(time*7,1)
 brush.lineCap='round'
 for(let side of [0,Math.PI]){
   const delta=(.084+.372*time)*Math.PI
   for(const [width,color] of [[5.6,'#703817bc'],[3.4,'#ffd777'],[1.5,'#fff5c6']]){
     brush.beginPath();brush.strokeStyle=color;brush.lineWidth=width
     brush.arc(0,0,18,side-delta,side+delta);brush.stroke()
   }
 }
}
