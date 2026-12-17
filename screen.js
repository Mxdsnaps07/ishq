// Keep the native film and product artwork usable without a graphics driver.
const stage=document.querySelector('#stage'), still=document.querySelector('.still')
function useArtwork(){
 stage.hidden=true
 still.hidden=false
 still.style.display='block'
 window.dispatchEvent(new Event('isha-ready'))
}
stage.addEventListener('webglcontextlost',useArtwork)
if(navigator.deviceMemory<=2||navigator.connection?.saveData)useArtwork()
else import('./studio.js?v=60').catch(useArtwork)
