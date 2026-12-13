export function printLabel(c,name,ml=50,custom=''){
 c.save();c.scale(c.canvas.width/512,c.canvas.height/480)
 const palette=new Map([
  ['Fajr',['#051e3e','#194b6b','#584769']],
  ['Zuhr',['#482909','#8d591b','#45270c']],
  ['Asr',['#05271f','#11523f','#172e27']],
  ['Maghrib',['#40162c','#943a2b','#45172e']],
  ['Isha',['#090d24','#282858','#0b142d']]
 ])
 const paper=c.createLinearGradient(60,0,455,480),ink='#f6f8ff'
 ;(palette.get(name)||['#0a1e1c','#245148','#091a18']).forEach((color,j)=>paper.addColorStop(j/2,color))
 c.fillStyle=paper;c.fillRect(0,0,512,480)
 for(let i=0;i<12000;i++){c.fillStyle=i%2?'#ffffff14':'#1e160a12';c.fillRect(Math.random()*512,Math.random()*480,1,.75)}
 const foil=c.createLinearGradient(20,90,456,200)
 ;['#8b99ab','#ffffff','#bac6d4','#ffffff','#a9b2c0'].forEach((col,k)=>foil.addColorStop(k/4,col))
 c.strokeStyle=foil;c.lineWidth=6;c.strokeRect(5,5,502,470);c.lineWidth=1.7;c.strokeRect(18,18,476,444)
 c.textAlign='center';c.fillStyle=ink;c.font='42px Georgia,serif';c.fillText('I S H Q',256,84)
 c.save();c.translate(256,149);c.lineWidth=3.5;c.fillStyle=foil;c.lineCap='round'
 function line(x,y,u,v){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 function star(x,y,r){c.beginPath();for(let j=0;j<8;j++){let a=j*Math.PI/4,k=j%2?r*.28:r;c.lineTo(x+k*Math.cos(a),y+k*Math.sin(a))}c.closePath();c.fill()}
 function rays(n,start,span,r,length){for(let i=0;i<n;i++){let a=start+i*span/(n-1),x=Math.cos(a),y=Math.sin(a),d=r+length*(i%2?.6:1);line(x*r,y*r,x*d,y*d)}}
 function disc(r){c.beginPath();c.arc(0,0,r,0,2*Math.PI);c.fill()}
 if(name==='Fajr'){
  star(0,-23,21);star(-44,-7,7);star(44,-7,7)
  for(let i=0;i<3;i++){c.beginPath();c.moveTo(-86+i*17,22+i*9);c.quadraticCurveTo(0,-9+i*14,86-i*17,22+i*9);c.stroke()}
 }else if(name==='Zuhr'){
  disc(21);rays(24,0,Math.PI*23/12,28,17);line(-76,0,-54,0);line(54,0,76,0)
 }else if(name==='Asr'){
  c.translate(27,-6);disc(18);rays(13,0,Math.PI*2,25,11)
  line(-85,12,-85,40);line(-85,40,25,40);line(-85,40,-115,32);line(-79,24,-15,24)
 }else if(name==='Maghrib'){
  c.translate(0,8);c.beginPath();c.arc(0,0,35,Math.PI,2*Math.PI);c.fill()
  line(-80,0,80,0);line(-54,12,54,12);line(-30,24,30,24);line(-12,36,12,36)
 }else if(name==='Isha'){
  c.beginPath();c.arc(-7,0,40,-1.56,.38,true);c.bezierCurveTo(-6,20,-27,-14,-7,-40);c.fill()
  star(29,-19,16);star(57,6,7);star(-66,-15,6)
 }else{star(0,0,40);star(-48,0,12);star(48,0,12)}
 c.restore()
 c.fillStyle=ink;c.font='italic 111px Georgia,serif';c.fillText(name,256,299,420)
 c.fillStyle=foil;c.font=custom?'italic 34px Georgia':'22px Georgia';c.fillText(custom||({Fajr:'0 1   /   D A W N',Zuhr:'0 2   /   N O O N',Asr:'0 3   /   A F T E R N O O N',Maghrib:'0 4   /   S U N S E T',Isha:'0 5   /   N I G H T'}[name]||'P R I V A T E   B L E N D'),256,365,405)
 c.fillStyle=ink;c.font='21px Arial';c.fillText('EAU DE PARFUM     ·     '+ml+' ML',256,425);c.restore()
}
