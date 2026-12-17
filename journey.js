const q=x=>document.querySelector(x),film=q('video'),scene=q('section'),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const slug=(scene.dataset.scent==='asr'||/\/asr(?:\.html)?\/?$/i.test(location.pathname))?'asr':(new URLSearchParams(location.search).get('scent')||'fajr').toLowerCase().replace('dhuhr','zuhr');
const i=window.scent=Math.max(0,data.findIndex(d=>d.n.toLowerCase()===slug)),d=data[i],next=data[(i+1)%5],movie=i<=4,nature=[1,3,4].includes(i),cinematic=nature||i===3;
document.title='ISHQ '+d.n+' — '+d.time;
scene.classList.toggle('ocean',i===0);
scene.style.setProperty('--accent',d.accent);
const bg='radial-gradient(ellipse at 65% 45%,'+d.glow+','+d.deep+' 65%,#080a0b)';
q('.still').alt='ISHQ '+d.n;q('.still').src='assets/'+d.n.toLowerCase()+'-luxury.webp?v=4';
q('footer a:last-child').href=next.n==='Asr'?'asr.html':'detail.html?scent='+next.n.toLowerCase();
q('footer a:last-child').textContent='Next · '+next.n+' ↗';
q('#chapters').innerHTML=[[cinematic?d.time:('0'+(i+1))+' / '+d.time,d.n,d.text],...['Opening','Heart','Base'].map((n,j)=>{let notes=[d.top,d.heart,d.base][j].split(' · ');if(i===0&&j===0)return ['01 / Fresh opening','Lemon & mint','Lemon zest brings brightness, mint adds a cool green edge, and bergamot softens the citrus with a floral note.'];return ['0'+(j+1)+' / '+n,notes[0],notes.slice(1).join(' · ')]})].map(([n,h,p])=>'<aside><small>'+n+'</small><h1>'+h+'</h1><p>'+p+'</p></aside>').join('');
const titleCard=document.createElement('div')
titleCard.className='filmOpening'
titleCard.textContent=d.n
titleCard.setAttribute('aria-hidden','true')
scene.append(titleCard)
const splash=i===0?citrus(scene):null;

