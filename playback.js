// The clock owns playback. Input can start, pause or end it, never scrub it.
export const duration=18000
export function filmClock(){
 let elapsed=0,last=null
 return {
  reset(){elapsed=0;last=null},
  hold(){last=null},
  tick(now){
   if(last!==null)elapsed+=Math.max(0,now-last)
   last=now
   return Math.min(1,elapsed/duration)
  }
 }
}
export function presentation(hero,reduced){
 const root=document.documentElement,clock=filmClock()
 const transport=hero.querySelector('#transport'),pause=transport.querySelector('button'),skip=transport.lastElementChild
 const play=hero.querySelector('.hint'),rail=hero.querySelector('#rail'),copy=hero.querySelector('.copy')
 const controls=[rail,copy,hero.querySelector('#display')]
 let playing=false,paused=false,ready=false,armed=scrollY<=2,passed=false,startY=0,startX=0,timeout
 let time=0
 const score=active=>hero.dispatchEvent(new CustomEvent('score',{detail:{time,active}}))
 function finish(done=true){
  clearTimeout(timeout)
  if(!playing)return
  const refocus=transport.contains(document.activeElement)
  playing=paused=false;score(false)
  root.classList.remove('playingRitual')
  if(done)hero.dataset.filmComplete='true'
  transport.hidden=true
  controls.forEach(el=>el.inert=false)
  play.textContent=done?'Replay blend  ·  18s':'Scroll to blend  ·  18s'
  if(refocus)play.focus({preventScroll:true})
 }
 function start(){
  if(playing||reduced.matches||!root.classList.contains("assembly"))return
  delete hero.dataset.filmComplete
  clock.reset();playing=true;armed=paused=false
  time=0;score(ready)
  pause.textContent='Pause'
  transport.hidden=false
  root.classList.add('playingRitual')
  if(hero.contains(document.activeElement))pause.focus({preventScroll:true})
  controls.forEach(el=>el.inert=true)
  if(scrollY!==0)window.scrollTo({top:0,behavior:'instant'})
  if(!ready)timeout=setTimeout(()=>finish(false),5000)
 }
 const blocked=()=>document.querySelector('dialog[open],#mast nav.open')||document.hidden
 const canStart=()=>root.classList.contains("assembly")&&armed&&!playing&&!reduced.matches&&scrollY<=2&&!blocked()&&(window.visualViewport?.scale||1)<=1.01
 function trigger(e){
  if(e.defaultPrevented||!canStart())return
  if(e.cancelable)e.preventDefault()
  start()
 }
 play.onclick=start
 pause.onclick=()=>{paused=!paused;clock.hold();score(!paused&&ready);pause.textContent=paused?'Resume':'Pause'}
 skip.onclick=()=>finish()
 window.addEventListener('wheel',e=>{
  if(!e.ctrlKey&&!e.metaKey&&e.deltaY>0&&e.deltaY>Math.abs(e.deltaX))trigger(e)
 },{passive:false})
 window.addEventListener('touchstart',e=>{
  startY=e.touches[0].clientY;startX=e.touches[0].clientX
 },{passive:true})
 window.addEventListener('touchmove',e=>{
  if(e.touches.length!==1||!canStart())return
  const dy=startY-e.touches[0].clientY
  if(dy>4&&dy>Math.abs(startX-e.touches[0].clientX))trigger(e)
 },{passive:false})
 window.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||blocked())return
  if(playing&&e.key==='Escape'){finish();return}
  if(e.target.closest('input,textarea,select,button,a,[contenteditable],[role=button]'))return
  if(['ArrowDown','PageDown',' '].includes(e.key))trigger(e)
 })
 window.addEventListener('scroll',()=>{
  if(playing){
   if(scrollY>2)finish()
   return
  }
  if(scrollY>Math.min(120,innerHeight*.2))passed=true
  if(scrollY<=2&&passed){
   passed=false;armed=true;play.textContent='Scroll to blend  ·  18s'
  }else if(scrollY>2)armed=false
 },{passive:true})
 window.addEventListener('pagehide',()=>finish())
 window.addEventListener('hashchange',()=>finish())
 document.addEventListener('visibilitychange',()=>clock.hold())
 document.addEventListener('focusin',e=>{if(playing&&!hero.contains(e.target)&&!e.target.closest('#mast,dialog,#listen'))finish()})
 reduced.addEventListener('change',()=>finish())
 return {
  ready(){ready=true;clearTimeout(timeout)},
  stop:finish,
  get active(){return playing},
  get paused(){return paused},
  hold(){clock.hold();if(playing)score(false)},
  progress(now){
   if(!playing)return 0
   if(blocked()||paused){clock.hold();return clock.tick(now)}
   const value=clock.tick(now)
   time=value*duration/1000
   if(value===1)finish()
   else score(true)
   return value
  }
 }
}
