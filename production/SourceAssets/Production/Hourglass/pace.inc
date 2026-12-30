// Keep the two decisions on distinct DOM targets. A press that began on
 // “原速看” must never become consent to speed up when the next frame is late.
 let resume,status,heldBack=false
 function mountReturn(){
   resume=document.createElement('button')
   resume.id='paceResume';resume.type='button';resume.hidden=true
   resume.innerHTML='<span></span><strong>再快进</strong>'
   status=document.createElement('span')
   status.className='paceNotice'
   status.setAttribute('role','status')
   status.setAttribute('aria-atomic','true')
   card.append(resume,status)
   resume.onkeydown=pace.onkeydown
   resume.onclick=()=>{
     if(!heldBack||resume.hidden||card.hidden||button.hidden||!canReturn(scene)){
       cancel();return
     }
     const key=document.activeElement===resume
     cancel()
     active=true;shown=''
     speed(performance.now())
     showTime()
     if(key)pace.focus({preventScroll:true})
   }
 }
 function canReturn(n){
   return n&&n===scene&&!document.hidden&&document.hasFocus()&&
     !document.body.classList.contains('still')&&!document.getElementById('note').open&&
     mode&&mode===route(n)&&safe(n,mode)&&!!work(n)
 }
 function afterGap(){
   const hadSpeed=active
   const focus=document.activeElement===pace
   reset()
   if(!resume||!canReturn(scene))return
   const text=hadSpeed?'已回原速':'保持原速'
   resume.firstElementChild.textContent=text
   resume.lastElementChild.textContent=hadSpeed?'再快进':'快进'
   resume.setAttribute('aria-label',text+'，点击以三倍速度继续')
   resume.title='村民还在忙，点此继续三倍快进'
   heldBack=true;resume.hidden=false
   status.textContent=text+'，村民仍在工作。需要时可以再快进。'
   if(focus)button.focus({preventScroll:true})
 }
 function clearReturn(){
   if(!heldBack)return
   heldBack=false;resume.hidden=true;status.textContent=''
 }
