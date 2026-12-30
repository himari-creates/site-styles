const main = document.querySelector('main')
const toys = [
 ['Biscuit','Brown teddy bear','York','22 December','A red knitted scarf with long tassels. Found by the window on the train from Leeds.','bear teddy caramel'],
 ['Poppy','Cream bunny','London Paddington','21 December','Pink satin bow and floppy ears. Found under a table on the train from Bath Spa.','rabbit white hare'],
 ['Sprout','Green dinosaur','Manchester Piccadilly','20 December','Orange spikes all the way down his tail. Found on the luggage rack from Sheffield.','dino mint'],
 ['Crumpet','Tan puppy','Bristol Temple Meads','19 December','Dark brown ears and a blue collar. Found beside a folded pushchair from Cardiff.','dog golden'],
 ['Violet','Lilac teddy bear','Edinburgh Waverley','17 December','A purple bow and cream paws. Found in the quiet coach from Newcastle.','lavender'],
 ['Pip','Orange fox','Brighton','15 December','Black paws and a white tip on the tail. Found between two seats from Gatwick Airport.','red'],
 ['Nell','Grey elephant','Cambridge','8 March','Nell has pink velvet ears and a little curl in her trunk. She needs a spot big enough for both ears.',''],
 ['Sunny','Yellow duck','Leeds','16 April','Sunny has soft orange feet and a tuft of fluff that always springs back up.',''],
 ['Bao','Panda','Oxford','3 May','Bao has a green ribbon and one freshly mended paw. A good companion for the school run.','']
]
const paths={
 heart:'M12 21C7 17 2 14 2 8.5A5.3 5.3 0 0 1 12 6a5.3 5.3 0 0 1 10 2.5C22 14 17 17 12 21Z',
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6',
 pin:'M20 10c0 5-8 12-8 12s-8-7-8-12a8 8 0 1 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 report:'M8 4H5Q3 4 3 6v14q0 2 2 2h14q2 0 2-2V6q0-2-2-2h-3M8 2h8v5H8zM8 12h8m-8 5h5',
 home:'M2 11 12 2l10 9M5 9v12h14V9M10 21v-7h4v7',
 bear:'M5 9C0 8 1 1 6 2q3 0 4 3h4q1-3 4-3c5-1 6 6 1 7 6 17-20 17-14 0ZM9 11v1m6-1v1m-4 3h2l-1 1z',
 filter:'M2 7h5m5 0h10M2 17h10m5 0h5M12 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M17 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0'
}
const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const star=`<svg class="star" viewBox="0 0 100 100" aria-hidden="true"><path d="M40 14Q49-4 59 14L69 32 90 36Q105 40 92 54L78 68 80 86Q80 102 64 94L46 84 26 91Q9 96 14 78L19 59 7 44Q-3 28 15 28L34 28Z"/><path d="M42 29l6-13" stroke="white" stroke-width="6"/></svg>`
const nav=[['','Waiting room','bear'],['report','Report missing','report'],['search','My search','search'],['reunions','Reunions','heart'],['adopt','Give a home','home']]
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const localNote='Saved only in this browser. Nothing is sent to a railway office.'
const info=JSON.parse(localStorage.getItem('office-v1')||'{"saved":[],"reports":[],"requests":[]}')
function save(){localStorage.setItem('office-v1',JSON.stringify(info))}
const portrait=i=>`<span class="picture" role="img" aria-label="${toys[i][1]}" style="background-position:${i%3*50}% ${Math.floor(i/3)*50}%"></span>`
function card(i){
 const [name,type,station,date]=toys[i]
 return `<article class="k-card toy" style="--tint:${['#ff96ac','#86dcd3','#ffca55','#90cbee','#c3a0ef','#ffa576'][i%6]};--tilt:${i%2?5:-6}deg">
 <button class="k-link open" data-id="${i}">${portrait(i)}<span class="k-title">${name}</span><span class="place">${icon('pin')}${station}</span><span class="date">Found ${date}</span></button>
 <button class="k-link like" aria-label="Save ${name} to My search" aria-pressed="${info.saved.includes(i)}" data-save="${i}">${icon('heart')}</button></article>`
}
const grid=ids=>`<div class="grid">${ids.map(card).join('')}</div>`
const heading=s=>`<h2 class="k-title">${s}</h2>`
const kinds=['All toys','Bears','Bunnies','Dogs','Dinosaurs','Foxes']
const kindIndex=[1,2,4,3,1,5]
let query=sessionStorage.query||'',kind=Number(sessionStorage.kind)||0
const choices=(values,selected,label)=>`<fieldset class="k-choice"><legend>${label}</legend><div>${values.map((v,i)=>`<label><input type="radio" name="kind" value="${i}" ${i===selected?'checked':''}>${v}</label>`).join('')}</div></fieldset>`
function results(){
 const ids=[0,1,2,3,4,5].filter(i=>(!kind||kindIndex[i]===kind)&&query.toLowerCase().trim().split(/\s+/).every(w=>toys[i].join(' ').toLowerCase().includes(w)))
 return ids.length?grid(ids):`<div class="k-card empty">No toys match that search. <button class="k-button" id="clear">Show all toys</button><a class="k-button k-second" href="#report">Report a missing toy</a></div>`
}
function room(){return `<section class="tools">${heading('Waiting room')}<label class="k-field find">${icon('search')}<input type="search" aria-label="Search waiting toys" placeholder="Search toys or stations" value="${esc(query)}"></label><button class="k-button k-second" id="filter">${icon('filter')}${kind?kinds[kind]:'Filter'}</button></section><section id="results" aria-live="polite">${results()}</section>`}
const field=(label,name,placeholder='',type='text')=>`<label class="k-field">${label}<input required maxlength="100" type="${type}" name="${name}" placeholder="${placeholder}" ${type==='date'?'max="'+new Date().toLocaleDateString('sv-SE')+'"':''}></label>`
function report(){return `<form class="k-card k-stack sheet" id="report">${heading('Report a missing toy')}${field('Toy’s name or nickname','toy','Honey')}${choices([...kinds.slice(1),'Other'],0,'What kind of toy?')}${field('Train route or station','route','Leeds to York')}${field('Date lost','date','','date')}${field('Colours, clothes or special marks','marks','Brown fur, red scarf, mended ear')}<p>${localNote}</p><button class="k-button">Save report and check toys</button></form>`}
function searches(){
 return `<section class="k-stack records">${heading('My search')}<p>${localNote}</p>
 ${!info.reports.length?`<article class="k-card k-stack"><h3 class="k-title">Missing a friend?</h3>Describe your toy to check for possible matches.<a href="#report" class="k-button">Report missing</a></article>`:''}
 ${info.reports.map((r,n)=>{
 let matches=kindIndex.flatMap((k,i)=>k===+r.kind+1&&r.date<='2026-12-'+toys[i][3].split(' ')[0]?[i]:[])
 return `<article class="k-card k-stack"><h3 class="k-title">${esc(r.toy)}</h3><p>${esc(r.route)} · ${esc(r.date)}<br>${esc(r.marks)}</p>${r.closed?'Back home':matches.length?'Possible matches by toy type and date. Check the journey and markings.':'No match by type and date in the waiting room yet.'}
 <div class="k-row">${r.closed?'':matches.map(i=>`<button class="k-button k-second" data-id="${i}">${toys[i][0]}</button>`).join('')}<button class="k-button" data-end="${n}">${r.closed?'Reopen search':'Mark as reunited'}</button></div></article>`}).join('')}
 ${info.requests.map((r,n)=>`<article class="k-card k-stack"><h3 class="k-title">${toys[r.i][0]}</h3>${r.i>5?'Home offer':'Claim'} saved locally<p>${esc(r.note)}</p><button class="k-button k-second" data-remove="${n}">Remove ${r.i>5?'offer':'claim'}</button></article>`).join('')}
 ${info.saved.length?heading('Saved toys')+grid(info.saved):''}</section>`
}
const stories=[
 ['Marmalade’s night in York','We got all the way to the bus stop before Mae noticed her coat pocket was empty. Marmalade was still on the train, tucked inside the sleeve of a tiny cardigan.','The next morning we picked up a very sleepy orange cat at York. Mae checked the little blue stitch under his chin, then tucked him straight back into her pocket. This time she zipped it up.'],
 ['A ticket for Dot','Dot is a spotty dog with a habit of falling down the side of seats. On our trip to Bristol she fell a little too far. A cleaner found her when he lifted the cushion.','When Dot came home she had a paper ticket tied to her collar. My son keeps it in his wallet and shows it to the guard every time we travel.'],
 ['Two ears at the window','We described Moss as a grey rabbit with one green ear. Gran had sewn it back on with a piece of an old jumper after a run-in with the lawnmower.','We spotted that green ear in the office window at Leeds before we even got to the door. Gran has made a matching jumper for the rest of him now.']]
