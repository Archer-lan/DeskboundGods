// The head follows the plate for a beat, then meets the viewer's gaze.
// A still frame keeps the same eye line with no idle cycle.
export const opening={turn:0,tilt:0,blink:0}
export function breathe(age,w){
  const blink=Math.min(1,Math.max(0,1.25-Math.abs(age%4.9-2.71)*12))
  const peak=Math.max(0,1-Math.abs(age%7.45-3.03)/1.23)
  const glance=peak*peak*(3-2*peak)
  opening.turn=w*(1.042+.043*Math.sin(age*1.26)-.29*glance)
  opening.tilt=w*(-.271+.027*Math.cos(age*1.75)+.262*glance)
  opening.blink=w*blink
}
