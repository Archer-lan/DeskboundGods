// Paint the dish and lettering before the soft lights and animated layers.
// On desktop file: URLs the real loader can finish before a second callback.
{
 const stage=document.getElementById('boot')
 const rise=()=>stage.removeAttribute('data-blue')
 requestAnimationFrame(()=>setTimeout(rise,165))
 document.addEventListener('visibilitychange',rise,{once:true})
}
