(()=>{
    // Capture only. Use Chrome's software sink for a monotonic recording
    // clock, without changing the game's master, effects, or sample data.
    const Native=window.AudioContext
    window.AudioContext=class extends Native {
      // Keep this recording on the isolated software output. Ordinary
      // default-output selection is verified separately by front.mjs.
      async setSinkId(id) {
        if(id!=='')throw Error('Unexpected recording output')
      }
      constructor(options) {
        super({...options,sampleRate:48000,sinkId:{type:'none'},latencyHint:'playback'})
      }
    }
    const connect=AudioNode.prototype.connect
    AudioNode.prototype.connect=function(dest,...args){
      const value=connect.call(this,dest,...args)
      if(window.finishTrack||!(this instanceof DynamicsCompressorNode)||dest!==this.context.destination)return value
      const ctx=this.context
      const sampleRate=ctx.sampleRate,blocks=[],times=[];let details=[],counter={checked:0,errors:0}
      let missed=0,first=-1,end=-1
      // Capture exactly one interleaved stereo block every 4096 sample frames.
      // Tap output stays silent. The recorder only copies input zero.
      const code=`
      class Print extends AudioWorkletProcessor{
        constructor(){super();this.data=new Float32Array(8192);this.used=0;this.gaps=0;this.tail=-1;this.issues=[];this.seq=-1;this.epoch=-1;this.zeros=new Float32Array(128);this.count={silent:[],checked:0,errors:0,bad:[],stampMax:0,stampLast:0}}
        process(inputs){
          const tick=inputs[1][0]
          if(!tick||this.seq<0&&tick[0]===0&&tick[1]===0)return true
          // The game stops its sources in the journal. A bus without
          // channels contributes zero, while input 1 still clocks each
          // actual quantum. Log those ranges and verify them in reel.mjs.
          const left=inputs[0][0]||this.zeros,right=inputs[0][1]||left
          if(!inputs[0].length){
            const gaps=this.count.silent,n=this.count.checked
            if(gaps.length&&gaps[gaps.length-1][1]===n)gaps[gaps.length-1][1]+=tick.length
            else gaps.push([n,n+tick.length])
          }
          if(this.epoch<0)this.epoch=currentFrame
          this.count.stampLast=currentFrame-this.epoch-this.count.checked
          this.count.stampMax=Math.max(this.count.stampMax,Math.abs(this.count.stampLast))
          if(this.tail>=0&&currentFrame!==this.tail){this.gaps++;this.issues.push([this.tail,currentFrame])}
          this.tail=currentFrame+left.length
          for(let j=0;j<left.length;j++){
            // An independent 24-bit position stamp travels through a separate,
            // never audible input. It cannot be mixed into either PCM channel.
            const pos=tick[j]*16777216+8388608
            if(!Number.isInteger(pos)||this.seq>=0&&pos!==this.seq){
              if(this.count.errors<12)this.count.bad.push([currentFrame+j,this.seq,pos])
              this.count.errors++
            }
            this.seq=(pos+1)%16777216
            this.count.checked++
            if(!this.used)this.start=currentFrame+j
            this.data[this.used++]=left[j];this.data[this.used++]=right[j]
            if(this.used===8192){
              this.port.postMessage([this.start,this.gaps,this.data,this.issues,this.count],[this.data.buffer])
              this.used=0;this.data=new Float32Array(8192)
            }
          }
          return true
        }
      }
      registerProcessor('print-bus',Print)`
      const url='data:application/javascript;base64,'+btoa(code)
      const ready=ctx.audioWorklet.addModule(url).then(()=>{
        const tap=new AudioWorkletNode(ctx,'print-bus',{numberOfInputs:2,numberOfOutputs:1,outputChannelCount:[2]})
        const stamp=ctx.createBuffer(1,16777216,ctx.sampleRate)
        const a=stamp.getChannelData(0)
        for(let i=0;i<a.length;i++)a[i]=(i-8388608)/16777216
        const marker=ctx.createBufferSource()
        marker.buffer=stamp
        marker.loop=true
        connect.call(marker,tap,0,1)
        marker.start()
        tap.port.onmessage=({data:[frame,gaps,data,issues,count]})=>{
          counter=count
          details=issues
          if(first<0)first=frame
          if(end!==-1&&frame!==end)missed++
          missed=Math.max(missed,gaps)
          end=frame+data.length/2
          blocks.push(data)
          times.push(Date.now()-ctx.currentTime*1000)
        }
        connect.call(this,tap)
        connect.call(tap,ctx.destination)
        return tap
      })
      window.finishTrack=async()=>{
        const tap=await ready
        tap.disconnect()
        const chunks=[]
        for(const data of blocks){
          if(!data.every(Number.isFinite))throw Error('Invalid samples')
          chunks.push(String.fromCharCode(...new Uint8Array(data.buffer,0,16384)))
          chunks.push(String.fromCharCode(...new Uint8Array(data.buffer,16384)))
        }
        if(!times.length||end-first!==blocks.length*4096)throw Error('Incomplete mix capture '+JSON.stringify({first,end,blocks:blocks.length,missed,details:details.slice(0,12)}))
        const mid=a=>a.sort((a,b)=>a-b)[Math.floor(a.length/2)]
        const at=Math.round(mid(times.slice())+first*1000/sampleRate)
        const driftMs=+(mid(times.slice(-20))-mid(times.slice(0,20))).toFixed(1)
        return {at,sampleRate,first,end,counter,sink:ctx.sinkId?.type,baseLatency:ctx.baseLatency,outputLatency:ctx.outputLatency,driftMs,blocks:blocks.length,timestampDiscontinuities:missed,details,encoded:btoa(chunks.join(''))}
      }
      return value
    }
  })()
