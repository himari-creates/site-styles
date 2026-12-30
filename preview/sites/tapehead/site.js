const main=document.querySelector('main'), $=s=>document.querySelector(s)
const pages=['diagnose','prices','track','shop'], names=['Diagnose','Repair prices','Track repair','Shop'], captions=['Find the fault','See what it costs','Follow your machine','Buy restored gear']
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const circle=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`
const lines=(x,y,w,h,n)=>repeat(n,i=>`<path d="M${x} ${y+i*h}h${w}"/>`)
const reel=x=>`<g transform="translate(${x} 77)">${circle(0,0,20)}${circle(0,0,16)}${circle(0,0,11)}${repeat(6,i=>`<path transform="rotate(${60*i})" d="M-2 -11v4h4v-4"/>`)}</g>`
const cassette=`<g transform="translate(3 -3) rotate(-10 110 80) skewX(-3)">
<rect x="20" y="25" width="180" height="114" rx="6"/><path d="M21 136l6 7q2 3 7 3h165q8 0 8-8V39l-8-12M200 139l5 4"/>
<rect x="30" y="35" width="160" height="70" rx="8"/><path d="M31 55h158M31 99h158M55 35v20M61 42h114M61 49h105M37 51l5-12h3l5 12m-11-4h9"/>
<rect x="45" y="56" width="130" height="42" rx="21"/>${reel(67)}${reel(153)}
<rect x="91" y="68" width="38" height="18" rx="3"/><path d="M103 68q4 9 0 18M121 68q-3 9 0 18"/>${repeat(9,i=>`<path d="M${94+i*4} 90v${i%2?2:4}"/>`)}
<path d="M48 139l8-28h108l8 28M52 139l7-25h102l7 25M88 127h8v6h-8zM124 127h8v6h-8z"/>
${circle(72,130,5)}${circle(148,130,5)}${circle(110,120,3)}${[26,194].map(x=>circle(x,31,2)+circle(x,133,2)).join('')}
${lines(26,111,20,4,4)}${lines(174,111,20,4,4)}</g>`
const toolsArt=`<g transform="rotate(44 110 80)">
<path d="M98 67l-2 72a14 14 0 0 0 28 0l-2-72c18-10 24-39 1-54v29l-13 8-13-8V13c-23 15-17 44 1 54z"/>
<path d="M104 72h12l1 48h-14zM88 35q-1 18 13 24M129 47q-2 8-10 12"/>${circle(110,139,8)}</g>
<g transform="rotate(-44 110 80)" fill="#28180e"><path d="M105 86V39l-3-11 3-22h10l3 22-3 11v47z"/><path d="M94 83h32v8l-5 4q0 6 7 12v35q-2 15-18 15t-18-15v-35q7-6 7-12l-5-4z"/>
<path d="M95 89h30M99 96h22M110 39v43M107 29h6"/>${repeat(3,i=>`<rect x="${98+i*10}" y="107" width="4" height="39" rx="2"/>`)}</g>`
const parcel=`<path d="M29 48l80-33 81 31v79l-80 34-81-35zM29 48l81 34 80-36M110 82v77M58 36l82 32v33l5-5 5 2 5-6 5 2V59L80 27M70 31l80 32M33 55l72 30M115 85l20-9M114 151l71-30"/>
<g transform="matrix(1 .42 0 1 42 69)"><rect width="47" height="34" rx="1"/>${lines(5,6,35,4,3)}${repeat(12,i=>`<path d="M${6+i*3} 19v10" stroke-width="${i%3?1:3}"/>`)}</g>
<path d="M43 119l18 8M43 114l11 5M166 103l18-8v18l-18 8zM173 100v18M100 73l-64-26 73-29"/>`
const radio=`<rect x="20" y="49" width="180" height="99" rx="6"/><rect x="25" y="54" width="170" height="88" rx="3"/>
<path d="M43 48V29q0-5 6-5h122q6 0 6 5v19h-7V31H50v17zM67 24L163 5l1 3-80 16M62 49v-6h40v6M148 49v-6h14v6M127 54v88"/>
${circle(76,98,39)}${circle(76,98,35)}${repeat(23,i=>{let a=Math.sqrt(34**2-((i-11)*3)**2);return lines(76-a,65+3*i,2*a,0,1)})}
<rect x="134" y="61" width="54" height="22" rx="1"/>${repeat(13,i=>`<path d="M${137+i*4} 64v${i%3?5:9}"/>`)}<path d="M135 77h52M165 62v20"/>${[146,176].map(x=>circle(x,105,12)+circle(x,105,9)+`<path d="M${x} 105l4-7"/>`).join('')}${lines(136,126,50,4,3)}<path d="M34 148v4h22v-4M164 148v4h22v-4"/>`
const art=content=>`<svg class="art" aria-hidden="true" viewBox="0 0 220 170" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`
const images=[cassette,toolsArt,parcel,radio]
const get=(k,d='')=>JSON.parse(localStorage.getItem('th-'+k)??'null')??d
const save=(k,v)=>localStorage.setItem('th-'+k,JSON.stringify(v))
let selected=get('station',0), audio
function clickSound(){
 if(!get('sound',false))return
 audio??=new AudioContext()
 const o=audio.createOscillator(),g=audio.createGain()
 o.type='triangle';o.frequency.value=510;o.frequency.exponentialRampToValueAtTime(80,audio.currentTime+.05)
 g.gain.value=.22;g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.07)
 o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+.08)
}
function meter(side){return `<svg viewBox="0 0 200 110" aria-hidden="true"><path d="M18 52Q100 0 182 52" stroke="#302318" fill="none" stroke-width="3"/><path d="M135 31Q160 37 182 52" stroke="#be3217" fill="none" stroke-width="4"/>
${repeat(41,i=>`<path transform="rotate(${(i-20)*1.63} 100 177)" d="M100 26v${i%4?6:12}" stroke="${i>26?'#af3019':'#292019'}" stroke-width="${i%4?1:2}"/>`)}
${['−20','10','7','5','3','2','1','0','1','2','3'].map((n,i)=>`<text transform="rotate(${(i-5)*6.36} 100 177)" x="100" y="22" fill="${i>=7?'#a11d09':'#28190a'}">${n}</text>`).join('')}
<text x="100" y="76" style="font-size:19px">VU</text><text x="23" y="94">${side}</text>
<path class="arm" d="M98 120L100 27L102 120Z"/><path d="M76 112a25 20 0 0 1 48 0" fill="#251f17"/></svg>`}
function home(){
 main.innerHTML=`<section class="k-card dial"><nav class="stations">${names.map((n,i)=>`<a href="#${pages[i]}">${art(images[i])}<h2 class="k-title">${n}</h2><span>${captions[i]}</span></a>`).join('')}</nav>
