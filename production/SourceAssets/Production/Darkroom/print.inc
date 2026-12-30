// A small camera roll. Photographs are sampled after the WebGL draw,
// before compositing any HTML controls. Never put image bytes in a world save.
function sunPaper(owner,pause,open){
 const get=id=>document.getElementById(id)
 const button=document.createElement('button')
 button.id='sunPrints';button.type='button';button.hidden=true
 button.className='quiet'
 const page=document.createElement('section')
 page.hidden=true;page.id='sunBook'
 page.innerHTML='<canvas id="sunSheet" role="img"></canvas><div class="sunControls"><div class="sunTop"><h2>桌边相簿</h2><button class="quiet" data-return>返回手记</button></div><img id="sunFocus" alt=""><div id="sunSelect"></div><p id="sunMsg" role="status"></p><div class="twins"><button id="sunOne" class="quiet">单张保存</button><button id="sunSave">保存整页</button></div></div>'
 get('menu').append(button);get('menu').after(page)
 const sheet=get('sunSheet'),msg=get('sunMsg'),select=get('sunSelect')
 const key=owner.key+'.photos'
 let current=0,photos=[],cached=false,stamp=0
 const update=()=>{
   button.hidden=!photos.length
   button.textContent='翻开桌边相簿　·　'+photos.length+' 张'
 }
 const restore=()=>{
   try{
     const raw=sessionStorage.getItem(key)
     if(raw&&raw.length<=720000){
      const data=JSON.parse(raw)
      if(data.run===owner.run&&Array.isArray(data.photos)&&data.photos.length<=3&&data.photos.every(p=>typeof p.title==='string'&&p.title.length<36&&typeof p.name==='string'&&p.name.length<36&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(p.jpeg))){
       photos=data.photos;cached=true
      }
     }
   }catch{}
   update()
 }
 const persist=()=>{
   cached=false
   if(owner.unavailable)return
   try{
     // Reserve room for the actual game. If a browser limits storage,
     // the player can still download the full strip before closing.
     const raw=JSON.stringify({run:owner.run,photos})
     sessionStorage.removeItem(key)
     let size=raw.length
     for(let i=0;i<sessionStorage.length;i++)size+=(sessionStorage.getItem(sessionStorage.key(i))||'').length
     if(size<1750000&&raw.length<=720000){sessionStorage.setItem(key,raw);cached=true}
   }catch{}
 }
 let developing=null
 function capture(canvas,tag,index){
   if(index<0||index>photos.length||index>2||developing)return Promise.resolve(false)
   const exposure=++stamp
   const shot={name:tag.name,title:tag.title}
   const finish=async()=>{
     try{
       const jpeg=await collectExposure(canvas)
       if(exposure!==stamp||!jpeg?.startsWith('data:image/jpeg;'))return false
       // The previous photo remains valid until the replacement has encoded.
       photos[index]={...shot,jpeg};current=index;persist();update()
       return true
     }catch{return false}
   }
   const task=finish()
   developing=task
   task.then(()=>{if(developing===task)developing=null})
   return task
 }
 function stampArt(ctx,x,y,r){
   ctx.save();ctx.translate(x,y);ctx.rotate(-.2)
   ctx.lineWidth=3;ctx.strokeStyle=ctx.fillStyle='#af4d30'
   for(const d of [r,r-6,r*.36]){
     ctx.beginPath();ctx.arc(0,0,d,0,2*Math.PI);ctx.stroke()
   }
   for(let i=0;i<12;i++){
     ctx.rotate(Math.PI/6);ctx.beginPath();ctx.moveTo(0,r*.48);ctx.lineTo(0,r*.7);ctx.stroke()
   }
   ctx.restore()
 }
 function typeset(target,frames){
   const W=1140,w=970,side=(W-w)*.5
   const rows=frames.map(({img})=>Math.round(w*img.height/img.width))
   const H=265+rows.reduce((s,h)=>s+h+126,0)
   target.width=W;target.height=H
   const t=target.getContext('2d',{alpha:false})
   const text=(s,x,y,font,ink='#583326',wid=W-150)=>{t.fillStyle=ink;t.font=font;t.fillText(s,x,y,wid)}
   const wash=t.createLinearGradient(0,0,W,H)
   wash.addColorStop(0,'#fff6dc');wash.addColorStop(.62,'#f9e8c5');wash.addColorStop(1,'#f4d7a5')
   t.fillStyle=wash;t.fillRect(0,0,W,H)
   t.strokeStyle='#b99059';t.lineWidth=2;t.strokeRect(27,27,W-54,H-54)
   t.strokeStyle='#c9a974';t.strokeRect(34,34,W-68,H-68)
   for(let x=65;x<W-60;x+=21){
     t.fillStyle='#b58143';t.beginPath();t.arc(x,52,2,0,Math.PI*2);t.fill()
   }
   text('空碟   ·   村庄的一天',side,135,'bold 51px KaiTi,STKaiti,serif','#1b514c')
   stampArt(t,982,108,47)
   let y=185
   frames.forEach(({img,name,title},i)=>{
     const h=rows[i]
     t.save();t.shadowColor='#54280c4d';t.shadowBlur=16;t.shadowOffsetY=8;t.fillStyle='#fffcf1'
     t.fillRect(side-15,y-15,w+30,h+92);t.restore()
     t.drawImage(img,side,y,w,h)
     t.fillStyle='#1c5b56';t.beginPath();t.arc(side+28,y+h+40,20,0,Math.PI*2);t.fill()
     t.textAlign='center';text(String(i+1),side+28,y+h+49,'bold 28px Georgia','#fff6e2')
     t.textAlign='left';text(title,side+70,y+h+53,'bold 34px KaiTi,STKaiti,serif','#452b1d',640)
     t.textAlign='right';text(name,W-side-12,y+h+51,'bold 26px Microsoft YaHei UI,sans-serif','#886142',245)
     t.textAlign='left'
     t.save();t.translate(W*.5,y-10);t.rotate((i%2?1:-1)*.048);t.fillStyle='#e7bd72bb';t.fillRect(-81,-15,162,30);t.restore()
     y+=h+126
   })
   text('神明的桌面    /    你的镜头，村里的故事',side,H-54,'bold 24px KaiTi,STKaiti,serif','#805d3a')
 }
 let frames=[]
 function choose(i){
   current=i
   const f=frames[i];get('sunFocus').src=f.jpeg;get('sunFocus').alt=f.title+' · '+f.name
   for(const [k,b] of [...select.children].entries())b.setAttribute('aria-pressed',String(i===k))
   get('sunOne').textContent='保存第 '+(i+1)+' 张'
 }
 function save(all){
   if(!frames.length)return
   try{
     const link=document.createElement('a')
     link.download='空碟-'+(all?'村庄的一天.png':(current+1)+'-'+frames[current].title+'.jpg')
     link.href=all?sheet.toDataURL('image/png'):frames[current].jpeg
     if(!link.href.startsWith('data:image/'))throw Error()
     link.click();msg.textContent='已请求保存。也可在图片上右键另存。'
   }catch{msg.textContent='浏览器未能保存，试试在图片上右键另存。'}
 }
 const show=async()=>{
   if(!photos.length)return
   pause();open()
   get('sunSave').disabled=get('sunOne').disabled=true
   msg.textContent='正在冲印…'
   frames=[];select.replaceChildren();sheet.width=1;sheet.height=1
   get('sunFocus').removeAttribute('src')
   // Pause on the actual click. Never reopen a dismissed book on a late JPEG.
   if(developing)await developing
   if(page.hidden||!photos.length)return
   const epoch=++stamp
   try{
     const loaded=await Promise.all(photos.map(async p=>{const img=new Image();img.src=p.jpeg;await img.decode();return {...p,img}}))
     if(stamp!==epoch)return
     frames=loaded
     typeset(sheet,frames)
     sheet.setAttribute('aria-label',frames.map(p=>p.name+'，'+p.title).join('。'))
     for(const [i,f] of frames.entries()){
       const b=document.createElement('button');b.className='quiet';b.type='button';b.textContent=f.title;b.onclick=()=>choose(i)
       select.append(b)
     }
     choose(current);get('sunSave').disabled=get('sunOne').disabled=false
     msg.textContent=cached?'照片留在这一局里。重开或关页前，记得保存。':'照片只在当前页面，刷新前记得保存。'
   }catch{msg.textContent='这次没有冲印成功。请返回后再试。'}
 }
 button.onclick=show
 get('sunSave').onclick=()=>save(true);get('sunOne').onclick=()=>save(false)
 return {capture,show,restore,items:()=>photos,clear(){
   ++stamp;developing=null;photos=[];frames=[];current=0;update();sheet.width=1;sheet.height=1;select.replaceChildren();get('sunFocus').removeAttribute('src')
   try{sessionStorage.removeItem(key)}catch{}
 }}
}