function reunions(){return `<section class="records k-stack">${heading('Reunions')}${stories.map(([title,a,b],i)=>`<details class="k-fold" ${i?'':'open'}><summary>${title}</summary><p>${a}</p><p>${b}</p></details>`).join('')}</section>`}
function adopt(){return heading('Give a home')+'<p>These friends have waited over six months for their families. Pick one to offer a new home.</p>'+grid([6,7,8])}
const go=routes(hash=>{
 let page=nav.findIndex(n=>n[0]===hash)
 if(page<0)page=0
 main.innerHTML=`<header><h1 class="k-title"><a data-home href="#">Lost Bears Office</a></h1>${star}${star}<p>We look after soft toys left behind on trains.</p></header><nav>${nav.map(([url,label,key],i)=>`<a class="k-button ${page===i?'':'k-second'}" ${page===i?'aria-current="page"':''} href="#${url}">${icon(key)}${label}</a>`).join('')}</nav>${[room,report,searches,reunions,adopt][page]()}`
 return {title:nav[page][1]+' | Lost Bears Office',focus:main.querySelector('h2')}
})
function popup(html,label){
 const wrap=document.createElement('div')
 wrap.innerHTML=html
 const box=notice(wrap,label)
 box.onclick=e=>{if(e.target.closest('[data-close]')||e.target===box||e.target.closest('a'))box.close()}
 return box
}
function inspect(i){
 const [name,type,station,date,description]=toys[i], adopt=i>5,existing=info.requests.find(r=>r.i===i)
 const box=popup(`<div class="detail k-stack">${portrait(i)}${heading(name)}<p><strong>${type}</strong><br>Found at ${station} on ${date} 2026.</p><p>${description}</p>
 ${existing?'<a class="k-button" href="#search">View saved '+(adopt?'offer':'claim')+'</a>':`<button class="k-button" id="claim">${adopt?'Offer a home':'This is my toy'}</button>`}</div>`,name)
 if(existing)return
 box.querySelector('#claim').onclick=()=>{
 box.querySelector('.detail').innerHTML=`<form class="k-stack">${heading(adopt?'A home for '+name:'Claim '+name)}${field(adopt?'Where will '+name+' live?':'What detail would only you know?','note',adopt?'On my reading chair':'A hidden stitch or tag')}<p>${localNote}</p><button class="k-button">Save ${adopt?'home offer':'claim'}</button></form>`
 box.querySelector('input').focus()
 box.querySelector('form').onsubmit=e=>{
 e.preventDefault()
 const note=e.target.elements.note.value.trim()
 if(!note)return notice('Please add a detail.')
 info.requests.push({i,note});save();box.close();go('search');news(adopt?'Home offer saved':'Claim saved')
 }
 }
}
main.oninput=e=>{
 if(e.target.type==='search'){
 sessionStorage.query=query=e.target.value
 document.querySelector('#results').innerHTML=results()
 }
}
main.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 const d=b.dataset
 if('id'in d)inspect(+d.id)
 if('save'in d){
 const i=+d.save,j=info.saved.indexOf(i)
 if(j<0)info.saved.push(i);else info.saved.splice(j,1)
 save();b.setAttribute('aria-pressed',j<0);news(toys[i][0]+(j<0?' saved to My search':' removed from saved toys'))
 if(location.hash==='#search')main.querySelector('.records').outerHTML=searches()
 }
 if(b.id==='filter'){
 const box=popup(choices(kinds,kind,'Filter by toy type'),'Filter by toy type')
 box.onchange=e=>{
 sessionStorage.kind=kind=+e.target.value
 b.innerHTML=icon('filter')+(kind?kinds[kind]:'Filter')
 document.querySelector('#results').innerHTML=results()
 }
 }
 if(b.id==='clear'){
 sessionStorage.kind=kind=0;sessionStorage.query=query='';go('')
 }
 if('end'in d||'remove'in d){
 if('end'in d){const r=info.reports[d.end];r.closed=!r.closed}
 else info.requests.splice(d.remove,1)
 save();main.querySelector('.records').outerHTML=searches()
 news('My search updated')
 }
}
main.onsubmit=e=>{
 e.preventDefault()
 const r=Object.fromEntries(new FormData(e.target))
 if(Object.values(r).some(v=>!v.trim()))return notice('Please fill in each detail about your toy.')
 info.reports.unshift(r);save();go('search');news('Report saved in this browser')
}
