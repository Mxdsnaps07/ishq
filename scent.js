const names='Lemon|Mint|Bergamot|Marine accord|Neroli|White musk|Cedar|Mandarin|Jasmine|Orange blossom|Sandalwood|Amber|Cardamom|Green tea|Cedarwood|Violet leaf|Vetiver|Musk|Saffron|Orange|Rose|Cinnamon|Vanilla|Incense|Oud'.split('|')
const descriptions=[
 'Bright and tart, like freshly cut lemon peel.',
 'A cool green scent, like a leaf crushed between your fingers.',
 'A citrus peel with a floral edge, familiar from Earl Grey tea.',
 'A perfume accord that suggests a breeze over salt water.',
 'A crisp, green floral scent from bitter orange blossom.',
 'Soft and clean, like cotton sheets dried in the sun.',
 'Dry, woody and a little sharp, like a freshly sharpened pencil.',
 'Sweet orange peel with a juicy sparkle.',
 'Lush white petals with a warm, sweet scent.',
 'The honeyed scent of white blossoms on an orange tree.',
 'A smooth, creamy wood scent with a gentle warmth.',
 'A warm, sweet perfume accord with a resinous feel.',
 'An aromatic green pod with a cool, spicy scent.',
 'Delicate green leaves with a slightly bitter edge.',
 'A crisp, dry wood scent like fine pencil shavings.',
 'A leafy green scent with a hint of cucumber.',
 'Earthy roots with a dry, smoky finish.',
 'A soft, skin-like scent. Imagine the warmth of clean fabric.',
 'Warm, dry spice with a fine leathery edge.',
 'A sweet, sunny burst of orange zest.',
 'Velvety petals, lightly sweet with a green edge.',
 'Warm, woody spice with a touch of sweetness.',
 'A creamy sweetness like a freshly split vanilla bean.',
 'A thread of fragrant smoke with a resinous warmth.',
 'Dark, resinous wood with a rich, smoky character.'
]
export function noteArt(name){
 let j=names.indexOf(name)
 if(name==='Black musk')j=17
 const style=j<0?'':' style="background-position:'+j%5*25+'% '+Math.floor(j/5)*25+'%"'
 return '<span aria-hidden="true" class="sample'+(j<0?' blank':'')+(name==='Black musk'?' shadow':'')+'"'+style+'></span>'
}
export function meaning(name){
 return name==='Black musk'?'A darker musk impression, warm and enveloping.':descriptions[names.indexOf(name)]||'Explore this note in the collection.'
}
export const scenes=[
 ['assets/fajr-fullhd.mp4','shark-frame.jpg','The first breath of morning'],
 ['assets/zuhr-4k.mp4','zuhr-cover.jpg','A pause in the midday light'],
 ['film.mp4','peacock.jpg','The garden in the afternoon'],
 ['assets/maghrib-4k.mp4','maghrib-cover.jpg','The last light over water'],
 ['assets/isha-starlight-4k.mp4','isha-starlight.jpg','Stillness under the stars']
]
export const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
import {lens} from './atomiser.js?v=61'
export function filmShow(p,model,art,escape){
 if(document.querySelector('#premiere'))return
 const i=p.i,[clip,poster,subtitle]=scenes[i]
 const modal=document.createElement('dialog')
 modal.id='premiere';if(i===2)modal.classList.add('plume');modal.setAttribute('aria-label',p.n+' fragrance introduction')
 modal.style.setProperty('--tone',p.deep);modal.style.setProperty('--light',p.glow)
 const list=p.note.slice(0,8)
 modal.innerHTML='<div class="screen"><video playsinline muted preload="auto" aria-label="'+p.n+' film" poster="assets/'+poster+'"></video><div class="filmTitle"><small>ISHQ &nbsp; / &nbsp; '+p.time+'</small><em>'+p.n+'</em><span>'+subtitle+'</span></div></div><div class="unveil"><div class="glass"><img alt="" src="'+art(i)+'"></div><div class="accord">'+list.map((name,j)=>{
 const l=j%2===0,n=Math.floor(j/2),rows=Math.ceil((list.length-(l?0:1))/2)
 return '<div style="--x:'+(l?'19%':'81%')+';--y:'+(rows===1?50:19+60*n/(rows-1))+'%;--delay:'+(.8+j*.09)+'s" class="'+(l?'west':'east')+'">'+noteArt(name)+'<span>'+escape(name)+'</span></div>'
 }).join('')+'</div></div><span class="bufferNotice" role="status" hidden>Loading film…</span><div class="transport"><button class="leave" aria-label="Close film">×</button><button class="pauseFilm">Pause</button><button class="nextFilm">Skip film →</button></div><div class="timeline"></div>'
 document.body.append(modal);modal.showModal()
 const q=s=>modal.querySelector(s),video=q('video'),box=q('.glass'),puff=lens(),pause=q('.pauseFilm'),next=q('.nextFilm')
 let phase='film',animation,deadline,renderer,home,wasHidden,base,burst,paused=false
 const notice=q('.bufferNotice')
 let waiting
 function hideNotice(){clearTimeout(waiting);notice.hidden=true}
 function buffering(){
  hideNotice()
  waiting=setTimeout(()=>{if(phase==='film'&&!paused&&video.readyState<3)notice.hidden=false},650)
 }
 video.onwaiting=buffering;video.onplaying=hideNotice;video.onpause=hideNotice
 const citrus=i===0&&window.citrus?window.citrus(q('.screen')):null
 function close(){
  if(phase==='done')return
  hideNotice();phase='done';video.ontimeupdate=null;clearTimeout(deadline);cancelAnimationFrame(animation);video.pause();video.removeAttribute('src');video.load()
  if(renderer){const {canvas,m,draw}=renderer;home.append(canvas);canvas.hidden=wasHidden;m.body.rotation.y=base;m.cap.position.y=0;m.pump.position.y=0;draw()}
  modal.close();modal.remove()
 }
 modal.oncancel=e=>{e.preventDefault();close()};q('.leave').onclick=close
 const clamp=x=>Math.max(0,Math.min(1,x))
 function reveal(){
  if(phase!=='film')return
  hideNotice();phase='bottle';clearTimeout(deadline);video.pause();cancelAnimationFrame(animation)
  modal.classList.add('opened');pause.hidden=true;next.textContent='Discover '+p.n+' →';next.focus({preventScroll:true})
  model.then(x=>{
   if(!x||phase!=='bottle')return
   renderer=x;home=x.canvas.parentElement;wasHidden=x.canvas.hidden;base=x.m.body.rotation.y
   x.canvas.hidden=false;box.append(x.canvas);q('.glass img').hidden=true;x.draw()
  })
  const start=performance.now(),reduced=quiet()
  function render(t){
   const sec=(t-start)/1000,turn=clamp(sec/1.02),lift=Math.sin(Math.PI*clamp((sec-.46)/2.36)),jet=sec-1.05
   if(renderer){
    const {m,draw}=renderer
    m.body.rotation.y=reduced?0:-Math.PI*2*(1-turn)**3
    m.cap.position.y=reduced?0:lift*.68;m.pump.position.y=reduced?0:-.062*Math.sin(Math.PI*clamp(jet/.38))
    draw()
   }
   if(!reduced&&renderer){
    const unit=Math.min(box.clientHeight/4.5,box.clientWidth/2.26)
    puff(jet,box,.5,.5-unit*(1.224+renderer.m.pump.position.y)/box.clientHeight,modal)
   }
   if(reduced&&!renderer)return
   if(sec<4.8){if(!reduced)animation=requestAnimationFrame(render)}
   else close()
  }
  animation=requestAnimationFrame(render)
 }
 next.onclick=()=>phase==='film'?reveal():close()
 function guard(){clearTimeout(deadline);if(!paused&&phase==='film')deadline=setTimeout(reveal,6500)}
 function progress(){
  if(phase!=='film')return
  const t=video.currentTime
  if(citrus){if(t>=5.66&&!burst)burst=performance.now();citrus(t,burst?(performance.now()-burst)/1000:-1)}
  q('.timeline').style.transform='scaleX('+clamp(t/(video.duration||8))+')'
  animation=requestAnimationFrame(progress)
 }
 function startFilm(){
  paused=false;pause.textContent='Pause';buffering();guard()
  video.play().catch(()=>{if(phase!=='film'||paused)return;hideNotice();pause.textContent='Play film';paused=true;clearTimeout(deadline)})
 }
 pause.onclick=()=>{if(paused||video.paused){startFilm()}else{paused=true;clearTimeout(deadline);video.pause();pause.textContent='Play film'}}
 video.onended=reveal;video.onerror=reveal;video.ontimeupdate=guard
 video.muted=true;video.src='/'+clip
 if(quiet()){paused=true;pause.textContent='Play film'}else startFilm()
 progress()
}
