// Count only portions already reserved for supper. A cart can stop short
// of the village, even when its cargo would fill every remaining plate.
function supperGap(n){
 const k=n.night
 if(k.invited<0||k.served>=0)return 0
 return Math.max(0,7-n.stock-k.plates.filter(Boolean).length-k.couriers.filter(a=>a.food).length-Number(!!k.gift))
}
function waitingCart(n){
 const r=n.runtime
 return r.cartIndependent&&n.bridge.foot&&!r.closed&&!r.obstructed&&!r.unlit&&!n.pending&&!n.water.rulerPending&&["out","back","load","unload"].includes(r.phase)
}
function supperHelp(n){
 const need=supperGap(n),r=n.runtime,dark=!n.on
 const keep=n.night.setup>0?"桌上的菜会留着。":""
 const more="还差"+need+"份粮"
 if(r.closed||n.water.danger)return ["rain","先等水退","红头巾","水淹了车辙，粮还过不来。","把纸巾放在水沟边吸水。等水退了，再检查桥的两端。"+keep]
 if(n.pending||n.water.rulerPending)return ["cart","等桥面腾空","红头巾","让我们先上岸，别急着动桥。","等桥面腾空，或按 Esc 撤销正在等待的挪动。"+keep]
 if(waitingCart(n)){
   const walking=r.mode==="foot",food=walking?r.foodOnBack:n.cart.food
   const label=({out:walking?"出发背粮":"小车去取粮",load:"正在装粮",back:walking?"背粮回村":"满载回村",unload:"粮食入篮"})[r.phase]
   return ["cart",label,"红头巾",more+"。"+(food>=need?"这一趟够了，给我留条路！":"村灯亮着，我们自己去取。"),"保持桥面畅通。"+(dark?"粮一到，我们接着端菜。":"可以点沙漏快进。粮够了，再拉红绳关灯。")+keep]
 }
 if(r.cartIndependent&&(!n.bridge.foot||r.obstructed))
   return ["wheel",more,"红头巾","桥断了。把路接上，我再去跑一趟。",(dark?"回到全桌，":"")+"沿两岸车辙重新架好黄铅笔。横放时按 E 转向，两端有绿勾再放手。"+(dark?"村灯够亮，能照我们回来。":"等粮食入篮再拉红绳关灯。")+keep]
 if(r.cartIndependent&&r.unlit)
   return ["dark","照亮粮路","红头巾",more+"。这段路看不清。",(dark?"拉红绳开灯，":"")+"把台灯转向桥对岸的车辙。等粮够了再关灯。"+keep]
 if(r.cartIndependent)
   return ["cart",more,"红头巾","我正往小车那边赶。","留出路来，让我再跑一趟。"+(dark?"粮一到就能接着上菜。":"等粮食入篮再拉红绳关灯。")+keep]
 if(n.on){
   const f=r.farm,plots=n.water.plots
   if(f.wait==="缺光")return ["dark","麦田缺光","宽檐帽","从水碗到麦田，都要有光。","点一下台灯罩，再点两块田之间。把遮光的物件挪开，留住田边的光。"+keep]
   if(f.wait==="取水路断了"||f.wait==="瓶盖未放稳")return ["water","取水路断了","双辫子","水碗过不去了。","把蓝瓶盖挪回麦田左侧的空地上，留出一条干路。"+keep]
   if(plots.some(q=>q.planted&&q.water>=2*ke))return ["crop","等新麦入篮","宽檐帽","水够啦，这一茬由我来收。","让灯继续照着麦田，可以点沙漏快进。等新粮入篮再拉红绳关灯。"+keep]
   if(f.phase!=="idle"||n.water.bowl||n.water.capLeft>=2*ke)return ["water","取水浇苗","双辫子","等我把水送到田里。","别挪动瓶盖，让灯继续照着麦田。等新粮入篮再拉红绳关灯。"+keep]
 }
 return ["sprout",more,"宽檐帽","等着下一茬麦子开饭呢。",(dark?"拉红绳开灯，":"")+"让光落在两块田之间。拿条纹杯对准蓝瓶盖，按住空格装满，右键收杯，等新麦入篮再关灯。也可以搭桥运粮。"+keep]
}
function supperLens(n){
 const k=n.night
 if(k.served>=0&&k.taken<0&&k.wary)return "altarGift"
 if(n.on&&supperGap(n))return n.runtime.cartIndependent?"supplyRoad":"supplyField"
 return ""
}
function supperTitle(n,lens){
 if(lens==="altarGift")return "去祭坛收礼"
 if(lens==="supplyField")return "看看麦田"
 return waitingCart(n)?"看看运粮":"看看粮路"
}
function supperDiary(n){
 if(supperLens(n)==="altarGift")return ["祭坛上的回礼","村民把第七份留在了祭坛上。轻点那只蓝边小碟吧。"]
 if(!supperGap(n))return
 const row=supperHelp(n)
 return [row[1],row[3]+row[4]]
}
