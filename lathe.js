import {water} from './liquid.js?v=60'
import {ribbons2D} from './ribbons.js'
import {lens} from './atomiser.js?v=61'
import {molecule} from './ritual.js'
import {turnBottle} from './turn.js'
import {printLabel} from './label.js'
// Orthographic projection of a turned, fluted bottle when WebGL is unavailable.
export function homeScene(canvas){
 const views=[]
 return {redraw:v=>{if(!views[v.i])views[v.i]=fallback(v.i,canvas);views[v.i].paint(v)},draw:(v,h)=>views[v.i].draw(h)}
}
export function fallback(i,home,thumbnail){
 const get=x=>document.getElementById(x)
 const canvas=thumbnail||home||get('stage').cloneNode(false)
 if(!home&&!thumbnail)get('stage').replaceWith(canvas)
 const ctx=canvas.getContext('2d'),label=document.createElement('canvas')
 label.width=1024;label.height=960
 const m={body:{rotation:{y:0}},cap:{position:{y:0}},pump:{position:{y:0}}}
 let metal=['#212733','#dce5ec','#3a414a','#999ea6','#f1f6fa','#747b85','#303642','#eef2f6','#646975','#242735','#eef3fc']
 const [dark,tint,light]=[['#0a2345','#245a90','#80bde3'],['#431e08','#aa6625','#f6c878'],['#042f26','#09694b','#69bea0'],['#41162b','#994129','#f89160'],['#111438','#252d70','#838ade']][i]
 const slosh=water(),puff=lens();let settling=0
 function draw(hp){
 const h0=home?hp:null
 const w=canvas.clientWidth,h=canvas.clientHeight,dpr=Math.min(devicePixelRatio,1.6,Math.sqrt(1100000/(w*h)))
 if(!w||!h)return
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)}
 const zoom=canvas.closest('#premiere')?1:(m.zoom||1)
 const u=zoom*(home?Math.min(w/3.12,h/4)*h0.scale:Math.min(w/2.26,h/(canvas.closest('dialog')?4.5:3.8)))*dpr
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height)
 ctx.translate(canvas.width/2,canvas.height/2);ctx.scale(u,u*(1-.10*Math.abs(m.pitch||0)))
 if(home){
  ctx.translate(h0.x/h0.scale,-h0.y/h0.scale);ctx.rotate(-h0.tilt)
  m.body.rotation.y=h0.rotation;m.pump.position.y=h0.pumpY;m.cap.position.y=h0.capY
 }
 const theta=m.body.rotation.y,tilt=Math.max(.015,.055+(m.pitch||0)*.32)
 function ellipse(y,r,fill){ctx.beginPath();ctx.ellipse(0,y,r,r*tilt,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()}
 function gradient(r,cols){const g=ctx.createLinearGradient(-r,0,r,0);cols.forEach((v,k)=>g.addColorStop(k/(cols.length-1),v));return g}
 function shell(profile,cols,flutes=0){
 const radius=Math.max(...profile.map(a=>a[1]))
 const shade=gradient(radius,cols)
 ctx.fillStyle=shade
 ctx.beginPath()
 for(const [y,r] of profile)ctx.lineTo(-r,y)
 const [end,rad]=profile[profile.length-1]
 ctx.ellipse(0,end,rad,rad*tilt,0,Math.PI,0,true)
 for(const [y,r] of [...profile].reverse())ctx.lineTo(r,y)
 ctx.closePath();ctx.fill()
 ellipse(profile[0][0],profile[0][1],shade)
 if(!flutes)return
 // Draw only the front half. Each ridge's width foreshortens towards the tangent.
 for(let j=0;j<flutes;j++){
 const a=theta+j*Math.PI*2/flutes,depth=Math.cos(a)
 if(depth<=0)continue
 const x=Math.sin(a)
 ctx.beginPath()
 for(const [y,r] of profile)ctx.lineTo(x*r,y+r*depth*tilt)
 ctx.strokeStyle='rgba(255,255,255,'+(.08+.29*Math.pow(Math.cos(a+.32),18))+')'
 ctx.lineWidth=.002+.007*depth;ctx.stroke()
 ctx.translate(.009*depth,0);ctx.strokeStyle='#02091649';ctx.lineWidth=.009*depth;ctx.stroke();ctx.translate(-.009*depth,0)
 }
 }
 function ring(y,r,h,ridges=0){shell([[y,r],[y+h,r]],metal,ridges)}
 if(home)ribbons2D(ctx,h0,data[i].accent,false)
 ellipse(1.54,1.04,'#020a1144')
 ring(1.44,.78,.085);ring(1.48,.77,.02)
 shell([[-.8,.32],[-.72,.55],[-.62,.805],[-.56,.87],[-.46,.9],[1.32,.9],[1.41,.87],[1.46,.77]],[light,dark,tint,light,tint,tint,tint,dark,tint,light,dark],48)
 const line=1.34-1.70*(h0?.fill??1)
 const fluid=home?{slope:h0.slope||0}:slosh(theta,m.pitch||0,0,matchMedia('(prefers-reduced-motion: reduce)').matches,performance.now(),zoom*(window.visualViewport?.scale||1))
 if(fluid.active&&!settling)settling=requestAnimationFrame(()=>{settling=0;if(!canvas.hidden&&canvas.isConnected)draw()})
 const rise=.887*fluid.slope
 ctx.fillStyle='#00132668';ctx.beginPath();ctx.moveTo(-.887,line+rise);ctx.lineTo(.887,line-rise);ctx.lineTo(.887,1.34);ctx.lineTo(-.887,1.34);ctx.fill()
 ctx.save();ctx.translate(0,line);ctx.rotate(-Math.atan(fluid.slope))
 ellipse(0,.888,'#edfcff68');ctx.restore()
 if(home){
  ctx.beginPath();ctx.moveTo(h0.side,-1.15-h0.pumpY)
  ctx.bezierCurveTo(h0.side,-.4-h0.pumpY,h0.side+.1,.68-h0.pumpY,h0.side+.34,1.34-h0.pumpY)
  ctx.strokeStyle='#f5ffff55';ctx.lineWidth=.016;ctx.stroke()
 }
 ellipse(1.34,.89,'#f5fcff46')
 const slices=160
 for(let j=0;j<slices;j++){
 const a=theta-.7+1.4*j/slices,b=a+1.4/slices
 if(Math.cos(a)<0)continue
 const x=.908*Math.sin(a),dx=.908*Math.sin(b)-x
 ctx.drawImage(label,j*label.width/slices,0,label.width/slices,960,x,-.155+.05*Math.cos(a),dx+.65/u,1.07)
 }
 ring(1.39,.886,.034);ring(-.97,.29,.18);ring(-.98,.307,.04)
 const push=m.pump.position.y,lift=m.cap.position.y
 ctx.save();ctx.translate(h0?.side||0,0)
 ring(-1.09-push,.105,.13);ring(-1.344-push,.179,.26)
 if(Math.cos(theta)>0){ctx.fillStyle='#111623';ctx.beginPath();ctx.ellipse(.176*Math.sin(theta),-1.22-push,.038*Math.cos(theta),.038,0,0,2*Math.PI);ctx.fill()}
 ctx.restore();ctx.save();ctx.translate(h0?.capX||0,0)
 ring(-1.5-lift,.449,.5,94);ring(-1.487-lift,.453,.04);ring(-1.079-lift,.454,.073);ctx.restore()
 if(!home)return
 ribbons2D(ctx,h0,data[i].accent,true)
 for(let j=0;j<26;j++){
  const d=molecule(j,h0.p,h0.clock)
  if(!d.r)continue
  const g=ctx.createRadialGradient(d.x-d.r*.3,-d.y-d.r*.35,0,d.x,-d.y,d.r)
  g.addColorStop(0,'white');g.addColorStop(.42,data[i].accent);g.addColorStop(1,tint)
  ctx.fillStyle=g;ctx.globalAlpha=d.y<.85&&Math.abs(d.x)<.9?.48:.9
  ctx.beginPath();ctx.arc(d.x,-d.y,d.r,0,Math.PI*2);ctx.fill()
 }
 ctx.globalAlpha=1
 const origin=ctx.getTransform().transformPoint({x:.174*Math.sin(theta),y:-1.224-push})
 puff((h0.p-.618)*10,canvas,origin.x/canvas.width,origin.y/canvas.height)
 if(h0.flash){
  const x=1.7*(h0.p-.79)/.19-.85
  const shine=ctx.createLinearGradient(x-.15,0,x+.15,0)
  shine.addColorStop(0,'#ffffff00');shine.addColorStop(.5,'#ffffff59');shine.addColorStop(1,'#ffffff00')
  ctx.globalAlpha=h0.flash;ctx.fillStyle=shine;ctx.fillRect(-.87,-.52,1.74,1.85);ctx.globalAlpha=1
 }

 }
 if(thumbnail){
  printLabel(label.getContext('2d'),data[i].n,Number(thumbnail.dataset.ml)||50)
  return {draw,m}
 }
 const silver=metal
 if(home)return {draw,paint(v){
  metal=v.finish==='Silver'?silver:silver.map((c,j)=>j%3===1?c:v.finish==='Gold'?(j%2?'#dbb975':'#795329'):(j%2?'#edbcab':'#8a513b'))
  printLabel(label.getContext('2d'),data[i].n,v.size,v.label)
 }}
 function repaint(){printLabel(label.getContext('2d'),data[i].n,+get('size').value);draw()}
 get('size').addEventListener('change',repaint)
 let drag
 canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{if(drag!=null){m.body.rotation.y+=(e.clientX-drag)*.014;drag=e.clientX;draw()}}
 canvas.onlostpointercapture=()=>drag=null
 canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();m.body.rotation.y+=e.key==='ArrowLeft'?-.26:.26;draw()}}
 new ResizeObserver(draw).observe(canvas);repaint()
 get('shot').hidden=true
 get('rotate').hidden=get('photo').hidden=false
 get('rotate').onclick=()=>{canvas.hidden=false;get('shot').hidden=true;turnBottle(canvas,m,draw)}
 get('photo').onclick=()=>{canvas.hidden=true;get('shot').hidden=false}
 return {m,draw,canvas}
}
