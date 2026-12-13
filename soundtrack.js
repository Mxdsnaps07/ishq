// The picture is the master clock, even on a slow phone.
const video=document.querySelector('video')
const intro=document.querySelector('#hero')
const name=video?['fajr','zuhr','asr','maghrib','isha'][window.scent]:'ritual'
const track=document.createElement('audio')
track.id='score'
track.preload='auto'
track.src='assets/'+name+'.mp3'
document.body.append(track)
const control=document.createElement('button')
control.type='button'
control.id='listen'
control.innerHTML='<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M2 8v4M6 5v10M10 2v16M14 6v8M18 8v4"/></svg><span></span>'
;(intro||document.body).append(control)
let enabled=true,blocked=false,running=false,at=0,attempt=0,buffering=false
try{enabled=localStorage.getItem('ishq-score')!=='off'}catch{}
const canPreview=()=>intro&&!document.documentElement.classList.contains('playingRitual')&&!matchMedia('(prefers-reduced-motion: reduce)').matches
function render(){
 if(canPreview()&&enabled){
  control.removeAttribute('aria-pressed')
  control.setAttribute('aria-label','Play intro with sound')
  control.lastChild.textContent='Play with sound'
  return
 }
 const on=enabled&&!blocked
 control.setAttribute('aria-pressed',String(on))
 control.setAttribute('aria-label',on?'Mute soundtrack':'Enable soundtrack')
 control.lastChild.textContent=on?'Sound on':blocked?'Tap for sound':'Sound off'
}
function stop(){
 ++attempt
 track.pause()
}
function align(){
 if(track.readyState&&!track.seeking&&Math.abs(track.currentTime-at)>.21&&at<track.duration)track.currentTime=at
}
function play(){
 if(!running||document.hidden||!enabled||blocked||!track.paused)return
 if(track.ended&&at>=track.duration-.1)return
 align()
 const id=++attempt
 track.play().catch(err=>{
  if(id!==attempt||err.name==='AbortError')return
  blocked=true
  render()
 })
}
function sync(t,active){
 at=t
 if(active!==running){
  running=active;render()
  if(active)play()
  else stop()
 }
 if(running&&!track.paused)align()
}
track.addEventListener('playing',align)
control.onclick=()=>{
 enabled=canPreview()||blocked||!enabled
 blocked=false
 try{localStorage.setItem('ishq-score',enabled?'on':'off')}catch{}
 render()
 if(!enabled){stop();return}
 if(canPreview())intro.querySelector('.hint').click()
 if(video&&video.ended)document.querySelector('#replay').click()
 play()
}
function unlock(e){
 if(control.contains(e.target)||!enabled)return
 if(blocked){blocked=false;render();play()}
}
for(const event of ['click','keydown','touchend'])document.addEventListener(event,unlock,true)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else{if(video)at=video.currentTime;play()}})
window.addEventListener('pagehide',()=>{running=false;stop()})
render()
if(video){
 const follow=()=>sync(video.currentTime,!video.paused&&!video.ended&&!buffering&&!video.seeking&&video.readyState>=2)
 for(const event of ['pause','ended','seeking','seeked','timeupdate','loadeddata','ratechange'])video.addEventListener(event,follow)
 video.addEventListener('waiting',()=>{buffering=true;follow()})
 video.addEventListener('playing',()=>{buffering=false;follow()})
 follow()
}else{
 intro.addEventListener('score',e=>sync(e.detail.time,e.detail.active))
 new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['class']})
}
