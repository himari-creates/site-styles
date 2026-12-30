const $=q=>document.querySelector(q)
const cakes=[
 ['Strawberry bunny','I said a bunny with strawberries and you even gave her cheeks!','Mia',5,'Strawberry','A pink bunny with tall ears, fresh strawberries and rainbow sprinkles.','#ffdae1'],
 ['Honey bear','I’m saving his nose for Dad. It’s the good bit.','Theo',4,'Chocolate','A honey bear with chocolate icing and a little cream muzzle.','#ffe9a9'],
 ['Pond frog','He’s looking at me because I’m about to eat his pond.','Kit',6,'Vanilla','A green frog with big eyes peeking out of yellow buttercream.','#ccf1df'],
 ['Vanilla panda','He needs a slice too. Can he have mine?','June',3,'Vanilla','A vanilla panda with chocolate patches and two round ears.','#d1edff'],
 ['Peach kitten','It’s Pickle! Mum, it’s actually Pickle!','Ivy',7,'Strawberry','A peach kitten with pointy ears and chocolate whiskers.','#ffd6bc'],
 ['Blueberry pup','Our dog can’t have chocolate so I licked it for him.','Otis',5,'Chocolate','A blueberry-purple puppy with floppy chocolate ears.','#e8dbff']
]
const sizes=[['8–10',75,7],['12–16',105,10],['20–24',145,14]]
const form=$('form'),dialog=$('dialog')
for(const [x,y,w,r,c] of [[52,16,4.7,-17,0],[90,22,4.6,17,1],[49,65,3.9,-22,1],[97,61,5,14,0],[-4,23,2,-31,'#ff668c'],[40,77,1.9,-58,'#5fcfc2'],[58,10,1.8,-65,'#ff7294'],[96,42,1.9,-57,'#69dac5'],[87,12,1.7,-48,'#ffc132'],[55,85,1.9,33,'#ffaf2f'],[46,48,1.75,24,'#ffb92b'],[91,87,1.8,-32,'#ff6e95'],[3,84,1.8,33,'#ffab2b'],[51,35,1.6,51,'#6adccb']]){
 const el=document.createElement(typeof c==='number'?'img':'i')
 if(el.tagName==='IMG'){el.src='d'+c+'.webp';el.alt=''}
 el.className='deco';el.style.cssText='--x:'+x+'%;--y:'+y+'%;--size:'+w+'%;--r:'+r+'deg;--color:'+c
 $('header').append(el)
}
cakes.forEach(([name,words,kid,age,flavour,idea,color],i)=>{
 $('.shelf').insertAdjacentHTML('beforeend',`<button class="k-card" style="--card:${color}" data-cake="${i}"><img src="c${i}.webp" alt=""><span class="k-title">${name}</span></button>`)
 $('.notes').insertAdjacentHTML('beforeend',`<article class="k-card"><img src="d${i%2}.webp" alt=""><p>“${words}”</p><b>${kid}, age ${age}</b><br>${name}</article>`)
})
sizes.forEach(([size,price,days])=>$('tbody').insertAdjacentHTML('beforeend',`<tr><td>${size}</td><td>$${price}</td><td>${days} days</td></tr>`))
function choices(name,label,values){
 $('#choices').insertAdjacentHTML('beforeend',`<fieldset class="k-choice"><legend>${label}</legend><div>${values.map((v,i)=>`<label><input type="radio" name="${name}" value="${v}" ${i?'':'checked'}>${v}</label>`).join('')}</div></fieldset>`)
}
choices('size','How many servings?',sizes.map(s=>s[0]))
choices('flavour','Sponge',['Vanilla','Chocolate','Strawberry'])
choices('finish','Decoration',['Buttercream','Add figures (+$25)'])
const key='crumb-cake-plan'
try{
 const data=JSON.parse(localStorage.getItem(key)||'{}')
 for(const [name,v] of Object.entries(data))form.elements.namedItem(name).value=v
}catch{}
function update(){
 const data=Object.fromEntries(new FormData(form))
 const [size,price,days]=sizes.find(s=>s[0]===data.size)
 const extra=data.finish.startsWith('Add')
 const ready=new Date();ready.setDate(ready.getDate()+days+(extra?2:0))
 $('#brief').textContent=[data.wish.trim(),data.message.trim()&&'“'+data.message.trim()+'”',data.flavour+' sponge for '+size,data.finish].filter(Boolean).join('\n')
 $('#estimate').textContent='Estimated price $'+(price+(extra?25:0))+'\nEarliest pickup '+ready.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})
 try{localStorage.setItem(key,JSON.stringify(data))}catch{$('#local').textContent='Storage unavailable. Download your plan to keep it.'}
}
update()
form.oninput=update
form.onsubmit=e=>e.preventDefault()
$('#save').onclick=()=>{
 update()
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['Crumb & Co. birthday cake plan\n\n'+$('#brief').textContent+'\n\n'+$('#estimate').textContent+'\nEstimate only. Pickup is not reserved.'],{type:'text/plain'}))
 a.download='Crumb-and-Co-cake-plan.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
 news('Cake plan downloaded')
}
document.querySelectorAll('[data-cake]').forEach(button=>button.onclick=()=>{
 const i=button.dataset.cake
 const [name,words,kid,age,flavour,idea]=cakes[i]
 $('dialog article').innerHTML=`<img src="c${i}.webp" alt="${idea}"><h3 class="k-title">${name}</h3><p>“${words}”</p><b>${kid}, age ${age}</b><br>${flavour} sponge<br><a class="k-button" href="#design">Use this design</a>`
 $('dialog a').onclick=()=>{
  form.elements.wish.value=idea;form.elements.flavour.value=flavour;update();dialog.close()
 }
 dialog.showModal()
})
$('[data-close]').onclick=()=>dialog.close()
