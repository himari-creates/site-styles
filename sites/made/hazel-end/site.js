const main=document.querySelector('main')
const places=['Our apples','The orchard year','Saturday picking']
const ids=['apples','year','picking']
function home(){
return `<section class="home"><h1 data-sg="letters" class="k-title">Hazel End</h1><p class="k-lead">A small cider orchard growing fourteen old apple varieties.</p><nav class="triptych">${places.map((name,i)=>`<a class="portal" data-object href="#${ids[i]}" style="--cast:${['#dc2834','#6d9a24','#2793ae'][i]}">${windowArt(i)}<h2 class="k-title">${name}</h2></a>`).join('')}</nav></section>`}
routes(hash=>{
const i=ids.indexOf(hash)
main.innerHTML=i<0?home():`<section class="inner"><a data-sg class="k-home" href="#">Back to Hazel End</a><h1 data-sg="letters" class="k-title">${places[i]}</h1>${i===2?'<div id="booking"></div>':guide(i)}</section>`
if(i===2)booking()
return {title:i<0?'Hazel End Cider Orchard':places[i]+' | Hazel End',focus:main.querySelector('h1')}
})
new MutationObserver(()=>queueMicrotask(()=>StainedGlass.look())).observe(main,{childList:true,subtree:true})
addEventListener("load",()=>StainedGlass.look())
function guide(year){
const apples=[
['Discovery',0,1.13,'Fresh strawberry sweetness with a sharp little snap. The flesh sometimes blushes pink.'],
['Worcester Pearmain',0,.92,'Juicy and lightly perfumed, with a sweet berry taste when fully ripe.'],
['Kingston Black',3,1.07,'Dark fruit and a lively tang, with a dry finish like strong tea.'],
['Dabinett',4,.97,'Soft and bittersweet, with a spicy warmth that lingers after the juice is gone.'],
['Yarlington Mill',0,.9,'Ripe and fragrant, with gentle bitterness and a hint of cinnamon.'],
['Harry Masters’ Jersey',4,1.06,'Sweet juice at first, then a firm, mouth-drying grip.'],
['Brown’s Apple',0,1.14,'Clean, lemony sharpness with just enough sweetness to soften the edges.'],
['Foxwhelp',3,.96,'A fierce sour bite followed by a rich red-fruit taste. A little goes a long way in a blend.'],
['Sweet Coppin',1,.95,'Mellow, honeyed juice with very little acidity or bitterness.'],
['Bramley’s Seedling',2,1.18,'Brisk green acidity that makes your cheeks pucker. The flesh cooks down to a fluffy purée.'],
['Egremont Russet',5,1.1,'Dense, nutty flesh with a dry sweetness and a hint of pear.'],
['Ashmead’s Kernel',5,.91,'A burst of citrus under rough golden skin. The flavour softens in store.'],
['Golden Harvey',1,1.04,'Small and intensely sweet, with a warm taste of dried fruit.'],
['Court Royal',2,.98,'Light, sweet juice with a delicate floral scent and almost no tannin.']]
const months=[
'While the trees are bare, we cut out crossing branches to let light into the crown.',
'We plant young trees before the buds break and check the guards around their trunks.',
'We graft cuttings from our oldest trees onto new rootstocks. Look for the first green leaf tips.',
'Pink buds open on the early apples. We leave the dandelions in flower for the bees.',
'The late cider trees come into blossom. Fallen petals collect in the grass between the rows.',
'The trees shed small fruit. Once the drop slows, we thin crowded clusters by hand.',
'Apples swell along the branches. We prop up heavy limbs and mow the picking paths.',
'We taste the first Discovery apples and wash the press ready for the harvest.',
'Saturday picking begins. Give a ripe apple a gentle lift and it should come away in your palm.',
'Picking continues as the bittersweets ripen. We mill the fruit and press the pulp for juice.',
'We gather the last late apples and check the fermenting cider in the barn.',
'The leaves are down. We mend rabbit guards and mark the trees that need winter pruning.']
const panels=(year?months:apples).map((item,i)=>{
const name=year?new Date(2027,i,1).toLocaleString('en',{month:'long'}):item[0]
let art=year?'':apple(90,99,.95,i%2?8:-12,item[1],true,item[2])
if(year)art=i<3||i===11?leaf(23,108,1.55,-18,i):i<6?flower(90,83,2.35):i<9?apple(90,99,.92,5,i-6):group(11,-18,.44,0,basket())
return `<article class="k-card" data-sg><svg aria-hidden="true" viewBox="0 0 180 170" stroke="#231b1a" stroke-linejoin="round"><defs><filter id="glass${i}" x="0" y="0" width="100%" height="100%"><feImage href="textures/antique.webp" preserveAspectRatio="none" result="tex"/><feBlend in="SourceGraphic" in2="tex" mode="overlay"/><feComposite in2="SourceGraphic" operator="in"/></filter></defs><g filter="url(#glass${i})">${art}</g></svg><h3 class="k-title">${name}</h3><p>${year?item:item[3]}</p>${year&&(i===8||i===9)?'<a data-sg class="k-button" href="#picking">Saturday picking</a>':''}</article>`
})
const groups=year?[['Winter',[0,1]],['Spring',[2,3,4]],['Summer',[5,6,7]],['Autumn',[8,9,10]],['Winter returns',[11]]]:[['Sweet and fragrant',[0,1,8,13]],['Bittersweet',[3,4,5]],['Sharp and tangy',[2,6,7,9]],['Rich and nutty',[10,11,12]]]
return groups.map(([heading,indexes])=>`<section class="family ${year&&heading==="Summer"?"summer":""}"><h2 class="k-title">${heading}</h2><div class="notes">${indexes.map(i=>panels[i]).join('')}</div></section>`).join('')+'<a class="k-home" data-sg href="#">Back to Hazel End</a>'
}
async function booking(){
const root=document.querySelector('#booking')
const demo=location.protocol==='file:' || location.pathname.includes('/sites/made/')
let config
try{if(!demo)config=await (await fetch('/api/slots')).json()}catch{}
const {dates,times,capacity,used={}}=config||season()
const format=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'})
const choice=(label,key,values,display=x=>x)=>`<fieldset class="k-choice"><legend>${label}</legend><div data-sg="lancets">${values.map((x,i)=>`${i&&i%3===0?'</div><div data-sg="lancets">':''}<label><input required type="radio" name="${key}" value="${x}" ${i?'':'checked'}>${display(x)}</label>`).join('')}</div></fieldset>`
root.innerHTML=`<form class="book k-card" data-sg><p>Join us for an hour among the trees. Bring sturdy shoes and a bag for your apples.</p>
${choice('Saturday in '+dates[0].slice(0,4),'date',dates,format)}
${choice('Arrival time','time',times)}
<label class="k-field">People in your group<input name="size" type="number" min="1" max="6" value="1" required></label>
<p aria-live="polite" id="space"></p>
<label class="k-field">Your name<input name="visitor" autocomplete="name" maxlength="100" required pattern=".*\\S.*"></label>
<label class="k-field">Email address<input type="email" name="email" autocomplete="email" maxlength="254" required></label>
<button data-sg class="k-button">Book picking slot</button></form>`
const f=root.querySelector('form'),el=f.elements
if(demo){
 f.querySelector('p').textContent='Try a picking slot. This demo won’t make a reservation.'
 el.visitor.closest('label').remove()
 el.email.closest('label').remove()
 f.querySelector('button').textContent='Preview booking'
}
function update(){
const free=t=>capacity-(used[el.date.value+t]||0)
for(const r of f.querySelectorAll('[name=time]'))r.disabled=free(r.value)<Number(el.size.value)
if(!el.time.value||free(el.time.value)<Number(el.size.value)){
const first=f.querySelector('[name=time]:enabled')
if(first)first.checked=true
}
const n=free(el.time.value)
f.querySelector('#space').textContent=n>=Number(el.size.value)?n+' places available at '+el.time.value+'.':'Choose another Saturday or a smaller group.'
f.querySelector('button').disabled=n<Number(el.size.value)
}
f.oninput=update;update()
f.onsubmit=async e=>{
e.preventDefault()
const data=Object.fromEntries(new FormData(f))
if(demo){
 notice('Saturday '+format(data.date)+' at '+data.time+' for '+data.size+(data.size==='1'?' person.':' people.')+' This is a preview. No places were reserved.')
 return
}
f.querySelector('button').disabled=true
try{
if(!config)throw Error()
const response=await fetch('/api/slots',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)})
const result=await response.json()
if(!response.ok){if(result.used)Object.assign(used,result.used);notice(result.error);update();return}
root.innerHTML=`<article class="book k-card" data-sg><h2 class="k-title">You’re booked</h2><p>Saturday ${format(data.date)} ${data.date.slice(0,4)} at ${data.time} for ${data.size} ${data.size==='1'?'person':'people'}.</p><p>Keep your booking reference <strong>${result.id}</strong> for check-in.</p></article>`
root.scrollIntoView({block:'center'})
}catch{notice('The booking service is unavailable. Please try again later.');update()}
}
}
