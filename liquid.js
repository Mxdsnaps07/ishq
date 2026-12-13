// Damped first slosh mode. Integrate in screen space, then project onto the rotating glass.
export function water(){
 let last,magnification=1,angle=0,x=0,speed=0,height=0,velocity=0,phase=0
 return (yaw,position,tilt,quiet,now=performance.now(),zoom=1)=>{
  const gap=now-last
  if(last===undefined||quiet){
   height=velocity=speed=phase=0
  }else if(gap<5)return {slope:height,phase,active:true}
  else{
   const dt=Math.min(.065,gap/1000),clamp=v=>Math.max(-1,Math.min(1,v))
   const change=(yaw-angle)*.11+(position-x)*.28+(zoom-magnification)*.22
   const motion=clamp(change/dt)
   velocity-=Math.tanh(change*44)*.68
   velocity-=2.2*(motion-speed)
   speed=motion
   const n=Math.ceil(dt*120),h=dt/n
   for(let i=0;i<n;i++){
    velocity+=(-245*(height+tilt)-6.1*velocity)*h
    height+=velocity*h
    if(Math.abs(height)>.17){height=.17*Math.sign(height);velocity*=-.28}
   }
   phase+=dt*19
  }
  last=now;magnification=zoom;x=position;angle=yaw
  return {slope:height,phase,active:Math.abs(velocity)+Math.abs(height+tilt)>.002||Math.abs(speed)>.005}
 }
}
export function fluidMesh(liquid,rim){
 const pool=liquid.geometry.attributes.position,flat=pool.array.slice()
 const edge=rim.geometry.attributes.position,ring=edge.array.slice()
 let previous
 return function deform(yaw,slope,phase,pitch=0){
  const scale=liquid.scale.y
  const cross=Math.max(-.15,Math.min(.15,Math.tan(pitch)))
  const norm=Math.max(1,Math.hypot(slope,cross)/.17)
  const a=slope/norm,depth=cross/norm
  if(!a&&!depth&&previous===0)return
  previous=Math.abs(a)+Math.abs(depth)
  const cs=Math.cos(yaw),sn=Math.sin(yaw),ripple=.018*Math.min(1,Math.abs(a)*9)*Math.sin(phase)
  const rise=(x,z)=>a*(x*cs+z*sn)+depth*(z*cs-x*sn)+ripple*(x*x-z*z)
  for(let i=0;i<pool.count;i++){
   const j=i*3
   if(flat[j+1]>0)pool.setY(i,flat[j+1]+rise(flat[j],flat[j+2])/Math.max(.35,scale))
  }
  // The ring is rotated 90 degrees around X. Move its local Z to follow the surface.
  for(let i=0;i<edge.count;i++){
   const j=i*3
   edge.setZ(i,ring[j+2]-rise(ring[j],ring[j+1]))
  }
  pool.needsUpdate=edge.needsUpdate=true
  liquid.geometry.computeVertexNormals()
 }
}
