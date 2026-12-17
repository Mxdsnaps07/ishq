(()=>{
const panel=document.createElement('dialog');panel.id='shopPanel';panel.setAttribute('aria-label','ISHQ shop');document.body.append(panel)
const key='ishq-cart-2',rates={50:399,100:899},money=n=>'₹'+n.toLocaleString('en-IN'),esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')
function read(){try{return JSON.parse(localStorage.getItem(key)||'[]').filter(x=>x&&Number.isInteger(x.i)&&x.i>=0&&x.i<=15&&x.i!==5&&[50,100].includes(x.size)&&['Silver','Gold','Rose gold'].includes(x.finish)&&Number.isInteger(x.qty)&&x.qty>0&&x.qty<=20)}catch{return []}}
let editions=[]
const titleFor=i=>data[i]?.n||editions.find(x=>x.slot===i)?.name||'Unavailable edition'
const bagPhoto=x=>x.notes?'assets/atelier.webp':x.i<5?'assets/'+data[x.i].n.toLowerCase()+'-luxury.webp?v=4':editions.find(e=>e.slot===x.i)?'/media/'+editions.find(e=>e.slot===x.i).photo:'assets/atelier.webp'
let cart=read(),direct=null,idx=0,custom=data.map(()=>({size:50,finish:'Silver',label:''}))
try{const saved=JSON.parse(sessionStorage.getItem('silverDesigns'))||JSON.parse(sessionStorage.getItem('designs'))?.map(y=>({...y,finish:'Silver'}));custom=custom.map((x,i)=>{const y=saved?.[i];return y&&[50,100].includes(y.size)&&['Gold','Silver','Rose gold'].includes(y.finish)&&typeof y.label==='string'?y:x})}catch{}
const variant=()=>({i:idx,...custom[idx],qty:1})
function set(i){idx=i;try{sessionStorage.setItem('silverDesigns',JSON.stringify(custom))}catch{}
const control=document.querySelector('.shopDock [data-config]');if(control)control.textContent=custom[i].size+' ml ▾'
window.selection=variant();const purchase=document.querySelector('#purchase')
if(purchase){purchase.innerHTML='<div class="shoprow"><select aria-label="Bottle size">'+Object.keys(rates).map(k=>'<option value="'+k+'" '+(custom[i].size==k?'selected':'')+'>'+k+' ml</option>').join('')+'</select><span>Price</span><b>'+money(rates[custom[i].size])+'</b></div><div class="purchase-actions"><button data-add>Add to cart</button><button data-buy>Availability</button></div>'
purchase.querySelector('select').onchange=e=>{custom[i].size=+e.target.value;set(i)}}
window.dispatchEvent(new Event('variant'))}
function save(){try{localStorage.setItem(key,JSON.stringify(cart))}catch{}count()}
function count(){window.dispatchEvent(new Event('bagchange'));document.querySelectorAll('[data-cart]').forEach(el=>el.textContent='Bag ('+cart.reduce((n,x)=>n+x.qty,0)+')')}
panel.addEventListener?.('click',event=>{
 if(event.target!==panel)return
 const r=panel.getBoundingClientRect()
 if(event.clientX<r.left||event.clientX>r.right)panel.close()
})
function open(title,html,invite=false){
 panel.classList?.toggle('invitation',invite)
 panel.setAttribute('aria-label',title)
 panel.innerHTML='<button aria-label="Close" data-dismiss>×</button><h2>'+title+'</h2>'+html;if(!panel.open)panel.showModal();panel.scrollTop=0}
const info=x=>'<strong>'+(x.notes?'Custom blend · '+esc(x.label) :esc(titleFor(x.i)))+'</strong><span>'+x.size+' ml · '+esc(x.finish)+(x.notes?'<br>'+esc(x.notes):x.label?' · '+esc(x.label):'')+'</span>'
const total=xs=>xs.reduce((n,x)=>n+rates[x.size]*x.qty,0)
const sum=xs=>'<div class="row priceLine"><strong>Total</strong><strong>'+money(total(xs))+'</strong></div>'
function bag(msg=''){const offset=panel.open?panel.scrollTop:0;direct=null;open('Your bag',msg+(cart.length?cart.map((x,j)=>'<div class="item"><img alt="" src="'+bagPhoto(x)+'" ><div>'+info(x)+'<div><button aria-label="Decrease" data-minus="'+j+'">−</button>'+x.qty+'<button aria-label="Increase" data-plus="'+j+'" '+(x.qty>=20?'disabled':'')+'>+</button></div></div><div>'+money(x.qty*rates[x.size])+'<br><button data-remove="'+j+'">Remove</button></div></div>').join('')+sum(cart)+'<small>'+message()+'</small><button class="pay" data-check>'+(paused(shopState)?'Review bag & gifts':'Availability')+'</button>':'<p>Your bag is empty.</p>')+'<button data-dismiss>Continue exploring</button>'+(paused(shopState)&&cart.length?'<div class="myLinks"><a href="orders.html">My orders</a></div>':links()));if(!msg&&offset)panel.scrollTop=offset}
const shopState=null, paused=()=>false, links=()=>'',message=()=>'Collection preview · Ordering opens soon'
function checkout(){open('Ordering opens soon','<p>You can personalise a bottle and save it in your bag on this device.</p><button data-dismiss>Continue exploring</button>')}
function add(buy,x=variant()){if(buy){direct=[x];return checkout()}let row=cart.find(y=>y.i===x.i&&y.notes===x.notes&&y.finish===x.finish&&y.label===x.label&&y.size===x.size);if(row&&row.qty+x.qty>20)return bag('<p>Maximum 20 per design.</p>');if(row)row.qty+=x.qty;else if(cart.length>=40)return bag('<p>Maximum 40 designs per order.</p>');else cart.push(x);save();bag('<p class="bagFeedback" role="status">'+esc(x.notes?x.label:titleFor(x.i))+' · '+x.size+' ml added to your bag</p>');return true}
function options(product=false){
 const x=custom[idx],opt=(values,k)=>values.map(v=>'<option '+(x[k]==v?'selected':'')+' value="'+v+'">'+v+(k==='size'?' ml · '+money(rates[v]):'')+'</option>').join('')
 open(data[idx].n,'<p>Eau de parfum · '+message()+'</p><label>Size<select id="ml">'+opt(Object.keys(rates),'size')+'</select></label><label>Metal finish<select id="finish">'+opt(['Silver','Gold','Rose gold'],'finish')+'</select></label><label>Personal label (optional)<input id="monogram" maxlength="14" placeholder="Your initials" value="'+esc(x.label)+'"></label>'+(product?'<button class="pay" data-add>Add to cart</button><button class="pay" data-buy>Availability</button>':'<button class="pay" data-dismiss>View my bottle</button>'))
 const field=id=>panel.querySelector('#'+id)
 panel.oninput=()=>{if(!field('ml'))return;custom[idx]={size:+field('ml').value,finish:field('finish').value,label:field('monogram').value.trim()};set(idx)}
}
function initDetail(){document.querySelector('section').insertAdjacentHTML('beforeend','<div class="shopDock"><button data-config aria-label="Customise bottle"></button><button data-add>Add to cart</button><button data-buy>Availability</button></div>');set(window.scent);count()}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;const a=b.dataset;
 if('guide' in a){
  const container=b.closest('.signInOptions')
  if(!container)return
  container.querySelectorAll('[data-guide]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)))
  container.querySelector('p').textContent=a.guide
  return
 }
 
 
 if('keep' in a&&direct){const x=direct[0];direct=null;add(false,x)}else if('dismiss' in a)panel.close();else if('cart' in a)bag();else if('check' in a){checkout()}else if('config' in a)options(true);else if('add' in a)add(false);else if('buy' in a)add(true);else if('minus' in a||'plus' in a||'remove' in a){let j=+(a.minus??a.plus??a.remove);if('remove' in a||('minus'in a&&cart[j].qty===1))cart.splice(j,1);else cart[j].qty=Math.min(20,cart[j].qty+('plus'in a?1:-1));save();bag();return true}
})
window.addEventListener('storage',e=>{if(e.key===key){cart=read();count();if(panel.open&&!panel.classList?.contains('invitation'))bag()}})
window.shop={editions:x=>editions=x,add,items:()=>JSON.parse(JSON.stringify(cart)),bag,checkout:()=>{direct=null;checkout()},change:(j,n)=>{if(!cart[j])return;if(!n)cart.splice(j,1);else cart[j].qty=Math.min(20,Math.max(1,cart[j].qty+n));save()},price:()=>money(rates[50]),set,options,initDetail,blend:(label,notes,buy)=>add(buy,{i:2,size:50,finish:'Silver',qty:1,label,notes})};count()
})()

function tintHeader(){document.body.classList.toggle('scrolled',scrollY>24)}
window.addEventListener('scroll',tintHeader,{passive:true})
tintHeader()

const toggle=document.querySelector('#menuToggle')
if(toggle){
 const nav=document.querySelector('#houseLinks')
 const expand=open=>{toggle.setAttribute('aria-expanded',String(open));nav.classList.toggle('expanded',open)}
 document.addEventListener('click',e=>expand(toggle.contains(e.target)&&!nav.classList.contains('expanded')))
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('expanded')){expand(false);toggle.focus()}})
 window.addEventListener('scroll',()=>expand(false),{passive:true})
}
