// Tiny paper landscapes for the hand-bound village book. Nothing read from
// the event log is interpolated as markup. Every plate has its own silhouette.
function villageWoodcut(pic){
 const night=["inn","night","lamp","gift","loaf"].includes(pic),road=["night","lamp","bridge"].includes(pic)
 const red="#d75730",clay="#9c4029",cream="#fff0be",gold="#ffbf44",mint="#78b08b",pine="#27675a",ink=night?"#173947":"#234e44"
 const tag=(t,a)=>"<"+t+" "+a+"/>"
 const path=(d,c,more="")=>tag("path",'d="'+d+'" fill="'+c+'" '+more)
 const oval=(x,y,w,h,c)=>tag("ellipse",'cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'"')
 const disc=(x,y,r,c)=>oval(x,y,r,r,c)
 const line=(d,c,w=2)=>path(d,"none",'stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"')
 const move=(x,y,body,a=0,k=1)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+k+')">'+body+'</g>'
 const star=(x,y,r,c=cream)=>move(x,y,path("M0 -9Q0 0 7 0Q0 0 0 9Q0 0 -7 0Q0 0 0 -9",c),0,r/9)
 let body='<defs><clipPath id="hillplate"><path d="M7 135C11 68 73 7 176 7S339 67 345 135Q176 184 7 135"/></clipPath><linearGradient id="wash" x2="0" y2="1"><stop stop-color="'+(night?"#173955":"#55afa8")+'"/><stop offset="1" stop-color="'+(night?"#6fa59b":"#ffe5aa")+'"/></linearGradient></defs><g clip-path="url(#hillplate)">'+path("M0 0H355V171H0Z","url(#wash)")+disc(241,49,21,cream)
 body+=night?disc(250,42,18,"#27516a")+star(106,54,6)+star(142,29,4)+star(180,46,7)+star(270,57,6)+star(123,64,3):line("M53 60h57m-39 -7h26m157 12h44m-32 -7h11",cream,4)
 body+=path("M0 103Q61 64 127 85T235 78T360 94V180H0",night?"#306068":"#9fb365")+path("M0 128Q87 65 217 112Q278 88 360 109V175H0",night?"#265559":"#78a05a")
 function tree(x,y,k){
   body+=move(x,y,line("M0 3v-29","#794731",5)+path("M-21 -19Q-15 -70 0 -65Q15 -64 21 -19Q0 -8 -21 -19",night?"#193e43":pine)+path("M-16 -36Q0 -96 16 -36Q-2 -29 -16 -36",night?"#2a5755":"#749953"),0,k)
 }
 tree(59,122,.83);tree(85,109,.57);tree(302,118,.79);tree(282,125,.44)
 function lamp(x,y,k){
   body+=move(x,y,line("M0 0v-45","#673825",5)+disc(0,-44,25,"#ffce531a")+disc(0,-44,17,"#ffce5333")+path("M-9 -55H9L7 -35H-7Z",gold)+path("M-12 -54L0 -66L12 -54ZM-9 -37H9V-33H-9",red)+oval(0,-46,4,6,cream),0,k)
 }
 const stalk=(x,y,a,k,color)=>{
   let ear=line("M0 0V-52","#d67d2c",3)
   for(let j=0;j<4;j++)for(let l of [-1,1])ear+=move(l*4,-32-j*9,oval(0,0,4,8,color),32*l)
   body+=move(x,y,ear+oval(0,-69,4,9,color),a,k)
 }
 if(road){
   body+=path("M71 159L158 108H217L298 161",night?"#2d8589":"#4aaea9")
   for(let j=0;j<5;j++)body+=line("M"+(138+(j*43)%88)+" "+(118+8*j)+"h"+(9+j*2),mint)
   body+=path("M53 109Q179 64 299 109V134Q243 115 224 114Q174 79 129 114L53 134Z",clay)+path("M55 109Q176 61 297 109V120Q178 76 55 120",gold)
   for(let j=0;j<9;j++)body+=line("M"+(83+23*j)+" "+(84-16*Math.sin(j*.3927))+"v30","#814629",5)
   body+=line("M76 85Q173 47 275 85","#9b5233",6)+line("M76 83Q173 45 275 83","#ffc371",2)
   if(pic==="bridge")body+=path("M239 18L268 45L180 101L83 98Z","#fff8b765")
   else {lamp(120,90,.77);lamp(238,92,.77);if(pic==="night")lamp(280,107,.49)}
   if(pic!=="lamp"){
     body+=oval(170,61,13,14,"#df9d5f")+oval(191,61,12,14,cream)+path("M147 58H209L205 77H154Z",red)+line("M151 62h53",gold,3)
     for(let x of [162,195])body+=disc(x,78,10,"#583333")+disc(x,78,5,gold)
   }else body+=star(172,81,7)
 }else if(["home","inn","barn"].includes(pic)){
   body+=path("M181 109Q241 115 178 132L120 163H201Q283 112 181 107",night?"#90b697":"#f6cf7e")
   body+=path("M127 70H235V110H127Z",night?"#bb6642":"#e7a960")+path("M127 70L160 35L193 70V110H127Z",cream)+path("M159 35H213L246 72H189Z",clay)+line("M122 72L160 33L194 72",red,10)+disc(160,68,8,"#7e452f")+disc(160,68,5,gold)+path("M148 110V90A12 12 0 0 1 172 90V110Z","#794329")+disc(166,96,1.9,gold)+path("M206 93V84A7 7 0 0 1 220 84V93Z",cream)
   if(pic==="inn")lamp(115,118,1.06)
   else if(pic==="barn")for(const k of [-1,0,1])stalk(109+k*5,128,22*k,.85,gold)
   else body+=line("M188 35V15","#915124",2)+path("M188 16L215 22L188 28Z",red)
 }else if(["water","meal","plate","gift","loaf"].includes(pic)){
   body+=oval(176,132,90,8,pine)+path("M100 94Q116 147 223 129L252 94",cream)+oval(176,95,76,19,"#27818b")+oval(176,95,68,14,pic==="water"?"#76d1d1":cream)+line("M132 120Q174 136 220 120","#428487",3)
   if(pic==="water")body+=path("M176 27Q140 77 176 81Q212 78 176 27","#2d98a7")+oval(170,64,4,8,cream)+line("M139 91h22m15 8h19",cream)
   if(pic==="meal"||pic==="gift"){
     body+=move(176,78,path("M-28 -25H28Q34 -25 34 -16V19Q32 26 25 26H-28Q-36 25 -36 15V-19Q-36 -25 -28 -25","#bd6231")+path("M-26 -27H27Q35 -27 35 -20V13Q35 19 27 19H-27Q-34 19 -34 11V-20Q-34 -27 -26 -27","#ffbc53")+[...Array(8)].map((_,j)=>disc(-19+j%4*13,-12+Math.floor(j/4)*16,2.7,"#cb7130")).join(""),-14)
     if(pic==="gift")body+=star(119,70,13)+star(225,49,8)
   }else if(pic==="loaf"){
     body+=oval(176,82,41,20,clay)+oval(176,78,40,20,gold)
     for(let j=-1;j<2;j++)body+=line("M"+(171+15*j)+" 64q0 9 9 13",cream,5)
     body+=star(119,70,13)+star(225,49,8)
   }else if(pic==="plate")body+=star(172,69,10)+star(198,57,6)
 }else{
   body+=path("M45 152Q177 55 312 151",pic==="sprout"?"#865333":"#d2883a")
   if(pic==="sprout")body+=line("M175 124L178 71",pine,7)+path("M177 89Q120 98 120 50Q169 44 177 89M175 78Q176 31 232 35Q229 76 175 78",pine)+path("M177 86L128 58Q172 52 177 86M179 73Q186 38 224 40",mint)+oval(176,126,33,7,"#683624")
   else{
     for(let j=-2;j<=2;j++)stalk(176+j*5,129,j*14,1.32-.13*Math.abs(j),j%2?gold:"#ffe68b")
     body+=line("M161 113h31",red,8)+disc(176,114,6,clay)
     if(pic==="grain")body+=star(118,66,13)+star(235,71,8)
   }
 }
 for(let k of [-1,1]){
   body+=oval(176+141*k,159,86,39,ink)
   for(let j=0;j<3;j++){
     const x=176+k*(98+j*20)
     body+=line("M"+x+" 150l"+(k*5)+" -15",mint,3)+disc(x+k*5,133-j*3,j===1?5:3,j===1?gold:cream)
   }
 }
 return '<svg aria-hidden="true" viewBox="0 0 352 168">'+body+'</g></svg>'
}
