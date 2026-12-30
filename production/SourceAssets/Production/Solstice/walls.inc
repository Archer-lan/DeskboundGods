   // Four separate panels. World y=0 meets the top of the dado at paper y=35.
   // Never consume the seeded stream used by the wood, city and garden.
   c.save()
   c.beginPath();c.rect(-40,0,80,48);c.clip()
   c.lineCap='round';c.lineJoin='round'
   const gold='#eab362',dark='#422334',cream='#ffecc5',sky='#22364f',red='#d6543b',pine='#337369',mint='#8bb79a',rose='#ee9b7c'
   const wings=i%2===1
   function shape(fill,points,width=0,close=false){
    c.beginPath()
    for(let n=0;n<points.length;n+=2)c.lineTo(points[n],points[n+1])
    if(close)c.closePath()
    if(width){c.lineWidth=width;c.strokeStyle=fill;c.stroke()}
    else{c.fillStyle=fill;c.fill()}
   }
   function arc(x,y,r,line,width,start=0,end=tau){
    c.beginPath();c.arc(x,y,r,start,end)
    c.strokeStyle=line;c.lineWidth=width;c.stroke()
   }
   function wash(x,y,w,h,rgba){
    c.save();c.translate(x,y);c.scale(w,h)
    let g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,rgba);g.addColorStop(1,rgba.slice(0,7)+'00')
    rect(g,0,0,2,2)
    c.restore()
   }
   function flower(x,y,r,col){
    for(let k=0;k<5;k++){
     let a=k*tau/5
     oval(col,x+r*cos(a)*.64,y+r*sin(a)*.64,r*.51,r*.39,a)
    }
    oval('#fdd174',x,y,r*.4,r*.4)
   }
   function bird(x,y,r){
    shape(cream,[x-r,y-.21*r,x-r*.63,y-.37*r,x,y,x+.62*r,y-.59*r,x+r,y-.64*r,x+.64*r,y-.4*r,x,y+.25*r,x-r*.52,y-.15*r])
   }
   function blossom(x,y,s){
    c.save();c.translate(x,y);c.scale(s,1)
    const branch=[]
    for(let k=0;k<12;k++){
     const h=k*.62,v=h*h*.089-.55*h
     branch.push(h,v)
     if(k===0)continue
     const t=k%2?1:-1
     oval(k%3?pine:mint,h,v-.53*t,.87,.32,-t*.73+.13*h)
     if(k%3===0)flower(h,v,.55,k===6?cream:red)
    }
    shape('#a8b26d',branch,.117)
    c.restore()
   }
   // The painter's sunrise in a circular marquetry frame.
   if(i===1){
    c.save();c.translate(0,24.47)
    wash(.4,1.4,15,12,'#2b1126bd')
    oval(dark,0,.44,11.17,10.11)
    oval('#a85c37',0,0,11,10.18)
    c.scale(1,.92)
    arc(0,0,10.69,gold,.32)
    oval(sky,0,0,10.24,10.24)
    for(let k=0;k<32;k++){
      let a=tau*k/32
      star(k%4?gold:cream,9.46*cos(a),9.46*sin(a),k%4?.23:.57,a)
    }
    arc(0,0,8.7,gold,.14)
    c.save();c.beginPath();c.arc(0,0,8.54,0,tau);c.clip()
    for(let k=0;k<24;k++){
      let a=tau*k/24
      shape(['#255665','#388484','#36777c','#305e74'][k%4],[0,1,11*cos(a),11*sin(a)+1,11*cos(a+.275),11*sin(a+.275)+1])
    }
    c.translate(0,1.1)
    for(let k=0;k<16;k++){
      let a=k*tau/16,l=k%2?5.36:7.18
      c.save();c.rotate(a)
      shape('#f6bf53',[2.8,-.72,l,0,2.8,.72])
      shape('#ffe699',[2.8,-.72,l,0,2.8,.03]);c.restore()
    }
    oval('#a73a27',0,0,3.6,3.6)
    oval('#ffc665',0,0,3.26,3.26)
    oval('#ffe7a2',0,0,2.67,2.67)
    arc(0,0,2.4,cream,.09)
    for(let s of [-1,1]){
      arc(.98*s,-.11,.46,'#89402f',.14,.18,2.97)
      oval('#f79b68',1.46*s,.64,.35,.23)
    }
    arc(0,.62,.48,'#89402f',.13,.69,2.44)
    for(let s of [-1,1]){
     c.save();c.scale(s,1)
     shape('#2b3f51',[.22,6.2,5.92,1.47,9,4.8,9,9,0,9])
     shape('#6b9990',[1,6,5.92,1.47,5.14,5.44])
     shape(cream,[4.18,3.08,5.92,1.47,7.98,3.69,6.14,2.8,5.45,3.34,5.14,2.87])
     c.restore()
    }
    oval('#165561',0,7.54,11,2.55)
    for(let n=0;n<5;n++)rect(gold,n%2?.28:-.43,5.33+.46*n,3.6-.52*n,.16,.08)
    bird(-5.84,-2,.94);bird(4.35,-4.51,.72);bird(5.8,-3.66,.52)
    c.restore();c.restore()
   }
   // A pointed woven hanging above the needlework. The velvet field has
   // parallel warp lines, a hand-stitched hem and a tassel on every point.
   if(i===3){
    const outline=[-10,13.14,10,13.14,10,31.6,6.9,33,4.3,32.17,0,34.18,-4.3,32.17,-6.9,33,-10,31.6]
    c.save();c.translate(.55,.84);shape('#341a29aa',outline);c.restore()
    rect(dark,0,12.25,23.8,.9,.4);rect(gold,0,12.05,23.9,.42,.23)
    for(let n=-3;n<=3;n++)rect(n%2?pine:'#8fb192',n*3,13.24,1.27,2.83,.41)
    for(let s of [-1,1])oval(gold,s*12.23,12.02,.77,.77)
    shape('#154552',outline)
    shape('#32807b',[-9.6,14.21,-6.14,14.21,-6.14,32.55,-9.6,31.44])
    shape('#32807b',[9.6,14.21,6.14,14.21,6.14,32.55,9.6,31.44])
    shape(gold,outline,.41,true)
    rect('#24344f',0,23.44,16.64,16,6.3)
    c.save();c.setLineDash([.34,.31])
    rect(cream,0,23.44,16.62,16,6.3,.113)
    shape('#ffca82',[-9.56,30.98,-6.93,32.22,-4.3,31.38,0,33.34,4.3,31.38,6.93,32.22,9.56,30.98],.16)
    c.restore()
    for(let n of [-1,0,1]){
     const x=n*6.87,y=n?32.87:34.07
     shape('#944330',[x,y,x-.68,y+1.97,x+.68,y+1.97]);oval('#ecca73',x,y+.43,.35,.4)
    }
    for(let s of [-1,1])for(let j=0;j<4;j++){
     let x=9.12*s,y=16.5+j*4
     star(gold,x,y,.71);oval('#f68c6e',x,y+1.68,.27,.7)
    }
    for(let [x,y,r] of [[-6,19,.6],[1,17,.36],[5.4,20.1,.65],[6.8,23.37,.4],[3.5,18,.26],[-2.7,18,.28],[-6.72,26,.37]])star(cream,x,y,r)
    // Moon cradle and one sleeping rabbit.
    oval('#ffcd68',-.02,23.5,6,6.36)
    oval('#24344f',1.27,22.18,5.71,5.65)
    for(let [x,y,r] of [[.8,20,.33],[4.7,22.1,.6],[2.8,19,.47],[3.47,23,.3]])star('#ffe6a3',x,y,r)
    oval('#dda371',.27,26.48,3.82,1.41)
    oval('#efc598',1.06,25.89,2.58,1.8,.2)
    oval(cream,3.66,25.65,.9,.93)
    for(let [x,y,a] of [[-2.85,22.22,-.29],[-1.43,22.01,.22]]){
     oval(cream,x,y,.78,2.72,a);oval(rose,x,y-.18,.342,1.96,a)
    }
    oval(cream,-1.98,25,2.46,2.16,-.19)
    oval('#f19d7d',-2.19,25.6,.46,.3)
    arc(-1.2,24.65,.48,dark,.181,.26,2.86)
    oval(dark,.27,25.11,.21,.16)
    oval(cream,-.9,26.92,1.24,.55)
    oval(cream,1.4,26.96,1.01,.51)
    star(red,.32,26.67,.74,.8)
    for(let s of [-1,1]){
     c.save();c.translate(s*.76,30.44);c.rotate(-s*.51)
     blossom(0,0,s*.92);c.restore()
    }
    for(let n=-39;n<=39;n++)rect(n%2?'#b9d6d90b':'#14092211',n*.25,22.47,.09,17.31)
   }
   for(let s of [-1,1]){
    if(wings){
      c.save();c.translate((i===1?24:25)*s,26)
      rect('#452835',.28,.29,9.24,11.85,.71)
      rect('#b8723f',0,0,8.88,11.61,.55)
      rect(cream,0,0,8.03,10.81,.31)
      rect(i===1?'#205261':'#872f40',0,0,7.11,9.88,.22)
      c.save();c.setLineDash([.23,.3]);rect(gold,0,0,6.6,9.23,.23,.13);c.restore()
      if(i===3){
       if(s===1){
        for(let n of [1,-1]){
          c.save();c.translate(1.17*n,n*.7+.7);c.scale(n===1?.68:1,n===1?.68:1)
          rect(cream,0,.5,1.48,3.9,.67)
          c.beginPath();c.arc(0,-.4,2.03,Math.PI,2*Math.PI);c.fillStyle='#f27458';c.fill()
          for(let x of [-1,0,1])oval(cream,x,-1.61+x*x*.66,.305,.305)
          c.restore()
        }
       }else{
        oval('#e28b55',0,.1,2.44,2.33)
        for(let k=-2;k<=2;k++){
          arc(-.26,.9,k*.34+2.19,'#ffc294',.137,3.56,5.67)
        }
        for(let k=0;k<4;k++)shape('#a33e37',[-1.89+k*.43,-.92-k*.3,.4+k*.44,2.2-k*.36],.21)
        shape(cream,[-1,-1.67,-1.86,-3.03],.16);shape(cream,[.2,-2.11,1.03,-3.14],.16)
        for(let x of [-1.86,1.03])oval(gold,x,-3.1,.32,.32)
       }
       for(let n of [-1,1])flower(1.65*n,3.01,.52,n<0?rose:cream)
      }else if(s===1){
       oval('#efbb77',0,.05,2.19,3.34,.61);oval('#205261',1.23,.36,.64,.61)
       for(let n=0;n<5;n++){
        const a=2.16+n*.75
        oval([red,gold,cream,pine,sky][n],1.63*cos(a+.4),2.32*sin(a),.5,.5)
       }
       shape('#fae0af',[-1.9,3.19,2.04,-2.61],.19);oval('#ed7b53',2.13,-2.93,.36,.99,.52)
      }else{
       oval('#fcad53',1.54,-1.62,1.04,1.04)
       shape(cream,[-.39,-3,-.39,1,-2.45,1])
       shape(red,[.01,-2.08,.01,1,2.23,1])
       shape('#e3aa56',[-2.3,1.5,2.36,1.5,1.46,2.35,-1.21,2.35])
       for(let x of [-1.5,.45])rect(mint,x,2.91,.99,.18,.09)
      }
      c.restore()
    }
    // Corner posts and hung lanterns, within the moving cutaway walls.
    let edge=wings?33.46:38.38
    rect('#472838',s*edge,23,1.44,46)
    rect('#8e4634',s*(edge-.48),23,.78,46)
    rect('#bc7244',s*(edge-.88),23,.129,46)
    for(let h of [19.4,33.4,37.2,43.74]){
      rect('#512833',s*(edge-.28),h,1.87,.69,.1)
      rect('#eeae56',s*(edge-.28),h-.24,1.9,.12,.06)
    }
    const x=s*(wings?16.45:31),y=30.15
    c.save();c.translate(x,y)
    wash(0,.38,6.22,7.05,'#f293406b')
    for(let n of [-1,1]){
      shape(gold,[.32*n,-5.31,n*1.14,-4.34,n*1.22,-3.97],.116)
      oval(mint,n*1.13,-3.93,.26,.52,-n*.53)
    }
    rect('#402331',0,-7.67,.27,9.3)
    rect(gold,-.06,-7.67,.085,9.3)
    oval(gold,0,-3.08,.63,.59);oval('#7d4836',0,-3.08,.41,.38)
    const frame=[-1.74,-1.45,0,-2.79,1.74,-1.45,1.33,1.64,0,2.5,-1.33,1.64]
    c.save();c.translate(.24,.24);shape('#36162875',frame);c.restore()
    shape(dark,frame);shape(gold,frame,.125,true)
    shape('#975437',[-1.77,-1.37,0,-2.79,1.78,-1.37])
    shape('#de9349',[-1.58,-1.45,0,-2.79,-.61,-1.45])
    shape('#e67e39',[-1.37,-1.28,1.37,-1.28,1.06,1.38,-1.06,1.38])
    shape('#ffda75',[-.8,-1.21,.8,-1.21,.64,1.33,-.64,1.33])
    star('#fffad8',0,.08,.94)
    for(let v of [-1.39,1.47])rect(gold,0,v,v<0?3.8:2.97,.21,.091)
    oval(gold,0,2.57,.24,.29)
    c.restore()
    if(!wings){
      // Additional pennants and a brass fringe over the curtain hems.
      for(let k=0;k<6;k++){
       const h=25.45+.54*cos(k)
       shape('#985034',[(13.67+.87*k)*s,25,(13.76+.87*k)*s,h+.29],.15)
       oval(gold,(13.76+.87*k)*s,h+.4,.2,.32)
      }
      rect('#733834',s*14,34.71,3.73,.54,.2)
      rect(gold,s*14,34.39,3.82,.14,.07)
    }
    // Laurel border just under the framed miniatures.
    c.save()
    c.translate(s*(wings?23.32:25.15),33.3);c.scale(s*.89,.65)
    blossom(0,0,-1);blossom(0,0,1);flower(0,0,.83,i%2?rose:cream)
    c.restore()
   }
   // Veneer inlays in the narrow band visible from the highest camera.
   for(let x=-33;x<39;x+=4){
     rect('#c38942',x,35.11,.44,.44,.08)
     star('#c97d45',x,37.83,.38,.7854)
     rect('#4e2530',x,44.18,2.03,.22,.091)
     rect('#c77843',x,44.35,1.77,.086)
   }
   c.restore()