const main=document.querySelector('main'),esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
function sprite(rows,colors){
const canvas=document.createElement('canvas');canvas.width=Math.max(...rows.map(x=>x.length));canvas.height=rows.length
const ctx=canvas.getContext('2d')
rows.forEach((row,y)=>[...row].forEach((v,x)=>{if(colors[v]){ctx.fillStyle=colors[v];ctx.fillRect(x,y,1,1)}}))
return '<img alt="" src="'+canvas.toDataURL()+'">'
}
const icons=[
['...kkkkkkkkkkk','..kwwwwwwwwwkk','.kwwwwwwwwwkdk','kkkkkkkkkkkgdk','kdddddddddkggk','kgoooooooakggk','kgookkkooakggk','kgokrwrkoakggk','kgkrrrwkoakggk','kgokwwkooakggk','kgoowwoooakggk','kgodddddoakgk','kggoooooogkk','kkkkkkkkkkk'],
['..kkkkkkk','..kyyyyyk','..kgggggk','..kaoooak','..kaoyyyk','..kaoooak','..kaoyyykk','..kaoooooakkk','..kaooddoooyyk','..kdoooddoooak','..kddddddddddk','..kkkkkkkkkkkk','..kkk.kk.kk.kk'],
['......kkk','....kkyyykk','..kkyywwwyykk','kkyygggggggyykk','kyggmmmmmmmggyk','kygmmbbmbbbmgyk','kygmbbmbbbwmgyk','kygmbwbbbwmmgyk','.kygmbwbwmmgyk','.kygmbbwbbmgyk','..kygmbbbmgyk','...kygmmmg yk'.replace(' ',''),'....kygggyk','.....kyyyk','......kkk']
].map(v=>sprite(v,{k:'#361d28',w:'#fff8cc',r:'#ef3923',o:'#ce5a25',g:'#874221',d:'#5a3028',a:'#ff9331',y:'#ffda55',b:'#127470',m:'#29bd91'}))
const samples=[
['Velvet shank','Laurelhurst Park','Maya','Amber caps in a tight bunch on a fallen branch. The stems were dark near the wood.'],
['Turkey tail','Lower Macleay Trail','Finn','Rows of thin fans on a damp log just past the bridge. Each had a pale rim.'],
['Oyster mushroom','Tryon Creek','Jo','A stack of grey shelves halfway up a dead alder.'],
['Witch’s butter','Mount Tabor Park','Sam','Bright orange jelly on a stick in the leaf litter.'],
['Artist’s conk','Hoyt Arboretum','Robin','One broad woody shelf with a chalky white underside.'],
['Unknown bonnet','Marquam Trail','Iris','Small striped bells between fir needles. I couldn’t see the stem bases.']]
const day=n=>{let d=new Date();d.setDate(d.getDate()+n);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
const pretty=d=>new Date(d+'T12:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'})
const walks=[['Tryon Creek','Nature Center entrance','1.5 miles on rolling dirt paths. Look for brackets on the fallen trees.'],['Hoyt Arboretum','Visitor Center porch','2 miles with hills and stairs. We’ll compare fungi on fir and maple logs.'],['Laurelhurst Park','Pond viewing platform','1 mile on paved paths. We’ll take a slow loop around the pond.']]
let shared=false,entries=JSON.parse(localStorage.sporeEntries||'[]')
const ready=(location.protocol==='file:' || location.pathname.includes('/sites/made/'))?Promise.resolve():fetch('/api/finds').then(res=>res.json()).then(data=>{if(Array.isArray(data)){entries=data;shared=true;if(location.hash==='#finds')list()}}).catch(()=>{})
function list(){
document.querySelector('#records').innerHTML=[...entries,...samples.map(([what,where,who,note],i)=>({what,where,who,note,date:day(-i*2-1),sample:true}))].map(f=>`<article class="k-card"><h2 class="k-title">${esc(f.what)}</h2><p>${esc(f.where)}<br>${pretty(f.date)} by ${esc(f.who)}</p><p>${esc(f.note)}</p>${f.sample?'<small>Sample entry</small>':''}</article>`).join('')
}
const add='<a class="k-button" href="#add">+ Log a find</a>'
const go=routes(route=>{
const title={walks:'Upcoming walks',finds:'Recent finds',safety:'Safety guide',add:'Log a find'}[route]
if(!title){
main.innerHTML=`<section class="home"><div class="brand"><h1 class="k-title">Spore Log</h1><p>Mushroom walking club</p><nav>${['finds','walks','safety'].map((id,i)=>`<a class="k-button plank" href="#${id}">${icons[i]}${['Recent finds','Upcoming walks','Safety guide'][i]}</a>`).join('')}</nav></div><a class="cottage" href="#add" aria-label="Log a find at the cottage"><span class="k-button">+ Log a find</span></a></section>`
}else{
main.innerHTML=`<section class="inside k-stack"><a class="k-home" href="#">Back to Spore Log</a><h1 class="k-title">${title}</h1>${route==='finds'?`<div class="k-card">Member sightings are unverified. Never use a post to decide what to eat.<p>${add}</p></div><div id="records" class="k-stack"></div>`:route==='walks'?`<div class="k-card">Portland, Oregon • Sample schedule<p>New walkers are welcome. Meet at 10 am Pacific for a free 90-minute walk. Bring sturdy shoes and a raincoat. We photograph fungi and leave them in place.</p><a class="k-button" href="#safety">Safety guide</a></div>${walks.map(([name,place,info],i)=>`<article class="k-card"><h2 class="k-title">${name}</h2><p>${pretty(day(7-new Date().getDay()+7*i))} at 10 am</p>Meet at the ${place}.<p>${info}</p></article>`).join('')}`:route==='safety'?`<article class="k-card"><h2 class="k-title">Can I eat it?</h2><p>No simple visual test can tell you. Deadly species can look like edible ones. Never taste a find. Only consider eating a wild mushroom after a local mushroom expert has confirmed that exact specimen is edible.</p></article><article class="k-card"><h2 class="k-title">Record the clues</h2><p>Photograph the cap, underside, full stem and visible base. Look for gills, pores or teeth underneath. Note any ring on the stem or cup at its base. Leave it growing.</p><p>Write down nearby trees and whether it grows on soil or wood. These clues help an expert. A missing ring, an app match or a photo alone cannot prove safety.</p></article><article class="k-card"><h2 class="k-title">If someone ate one</h2><p>In the US, call Poison Control at 1-800-222-1222 immediately. Symptoms can take hours to appear. Keep photos and any leftovers. If the person collapses, has trouble breathing or cannot wake up, call 911.</p><a class="k-button" href="https://www.poison.org/articles/wild-mushroom-warning">Poison Control guide</a></article>`:`<form class="k-stack k-card">${[['what','Mushroom or description'],['where','Park or trail'],['date','Date found'],['who','Your display name']].map(([key,label])=>`<label class="k-field">${label}<input required maxlength="80" name="${key}" ${key==='date'?'type="date" max="'+day(0)+'" value="'+day(0)+'"':''}></label>`).join('')}<label class="k-field">Field notes (optional)<textarea name="note" maxlength="600"></textarea></label><span id="mode"></span><button class="k-button">Save find</button></form>`}</section>`
main.querySelector('.inside').insertAdjacentHTML('beforeend','<a class="k-home" href="#">Back to Spore Log</a>');if(route==='finds')list()
if(route==='add'){
ready.then(()=>{let el=document.querySelector('#mode');if(el)el.textContent=shared?'Your entry will be visible to everyone.':'This preview saves entries in this browser.'})
document.querySelector('form').onsubmit=async e=>{
e.preventDefault();let form=e.target,data=Object.fromEntries(new FormData(form))
if(['what','where','who'].some(k=>!data[k].trim()))return notice('Please fill in the mushroom, place and display name.')
form.querySelector('button').disabled=true
try{await ready;if(shared){const res=await fetch('/api/finds',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});if(!res.ok)throw Error();entries=await res.json()}else{localStorage.sporeEntries=JSON.stringify([data,...entries]);entries.unshift(data)}
go('finds');news('Find saved!')}catch{notice('Could not save this find. Please try again.');form.querySelector('button').disabled=false}
}}
}
return {title:title?title+' | Spore Log':'Spore Log',focus:main.querySelector('h1')}
})