<div class="scale"><span>FM</span><div class="band">${repeat(11,i=>`<b style="left:${10*i}%">${88+i*2}</b>`)}<i class="pointer"></i></div><span>MHz</span></div></section>
<section class="console"><div class="meters">${meter('L')}${meter('R')}</div>
<div class="keys">${['Diagnose','Prices','Track','Shop'].map((n,i)=>`<a class="k-button k-second" href="#${pages[i]}">${n}</a>`).join('')}</div>
<div class="wheel"><div class="knurl"><div class="turned"><i></i></div></div><button data-object aria-label="Open tuned station"></button></div></section>`
 const wheel=$('.knurl')
 function tune(i,input){
 if(selected!==i)clickSound()
 selected=i;save('station',i)
 input.setAttribute('aria-valuetext',names[i])
 $('.pointer').style.left=(12.5+i*25)+'%'
 $('.turned i').style.rotate=(i*65-97.5)+'deg'
 $('.wheel button').ariaLabel='Open '+names[i]
 document.querySelectorAll('.keys a').forEach((a,j)=>a.classList.toggle('k-second',i!==j))
 document.querySelectorAll('.arm').forEach((a,j)=>a.style.rotate=(-25+i*13+j*8)+'deg')
 }
 const input=adjust(wheel,'Tune station',tune,{max:3,value:selected,at:(x,y)=>Math.max(0,Math.min(1,.5+Math.atan2(x-.5,.5-y)/3.7))})
 input.onkeydown=e=>{if(e.key==='Enter')go(pages[selected])}
 $('.wheel button').onclick=()=>go(pages[selected])
 document.querySelectorAll('.keys a,.stations a').forEach((a,i)=>{a.onmouseenter=()=>{input.value=i%4;tune(i%4,input)}})
}
const faults=[
['No power','A failed switch or power supply can leave the whole machine dark.','Power supply repair',65,120],
['Crackly volume','Oxidised contacts inside the volume control can make it crackle.','Control cleaning',30,50],
['One side is silent','A dirty output socket or worn contact may be cutting out one channel.','Audio path repair',45,85],
['Loud hum','Ageing filter capacitors can let mains hum through.','Filter capacitor replacement',60,110],
['Tape won’t move','The motor belt may have stretched or snapped.','Drive belt replacement',45,75],
['Speed wavers','A glazed pinch roller or loose belt can cause uneven speed.','Speed and roller service',55,95],
['Eats tapes','The take-up reel may be slipping. Stop playing tapes until it’s checked.','Take-up drive repair',65,105],
['Muffled playback','Dirt on the head or poor alignment can dull high notes.','Head clean and alignment',35,60],
['Poor reception','A broken aerial connection can weaken the signal.','Aerial repair',35,65],
['Dial won’t move','The cord behind the tuning pointer may have slipped.','Dial restringing',45,80],
['Stations drift','The tuner may need realignment or new capacitors.','Tuner alignment',55,95],
['Speaker rattles','A loose mount or torn cone can buzz on bass notes.','Speaker repair',40,75]]
const range=f=>'£'+f[3]+'–£'+f[4]
const typeChoice=()=>`<fieldset class="k-choice"><legend>Machine type</legend><div>${['Cassette deck','Radio'].map((n,i)=>`<label><input type="radio" name="type" value="${i}" ${get('type',0)==i?'checked':''}>${n}</label>`).join('')}</div></fieldset>`
const visible=()=>faults.filter((f,i)=>i<4||Math.floor(i/4)==1+get('type',0))
const link=(i,text)=>`<a class="k-button" href="#${pages[i]}">${text}</a>`
function service(prices){
 const list=visible(),key='checks'+get('type',0)
 main.innerHTML=`<section class="room"><div class="spread"><h2 class="k-title">${prices?'Repair prices':'What’s going wrong?'}</h2>${typeChoice()}</div>
 ${prices?`<p>Parts and labour are included. A bench check costs £25, credited towards the repair if you go ahead.</p><div class="k-card prices"><table><thead><tr><th>Symptom</th><th>Bench work</th><th>Estimate</th></tr></thead><tbody>${list.map(f=>`<tr><td><b>${f[0]}</b></td><td>${f[2]}</td><td>${range(f)}</td></tr>`).join('')}</tbody></table></div>${link(0,'Check my symptoms')}`:
 `<div class="split"><div class="k-stack"><fieldset class="k-choice symptoms"><legend>Tick everything that fits.</legend><div>${list.map((f,i)=>`<label><input type="checkbox" value="${i}" ${get(key,[]).includes(i)?'checked':''}>${f[0]}</label>`).join('')}</div></fieldset><button class="k-button" id="viewReport">View fault report</button><p>Your choices stay in this browser.</p><button class="k-button k-second" id="clear">Clear symptoms</button></div><aside aria-live="polite" class="k-card k-stack report"></aside></div>`}</section>`
 document.querySelectorAll('[name=type]').forEach(el=>el.onchange=()=>{save('type',+el.value);service(prices);$('[name=type]:checked').focus()})
 if(prices)return
 function report(){
 const ids=Array.from(document.querySelectorAll('.symptoms input:checked'),e=>+e.value);save(key,ids)
 const rows=ids.map(i=>list[i])
 $('.report').innerHTML=rows.length?`<h3 class="k-title">Likely causes</h3>${rows.map(f=>`<div><b>${f[2]} · ${range(f)}</b><p>${f[1]}</p></div>`).join('')}<h3 class="k-title">Estimate £${Math.max(...rows.map(f=>f[3]))}–£${rows.reduce((a,f)=>a+f[4],0)}</h3><p>${rows.length>1?'One repair may solve several symptoms. The upper figure covers separate repairs. ':''}A bench check confirms the fault.</p>${link(1,'Compare prices')}`:`<h3 class="k-title">Fault report</h3><p>Choose a symptom to see likely causes and an estimate for parts and labour.</p>${link(1,'See repair prices')}`
 }
 $('#viewReport').onclick=()=>{const result=$('.report');result.tabIndex=-1;result.focus();result.scrollIntoView({block:'start'})}
 $('.symptoms').onchange=report;$('#clear').onclick=()=>{document.querySelectorAll('.symptoms input').forEach(c=>c.checked=false);report()};report()
}
const tickets={'TH-482':['Pioneer CT-F650','The take-up reel stops during playback.','The idler tyre has hardened. The motor is fine.','We fitted a new tyre and cleaned the tape path.'],'TH-731':['Roberts R200','Static when turning the volume knob.','The volume control needs cleaning. Estimate £35.'],'TH-596':['Sony TC-K55','The tape runs slow.','We found a stretched belt.','We fitted a belt and set the speed.','Both sides of a test tape played at the right speed.','Ready for collection. Total due £65.']}
function track(){
 main.innerHTML=`<section class="room"><h2 class="k-title">Track a repair</h2><div class="split"><form class="k-stack" novalidate><label class="k-field">Repair ticket<input id="ticket" placeholder="TH-482" maxlength="25"></label><button class="k-button">Find repair</button><p>This offline workshop has sample tickets only. Your last search stays in this browser.</p><div class="k-row">${Object.keys(tickets).map(t=>`<button type="button" class="k-button k-second">${t}</button>`).join('')}</div></form><article class="k-card k-stack" aria-live="polite"></article></div></section>`
 const field=$('#ticket');field.value=get('ticket')
 function find(){
 const t=field.value.toUpperCase().trim(),row=tickets[t]
 const out=$('article')
 out.innerHTML='<h3 class="k-title">Bench notes</h3><p>Enter a ticket or choose a sample to see the repair history.</p>'
 if(!row)return false
 out.innerHTML=`<h3 class="k-title">${row[0]}</h3>${row.slice(1).map((v,i)=>`<div><b>${['Checked in','Diagnosis','Repair','Playback test','Collection'][i]}</b><p>${v}</p></div>`).join('')}`;return true
 }
 find();field.oninput=()=>save('ticket',field.value)
 $('form').onsubmit=e=>{e.preventDefault();if(!find())notice('Enter a complete ticket code such as TH-482.')}
 document.querySelectorAll('form button[type=button]').forEach(b=>b.onclick=()=>{save('ticket',field.value=b.textContent);find()})
}
const deck=`<path d="M6 51l21-21h178l10 21v86H6zM6 51h209M16 137v6h20v-6M179 137v6h20v-6"/>
<rect x="16" y="61" width="86" height="52" rx="2"/><rect x="26" y="70" width="65" height="32" rx="3"/>
${circle(42,86,9)}${circle(75,86,9)}${circle(42,86,4)}${circle(75,86,4)}
${repeat(6,i=>`<rect x="${17+i*14}" y="118" width="12" height="10"/>`)}
${repeat(2,i=>`<g transform="translate(${112+47*i} 61)"><rect width="43" height="29"/><path d="M5 12q16-9 33 0M21 27L${10+17*i} 10"/></g>`)}
${circle(184,113,15)}${circle(184,113,12)}${circle(121,116,8)}${circle(145,116,8)}
<path d="M184 113l6-7M113 99h41M47 36h125M42 41h133M37 46h141"/>`
const stock=[['Pioneer CT-F650',245,'Cassette deck','New belts and idler tyre. A faint scratch runs along the top cover.'],['Roberts R200',95,'Radio','Volume control cleaned and battery clip replaced. Red leather with worn corners.'],['Yamaha KX-300',155,'Cassette deck','New pinch roller and calibrated playback speed. Black finish, clean fascia.'],['Sony ICF-7600D',125,'Radio','New aerial and battery contacts. Includes the original carry case.'],['Technics RS-BX501',185,'Cassette deck','Transport rebuilt and heads aligned. Light marks on the cassette door.'],['Panasonic RF-2200',210,'Radio','Band switches cleaned and dial restrung. Original strap included.']]
function shop(i){
 const [name,price,type,notes]=stock[i],order=get('order'+i)
 main.innerHTML=`<section class="room"><h2 class="k-title">Restored gear</h2><div class="split"><div class="k-stack shoplist">${stock.map(([n,p],j)=>`<a class="k-button ${i===j?'':'k-second'}" href="#shop/${j}" ${i===j?'aria-current="true"':''}>${n}<span>£${p}</span></a>`).join('')}</div><article class="k-card k-stack product">${art(type==='Radio'?radio:deck)}<h3 class="k-title">${name} · £${price}</h3><p>${type}. ${notes}</p>${order?`<p>Pickup order saved on this device. No payment taken or order sent.</p><button class="k-button k-second">Cancel local order</button>`:`<button class="k-button">Buy for £${price}</button>`}</article></div></section>`
 $('.product button').onclick=()=>{
 if(order){save('order'+i,null);shop(i);news('Local order cancelled');return}
 const form=document.createElement('form');form.className='k-stack';form.noValidate=true
 form.innerHTML=`<h3 class="k-title">${name}</h3><p>Workshop pickup · £${price} due on collection. This offline checkout saves your order in this browser only. No payment or reservation is sent.</p><label class="k-field">Pickup name<input maxlength="60"></label><button class="k-button">Save pickup order</button>`
 const box=notice(form,'Pickup checkout'),field=form.querySelector('input');field.value=get('pickup');field.oninput=()=>save('pickup',field.value)
 form.onsubmit=e=>{e.preventDefault();if(!field.value.trim())return notice('Enter a name for collection.');save('order'+i,field.value);box.close();shop(i);news('Pickup order saved locally')}
 }
}
document.body.insertAdjacentHTML('afterbegin','<i class="screw"></i>'.repeat(4)+'<header></header>')
document.addEventListener('click',e=>{if(e.target.closest('button,a,input'))clickSound()})
const go=routes(hash=>{
 const [page,id]=hash.split('/'),i=pages.indexOf(page)
 if(i>=0)save('station',selected=i)
 $('header').className=i<0?'':'inner'
 $('header').innerHTML=`<a class="brand ink" href="#" data-home><h1 class="k-title">Tapehead</h1>${i<0?'<span>Cassette deck & radio repair</span>':''}</a>${i<0?'<div class="speaker"></div>':`<nav class="k-menu">${['Diagnose','Prices','Track','Shop'].map((n,j)=>`<a class="k-button k-second" href="#${pages[j]}" ${i===j?'aria-current="page"':''}>${n}</a>`).join('')}</nav>`}<label class="k-switch"><input role="switch" type="checkbox" ${get('sound',false)?'checked':''}>Sound</label>`
 $('.k-switch input').onchange=e=>{save('sound',e.target.checked);if(e.target.checked)clickSound()}
 if(i<0)home();else if(i<2)service(i===1);else if(i===2)track();else shop(stock[+id]?+id:0)
 return {title:'Tapehead · '+(names[i]||'Cassette deck & radio repair'),focus:main}
})
