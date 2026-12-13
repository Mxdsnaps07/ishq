// City centres in India. No location permission or external requests.
export const cities = new Map(Object.entries({
 Bengaluru:[12.9716,77.5946],Ahmedabad:[23.023,72.571],Bhopal:[23.26,77.41],
 Chennai:[13.083,80.271],Delhi:[28.61,77.21],Hyderabad:[17.385,78.487],
 Jaipur:[26.91,75.79],Kochi:[9.93,76.27],Kolkata:[22.573,88.364],
 Koppal:[15.35,76.155],Kozhikode:[11.26,75.78],Lucknow:[26.85,80.95],
 Mangaluru:[12.914,74.856],Mumbai:[19.076,72.878],Mysuru:[12.296,76.639],
 Pune:[18.52,73.86],Srinagar:[34.084,74.797],Thiruvananthapuram:[8.52,76.94]
}))
const rad=Math.PI/180, day=86400000, offset=330
const sin=x=>Math.sin(x*rad),cos=x=>Math.cos(x*rad)
// Solar declination and equation of time, refined at each event.
// Karachi twilight 18° both ends, standard Shafi‘i Asr shadow factor 1.
export function schedule(midnight,city){
 const [lat,lon]=cities.get(city)
 function event(sign,altitude){
  let minutes=720+offset-4*lon
  for(let k=0;k<3;k++){
   const d=midnight/day+(minutes-offset)/1440-10957.5
   const g=357.529+.98560028*d,L=(280.459+.98564736*d)%360
   const lambda=L+1.915*sin(g)+.020*sin(2*g),epsilon=23.439-.00000036*d
   const dec=Math.asin(sin(epsilon)*sin(lambda))/rad
   const ra=Math.atan2(cos(epsilon)*sin(lambda),cos(lambda))/rad
   const eq=((L-ra+540)%360)-180
   const h=altitude==='asr'?Math.atan(1/(1+Math.tan(Math.abs(lat-dec)*rad)))/rad:altitude
   const angle=sign?Math.acos((sin(h)-sin(lat)*sin(dec))/(cos(lat)*cos(dec)))/rad:0
   minutes=720+offset-4*(lon+eq)+sign*4*angle
  }
  return sign?Math.round(minutes):Math.ceil(minutes)
 }
 return [event(-1,-18),event(-1,-.833),event(0,0),event(1,'asr'),event(1,-.833),event(1,-18)]
}
export function moment(now,city){
 const local=now+offset*60000,midnight=Math.floor(local/day)*day
 const m=Math.floor((local-midnight)/60000),times=schedule(midnight,city)
 const slot=times.filter(t=>t<=m).length
 return {times,slot,index:[4,0,0,1,2,3,4][slot],midnight}
}
export function shade(i){
 const d=data[i]
 if(!d?.deep)return
 const style=document.documentElement.style
 for(const [key,v] of Object.entries({pine:d.deep,glow:d.glow,accent:d.accent,deep:d.deep}))style.setProperty('--'+key,v)
 document.documentElement.dataset.scent=d.n
}
const key='ishq-city'
let city='Bengaluru'
function restore(){try{const c=localStorage.getItem(key);if(cities.has(c))city=c}catch{}}
restore()
export const current=()=>moment(Date.now(),city)
const fmt=m=>((Math.floor(m/60)%12)||12)+':'+String(m%60).padStart(2,'0')+(m<720?' am':' pm')
export function clock(mast,fixed){
 const button=mast.querySelector('#clockButton')
 const dialog=document.createElement('dialog')
 dialog.id='timing';dialog.setAttribute('aria-labelledby','timingTitle')
 dialog.innerHTML=`<form method="dialog"><button aria-label="Close">×</button></form><small>ISHQ / Five moments</small><h2 id="timingTitle">Today’s rhythm</h2><label>City <select></select></label><div id="ranges"></div><p>Estimated in IST · Shafi‘i Asr · Karachi 18° / 18°. Local mosque times may vary.</p><p>After sunrise, Fajr stays as the morning fragrance until Zuhr. Morning is outside Fajr prayer time.</p>`
 document.body.append(dialog)
 const select=dialog.querySelector('select')
 for(const name of cities.keys())select.add(new Option(name,name))
 let last='',timer
 function tick(force=false){
  clearTimeout(timer)
  const {index,slot,times,midnight}=current(),id=city+':'+midnight+':'+slot
  if(last!==id||force){
   last=id
   const names=['Fajr','Morning','Zuhr','Asr','Maghrib','Isha']
   const active=(slot+5)%6
   const start=slot?times[active]:schedule(midnight-day,city)[5]
   const end=slot===6?schedule(midnight+day,city)[0]:times[slot]
   button.textContent=city+' · '+names[active]+' · '+fmt(start)+' – '+fmt(end)+' IST  ⌄'
   select.value=city
   dialog.querySelector('#ranges').replaceChildren(...names.map((n,j)=>{
    const row=document.createElement('div'),title=document.createElement('b')
    title.textContent=n
    row.append(title,fmt(times[j])+' – '+fmt(times[j+1]??schedule(midnight+day,city)[0]))
    if(active===j&&slot)row.setAttribute('aria-current','time')
    return row
   }))
   if(fixed>=0)shade(fixed)
   else if(document.getElementById('hero'))window.dispatchEvent(new CustomEvent('momentchange',{detail:{index,force}}))
   else shade(index)
  }
  timer=setTimeout(()=>tick(),60010-Date.now()%60000)
 }
 select.onchange=()=>{
  if(!cities.has(select.value))return
  city=select.value
  try{localStorage.setItem(key,city)}catch{}
  tick(true)
 }
 button.onclick=()=>dialog.showModal()
 addEventListener('pageshow',()=>{restore();tick()})
 addEventListener('storage',e=>{if(e.key===key){restore();tick(true)}})
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()})
 tick()
}
