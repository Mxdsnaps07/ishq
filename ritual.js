export function smooth(a,b,x){
 const f=Math.min(1,Math.max(0,(x-a)/(b-a)))
 return f*f*(3-2*f)
}
export function ritual(p){
 const ramp=(a,b)=>smooth(a,b,p)
 const center=ramp(.012,.16)*(1-ramp(.87,.99)),fade=ramp(.012,.095)*(1-ramp(.9,.99))
 const uncork=ramp(.125,.205)*(1-ramp(.776,.829))
 const pump=ramp(.21,.29)*(1-ramp(.505,.585))
 const aside=ramp(.29,.335)*(1-ramp(.46,.505))
 const spray=ramp(.596,.637)*(1-ramp(.694,.733))
 const click=p>=.853?0:Math.sin(Math.PI*ramp(.829,.853))
 const turn=ramp(.043,.223)+ramp(.827,.945)
 const yaw=2*Math.PI*turn+.99*ramp(.552,.62)*(1-ramp(.7,.79))
 const fill=1-.71*ramp(.14,.33)+.71*ramp(.381,.511)
 const wave=Math.sin(95*(p-.38))*Math.sin(Math.PI*ramp(.38,.592))
 const flash=ramp(.79,.9)*(1-ramp(.9,.98))
 const capY=1.02*uncork+2.21*pump+.026*click
 const zoom=1-.26*uncork-.31*pump+.034*flash
 const phase=p<.145?'01   /   The vessel':p<.33?'02   /   Unseal':p<.505?'03   /   Infusion':p<.595?'04   /   The atomiser':p<.744?'05   /   First mist':p<.83?'06   /   Silver seal':'07   /   The signature'
 return {p,center,fade,capY,pumpY:2.47*pump-.085*spray,side:aside*.96,capX:-.85*aside,zoom,yaw,fill,wave,flash,phase,uncork,offset:-zoom*(.52*uncork+1.01*pump+.022*click)}
}
export function molecule(j,p,clock){
 const k=smooth(.307+j*.00355,.401+j*.00355,p)
 const spiral=smooth(0,.58,k),entry=smooth(.58,1,k)
 const a=j*2.4+clock*.24+p*4+spiral*2.3
 const radius=(1.35+j%5*.13)*(1-spiral)
 const y=(.8*Math.sin(a)+.14*Math.sin(j+clock))*(1-spiral)+spiral*1.22+Math.sin(Math.PI*spiral)*1.2-entry*1.24
 return {x:radius*Math.cos(a),y,z:radius*.72*Math.sin(a),r:(.027+.056*((j*47)%37)/37)*(1-smooth(.71,1,k))}
}
export function mist(j,p){
 const noise=n=>((j*127+n*61)**2%997)/997
 const t=(p-.618-.044*noise(1))/.131
 if(t<=0||t>=1)return null
 const spread=t*(.2+.47*noise(2)),distance=(1.18+noise(3)*1.26)*Math.sqrt(t)
 return {x:.15+distance*.842,y:1.14+distance*(noise(4)-.47)*.56-.15*t*t,z:.1+distance*.54+spread*(noise(5)-.5),r:(.004+.013*noise(6))*Math.sin(Math.PI*t)**.65}
}
