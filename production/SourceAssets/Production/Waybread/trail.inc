// An optional conversation at the margin. Read live supplies and work,
// never dispatch a simulation command from this view.
function mealTrail() {
 const root=document.createElement('aside')
 root.id="mealTrail";root.hidden=true
 root.setAttribute("aria-label","村民捎来的口信")
 root.innerHTML='<button type="button" class="news" aria-controls="mealLetter" aria-expanded="false"><svg viewBox="0 0 34 34" aria-hidden="true" fill="none"></svg><span></span><b aria-hidden="true">?</b></button><section id="mealLetter" hidden><header><strong></strong><button type="button" class="fold" aria-label="收起口信">×</button></header><div class="roads"><button type="button" data-choice="field">问麦田</button><button type="button" data-choice="road">问粮路</button></div><p></p><button type="button" class="how" aria-expanded="false">再说详细点</button><div class="method" hidden></div></section>'
 document.body.append(root)
 const find=q=>root.querySelector(q), news=find(".news"), paper=find("section"), action=find(".how"), body=find("p"), method=find(".method"), title=find("strong"), icon=find("svg"), roads=find(".roads")
 const choices=[...roads.children]
 let selected="", detail=false, old="", lastState=null, next="", lastIcon="", age=-1
 function fold(){
   paper.hidden=true;news.setAttribute("aria-expanded","false")
   selected="";detail=false;old=""
 }
 function choose(route){selected=route;detail=false;old="";paint()}
 news.onclick=()=>{if(!paper.hidden){fold();return}paper.hidden=false;news.setAttribute("aria-expanded","true");choose("")}
 find(".fold").onclick=()=>{fold();news.focus({preventScroll:true})}
 for(const b of choices)b.onclick=()=>choose(b.dataset.choice)
 action.onclick=()=>{detail=!detail;old="";paint()}
 document.addEventListener("pointerdown",ev=>{if(!paper.hidden&&!root.contains(ev.target))fold()},true)
 window.addEventListener("keydown",ev=>{
   if(ev.key==="Escape"&&!root.hidden&&!paper.hidden){
     ev.preventDefault();ev.stopImmediatePropagation();fold();news.focus({preventScroll:true})
   }
 },true)
 function fieldNote(n){
  const f=n.runtime.farm,w=n.water,plots=w.plots, dry=plots.some(q=>q.planted&&q.water<2*ke)
  const cap="端起左边的条纹杯，对准蓝色瓶盖，按住空格到「瓶盖已满」。松开空格，右键收回杯子。"
  if(f.wait==="取水路断了"||f.wait==="瓶盖未放稳")return ["water","取水路断了","双辫子","水在那边，我的碗还在这边。","把蓝瓶盖挪到田边的空地，留出一条干路。"]
  if(f.wait==="缺光")return ["dark","田里背光","宽檐帽","有水了，叶子还想晒太阳。",n.on?"轻点台灯的灯罩，再点两块田之间，让两畦都在光圈里。":"拉一下台灯的红绳，点亮后把灯头转向麦田。"]
  if(f.phase!=="idle"||w.bowl)return ["water","取水浇苗","双辫子",w.bowl?"我把这一碗送到苗根。":"我去瓶盖里舀水。","留住瓶盖和田边的光。每畦要两碗水，村民会来回走几趟。"]
  if(dry&&w.capLeft<2*ke){
    if(!w.cupLeft)return ["water","等杯中凝水","双辫子","把杯子放下歇一会儿吧。","先收回空杯，等杯子重新凝出水，再往蓝瓶盖里倒。"]
    if(f.harvested||plots.some(q=>q.growth>0)||w.capLeft||f.learned)
      return ["water","留一盖水","双辫子","下一茬让我自己浇。蓝瓶盖里能存两碗水呢。",cap+" 让村民从头浇完一畦。"]
    return ["sprout","麦田等雨","宽檐帽","种子已经下地了。给小苗一点水，或者给我们留一盖水。",cap+" 也可以直接浇有苗的田，先救活这一茬。"]
  }
  const crop=plots.find(q=>q.planted&&q.growth>0)
  if(crop){
    const limit=crop.first?1200:1500
    if(crop.growth>=limit)return ["crop","正在收麦","宽檐帽","我来把麦穗变成粮食。","收割和脱粒要一点时间。粮食进篮后，村民会准备下一茬。"]
    return ["crop",crop.growth>=limit-400?"麦穗渐熟":"新苗长高了","宽檐帽","土喝饱了水，让小苗再晒一会儿。","保持麦田明亮。约 "+Math.ceil((limit-crop.growth)/20)+" 秒后麦子成熟。"+(w.capLeft<2*ke?"也可以先在蓝瓶盖里备水。":"")]
  }
  return ["sprout",w.capLeft>=2*ke?"水源备好了":"准备下一茬","宽檐帽",w.capLeft>=2*ke?"看，水碗要出发了。":"我们想学会自己浇田。",w.capLeft>=2*ke?"等村民取水、播种。让台灯继续照着田地。":cap]
 }
 function roadNote(n) {
   const r=n.runtime
   if(r.closed)return ["rain","粮路水涨","红头巾","水还在往上漫，先别让车过去。","用纸巾吸水，等水位退下，检查铅笔两端是否稳固。"]
   if(n.pending||n.water.rulerPending)return ["cart","让出桥面","红头巾","等我离开桥面，再动桥吧。","先等车和人走到岸上。按 Esc 可以撤回等待中的操作。"]
   if(!n.bridge.foot||!n.bridge.stable||r.obstructed)
     return ["wheel",n.bridge.foot?"车轮过不去":"两岸的车辙","红头巾","隔着这道水沟，车轮够不到那头的路。","拿起黄铅笔，横放时按一次 E 转向。顺着两岸车辙斜架在河上，两端都有绿勾再放下。"]
   if(r.relay>0&&r.relay<600)return ["lamp","村灯接力 "+n.lamps.length+"/3","大胡子","我们把灯一盏一盏传过去。","让开桥面，等他们点起三盏灯。把台灯留在田边，别再照着粮路。"]
   if(r.signal>=0&&!r.relay&&!r.unlit)
     return ["lamp","该我们点灯了","大胡子","多谢借光！把台灯转回麦田吧，下一程让我们自己照亮。","轻点右上方的台灯罩，再点左边两块田之间。等三盏村灯全部亮起，再让小车自己跑完一趟。"]
   if(r.unlit)return ["dark","车辙还在暗处","红头巾","桥通了，远岸的路却看不清。",n.on?"点一下台灯罩，再点桥对岸的车辙，照亮从村口到饼干盒的整条粮路。":"先拉台灯的红绳点亮它，再把光圈移到桥对岸的车辙。"]
   if(r.relay>=600)return ["lamp","小车自己走","红头巾","这趟靠自己的灯，粮食回来就能动工。","等小车完整往返。先前借过光的那一趟仍算协作运粮。"]
   return ["cart",n.cart.food?"小车满载回村":"小车去取粮","红头巾","请把光借给我们，等第一车粮回来。","照着粮路，等大胡子举起小灯，再把台灯转回田边。"]
 }
 function situation(n) {
  const r=n.runtime,f=r.farm,k=n.night
  if(k.invited>=0) {
    if(k.served>=0)return ["dish","给你的那一份","黄帽子","最后一个位置，是给你的。","轻点村民递出的蓝边小碟，收下第七份晚餐。"]
    if(n.on)return ["letter","月亮信","黄帽子","等大灯熄灭，我们就能开席啦。","轻点台灯垂下的红色拉绳，等六位村民入座端菜。"]
    return ["dish","张罗夜宴","黄帽子","还要端上最后一份。","等大家把食物端上长桌，留心送到你面前的蓝边小碟。"]
  }
  if(n.prayer===7)return ["house","门前太挤","大胡子","门前要留出走动的地方。","挪开门口的物件，给进出的村民和小车留出路。"]
  if(n.independent&&n.stock<7&&!n.runtime.cartIndependent&&n.night.granary.done>=0)return ["crop","还差"+(7-n.stock)+"份粮","宽檐帽","还缺几份晚餐。蓝瓶盖里再留一盖水吧。","把蓝瓶盖装满，让村民再浇出一茬麦子。也可以运粮补足七份。"]
   if(n.independent&&n.stock>=7){
   const name=f.independent?"粮仓":"驿站"
   return ["house","在建"+name,"大胡子","有人备料，有人试门。建好"+name+"，就请你来吃饭。","保持门前畅通。留意台灯拉绳，月亮信会挂在那里。"]
  }
  return null
 }
 function paint(){
   const n=lastState
   if(!n||root.hidden)return
   const single=situation(n), key=single?"":selected||next
   const row=single||(key==="road"?roadNote(n):fieldNote(n))
   const [mark,label,who,line,how]=row
   const id=[mark,label,line,how,detail,key,paper.hidden].join("|")
   if(old===id)return
   old=id
   if(mark!==lastIcon){
    lastIcon=mark
    icon.innerHTML=ar(17,17,16,$u)+'<g stroke-linecap="round" stroke-linejoin="round">'+(aP[mark]||aP.lamp)+'</g>'
   }
   find(".news span").textContent=label
   news.setAttribute("aria-label",label+"，问问"+who)
   if(paper.hidden)return
   title.textContent=who+"的口信"
   roads.hidden=!!single
   choices.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.choice===key)))
   body.textContent="「"+line+"」"
   action.textContent=detail?"收起做法":"再说详细点"
   action.setAttribute("aria-expanded",String(detail))
   method.hidden=!detail;method.textContent=how
 }
 return (n,hide)=>{
   const r=n.runtime
   if(n!==lastState||age>n.tick){fold();lastState=n}
   const visible=!hide&&n.eaten===6&&n.tick-r.meal>=65&&n.night.taken<0&&!$r(n)&&(!n.hazard.joint||n.hazard.mural)
   if(!visible){if(!root.hidden){root.hidden=true;fold()}age=n.tick;return}
   if(!root.hidden&&age===n.tick)return
   root.hidden=false;age=n.tick
   next=n.bridge.foot||n.cart.trip||n.prayer===5||n.prayer===6||r.signal>=0?"road":"field"
   paint()
 }
}
