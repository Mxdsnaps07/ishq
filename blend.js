import {lens,trial,bubble,enableSound,hiss} from './atomiser.js?v=61'
let audible=true
try{audible=localStorage.getItem('ishq-score')!=='off'}catch{}
function soundButton(host){
 const btn=document.createElement('button')
 btn.type='button';btn.className='back soundButton'
 function update(){btn.textContent=audible?'Sound on':'Sound off';btn.setAttribute('aria-pressed',String(audible))}
 update();btn.onclick=()=>{audible=!audible;try{localStorage.setItem("ishq-score",audible?"on":"off")}catch{}enableSound(audible);update()}
 host.append(btn)
}
import {water,fluidMesh} from './liquid.js?v=60'
import {doses,ml,smooth,fraction} from './measure.js'
const $=id=>document.getElementById(id),quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
const groups=[
 [['Lemon','Bright citrus','#f3d35a'],['Mint','Cool & green','#66cd92'],['Cardamom','Warm spice','#acbd65'],['Bergamot','Fresh citrus','#c7d866']],
 [['Rose','Velvety floral','#df7a88'],['Jasmine','Creamy white','#fff5d3'],['Lavender','Soft herbal','#ada1da'],['Neroli','Orange blossom','#ffb45d']],
 [['Sandalwood','Smooth woods','#dfa774'],['Vanilla','Soft sweetness','#ffda9b'],['Cedarwood','Dry woods','#b8794c'],['Vetiver','Earthy roots','#90a966']]]
