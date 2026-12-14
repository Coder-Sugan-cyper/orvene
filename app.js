import products from './catalog.js'
import viewer from './viewer.js'
const $=s=>document.querySelector(s), modal=$('dialog'),panel=$('#panel')
let saved=JSON.parse(localStorage.saved||'[]'),bag=JSON.parse(localStorage.bag||'{}'),filter=0,current=0,size=1,busy=false
const labels=['All','Fragrance','Skincare','Saved'],ml=[30,50,100],money=n=>'Rs. '+n.toLocaleString('en-US')
const tile=i=>'<span class="photo tile" style="--x:'+i%3*50+'%;--y:'+Math.floor(i/3)*50+'%"></span>'
const photo=i=>i>=4?tile(i-1):'<span class="photo" style="--x:'+i%2*100+'%;--y:'+Math.floor(i/2)*100+'%"></span>'
const btn=(go,title,c='')=>'<button data-go="'+go+'" class="'+c+'">'+title+'</button>'
const heart=i=>'<button aria-label="Save '+products[i][0]+'" aria-pressed="'+saved.includes(i)+'" class="heart" data-go="h'+i+'">'+(saved.includes(i)?'♥':'♡')+'</button>'
function render(){
 localStorage.saved=JSON.stringify(saved);localStorage.bag=JSON.stringify(bag)
 $('#count').textContent=Object.values(bag).reduce((a,b)=>a+b,0)||''
 $('#filters').innerHTML=labels.slice(0,filter===3?4:3).map((l,i)=>btn(i,l,i===filter?'active':'')).join('')
 $('#cards').innerHTML=products.map(([name,type,,prices],i)=>filter===0||filter===i%2+1||filter===3&&saved.includes(i)?'<article>'+btn('p'+i,photo(i)+'<h3>'+name+'</h3><small>'+type+'</small><p>From '+money(prices[0])+'</p>','card')+heart(i)+'</article>':'').join('')||'<p>Tap a heart to save a favourite.</p>'
}
function show(html){
 panel.innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
// Leave the recipient blank for portfolio demonstrations.
const whatsappNumber=''
function whatsapp(message){
 return 'https://wa.me/'+whatsappNumber+'?text='+encodeURIComponent(message+' '+location.origin+'/')
}
for(const id of ['#whatsapp','#inquiry'])$(id).href=whatsapp('Hello ORVÈNE! Could you help me choose a fragrance and skincare pairing?')
function detail(){
 const [name,type,notes,prices]=products[current]
 show('<div class="stage">'+photo(current)+btn('spin','View in 3D ↻')+'</div><small>'+type+'</small><h2>'+name+'</h2><p>'+notes+'</p><div class="row">'+ml.map((v,i)=>btn('s'+i,v+' ml','option '+(size===i?'active':''))).join('')+'</div><div class="row"><strong>'+money(prices[size])+'</strong>'+btn('add','Add to bag','primary')+'</div><a class="ask" target="_blank" rel="noopener noreferrer" href="'+whatsapp('Hello ORVÈNE! Could you tell me more about '+name+' ('+ml[size]+' ml, '+money(prices[size])+')?')+'">Share inquiry on WhatsApp ↗</a>')
}
function cart(check=false){
 let total=0
 const items=Object.entries(bag).map(([k,n])=>{
  const p=products[k[0]],amount=p[3][k[1]]*n
  total+=amount
  return '<div class="line">'+photo(+k[0])+'<div>'+p[0]+' · '+ml[k[1]]+' ml<br>'+money(amount)+'<br>'+(check?'Qty '+n:btn('-'+k,'−')+n+(n<10?btn('+'+k,'+'):' max'))+'</div></div>'
 }).join('')
 show('<h2>'+(check?'Review order':'Your bag')+'</h2>'+(items?items+'<div class="row">Total <strong>'+money(total)+'</strong></div>'+(check?'<form id="order"><p>Demo checkout · Use sample details. No payment or shipment.</p><label>Name<input required pattern=".*[A-Za-z].*" maxlength="60" placeholder="Alex Silva"></label><label>Phone<input type="tel" required pattern="0[0-9]{9}" placeholder="0771234567"></label><label>Delivery address<input required minlength="6" maxlength="160" placeholder="12 Rose Street, Colombo"></label><label>Delivery<select id="ship"><option value="0">Standard · Free</option><option value="500">Express · Rs. 500</option></select></label><p>Cash on delivery · Simulation</p><strong id="due"></strong></form>'+btn('confirm','Place demo order','primary full')+btn('bag','Edit bag','full'):btn('review','Checkout ↗','primary full')):'<p>Your bag is empty.</p>')+btn('0','Continue shopping','full'))
}
document.addEventListener('click',async e=>{
 const button=e.target.closest('[data-go]'),a=button?.dataset.go
 if(!a||busy)return
 const i=Number(a[1]),key=a.slice(1)
 if(a==='close')return modal.close()
 if(a==='theme'){
  localStorage.dark=document.body.classList.toggle('dark')?'yes':'no'
  animateGallery();return
 }
 if(a==='receipt')return receiptView()
 if(a==='print')return window.print()
 if(['reviews','perfumes'].includes(a)){modal.close();$('#'+a).scrollIntoView();return}
 if(a==='contact'){modal.close();$('#contact').scrollIntoView();return}
 if(a==='menu')return show(['Fragrance','Skincare','Saved','Find your pairing','Shopping bag','Perfume Collections','Reviews','Contact',...(localStorage.lastOrder?['Last receipt']:[])].map((v,j)=>btn([1,2,3,'quiz','bag','perfumes','reviews','contact','receipt'][j],v,'full menu')).join(''))
 if(a==='quiz')return show('<h2>Choose a ritual</h2>'+btn('am','Morning · fresh & floral','full option')+btn('pm','Evening · warm & woody','full option'))
 if(a==='am'||a==='pm'){const j=a==='am'?0:2;return show('<h2>Your pairing</h2>'+[j+1,j].map(n=>btn('p'+n,photo(n)+products[n][0]+' ↗','line full')).join(''))}
 if(/^[0-3]$/.test(a)){filter=+a;render();modal.close();$('#edit').scrollIntoView();return}
 if(a[0]==='h'){saved=saved.includes(i)?saved.filter(n=>n!==i):saved.concat(i);return render()}
 if(a==='spin'){const stage=$('.stage');stage.innerHTML='<canvas aria-label="Drag to rotate, or use left and right arrow keys" tabindex="0"></canvas>'+btn('photo','Drag to rotate · Photo ↩');return viewer($('.stage canvas'),current,products[current][0])}
 if(a==='photo')return detail()
 if(a[0]==='p'){current=i;size=1;return detail()}
 if(a[0]==='s'){size=i;return detail()}
 if(a==='add'||a==='bag'||a==='review'||'+-'.includes(a[0])){
  const k=a==='add'?String(current)+size:key
  if(a==='add'||a[0]==='+')bag[k]=Math.min(10,(bag[k]||0)+1)
  if(a[0]==='-'&&!--bag[k])delete bag[k]
  render();return cart(a==='review')
 }
 if(a==='confirm'){
  if(!$('#order').reportValidity())return
  const fee=Number($('#ship').value)
  busy=true;button.textContent='Checking total…'
  try{
   const result=await fetch('/api/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items:bag,shipping:fee}),signal:AbortSignal.timeout(10000)})
   if(!result.ok)throw Error()
   const receipt=await result.json()
   if(receipt.grandTotal!==receipt.total+fee||!receipt.demo||!Number.isFinite(receipt.total))throw Error()
   localStorage.lastOrder=JSON.stringify({...receipt,bag,fee})
   bag={};render();receiptView()
  }catch{show('<h2>Checkout unavailable</h2><p>Your bag is saved. Please try again.</p>'+btn('bag','Return to bag','primary full'))}
  finally{busy=false}
 }
})
render()

function receiptView(){
 const {bag:items,fee,total,reference}=JSON.parse(localStorage.lastOrder)
 show('<small>ORVÈNE · DEMO RECEIPT</small><h2>Order confirmed</h2><p id="ref"></p>'+Object.entries(items).map(([k,n])=>'<p>'+products[k[0]][0]+' · '+ml[k[1]]+' ml × '+Number(n)+' — '+money(products[k[0]][3][k[1]]*n)+'</p>').join('')+'<p>Delivery '+money(fee)+'</p><strong>Total '+money(total+fee)+'</strong><p>No payment or delivery will be made.</p>'+btn('print','Print receipt','primary full')+btn('0','Continue shopping','full'))
 $('#ref').textContent='Reference '+reference
}
document.addEventListener('change',e=>{
 if(e.target.id==='ship')$('#due').textContent='Total including delivery '+money(Object.entries(bag).reduce((t,[k,n])=>t+products[k[0]][3][k[1]]*n,Number(e.target.value)))
})
document.addEventListener('submit',e=>{e.preventDefault();$('[data-go="confirm"]')?.click()})
document.body.classList.toggle('dark',localStorage.dark==='yes')
const gallery=$('#gallery')
gallery.innerHTML=[tile(0),tile(1),photo(0),tile(2),photo(5),tile(7),tile(8)].map((img,i)=>'<button aria-label="Explore '+products[[1,2,0,7,5,4,6][i]][0]+'" data-go="p'+[1,2,0,7,5,4,6][i]+'" style="--d:'+Math.abs(3-i)+'">'+img+'</button>').join('')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function animateGallery(){
 if(reduced.matches)return
 for(const item of gallery.children){
 const shift=gallery.clientWidth/2-item.offsetLeft-item.offsetWidth/2
 item.animate([{transform:'translateX('+shift+'px) scale(.65)',opacity:0},{transform:'none',opacity:1}],{duration:950,easing:'cubic-bezier(.18,.75,.24,1)'})
 }
}
animateGallery()

const perfumes=$('#perfumes'),bottle=$('#flacon')
const names=['Rose','Amber','Fig','Plum']
let slide=0
function pick(n){
 slide=(n+4)%4
 const id=slide*2,[name,,notes]=products[id]
 perfumes.style.backgroundColor=['#edacc0','#f1be79','#b9d99f','#c4aedf'][slide]
 $('#word').textContent=names[slide]
 $('#scentName').textContent=name
 $('#notes').textContent=notes
 bottle.style.backgroundPosition=(slide%2)*100+'% '+Math.floor(slide/2)*100+'%'
 bottle.dataset.go=$('#buy').dataset.go='p'+id
 for(const [i,b] of [...$('#scents').children].entries())b.setAttribute('aria-pressed',i===slide)
 if(!reduced.matches){
  $('#word').animate([{transform:'translateX(35%)',opacity:0},{transform:'none',opacity:1}],{duration:550,easing:'ease-out'})
  bottle.animate([{transform:'scale(.84) rotate(-7deg)',opacity:.35},{transform:'scale(1)',opacity:1}],{duration:450})
 }
}
names.forEach((n,i)=>{
 const b=document.createElement('button');b.textContent=n;b.onclick=()=>pick(i);$('#scents').append(b)
})
$('#prev').onclick=()=>pick(slide-1)
$('#next').onclick=()=>pick(slide+1)
$('#turn').onclick=()=>{current=slide*2;size=1;detail();$('.stage button').click()}
let origin
const stage=$('.showcase')
stage.addEventListener('touchstart',e=>origin=e.touches[0],{passive:true})
stage.addEventListener('touchend',e=>{
 if(!origin)return
 const t=e.changedTouches[0],dx=t.clientX-origin.clientX
 if(Math.abs(dx)>Math.max(42,Math.abs(t.clientY-origin.clientY)))pick(slide+(dx<0?1:-1))
 origin=null
},{passive:true})
pick(0)
const track=$('#track')
const samples=[
 [0,'Anika','The rose comes through first. By lunchtime I notice the sandalwood more, especially on my scarf.'],
 [5,'Maya','I use a little under makeup. The texture is light enough for my morning routine.'],
 [4,'Dev','It smells like a fresh fig leaf after rain. I took the small bottle on holiday and kept reaching for it.'],
 [2,'Ravi','Warm and woody without being too sweet. This is the one I wear out to dinner.'],
 [7,'Leah','The peach is subtle. I keep the little jar in my bag and the larger one at home.'],
 [6,'Amara','I bought it for the plum, but the black tea note is what makes it interesting.']
]
track.innerHTML=samples.map(([i,author,quote])=>'<figure><small>'+products[i][0]+'</small><blockquote>“'+quote+'”</blockquote><figcaption>'+photo(i)+author+'</figcaption></figure>').join('')
function moveReview(dir){
 const end=track.scrollWidth-track.clientWidth
 const step=track.children[1].offsetLeft-track.children[0].offsetLeft
 const left=dir>0&&track.scrollLeft>=end-2?0:dir<0&&track.scrollLeft<2?end:track.scrollLeft+step*dir
 track.scrollTo({left,behavior:reduced.matches?'instant':'smooth'})
}
$('#backReview').onclick=()=>moveReview(-1)
$('#nextReview').onclick=()=>moveReview(1)
