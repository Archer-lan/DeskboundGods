// The desk is 38 by 26. For any rotation the support distance in any
// horizontal direction is bounded by the radius of the circle through
// its corners. The camera aims .48 units up, the lower lip ends at -1.83.
// Keep vertical and lateral margins and a smooth hand-off on resize.
(yaw=0,pitch=60)=>{
 const a=pitch*Math.PI/180,r=Math.hypot(19,13),C=Math.cos(a),S=Math.sin(a)
 const vertical=(4.094*S+C)*r+2.31*Math.max(0,4.094*C-S)
 const across=r*Math.hypot(4.02/Math.max(.36,t.camera.aspect),C)
 return Math.min(280,(across+vertical+Math.hypot(across-vertical,3))*.5)
}