import {presentation} from './playback.js?v=72'
import {water,fluidMesh} from './liquid.js?v=60'
import {ribbons3D} from './ribbons.js'
import {lens} from './atomiser.js?v=61'
import {ritual,molecule} from './ritual.js'
async function boot(){
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let canvas=document.getElementById('stage')
const hero=document.querySelector('#hero'),home=document.querySelector('#home'),sequence=document.querySelector('#sequence span')
const film=presentation(hero,reduced)
let renderer,dirty=true,lightweight=false
try{
 if(navigator.deviceMemory<=2||navigator.connection?.saveData)throw Error('compact')
 renderer=await glassScene()
}catch{
 lightweight=true
 const clean=canvas.cloneNode(false)
 canvas.replaceWith(clean);canvas=clean
 canvas.onclick=()=>{if(!window.turned)document.querySelector('#explore').click()}
 renderer=(await import('./lathe.js?v=71')).homeScene(canvas)
}
function showStill(){
 film.stop()
 canvas.hidden=true
 canvas.style.display='none'
 document.getElementById('fallback').hidden=false
 document.documentElement.classList.remove('assembly')
 hero.classList.remove('assembling')
 for(const prop of ['--center','--hide','--progress'])hero.style.removeProperty(prop)
}
canvas.addEventListener('webglcontextlost',showStill)
function compactScreen(){return innerWidth<800}
async function glassScene(){
 const T=await import('./three.js')
 const {r,s,cam,sun,gold,bottle,printLabel}=await import('./flacon.js?v=46')
 const colors=['#327abb','#cb882d','#078458','#bd4925','#313579']
 const models=[];function model(i){if(models[i])return models[i];const d=data[i];const m=bottle([d.n,'',colors[i]],i);m.group.visible=false;m.flow=fluidMesh(m.juice,m.meniscus);return models[i]=m}
 const crystal=new T.MeshPhysicalMaterial({metalness:.28,roughness:.08,clearcoat:1,transparent:true,opacity:.92})
 const bead=new T.SphereGeometry(1,16,10)
 const dots=Array.from({length:26},(_,j)=>{
  const dot=new T.Mesh(bead,j%5?crystal:gold);s.add(dot);return dot
 })
 const puff=lens()
 const trails=ribbons3D(T,s)

 const fit=()=>{
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return
  const ratio=Math.min(devicePixelRatio,compactScreen()?1.25:1.6,Math.sqrt(1250000/(w*h)))
  if(r.getPixelRatio()!==ratio)r.setPixelRatio(ratio)
  r.setSize(w,h,false);cam.top=Math.max(2,1.56*h/w);cam.bottom=-cam.top;cam.right=cam.top*w/h;cam.left=-cam.right;cam.updateProjectionMatrix()
 }
 new ResizeObserver(fit).observe(canvas);fit()
 function redraw(v){
  gold.color.set({'Gold':0xedc280,'Silver':0xf4f7fa,'Rose gold':0xe5997c}[v.finish])
  const m=model(v.i);printLabel(m.label.image.getContext('2d'),data[v.i].n,v.size,v.label);m.label.needsUpdate=true
  crystal.color.set(data[v.i].accent)
 }
 function draw(v,h){
  const m=model(v.i)
  for(const obj of models)if(obj)obj.group.visible=obj===m
  m.group.position.set(h.x,h.y,0);m.group.scale.setScalar(h.scale)
  m.body.rotation.set(0,h.rotation,h.tilt,'ZXY')
  m.cap.position.set(h.capX,h.capY,0);m.cap.rotation.y=h.uncork*1.4
  m.pump.position.set(h.side,h.pumpY,0)
  const height=1.754*h.fill
  m.juice.scale.y=h.fill;m.juice.position.y=-1.363+height/2
  m.flow(h.rotation,h.slope,h.ripple)
  m.meniscus.position.y=-1.363+height
  sun.position.x=3*Math.sin(h.clock)+2-7*h.flash
  m.body.updateWorldMatrix(true,false)
  dots.forEach((o,j)=>{
   const d=molecule(j,h.p,h.clock)
   o.visible=d.r>.0001
   if(!o.visible)return
   o.position.set(d.x,d.y,d.z).applyMatrix4(m.body.matrixWorld)
   o.scale.setScalar(d.r*h.scale)
  })
  const nozzle=new T.Vector3(0,1.224+h.pumpY,.174).applyMatrix4(m.body.matrixWorld)
  nozzle.project(cam)
  puff((h.p-.618)*10,canvas,(1+nozzle.x)/2,(1-nozzle.y)/2)
  trails(h,data[v.i].accent)
  r.render(s,cam)
 }
 return {draw,redraw}
}
const slosh=water()
let current=-1,transition=0,angle=0,down=null,pos=0,parallax=0
function redraw(){
 const v=window.selection
 if(current!==v.i){angle=0;current=v.i;transition=performance.now()}
 dirty=true;renderer.redraw(v)
}
window.addEventListener('variant',redraw);redraw()
const compact=matchMedia('(max-height:619px), (min-width:741px) and (max-height:680px)')
canvas.onpointerdown=e=>{down=pos=e.clientX;window.turned=false;canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{dirty=true;parallax=(e.clientX/innerWidth-.6)*.4;if(down!==null){angle+=(e.clientX-pos)*.014;pos=e.clientX;if(Math.abs(pos-down)>11)window.turned=true}}
canvas.onpointerup=canvas.onlostpointercapture=()=>{down=null}
canvas.onpointercancel=()=>{down=null;window.turned=true}
let frame=0,p=0,lastProgress=-1,clock=0
new ResizeObserver(()=>{dirty=true}).observe(canvas)
document.fonts.ready.then(redraw)
reduced.addEventListener('change',()=>{dirty=true})
function update(t){
 if(canvas.hidden)return
 try{paintFrame(t)}catch{showStill();return}
 requestAnimationFrame(update)
}
function paintFrame(t){
 if(document.hidden||scrollY>home.offsetHeight||document.querySelector('dialog[open],#mast nav.open')){film.hold();return}
 if(down==null&&t-frame<(compact.matches||lightweight?31:15))return
 const dt=Math.min(350,t-frame);frame=t
 const quiet=reduced.matches
 p=film.progress(t)
 if(film.paused&&lastProgress===p&&!dirty)return
 const h=ritual(p),v=window.selection
 const u=quiet?1:Math.max(0,Math.min(1,(t-transition)/1080)),ease=1-(1-u)**4
 if((lightweight||quiet||h.center===1)&&!dirty&&lastProgress===p&&u===1&&Math.abs(angle)<.0005)return
 dirty=false
 if(!quiet&&!lightweight&&!film.paused)clock+=dt*.00056*(1-h.center)
 h.clock=quiet?0:clock
 if(lastProgress!==p){
  lastProgress=p
  hero.style.setProperty('--center',h.center);hero.style.setProperty('--hide',h.fade);hero.style.setProperty('--progress',p)
  hero.classList.toggle('assembling',h.fade>.96)
  if(sequence.textContent!==h.phase)sequence.textContent=h.phase
 }
 if(down==null)angle*=Math.exp(-dt/400)
 h.arrival=u
 const settle=Math.sin(Math.PI*u)**2*Math.sin(2*Math.PI*(u-.25))
 h.scale=.042*settle+((v.size===100?1.05:.95)*(1-h.center)+h.zoom*h.center)*(.64+.36*ease)
 h.x=(1-ease)*1.65
 h.y=h.offset+.072*settle+Math.sin(h.clock*2)*.035*(1-h.center)
 h.rotation=h.yaw+angle+(parallax+.115*Math.sin(h.clock))*(1-h.center)+(1-ease)*3.8
 h.tilt=quiet?0:(-.125+.045*Math.cos(h.clock))*(1-h.center)
 if(p>.54&&p<.8){
  const front=Math.min(1,(p-.54)/.067,(.80-p)/.06)
  h.rotation+=(Math.round(h.rotation/(2*Math.PI))*2*Math.PI-h.rotation)*front*front*(3-2*front)
 }
 const fluid=slosh(h.rotation,h.x,h.tilt,quiet,t,h.scale*(window.visualViewport?.scale||1))
 h.slope=fluid.slope+.042*h.wave;h.ripple=fluid.phase
 if(fluid.active)dirty=true
 renderer.draw(v,h)
 document.getElementById('fallback').hidden=!canvas.hidden
}
document.documentElement.classList.add('assembly')
film.ready()
requestAnimationFrame(update)

}
boot().catch(()=>{document.documentElement.classList.remove('playingRitual','assembly');document.getElementById('fallback').hidden=false})
