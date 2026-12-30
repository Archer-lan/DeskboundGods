// A souvenir from the settled table. Read the actual seven portions and the
// place the gift was offered. A later harvest must not rewrite this supper.
export function memory(s){
 const n=s.night
 if(n.taken<0||!n.gift||n.plates.length!==6||!n.plates.every(Boolean))return null
 const food=[...n.plates,n.gift]
 const field=food.filter(q=>q.source==='plot').length
 const route=field===7?'farm':field===0?'road':'mixed'
 const facts=s.log||[]
 const carried=food.some(m=>m.source==='trip'&&facts.some(e=>e.kind==='unload'&&e.batch===m.batch&&e.mode==='cart'))
 const giver=facts.find(e=>e.kind==='feast')?.carrier||s.runtime?.town?.offerer
 const who={child:'黄帽子',braids:'双辫子',farmer:'宽檐帽',driver:'红头巾',artisan:'大胡子',bun:'高发髻'}[giver]||'大家'
 const middle={
   farm:['麦子熟了，我踮着脚也看不见田那头。','现在，那片金黄都摆上桌了。'],
   road:[carried?'车轮声从河那头传来，越来越近。':'背着粮食的人，一趟趟走过了桥。','我知道，大家的晚饭回来了。'],
   mixed:[carried?'田里传来割麦声，桥上传来车轮声。':'田里忙着割麦，桥上忙着背粮。','两边的人，刚好赶上同一顿晚饭。']
 }[route]
 const lines=['还记得我捧来的那只空碟吗？',...middle,
    n.wary?'那只碟子，又放回了祭坛。':who+'把那只碟子推到了你面前。',
    n.gift.source==='plot'?'这一份，是我们自己种的。':'这一份，是我们从桥那头带来的。']
 return {route,lines,giver,carried,origin:n.gift.source,place:n.wary?'altar':'table',seal:{farm:'麦 田',road:'桥 头',mixed:'同 桌'}[route]}
}
function printLetter(c,m){
 const clay='#9e4830',ink='#254d4c',cream='#fff2c9',gold='#ffa542',twig='#654332'
 let rand=212
 function noise(){rand=(Math.imul(1664525,rand)+1013904223)>>>0;return rand/4294967296}
 function shape(d,col){c.fillStyle=col;c.fill(new Path2D(d))}
 function stroke(d,col,width=3){c.lineWidth=width;c.strokeStyle=col;c.stroke(new Path2D(d))}
 function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function circle(x,y,r,col,ry=r){c.beginPath();c.ellipse(x,y,r,ry,0,0,2*Math.PI);c.fillStyle=col;c.fill()}
 function ring(x,y,r,col,w=3){c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function text(value,x,y,size,col,weight=500,align='left',limit=852){
   c.textAlign=align;c.fillStyle=col;c.font=weight+' '+size+'px KaiTi, STKaiti, "Kaiti SC", SimSun, serif'
   c.fillText(value,x,y,limit)
 }
 function place(x,y,angle,k,draw){c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);draw();c.restore()}
 function grain(x,y,r,k){
   place(x,y,r,k,()=>{
     stroke('M0 12Q-2 -24 0 -110','#aa7034',4)
     for(let i=0;i<4;i++){
       const a=-88+i*18
       shape('M0 '+a+'q-26 -4 -20 -25q18 3 20 25','#d99331')
       shape('M2 '+a+'q26 -4 20 -25q-18 3 -20 25','#f4b540')
     }
     shape('M0 -109Q-14 -126 0 -140Q14 -126 0 -109','#ecad37')
   })
 }
 function cottage(x,y,k){
   place(x,y,0,k,()=>{
      rect(-40,-48,80,49,'#efbf72');rect(18,-77,10,23,clay)
      shape('M-50 -47L-28 -76H26L50 -47L44 -43H-45Z','#c75930')
      rect(-21,-28,15,16,'#fff2ac');rect(10,-28,15,28,twig)
   })
 }
 // A different perforated village stamp for each type of supper.
 function stamp(){
   c.save()
   c.beginPath();c.rect(-10,-10,318,304)
   for(let i=0;i<=12;i++)for(const y of [-10,294]){c.moveTo(4+24*i+7,y);c.arc(4+24*i,y,7,0,Math.PI*2)}
   for(let i=0;i<=11;i++)for(const x of [-10,308]){c.moveTo(x+7,10+24*i);c.arc(x,10+24*i,7,0,Math.PI*2)}
   c.clip('evenodd')
   rect(-10,-10,318,304,'#be975e')
   rect(-9,-9,315,301,'#fffcde')
   rect(6,6,286,272,ink)
   c.save();c.beginPath();c.rect(14,14,270,205);c.clip()
   const farm=m.route!=='road',road=m.route!=='farm'
   const sky=c.createLinearGradient(0,10,0,205)
   sky.addColorStop(0,road?'#244561':'#61aaab');sky.addColorStop(1,road?'#fba063':'#ffe5a0')
   rect(10,10,280,210,sky)
   circle(203,72,33,'#fff2ad')
   if(road){
     circle(193,61,30,'#435975')
     for(let i=0;i<18;i++)circle(20+noise()*250,20+noise()*74,noise()*2+1,cream)
   }else{
     shape('M36 65Q31 53 49 53Q60 32 84 48Q98 43 110 65Z','#ffefce')
   }
   shape('M10 122Q90 52 188 112Q240 75 300 100L300 220H0Z','#518665')
   shape('M0 115Q105 133 180 114Q266 96 310 144V230H0Z','#276159')
   cottage(74,131,.72);cottage(146,117,.49)
   if(road){
     shape('M225 128Q66 154 85 235H230Q140 159 225 128','#5aa1a4')
     stroke('M115 191l23 -2M144 202l17 -1M173 210l21 -1','#ffe398')
     shape('M42 170L239 135L249 147L56 186Z','#a95930')
     shape('M36 163L232 130L244 137L45 174Z','#f6bc43')
     for(const [x,y] of [[58,163],[144,148],[233,133]]){
       rect(x,y-34,5,34,twig);circle(x+2,y-35,14,'#ffc35a66');circle(x+2,y-35,7,'#ffe798')
     }
   }
   if(farm){
     if(!road)shape('M0 164Q150 105 300 153V225H0Z','#cc8534')
     for(let i=0;i<(road?5:14);i++)grain(18+i*21,224,-.21+noise()*.53,.35+noise()*.32)
   }
   c.restore()
   text(m.seal+'　·　空 碟',149,260,28,'#fff3c0',700,'center',258)
   c.restore()
 }
 c.lineCap='round';c.lineJoin='round'
 const stock=c.createLinearGradient(0,0,1480,850)
 stock.addColorStop(0,'#fff6df');stock.addColorStop(.55,'#ffefd1');stock.addColorStop(1,'#f1d5a9')
 rect(0,0,1480,850,stock)
 for(let i=0;i<8200;i++)rect(noise()*1480,noise()*850,1+noise()*3,1,noise()>.5?'#8f6d3810':'#fffcda69')
 stroke('M31 33H1449V817H31ZM39 42H1440V808H39Z','#b7804966',2)
 stroke('M946 89V760','#af784b99',2)
 for(let i=0;i<5;i++)stroke('M96 '+(280+83*i)+'h790','#c1946970',2)
 text('给桌边的你',95,151,64,ink,700)
 stroke('M467 132H820','#ae7841',2)
 shape('M829 132L843 124L857 132L843 140Z','#b3773d')
 for(const [i,line] of m.lines.entries())text(line,99,261+i*83,43,'#583d2c',500,'left',785)
 // The original notched blue rim, two taps and a child's ochre cap.
 place(220,727,-.08,1,()=>{
   circle(0,0,96,'#d6ae76',20)
   shape('M-90 -40Q-79 11 0 11T90 -40','#dfb581')
   circle(0,-39,91,'#fffbea',31);circle(0,-39,78,'#386d96',23);circle(0,-35,69,'#ffefc8',19)
   shape('M25 -60l12 -5l13 9l-10 7Z','#fff9dc')
   stroke('M83 -68l14 -21M99 -57l24 -10',clay,6)
 })
 place(525,715,-.1,.8,()=>{
   shape('M-55 0Q-58 -68 -9 -70Q41 -71 50 -11L11 3Z','#c67a24')
   shape('M-58 -3Q-56 -71 -3 -68Q21 -56 22 -7Z','#f6ad27')
   circle(0,-69,9,clay);circle(12,-2,73,'#f5bb39',14)
   stroke('M-27 -12Q15 -21 54 -9','#aa6123',6)
 })
 text('黄帽子和大家',876,731,43,ink,700,'right')
 place(1088,96,.068,1,stamp)
 place(1054,259,-.16,1,()=>{
   ring(0,0,83,'#984128ed',5);ring(0,0,74,'#984128cf',2)
   text('村 口',0,-23,29,clay,700,'center')
   stroke('M-56 -12H56M-56 26H56',clay,2)
   text('✦  来信  ✦',0,16,21,clay,700,'center')
   text('夜 宴',0,57,26,clay,700,'center')
   for(let i=0;i<3;i++)stroke('M86 '+(i*18+8)+'q42 -20 90 0t96 0','#994a30a6',3)
 })
 text('第七个座位',1192,542,44,ink,700,'center')
 stroke('M1018 572h353M1018 665h353','#ab7547',2)
 text('神明的桌面',1192,635,35,twig,600,'center')
 text('第一章　·　空碟',1192,736,28,clay,600,'center')
}
// Front and reverse own their pixels. Flipping and exporting never advance
// the simulation, resize the WebGL renderer or re-render the village.
export function offerLetter(page,paper,s,tag){
 const turn=document.getElementById('turnCard'),save=document.getElementById('saveCard')
 const title=page.querySelector('h1'),message=document.getElementById('cardMessage')
 const memoryOfMeal=memory(s)
 const back=document.getElementById('reply')
 const frontSave=save.onclick
 turn.hidden=!memoryOfMeal
 back.hidden=true;turn.onclick=null
 title.textContent='桌边留念';paper.setAttribute('aria-label','明信片正面 · '+tag)
 page.dataset.side='front'
 if(!memoryOfMeal)return
 const m=memoryOfMeal
 back.setAttribute('aria-label','给桌边的你。'+m.lines.join('')+' 黄帽子和大家。')
 back.dataset.route=m.route
 let printed=false
 function show(reverse){
   if(reverse&&!printed){
     try{
       back.width=2220;back.height=1275
       const ctx=back.getContext('2d',{alpha:false});ctx.scale(1.5,1.5)
       printLetter(ctx,m);printed=true
     }catch{message.textContent='信纸没能展开，请再试一次。';return}
   }
   page.dataset.side=reverse?'letter':'front'
   paper.hidden=reverse;back.hidden=!reverse
   title.textContent=reverse?'村里的回信':'桌边留念'
   message.textContent=reverse?'黄帽子在背面画了你的那只碟子。':'翻开背面，有一封写给你的信。'
   turn.querySelector('span').textContent=reverse?'翻回正面':'读回信'
   turn.setAttribute('aria-pressed',String(reverse))
   save.textContent=reverse?'保存回信':'保存明信片'
   save.onclick=reverse?()=>{
     const a=document.createElement('a')
     a.download='神明的桌面-'+tag+'-村里的回信.png';a.href=back.toDataURL('image/png');a.click()
   }:frontSave
   if(document.getElementById('calm')?.getAttribute('aria-pressed')!=='true'&&typeof back.animate==='function'&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&document.getElementById('turnCard')===document.activeElement){
     const shown=reverse?back:paper
     shown.getAnimations().forEach(a=>a.cancel())
     shown.animate([{opacity:.25,translate:'0 4px'},{opacity:1,translate:'0 0'}],{duration:155,easing:'ease-out'})
   }
 }
 turn.onclick=()=>show(back.hidden)
 show(false)
}

