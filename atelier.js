const get=s=>document.querySelector(s),link=i=>i===2?'asr.html':'detail.html?scent='+data[i].n.toLowerCase(),art=i=>'assets/'+data[i].n.toLowerCase()+'-luxury.webp?v=4'
let active,manual=false
import {current,shade,clock} from './moments.js'
data.forEach((d,i)=>{
 const b=document.createElement('button');b.innerHTML='<b style="--chip:'+d.accent+'"></b>'+d.n;b.onclick=()=>pick(i);get('#rail').append(b)
 const card=document.createElement('article');card.className='tile';card.style.background='radial-gradient(ellipse at 50% 28%,'+d.glow+','+d.deep+' 72%)';card.innerHTML='<a href="'+link(i)+'"><span class="tileGlass" data-glass="'+i+'"><img loading="lazy" decoding="async" src="'+art(i)+'" alt=""></span><small>0'+(i+1)+' · '+d.time+'</small><h3>'+d.n+'</h3><span class="pair">'+d.top.split(' · ').slice(0,2).join(' · ')+'</span></a><button>Watch film →</button>';card.querySelector('button').onclick=()=>location.href=link(i);get('#cards').append(card)
})
function pick(i,auto=false){manual=!auto;active=(i+5)%5;shade(active);const d=data[active];document.documentElement.style.setProperty('--accent',d.accent)
 for(const k of ['glow','deep'])get('#hero').style.setProperty('--'+k,d[k])
 get('#ghost').textContent=d.n;get('#explore').textContent='Discover '+d.n;get('#hour').textContent='0'+(active+1)+' / 05     ·     '+d.time+'     ·     Eau de parfum';get('#title').textContent=d.n;document.body.style.setProperty('--night',d.deep);get('#line').textContent=d.text
 get('#notes').replaceChildren(...['Top','Heart','Base'].map(k=>{const a=document.createElement('div'),b=document.createElement('span');b.textContent=k;a.append(b,d[k.toLowerCase()]);return a}))
 get('#filmLink').textContent='Watch film';get('#filmLink').href=link(active);get('#fallback').src=art(active);get('#fallback').alt='ISHQ '+d.n
 get('#stage').setAttribute('aria-label',d.n+' · Use arrows to change perfume or Enter to watch the film')
 get('#filmLink').setAttribute('aria-label','Watch '+d.n+' film')
 Array.from(get('#rail').children).forEach((b,j)=>b.setAttribute('aria-pressed',active===j))
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)get('#title').animate([{opacity:.1,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:420})
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  Array.from(get('#notes').children).forEach((note,j)=>note.animate(
   [{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],
   {delay:110+j*85,duration:530,easing:'cubic-bezier(.22,.75,.22,1)',fill:'backwards'}))
 }
 shop.set(active)}
get('#explore').onclick=()=>location.href=link(active)
get('.next').onclick=()=>pick(active+1);get('.prev').onclick=()=>pick(active-1);get('#personal').onclick=()=>shop.options()
get('#fallback').onclick=()=>location.href=link(active)
get('#stage').onclick=()=>{if(!window.turned)location.href=link(active)}
function follow(){
 if(!manual&&current().index!==active&&!document.querySelector('dialog[open]'))pick(current().index,true)
}
addEventListener('momentchange',e=>{if(e.detail.force)manual=false;follow()})
document.addEventListener('close',follow,true)
pick(current().index,true)
if(typeof HTMLDialogElement!=='undefined' && HTMLDialogElement.prototype.showModal){
 clock(get('#hero'))
 get('#clockButton').hidden=false
}
const stage=get('#stage')
stage.tabIndex=0
stage.setAttribute('role','button')
get('#title').setAttribute('aria-live','polite')
get('#hero').addEventListener('keydown',event=>{
 if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
  event.preventDefault();pick(active+(event.key==='ArrowRight'?1:-1))
  if(event.target.closest('#rail'))get('#rail').children[active].focus({preventScroll:true})
 }else if(event.target.id==='stage'&&['Enter',' '].includes(event.key)){event.preventDefault();location.href=link(active)}
})
let origin
stage.addEventListener('pointerdown',e=>{
 if(document.documentElement.classList.contains('assembly'))return
 origin=[e.clientX,e.clientY];window.turned=false
})
stage.addEventListener('pointercancel',()=>{origin=null})
stage.addEventListener('pointerup',e=>{
 if(!origin)return
 const dx=e.clientX-origin[0],dy=e.clientY-origin[1];origin=null
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4){window.turned=true;pick(active+(dx<0?1:-1))}
})

