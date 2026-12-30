const main=document.querySelector('main')
let friend
const bubble=(x,y,s)=>`<i class="bubble" style="left:${x}%;top:${y}%;width:${s}%"></i>`
const bubbles=[[3,16,9],[12,10,4],[86,4,10],[97,16,4],[0,73,6],[84,84,14],[80,97,5],[96,69,6]]
function washer(){
return `<div class="scene">
<a data-object href="#machines" aria-label="Check machine availability" class="washer">
<i class="foot"></i><i class="foot right"></i>
<div class="towels"><i></i><i></i><i></i></div>
<canvas class="k-friend"></canvas>
<div class="case">
<div class="panel"><i class="drawer"></i><i class="dial"></i><i class="light"></i><i class="heart">♥</i></div>
<div class="rimdoor"><div class="glass">
<svg viewBox="0 0 300 300" aria-hidden="true">
<defs>
<linearGradient id="water" x2=".2" y2="1"><stop stop-color="#adffff"/><stop offset=".55" stop-color="#60d8ef"/><stop offset="1" stop-color="#2796d7"/></linearGradient>
<radialGradient id="foam" cx=".35" cy=".24" r=".8"><stop stop-color="white"/><stop offset=".65" stop-color="#f5ffff"/><stop offset="1" stop-color="#b5edfb"/></radialGradient>
<radialGradient id="eye"><stop stop-color="#673221"/><stop offset="1" stop-color="#371219"/></radialGradient>
</defs>
<g class="swirl">
<path fill="url(#water)" d="M-10 92Q53 53 150 84T310 68V310H-10Z"/>
${[[13,85,37],[46,66,29],[72,73,20],[97,71,13],[119,80,16],[144,90,10],[170,94,8],[202,89,15],[229,81,26],[263,63,35],[290,88,30],[63,28,11],[187,49,15],[152,58,6],[42,207,14],[25,180,7],[235,219,9],[263,191,17],[87,245,8],[126,273,12],[182,255,6]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#foam)" />`).join('')}
</g>
<g class="face">${[94,206].map(x=>`<ellipse fill="#ff92a3" cx="${x+(x<150?-19:19)}" cy="177" rx="19" ry="10"/><ellipse fill="url(#eye)" cx="${x}" cy="148" rx="14" ry="18"/><circle cx="${x-4}" cy="141" r="5" fill="white"/><circle cx="${x+5}" cy="155" r="2.5" fill="white"/>`).join('')}
<path d="M133 162Q150 166 167 162C166 192 134 192 133 162Z" fill="#481920" stroke="#481920" stroke-width="5" stroke-linejoin="round"/><ellipse cx="150" cy="178" rx="10" ry="5" fill="#fc8291"/></g>
<path d="M26 119Q34 73 78 44" stroke="white" opacity=".8" stroke-width="13" stroke-linecap="round" fill="none"/>
<ellipse cx="98" cy="33" rx="10" ry="6" fill="white" transform="rotate(-22 98 33)"/>
</svg></div></div><i class="vent"></i></div></a>
${bubbles.map(b=>bubble(...b)).join('')}</div>`
}
function home(){
main.innerHTML=`<div class="home">${washer()}<section class="menu"><h1 class="k-title">Suds</h1><p>Cobden Street Launderette</p>
<nav class="k-pie" aria-label="What do you need?"><a href="#machines">Machines</a><a href="#service">Service wash</a><a href="#stains">Stains</a><a href="#prices">Prices</a></nav></section></div>`
friend=Lunch.friend(document.querySelector('canvas.k-friend'),(w,{Pantry})=>Pantry.ball(w,'#ffda60','custard'))
}
const units=[0,16,0,9,28,0,0,35,8,0,19,0]
const types=['8 kg washer','14 kg washer','Dryer']
const prices=['£5','£8','£1 per 10 minutes']
const started=Date.now()
const minutes=i=>Math.max(0,units[i]-Math.floor((Date.now()-started)/60000))
const type=i=>i<6?0:i<8?1:2
function choice(name,title,values){
return `<fieldset class="k-choice"><legend>${title}</legend><div>${values.map((v,i)=>`<label><input type="radio" name="${name}" value="${i}" ${i?'':'checked'}>${v}</label>`).join('')}</div></fieldset>`
}
const guide={
'Coffee & tea':'Rinse through the back with cool water. Rub in liquid detergent gently, leave for five minutes and wash.',
'Grease & oil':'Blot off excess oil. Work a drop of washing-up liquid into the mark, rinse it out thoroughly and wash at the warmest temperature the label allows.',
'Red wine':'Blot with a clean cloth, then flush from the back with cold water. Apply liquid detergent for ten minutes and wash.',
'Blood':'Rinse in cold water. Soak in fresh cold water for 30 minutes, then apply laundry detergent and wash cool.',
'Grass':'Brush off dirt. On cotton, work in an enzyme detergent and leave for 15 minutes before washing. Avoid enzymes on silk and wool.',
'Ink':'Lay the mark face down on a clean white towel. Dab the back with rubbing alcohol if the fabric is colourfast. Move to a clean patch as the ink transfers. Rinse thoroughly before washing.',
'Chocolate':'Lift away solids with a spoon. Rinse from behind with cold water. Leave liquid detergent on the stain for ten minutes, then wash.',
'Mud':'Let the mud dry completely. Brush away the loose dirt, apply liquid detergent and leave for 15 minutes before washing.',
'Makeup':'Lift off excess with a spoon. Dab liquid detergent into the stain from the outside in, rinse and wash.',
'Tomato sauce':'Scrape off the sauce. Flush with cool water from behind, work in a little liquid laundry detergent and rinse before washing.'
}
const $=s=>main.querySelector(s)
const fizz=()=>[[1,25,9],[8,15,4],[86,6,11],[97,21,4],[86,80,12],[3,82,6]].map(b=>bubble(...b)).join('')
const heading=text=>`<h1 class="k-title">${text}</h1>`
function machines(){
 const model=washer().replace(/<a data-object[^>]+>/,'<div class="washer">').replace('</a>','</div>').replace('<i class="drawer"></i>','<b class="drawer"></b>')
 return `<div class="showcase">${model}<output class="k-card machine-info"></output></div>
 <div class="selection">${heading('Machines')}
 <fieldset class="k-choice drums"><legend>Washers</legend><div>
 ${units.map((_,i)=>`${i===8?'</div><strong>Dryers</strong><div>':''}<label data-unit="${i}"><input type="radio" name="unit" value="${i}" aria-label="${i<8?'Washer':'Dryer'} ${i+1}" ${i?'':'checked'}><i>${i+1}</i><span></span></label>`).join('')}
 </div></fieldset><p>Example timings only. Choose a machine for details.</p></div>`
}
function refresh(){
 if(!$('.drums'))return
 main.querySelectorAll('[data-unit]').forEach((node,i)=>{
 const m=minutes(i)
 node.classList.toggle('available',!m)
 node.querySelector('span').textContent=m?m+' min':'Free'
 node.querySelector('input').ariaLabel=(i<8?'Washer ':'Dryer ')+(i+1)+(m?', '+m+' minutes left':', free')
 })
 const i=+$('.drums :checked').value,m=minutes(i)
 const time=new Date(started+units[i]*60000).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})
 $('.drawer').textContent=(i<8?'Wash ':'Dry ')+(i+1)
 $('.scene').classList.toggle('drying',i>=8)
 $('.scene').classList.toggle('running',!!m)
 $('.machine-info').textContent=types[type(i)]+' · '+prices[type(i)]+' · '+(m?'Free at '+time:'Free now')
}
setInterval(refresh,10000)
const cheeks='<i class="eye left"></i><i class="eye other"></i><i class="blush"></i><i class="blush other"></i>'
function pricePage(){
 return `<div class="showcase"><div class="toy pig">${fizz()}
 <i class="coin falling">£</i><div class="piglet">
 <i class="hoof"></i><i class="hoof other"></i><i class="ear"></i><i class="ear other"></i>
 <div class="pigbody"><i class="slot"></i>${cheeks}<i class="snout"></i></div></div>
 <output class="coin total"></output></div>
 <a href="#machines" class="k-button">Check machines</a></div>
 <div class="selection">${heading('Wash prices')}${choice('size','Wash',['8 kg · £5','14 kg · £8','No wash'])}
 ${choice('dry','Drying at £1 per 10 minutes',['None','10 min','20 min','30 min','40 min'])}
 <a href="#service" class="k-home service-link">Service washes from £14</a></div>`
}
const pigments=['#ac5e30','#d2a545','#ac1c56','#ab3433','#70a538','#4b4db1','#744027','#906344','#e25778','#df4329']
function stains(){
 return `<div class="showcase"><div class="toy shirt">${fizz()}
 <svg viewBox="0 0 540 520" aria-hidden="true">
 <defs>
 <linearGradient id="cotton" x2=".5" y2="1"><stop stop-color="white"/><stop offset=".7" stop-color="#fffaf0"/><stop offset="1" stop-color="#ffeacb"/></linearGradient>
 <linearGradient id="rib" x2=".3" y2="1"><stop stop-color="#aff6ef"/><stop offset="1" stop-color="#3db8af"/></linearGradient>
 <filter id="sew" x="-30%" y="-30%" width="160%" height="170%">
 <feGaussianBlur in="SourceAlpha" stdDeviation="8" result="blur"/><feOffset dx="-6" dy="-9" result="shift"/><feComposite in="SourceAlpha" in2="shift" operator="out" result="edge"/><feFlood flood-color="#ac5e3f" flood-opacity=".31"/><feComposite in2="edge" operator="in"/><feComposite in2="SourceGraphic" operator="over"/></filter>
 </defs>
 <path d="M224 82 C198 -4 339 -6 310 58 Q305 70 279 83 Q268 89 270 128 M270 117 L77 205 H463Z" fill="none" stroke="#ba6d3d" stroke-width="23" stroke-linejoin="round" stroke-linecap="round"/>
 <path d="M224 79 C198 -7 339 -9 310 55 Q305 67 279 80 Q268 86 270 125 M270 114 L77 202 H463Z" fill="none" stroke="#ffcc74" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"/>
 <path filter="url(#sew)" fill="url(#cotton)" d="M198 105Q270 122 342 105L425 138Q447 145 461 170L514 255Q525 278 506 290L451 323Q435 333 421 311L407 284L423 461Q426 488 398 493Q280 512 142 493Q114 488 117 461L133 284L119 311Q105 333 89 323L34 290Q15 278 26 255L79 170Q93 145 115 138Z"/>
 <path fill="#e9c6a1" d="M199 107Q272 119 341 107Q275 241 199 107"/>
 <path d="M192 110C222 197 318 197 348 110M36 254L119 304M504 254L421 304" fill="none" stroke="url(#rib)" stroke-width="24" stroke-linecap="round"/>
 <path d="M142 469Q270 489 398 469" fill="none" stroke="#eccdac" stroke-width="5" stroke-dasharray="8 7"/>
 <g class="splat" fill="currentColor" opacity=".88">
 <path class="streaks" d="M203 254Q211 231 236 246L340 292 221 270Q185 268 203 254M188 291Q209 272 232 286L360 338 224 314Q178 307 188 291M199 324Q215 310 245 327L309 362 202 339Z"/>
 <g class="spill">
 <path d="M240 246C224 212 271 208 287 238C307 259 348 218 353 247S306 277 340 312S336 358 305 340S301 383 264 371S261 314 220 329S175 278 214 282S249 272 240 246"/>
 <circle cx="205" cy="238" r="12"/><circle cx="377" cy="290" r="10"/><circle cx="326" cy="204" r="7"/><circle cx="189" cy="350" r="7"/><circle cx="357" cy="373" r="15"/></g></g>
 </svg></div><output class="k-card treatment"></output></div>
 <div class="selection">${heading('Stain guide')}${choice('mark','What’s on your shirt?',Object.keys(guide))}
 <p class="k-text">Check the care label and test a hidden spot first. Keep it out of the dryer until the stain is gone.</p></div>`
}
function service(){
 return `<div class="showcase"><div class="toy hamper">${fizz()}
 <div class="laundry"><div class="bottle"><i></i><b></b></div>
 <div class="towels"><i></i><i></i><i></i></div>
 <canvas class="k-friend"></canvas></div>
 <div class="basket"><div class="weave"></div><i class="lip"></i><output class="tag"></output></div></div>
 <button type="submit" class="k-button">Make drop-off ticket</button></div>
 <div class="selection">${heading('Service wash')}<p>Bring your bag to the Cobden Street counter. We’ll wash, dry and fold it. Pick a collection time at drop-off.</p>
 ${choice('load','Bag size',['Up to 8 kg · £14','Up to 14 kg · £22'])}${choice('soap','Detergent',['Regular','Fragrance-free'])}
 <label class="k-field">Special instructions (optional)<input name="note" maxlength="150" placeholder="Keep the jumper out of the dryer"></label>
 <small>Saved on this device. Show your ticket at the counter.</small></div>`
}
const pages={machines:['Machines',machines],prices:['Prices',pricePage],stains:['Stain guide',stains],service:['Service wash',service]}
function update(hash,f){
 const n=name=>Number(f.elements[name].value)
 if(hash==='machines')refresh()
 if(hash==='prices'){
 const total=[5,8,0][n('size')]+n('dry')
 $('.total').innerHTML='<span>Total</span>£'+total
 $('.piglet').style.scale=.93+total*.009
 }
 if(hash==='stains'){
 const i=n('mark')
 $('.splat').classList.toggle('smear',i===4||i===8)
 $('.splat').style.color=pigments[i]
 $('.splat').style.transform='rotate('+(i===4?-46:i*57)+'deg) scale('+(1-i%3*.1)+')'
 $('.treatment').textContent=Object.values(guide)[i]
 }
 if(hash==='service'){
 $('.hamper').classList.toggle('full',!!n('load'))
 $('.hamper').classList.toggle('gentle',!!n('soap'))
 $('.tag').innerHTML=(n('load')?'14 kg · £22':'8 kg · £14')+'<span>'+(n('soap')?'Fragrance-free':'Regular')+'</span>'
 }
}
function ticket(e){
 e.preventDefault()
 const slip=document.createElement('div')
 slip.innerHTML='<strong>Suds service wash</strong>'
 for(const v of [...Array.from(main.querySelectorAll(':checked'),i=>i.closest('label').textContent),$('[name=note]').value,'Show this ticket at the Cobden Street counter to arrange collection.']){
 if(v){const p=document.createElement('p');p.textContent=v;slip.append(p)}
 }
 notice(slip,'Drop-off ticket')
}
routes(hash=>{
 friend?.leave()
 const outgoing=$('h1')?.letters
 if(outgoing) outgoing.near=false
 const page=Object.hasOwn(pages,hash)&&pages[hash]
 if(!page)home()
 else{
 main.innerHTML=`<div class="inside ${hash}"><a class="k-home" href="#">Back to Suds</a><form>${page[1]()}</form></div>`
 const f=$('form'),key='suds-'+hash
 if($('.k-friend'))friend=Lunch.friend($('.k-friend'),(w,{Pantry})=>Pantry.ball(w,'#ffda60','custard'))
 try{
 const saved=JSON.parse(localStorage.getItem(key)||'{}')
 for(const el of f.elements)if(el.name&&Object.hasOwn(saved,el.name)){
 if(el.type==='radio')el.checked=el.value===saved[el.name]
 else el.value=saved[el.name]
 }
 }catch{}
 f.oninput=e=>{
 try{localStorage.setItem(key,JSON.stringify(Object.fromEntries(new FormData(f))))}catch{if($('small'))$('small').textContent='Storage unavailable. Show this ticket before leaving the page.'}
 update(hash,f)
 if(e.target.type==='radio'&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
 const art=$('.falling')||$('.basket')||$('.washer')||$('.shirt svg')
 art.animate(hash==='prices'?[{translate:'0 -25%',opacity:0},{opacity:1,offset:.25},{translate:'0 84%',opacity:0}]:[{scale:1},{scale:'1.035 .94'},{scale:1}],{duration:460,easing:'ease-in-out'})
 friend?.poke()
 }
 }
 f.onsubmit=hash==='service'?ticket:e=>e.preventDefault()
 update(hash,f)
 }
 return {title:page?page[0]+' | Suds':'Suds · Cobden Street Launderette',focus:$('h1')}
})

// The burger is on every page and sticks out the layer you're on.
const burger=document.querySelector('.k-burger'),here=()=>{for(const a of burger.querySelectorAll('a'))a.toggleAttribute('aria-current',(a.getAttribute('href')||'#')===(location.hash||'#'))}
addEventListener('hashchange',here);here()
