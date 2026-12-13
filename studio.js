import {water,fluidMesh} from './liquid.js?v=60'
import * as T from './three.js'
import {canvas,r,s,cam,sun,gold,black,texture,bottle,printLabel} from './flacon.js?v=4'
const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches,colors=['#327abb','#cb882d','#078458','#bd4925','#313579'];
const make=i=>bottle([data[i].n,'',colors[i]],i);
let last=-100,mouse=0;
addEventListener('pointermove',e=>mouse=e.clientX/innerWidth-.5);
if(!canvas.isConnected){
 const views=data.map((d,i)=>{
 let pair=[document.querySelectorAll('.hero-bottle')[i],document.querySelectorAll('.product-art')[i]].map(el=>{
 let c=document.createElement('canvas');c.width=320;c.height=540;el.append(c);return c.getContext('2d')});
 return {...make(i),pair}});
 r.setSize(320,540,false);cam.top=1.8;cam.bottom=-1.8;cam.right=1.8*320/540;cam.left=-cam.right;cam.updateProjectionMatrix();
 function tick(now){requestAnimationFrame(tick);if(now-last<40)return;last=now;
 let p=Number(document.querySelector('.home-hero').style.getPropertyValue('--p'))||0;
 sun.position.x=quiet?3:4*Math.sin(now/2200);
 for(const v of views)v.group.visible=false;
 views.forEach(({body,group,pair},i)=>{
 let visible=pair.filter(c=>{let b=c.canvas.getBoundingClientRect();return b.bottom>0&&b.top<innerHeight});
 if(!visible.length)return;
 let hover=visible.some(c=>c.canvas.parentNode.closest('a').matches(':hover,:focus-visible'));
 group.visible=true;
 let u=Math.max(0,Math.min(1,p*2-i*.25));
 body.rotation.y=quiet?0:u*u*(3-2*u)*Math.PI*2+mouse*.32+.11*Math.sin(now/1100+i)+(hover?.6:0);
 body.rotation.x=quiet?0:Math.sin(u*Math.PI)*.25;
 group.position.y=quiet?0:.045*Math.sin(now/850+i)+(hover?.1:0);
 r.render(s,cam);for(const c of visible){c.clearRect(0,0,320,540);c.drawImage(canvas,0,0);c.canvas.parentNode.querySelector('img').hidden=true}
 group.visible=false})
 }requestAnimationFrame(tick)
}else{
const i=window.scent,{group,body,label,juice,meniscus}=make(i),flow=fluidMesh(juice,meniscus),slosh=water();
function styleBottle(){const v=window.selection;if(!v)return
gold.color.set({'Gold':0xedc280,'Silver':0xf4f7fa,'Rose gold':0xe5997c}[v.finish])
printLabel(label.image.getContext('2d'),data[i].n,v.size,v.label);label.needsUpdate=true}
styleBottle();addEventListener('variant',styleBottle)

function resize(){let w=canvas.clientWidth,h=canvas.clientHeight;r.setPixelRatio(Math.min(devicePixelRatio,i===4?1.25:1.6));r.setSize(w,h,false);cam.top=3;cam.bottom=-3;cam.right=3*w/h;cam.left=-cam.right;cam.updateProjectionMatrix()}
new ResizeObserver(()=>{resize();if(i===4)prepared=false}).observe(canvas);resize();
const dust=new T.BufferGeometry(),vertices=[];
for(let j=0;j<520;j++)vertices.push(Math.random()*18-9,Math.random()*10-5,Math.random()*6-5);
dust.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
const motes=new T.Points(dust,new T.PointsMaterial({color:data[i].accent,size:i===4?.024:.015,transparent:true,opacity:.52}));s.add(motes);
const orbit=new T.Group();s.add(orbit);
for(let j=0;j<3;j++){const ring=new T.Mesh(new T.TorusGeometry(2.1+j*.17,.006,6,144),new T.MeshBasicMaterial({color:data[i].accent,transparent:true,opacity:.33}));ring.rotation.x=j*.36;ring.rotation.y=j*.45;orbit.add(ring)}
const ornaments=new T.Group();s.add(ornaments);
function jewel(geometry,material,x,y,angle){
 const obj=new T.Mesh(geometry,material);obj.position.set(x,y,0);obj.rotation.z=angle;ornaments.add(obj);return obj
}
if(i===1){
 for(let n=0;n<72;n++){let a=n*Math.PI/36;let ray=jewel(new T.CylinderGeometry(.003,.012,n%3?.16:.37,5),gold,2.26*Math.sin(a),2.26*Math.cos(a),-a)}
}else if(i===3){
 const petal=new T.SphereGeometry(1,16,10),rose=new T.MeshStandardMaterial({color:0xde633f,roughness:.46,metalness:.23});
 for(let n=0;n<24;n++){let a=n*2.4;let leaf=jewel(petal,rose,Math.sin(a)*(1.8+n%4*.29),Math.cos(a)*2.28,a);leaf.scale.set(.085,.21,.023);leaf.rotation.x=a*.44}
}else if(i===4){
 for(let n=0;n<16;n++){let a=n*2.4;jewel(new T.OctahedronGeometry(.018+n%4*.013),gold,Math.sin(a)*2.36,Math.cos(a)*2.25,a)}
 jewel(new T.TorusGeometry(.45,.032,10,80,4.65),gold,1.52,1.68,1.14)
}
let down=null,offset=0;
canvas.onpointerdown=e=>{down=e.clientX;canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(down!=null){offset+=(e.clientX-down)*.014;down=e.clientX}};
canvas.onpointercancel=canvas.onpointerup=()=>down=null;
const lunar=i===4&&!document.body.classList.contains('nightfilm');
let prepared=false;
function tick(now){requestAnimationFrame(tick);if(now-last<30)return;last=now;
let {p,k}=window.motion,mobile=innerWidth<=720&&!(innerWidth>=550&&innerHeight<620),fade=1-(1-k)**3;
if(lunar){
 if(prepared&&k<1)return;
 if(!prepared){prepared=true;k=1;p=0}
}else if(!k)return;
group.position.x=mobile?0:cam.right*.38*k;group.position.y=mobile?.92:0;if([1,3,4].includes(i)){group.position.x=mobile?0:cam.right*.38;group.position.y-=.17*(1-k);fade=.94+.06*k;orbit.visible=ornaments.visible=motes.visible=false}if(i===0){let scale=Math.max(cam.right/110,6/124);group.position.x+=(25*scale-Math.max(0,220*scale-2*cam.right)*.1)*(1-k);group.position.y=group.position.y*k-21*scale*(1-k)}
if(document.body.classList.contains("nightfilm")){group.position.set(0,(1-k)*-.43,0);fade=.74+.26*k}
group.scale.setScalar(fade*(mobile?Math.min(.91,cam.right*.88):1.22+.18*Math.sin(p*Math.PI)));
body.rotation.y=offset+(quiet?0:Math.PI*2*(3*p-Math.sin(6*Math.PI*p)/(2*Math.PI))+(1-k)*([1,3,4].includes(i)?.45:2.6)+mouse*.4);
if(document.body.classList.contains("nightfilm"))body.rotation.y=offset+(quiet?0:(1-k)*1.9+mouse*.18);
body.rotation.z=quiet?0:.11*Math.sin(p*Math.PI*2);
const fluid=slosh(body.rotation.y,group.position.x,body.rotation.z,quiet,now,group.scale.x*(window.visualViewport?.scale||1))
flow(body.rotation.y,fluid.slope,fluid.phase)
sun.position.x=quiet?3:4*Math.sin(now/1900+p*7);
orbit.position.copy(group.position);orbit.position.z=-3;orbit.scale.setScalar(mobile?.68:1);
ornaments.position.copy(orbit.position);ornaments.scale.copy(orbit.scale);ornaments.rotation.z=quiet?0:p*1.6+now*.00007; if(!quiet){motes.rotation.z=now*.000025+p*.5;orbit.rotation.z=p*2+now*.0001;orbit.rotation.x=.35+p*2}
r.render(s,cam);document.querySelector('.still').hidden=true;if(lunar&&window.motion.k===0)setTimeout(()=>window.dispatchEvent(new Event('isha-ready')),350)}
requestAnimationFrame(tick)}
