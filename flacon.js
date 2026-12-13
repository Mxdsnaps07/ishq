import {flacon} from './glass.js?v=4'
import * as T from './three.js';
const canvas=document.querySelector('#stage')||document.createElement('canvas'),r=new T.WebGLRenderer({canvas,alpha:true,antialias:true}),s=new T.Scene(),cam=new T.OrthographicCamera(-5,5,4,-4,.1,50);
cam.position.set(0,.48,12);cam.lookAt(0,0,0);
function texture(w,h,paint){let c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'));let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const env=texture(1024,512,c=>{c.fillStyle='#15191e';c.fillRect(0,0,1024,512);for(let [x,w] of [[0,75],[108,16],[230,150],[480,32],[590,90],[765,12],[805,130]]){let g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#fff');g.addColorStop(1,'#4b535c');c.fillStyle=g;c.fillRect(x,30,w,350)}c.fillStyle='#f5f8ff';c.fillRect(0,390,1024,122)});
env.mapping=T.EquirectangularReflectionMapping;s.environment=env;
s.onBeforeRender=()=>{if(s.environmentRotation)s.environmentRotation.y=.16*sun.position.x}
const sun=new T.DirectionalLight(0xffffff,2.2);sun.position.set(4,6,4);s.add(sun,new T.HemisphereLight(0xf8fbff,0x999fa9,.8));
const gold=new T.MeshStandardMaterial({metalness:.95,roughness:.135,color:0xf4f7fa}),black=new T.MeshStandardMaterial({color:0x201c17,roughness:.23,metalness:.4});
const shade=texture(256,256,c=>{let g=c.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'#35200099');g.addColorStop(1,'#35200000');c.fillStyle=g;c.fillRect(0,0,256,256)});
const finish=texture(1024,512,c=>{
 let g=c.createLinearGradient(0,0,1024,0)
 for(const [x,v] of [[0,166],[.19,206],[.28,245],[.33,140],[.44,193],[.49,255],[.53,247],[.64,138],[.79,242],[1,166]])g.addColorStop(x,'rgb('+[v,v,v]+')')
 c.fillStyle=g;c.fillRect(0,0,1024,512)
 for(let j=0;j<2400;j++){
  c.fillStyle=j%2?'#ffffff1a':'#20150414'
  c.fillRect(Math.random()*1024,Math.random()*512,Math.random()*300,.8)
 }
})
const brushed=new T.MeshStandardMaterial({metalness:.96,roughness:.175,map:finish,bumpMap:finish,bumpScale:.001})
brushed.color=gold.color
import {printLabel} from './label.js'
export {printLabel}
function bottle([name,,color],i){
let group=new T.Group(),body=new T.Group();s.add(group);group.add(body);
function mesh(geo,mat,y=0,parent=body){let m=new T.Mesh(geo,mat);m.position.y=y;parent.add(m);m.userData.i=i;return m}
const cap=new T.Group(),pump=new T.Group(),foot=new T.Group();body.add(cap,pump,foot)
function ring(radius,h,y,mat,parent){return mesh(new T.CylinderGeometry(radius,radius,h,96),mat,y,parent)}
const shadow=mesh(new T.PlaneGeometry(3.5,.46),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false}),-1.53,group);shadow.position.z=-.85;
let points=[[0,-1.5],[.77,-1.5],[.85,-1.47],[.89,-1.39],[.89,.45],[.87,.56],[.8,.64],[.32,.79],[.26,.85],[.26,.95],[0,.95]];
let geo=new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),192),v=geo.attributes.position;
for(let j=0;j<v.count;j++){let f=1+.012*Math.cos(48*Math.atan2(v.getX(j),v.getZ(j)));v.setXYZ(j,v.getX(j)*f,v.getY(j),v.getZ(j)*f)}geo.computeVertexNormals();
flacon(mesh,geo,color,pump)
let juice,meniscus
if(name){
 juice=mesh(new T.CylinderGeometry(.827,.815,1.754,96),new T.MeshPhysicalMaterial({color,transparent:true,opacity:.46,metalness:.04,roughness:.08,depthWrite:false}),-.486)
 juice.renderOrder=-2
 meniscus=mesh(new T.TorusGeometry(.815,.012,10,96),new T.MeshStandardMaterial({color:0xffffed,transparent:true,opacity:.46,depthWrite:false}),.39)
 meniscus.rotation.x=Math.PI/2;meniscus.renderOrder=-2
}
ring(.885,.035,-1.39,gold)
ring(.79,.044,-1.495,gold,foot);ring(.76,.035,-1.53,black,foot)
ring(.29,.18,.88,gold);ring(.31,.05,.97,black)
ring(.105,.16,1.05,black,pump);ring(.175,.23,1.225,gold,pump)
let nozzle=ring(.04,.015,1.224,black,pump);nozzle.position.z=.174;nozzle.rotation.x=Math.PI/2
const profile=[[0,.991],[.41,.991],[.442,1.001],[.448,1.013],[.448,1.47],[.444,1.484],[.431,1.497],[.39,1.5],[0,1.5]]
const lathe=new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),384),attr=lathe.attributes.position
for(let j=0;j<attr.count;j++){
 const y=attr.getY(j);if(y<1.01||y>1.475)continue
 const k=1+.002*Math.cos(64*Math.atan2(attr.getX(j),attr.getZ(j)))
 attr.setXYZ(j,attr.getX(j)*k,y,attr.getZ(j)*k)
}
lathe.computeVertexNormals();mesh(lathe,brushed,0,cap)
ring(.453,.063,1.035,gold,cap);ring(.451,.015,1.076,black,cap);ring(.452,.041,1.463,gold,cap)
ring(.362,.004,1.501,gold,cap)
const label=texture(1024,960,c=>printLabel(c,name));label.anisotropy=4
const sticker=mesh(new T.CylinderGeometry(.91,.91,1.07,64,1,true,-.7,1.4),new T.MeshBasicMaterial({map:label}),-.38);
return {group,body,sticker,label,cap,pump,foot,juice,meniscus}}
export {canvas,r,s,cam,sun,gold,black,texture,bottle}