const tryName=get('#tryName')
const sampleName=get('#sampleName'),plate=sampleName.parentElement
function previewName(){
 const text=tryName.value.trim()||'Signature'
 sampleName.textContent=text
 const width=plate.getBoundingClientRect().width
 if(!width)return
 const size=width*.25
 sampleName.style.fontSize=size+'px'
 const actual=sampleName.getBoundingClientRect().width
 if(actual>width*.84)sampleName.style.fontSize=(size*width*.84/actual)+'px'
}
new ResizeObserver(previewName).observe(plate)
document.fonts.ready.then(previewName)
document.fonts.addEventListener('loadingdone',previewName)
tryName.addEventListener('input',previewName)
get('#compose').addEventListener('click',()=>{
 try{sessionStorage.setItem('ishq-label-preview',tryName.value.trim().slice(0,20))}catch{}
})
tryName.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing)get('#compose').click()})
previewName()

// Keep the page visible before scripts run, and reveal each item once on entry.
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)')
const activeReveals=new Set()
function revealMotion(){
 if(motionPreference.matches){
  for(const a of activeReveals)a.cancel()
  activeReveals.clear()
 }
}
motionPreference.addEventListener('change',revealMotion)
if('IntersectionObserver' in window){
 const arrivals=new IntersectionObserver(entries=>{
  let count=0
  for(const item of entries){
   if(!item.isIntersecting)continue
   const el=item.target
   arrivals.unobserve(el)
   if(motionPreference.matches)continue
   const vial=el.matches('.labelBottle>div'),tile=el.matches('.tile')
   const animation=el.animate([
    {opacity:0,transform:vial?'translateY(42px) rotate(8deg) scale(.92)':tile?'perspective(900px) translateY(38px) rotateX(-12deg)':'translateY(22px)'},
    {opacity:1,transform:'none'}
   ],{duration:vial?1120:800,delay:Math.min(4,count++)*86,fill:'backwards',easing:'cubic-bezier(.17,.78,.18,1)'})
   activeReveals.add(animation)
   animation.onfinish=animation.oncancel=()=>activeReveals.delete(animation)
  }
 },{threshold:.09})
 document.querySelectorAll('.atelierCopy,.labelBottle>div,#collection h2,.tile,#story h2,#story p').forEach(el=>arrivals.observe(el))
}

import('./scent.js').then(({noteArt,meaning})=>{
 const samples=get('#samples')
 for(const [name,i] of [['Lemon',0],['Mint',0],['Mandarin',1],['Jasmine',1],['Cardamom',2],['Vetiver',2],['Rose',3],['Saffron',3],['Incense',4],['Oud',4]]){
  const b=document.createElement('button')
  b.innerHTML=noteArt(name)+name
  b.onclick=()=>{
   for(const other of samples.children)other.setAttribute('aria-pressed',String(b===other))
   get('.match strong').textContent=name+'  ·  '+data[i].n
   get('.match p').textContent=meaning(name)
   get('.match a').textContent='Explore '+data[i].n+' →'
   get('.match a').href=link(i)
   get('#finder').style.setProperty('--tone',data[i].deep)
  }
  samples.append(b)
 }
 samples.firstElementChild.click()
 get('#finder').hidden=false
 if(location.hash==='#finder')get('#finder').scrollIntoView()
}).catch(()=>{for(const a of document.querySelectorAll('a[href="#finder"]'))a.href='#collection'})