groups[0].push(['Pepper','Dry spice','#67616a'],['Mandarin','Juicy citrus','#ffa646'])
groups[1].push(['Saffron','Rich spice','#e68031'],['Incense','Soft smoke','#867b90'],['Cypress','Resinous green','#518576'])
groups[2].push(['Oud','Deep resin','#693e32'],['Musk','Clean softness','#ded8ca'])
groups[0].push(['Apple','Crisp fruit','#a1c35c'],['Pear','Soft orchard','#c9ce67'],['Pineapple','Tropical tang','#f9bf48'],['Cinnamon','Warm spice','#b86442'],['Grapefruit','Bitter citrus','#ff9179'],['Ginger','Bright heat','#dcb468'],['Juniper','Cool aromatic','#758eb3'])
groups[1].push(['Plum','Juicy stone fruit','#8f5678'],['Peach','Velvet fruit','#f6a36b'],['Freesia','Airy floral','#ffd97d'],['Marine','Watery accord','#52abcb'],['Tea','Leafy green','#92af74'],['Coconut','Creamy fruit','#dfc9b0'],['Iris','Soft powder','#958fcc'],['Cocoa','Dark gourmand','#83543b'])
groups[2].push(['Driftwood','Salted wood','#b2a798'],['Patchouli','Dark earth','#917b54'],['Amber','Golden warmth','#c88e40'],['Guaiac','Smoky wood','#795536'],['Cashmere wood','Soft wood','#ada291'],['Tonka','Toasted warmth','#ac7646'],['Ambergris','Mineral accord','#86969d'])
const families=[
 ['Fresh','Crisp & clean','#88c5c2','Bergamot Mint Lemon Apple','Bergamot Apple Lemon Mint','Marine Plum Neroli Tea','Musk Driftwood Ambergris Vetiver','Tidal dawn'],
 ['Woody','Creamy to smoky','#ab805b','Sandalwood Cedarwood Oud Driftwood Guaiac Cashmere_wood','Cardamom Bergamot Pepper Juniper','Cypress Incense Tea Iris','Sandalwood Cedarwood Oud Driftwood Guaiac Cashmere_wood','Cedar grove'],
 ['Fruity','Orchard & tropical','#dc777d','Pear Apple Pineapple Plum Peach Coconut','Pear Apple Pineapple Mandarin','Freesia Plum Peach Coconut','Patchouli Musk Vanilla Amber','Pear orchard'],
 ['Strong','Bold & resinous','#514464','Oud Incense Saffron Pepper','Pepper Cardamom Cinnamon Ginger','Saffron Incense Rose Cypress','Oud Amber Patchouli Cedarwood','Ember noir'],
 ['Aquatic','Sea air & salt','#62a7d6','Marine Driftwood Ambergris Juniper','Juniper Apple Lemon Grapefruit','Marine Tea Plum Neroli','Driftwood Ambergris Musk Vetiver','Salt air'],
 ['Floral','Petals & blossom','#efa3b0','Rose Jasmine Freesia Iris Neroli Lavender','Mandarin Pear Bergamot Lemon','Rose Jasmine Freesia Iris Neroli Lavender','Musk Vanilla Sandalwood Patchouli','Silk garden'],
 ['Sweet','Creamy & toasted','#ddb16b','Vanilla Tonka Cocoa Coconut','Mandarin Cinnamon Pear Apple','Coconut Cocoa Jasmine Peach','Vanilla Tonka Amber Sandalwood','Vanilla cloud'],
 ['Spicy','Warm & aromatic','#c76743','Cardamom Cinnamon Ginger Pepper Saffron','Cardamom Cinnamon Ginger Pepper','Saffron Incense Rose Tea','Amber Sandalwood Oud Tonka','Spice veil'],
 ['Citrus','Zest & sunshine','#f0c249','Lemon Grapefruit Bergamot Mandarin','Lemon Grapefruit Bergamot Mandarin','Neroli Tea Freesia Marine','Vetiver Musk Cedarwood Driftwood','Zest'],
 ['Green','Leaves & herbs','#84ad78','Tea Mint Cypress Vetiver','Mint Bergamot Juniper Ginger','Tea Cypress Lavender Neroli','Vetiver Cedarwood Musk Patchouli','Tea terrace'],
 ['Amber','Soft resin & spice','#ba8049','Amber Tonka Incense Vanilla','Cinnamon Ginger Bergamot Cardamom','Incense Rose Saffron Iris','Amber Tonka Vanilla Oud','Afterglow'],
 ['Powdery','Soft & airy','#b8aac7','Iris Musk Lavender Cashmere_wood','Pear Bergamot Mandarin Apple','Iris Lavender Freesia Rose','Musk Cashmere_wood Vanilla Sandalwood','Soft linen']
]
const familyNotes=(family,key)=>family[key].split(' ').map(k=>groups.flat().find(n=>n[0]===k.replaceAll('_',' ')))
const tints={Clear:'#e5edf3',Blush:'#ed9baf',Amber:'#e6ac4f',Sky:'#87bdee'}
let preferences=[],tint='Clear',selected=[[],[],[]],lead=null,booster='None'
const summary=()=>(preferences.map(x=>x[0]).join(' + ')||'Manual')+' / '+tint+' · '+recipe()+' · Booster — '+booster
function go(n){
 step=n;notes=selected.flat();view?.restore(step);render()
 if(scrollY>0)scrollTo(0,0)
}
const progression=[0,1,2,0,1,2,1,0,2]
let count=7,cursor=0,picks=[],plan=[],chosenFamily=false
const layers=['Top','Heart','Base']
const layerOf=n=>groups.findIndex(g=>g.includes(n))
const firstFamily=()=>preferences[0]||families[0]
const defaults=[
 ['Apple Bergamot Lemon','Marine Plum Neroli','Musk Driftwood Ambergris'],
 ['Bergamot Cardamom Juniper','Cypress Tea Iris','Sandalwood Cedarwood Driftwood'],
 ['Pear Apple Mandarin','Freesia Peach Plum','Patchouli Musk Amber'],
 ['Pepper Cardamom Ginger','Saffron Rose Incense','Oud Amber Cedarwood'],
 ['Juniper Grapefruit Lemon','Marine Tea Neroli','Driftwood Musk Ambergris'],
 ['Pear Mandarin Bergamot','Rose Jasmine Freesia','Musk Sandalwood Vanilla'],
 ['Mandarin Pear Apple','Coconut Jasmine Cocoa','Vanilla Sandalwood Tonka'],
 ['Cardamom Ginger Cinnamon','Saffron Tea Rose','Sandalwood Amber Tonka'],
 ['Lemon Bergamot Mandarin','Neroli Tea Freesia','Vetiver Musk Cedarwood'],
 ['Mint Bergamot Ginger','Tea Cypress Lavender','Vetiver Cedarwood Musk'],
 ['Bergamot Cardamom Ginger','Incense Iris Rose','Amber Vanilla Sandalwood'],
 ['Pear Bergamot Apple','Iris Freesia Lavender','Musk Cashmere_wood Vanilla']
]
function sync(){
 lead=preferences.length?picks[0]||null:null
 const order=progression.slice(0,count)
 if(preferences.length)order.splice(order.indexOf(lead?layerOf(lead):0),1)
 plan=preferences.length?[-1,...order]:order
 selected=groups.map((g,i)=>picks.filter(n=>g.includes(n)&&layerOf(n)===i))
 notes=selected.flat()
}
function pool(index){
 const i=plan[index],f=firstFamily()
 if(i===-1)return familyNotes(f,3)
 const preferred=familyNotes(defaults[families.indexOf(f)],i)
 const available=preferences.length?preferences.flatMap(f=>familyNotes(f,i+4)):groups[i]
 return [...new Set([...preferred,...available,picks[index]].filter(Boolean))]
}
function suggestion(index){
 const f=firstFamily(),i=plan[index]
 let list=pool(index)
 if(i===-1){
  const key=['Apple','Sandalwood','Pear','Oud','Marine','Rose','Vanilla','Cardamom','Bergamot','Tea','Amber','Iris'][families.indexOf(f)]
  list.sort((a,b)=>Number(b[0]===key)-Number(a[0]===key))
 }else if(lead){
  const pair={Oud:['Cardamom','Incense'],Cedarwood:['Juniper','Cypress'],Guaiac:['Pepper','Incense'],Driftwood:['Bergamot','Tea'],Plum:['Apple','Freesia','Amber'],Mint:['Lemon','Tea','Vetiver']}[lead[0]]?.[i]
  if(pair)list.sort((a,b)=>Number(b[0]===pair)-Number(a[0]===pair))
 }
 return list.find(n=>!picks.includes(n)||picks[index]===n)
}
function visit(i){
 sync();cursor=i;go(i>=count?3:plan[i])
}
function begin(f){
 if(preferences[0]!==f||!chosenFamily){
  preferences=f?[f]:[];picks=[];booster='None'
 }
 chosenFamily=true;visit(0)
}
async function choose(n){
 if(!n||busy)return
 if(picks[cursor]!==n){
  if(cursor===0&&preferences.length&&picks.length&&layerOf(picks[0])===layerOf(n)&&picks.includes(n)){
   const j=picks.indexOf(n);picks[j]=picks[0];picks[0]=n
  }else if(cursor===0&&preferences.length&&picks.length&&layerOf(picks[0])!==layerOf(n)){
   const rest=picks.slice(1).filter(x=>x!==n)
   picks=[n];sync()
   for(let j=1;j<count;j++){
    const k=rest.findIndex(x=>layerOf(x)===plan[j])
    if(k!==-1)picks[j]=rest.splice(k,1)[0]
   }
  }else picks[cursor]=n
  sync()
  await run('drop',quiet?1:400,'Adding '+n[0],n)
 }
 let next=cursor+1
 if(next===count&&notes.length<count)next=plan.findIndex((_,k)=>!picks[k])
 visit(next)
}
function fillRemaining(){
 const added=[]
 sync()
 for(let i=0;i<count;i++){
  if(picks[i])continue
  const n=suggestion(i)
  picks[i]=n;added.push(n);sync()
 }
 return added
}
function readyBlend(){
 const previous=picks
 picks=previous.slice()
 fillRemaining()
 const result=selected.map(g=>g.slice())
 picks=previous;sync()
 return result
}
async function complete(){
 if(!chosenFamily){preferences=[families[0]];chosenFamily=true;picks=[]}
 $('caption').textContent='Preparing your blend'
 fillRemaining()
 visit(count)
}
function showNotes(parent,blend,interactive=false){
 const list=document.createElement('div');list.className='noteList'
 blend.forEach((g,i)=>{
  const row=document.createElement('div');row.className='noteLine'
  const label=document.createElement('small');label.textContent=layers[i];row.append(label)
  for(const n of g){
   const item=document.createElement(interactive?'button':'span')
   item.className='notePill';item.style.setProperty('--dot',n[2]);item.textContent=n[0]
   if(interactive){
    item.setAttribute('aria-label','Replace '+n[0])
    item.onclick=()=>{if(!busy)swap(n,i,item)}
   }
   row.append(item)
  }
  list.append(row)
 })
 parent.append(list)
}
function swap(note,layer,item){
 const index=picks.indexOf(note),editor=$('replaceNote')
 const wasOpen=item.getAttribute('aria-expanded')==='true'
 document.querySelectorAll('.notePill[aria-expanded]').forEach(b=>b.removeAttribute('aria-expanded'))
 editor.replaceChildren()
 if(wasOpen)return
 item.setAttribute('aria-expanded','true')
 const title=document.createElement('div');title.textContent='Replace '+note[0]
 const close=document.createElement('button');close.textContent='Cancel'
 close.onclick=()=>{item.removeAttribute('aria-expanded');editor.replaceChildren();item.focus()}
 title.append(close);editor.append(title)
 const matches=pool(index).filter(n=>layerOf(n)===layer&&!picks.includes(n))
 const extra=groups[layer].filter(n=>!picks.includes(n)&&!matches.includes(n))
 function addChoices(items){
  for(const n of items){
   const b=document.createElement('button');b.className='notePill';b.style.setProperty('--dot',n[2]);b.textContent=n[0];b.title=n[1]
   b.onclick=async()=>{
    if(busy)return
    picks[index]=n;sync()
    await run('drop',400,'Adding '+n[0],n)
    go(3)
    document.querySelectorAll('.noteList button')[notes.indexOf(n)]?.focus({preventScroll:true})
   }
   editor.append(b)
  }
 }
 addChoices(matches)
 if(extra.length){
  if(matches.length){
   const more=document.createElement('button');more.textContent='All '+layers[layer].toLowerCase()+' notes'
   more.onclick=()=>{more.remove();addChoices(extra)}
   editor.append(more)
  }else addChoices(extra)
 }
}
function settings(){
 $('question').innerHTML='<h1>Find your <i>scent.</i></h1><p>Tap a family to build your own, or start with our house blend.</p>'
 if(name)$('question').querySelector('p').textContent='Your label · '+name+' — You can change it after blending.'
 const bar=document.createElement('div');bar.id='quick'
 const label=document.createElement('label');label.textContent='Notes'
 const number=document.createElement('select');number.id='noteCount'
 for(let k=3;k<=9;k++)number.add(new Option(k,k,false,k===count))
 number.onchange=()=>{count=+number.value;picks=picks.slice(0,count);sync();render()}
 label.append(number);bar.append(label)
 const fast=document.createElement('button');fast.className='nextStep';fast.textContent=chosenFamily&&picks.length?'Complete my blend':'Use recommended blend'
 fast.onclick=()=>{if(!busy)complete()};bar.append(fast)
 const info=document.createElement('div')
 info.className='readySummary'
 const blend=readyBlend()
 const heading=document.createElement('small')
 heading.textContent=(chosenFamily?(preferences[0]?.[7]||'My selection'):'Tidal dawn')+'   ·   '+(chosenFamily&&notes.length?notes.length+' chosen, '+(count-notes.length)+' suggested':'Recommended')
 info.append(heading)
 showNotes(info,blend)
 bar.append(info);$('question').append(bar)
 $('recipe').replaceChildren()
 for(const family of families)tile(family,family===(chosenFamily?preferences[0]:families[0]),()=>begin(family))
 action('Choose every note myself',()=>begin(null),false)
 if(chosenFamily)action('Forward →',()=>visit(0),false)
}
function picker(){
 const family=firstFamily(),signature=step===-1
 const current=picks[cursor],best=suggestion(cursor)
 $('phase').textContent='Note '+(cursor+1)+' of '+count+'   /   '+(signature?family[0]:layers[step])
 $('caption').textContent=notes.length+' of '+count+' notes selected'
 $('steps').innerHTML=plan.map((_,i)=>'<b class="'+(i===cursor?'now':picks[i]?'on':'')+'"></b>').join('')
 if(signature)$('question').querySelector('h1').innerHTML=family[0]==='Woody'?'Which <i>wood?</i>':'Your <i>'+family[0].toLowerCase()+'</i> note'
 else if(selected[step].length>0)$('question').querySelector('h1').innerHTML='Your <i>'+layers[step].toLowerCase()+' note.</i>'
 $('question').querySelector('p').textContent=current?'Tap a replacement or move forward to keep '+current[0]+'.':'Tap one note to continue. Forward accepts the suggestion.'
 if(!signature&&preferences.length){
  const select=document.createElement('select');select.setAttribute('aria-label','Second scent family')
  select.add(new Option(family[0]+' only',''))
  families.filter(x=>x!==family).forEach(x=>select.add(new Option(family[0]+' + '+x[0],x[0],false,x===preferences[1])))
  select.onchange=()=>{preferences=[family,...families.filter(x=>x[0]===select.value)];render()}
  $('question').append(select)
 }
 const list=pool(cursor).filter(n=>!picks.includes(n)||n===current||(signature&&n!==current))
 for(const n of list)tile(n,n===(current||best),()=>choose(n),n===best&&!current?'Auto':'')
 const nav=document.createElement('div');nav.id='travel'
 function link(txt,fn){let b=document.createElement('button');b.textContent=txt;b.onclick=()=>{if(!busy)fn()};nav.append(b)}
 link('← Back',()=>cursor?visit(cursor-1):go(-2))
 link('Forward →',()=>choose(current||best))
 $('question').append(nav)
 $('recipe').textContent=recipe()
 action('Complete my blend',complete)
 if(!current&&best)$('recipe').textContent=(notes.length?recipe()+'  ·  ':'')+'Suggested — '+best[0]
}
function options(){
 const panel=document.createElement('div');panel.id='finishOptions'
 function field(title,items,value,onchange){
  const lab=document.createElement('label');lab.textContent=title
  const select=document.createElement('select')
  items.forEach(x=>select.add(new Option(x,x,false,x===value)))
  select.onchange=()=>onchange(select.value);lab.append(select);panel.append(lab)
 }
 field('Perfume colour',Object.keys(tints),tint,x=>{tint=x;view?.restore(3)})
 field('Optional booster',['None','Soft musk','Warm amber','Airy woods'],booster,x=>{booster=x;render()})
 $('recipe').append(panel)
}
function feedback(){
 const names=notes.map(x=>x[0]),strong=names.filter(n=>['Oud','Guaiac','Incense','Cinnamon','Patchouli','Saffron','Pepper'].includes(n))
 const sweet=names.filter(n=>['Coconut','Cocoa','Tonka','Vanilla','Peach'].includes(n))
 const block=document.createElement('aside');block.className='feedback'
 let title='Layered blend',text=selected[0][0][0]+' opens into '+selected[1][0][0]+', with '+selected[2][0][0]+' in the finish.'
 if(strong.length>=2){title='Bold blend';text=strong.join(' and ')+' may dominate. For a softer finish, try musk or sandalwood in the base.'}
 else if(sweet.length>=2){title='Sweet blend';text=sweet.join(' and ')+' may feel rich together. Try bergamot in the opening for contrast.'}
 else if(lead&&!names.includes(lead[0])){title='Different direction';text='You removed '+lead[0]+'. Add it back if you want the original character.'}
 else if(notes.length>=6){title='Layered blend';text=selected[0][0][0]+' leads into '+selected[1][0][0]+' with a '+selected[2][0][1].toLowerCase()+' finish. For a simpler scent, try three notes.'}
 const boost={'Soft musk':'A softer, powdery finish.','Warm amber':'A warmer, sweeter finish.','Airy woods':'A lighter woody trail.'}
 block.innerHTML='<b>'+title+'</b> · '+text+(boost[booster]?' '+boost[booster]:'')+'<small>Scent estimate only. Quality and wear need a physical sample.</small>'
 $('recipe').append(block)
}
function tile(n,chosen,tap,hint=''){
 const b=action('',tap,false,'choices')
 b.setAttribute('aria-pressed',chosen)
 b.innerHTML='<b style="--tone:'+n[2]+'"></b><span>'+n[0]+'</span><em>'+n[1]+'</em>'+(hint?'<strong>'+hint+'</strong>':'')
 return b
}
const prompts=[
 ['Top note','How should it <i>open?</i>','Choose the first impression of your perfume.'],
 ['Heart note','What comes <i>next?</i>','Choose the character that unfolds as the opening fades.'],
 ['Base note','What should <i>linger?</i>','Choose the trail your perfume leaves behind.'],
 ['Blending','Blend your <i>perfume.</i>','Review your three notes, then swirl them together.'],
 ['Signature','Give it a <i>name.</i>','Your name will appear on the bottle and its presentation box.'],
 ['Presentation','Made by <i>you.</i>','50 ml  ·  Eau de parfum  ·  Silver finish']]
