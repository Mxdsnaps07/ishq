function citrus(scene){
 const layer=document.createElement('canvas'),ctx=layer.getContext('2d'),fruit=new Image();
 fruit.src='assets/lemon-mint.webp';
 layer.style.cssText='pointer-events:none;opacity:1;z-index:3;width:100%;height:100%;position:absolute;inset:0';
 layer.setAttribute('aria-hidden','true');scene.append(layer);
 let seed=18;const random=()=>((seed=seed*16807%2147483647)/2147483647);
 const drops=Array.from({length:225},(_,j)=>({a:j*2.39996,v:.3+random()*.98,r:1+random()*5,life:.65+random()*.92,twist:random()*20}));
 const clamp=x=>Math.min(1,Math.max(0,x));
 return (time,elapsed)=>{
 const w=scene.clientWidth,h=scene.clientHeight,scale=Math.max(w/220,h/124),dpr=Math.min(devicePixelRatio,1.6);
 if(layer.width!==Math.round(w*dpr)||layer.height!==Math.round(h*dpr)){layer.width=Math.round(w*dpr);layer.height=Math.round(h*dpr)}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 if(elapsed<0){
 if(time<1.35||time>=5.69||!fruit.naturalWidth)return;
 const u=clamp((time-1.35)/3.97),ease=u*u*(3-2*u),bite=clamp((time-5.36)/.33);
 const shift=Math.max(0,220*scale-w)*.1;const x=(w/2+16*scale-shift)*ease+(1-ease)*(-.14*w)+9*scale*bite;
 const y=h/2+27*scale*ease+Math.sin(time*3.3)*h*.075*(1-ease)-6*scale*bite;
 const size=Math.min(w*.47,scale*(52-23*ease+15*Math.sin(ease*Math.PI)))*(1-.92*bite*bite);
 ctx.save();ctx.translate(x,y);ctx.rotate(-.05+Math.sin(time*2.8)*.17);
 ctx.shadowColor='#041728a8';ctx.shadowBlur=12;ctx.shadowOffsetY=6;
 ctx.scale(1,1-.5*bite);ctx.drawImage(fruit,-size/2,-size/3,size,size*2/3);ctx.restore();return;
 }
 const x=w/2+25*scale-Math.max(0,220*scale-w)*.1,y=h/2+21*scale,unit=Math.min(w,h)/650;
 ctx.save();ctx.translate(x,y);
 const radius=(.1+elapsed)*h*.9,g=ctx.createRadialGradient(0,0,0,0,0,radius);
 g.addColorStop(0,'#fffde5');g.addColorStop(.28,'#ffe070cb');g.addColorStop(1,'#ffd61500');
 ctx.globalAlpha=clamp(1-elapsed*1.7);ctx.fillStyle=g;ctx.fillRect(-w,-h,w*2,h*2);
 drops.forEach(({a,v,r,life,twist},j)=>{
 const t=elapsed/life;if(t>=1)return;
 const dist=h*v*(1-Math.exp(-2.7*elapsed));
 ctx.save();ctx.translate(Math.cos(a)*dist,Math.sin(a)*dist+h*.4*elapsed*elapsed);ctx.rotate(a);
 ctx.globalAlpha=clamp((1-t)*2);ctx.scale(unit,unit);
 if(j%10===0){
 ctx.rotate(t*twist);ctx.beginPath();ctx.arc(0,0,14+r*2,-.65,.65);ctx.lineTo(0,0);ctx.closePath();ctx.fillStyle='#fff4a1';ctx.fill();ctx.strokeStyle='#f5c400';ctx.lineWidth=3;ctx.stroke();
 }else{
 ctx.fillStyle=j%3?'#ffdb41dc':'#cff5ffce';ctx.beginPath();ctx.ellipse(0,0,r*(1+4*Math.exp(-elapsed*6)),r*.72,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='white';ctx.beginPath();ctx.arc(0,-r*.35,r*.28,0,7);ctx.fill()
 }ctx.restore()
 });ctx.restore()
 }}
