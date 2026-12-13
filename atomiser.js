// One short emission. Air resistance slows the leading edge as the plume widens.
export function trial(t){
 const pulse=clamp((t-.12)/.27),turn=clamp((t-.47)/.1)*(1-clamp((t-.81)/.09))
 const age=(t-.60)*7.8
 return {swing:Math.sin(pulse*Math.PI*6)*Math.sin(pulse*Math.PI)**2,
 lift:turn*turn*(3-2*turn),age,press:clamp((age+.07)/.10)*(1-clamp((age-.2)/.15))}
}
const clamp=x=>Math.max(0,Math.min(1,x))
const seed=i=>{const n=Math.sin(i*78.233+34.19)*43758.5453;return n-Math.floor(n)}
// Perspective expansion from the projected atomiser to a transparent lens.
export function flight(t){
 const u=clamp(t)
 return .24*u/(1-.76*u)
}
const jets=Array.from({length:640},(_,i)=>{
 const a=seed(i*9)*Math.PI*2,r=Math.sqrt(seed(i*9+1))
 return {x:r*Math.cos(a),y:r*Math.sin(a),delay:.17*seed(i*9+2),travel:.32+.32*seed(i*9+3),size:seed(i*9+4),glint:seed(i*9+5)}
})
const beads=Array.from({length:126},(_,i)=>{
 const a=seed(i*7)*Math.PI*2,r=.04+.68*Math.sqrt(seed(i*7+1))
 return {x:.5+r*Math.cos(a),y:.47+r*Math.sin(a),at:.34+.26*seed(i*7+2)+.15*r,
 size:.65+8.8*seed(i*7+3)**4,drift:seed(i*7+4),life:.68+1.12*seed(i*7+5)}
})
function sprite(w,paint){
 const tile=document.createElement('canvas');tile.width=tile.height=w
 paint(tile.getContext('2d'));return tile
}
let droplet,vapour
function textures(){
 droplet??=sprite(80,c=>{
  c.translate(40,38)
  const g=c.createRadialGradient(-5,-7,1,0,0,31)
  for(const [at,color] of [[0,'#ffffff11'],[.6,'#9ab0be19'],[.84,'#30465644'],[.96,'#172f4585'],[1,'#ffffff60']])g.addColorStop(at,color)
  c.fillStyle=g;c.shadowColor='#172a4266';c.shadowOffsetY=4;c.shadowBlur=5
  c.beginPath();c.arc(0,0,31,0,Math.PI*2);c.fill();c.shadowColor='transparent'
  c.strokeStyle='#ffffffec';c.lineWidth=4;c.lineCap='round'
  c.beginPath();c.arc(0,0,24,.62,2.38);c.stroke()
  c.fillStyle='#fff';c.beginPath();c.ellipse(-11,-16,8,4,-.52,0,Math.PI*2);c.fill()
 })
 vapour??=sprite(128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'#f3faff99');g.addColorStop(.52,'#cee3ee54');g.addColorStop(1,'#b4d5e200')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
}
export function lens(){
 let layer,canvas,ctx,frame,armed=true
 function clear(){
  cancelAnimationFrame(frame);layer?.remove();layer=canvas=ctx=null
 }
 function fire(source,u,v,parent){
  clear();textures()
  layer=document.createElement('div');layer.className='perfumeLens';layer.setAttribute('aria-hidden','true')
  layer.style.cssText='position:fixed;inset:0;z-index:2147483646;pointer-events:none;overflow:hidden;contain:strict'
  const fog=document.createElement('div')
  fog.style.cssText='position:absolute;inset:0;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);background:#e3f0f821;pointer-events:none'
  canvas=document.createElement('canvas')
  canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  layer.append(fog,canvas);parent.append(layer)
  const rect=source.getBoundingClientRect(),bounds=layer.getBoundingClientRect()
  const w=bounds.width,h=bounds.height,scale=Math.min(1.65,Math.sqrt(2100000/(w*h)),devicePixelRatio)
  const ox=rect.left-bounds.left+u*rect.width,oy=rect.top-bounds.top+v*rect.height
  if(!w||!h||ox<0||ox>w||oy<0||oy>h){clear();return}
  canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale)
  ctx=canvas.getContext('2d');ctx.scale(scale,scale)
  const size=Math.min(w,h),radius=Math.hypot(w,h)*.59
  const start=performance.now()
  function draw(now){
   const t=(now-start)/1000
   if(!layer?.isConnected||t>2.6||document.hidden){clear();return}
   ctx.clearRect(0,0,w,h)
   if(t<1.36){
    const advance=flight(t/.53),cx=ox+(w*.5-ox)*advance,cy=oy+(h*.47-oy)*advance
    const strength=clamp(t/.17)*clamp((1.36-t)/.88)**2
    const extent=radius*advance+6
    fog.style.opacity=String(strength*advance)
    fog.style.maskImage='radial-gradient(circle '+extent+'px at '+cx+'px '+cy+'px,black 15%,transparent 100%)'
    for(let j=0;j<40;j++){
     const b=jets[j],d=extent*(.48+.46*b.size)+t*size*.13
     ctx.globalAlpha=strength*.22
     ctx.drawImage(vapour,cx+b.x*extent*.61-d/2,cy+b.y*extent*.61-d/2,d,d)
    }
    for(const b of jets){
     const age=(t-b.delay)/b.travel
     if(age<=0||age>=1)continue
     const d=flight(age),dx=w*.5-ox+b.x*radius,dy=h*.47-oy+b.y*radius
     const x=ox+dx*d,y=oy+dy*d+18*d*d
     const r=.43+(1.3+4*b.size**3)*d*d
     ctx.globalAlpha=strength*clamp(age*6)*clamp((1-age)*8)*.62
     ctx.strokeStyle=b.glint>.49?'#ffffff':'#7295ab'
     const trail=Math.min(.016,d*.055)*(.3+b.size)
     ctx.lineWidth=r;ctx.lineCap='round'
     ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-dx*trail,y-dy*trail);ctx.stroke()
    }
   }else fog.hidden=true
   for(const b of beads){
    const a=t-b.at
    if(a<=0||a>=b.life)continue
    const r=b.size*Math.min(1.5,size/490)*(.55+.45*clamp(a/.05))
    const run=Math.max(0,a-.34)**2*b.drift*r
    ctx.globalAlpha=clamp(a/.035)*clamp((b.life-a)/.64)*.88
    ctx.drawImage(droplet,w*b.x-r,h*b.y-r+run,r*2,r*2+Math.min(r*.39,run))
   }
   ctx.globalAlpha=1;frame=requestAnimationFrame(draw)
  }
  frame=requestAnimationFrame(draw)
 }
 return (age,source,u,v,parent=document.body)=>{
  if(age<-.04){armed=true;if(layer)clear();return}
  if(age>=2.7){if(layer)clear();return}
  if(!armed||age<0||age>.33)return
  armed=false
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)fire(source,u,v,parent)
 }
}
let audio,enabled=true
export function enableSound(on=true){
 enabled=on
 try{
  if(!enabled){audio?.suspend().catch(()=>{});return}
  audio??=new AudioContext()
  audio.resume().catch(()=>{})
 }catch{}
}
export function hiss(){
 if(!enabled||audio?.state!=='running')return
 const start=audio.currentTime
 const noise=audio.createBuffer(1,Math.ceil(audio.sampleRate*.52),audio.sampleRate)
 const samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 function layer(hz,end,peak,delay,duration,q){
  const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain(),t=start+delay
  src.buffer=noise;filter.type='bandpass';filter.Q.value=q
  filter.frequency.setValueAtTime(hz,t);filter.frequency.exponentialRampToValueAtTime(end,t+duration)
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(peak,t+.005)
  gain.gain.exponentialRampToValueAtTime(peak*.65,t+duration*.42)
  gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
  src.connect(filter).connect(gain).connect(audio.destination);src.start(t);src.stop(t+duration)
 }
 layer(1450,460,.21,0,.04,2.7)
 layer(6700,3100,.36,.012,.46,.78)
 layer(2650,1450,.11,.018,.37,1.1)
 layer(850,660,.09,.31,.044,3)
}
export function bubble(j,t){
 const age=(t-.21-seed(j*3)*.23)/(.21+.23*seed(j*3+1))
 if(age<0||age>=1)return null
 const a=j*2.39996,r=.72*Math.sqrt(seed(j*3+2))
 return {x:r*Math.cos(a)+.026*Math.sin(age*10+a),z:r*Math.sin(a),y:(-.98+.94*seed(j+50))*(1-age)+.36*age,r:(.014+.032*seed(j+1))*Math.min(1,age*10,(1-age)*8)}
}
