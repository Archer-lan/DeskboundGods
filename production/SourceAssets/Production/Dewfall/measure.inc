import {U as bowlUnit} from '../../../../Game/Prayer/src/hydro.ts'
import {patch as bedAt} from '../../../../Game/Prayer/src/water.ts'

// Identify a receiving surface in exactly the same order as land(). A bead
// already in flight belongs to its original target even as the pointer moves.
function receiving(w,point){
 if(Math.abs(point.x)>19||Math.abs(point.z)>13)return -1
 if(Math.hypot(point.x-w.cap.x,point.z-w.cap.z)<=1.06)return 2
 return bedAt(point)
}
function measurePour(w,point){
 const into=receiving(w,point)
 if(into<0)return null
 const cap=into===2
 const capacity=(cap?2.5:2)*bowlUnit
 const have=cap?w.capLeft:w.plots[into].water
 let airborne=0
 for(const d of w.drops)if(receiving(w,d.at)===into)airborne+=d.amount
 return {into,fill:have/capacity,due:Math.min(1,(have+airborne)/capacity)}
}
function cupHint(w,guide,measure,angle,rotating){
 if(!w.cupLeft)return ['pour','水杯空了',guide.conflict?'松手放回原处':'松手放下','warn']
 const enough=measure&&measure.due>=1,full=measure&&measure.fill>=1
 if(w.tilting){
   if(full)return ['warning',guide.aim,'松开空格停水','warn']
   if(enough)return ['ok','水够了','松开空格停水','good']
   return ['pour',guide.aim,'松开空格停水','water']
 }
 const landing=guide.conflict?'松手收回':'松手放下'
 const title=enough&&!full?'水够了':guide.aim
 if(enough)return ['ok',title,landing,'good']
 const turn=rotating?angle:icon('wheel')+' 转杯'
 return ['pour',title,aim+'<i></i>'+turn+'<i></i>'+landing,'water']
}
