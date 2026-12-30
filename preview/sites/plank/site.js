const main=document.querySelector('main'), $=s=>document.querySelector(s)
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const path=(d,w=1.6,fill='none',stroke='currentColor')=>`<path d="${d}" stroke="${stroke}" fill="${fill}" stroke-width="${w}"/>`
const blue='#104896',dark='#083577',gold='#ffdb55',ice='#a6d8ff'
let serial=0
function drawing({girth=180,height=2.4,roof='Gable',swing=true,windowType='Square'}={},notes=true){
let seed=73, rand=()=> (seed=seed*16807%2147483647)/2147483647
const id='shade'+serial++,hatch='url(#'+id+')'
const foliage=(x,y,r,sy)=> {
 let a='',n=35
 for(let i=0;i<n;i++){
 const t=i*2*Math.PI/n,R=r*(.85+rand()*.22),u=Math.cos(t),v=Math.sin(t)
 a+=(i?'Q'+[(R+13)*u+v*10,(R+13)*v-u*10]+' ':'M')+[R*u,R*v]
 }
 return `<g transform="translate(${x} ${y}) scale(1 ${sy})">${path(a+'Z',1.45,blue,ice)}${repeat(58,()=>{let t=rand()*6.28,R=rand()*r*.96;return path('M'+[Math.cos(t)*R,Math.sin(t)*R]+'q4 -9 9 -5q3 -8 8 -6',1.1,'none',ice)})}</g>`
}
const board=(x,y,X,Y,b=9,c=blue)=>`<g transform="translate(${x} ${y}) rotate(${Math.atan2(Y-y,X-x)*180/Math.PI})">${path('M0 0h'+Math.hypot(X-x,Y-y)+'v'+b+'H0Z',1.8,c)}${path('M4 3q18 1 30 0M'+(Math.hypot(X-x,Y-y)*.55)+' '+(b-3)+'l'+Math.hypot(X-x,Y-y)*.35+' -1',.8)}</g>`
const rail=(x,y,length,slope,n)=>`<g transform="translate(${x} ${y}) skewY(${slope})">${repeat(n+1,i=>board(length*i/n+5,0,length*i/n+5,66,i===0||i===n?11:6))}${board(-8,2,length+9,2,9)}${board(-4,53,length+3,53,6)}</g>`
const windowPane=(x,y,w,h,s)=>`<g transform="translate(${x} ${y}) skewY(${s})">${path('M0 0h'+w+'v'+h+'H0Z',3,dark)}${path(`M5 5H${w-5}V${h-5}H5ZM${w/2} 5V${h-5}M5 ${h/2}H${w-5}`,2)}${path('M10 20l8 -9m-8 17l13 -16M'+(w-13)+' '+(h-22)+'l-10 11',1.2)}${board(-5,h,w+6,h,6)}</g>`
const lift=(height-2.4)*30,scale=.65+girth/515
const label=(x,y,t,a=0)=>`<text class="pencil" font-size="30" transform="translate(${x} ${y}) rotate(${a})" text-anchor="middle">${t}</text>`
const round=`<circle cx="283" cy="234" r="20" fill="${dark}" stroke="currentColor" stroke-width="3"/><circle cx="283" cy="234" r="15" fill="none" stroke="currentColor" stroke-width="2"/>${path('M268 234h30M283 219v30',2)}`
return `<svg class="plan" viewBox="0 0 760 710" role="img" aria-label="Chalk drawing of a wooden treehouse with a ${roof.toLowerCase()} roof and a ladder" xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round">
<defs><pattern id="${id}" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5L5 0" stroke="#b6e7ff" stroke-width="1"/></pattern></defs>
<g opacity=".65" class="guide"><path stroke-dasharray="9 6" d="M84 420H686M292 48V650M107 143H582M514 80V641M70 639H710"/><path d="M75 140h18m-9 -9v18M671 141h18m-9 -9v18M76 639h16m-8 -8v16M672 639h16m-8 -8v16"/></g>
${path('M108 644q200 -15 481 -4l-182 13 -194 -3Z',.8,hatch,ice)}
${repeat(70,()=>{let x=102+rand()*510,y=634+rand()*26;return path('M'+[x,y]+'l'+[rand()*42,rand()*-3],.85,'none',ice)})}
${repeat(24,()=>{let x=88+rand()*540;return path('M'+[x,635+rand()*10]+'q-2 -10 -7 -14q7 3 9 12l3 -17l1 16l8 -9',1.1)})}
<g transform="translate(0 ${-lift})">
${[[453,130,105,.74],[560,148,97,.75],[620,216,86,.77],[557,244,75,.88],[385,111,85,.7],[167,253,85,.73],[108,301,61,.74],[197,327,92,.68],[476,205,114,.84]].map(p=>foliage(...p)).join('')}
${path('M360 410Q343 320 202 296L130 253L181 270L158 226L202 273Q276 289 314 283L380 236Q450 204 425 94L450 136L476 73L464 149L502 129L546 85L522 126L581 119L504 145L461 184L445 258Q532 268 582 205L604 151L600 192L661 174L599 213L563 255L653 237Q611 259 550 271Q452 287 424 424Z',2.4,blue)}
${path('M418 312Q489 253 548 264L620 247M441 259Q422 232 454 168L503 136M431 247Q449 207 450 153L439 128M469 248Q544 239 569 210M553 251L590 208L635 186M184 277L255 299',1.2)}
${repeat(9,i=>path('M'+[435+i*3,310-i*4]+'Q500 '+(260+i)+' 545 '+(257+i),.8))}
${swing?`<g class="swing">${path('M590 264l-2 303M595 263l-3 305M640 244l4 319M645 244l4 321',1.8)}${repeat(4,i=>path('M587 '+(259+i*4)+'l12 -3M636 '+(240+i*4)+'l12 -3',2))}${path('M572 563L646 556L663 564L586 573Z M572 563v8l15 9 76 -8v-8M586 573v7',2.3,blue)}${path('M592 551l-10 15m10 -15l8 14m46 -15l-8 12m8 -12l9 12',2)}</g>`:''}
<g transform="translate(382 420) scale(${scale} ${1+lift/220}) translate(-382 -420)">
${path('M321 392Q357 520 316 603Q309 616 249 643L315 636L296 655L359 636L392 650L423 639L489 650L459 631L528 636Q467 614 449 589Q409 529 447 386Z',2.5,blue)}
${repeat(26,i=>{let x=330+i*4.25;return path(`M${x} ${407+rand()*38}q${15-i} 45 ${10-i*.65} 77t${(i-12)*1.6} ${68+rand()*24}l${(i-12)*3} ${rand()*15+7}`,rand()+.55,'none',i%3?ice:'currentColor')})}
${path('M367 567q-18 -22 0 -43q19 22 0 43Zm0 -11q-7 -10 0 -21q8 10 0 21M412 495q-20 48 7 98l26 26M353 583q-6 26 -28 39',1.7,blue)}
</g>
${board(170,398,359,541,16)}${board(405,545,549,385,16)}${board(200,418,360,538,6,dark)}${board(413,550,544,406,6,dark)}
${path('M134 383L306 350L561 378L368 442Z',2.6,blue)}
${path(roof==='Gable'?'M203 381V250L288 151L384 259V413Z':'M203 381V218L384 265V413Z',2.4,blue)}
${repeat(15,i=>{let x=208+i*12;return path(`M${x} ${roof==='Gable'?166+Math.abs(x-288)*1.09:221+i*3}V${381+i*2}m-4 -12v-${25+rand()*65}`,1.05)})}
${path('M384 258L509 234V384L384 413Z',2,dark)}
${repeat(12,i=>path(`M384 ${268+i*12}l125 -28m-27 10l-56 12`,1.15))}
${board(213,246,213,384)}${board(385,256,385,411,12)}${board(511,235,511,380)}
${windowType==='Round'?'<g transform="translate(-22 78) scale(1 1)">'+round+'</g>':windowPane(231,282,60,62,9)}
${windowPane(418,286,61,57,-12)}
${path('M311 400V283L365 291V410Z',2.4,dark)}
${repeat(6,i=>path('M'+[315+i*9,288+i*1.25]+'v111',1.2))}
<circle cx="351" cy="349" r="3.8" fill="${gold}"/>
${path(roof==='Gable'?'M288 135V63':'M288 231V63',3)}${path('M290 66Q311 53 335 66T380 61L362 81L376 93Q353 104 330 95T290 99Z',2,gold,gold)}
${roof==='Gable'?`${round}${path('M181 258L286 134L431 114L536 232L395 266L286 154Z',2.7,blue)}
${path('M286 134L431 114L536 232L395 266Z',2,hatch)}
${repeat(9,i=>path(`M${286+i*12.1} ${134+i*14.65}l${145-i*.46} -${20+i*1.55}`,2))}
${repeat(8,i=>repeat(5,j=>path('M'+[296+i*12+(i%2)*12+j*26,133+i*14.6-(j*4.7)-(i%2)*2]+'l12 13',1.35)))}
${board(176,254,287,127,13)}${board(291,126,405,262,14)}${board(398,257,539,224,12)}`:
`${path('M180 206L321 168L527 218L389 268Z',2,blue)}${repeat(13,i=>path('M'+[185+i*16,208+i*4.7]+'l136 -'+(39+i*.85),1.4))}${board(176,206,397,268,14)}${board(394,267,531,217,12)}`}
${rail(142,321,123,10,6)}${rail(342,357,28,10,2)}${rail(370,361,187,-14,9)}
${board(134,386,370,427,17)}${board(370,427,565,378,17)}
${repeat(12,i=>board(264-i*7.4,422+i*(18+lift/12),325-i*7.4,433+i*(18+lift/12),7))}
${board(268,398,166,642+lift,12)}${board(333,410,230,654+lift,12)}
</g>
${notes?`<g class="guide"><path d="M60 ${400-lift}H137M60 640h86M78 ${384-lift}V654M67 ${411-lift}l22 -22M67 651l22 -22M163 678H568M179 661v32M553 661v32M169 688l20 -20M543 688l20 -20"/></g>${label(45,528,height+' m',-90)}${label(366,704,'3.6 m')}`:''}
${path('M90 157q14 -6 24 5q2 -15 22 -20M142 116q10 -3 17 6q4 -11 17 -12M61 196q9 -4 15 3q3 -10 13 -12',2.3)}
</svg>`
}
const plane=`<svg class="plane" viewBox="0 0 390 140" fill="none" aria-hidden="true"><path d="M-8 115C94 145 208 35 146 45C91 54 166 169 293 50" stroke="#c3e5ff" stroke-dasharray="8 8" stroke-width="2"/><g stroke="currentColor" stroke-linejoin="round" stroke-width="2.6"><path d="M266 33L374 9L324 87L308 58L288 74L291 48Z M291 48L374 9L308 58M288 74L300 53L374 9"/><path d="M292 51l3 2m-4 4l3 1m-4 4l2 1"/></g></svg>`
const pencil=`<svg width="29" height="29" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M3 29L6 19L23 2Q26 1 30 8L13 25ZM6 19Q11 19 13 25M20 5l7 6M10 21L23 8M4 26l3 2"/></svg>`
const home=()=>`<section class="hero"><div class="intro"><h1 class="k-title">Treehouses<br>for <span>schools.</span></h1><p class="k-lead">We’re a volunteer club that builds treehouses with school communities, one weekend at a time.</p><a href="#design" class="k-button start">${pencil}Try a design</a></div><a href="#design" aria-label="Design your own treehouse" class="feature">${drawing()}</a>${plane}</section>`
const builds=[
['The Lookout','Willowbank Primary','The school wanted a place to watch the playing field. A wide porch faces the finish line so pupils can call the races on sports day.',{}],
['The Bird Hide','Orchard Lane School','The round window faces a row of feeders. Children keep a pencil tally of finches and sparrows on a chalkboard inside.',{height:1.8,windowType:'Round',swing:false,girth:260}],
['The Reading Room','Millbrook Primary','The library club asked for a quiet place for paired reading. The long wall holds a bench with two book bins tucked underneath.',{height:1.5,roof:'Lean-to',girth:125,swing:false}]]
const link=(i)=>'#builds/'+['lookout','hide','reading'][i]
const gallery=()=>`<h1 class="k-title">Finished builds</h1><div class="gallery">${builds.map(([name,school,,config],i)=>`<a class="k-card" href="${link(i)}">${drawing(config,false)}<h2 class="k-title">${name}</h2><p>${school}</p></a>`).join('')}</div>`
const project=i=>{const [name,school,story,config]=builds[i];return `<section class="split">${drawing(config)}<div><h1 class="k-title">${name}</h1><h3 class="k-title">${school}</h3><p>${story}</p><div class="k-row"><a href="#design" id="use" class="k-button">Try this design</a><a class="k-button k-second" href="#builds">All builds</a></div></div></section>`}
const read=(k,d)=>JSON.parse(localStorage.getItem(k)||'null')||d
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v))
const defaults={height:2.4,girth:180,roof:'Gable',swing:true,windowType:'Square'}
const choices=(key,title,options,current)=>`<fieldset class="k-choice"><legend>${title}</legend><div>${options.map(x=>`<label><input type="radio" name="${key}" value="${x}" ${x===current?'checked':''}>${x}</label>`).join('')}</div></fieldset>`
function studio(){
const d=read('plank-design',defaults)
return `<section class="studio"><div><h1 class="k-title">Design studio</h1><form class="k-stack" id="design-form" novalidate><div class="fields"><label class="k-field">Trunk girth (cm)<input name="girth" type="number" required min="50" max="400" value="${d.girth}"></label><label class="k-field">First branch (m)<input name="height" type="number" required min="1" max="4" step=".1" value="${d.height}"></label></div><p>Measure around the trunk at chest height (50–400 cm) and from the ground to the first branch (1–4 m).</p>${choices('roof','Roof',['Gable','Lean-to'],d.roof)}${choices('windowType','Front window',['Square','Round'],d.windowType)}<label class="k-switch"><input type="checkbox" name="swing" role="switch" ${d.swing?'checked':''}>Rope swing</label><button class="k-button">Download sketch</button></form></div><div class="preview"><div id="drawing">${drawing(d)}</div><p>Saved in this browser. This sketch places the deck at the first branch. A professional must assess the tree and design the supports.</p></div></section>`
}
const days={
Saturday:[['9 am','Meet at the school gate','Sign in, meet the site lead and walk the work zones. Pick a ground crew job or help at the lunch table.'],['10 am','Sort the timber','Match the marked boards to the drawing. The building crew handles the platform and all work at height.'],['1 pm','Put up the walls','After a shared lunch, volunteers sand the bench boards while the builders fit the wall panels.']],
Sunday:[['9 am','Weatherproof the cabin','The roof goes on. At ground level, paint the school sign and seal the outdoor furniture.'],['Noon','Make it feel like home','Pack the book box, finish the sign and help the teachers organise supplies.'],['3 pm','Walk the site','Collect tools and clear offcuts. The school keeps the treehouse closed until an independent inspection and approval.']]}
const schedule=day=>days[day].map(([time,title,desc])=>`<article><b>${time}</b><div><h3 class="k-title">${title}</h3><p>${desc}</p></div></article>`).join('')
const weekend=()=>`<section class="weekend"><div><h1 class="k-title">Build weekend</h1><p>New to building? There’s a job for you. Bring sturdy shoes, water and a packed lunch. We supply tools and safety gear.</p>${choices('day','Choose a day',Object.keys(days),'Saturday')}${plane}</div><div id="schedule">${schedule('Saturday')}</div></section>`
const school=()=>`<h1 class="k-title">Nominate a school</h1><section class="application"><form id="school-form" class="k-stack" novalidate>${[['school','School name'],['town','Town or city'],['email','Your email']].map(([key,label])=>`<label class="k-field">${label}<input required name="${key}" maxlength="100" type="${key==='email'?'email':'text'}"></label>`).join('')}<label class="k-field">How would pupils use the treehouse?<textarea maxlength="900" rows="4" required name="idea"></textarea></label></form><article class="k-card"><h2 class="k-title">To the Plank club,</h2><p id="letter"></p><button class="k-button" form="school">Download nomination</button><p>Your draft stays in this browser. Share the downloaded letter with your school’s club organiser to put your school forward.</p></article></section>`
function download(name,content,type){
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
routes(route=>{
const idx=builds.findIndex((_,i)=>link(i)==='#'+route)
main.className=route?'inside':''
main.innerHTML=idx>=0?project(idx):({builds:gallery,design:studio,weekend,school}[route]||home)()
document.querySelectorAll('nav a').forEach(a=>{a.removeAttribute('aria-current');if(a.hash==='#'+route.split('/')[0])a.setAttribute('aria-current','page')})
if(idx>=0)$('#use').onclick=()=>save('plank-design',{...defaults,...builds[idx][3]})
if(route==='weekend')main.onchange=e=>$('#schedule').innerHTML=schedule(e.target.value)
else main.onchange=null
if(route==='design'){
const f=$('#design-form')
f.oninput=()=>{
if(!f.checkValidity())return
const d=Object.fromEntries(new FormData(f));d.swing=f.elements.swing.checked;save('plank-design',d);$('#drawing').innerHTML=drawing(d)
}
f.onsubmit=e=>{e.preventDefault()
if(!f.checkValidity()){
const field=f.querySelector(':invalid')
field.focus()
return notice(field.name==='girth'?'Enter a trunk girth from 50 to 400 cm.':'Enter a branch height from 1 to 4 m, rounded to one decimal place.','Check your measurements')
}
const svg=$('#drawing svg').cloneNode(true);svg.setAttribute('width','1140');svg.setAttribute('height','1065');svg.insertAdjacentHTML('afterbegin','<rect width="760" height="710" fill="#104896"/><text x="15" y="36" font-size="20" fill="#ffdb55">Trunk girth '+f.elements.girth.value+' cm</text>');svg.style.color='#f1f8eb';svg.querySelectorAll('text').forEach(t=>t.setAttribute('fill',gold));svg.querySelector('.guide').parentElement.insertAdjacentHTML('afterbegin','<style>.guide{fill:none;stroke:#9ad6ff;opacity:.65}</style>');download('Plank.svg',svg.outerHTML,'image/svg+xml')}
}
if(route==='school'){
const f=$('#school-form')
for(const [k,v] of Object.entries(read('plank-school',{})))f.elements[k].value=v
f.oninput=()=>{const d=Object.fromEntries(new FormData(f));save('plank-school',d);$('#letter').textContent=`I’d like to nominate ${d.school||'our school'} in ${d.town||'our town'} for a treehouse.\n\n${d.idea||'Our plans for the treehouse will go here.'}\n\nYou can reach me at ${d.email||'my email address'}.`}
f.oninput();f.onsubmit=e=>{e.preventDefault()
const field=Array.from(f.elements).find(el=>el.required&&(!el.value.trim()||!el.validity.valid))
if(field){field.focus();return notice(field.name==='email'?'Enter a valid email address.':'Please fill in the highlighted field before downloading your letter.','Check your nomination')}
download('Plank nomination.txt','To the Plank club,\n\n'+$('#letter').textContent,'text/plain')}
}
return {title:'Plank · '+$('h1').innerText.replace('\n',' '),focus:$('h1')}
})
