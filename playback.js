// Advance continuously. Gestures adjust tempo without jumping across chapters.
export const duration=9000
export function filmClock(){
 let elapsed=0,last=null,rate=1,target=1
 return {
  reset(){elapsed=0;last=null;rate=target=1},
  hold(){last=null},
  get rate(){return rate},
  pace(speed){
   if(!Number.isFinite(speed))return
   target=.78+.47*Math.min(1,Math.max(0,(speed-.12)/1.98))
  },
  tick(now){
   if(last!==null){
    const dt=Math.min(125,Math.max(0,now-last))
    rate+=(target-rate)*(1-Math.exp(-dt/220))
    elapsed+=dt*rate
   }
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
 const score=active=>hero.dispatchEvent(new CustomEvent('score',{detail:{time,active,rate:clock.rate*2}}))
 function finish(done=true){
  clearTimeout(timeout)
  if(!playing)return
  const refocus=transport.contains(document.activeElement)
  playing=paused=false;score(false)
  root.classList.remove('playingRitual')
  if(done)hero.dataset.filmComplete='true'
  transport.hidden=true
  controls.forEach(el=>el.inert=false)
  play.textContent=done?'Replay blend':'Scroll to blend'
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
 const blocked=()=>document.querySelector('dialog[open],#houseLinks.expanded')||document.hidden
 const canStart=()=>root.classList.contains("assembly")&&armed&&!playing&&!reduced.matches&&scrollY<=2&&!blocked()&&(window.visualViewport?.scale||1)<=1.01
 function trigger(e,speed){
  if(e.defaultPrevented||paused||blocked()||(!playing&&!canStart()))return
  if(e.cancelable)e.preventDefault()
  if(!playing)start()
  clock.pace(speed)
 }
 play.onclick=start
 pause.onclick=()=>{paused=!paused;clock.hold();score(!paused&&ready);pause.textContent=paused?'Resume':'Pause'}
 skip.onclick=()=>finish()
 let wheelTime=-Infinity,peak=0,previousY=0,previousTime=0
 window.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey||e.deltaY<=Math.abs(e.deltaX))return
  const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
  const gap=e.timeStamp-wheelTime
  wheelTime=e.timeStamp
  // Ignore the decaying tail of trackpad momentum.
  if(gap>150)peak=0
  if(delta<peak*.48)return
  peak=Math.max(delta,peak*.9)
  trigger(e,delta/(gap>150?48:Math.max(12,Math.min(55,gap))))
 },{passive:false})
 window.addEventListener('touchstart',e=>{
  startY=previousY=e.touches[0].clientY
  previousTime=e.timeStamp
  startX=e.touches[0].clientX
 },{passive:true})
 window.addEventListener('touchmove',e=>{
  if(e.touches.length!==1||(!playing&&!canStart()))return
  const {clientY:y,clientX:x}=e.touches[0]
  const dy=previousY-y,dt=e.timeStamp-previousTime
  if(startY-y>8&&startY-y>Math.abs(startX-x)&&dy>0){
   trigger(e,dy/Math.max(12,dt))
   previousY=y;previousTime=e.timeStamp
  }else if(dy<0){previousY=y;previousTime=e.timeStamp}
 },{passive:false})
 // Vertical mouse drags control pace. Horizontal drags still rotate the glass.
 let drag=null
 hero.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button===0&&e.target.id==='stage')
   drag={x:e.clientX,y:e.clientY,t:e.timeStamp}
 })
 window.addEventListener('pointermove',e=>{
  if(!drag||!(e.buttons&1))return
  const dy=drag.y-e.clientY
  if(dy>10&&dy>Math.abs(e.clientX-drag.x)){
   window.turned=true
   trigger(e,dy/Math.max(12,e.timeStamp-drag.t))
   drag={x:e.clientX,y:e.clientY,t:e.timeStamp}
  }
 })
 for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,()=>{drag=null})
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
   passed=false;armed=true;play.textContent='Scroll to blend'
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
   time=value*18
   if(value===1)finish()
   else score(true)
   return value
  }
 }
}
