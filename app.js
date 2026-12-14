import products from './catalog.js'
import viewer from './viewer.js'
const $=s=>document.querySelector(s), modal=$('dialog'),panel=$('#panel')
let saved=JSON.parse(localStorage.saved||'[]'),bag=JSON.parse(localStorage.bag||'{}'),filter=0,current=0,size=1,busy=false
const labels=['All','Fragrance','Skincare','Saved'],ml=[30,50,100],money=n=>'Rs. '+n.toLocaleString('en-US')
const photo=i=>'<span class="photo" style="--x:'+i%2*100+'%;--y:'+Math.floor(i/2)*100+'%"></span>'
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
function detail(){
 const [name,type,notes,prices]=products[current]
 show('<div class="stage">'+photo(current)+btn('spin','View in 3D ↻')+'</div><small>'+type+'</small><h2>'+name+'</h2><p>'+notes+'</p><div class="row">'+ml.map((v,i)=>btn('s'+i,v+' ml','option '+(size===i?'active':''))).join('')+'</div><div class="row"><strong>'+money(prices[size])+'</strong>'+btn('add','Add to bag','primary')+'</div>')
}
function cart(check=false){
 let total=0
 const items=Object.entries(bag).map(([k,n])=>{
  const p=products[k[0]],amount=p[3][k[1]]*n
  total+=amount
  return '<div class="line">'+photo(+k[0])+'<div>'+p[0]+' · '+ml[k[1]]+' ml<br>'+money(amount)+'<br>'+(check?'Qty '+n:btn('-'+k,'−')+n+(n<10?btn('+'+k,'+'):' max'))+'</div></div>'
 }).join('')
 show('<h2>'+(check?'Review order':'Your bag')+'</h2>'+(items?items+'<div class="row">Total <strong>'+money(total)+'</strong></div>'+(check?'<p>Demo only. No payment, delivery or personal information required.</p>'+btn('confirm','Place demo order','primary full')+btn('bag','Edit bag','full'):btn('review','Demo checkout ↗','primary full')):'<p>Your bag is empty.</p>')+btn('0','Continue shopping','full'))
}
document.addEventListener('click',async e=>{
 const button=e.target.closest('[data-go]'),a=button?.dataset.go
 if(!a||busy)return
 const i=Number(a[1]),key=a.slice(1)
 if(a==='close')return modal.close()
 if(a==='menu')return show(['Fragrance','Skincare','Saved','Find your pairing','Shopping bag'].map((v,j)=>btn([1,2,3,'quiz','bag'][j],v,'full menu')).join(''))
 if(a==='quiz')return show('<h2>Choose a ritual</h2>'+btn('am','Morning · fresh & floral','full option')+btn('pm','Evening · warm & woody','full option'))
 if(a==='am'||a==='pm'){const j=a==='am'?0:2;return show('<h2>Your pairing</h2>'+[j+1,j].map(n=>btn('p'+n,photo(n)+products[n][0]+' ↗','line full')).join(''))}
 if(/^[0-3]$/.test(a)){filter=+a;render();modal.close();$('#edit').scrollIntoView();return}
 if(a[0]==='h'){saved=saved.includes(i)?saved.filter(n=>n!==i):saved.concat(i);return render()}
 if(a==='spin'){const stage=$('.stage');stage.innerHTML='<canvas aria-label="Drag to rotate, or use left and right arrow keys" tabindex="0"></canvas>'+btn('photo','Drag to rotate · Photo ↩');return viewer($('canvas'),current,products[current][0])}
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
  busy=true;button.textContent='Checking total…'
  try{
   const result=await fetch('/api/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(bag),signal:AbortSignal.timeout(10000)})
   if(!result.ok)throw Error()
   const receipt=await result.json()
   bag={};render();show('<h2>Demo complete</h2><p>Reference '+receipt.reference+' · '+money(receipt.total)+'</p><p>No charge was made.</p>'+btn('0','Back to the edit','primary full'))
  }catch{show('<h2>Checkout unavailable</h2><p>Your bag is saved. Please try again.</p>'+btn('bag','Return to bag','primary full'))}
  finally{busy=false}
 }
})
render()
