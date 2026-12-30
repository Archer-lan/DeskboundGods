// Shared by the director, Esc and the exit from a seat. Frames use degrees.
// Keep the sign of a tie at 180°. Crossing the seam must still be saveable.
function shortest(d){return d>180?d-360:d< -180?d+360:d}
export function seconds(a,b,normal){
 const angle=Math.abs(shortest(a.yaw-b.yaw))
 const scales=Math.abs(Math.log(a.zoom/b.zoom))
 return Math.max(normal,.48+angle*.0094,.43+scales*.36)
}
export function glide(a,b,t){
 if(t<=0)return a
 if(t>=1)return b
 const delta=shortest(b.yaw-a.yaw)
 const distance=Math.hypot(a.focus.x-b.focus.x,a.focus.z-b.focus.z)
 const bank=Math.max(0,(Math.abs(delta)-38)/142),bell=Math.sin(t*Math.PI)**2
 // Ease out of the small end before a long turn. Translate primarily
 // at the wide end to avoid rushing through a roof on close approaches.
 const u=t+.105*Math.tanh(Math.log(b.zoom/a.zoom))*bank*bell
 const z=a.zoom*Math.pow(b.zoom/a.zoom,u)
 const k=Math.abs(b.zoom-a.zoom)<.001?u:(z-a.zoom)/(b.zoom-a.zoom)
 const lift=Math.min(7,Math.max(0,distance-5)*.4+bank*4)
 return {
    focus:{x:a.focus.x+(b.focus.x-a.focus.x)*k,z:a.focus.z+(b.focus.z-a.focus.z)*k},
    y:a.y+(b.y-a.y)*t, fov:a.fov+(b.fov-a.fov)*t, yaw:shortest(a.yaw+delta*t),
    zoom:z+Math.min(lift*z/Math.max(9,z),Math.max(0,97-z))*bell,
    pitch:a.pitch+(b.pitch-a.pitch)*t+Math.min(7,Math.max(0,78-Math.max(a.pitch,b.pitch)))*bank*bell
 }
}
