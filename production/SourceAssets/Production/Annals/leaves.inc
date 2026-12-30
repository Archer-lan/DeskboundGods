// Use the original ledger and keep a single entry per first occurrence.
// Never infer a completed journey from a single crossing or a harvest from growth.
function smallHistory(s){
 const pages=[],keys=new Set()
 function add(key,title,story,picture,lens,label){
   if(keys.has(key))return
   keys.add(key)
   pages.push({key,title,story,picture,lens,label})
 }
 add("book","一本小小的书","蓝皮书上住着一个纸做的村庄。风一吹，连书里的风车也转了起来。","home","book","去看立体书")
 for(const e of s.log){
   switch(e.kind){
     case "emptyDish":add("dish","蓝边小碟","黄帽子把碟子放到了祭坛上。这一回，他把六个人的愿望都带来了。","plate","dish","去看小碟");break
     case "collect":if(e.served===6)add("meal","六个人的第一餐","双辫子把食物带回来了。这一块，正好够六个人分。","meal","dish","去看小碟");break
     case "growing":add("growing","第一抹绿","有一块地先醒了。沿着田埂望过去，土里冒出了绿油油的小脑袋。","sprout","plot","去看麦田");break
     case "waterLearned":add("water","一碗水的路","有人端着水碗，从水边一路走回田里。以后，这段路他们认得了。","water","plot","去看麦田");break
     case "harvest":if(!e.independent)add("harvest","一起种的麦子","这一茬麦子是你们一起种出来的。宽檐帽低头数了数，足足七份。","wheat","plot","去看麦田");break
     case "deliver":if(e.borrowed)add("borrowed","借来的一束光","粮食运回来了。路上有一段太暗，他们借了你的光，才看清脚下的路。","bridge","road","去看运粮路");break
     case "learned":add("learned","村灯亮了","曾经看不清的那一段路，村民靠自己的灯走过去了。","lamp","road","去看村灯");break
     case "farmIndependent":add("farm","自己种的七份麦子","从取水到收割，这一回都是他们自己做的。麦子堆在一起，金灿灿的。","grain","plot","去看麦田");break
     case "independent":add("road","这趟没借光","从村口到对岸，再从对岸回家。来回一整趟，他们都没借你的光。","night","road","去看运粮路");break
     case "built":if(e.site==="granary")add("granary","粮仓有了屋顶","木料一趟趟运了过来。最后一块铺上屋顶，麦子也有了自己的家。","barn","granary","去看粮仓")
       else if(e.site==="station")add("station","路边的新驿站","村民把驿站盖好了。以后从对岸回来，赶路的人也有了落脚的地方。","inn","station","去看驿站")
       break
     case "take":add("gift","留给你的那一份",uP(s)[1],s.night.gift?.source==="plot"?"loaf":"gift","feast","去看长桌");break
   }
 }
 return pages.reverse()
}
function browseHistory(s,reading,visit,book){
 const $=id=>document.getElementById(id)
 const pages=smallHistory(s),list=$("historyList"),live=$("historyLive")
 $("turnTitle").textContent=pages[0].title
 $("turnCount").textContent=pages.length+" 页"
 if(!reading)return
 let index=0
 function select(j,focus=false){
   index=j
   const page=pages[j]
   $("historyPicture").innerHTML=villageWoodcut(page.picture)
   $("historyTitle").textContent=page.title
   $("historyText").textContent=page.story
   $("historyNo").textContent="第 "+(pages.length-j)+" 页"
   const covered=page.key==="book"&&!book
   live.disabled=s.night.review>=0||A1(s)||covered
   live.textContent=covered?"立体书被盖住了":A1(s)?"岸边有人等着帮忙":s.night.review>=0?"稍后再来看":page.label+"  ›"
   live.onclick=()=>visit("leaf:"+page.lens)
   for(const [k,button] of [...list.children].entries()){
     button.setAttribute("aria-pressed",String(k===j))
     button.tabIndex=k===j?0:-1
   }
   const button=list.children[j]
   if(focus)button.focus({preventScroll:true})
   const y=button.offsetTop-list.scrollTop
   if(y<0)list.scrollTop+=y
   else if(y+button.offsetHeight>list.clientHeight)list.scrollTop+=y+button.offsetHeight-list.clientHeight
 }
 list.replaceChildren()
 pages.forEach((p,j)=>{
   const button=document.createElement("button")
   button.className="quiet"
   button.dataset.leaf=p.key
   button.innerHTML='<i>'+String(pages.length-j).padStart(2,"0")+'</i><span>'+p.title+'</span><b aria-hidden="true">◆</b>'
   button.onclick=()=>select(j)
   list.append(button)
 })
 $("memories").onkeydown=e=>{
   if(e.altKey||e.metaKey||e.ctrlKey)return
   const j=({ArrowLeft:index-1,ArrowUp:index-1,ArrowRight:index+1,ArrowDown:index+1,Home:0,End:pages.length-1})[e.key]
   if(!Number.isInteger(j))return
   e.preventDefault();e.stopPropagation()
   select(Math.max(0,Math.min(pages.length-1,j)),true)
 }
 select(0)
}
