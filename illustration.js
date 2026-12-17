import {trial,bubble,lens} from './atomiser.js?v=61'
import {smooth as ease,fraction} from './measure.js'
export function illustration(timeline,tint){
 const puff=lens()
 const old=document.getElementById('stage'),canvas=old.cloneNode(false)
 old.replaceWith(canvas)
 canvas.width=900;canvas.height=900;canvas.style.cssText='position:relative;inset:auto;width:min(100%,100%);height:100%;object-fit:contain;min-height:0'
 const c=canvas.getContext('2d')
 let title=''
 const ink='#17233a'
 function grad(x,w,colors){
  const g=c.createLinearGradient(x,0,x+w,0)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
 }
 const silver=(x,w)=>grad(x,w,['#4e6070','#f5fcff','#9faebc','#fff','#647182'])
 function box(x,y,w,h,r,color,line){
  c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h);c.fillStyle=color;c.fill()
  if(line){c.strokeStyle=line;c.lineWidth=1;c.stroke()}
 }
 function text(str,x,y,size,color=ink,width=100){
  c.fillStyle=color;c.font=size+'px Georgia';c.textAlign='center';c.fillText(str,x,y,width)
 }
 function glass(x,y,w,h,r){
  box(x,y,w,h,r,grad(x,w,['#64809459','#ffffffee','#e1ecf330','#b7c4cb44','#ffffffcc','#657c925e']),'#8293a3')
 }
 function frame(kind,t=1,d,cover){
  c.setTransform(3,0,0,3,450,450);c.clearRect(-150,-150,300,300)
  const f=ease(t),q=fraction(t),wave=Math.sin(Math.PI*t)
  const jar=['drop','measure','jar','mix','rest'].includes(kind)
  if(jar){
   const amount=kind==='measure'?(d.start+d.amount*q)/500:kind==='mix'||kind==='rest'?1:0
   box(-61,79,122,23,6,ink);box(-62,78,124,4,2,silver(-62,124))
   text((amount*50).toFixed(1)+' ml',0,95,10,'white')
   if(amount)box(-49,74-amount*106,98,106*amount,3,tint())
   glass(-52,-53,104,130,7)
   box(-54,-54,108,4,2,silver(-54,108))
   for(let j=0;j<=25;j++){
    const y=74-j*4.24
    box(-47,y,j%5?6:12,.65,0,ink)
    if(j%5===0)text(j*2,-27,y+2,7)
   }
   if(kind==='measure'){
    const tilt=ease((t-.26)/.1)*(1-ease((t-.75)/.1))
    const lift=ease(t/.17),leave=ease((t-.88)/.12)
    const open=ease((t-.16)/.11)*(1-ease((t-.84)/.08))
    c.save();c.translate(-164+85*lift+79*tilt-87*leave,-93+14*tilt+10*(1-lift+leave))
    c.rotate(2.16*tilt);c.scale(1-leave,1-leave)
    glass(-5,0,10,15,2);box(-16,13,32,39,5,d.tone);glass(-17,10,34,44,6)
    box(-17,21,34,21,2,'#fffef6');text(d.label,0,34,8,ink,31)
    box(-7-open*22,-10-open*24,14,12,2,silver(-7-open*22,14));c.restore()
    if(q>0&&q<1){
     const gap=153-amount*106
     if(d.amount>12)box(-1,-79,2,gap,1,d.tone)
     else box(-2,-79+gap*((t-.36)/.39*7%1)**2,4,6,2,d.tone)
    }
   }
   if(kind==='drop')box(-6,-109+165*f,12,12,6,d[2])
   if(kind==='mix'){
    for(let i=0;i<30;i++){
     let angle=f*61+i*2.4
     box(Math.cos(angle)*39,-29+((i*7+f*300)%98),2,2,1,'#ffffff')
    }
    box(-20*Math.cos(73*f),68,40*Math.cos(73*f),4,2,ink)
   }
   return
  }
  const transfer=kind==='transfer',bottle=kind!=='empty',drain=transfer?ease((t-.4)/.36):1
  if(transfer){
   const lift=ease(t/.32),leave=ease((t-.76)/.24)
   c.save();c.translate(-80+80*lift+160*leave,-80);c.rotate(-1.95*lift)
   box(-30,0,60,56*(1-drain),3,tint());glass(-31,-2,62,61,5);c.restore()
   if(drain>0&&drain<1)box(-1,-80,2,167-112*drain,1,'#93b1ce')
  }
  const testing=kind==='shake'||kind==='finish',shaken=kind==='shake'
  const effect=trial(t)
  if(shaken){kind='pack';cover=0}
  const swing=testing?effect.swing:0
  const packed=kind==='pack'
  const closed=cover??(ease((t-.36)/.27)-ease((t-.77)/.23))
  const enter=shaken?1-ease(t/.12)*(1-ease((t-.9)/.1)):ease(t/.34),gap=(1-closed)*enter
  if(packed){
   c.translate(-74*gap,0);c.scale(1-.18*gap,1-.18*gap)
   c.save();c.translate(0,282*(1-enter))
   box(-71,-115,142,226,3,'#dedbd4','#90969b')
   box(-65,-109,130,214,2,'#afada7')
   box(-61,-106,122,208,2,'#efede6')
   c.restore()
  }
  c.save()
  if(testing){c.translate(28*swing,0);c.rotate(-.22*swing)}
  if(kind==='turn'){c.translate(22*wave*Math.sin(t*3*Math.PI),0);c.rotate(.12*wave*Math.sin(t*3*Math.PI))}
  if(kind==='turn')c.scale(.78+.22*Math.cos(4*Math.PI*f),1)
  glass(-13,-60,26,25,3)
  if(bottle&&drain){
   const level=87-112*drain,dy=testing?10*swing+5*Math.sin(34*Math.PI*t)*ease((t-.21)/.15)*(1-ease((t-.54)/.22)):kind==='turn'?wave*(6*Math.sin(3*Math.PI*t)+3*Math.sin(9*Math.PI*t)):0
   c.beginPath();c.moveTo(-50,level+dy);c.quadraticCurveTo(0,level-2,50,level-dy)
   c.lineTo(50,87);c.lineTo(-50,87);c.closePath();c.fillStyle=tint();c.fill();c.strokeStyle='#718d9a85';c.lineWidth=1;c.stroke()
  }
  glass(-56,-46,112,142,18)
  for(let j=-48;j<=48;j+=6)box(j,-35,1.6,121,1,'#ffffff88')
  if(testing){
   for(let j=0;j<76;j++){
    const b=bubble(j,t);if(!b)continue
    c.beginPath();c.arc(b.x*61,-b.y*60,b.r*60,0,2*Math.PI)
    c.fillStyle='#ffffffac';c.fill();c.strokeStyle='#7690a689';c.lineWidth=.46;c.stroke()
   }
  }
  if(['finish','seal','label','pack','turn','peek'].includes(kind)){
   const offset=kind==='seal'?240*(1-ease(t/.67)):testing?-5*effect.press:0
   box(0,-61-offset,2,137,1,'#abbccd77');box(-14,-74-offset,28,21,1,silver(-14,28))
   box(-32,-104-(kind==='seal'?64*(1-ease((t-.52)/.48)):testing?42*effect.lift:0),64,42,5,silver(-32,64))
   if(testing){
    if(effect.lift>.25)box(-3,-66-offset,6,5,2,ink)
    const h=canvas.clientHeight
    puff(effect.age,canvas,.5,.5-(63+offset)*Math.min(canvas.clientWidth,h)/(300*h))
   }
   if(kind!=='seal'&&kind!=='finish'){
    const x=kind==='label'?200*(1-f):0
    c.save();c.translate(x,0)
    if(kind==='turn')c.scale(Math.max(0,Math.cos(f*Math.PI*2)),1)
    box(-42,-17,84,79,1,ink);text('I S H Q',0,1,10,'white');text(title,0,28,16,'white',74);text('50 ML',0,48,7,'white')
    c.restore()
   }
  }
  c.restore()
  if(kind==='pack'){
   c.translate(180*gap,-290*(1-enter))
   box(-71,-115,142,226,3,'#e6e3dd','#a8a9a8');box(-60,-100,120,196,1,ink)
   text('I S H Q',0,-57,16,'white');text(title,0,0,22,'white',108);text('EAU DE PARFUM',0,51,9,'white')
   box(-71,68,142,4,1,silver(-71,142))
  }
 }
 const restore=n=>frame(n===-2?'empty':n===4?'filled':'jar')
 restore(-2)
 return {restore,reset:()=>restore(0),write:n=>{title=n},preview:on=>timeline(matchMedia('(prefers-reduced-motion: reduce)').matches?1:1300,t=>frame('pack',1,null,on?ease(t):1-ease(t))),animate:(k,ms,d,report)=>timeline(ms,t=>{report?.(t);frame(k,t,d)})}
}