let notes=[],name='',step=-2,busy=false,view
const recipe=()=>notes.map(x=>x[0]).join('  ·  ')
try{
 name=(sessionStorage.getItem('ishq-label-preview')||'').slice(0,20)
 sessionStorage.removeItem('ishq-label-preview')
}catch{}
function action(text,fn,primary=true,host='controls'){
 const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=()=>{if(!busy)fn()};if(host==='controls')b.className=primary?'nextStep':'back';$(host).append(b);return b
}
const bench=document.createElement('section')
bench.id='bench';bench.hidden=true
bench.innerHTML=`<div class="serial"></div><h2 aria-live="polite"></h2><div class="motion"></div>
<div class="values"><div><small id="left"></small><span id="dose"></span></div><div><small id="right"></small><span id="total"></span></div></div>
<progress aria-label="Current step" max="1"></progress><div class="next"></div>
<footer><button>Pause</button><button>Replay step</button><button>Skip step</button><button>Skip all</button><button type="button" aria-label="Double playback speed">2× speed</button></footer>
<p class="notice">50 ml visual simulation · Illustrative volumes only. The perfumer confirms the final formula.</p>`
$('work').append(bench)
const main=document.querySelector('main'),meter=bench.querySelector('progress')
let paused=false,skip=false,fast=false,restart=false
const [pause,repeat,jump,end,speed]=bench.querySelectorAll('footer button')
let rate=1
speed.onclick=()=>{
 rate=rate===1?2:1
 speed.setAttribute('aria-label',rate===2?'Return to normal speed':'Double playback speed')
 speed.textContent=rate===2?'1× speed':'2× speed'
}
function resume(){paused=false;pause.textContent='Pause'}
pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Resume':'Pause'}
repeat.onclick=()=>{restart=true;resume()}
jump.onclick=()=>{skip=true;resume()}
end.onclick=()=>{fast=true;resume()}
function ledger(){
 const details=document.createElement('details');details.className='ledger'
 details.innerHTML='<summary>Measurements · 50.0 ml</summary>'
 for(const d of doses(notes,booster)){
  const row=document.createElement('div')
  row.innerHTML='<em></em><span></span><b></b>'
  row.firstChild.style.background=d.tone
  row.children[1].textContent=d.label+(d.role==='Booster'?' · Booster':'')
  row.lastChild.textContent=ml(d.amount);details.append(row)
 }
 const text=document.createElement('small');text.textContent='Illustrative volumes for the animation. Final formula confirmed by the perfumer.';details.append(text)
 $('recipe').append(details)
}
function preparation(){
 return doses(notes,booster).map(d=>['measure',d.role==='Base'?3500:2600,d.label,d])
}
const blending=[['mix',4000,'Magnetic blending'],['rest',1300,'Rest & clarify'],['transfer',3700,'Filling the bottle']]
const packaging=[['seal',2500,'Atomiser & silver cap'],['finish',4500,'Shake & spray'],['label',3000,'Your signature'],['turn',2700,'Final inspection'],['pack',4300,'Presentation box']]
async function play(list){
 if(list.some(([k])=>k==='shake'||k==='finish')&&!quiet)enableSound(audible)
 busy=true;fast=quiet;resume()
 main.classList.add('running');bench.hidden=false
 scrollTo(0,0)
 try{
 for(const [i,[kind,ms,title,d]] of list.entries()){
  skip=restart=false
  const transfer=kind==='transfer',testing=kind==='shake'||kind==='finish'
  let sounded=false
  bench.querySelector('.soundButton')?.remove()
  if(testing&&!quiet)soundButton(bench)
  bench.querySelector('.serial').textContent='ISHQ   /   '+(d?.role||'Atelier')+'   '+String(i+1).padStart(2,'0')+' / '+list.length
  bench.querySelector('h2').textContent=title
  $('caption').textContent=d?d.label+' · '+ml(d.amount):title
  $('left').textContent=d?'Measured / '+ml(d.amount):transfer?'In bottle':'Elapsed'
  $('right').textContent=d?'Mixing jar':transfer?'Remaining in jar':'Batch'
  bench.querySelector('.next').textContent='Next  ·  '+(list[i+1]?.[2]||(d?'Start blender':transfer?'Name your perfume':'Your private edition'))
  const motion=bench.querySelector('.motion')
  await view.animate(kind,ms,d,t=>{
   if(testing&&!sounded&&t>=.6&&t<.8&&!quiet&&!skip&&!fast){sounded=true;hiss()}
   if(t<.1)sounded=false
   const q=fraction(t),fill=smooth((t-.4)/.36)
   meter.value=t
   $('dose').textContent=d?ml(q*d.amount):transfer?ml(500*fill):(ms*t/1000).toFixed(1)+' s'
   $('total').textContent=ml(d?d.start+q*d.amount:transfer?500*(1-fill):500)
   motion.textContent=testing?(t<.12?'Ready for inspection':t<.38?'A gentle shake':t<.47?'Air bubbles rising':t<.6?'Removing the cap':t<.8?'One fine mist':'Replacing the cap'):d?(t<.17?'Lifting the vial':t<.28?'Removing the cap':t<.36?'Aligning the spout':t<.75?'Measuring into the jar':t<.88?'Checking the level':'Returning the vial'):
   ({mix:t<.24?'Starting the stirrer':t<.78?'Blending the accords':'Slowing to a stop',rest:'Maturation · Time-lapse',transfer:'Controlled pour',seal:t<.58?'Lowering the dip tube':'Fitting the polished cap',label:name,turn:'360° bottle view',shake:t<.2?'Lifting the bottle':t<.56?'A gentle shake':t<.8?'Letting the perfume settle':'Back into the tray',pack:t<.36?'Settling into the tray':t<.65?'Closing the lid':t<.78?'Your private edition':'Opening your presentation box'})[kind]
  })
 }
 }finally{busy=false;fast=skip=restart=false;resume();bench.hidden=true;main.classList.remove('running')}
}
function timeline(ms,frame){
 let elapsed=0,last=performance.now()
 return new Promise(resolve=>{
  function tick(now){
   if(restart){elapsed=0;restart=false}
   else if(!paused&&!document.hidden)elapsed+=Math.min(250,Math.max(0,now-last))*(bench.hidden?1:rate)
   last=now
   const t=skip||fast||ms<=1?1:Math.min(1,elapsed/ms)
   if(!paused)frame(t)
   if(t===1)resolve();else requestAnimationFrame(tick)
  }
  tick(last)
 })
}
function render(){
 const center=step===6
 $('controls').classList.toggle('blendNow',center)
 document.querySelector(center?'main':'#work').append($('controls'))
 const [phase,title,detail]=prompts[step]||[step===-1?'Signature note':step===6?'Mixing':'Scent profile','','']
 $('phase').textContent='ISHQ   /   '+phase
 $('steps').innerHTML=[null,null,...prompts].map((_,i)=>'<b class="'+(i<=(step===6?5:step+2)?'on':'')+'"></b>').join('')
 $('question').innerHTML='<h1>'+title+'</h1><p>'+detail+'</p>'
 $('choices').replaceChildren();$('controls').replaceChildren()
 $('recipe').textContent=(step===5?name+'   —   ':'')+recipe()
 $('caption').textContent=step===-2?'Clear glass  ·  50 ml':step===-1?'Mixing jar · '+preferences[0][0]:step<3?selected[step].length+' / 2   ·   '+phase+'s':step===3?notes.length+' notes · Ready to blend':step===4?'Blended · Ready to label':'ISHQ · Private edition'
 if(step===-2)settings()
 else if(step<3)picker()
 else if(step===3){
  $('question').querySelector('p').textContent=(preferences.map(x=>x[0]).join(' + ')||'Private blend')+' · 50 ml'
  $('recipe').replaceChildren()
  const guide=document.createElement('small');guide.textContent='Tap a note to replace it'
  $('recipe').append(guide)
  showNotes($('recipe'),selected,true)
  const editor=document.createElement('div');editor.id='replaceNote';$('recipe').append(editor)
  options();feedback();ledger()
  action('Measure & pour',async()=>{
   view.reset();await play(preparation())
   step=6;render();scrollTo(0,0)
  })
  action('Edit notes',()=>visit(0),false)
 }else if(step===6){
  $('question').innerHTML='<h1>Ready to <i>mix.</i></h1><p>Your notes, fragrance oil and ethanol are in the mixing jar.</p>'
  $('caption').textContent='Mixer · Standby'
  $('recipe').textContent=summary()
  action('Start blender',async()=>{await play(blending);go(4)})
 }else if(step===4){
  const input=document.createElement('input');input.id='name';input.setAttribute('aria-label','Perfume name');input.maxLength=20;input.placeholder='Name your perfume';input.value=name;$('question').append(input)
  const b=action('Apply label & pack',async()=>{
   name=input.value.trim();if(!name)return
   input.disabled=true;view?.write(name)
   await play(packaging)
   step++;render()
  })
  if(!quiet)soundButton($('controls'))
  input.oninput=()=>{name=input.value;b.disabled=!name.trim()};input.oninput()
  input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)b.click()}
 }else{
  $('question').querySelector('p').textContent+=' · '+shop.price();feedback();action('Add to cart',()=>shop.blend(name,summary(),false))
  action('Review bottle',()=>shop.blend(name,summary(),true),false)
  if(view){
   let closed=false
   const peek=action('Close box',async()=>{
    closed=!closed;peek.disabled=true
    await view.preview(closed)
    peek.textContent=closed?'Open box':'Close box';peek.disabled=false
   },false)
   if(!quiet)action('Shake & spray',async()=>{
    enableSound(audible)
    if(closed)await view.preview(false)
    await play([['shake',4500,'Shake & spray']]);render()
   },false)
   if(!quiet)soundButton($('controls'))
   action('Replay packing',async()=>{await play([packaging[packaging.length-1]]);render()},false)
  }
  ledger()
  action('Replay',async()=>{view.reset();view.write(name);await play([...preparation(),...blending,...packaging]);render()},false)
  action('New blend',()=>{step=-2;chosenFamily=false;picks=[];cursor=0;lead=null;booster="None";preferences=[];tint='Clear';selected=[[],[],[]];notes=[];name='';go(-2)},false)
 }
 if(step>=3)action(step===5?'Edit name':'Back',()=>step===3?visit(count-1):go(step===6?3:step===4?3:step-1),false)
}
async function run(kind,ms,status,note){
 busy=true
 document.querySelectorAll('#work button,#work select').forEach(b=>b.disabled=true)
 $('caption').textContent='Selected · '+note[0]
 await view.animate('drop',quiet?1:ms,note)
 busy=false
}
async function startStudio(){
try{if(navigator.deviceMemory<=2||navigator.connection?.saveData)throw Error('compact');view=await studio()}catch{
 const {illustration}=await import('./illustration.js?v=71')
 view=illustration(timeline,()=>tints[tint])
}
render()
}
startStudio()
async function studio(){
 const T=await import('./three.js'),{canvas,r,s,cam,sun,gold,texture,bottle,printLabel}=await import('./flacon.js?v=4')
 const m=bottle(['','', '#f3f6fa'],2)
 const {group,body,cap,pump,sticker,label}=m
 const puff=lens()
 const air=new T.InstancedMesh(new T.SphereGeometry(1,12,8),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`varying vec3 n;
   void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 n;
   void main(){
    vec3 v=normalize(n);
    float edge=1.-smoothstep(.08,.85,v.z);
    float glint=smoothstep(.80,.96,dot(v,normalize(vec3(-.5,.58,.64))));
    float light=clamp(.56-v.y*.54+glint,0.,1.);
    gl_FragColor=vec4(mix(vec3(.14,.26,.38),vec3(1.),light),min(.95,.09+.86*edge+glint));
   }`
 }),76)
 const transform=new T.Matrix4()
 air.frustumCulled=false;air.renderOrder=1;air.visible=false;body.add(air)
 body.children.filter(o=>o.geometry?.type==='LatheGeometry').forEach(o=>{
  const front=o.renderOrder===-1
  o.material.color.set(front?0xb8c3cf:0x697986);o.material.opacity=front?.085:.055;o.material.roughness=.09
  o.material.metalness=.4
  o.material.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a += 0.48 * pow(1.0 - abs(normal.z), 3.0);\n#include <opaque_fragment>')
  }
 })
 const metal=new T.MeshStandardMaterial({color:0xf4f7fa,roughness:.23,metalness:.76})
 function mesh(g,mat,parent=body){let o=new T.Mesh(g,mat);parent.add(o);return o}
 function paint(c,title,box){
  c.fillStyle=box?'#182136':'#fffdf9';c.fillRect(0,0,512,480)
  c.strokeStyle='#acbac8';c.lineWidth=4;c.strokeRect(16,16,480,448)
  c.fillStyle=box?'#ebf1ff':'#2a271e';c.textAlign='center';c.font='45px Georgia';c.fillText('I S H Q',256,107)
  c.font='italic 92px Georgia';c.fillText(title,256,264,427)
  c.font='21px Arial';c.fillText('EAU DE PARFUM    /    50 ML',256,386)
 }
 const liquid=mesh(new T.CylinderGeometry(.831,.831,1,80),new T.MeshPhysicalMaterial({color:0xeaf0f6,clearcoat:1,transparent:true,opacity:.71,roughness:.17,depthWrite:false}));liquid.renderOrder=-2
 const pool=liquid.geometry.attributes.position
 const flat=pool.array.slice()
 function vortex(strength,angle){
  for(let i=0;i<pool.count;i++){
   const x=flat[i*3],z=flat[i*3+2],y=flat[i*3+1]
   if(y<=0)continue
   const radius=Math.hypot(x,z)/.831
   pool.setY(i,y+strength*(.014*Math.sin(angle+Math.atan2(x,z)*3)*radius-.18*(1-radius)**2))
  }
  pool.needsUpdate=true
  liquid.geometry.computeVertexNormals()
 }
 const box=new T.Group(),lid=new T.Group();s.add(box,lid)
 const card=new T.MeshStandardMaterial({color:0xe0dcd4,roughness:.6})
 function block(w,h,d,x,y,z,mat,parent){let o=mesh(new T.BoxGeometry(w,h,d),mat,parent);o.position.set(x,y,z);return o}
 block(2.21,3.52,.15,0,0,-1.02,card,box)
 for(const side of [-1,1]){
  block(.11,3.5,1.99,side*1.05,0,0,card,box);block(2.2,.11,2,0,side*1.7,0,card,box)
  block(.028,3.42,.04,side*1.04,0,1.01,metal,box)
 }
 block(2.23,3.53,.13,0,0,1.086,card,lid)
 for(const y of [-1.63,1.63])block(2.22,.023,.015,0,y,1.16,metal,lid)
 const foil=texture(512,480,c=>paint(c,'',true))
 const stamp=mesh(new T.PlaneGeometry(1.78,1.67),new T.MeshBasicMaterial({map:foil}),lid);stamp.position.z=1.16
 const satin=new T.MeshStandardMaterial({color:0x17213a,roughness:.32,metalness:.27})
 for(const side of [-1,1]){
  block(.018,3.21,.015,side*1.015,0,1.16,metal,lid)
  block(.013,.24,2.04,side*1.115,-1.21,0,satin,box)
 }
 block(2.23,.24,.024,0,-1.21,1.17,satin,lid)
 for(const y of [-1.30,-1.12])block(2.23,.009,.014,0,y,1.19,metal,lid)
 const seal=mesh(new T.CylinderGeometry(.196,.196,.05,64),metal,lid)
 seal.rotation.x=Math.PI/2;seal.position.set(0,-1.21,1.208)
 const monogram=texture(256,256,c=>{c.fillStyle='#182136';c.fillRect(0,0,256,256);c.fillStyle='#fbfaf6';c.font='italic 170px Georgia';c.textAlign='center';c.fillText('I',128,181)})
 const coin=mesh(new T.CircleGeometry(.156,56),new T.MeshBasicMaterial({map:monogram}),lid);coin.position.set(0,-1.21,1.239)
 const crest=mesh(new T.TorusGeometry(.18,.012,12,60),metal,lid);crest.position.set(0,1.24,1.18)
 for(let j=0;j<8;j++){const a=j*Math.PI/4;block(.012,.085,.012,.25*Math.sin(a),1.24+.25*Math.cos(a),1.18,metal,lid).rotation.z=-a}
 const drops=new T.Group();s.add(drops)
 const gems=[]
 for(let i=0;i<52;i++){
  const o=mesh(new T.SphereGeometry(.016+i%5*.005,10,8),new T.MeshPhysicalMaterial({color:0xe8ffff,transparent:true,opacity:.52,clearcoat:1}),drops)
  gems.push(o)
 }
 const ingredients=new T.Group();s.add(ingredients)
 function botanical(note){
  const [kind,,tone]=note,mat=new T.MeshStandardMaterial({color:tone,roughness:.42})
  let obj=new T.Group()
  const shape=(x,y,z,w,h,d,rot,material=mat)=>{
   let o=mesh(new T.SphereGeometry(1,20,14),material,obj);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.z=rot
  }
  if(['Lemon','Bergamot','Mandarin','Grapefruit'].includes(kind)){
   const rind=mesh(new T.CylinderGeometry(.31,.31,.105,40),mat,obj);rind.rotation.x=Math.PI/2
   const pith=mesh(new T.CircleGeometry(.282,40),new T.MeshBasicMaterial({color:0xfff8cc}),obj);pith.position.z=.055
   for(let j=0;j<9;j++){let seg=mesh(new T.RingGeometry(.03,.259,10,1,j*.698,.64),mat,obj);seg.position.z=.058}
  }else if(['Rose','Jasmine','Neroli'].includes(kind)){
   for(let i=0;i<9;i++){let a=i*2.4,f=i<5?.17:.084;shape(f*Math.sin(a),f*Math.cos(a),i*.016,.11,f,.065,-a)}
   shape(0,0,.17,.064,.064,.04,0,metal)
  }else if(['Mint','Cardamom','Lavender','Cypress'].includes(kind)){
   shape(0,0,0,.16,.33,.1,0)
   for(let i=-2;i<=2;i++)shape(i*.046,0,.093-i*i*.004,.009,.31-Math.abs(i)*.036,.009,0,metal)
  }else if(['Pepper','Musk','Apple','Pear','Plum','Peach','Coconut','Pineapple'].includes(kind))shape(0,0,0,.17,.17,.17,0)
  else for(let j=-1;j<=1;j++)shape(j*.095,0,0,.055,.32,.052,j*.19)
  return obj
 }
 let falling=[]
 function clear(){
  for(const o of falling){o.traverse(child=>{if(child.isMesh){child.geometry.dispose();if(child.material!==metal)child.material.dispose()}});ingredients.remove(o)}falling=[]
 }
 const clamp=t=>Math.min(1,Math.max(0,t)),ease=t=>{t=clamp(t);return t*t*(3-2*t)}
 const vessel=new T.Group();s.add(vessel);vessel.visible=false
 const glassMat=new T.MeshPhysicalMaterial({color:0xe4fffc,transparent:true,opacity:.31,roughness:.05,clearcoat:1,side:T.DoubleSide,depthWrite:false})
 const bottleProfile=[[.06,0],[.065,.04],[.05,.055],[.05,.19],[.07,.215],[.17,.255],[.19,.28],[.19,.73],[.17,.76],[0,.76]]
 const vial=mesh(new T.LatheGeometry(bottleProfile.map(v=>new T.Vector2(...v)),64),glassMat,vessel)
 const oilMat=new T.MeshPhysicalMaterial({color:0xffb142,roughness:.08,clearcoat:1,transparent:true,opacity:.91})
 const fill=mesh(new T.CylinderGeometry(.17,.17,.44,48),oilMat,vessel)
 const collar=mesh(new T.CylinderGeometry(.069,.069,.054,32),metal,vessel);collar.position.y=.082
 const stopper=cylinder(.087,.145,-.02,metal,vessel)
 const vialBand=cylinder(.194,.11,.49,new T.MeshStandardMaterial({color:0xfffff4}),vessel)
 const tag=texture(512,160,()=>{})
 const tagMesh=mesh(new T.PlaneGeometry(.37,.12),new T.MeshBasicMaterial({map:tag}),vessel)
 tagMesh.position.set(0,.49,.199);tagMesh.rotation.z=Math.PI
 const tickMat=new T.MeshBasicMaterial({color:0x344459})
 for(let j=0;j<8;j++)block(j%3?.045:.085,.009,.009,.05,.30+j*.055,.185,tickMat,vessel)
 const strand=mesh(new T.CylinderGeometry(1,1,1,24),oilMat,s)
 const bead=mesh(new T.SphereGeometry(1,24,18),oilMat,s)
 const surface=mesh(new T.TorusGeometry(.797,.022,12,90),new T.MeshStandardMaterial({color:0x98aab8,transparent:true,opacity:.56}),body)
 surface.rotation.x=Math.PI/2;surface.renderOrder=-1
 const flow=fluidMesh(liquid,surface),slosh=water()
 const current=mesh(new T.TorusGeometry(.52,.024,12,72),metal,body)
 current.rotation.x=Math.PI/2;current.visible=strand.visible=bead.visible=false
 const jar=new T.Group(),motor=new T.Group(),rotor=new T.Group();s.add(jar,motor);jar.add(rotor)
 const navy=new T.MeshStandardMaterial({color:0x182438,metalness:.38,roughness:.33})
 function cylinder(radius,h,y,mat,parent){
  const obj=mesh(new T.CylinderGeometry(radius,radius,h,80),mat,parent);obj.position.y=y;return obj
 }
 const wall=mesh(new T.CylinderGeometry(.878,.857,2.29,100,1,true),new T.MeshPhysicalMaterial({color:0xb4d8ec,transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide,clearcoat:1}),jar)
 wall.position.y=-.23
 for(const y of [-1.38,.91]){
  const rim=mesh(new T.TorusGeometry(.87,.032,12,88),metal,jar);rim.position.y=y;rim.rotation.x=Math.PI/2
 }
 for(let i=0;i<=25;i++)block(i%5===0?.19:.078,.012,.012,-.47,-1.37+i*.0714,.752,navy,jar)
 const scale=texture(128,768,c=>{
  c.fillStyle='#17233a';c.textAlign='center';c.font='48px Arial'
  for(let j=0;j<6;j++)c.fillText(String(50-j*10),64,46+140*j)
 })
 const marks=mesh(new T.PlaneGeometry(.32,1.958),new T.MeshBasicMaterial({map:scale,transparent:true,depthWrite:false}),jar)
 marks.position.set(-.24,-.473,.864)
 cylinder(.875,.055,-1.397,metal,jar);cylinder(.98,.34,-1.61,navy,motor)
 cylinder(.985,.04,-1.45,metal,motor);cylinder(.94,.024,-1.79,metal,motor)
 const lamp=new T.MeshBasicMaterial({color:0xd9ac66})
 const led=mesh(new T.SphereGeometry(.043,16,10),lamp,motor);led.position.set(.56,-1.57,.81)
 const machine=texture(512,96,c=>{c.fillStyle='#142033';c.fillRect(0,0,512,96);c.fillStyle='#fcfaff';c.font='42px Georgia';c.textAlign='center';c.fillText('I S H Q    /    0 1',256,63)})
 const badge=mesh(new T.CylinderGeometry(.985,.985,.19,32,1,true,-.51,1.02),new T.MeshBasicMaterial({map:machine}),motor);badge.position.y=-1.6
 const blade=block(.94,.08,.11,0,-1.278,0,metal,rotor)
 cylinder(.14,.15,-1.27,navy,rotor)
 const flowLiquid=mesh(new T.CylinderGeometry(.82,.82,1,72),liquid.material,jar);flowLiquid.renderOrder=-2
 const swirl=new T.Group();jar.add(swirl)
 for(let i=0;i<5;i++){
  const path=Array.from({length:50},(_,j)=>{const a=j*.088+i*1.257;const rad=.76-j*.009;return new T.Vector3(rad*Math.sin(a),.414-j*.007,rad*Math.cos(a))})
  mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path),50,.012,6,false),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.79}),swirl)
 }
 const stream=mesh(new T.CylinderGeometry(.023,.037,1,18),new T.MeshStandardMaterial({color:0x93c0d9,transparent:true,opacity:.82,roughness:.1}),s)
 function station(on){
  group.visible=!on;jar.visible=motor.visible=on;swirl.visible=stream.visible=flowLiquid.visible=false
  motor.position.set(0,0,0);jar.position.set(0,0,0);jar.scale.setScalar(1);jar.rotation.z=0
  lamp.color.set(0xd9ac66)
  for(const o of [liquid,current,surface])(on?jar:body).add(o)
 }
 function decant(t){
  const rise=ease(t/.3),tilt=ease((t-.18)/.24),drain=ease((t-.4)/.36),leave=ease((t-.76)/.24)
  motor.position.y=-2*rise;group.visible=true;group.scale.setScalar(.68+.32*leave)
  group.position.y=-3.9+3.21*rise+.57*leave
  jar.scale.setScalar(1-.56*rise);jar.rotation.z=tilt*1.75
  jar.position.set(.328*rise+2*leave,1.527*rise+leave,0)
  flowLiquid.visible=drain<1;flowLiquid.scale.y=1.78*(1-drain);flowLiquid.position.y=-1.37+flowLiquid.scale.y/2
  const flow=ease((t-.36)/.045)*(1-ease((t-.72)/.045))
  stream.visible=flow>.001;stream.scale.set(flow,1.16,flow);stream.position.set(0,.508,0)
  level(drain*3)
 }
 let displayValue=''
 function scaleReadout(value){
  const next=ml(value)
  if(next===displayValue)return
  displayValue=next
  const c=machine.image.getContext('2d')
  c.fillStyle='#101c2e';c.fillRect(0,0,512,96)
  c.fillStyle='#d9f7ff';c.textAlign='center';c.font='54px monospace';c.fillText(next,256,68)
  machine.needsUpdate=true
 }
 function measure(t,d){
  const lift=ease(t/.17),open=ease((t-.16)/.11)*(1-ease((t-.84)/.08))
  const tilt=ease((t-.26)/.1)*(1-ease((t-.75)/.1)),leave=ease((t-.88)/.12)
  const q=fraction(t),flow=ease((t-.36)/.04)*(1-ease((t-.71)/.04))
  vessel.visible=t<1
  vessel.rotation.z=Math.PI-2.16*tilt
  vessel.position.set(-2.28+1.18*lift+1.1*tilt-1.22*leave,1.44-.47*(1-lift+leave)-.18*tilt,0)
  vessel.scale.setScalar((1.12+.15*lift)*(1-leave))
  stopper.position.set(.38*open,-.04-.38*open,0);stopper.visible=open<.99
  oilMat.color.set(d.tone);oilMat.opacity=.89
  fill.scale.y=1-.8*q;fill.position.y=.49+(.22-.22*fill.scale.y)*(1-2*tilt)
  scaleReadout(d.start+d.amount*q)
  level((d.start+d.amount*q)*.006)
  liquid.material.color.copy(mixed(1)).lerp(oilMat.color,.16*Math.sin(Math.PI*q))
  const gap=1.26-surface.position.y,small=d.amount<=12
  strand.visible=!small&&flow>.001
  const width=(d.role==='Base'?.042:.017)*flow
  strand.scale.set(width,gap,width);strand.position.set(0,1.26-gap/2,0)
  const fall=clamp((t-.36)/.39)*7%1
  bead.visible=small&&flow>.001;bead.position.set(0,1.26-gap*fall*fall,0)
  bead.scale.set(.043*flow,.064*flow,.043*flow)
  current.visible=flow>.01;current.position.y=surface.position.y+.018
  current.scale.setScalar(.12+(q*8%1)*1.28)
  surface.scale.setScalar(1+.013*Math.sin(t*73)*flow)
 }
 function level(n){liquid.visible=n>.01;liquid.scale.y=.595*n;liquid.position.y=-1.37+liquid.scale.y/2;surface.visible=liquid.visible;surface.position.y=-1.37+liquid.scale.y}
 const mixed=n=>{return new T.Color(tints[tint]).lerp(new T.Color(0xffffff),.06)}
 function restore(n){
  air.visible=false;puff(-1);clear();scaleReadout(0);liquid.material.opacity=.71;cap.visible=pump.visible=sticker.visible=box.visible=lid.visible=drops.visible=false
  station(n>=-1&&n<4);group.scale.setScalar(1);group.rotation.set(0,0,0);group.position.set(0,-.12,0);level(n>=4?3:0);liquid.material.color.copy(mixed(notes.length))
  sun.position.set(4,6,4);draw()
 }
 function draw(){
  if(liquid.parent===body&&liquid.visible){
   const yaw=group.rotation.y+body.rotation.y
   const fluid=slosh(yaw,group.position.x,group.rotation.z,quiet)
   flow(yaw,fluid.slope,fluid.phase)
  }
  r.render(s,cam)
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight;r.setPixelRatio(Math.min(innerWidth<800?1.25:1.6,devicePixelRatio));r.setSize(w,h,false)
  cam.top=Math.max(2.54,1.95*h/w);cam.bottom=-cam.top;cam.right=cam.top*w/h;cam.left=-cam.right;cam.updateProjectionMatrix();draw()
 }
 new ResizeObserver(resize).observe(canvas);resize();restore(-2)
 function write(title){
  paint(foil.image.getContext('2d'),title,true);foil.needsUpdate=true
  const c=label.image.getContext('2d');c.save();c.scale(2,2);paint(c,title,true);c.restore();label.needsUpdate=true
 }
 function animate(kind,duration,note,report){
  if(kind==='measure'){
   const ctx=tag.image.getContext('2d')
   ctx.fillStyle='#fffdf6';ctx.fillRect(0,0,512,160)
   ctx.fillStyle='#152336';ctx.font='bold 78px Georgia';ctx.textAlign='center'
   ctx.fillText(note.label,256,104,486);tag.needsUpdate=true
  }
  if(kind==='transfer'){for(const o of [liquid,current,surface])body.add(o)}
  if(kind==='drop'){station(true);clear();for(let j=0;j<3;j++){let a=botanical(note);ingredients.add(a);falling.push(a)}}
  return timeline(duration,t=>{
    report?.(t)
    const f=ease(t),wave=Math.sin(t*Math.PI)
    if(kind==='measure')measure(t,note)
    if(kind==='rest'){
     sun.position.x=4-7*wave;lamp.color.set(0xd9ac66)
     liquid.material.opacity=.71-.21*f
    }
    if(kind==='turn'){
     group.rotation.y=f*2*Math.PI
     group.position.x=.38*wave*Math.sin(t*Math.PI*3)
     group.rotation.z=.115*wave*Math.sin(t*Math.PI*3)
    }
    if(kind==='drop'){
     falling.forEach((o,j)=>{
      let k=clamp((t-j*.12)/.73),side=j===1?-1:1
      o.position.set(side*(.82+j*.14)*(1-ease(k/.46)),1.81-.93*ease(k/.5)-2.1*ease((k-.5)*2),.05)
      o.rotation.set(.3*Math.sin(6*k),.48*Math.sin(8*k),side*(2*k-.9))
      o.scale.setScalar((1-.64*ease(k/.43))*(1-ease((k-.69)/.29))*ease(k*9))
     })
     level(0)
    }
    if(kind==='transfer')decant(t)
    if(kind==='mix'){
     drops.visible=t<1
     gems.forEach((o,i)=>{
      const ang=i*2.4+f*42,rad=.27+.49*(i%7)/6
      o.position.set(Math.cos(ang)*rad,-1.25+((i/52+f*3)%1)*1.62,Math.sin(ang)*rad)
      o.scale.setScalar(wave*1.35)
     })
     {
      vortex(wave,50*f);rotor.rotation.y=120*f;swirl.visible=t<1;swirl.rotation.y=76*f;swirl.scale.setScalar(.1+.9*Math.min(1,wave*4))
      surface.rotation.z=18*f;surface.rotation.y=.07*wave*Math.sin(t*25)
      lamp.color.set(t<1?0x68fff0:0xd9ac66);sun.position.x=4-8*wave
     }
    }
    if(kind==='seal'){
     pump.visible=cap.visible=true;pump.position.y=3.85*(1-ease(t/.69));cap.position.y=3.1*(1-ease((t-.56)/.44));cap.rotation.y=2*(1-f)
    }
    if(kind==='label'){
     sticker.visible=true;sticker.position.set(1.68*(1-f),-.38+.45*(1-f),.7*wave);sticker.rotation.z=.24*(1-f);sticker.scale.setScalar(.01+.99*ease(t*2.3));group.rotation.y=-.32*wave
    }
    if(kind==='shake'||kind==='finish'){
     const {swing,lift,age,press}=trial(t)
     if(kind==='shake')presentation(0,1-ease(t/.12)*(1-ease((t-.90)/.1)))
     else{group.position.set(0,-.12,0);group.rotation.set(0,0,0)}
     group.position.x+=.48*swing
     group.rotation.z=.24*swing
     group.rotation.y+=.12*swing
     cap.position.set(0,.83*lift,0)
     pump.position.y=-.082*press
     air.count=0
     if(t>.21&&t<.9)for(let j=0;j<76;j++){
      const b=bubble(j,t);if(!b)continue
      air.setMatrixAt(air.count++,transform.makeScale(b.r,b.r,b.r).setPosition(b.x,b.y,b.z))
     }
     air.visible=air.count>0;air.instanceMatrix.needsUpdate=true
     const nozzle=new T.Vector3(0,1.224,.174)
     pump.localToWorld(nozzle).project(cam)
     puff(age,canvas,(1+nozzle.x)/2,(1-nozzle.y)/2)
    }
    if(kind==='pack'){
     presentation(ease((t-.36)/.27)-ease((t-.77)/.23),ease(t/.34))
    }
    draw()
  }).then(clear)
 }
 function presentation(closed,enter=1){
  const gap=(1-closed)*enter,scale=1-.26*gap
  const x=-.98*gap,angle=-.26*closed-.085*gap
  box.visible=lid.visible=group.visible=true
  for(const item of [box,lid,group]){item.scale.setScalar(scale);item.rotation.set(0,angle,0)}
  box.position.set(x,-4.6*(1-enter),-2.3*(1-enter))
  group.position.set(x,-.12*(1-enter),1.22*(1-enter))
  lid.position.set(x+1.99*gap,4.6*(1-enter),.38*Math.sin(Math.PI*closed))
  lid.rotation.y+=.17*gap
 }
 async function preview(closed){
  busy=true
  const controls=[...document.querySelectorAll('#controls button')]
  controls.forEach(b=>b.disabled=true)
  try{await timeline(quiet?1:1300,t=>{presentation(closed?ease(t):1-ease(t));draw()})}
  finally{busy=false;controls.forEach(b=>b.disabled=false)}
 }
 return {preview,restore,reset:()=>restore(0),write,animate}
}
