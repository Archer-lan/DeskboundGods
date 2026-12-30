function handsFull(s,id){
 const who=s.people[id],motion=who.motion
 if(['drift','cling','climb','pull','rest','recover'].includes(motion))return 'danger'
 const work=s.runtime.town.working[id]
 if(motion==='inspect'&&s.runtime.emergency.replacement===id&&s.runtime.emergency.transfer>=0)return '我去接把手。'
 if(work==='granaryTrial'&&s.runtime.town.sites.granary.sack)return '这袋麦子得扶稳。'
 if(id==='child'&&(motion==='tap'||motion==='dish')&&s.tick<101)return '等我把碟子放好。'
 switch(motion){
   case 'publicBasket':return '咱们一起抬。'
   case 'push':return '让我先把车推稳。'
   case 'load':return '装完这袋就好。'
   case 'unload':return '来，接一下！'
   case 'place':return '小心，灯还烫呢。'
   case 'scoop':case 'pour':return '等我倒完这碗水。'
   case 'reap':case 'thresh':return '麦穗都熟了！'
   case 'sow':return '等我播下这几颗。'
   case 'offer':case 'pat':return '给你留了个座。'
   case 'set':return '碟子还没放稳呢。'
   case 'hammer':return '小心锤子！'
   case 'toast':return '碰个杯吧！'
   case 'eat':return s.night.served<0?'慢点儿，还热着呢。':'坐我旁边吧。'
   case 'sit':return '坐我旁边吧。'
 }
 return ''
}

// Each gesture stays in local coat coordinates. The actor's own arm solver
// keeps the elbow, the wrist and the hand aligned, even at half height.
function welcome(id,l,r,hand,time,amount,cautious,spare){
 const age=Math.max(0,time-(hand.userData.started??time))
 const wave=Cradle.view?.calm?0:Math.sin(age*9.8)*Math.exp(-.46*age)
 const bend=Cradle.view?.calm?0:Math.sin(age*5.5)
 const reach=(out,x,y,z)=>out.lerp(spare.set(x,y,z),amount)
 if(cautious){
   reach(l,.15,.587,-.175)
   reach(r,.098,.744,.234)
 }else if(id==='child'){
   reach(l,.171,.802+.075*wave,-.352+.074*wave)
   reach(r,.097,.523+.043*bend,.405)
 }else if(id==='driver'){
   reach(l,.124,.497,-.254)
   reach(r,.233,.809+.024*bend,.188)
 }else if(id==='farmer'){
   reach(l,.125,.859+.017*bend,-.255)
   reach(r,.115,.846,.25)
 }else if(id==='braids'){
   reach(l,.154,.681-.102*wave,-.301)
   reach(r,.124,.685+.102*wave,.301)
 }else if(id==='artisan'){
   reach(l,.257,.632,-.089)
   reach(r,.108,.55-.04*bend,.383)
 }else{
   reach(l,.246,.608,-.068)
   reach(r,.246,.615,.068)
 }
}