let clean=false,blast=null,start=null;window.motion={p:0,k:0};
const play=document.createElement('button');play.className='manual';play.hidden=true;scene.append(play);
const showPlay=()=>{if(start!==null)return;clearTimeout(stall);play.hidden=false;play.textContent=i===2?'▶ Play Asr · Peacock':'▶ Play film'};
const listen=document.createElement('button')
listen.id='listen'
listen.type='button'
document.body.append(listen)
let wantsSound=true
try{wantsSound=localStorage.getItem('ishq-score')!=='off'}catch{}
function showSound(){
 listen.setAttribute('aria-pressed',String(!film.muted))
 listen.setAttribute('aria-label',film.muted?'Enable film sound':'Mute film')
 listen.textContent=film.muted?(wantsSound?'Tap for sound':'Sound off'):'Sound on'
}
function playFilm(){
 film.muted=!wantsSound||!navigator.userActivation?.isActive
 showSound()
 film.play().catch(err=>{
  if(err.name==='AbortError'){if(start===null&&film.paused)showPlay();return}
  if(err.name!=='NotAllowedError'||film.muted){showPlay();return}
  film.muted=true;showSound()
  film.play().catch(showPlay)
 })
}
listen.onclick=()=>{
 wantsSound=film.muted
 try{localStorage.setItem('ishq-score',wantsSound?'on':'off')}catch{}
 film.muted=!wantsSound
 showSound()
 if(wantsSound&&film.paused)replay()
}
film.addEventListener('volumechange',showSound)
showSound()
let stall
function guard(){
 clearTimeout(stall)
 stall=setTimeout(()=>{
  if(start===null&&!film.ended){film.pause();reveal()}
 },6500)
}
film.addEventListener('waiting',guard)
film.addEventListener('playing',()=>clearTimeout(stall))
film.addEventListener('stalled',()=>{if(film.readyState<3)guard()})
function begin(){
 play.hidden=true
 guard()
 playFilm()
}
play.onclick=()=>{if(film.error)film.load();begin()}
function reveal(){
 clearTimeout(stall)
 play.hidden=true
 if(start===null)start=performance.now()
}
function replay(){
 clearTimeout(stall)
 scene.classList.remove('ready')
 window.scrollTo(0,0)
 start=null;blast=null;clean=false
 window.motion={p:0,k:0}
 scene.style.setProperty('--show',0)
 scene.style.setProperty('--fade',0)
 film.style.opacity=1
 if(film.error)film.load()
 else film.currentTime=0
 begin()
}
q('#skip').onclick=()=>{film.pause();blast=null;reveal()};q('#replay').onclick=replay;
if(!movie){film.hidden=true;q('#skip').hidden=true;q('#replay').textContent='↻ Restart'}
else{
 film.onended=reveal
 film.onplaying=()=>{play.hidden=true}
 film.onerror=()=>{film.pause();reveal()}
 if(i===0)film.poster='assets/shark-frame.jpg'
 if(nature){
  const name=d.n.toLowerCase();
  scene.classList.add('sunset','nature',name);
  q('.wordmark').innerHTML=i===1?'Zu<em>hr</em>':i===3?'Mag<em>hrib</em>':'Is<em>ha</em>';
  film.poster=i===4?'assets/isha-starlight.jpg':'assets/'+name+'-cover.jpg?v=wild9';
  film.setAttribute('aria-label',i===1?'An orange butterfly on sunlit yellow flowers':i===3?'A kingfisher perched on a curved branch':'Stars moving above a still lake at night');
  film.src=i===4?'assets/isha-starlight-4k.mp4?v=70':'assets/'+name+'-4k.mp4?v=70';
  q('#replay').textContent=i===1?'↻ Replay butterfly':i===3?'↻ Replay kingfisher':'↻ Replay film';
 }
 if(i===2){scene.classList.add('peacock');const title=document.createElement('div');title.className='peacockName';title.textContent='Asr';film.after(title);film.poster='assets/peacock.jpg';q('#replay').textContent='↻ Replay peacock'}
 if(!film.hasAttribute('src'))film.src=i===0?'assets/fajr-fullhd.mp4?v=70':'film.mp4?v=70'
}
if(reduce)showPlay()
else begin()
function draw(now){
 let p=Math.max(0,Math.min(1,scrollY/(q('main').offsetHeight-scene.offsetHeight))),t=film.currentTime;
 titleCard.style.opacity=start===null?(i===0?Math.max(0,1-t*.85):film.readyState<2&&i!==2?1:0):0
 if(i===0){
 // Follow the shark from the left edge until it is centred for the bite.
 const travel=Math.min(1,t/2.6)
 film.style.objectPosition=(innerWidth<innerHeight?60*(1-(1-travel)**1.6):60)+'% 50%'
 if(start===null&&blast===null&&t>=5.66)blast=now;
 if(blast!==null&&now-blast>=175)reveal();
 if(start===null||blast!==null)splash(t,blast===null?-1:(now-blast)/1000);
 if(blast!==null&&now-blast>1650)blast=null;
 }else if(nature){if(t>=film.duration-.36)reveal()}else if(i===2&&t>=7.85)reveal();
 let k=start===null?0:reduce?1:Math.min(1,Math.max(0,(now-start)/(i===0?920:1150)));
 if(i===0&&start!==null&&blast===null&&!clean){splash(0,-1);clean=true}
  k=k*k*(3-2*k)
  // The last frame remains visible until the flacon takes its place.
  film.style.opacity=1-k
  if(i===2)film.style.objectPosition=(27+23*Math.min(1,t/.87))+'% 50%'
  scene.style.setProperty('--fade',k)
  window.motion={p,k};scene.style.setProperty('--show',k);scene.classList.toggle('ready',k>.52);
 if(nature&&k>0)scene.style.background=bg;else if(i===3&&k>0)scene.style.background='linear-gradient(rgba(183,196,182,'+(1-k)+'),rgba(183,196,182,'+(1-k)+')),'+bg;
 else if(k>0)scene.style.background=bg;else scene.style.removeProperty('background');
 document.querySelectorAll('aside').forEach((a,j)=>{
  const dist=p*3-j
  const opacity=Math.max(0,Math.min(1,(k-.2)*1.7,1.7-Math.abs(dist)*2.4))
  a.style.opacity=opacity
  a.style.translate='0 '+(-dist*115)+'%'
  a.setAttribute('aria-hidden',opacity<.5)
 })
 requestAnimationFrame(draw)}
requestAnimationFrame(draw)