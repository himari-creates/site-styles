const scents=[
 ['Velvet Rose','Black rose, plum, oud','Dark plum softens the edges of a full red rose. As the wax warms, a trace of smoky oud settles in.'],
 ['Hollow Pine','Fir needle, moss, cedar','Fresh fir needles give way to damp moss and the clean, dry scent of split cedar.'],
 ['Moonveil','Lavender, violet, musk','Crushed lavender opens into a soft violet scent, with pale musk lingering underneath.'],
 ['Emberfall','Amber, cinnamon, clove','Cinnamon bark and whole cloves warm a deep amber base, like mulled wine by a low fire.']
]
const $=s=>document.querySelector(s), dialog=$('dialog'),panel=$('#panel')
let bag=[0,0,0,0]
try{
 const saved=JSON.parse(localStorage.getItem('vesper-bag'))
 if(Array.isArray(saved)&&saved.length===4&&saved.every(n=>Number.isSafeInteger(n)&&n>=0)) bag=saved
}catch{}
function save(){
 const count=bag.reduce((a,b)=>a+b,0)
 $('#count').textContent=count?'('+count+')':''
 try{localStorage.setItem('vesper-bag',JSON.stringify(bag))}catch{}
 return count*32
}
save()
const photo=i=>'<span class="photo p'+i+'" role="img" aria-label="'+scents[i][0]+' candle"></span>'
$('#shelf').innerHTML=scents.map(([name,notes],i)=>`<article><button class="product" data-card data-view="${i}">${photo(i)}<strong>${name}</strong><span>${notes}</span></button><div class="buy"><span>$32</span><button class="add" data-add="${i}" aria-label="Add ${name} to bag">Add to bag</button></div></article>`).join('')
function openPanel(title,body){
 panel.innerHTML='<h2 id="title">'+title+'</h2>'+body
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 $('#dismiss').focus()
}
function details(i){
 const [name,notes,description]=scents[i]
 openPanel(name,photo(i)+'<b>'+notes+'</b><p>'+description+'</p><p>8 oz soy wax · Cotton wick</p><button class="add" data-add="'+i+'">Add to bag · $32</button>')
}
function showBag(){
 const total=save()
 const lines=scents.map(([name],i)=>bag[i]?`<div class="row">${photo(i)}<div>${name}<div class="qty"><button aria-label="Decrease ${name}" data-less="${i}">−</button>${bag[i]}<button aria-label="Increase ${name}" data-more="${i}">+</button></div></div><span>$${32*bag[i]}</span></div>`:'').join('')
 const draft=scents.map(([name],i)=>bag[i]?bag[i]+' × '+name:'').filter(Boolean).join('\n')
 openPanel('Your bag',total?lines+`<p>Subtotal · $${total} USD</p><p>Request your order by email. We’ll confirm availability and shipping before payment.</p><a class="add" href="mailto:orders@vesperandthorn.example?subject=Candle%20order&body=${encodeURIComponent('Hello, I’d like to order\n'+draft+'\nSubtotal $'+total+' USD\nMy shipping ZIP code is ')}">Draft order email</a><button data-shop>Continue shopping</button>`:'<p>Your bag is empty.</p><button class="add" data-shop>Explore scents</button>')
}
$('#bag').onclick=showBag
$('#menu').onclick=()=>openPanel('Our scents',scents.map(([name],i)=>'<button class="entry" data-view="'+i+'">'+photo(i)+name+'</button>').join('')+'<button data-page="story">Our story</button><button data-page="care">Candle care</button>')
$('#dismiss').onclick=()=>dialog.close()
document.addEventListener('click',e=>{
 if(e.target===dialog){
 const r=dialog.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 }
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if('view'in d)details(+d.view)
 if('add'in d){bag[d.add]++;showBag()}
 if('more'in d||'less'in d){
 const i=d.more??d.less
 bag[i]+='more'in d?1:-1
 showBag()
 panel.querySelector('[data-'+('more'in d?'more':'less')+'="'+i+'"]')?.focus()
 }
 if('shop'in d){dialog.close();$('#collection').scrollIntoView();$('.product').focus({preventScroll:true})}
 if(d.page==='story')openPanel('Our story','<p>Vesper &amp; Thorn began at a kitchen table with a pot of wax and a jar of dried roses. Velvet Rose was our first pour.</p><p>We still work in small batches, pouring each candle by hand and trimming every cotton wick before it leaves our studio.</p>')
 if(d.page==='care')openPanel('Candle care','<p>Trim the wick to ¼ inch before each burn. Set your candle on a heat-safe surface away from drafts and anything that can catch fire.</p><p>Keep the flame in sight and away from children and pets. Burn for up to four hours at a time. Stop when ½ inch of wax remains.</p>')
})
for(let i=1;i<=54;i++){
 const star=document.createElement('i')
 star.style.cssText='left:'+(16+i*37%69)+'%;top:'+(4+i*29%68)+'%;animation-delay:-'+i+'s'
 $('.sky').append(star)
}
