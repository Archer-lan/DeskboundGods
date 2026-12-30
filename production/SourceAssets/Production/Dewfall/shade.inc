  // A cup moves often. The homes, store and station do not. Keep the
  // uncovered desk AND the last placed cup so a cancelled grab can immediately
  // restore the exact same pixels. The DataTexture itself never changes identity.
  const bare=new Uint8Array(w*h), resting=new Uint8Array(w*h)
  let buildings='', restingAt=''
  function update(s:State) {
    const n=s.night, hand=s.water.held==='cup', c=s.water.cup
    const walls=[...n.homes,n.granary.done>=0?n.granary.pose:null,n.station.done>=0?n.station.pose:null]
      .map(p=>p?p.x+','+p.z+','+p.angle:'-').join('|')
    const key=(hand?'moving':c.x+','+c.z)+'|'+walls
    if(maskFor!==key){
      if(buildings!==walls){
        const probe={...s,on:true,light:{x:0,z:0},water:{...s.water,held:'cup' as const}}
        for(let j=0;j<h;j++)for(let i=0;i<w;i++){
          probe.light.x=(i+.5)/6-LAND.width/2
          probe.light.z=(j+.5)/6-LAND.depth/2
          bare[i+w*j]=lightOnly(probe,probe.light)?255:0
        }
        buildings=walls
        restingAt=''
      }
      if(!hand&&restingAt!==key){
        const point={x:0,z:0}, clear=tableCupTest(c)
        for(let j=0;j<h;j++){
          point.z=(j+.5)/6-LAND.depth/2
          for(let i=0;i<w;i++){
            point.x=(i+.5)/6-LAND.width/2
            const k=i+w*j
            resting[k]=bare[k]&&clear(point)?255:0
          }
        }
        restingAt=key
      }
      data.set(hand?bare:resting)
      coverage.needsUpdate=true
      maskFor=key
    }
