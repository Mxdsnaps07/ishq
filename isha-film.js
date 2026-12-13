
window.scent=4;window.motion={p:0,k:0};document.body.classList.add('nightfilm')
const el=s=>document.querySelector(s),v=el('video'),main=el('main'),words=el('#words'),smooth=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x))
function audioState(){el('#mute').textContent=v.muted?'Sound on':'Mute'}
let running=false
function paint(){
 if(!running)return
 const t=v.currentTime,k=smooth((t-4.95)/1.65)
 window.motion={p:0,k};main.style.setProperty('--k',k);main.style.setProperty('--spark',Math.exp(-((t-5.92)**2)/.075))
 words.style.opacity=t<2.55?1-smooth((t-1.6)/.9):smooth((t-2.55)/.7)*(1-smooth((t-4.35)/.72))
 el('#line').textContent=t<2.55?'ISHQ · Parfums':'Incense  /  Oud'
 const h=el('h1');h.textContent=t<2.55?'Isha':'After dark.';h.style.fontSize=t<2.55?'':'clamp(60px,9vw,142px)'
 words.style.transform='translateY(-50%) scale('+(1+.035*Math.min(t,5))+')'
 el('#end').style.opacity=smooth((t-6.47)/.88)
 el('#meter').style.width=100*t/(v.duration||8.4)+'%'
 if(!v.ended)requestAnimationFrame(paint);else running=false
}
async function start(muted){
 v.muted=muted;audioState();v.currentTime=0;main.style.setProperty("--k",0);el("#end").style.opacity=0;el('#play').hidden=true;el('footer').hidden=false
 try{await v.play();if(!running){running=true;paint()}}catch{el('#play').hidden=false;words.style.opacity=1;el('#line').textContent='Film unavailable · Try again'}
}
el('#sound').onclick=()=>start(false);el('#silent').onclick=()=>start(true);el('#again').onclick=()=>start(v.muted);el('#mute').onclick=()=>{v.muted=!v.muted;audioState()}

