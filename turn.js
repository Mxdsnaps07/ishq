export function turnBottle(canvas,model,draw){
 const body=model.body,from=body.rotation.y
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){
  body.rotation.y+=Math.PI/2;draw();return
 }
 if(canvas.dataset.spinning)return
 canvas.dataset.spinning='true'
 let stopped=false
 const stop=()=>{stopped=true}
 canvas.addEventListener('pointerdown',stop)
 canvas.addEventListener('keydown',stop)
 const parent=canvas.parentNode,start=performance.now()
 function frame(time){
  const t=Math.min(1,Math.max(0,(time-start)/1700))
  if(!stopped&&!canvas.hidden&&canvas.parentNode===parent&&canvas.isConnected){
   body.rotation.y=from+Math.PI*2*t*t*(3-2*t)
   draw()
   if(t<1)return requestAnimationFrame(frame)
  }
  canvas.removeEventListener('pointerdown',stop)
  canvas.removeEventListener('keydown',stop)
  delete canvas.dataset.spinning
 }
 requestAnimationFrame(frame)
}
