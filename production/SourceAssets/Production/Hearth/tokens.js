// Fixed, visual-only marks. The live prayer / work owns the text, action and lifetime.
const teal='#175951',cream='#fff2c9',gold='#ffc35e',leaf='#bede83',water='#8fe2ee',red='#ed7651'
const path=(d,c=cream)=>'<path d="'+d+'" fill="'+c+'"/>'
const line=(d,c=cream,w=1.8)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'"/>'
const dot=(cx,cy,r,c=gold)=>'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+c+'"/>'
const bowl=path('M6 19Q17 22 28 19Q25 27 17 27T6 19',cream)+line('M7 21Q17 25 27 21','#67afe4',1.4)
const drops=line('M11 12L9 16M17 12L15 16M23 12L21 16',water,2.2)
const lamp=lit=>line('M13 12C12 4 22 4 21 12M17 24V27')+path('M11 14L23 14L24 22L10 22Z',lit?gold:'#b7b0a3')+line('M10 12H24M10 24H24',cream,2.1)+(lit?path('M17 14Q23 21 17 22Q12 21 17 14','#fff6be'):line('M14 18H20',teal))
const letter=path('M6 11H28V24H6Z')+line('M6 11L17 19L28 11M6 24L14 17M28 24L20 17',teal,1.4)+dot(17,18,2.7,red)
const marks={
 dish:bowl+line('M7 19C7 15 27 15 27 19M17 7V11M9 10L11 13M25 10L23 13',gold),
 sprout:line('M17 23Q18 14 13 11',cream)+path('M16 16Q7 17 6 9Q16 8 16 16',leaf)+path('M18 17Q17 7 28 7Q28 17 18 17',leaf)+bowl,
 wilt:line('M16 26Q13 7 22 13',leaf)+path('M20 12Q29 11 26 21Q21 20 20 12M15 21Q7 21 7 14Q15 14 15 21',leaf)+dot(22,24,1.8,water),
 water:bowl+path('M17 4C16 8 12 10 12 14A5 5 0 0 0 22 14Q22 11 17 4',water)+dot(15,14,1.6,cream),
 rain:drops+path('M7 11C6 7 11 6 13 7C15 3 21 4 22 8Q28 6 27 11Z',cream)+bowl,
 wheel:dot(17,17,11,cream)+dot(17,17,8.6,teal)+line('M17 8V26M8 17H26M11 11L23 23M11 23L23 11',gold)+dot(17,17,3.7,cream)+dot(17,17,1.7,red),
 cart:line('M6 11L9 12L12 21H26')+path('M10 12H28L25 19H12Z',gold)+line('M17 14V17M22 14V17',teal,1.2)+dot(14,24,2.5,cream)+dot(24,24,2.5,cream),
 lamp:lamp(true),dark:lamp(false),letter,
 crop:line('M16 27V11',cream)+path('M16 13Q11 9 16 5Q21 9 16 13M15 19Q8 19 8 12Q15 12 15 19M17 19Q17 12 24 12Q24 19 17 19M15 25Q8 25 8 19Q15 19 15 25M17 25Q17 19 24 19Q24 25 17 25',gold),
 house:path('M9 16L17 9L25 16V26H9Z')+path('M5 16L17 6L29 16L27 18L17 10L7 18Z',gold)+path('M14 26V21A3 3 0 0 1 20 21V26',teal),
 sun:dot(17,17,6.5)+line('M17 5V8M17 26V29M5 17H8M26 17H29M8 8L11 11M23 23L26 26M8 26L11 23M23 11L26 8',cream),
 biscuit:bowl+dot(17,13,7,gold)+dot(15,11,1.5,'#71351d')+dot(19.5,13,1.3,'#71351d')+dot(16,16,1.4,'#71351d')
}
const jobs={serving:'biscuit',feast:'biscuit',snap:'letter',invite:'letter',crop:'crop',water:'water',crossing:'cart',carrier:'cart',dock:'cart',sunmark:'sun',shadow:'dark',kindle:'lamp',lanterns:'lamp',timber:'house',gate:'house'}
export function cueArt(button,action,s){
 const kind=action==='wish'?['dish','dish','sprout','wilt','water',s.runtime.closed||s.hazard.joint&&!s.hazard.roadResolved?'rain':'wheel','dark','house','rain'][s.prayer]:jobs[action]
 const mark=kind||'dish'
 if(button.dataset.mark===mark)return
 button.dataset.mark=mark
 button.querySelector('svg').innerHTML=dot(17,17,16,teal)+'<g stroke-linecap="round" stroke-linejoin="round">'+marks[mark]+'</g>'
}

