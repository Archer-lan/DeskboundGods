// Small, cut-paper versions of the six villagers. These reuse the actual
// portrait paths, not the 3D camera. All strings here are fixed artwork.
function pictureAtWork(id,object,night){
 const ink=night?'#183d46':'#225a4c',grass=night?'#365e53':'#698846'
 const yolk='#ffba35',sun='#ffe28e',clay='#c04327',sea='#26877d',sky='#a4e0d9',oak='#863b21',paper='#fff1cb',bark='#592b21'
 const tag=(type,attrs)=>'<'+type+' '+attrs+'/>'
 const path=(d,color)=>tag('path','d="'+d+'" fill="'+color+'"')
 const stroke=(d,color,width=3)=>tag('path','d="'+d+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"')
 const dot=(x,y,r,c)=>tag('circle','cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"')
 const el=(x,y,rx,ry,c)=>tag('ellipse','cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"')
 const block=(x,y,w,h,r,c)=>tag('rect','x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"')
 const g=(x,y,str,scale=1,turn=0)=>'<g transform="translate('+x+' '+y+') rotate('+turn+') scale('+scale+')">'+str+'</g>'
 const star=(x,y,r,c=paper)=>g(x,y,path('M0-8Q1-1 7 0Q1 1 0 8Q-1 1-7 0Q-1-1 0-8',c),r/8)
 function floret(x,y,r){
   let b=''
   for(let j=0;j<5;j++)b+=g(0,0,el(0,-5,3.1,5,paper),1,72*j)
   return g(x,y,b+dot(0,0,3.9,yolk),r)
 }
 function stalk(x,y,scale,turn){
   let b=stroke('M0 0V-69','#a46b21',2.4)
   for(const i of [-1,1])for(let j=0;j<4;j++)b+=g(i*4,-31-8*j,el(0,0,3.1,7.6,i===1?sun:yolk),1,36*i)
   return g(x,y,b+el(0,-65,3.2,8,yolk)+path('M0-3Q-24-11-22-27Q-9-21 0-3M0-11Q7-33 19-34Q17-14 0-11',grass),scale,turn)
 }
 function pine(x,y,scale){
    return g(x,y,block(-2,-60,5,60,2,oak)+path('M0-82Q-18-75-24-20Q3-7 23-20Q18-71 0-82',ink)+path('M0-82Q-17-76-24-20Q-6-16 0-82',grass),scale)
 }
 const skyWash='<defs><clipPath id="windowHills"><path d="M7 121Q35 27 122 9C214-12 303 28 329 121Q167 173 7 121"/></clipPath><linearGradient id="almanacSky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--sky-top)"/><stop offset="1" stop-color="var(--sky-base)"/></linearGradient></defs>'
 let back=block(0,0,336,150,0,'url(#almanacSky)')
 back+=night?dot(94,51,16,sun)+dot(100,45,15,'#334e5f')+star(76,67,5)+star(123,29,6)+star(260,44,5)+star(232,27,4):dot(99,52,18,'#fff0ac')+stroke('M54 65h46m-23-6h31m117-16h37m-14-6h18',paper,4)
 back+=path('M0 76Q57 57 112 75T220 73T343 82V160H0','var(--hill)')+path('M0 111Q70 92 155 99T336 87V160H0','var(--meadow)')
 back+=pine(68,111,.55)+pine(89,116,.37)+pine(274,105,.57)+pine(295,110,.4)
 if(['wheel','cart','emptyCart','water','bowl','rescue'].includes(object)){
   back+=path('M-1 103Q73 89 167 102T341 107V158H0',night?'#296069':'#48a6a2')+stroke('M20 109h35m11 9h28m161-8h36m-31 9h19',sky,3)
   if(object!=='bowl'&&object!=='water')back+=g(13,96,block(0,0,106,10,3,yolk)+block(12,0,91,3,1,sun)+path('M0 0l-12 5 12 5',paper),1,.7)
 }else if(['grain','flowers','seed'].includes(object)){
   back+=stalk(68,126,.71,-18)+stalk(86,118,.65,8)+stalk(276,123,.78,11)
 }else{
   back+=path('M46 108V86L69 69 93 86V108',paper)+stroke('M42 88L69 66 96 88',clay,7)+block(61,86,14,22,7,oak)+dot(70,96,2,sun)
 }
 // Echo the lace of the hill and the pair of flowers in the original cameo.
 back+=path('M-5 116Q53 102 126 130L220 136Q280 98 342 119V160H-5',ink)+floret(50,119,.6)+floret(68,125,.37)+floret(273,128,.59)+floret(291,116,.37)
 const colors={artisan:'#aa542f',bun:'#904766',farmer:'#5d8542',braids:'#428798',child:'#6b883c',driver:'#355278'}
 let coat=colors[id],head=M4(id).replace(/^<svg[^>]*>/,'').replace('</svg>','')
 let person=g(110,14,head,2.14)
 person+=path('M119 154Q111 117 136 100Q159 90 180 99Q204 106 213 151Z',coat)
 person+=path('M141 99L149 97Q160 103 171 97L181 100L178 108Q164 124 145 109Z',paper)
 person+=el(134,80,6,3,'#f29970')+el(189,80,6,3,'#f29970')+dot(162,122,2.6,sun)+dot(162,132,2.6,sun)
 // Foreground objects cue the action. Empty and filled bowls have different rims.
 let tool=''
 if(object==='wind'){
   tool=stroke('M0 20V-39',oak,5)
   for(let j=0;j<4;j++)tool+=g(0,-35,path('M0 0L-4-27L18-20Q18-5 0 0',[clay,yolk,sea,paper][j])+path('M0 0L-4-27L8-13',j%2?sun:'#f68446'),1,j*90)
   tool+=dot(0,-35,6,oak)+dot(0,-35,3,sun)
 }else if(object==='hammer'){
   tool=stroke('M0 19V-40',oak,10)+stroke('M-2 16V-29','#cd7946',4)+block(-25,-53,53,23,5,bark)+block(-25,-54,53,19,4,'#c77941')+block(-25,-54,9,20,3,sun)+block(20,-54,8,20,3,sun)
 }else if(object==='timber'){
   for(let j=0;j<3;j++)tool+=block(-32,-30+13*j,65,12,3,j===1?'#b66236':'#e89a59')+stroke('M-25 '+(-26+j*13)+'h28',sun,2)
   tool+=stroke('M-15-30V9M15-30V9',bark,6)
 }else if(object==='lamp'){
   tool=stroke('M-15-44Q-16-81 0-70Q15-72 15-44',oak,4)+block(-20,-43,40,40,10,clay)+block(-13,-42,26,34,5,yolk)+el(0,-23,8,11,'#fff5ad')+block(-25,-50,50,9,4,oak)+block(-23,-7,46,8,4,oak)+block(-6,0,12,22,4,oak)+star(33,-44,9)+star(-26,-54,5)
 }else if(object==='cart'||object==='emptyCart'){
   tool=stroke('M-34-6H48',oak,6)+block(-33,-33,67,29,4,bark)+block(-30,-29,61,22,3,'#b85327')+block(-36,-36,72,7,3,'#f39648')
   if(object==='cart')for(let j of [-1,0,1])tool+=g(19*j,-34,path('M-10 0Q-10-15-4-16L-7-23H7L4-16Q11-15 10 0',yolk)+stroke('M-5-16H5',oak,3))
   tool+=dot(0,-2,13,bark)+dot(0,-2,9,'#cf8849')+dot(0,-2,4,paper)
 }else if(object==='wheel'||object==='rescue'){
   tool=dot(0,-18,30,bark)+dot(0,-18,25,object==='rescue'?clay:'#e9a452')+dot(0,-18,18,ink)
   if(object==='rescue')for(let j=0;j<4;j++)tool+=g(0,-18,block(-4,-26,9,9,1,paper),1,j*90)
   else tool+=stroke('M-18-18h36M0-36V0M-13-31l26 26m0-26-26 26',oak,4)+dot(0,-18,7,sun)+dot(0,-18,3,bark)
 }else if(object==='flowers'){
   tool=path('M0 18L-26-25 22-18',sun)+stroke('M-16-44L0 2 16-36M0-48V1',ink,3)+floret(0,-48,1.44)+floret(-16,-33,1.29)+floret(14,-31,1.22)+stroke('M-8-2L6-4',clay,6)
 }else if(object==='grain'||object==='seed'){
   for(const i of [-1,1,0])tool+=stalk(i*2,14,1.06,i*18)
   tool+=stroke('M-8 0L6-2',clay,6)
 }else{
   const bowl=object==='water'||object==='bowl'
   tool=path('M-33-22Q-29 18 0 12Q27 15 33-22Z',bowl?'#b8572d':'#438e98')+el(0,-22,34,12,bowl?'#efa670':sea)+el(0,-22,30,9,paper)
   if(object==='water')tool+=el(0,-21,27,7,'#42b9be')+el(-10,-23,9,2,'#c1f6ed')
   if(object==='meal')tool+=el(0,-27,20,14,'#e89c36')+stroke('M-9-36l5 8M2-37l5 8',paper,4)
 }
 const side=['wind','hammer','lamp','flowers','seed','grain'].includes(object)
 person+=stroke(side?'M132 115l-11 13 19 7M187 112l14 10 11-12':'M131 111l12 17 32 2M190 112l21 16 17-2',coat,18)
 person+=g(side?213:207,side?113:119,tool,.9,side&&object!=='lamp'?14:0)
 person+=side?el(212,117,9,8,'#ffc284')+el(140,133,8,7,'#ffc284'):el(182,124,9,8,'#ffc284')+el(230,124,9,8,'#ffc284')
 return '<svg viewBox="0 0 336 149" aria-hidden="true">'+skyWash+'<g clip-path="url(#windowHills)">'+back+person+'</g></svg>'
}
