// Expressions used only for the cover. Blend out before the child's first tap.
export const opening={turn:0,tilt:0,blink:0}
export function breathe(age,w){
  const blink=Math.min(1,Math.max(0,1.25-Math.abs(age%4.9-2.71)*12))
  opening.turn=w*(.48+.095*Math.sin(age*1.26))
  opening.tilt=w*(-.26+.037*Math.cos(age*1.75))
  opening.blink=w*blink
}
