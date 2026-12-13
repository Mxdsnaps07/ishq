import {smooth} from './ritual.js'

// A pair of silk-thin scent trails, followed by two waves from the closing cap.
// Use one spatial curve for the WebGL mesh and the orthographic canvas renderer.
export function strand(h,j){
 const p=h.p,second=j%2
 if(j>1){
  const t=(p-.829-second*.019)/.125
  if(t<=0||t>=1)return null
  return {alpha:.65*(1-t)**2,point(u){
   const a=u*2*Math.PI,r=.445+1.04*(1-(1-t)**2)
   return {x:r*Math.cos(a),z:r*Math.sin(a),y:1.016-t*.26+t*.115*Math.cos(a*2+t*4),w:.006+.009*(1-t)}
  }}
 }
 const infuse=p>.26&&p<.506
 const t=infuse?(p-.26)/.246:h.arrival
 if(!(t>0&&t<1)||(!infuse&&p>.12))return null
 const head=smooth(0,.8,t),tail=smooth(.22,1,t)
 const alpha=smooth(0,.19,t)*(1-smooth(.72,1,t))
 return {alpha:alpha*(second?.44:.72),point(u){
  const k=tail+(head-tail)*u
  const a=k*8.7+second*.25+t*1.7-2.8
  const neck=infuse?smooth(.68,1,k):0
  const radius=(1.24+.13*Math.cos(k*6)+second*.064)*(1-neck)
  const y=infuse?(-.9+3.55*k)*(1-neck)+neck*1.035:-1.45+2.8*k
  return {x:radius*Math.cos(a),z:radius*Math.sin(a),y:y+(.23*Math.sin(a)+second*.08)*(1-neck),
   w:(second?.009:.041)*Math.sin(Math.PI*u)**.72*(.68+.32*Math.sin(a*2))}
 }}
}
const steps=96
export function ribbons3D(T,scene){
 const pieces=Array.from({length:4},()=>{
  const geo=new T.BufferGeometry(),indices=[]
  geo.setAttribute('position',new T.BufferAttribute(new Float32Array((steps+1)*6),3))
  for(let k=0;k<steps*2;k+=2)indices.push(k,k+1,k+2,k+2,k+1,k+3)
  geo.setIndex(indices)
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide}))
  mesh.frustumCulled=false;mesh.material.forceSinglePass=true;scene.add(mesh)
  return mesh
 })
 return (h,color)=>pieces.forEach((mesh,j)=>{
  const curve=strand(h,j)
  mesh.visible=!!curve
  if(!curve)return
  mesh.position.set(h.x,h.y,0);mesh.scale.setScalar(h.scale);mesh.rotation.z=h.tilt
  mesh.material.color.set(j%2?'#fffaf1':color);mesh.material.opacity=curve.alpha
  const attr=mesh.geometry.attributes.position
  for(let n=0;n<=steps;n++){
   const {x,y,z,w}=curve.point(n/steps)
   attr.setXYZ(2*n,x,y+w,z);attr.setXYZ(2*n+1,x,y-w,z)
  }
  attr.needsUpdate=true
 })
}
export function ribbons2D(ctx,h,color,front){
 ctx.save()
 for(let j=0;j<4;j++){
  const curve=strand(h,j)
  if(!curve)continue
  ctx.fillStyle=j%2?'#fffaf1':color;ctx.globalAlpha=curve.alpha
  let a=curve.point(0)
  ctx.beginPath()
  for(let n=1;n<=steps;n++){
   const b=curve.point(n/steps)
   if((a.z+b.z>=0)===front){
    const y=-a.y+.065*a.z,v=-b.y+.065*b.z
    ctx.moveTo(a.x,y-a.w);ctx.lineTo(b.x,v-b.w);ctx.lineTo(b.x,v+b.w);ctx.lineTo(a.x,y+a.w);ctx.closePath()
   }
   a=b
  }
  ctx.fill()
 }
 ctx.restore()
}
