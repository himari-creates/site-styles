const main=document.querySelector('main')
const sections={
 offer:['On offer','Find something to borrow or keep'],
 ask:['Wanted','See what neighbours need'],
 garden:['Roof garden','Sign up for a shift'],
 keys:['Spare keys','Find a key holder']
}
const week=[
 [0,'Coffee morning','10 am','Common room','Bring a mug. Sal from flat 6 is bringing cinnamon buns.'],
 [2,'Bike repairs','6 pm','Courtyard','Bring your bike down for a tune-up. Dan from flat 25 has patches, a pump and tools.'],
 [4,'Film night','7:30 pm','Common room','We’re showing The Red Balloon and a selection of short films. Bring a cushion. Hosted by Mina in flat 12.'],
 [5,'Garden club','11 am','Roof garden','Help turn the compost and plant herbs. Gloves and tools are in the roof shed.'],
 [6,'Book swap','2 pm','Lobby','Bring a book or just pick one up. Leave any donations with Elsie in flat 8 before noon.']
]
const sample=[
 ['offer','Free moving boxes','Six sturdy boxes, flattened and ready to collect. Knock after 5 pm.','Jo',14],
 ['ask','Can I borrow a drill?','I’m putting up a shelf on Saturday. Does anyone have a drill with a masonry bit? Ring my buzzer any evening.','Ravi',22],
 ['notice','Lost blue scarf','I found a wool scarf in the lift. It’s on the coat rack in the common room.','Nadia',31],
 ['offer','Reading lamp','A green desk lamp with a bendy neck. Works well and comes with a spare bulb. Call round at lunchtime.','Bea',4],
 ['ask','Water my plants?','Could someone water my basil while I’m away next weekend? Pop a note under my door.','Ollie',35],
 ['offer','Jam jars','Eight clean jars with lids. Collect any morning before 10.','Rose',20],
 ['ask','French conversation','Looking for a neighbour to practise French over coffee each week. Leave a note in my letterbox.','Asha',17]
].map(([type,title,body,name,flat],i)=>({type,title,body,name,flat,id:'s'+i}))
const monday=new Date()
monday.setHours(12,0,0,0)
monday.setDate(monday.getDate()-(monday.getDay()+6)%7)
function date(d,options={day:'numeric',month:'short'}){let t=new Date(monday);t.setDate(t.getDate()+d);return t.toLocaleDateString('en-GB',options)}
const rotaKey='third-rota-'+monday.getTime()
const read=(key,fallback)=>JSON.parse(localStorage.getItem(key)||'null')||fallback
let posts=read('third-posts',[]),rota=read(rotaKey,{})
function save(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{notice('This browser could not save your changes. Allow local storage and try again.');return false}}
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pin='<i class="pin"></i>'
const tape='<i class="tape"></i>'
const stock={ask:'blue',offer:'yellow',garden:'green',keys:'pink',notice:'cream'}
const categories={offer:'Offer',ask:'Request',notice:'General'}
function diary(route){
 return `<aside class="k-card diary">${pin}<h2 class="k-title">What’s on this week?</h2><div class="dates">${date(0)} – ${date(6)}</div>
 ${week.map(([d,title,time,place],i)=>`<a class="k-link event" href="#event${i}" ${route==='event'+i?'aria-current="page"':''}><span class="day">${date(d,{weekday:'short'})}<strong>${date(d,{day:'numeric'})}</strong></span><span><b>${title}</b><span>${time} · ${place}</span></span></a>`).join('')}
 </aside>`
}
function board(){
 return `<nav class="choices" aria-label="Noticeboard">${Object.entries(sections).map(([id,[name,desc]])=>`<a href="#${id}" class="k-card destination ${stock[id]}">${pin}${drawing(id)}<b class="k-title">${name}</b><span>${desc}</span></a>`).join('')}</nav>`
}
function notes(items){
 return items.map(p=>`<a class="k-card note ${stock[p.type]}" href="#read-${p.id}">${tape}<span class="by">${categories[p.type]} from ${escapeText(p.name)}, flat ${p.flat}</span><h3 class="k-title">${escapeText(p.title)}</h3><p>${escapeText(p.body)}</p></a>`).join('')
}
const home='<a class="k-button k-second" href="#">Back to board</a>'
const link=(url,label)=>`<a class="k-button" href="#${url}">${label}</a>`
const identity=(data={})=>`<div class="identity"><label class="k-field">Your name<input required name="name" maxlength="30" value="${escapeText(data.name||'')}"></label><label class="k-field">Flat (1–40)<input type="number" required name="flat" min="1" max="40" value="${data.flat||''}"></label></div>`
const local='<p class="local">Saved in this browser only. Other residents won’t see changes on their devices.</p>'
function panel(title,content,shade='cream'){return `<section class="k-card detail ${shade}">${pin}<h1 class="k-title">${escapeText(title)}</h1>${content}<div class="return">${home}</div></section>`}
function show(route,all){
 if(route.startsWith('post'))return panel('Put up a notice',`<form id="write"><fieldset class="k-choice"><legend>Kind of notice</legend><div>${Object.entries(categories).map(([k,v])=>`<label><input required type="radio" name="type" value="${k}" ${route.split('-')[1]===k||route==='post'&&k==='notice'?'checked':''}>${v}</label>`).join('')}</div></fieldset><label class="k-field">Title<input name="title" maxlength="65" required></label><label class="k-field">Details and how to get in touch<textarea name="body" maxlength="650" required></textarea></label>${identity()}${local}<button class="k-button">Pin to board</button></form>`)
 if(route==='offer'||route==='ask')return `<section class="collection"><div class="k-row">${home}${link('post-'+route,route==='offer'?'Offer something':'Ask for something')}</div>${notes(all.filter(p=>p.type===route))}</section>`
 if(route==='keys')return panel('Spare keys',`${drawing('keys')}<p>Ring the flat buzzer and bring proof of your address. Return the key to the same person.</p><table><thead><tr><th>Door</th><th>Key holder</th><th>When</th></tr></thead><tbody>${[['Front door','Sal, flat 6','8 am – 6 pm'],['Front door','Jo, flat 14','6 – 10 pm'],['Roof garden','Asha, flat 17','8 am – 8 pm'],['Bike store','Dan, flat 25','5 – 9 pm'],['Common room','Mina, flat 12','9 am – 9 pm']].map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')}</tbody></table><p>For your own flat, contact your landlord or a locksmith.</p>`,'pink')
 if(route==='garden')return panel('Roof garden',`${drawing('garden')}<p>Pick a shift for ${date(0)} – ${date(6)}. Meet by the tool shed. Asha in flat 17 has the roof key.</p><form id="rota">${['Wed, 6 pm · Water the beds','Fri, 5 pm · Check the seedlings','Sat, 11 am · Garden club','Sun, 10 am · Turn the compost'].map((s,i)=>`<label class="k-check"><input type="checkbox" name="shift" value="${i}" ${rota.shifts?.includes(String(i))?'checked':''}>${s}</label>`).join('')}${identity(rota)}${local}<div class="k-row"><button class="k-button">${rota.name?'Update shifts':'Sign up'}</button>${rota.name?'<button class="k-button k-second" type="button" id="leave">Leave rota</button>':''}</div></form>`,'green')
 if(/^event[0-4]$/.test(route)){
 const [day,title,time,place,body]=week[+route.slice(-1)]
 return panel(title,`<p class="by">${date(day,{weekday:'long',month:'short',day:'numeric'})} at ${time}</p><b>${place}</b><p>${body}</p>${day===5?link('garden','Garden sign-up'):''}`)
 }
 if(route.startsWith('read-')){
 const p=all.find(n=>n.id===route.slice(5))
 if(!p)return panel('Notice taken down','<p>This notice is no longer on the board.</p>')
 return panel(p.title,`<p class="by">${categories[p.type]} from ${escapeText(p.name)}, flat ${p.flat}</p><p class="message">${escapeText(p.body)}</p>${posts.includes(p)?'<button class="k-button" id="remove">Take down notice</button>':''}`,stock[p.type])
 }
 if(route==='all')return `<section class="collection">${home}${notes(all)}</section>`
 return board()
}
function render(route){
 const all=[...posts,...sample]
 main.innerHTML=`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="rough"><feTurbulence baseFrequency=".06" numOctaves="3" result="grain"/><feDisplacementMap in="SourceGraphic" in2="grain" scale="3"/></filter></svg>
 <header><div class="brand lift"><a href="#" data-home class="sheet torn k-title">Third Floor</a>${tape}${tape}</div><div class="lift post">${link('post','Put up a notice')}</div></header>
 <div class="panes">${diary(route)}${show(route,all)}</div>
 ${!route?`<section class="latest"><div class="k-row"><h2 class="k-title sheet torn">Latest notices</h2>${link('all','All notices')}</div><div class="recent">${notes(all.slice(0,3))}</div></section>`:''}`
 return {title:(sections[route]?.[0]||main.querySelector('h1')?.textContent||'Noticeboard')+' | Third Floor',focus:main.querySelector('h1,.choices a,.collection a')}
}
const go=routes(render)
main.onsubmit=e=>{
 e.preventDefault()
 const data=new FormData(e.target),entry=Object.fromEntries(data)
 for(let k in entry){entry[k]=entry[k].trim();if(!entry[k])return notice('Please fill in each field before saving.')}
 entry.flat=Number(entry.flat)
 if(e.target.id==='write'){
 const next=[{...entry,id:Date.now().toString()},...posts]
 if(save('third-posts',next)){posts=next;go('read-'+posts[0].id);news('Pinned to this browser’s board.')}
 }else{
 entry.shifts=data.getAll('shift')
 if(!entry.shifts.length)return notice('Pick at least one garden shift.')
 if(save(rotaKey,entry)){rota=entry;render('garden');news('Your garden shifts are saved.')}
 }
}
main.addEventListener('click',e=>{
 if(e.target.id==='leave'&&save(rotaKey,{})){rota={};render('garden');news('You’ve left this week’s rota.')}
 if(e.target.id==='remove'){
 const box=document.createElement('div')
 box.innerHTML='<p>Take this notice down?</p><div class="k-row"><button class="k-button k-second">Keep it</button><button class="k-button">Take it down</button></div>'
 const dialog=notice(box,'Remove notice')
 box.querySelector('button').onclick=()=>dialog.close()
 box.querySelector('button:last-child').onclick=()=>{
 const next=posts.filter(p=>p.id!==location.hash.slice(6))
 dialog.close()
 if(save('third-posts',next)){posts=next;go('');news('Notice taken down.')}
 }
 }
})
