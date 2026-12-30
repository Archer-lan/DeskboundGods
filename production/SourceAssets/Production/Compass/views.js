import {installScenery} from './scenery.js'
import {installTrades} from './vocation.js'
import {installDesk} from './desk.js'
import {installMagic} from './magic.js'
export function installViews(scene,paint,low,desk,controls){
 const view=installScenery(scene,paint,low,desk),work=installTrades(scene,paint,low,desk)
 const paper=installDesk(scene,paint,low,desk)
 const magic=installMagic(scene,desk,low,controls)
 return (s,ui)=>{view(s,ui);work(s,ui);magic(s,ui);paper(s,ui)}
}
