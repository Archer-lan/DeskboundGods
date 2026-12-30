import {lawn} from './surface.js'
import {orchard} from './orchard.js'
import {stream} from './stream.js'

import {air} from './air.js'

export function install({scene,low,desk,renderer,controls}){
 const base=scene.getObjectByName('yards').material
 for(const name of ['yards','Petals · field edges','field fence']){
   const object=scene.getObjectByName(name)
   if(object)object.visible=false
 }
 const turf=lawn(scene,base)
 const water=stream(scene,base,turf)
 const grove=orchard(scene,base,turf,low,desk.camera)
 const atmosphere=air(scene,renderer,low)
 const detail=document.getElementById('detail')
 return (s,ui)=>{
   const quiet=low||desk.calm||detail?.getAttribute('aria-pressed')==='false'
   water(s,ui,quiet)
   grove(s,ui,quiet)
   const drag=controls?.active
   atmosphere(s,ui,quiet||!!(drag?.button===0&&drag.crossed))
 }
}
