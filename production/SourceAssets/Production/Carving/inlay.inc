function carvingPrint(water){
 const gold="#f9bd4e",porcelain="#fff1cb"
 let art='<svg viewBox="0 0 352 168" aria-hidden="true"><rect x="9" y="8" width="334" height="152" rx="21" fill="#813e28"/><rect x="17" y="16" width="318" height="136" rx="15" fill="'+(water?'#21565e':'#172c4a')+'" stroke="#ffbc59" stroke-width="4"/>'
 function stroke(d,c,w){art+='<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/>'}
 function fill(d,c){art+='<path d="'+d+'" fill="'+c+'"/>'}
 function ellipse(x,y,rx,ry,c){art+='<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>'}
 fill('M19 115Q70 92 126 113T238 110T333 101V134Q333 150 317 150H34Q19 150 19 134Z','#33756a')
 for(let x of [30,322])for(let y of [30,137])ellipse(x,y,4,4,gold)
 for(let [x,y]of [[56,51],[134,55],[212,45],[275,33],[150,118]])fill('M'+x+' '+y+'l-2 -7 -2 7 -7 2 7 2 2 8 2 -8 7 -2Z',porcelain)
 ellipse(92,51,13,13,gold);stroke('M68 58H116M78 64H107',porcelain,3)
 ellipse(91,76,38,9,porcelain);ellipse(91,76,31,6,'#297aa0');ellipse(91,76,23,3,porcelain)
 ellipse(91,113,20,16,'#ffb966')
 stroke('M75 110L70 99M85 110L82 94M95 110V93M105 110L109 98M104 117L119 110','#ffb966',8)
 stroke('M79 130H103',gold,7)
 if(water){
  fill('M143 48L181 63L194 76L181 100L145 86Z',porcelain)
  stroke('M147 60L180 74M145 75L176 87','#2076a5',7)
  fill('M201 80Q178 110 202 110Q219 110 201 80Z','#71e1e5')
  for(let x of [235,261,287]){
    let y=x===261?53:69
    stroke('M'+x+' 128V'+y+'M'+x+' 118l-10 -13M'+x+' 118l10 -12','#b9da74',5)
    for(let j=0;j<3;j++)ellipse(x+(j%2?5:-4),y+10*j,6,9,j===0?porcelain:gold)
  }
 }else{
  stroke('M165 33V54',gold,6);ellipse(165,76,10,12,gold);fill('M134 73L153 46H177L197 73Z','#b1dacc')
  stroke('M128 137Q251 122 272 96',gold,5)
  for(let j=0;j<3;j++){
   const x=221+33*j,y=97-j*12
   stroke('M'+x+' '+y+'v24','#db8c3f',4)
   ellipse(x,y,10,12,porcelain);fill('M'+(x-15)+' '+(y-6)+'l15 -18 15 18Z','#ee7544')
  }
 }
 return art+'</svg>'
}
