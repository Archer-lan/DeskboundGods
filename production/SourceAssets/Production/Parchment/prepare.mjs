// Let the title reach the compositor before claiming the GPU for setup.
// Only relevant to a cold, visible HTTP document with an active stream.
export function prioritizeTitle(source){
 const mark='     const script=document.createElement(\'script\')'
 if(!source.includes(mark))throw Error('reader changed')
 return source.replace(mark,`     if(document.readyState==='loading'&&!document.hidden&&/^https?:/.test(location.protocol)&&
        globalThis.PerformanceObserver?.supportedEntryTypes?.includes('paint')&&
        !performance.getEntriesByName('first-contentful-paint').length){
       await new Promise(resolve=>{
         const observer=new PerformanceObserver(list=>{
           if(list.getEntries().some(t=>t.name==='first-contentful-paint'))finish()
         })
         const timer=setTimeout(finish,440)
         function finish(){
           clearTimeout(timer)
           observer.disconnect()
           document.removeEventListener('visibilitychange',finish)
           document.removeEventListener('DOMContentLoaded',finish)
           resolve()
         }
         document.addEventListener('visibilitychange',finish)
         document.addEventListener('DOMContentLoaded',finish)
         try{observer.observe({type:'paint',buffered:true})}catch{finish()}
       })
     }
     if(api.stopped)return
`+mark)
}