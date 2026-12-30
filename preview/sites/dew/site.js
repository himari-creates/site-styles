const scents=[
 ['Forest Mist','Yakushima, Japan',1,'#75c6a4','#1a6b52','Cedar, moss and fern','We caught the mist dripping from cedar branches along the Shiratani Unsuikyo trail. The scent opens with crushed fern and settles into the soft, woody smell of damp bark.'],
 ['Sea Drizzle','Dingle, Ireland',2,'#76c4f1','#185687','Sea salt, kelp and wild grass','A fine drizzle blew in from the Atlantic at Slea Head, on the Dingle Peninsula. We collected it above the tide line. Salt and green grass give way to a cool mineral finish.'],
 ['Sun Shower','Amalfi, Italy',3,'#ffa582','#aa4526','Lemon leaf, neroli and warm stone','We set a glass bowl on a lemon terrace above Amalfi as the sun came through the rain. Bitter citrus leaves soften into orange blossom and a trace of sun-warmed stone.'],
 ['Night Storm','Kyoto, Japan',4,'#ae99e7','#5b4287','Violet, hinoki and dark earth','Thunder rolled over the hills east of Kyoto as we caught rain in a courtyard in Higashiyama. A sharp green opening fades to violet and wet cypress wood.'],
 ['Desert Rain','Tucson, Arizona',4,'#f4c254','#90601a','Creosote, sage and red clay','We collected the first monsoon rain of the evening at the foot of the Santa Catalina Mountains. The resinous smell of creosote lingers after the dry sage and clay fade.']
]
const weather=['All weather','Mist','Drizzle','Sun showers','Storms']
const cloud='M6 15a4 4 0 0 1 0-8 6 6 0 0 1 11.6 1A3.5 3.5 0 1 1 18 15Z'
function icon(i){
 const paths=['M12 2C10 6 5 11 5 15a7 7 0 0 0 14 0c0-4-5-9-7-13ZM8 15q0 3 3 4','M3 6h12M7 10h14M2 14h13M6 18h14',cloud+'M7 18l-1 2m6-2-1 2m6-2-1 2','M12 9a4 4 0 1 1 7 3M16 1v2m6 1-1 1m2 4h-1M10 4l1 1M5 17a3 3 0 0 1 0-6 5 5 0 0 1 9 0 3 3 0 1 1 1 6ZM7 20l-1 2m6-2-1 2',cloud.replace('18 15Z','18 15H16')+'M6 15h2m5-4-4 6h5l-4 6']
 return `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65"><path d="${paths[i]}"/></svg>`
}
function landscape(i){
 let seed=52+i,rand=()=> (seed=seed*16807%2147483647)/2147483647
 let art='',line=(d,w=.55,o=1)=>art+=`<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" opacity="${o}"/>`
 for(let j=0;j<3;j++){
 let y=0,d=''
 for(let x=0;x<=110;x+=2){
 y=24+j*6+Math.sin(x*.077+i*4+j*1.5)*(9-j*2)+Math.sin(x*.2+j)*2+rand()*2
 if(i===1||i===2)y=Math.min(y,32+j*3)
 d+=(x?'L':'M')+x+' '+y.toFixed(1)
 if(rand()>.2)line('M'+x+' '+y+'l-3 '+(rand()*5+1),.45,.6)
 }
 line(d,.85,.6+j*.2)
 }
 if(i===2||i===4)art+='<circle cx="62" cy="10" r="6" fill="currentColor" opacity=".8"/>'
 if(i===1||i===2){
 for(let j=0;j<60;j++)line('M'+rand()*105+' '+(36+rand()*10)+'h'+rand()*15,.6)
 for(let x of [27,40,48])line('M'+x+' '+(6+rand()*7)+'q3 -2 5 1q2 -4 6 -3',1.1)
 if(i===2)for(let x=3;x<33;x+=6)line('M'+x+' 32v-7l3 -2 3 2v7m-3 -5v2',1.3)
 }else if(i===4){
 for(let x of [18,83,94])line('M'+x+' 44v-'+(x==83?28:19)+'m0 10q-5 0-5 -4v-3m5 11q5 0 5-4v-4',2.6)
 }else{
 for(let j=0;j<23;j++){
 let x=rand()*110,h=6+rand()*28
 if(i===3&&x>36&&x<76)continue
 line('M'+x+' 45v-'+h,1)
 for(let k=2;k<h;k+=1.25)line('M'+(x-k*.18)+' '+(45-h+k+2)+'l'+(k*.18)+' -3 '+(k*.18)+' 3',1.4)
 }
 if(i===3){line('M55 43V5',1);for(let k=0;k<4;k++){let w=10+k*2;art+=`<path fill="currentColor" d="M55 ${10+k*7}q${w*.7} 6 ${w} 4l-4 4h-${w*2-8}l-4 -4q4 2 ${w} -4M48 ${17+k*7}h14v4H48Z"/>`}}
 }
 return art
}
let serial=0
function bottle(i,empty=false){
 const [name,,type,tint,dark]=scents[i],id='g'+serial+++'-',ref=x=>'url(#'+id+x+')'
 function gradient(key,stops,vertical=false,radial=false){
 const tag=radial?'radialGradient':'linearGradient'
 return `<${tag} id="${id+key}" ${vertical?'x2="0" y2="1"':radial?'cx=".38" cy=".32" r=".7"':''}>${stops.map(s=>{let [p,c,o=1]=s.split(' ');return `<stop offset="${p}%" stop-color="${c}" stop-opacity="${o}"/>`}).join('')}</${tag}>`
 }
 const glass=['0 #454b49','2 #fff','4 #9fa8a8','7 #fff','12 #ffffff .2','26 #ffffff .8','51 #fff .15','79 #aaa69c .4','89 #fff .9','95 #757a79','98 #fff','100 #464741']
 const metal=['0 #454442','5 #f6f4df','10 #747675','16 #fff','25 #fff','29 #a7a299','40 #eae6db','57 #8f8f8b','65 #383838','72 #232322','79 #88877f','88 #fff','96 #7d796e','100 #262624']
 let ribs=''
 for(let x=19;x<184;x+=6)ribs+=`<rect x="${x}" y="103" width="5.9" height="179" rx="3" fill="${ref('rib')}"/>`
 return `<svg class="flacon" aria-hidden="true" viewBox="0 0 200 310">
 <defs>
 ${gradient('glass',glass)}${gradient('metal',metal)}
 ${gradient('orb',['0 #fff .7','35 #fffffc .28','55 #cecac1 .45','66 #fff .75','74 #aaa99f .48','82 #555852 .8','87 #fafaf5','94 #b4ac99','100 #fafafa'],false,true)}
 ${gradient('rib',['0 '+dark+' .55','16 '+dark+' .18','38 #fff .12','63 #fff .63','78 #fff .26','100 '+dark+' .46'])}
 ${gradient('scent',['0 '+dark,'6 '+tint,'17 '+tint+' .85','37 '+tint+' .5','65 '+tint+' .72','88 '+tint,'100 '+dark])}
 ${gradient('shine',['0 #fff','4 #fff .1','9 '+dark+' .26','17 #fff .22','70 #fff .04','88 '+tint+' .5','95 '+dark+' .66','99 #fff'],true)}
 ${gradient('label',['0 #ccc5b5','5 #ede8d9','21 #fffcf2','62 #fffdf6','89 #f6f1e3','100 #d0cbbb'])}
 <clipPath id="${id}inside"><rect x="21" y="105" width="158" height="176" rx="25"/></clipPath>
 </defs>
 <ellipse cx="100" cy="292" rx="78" ry="8" fill="#473d2b" opacity=".26" style="filter:blur(4px)"/>
 <rect x="14" y="91" width="172" height="203" rx="32" fill="${ref('glass')}" stroke="#887e6e" stroke-width=".8"/>
 <rect x="17" y="94" width="166" height="196" rx="30" fill="none" stroke="white" stroke-width="3"/>
 <rect x="20" y="97" width="160" height="190" rx="28" fill="none" stroke="#545e5b" stroke-opacity=".45" stroke-width="2"/>
 <g opacity="${empty?0:1}" clip-path="url(#${id}inside)"><rect x="20" y="105" width="160" height="177" fill="${ref('scent')}"/>
 <rect x="20" y="105" width="160" height="177" fill="${ref('shine')}"/>${ribs}
 <path d="M20 112Q100 108 180 112" stroke="${dark}" stroke-width="2" fill="none" opacity=".55"/>
 <path d="M20 114Q100 110 180 114" stroke="white" stroke-width="2" fill="none" opacity=".85"/>
 </g>
 <path d="M20 160V125Q20 96 51 96H141" stroke="#fff" stroke-width="4" opacity=".93" fill="none"/>
 <path d="M25 269Q31 287 54 286H147Q174 286 177 263" fill="none" stroke="${dark}" stroke-width="4" opacity=".53"/>
 <path d="M31 278Q40 290 69 288H148Q171 286 180 265" fill="none" stroke="#fff" stroke-width="3"/>
 <g opacity="${empty?0:1}"><rect x="39" y="136" width="124" height="114" fill="#463825" opacity=".28" style="filter:blur(2px)"/>
 <rect x="38" y="134" width="124" height="113" rx="1" fill="${ref('label')}"/>
 <text x="100" y="182" text-anchor="middle" font-size="43" letter-spacing="-2" font-family="Bodoni Moda" font-style="italic" fill="#182433">Dew</text>
 <svg x="45" y="190" width="110" height="46" viewBox="0 0 110 46" color="${dark}">${landscape(i)}</svg></g>
 <rect x="66" y="85" width="68" height="13" rx="5" fill="${ref('glass')}" stroke="#827e73"/>
 <rect x="71" y="63" width="58" height="30" rx="4" fill="${ref('metal')}" stroke="#898477"/>
 <path d="M72 68H128M72 89H128" stroke="#fff" opacity=".8"/>
 <path d="M72 70H128M72 91H128" stroke="#3e382a" opacity=".5"/>
 <circle cx="100" cy="37" r="33" fill="${ref('orb')}" stroke="#878578"/>
 <ellipse cx="100" cy="58" rx="21" ry="7" fill="${ref('metal')}" opacity=".85"/>
 <path d="M77 53Q92 62 121 49Q109 68 85 58Z" fill="#fff" opacity=".85"/>
 <path d="M72 38A28 28 0 0 1 102 9" stroke="#fff" stroke-width="3" fill="none"/>
 <ellipse cx="86" cy="21" rx="10" ry="4.6" transform="rotate(-40 86 21)" fill="white"/>
 <path d="M118 13Q136 31 121 50" stroke="#fff" stroke-width="3" fill="none"/>
 </svg>`
}
const main=document.querySelector('main')
const read=(k,d)=>JSON.parse(localStorage.getItem('dew-'+k)||'null')??d
const save=(k,v)=>localStorage.setItem('dew-'+k,JSON.stringify(v))
let set=read('set',[]),filter=0
const link=(path,label,style='k-button')=>`<a class="${style}" href="#${path}">${label}</a>`
const title=t=>`<h1 class="k-title">${t}</h1>`
const object=i=>`<div class="vessel" style="--tint:${scents[i][3]}">${bottle(i)}</div>`
function item(i,action=''){
 let [name,place]=scents[i]
 return `<article><a class="k-link" href="#scent-${i}" aria-label="Explore ${name}">${object(i)}<h2 class="k-title">${name}</h2><p>${place}</p></a>${action}</article>`
}
function shelf(){
 return scents.map((s,i)=>!filter||s[2]===filter?item(i):'').join('')
}
function home(){
 return `<section class="home">${title('Rain, bottled.')}<p class="k-lead">Rainwater perfumes from real places.</p>
 <fieldset class="k-choice" aria-label="Filter scents by weather"><div>${weather.map((w,i)=>`<label><input type="radio" name="weather" value="${i}" ${filter===i?'checked':''}>${i?icon(i):''}${w}</label>`).join('')}</div></fieldset>
 <div class="shelf" aria-live="polite">${shelf()}</div>
 <footer>${link('set','Build a set of three','k-button k-second')}</footer></section>`
}
function detail(i){
 let [name,place,t,,color,notes,story]=scents[i]
 return `<section class="detail"><div>${object(i)}</div><div class="copy">${title(name)}<p class="pen">${place}</p><p class="weather">${icon(t)} ${weather[t]}</p><p>${story}</p><p><strong>${notes}</strong></p><div class="k-row">${link('order-'+i,'Sample · $6')}${set.includes(i)?link('set','View in my set','k-button k-second'):`<button class="k-button k-second" data-add="${i}">Add to my set</button>`}</div><p>Each sample holds 2 ml. A set of three costs $15.</p>${link('','All scents','k-link')}</div></section>`
}
function trio(){
 let full=set.length===3
 return `<section class="trio">${title('My set')}<p class="k-lead">Choose three different 2 ml samples for $15.</p><div class="shelf">${set.map(i=>item(i,`<button class="k-link" data-remove="${i}">Remove</button>`)).join('')}${Array.from({length:3-set.length},()=>`<div class="empty"><a class="k-link" href="#pick"><div class="vessel">${bottle(1,true)}</div><span class="k-button">Choose a scent</span></a></div>`).join('')}</div>${full?link('order-set','Order this set · $15','k-button k-second'):''}<p>Your set is saved on this device.</p>${read('order',null)?link('saved','View last order','k-link'):''}</section>`
}
function picker(){
 return `<section class="trio">${title('Choose a scent')}<div class="shelf">${scents.map((s,i)=>set.includes(i)?'':item(i,`<button class="k-button" data-add="${i}">Add to set</button>`)).join('')}</div>${link('set','My set','k-link')}</section>`
}
function processPage(){
 return `<section class="process">${title('Our process')}<div class="steps">${[
 ['Collect','We set clean glass vessels out in the open and record the place, the weather and what we can smell as the rain falls.'],
 ['Compose','Rainwater alone is almost scentless. We filter the water and use our field notes to recreate the scents around it, from damp moss to salt on the wind.'],
 ['Bottle','We blend each fragrance with perfumer’s alcohol and a little of the purified rainwater. The drawing on each label shows where we collected it.']].map(([h,p],i)=>`<article><h2 class="k-title">${h}</h2><p>${p}</p></article>`).join('')}</div>${link('','Explore the scents')}</section>`
}
function order(ids,saved=false){
 const fields=[['name','Full name'],['email','Email'],['street-address','Street address'],['address-level2','City'],['address-level1','State or region'],['postal-code','Postal code'],['country-name','Country']]
 return `<section class="checkout">${title(saved?'Order saved':'Sample order')}<div class="columns"><div><div class="samples">${ids.map(object).join('')}</div><p>${ids.map(i=>scents[i][0]).join(', ')}</p><p>${ids.length===3?'Three 2 ml samples · $15':'One 2 ml sample · $6'}</p>${link(ids.length===3?'set':'scent-'+ids[0],'Back to '+(ids.length===3?'my set':scents[ids[0]][0]),'k-link')}</div>
 ${saved?`<article class="k-card paper"><h2 class="k-title">Delivery details</h2><p id="address"></p><p>This order was saved on this device only. No payment or delivery was arranged.</p><button class="k-button" id="clear">Delete saved order</button></article>`:`<form class="k-card paper"><p>This offline demo saves your order on this device. No payment will be taken or shipment sent.</p>${fields.map(([n,l])=>`<label class="k-field">${l}<input autocomplete="${n}" name="${n}" required type="${n==='email'?'email':'text'}"></label>`).join('')}<button class="k-button">Save sample order</button></form>`}</div></section>`
}
const go=routes(hash=>{
 let orderIds,html,stored=read('order',null)
 if(/^scent-[0-4]$/.test(hash)) html=detail(+hash.at(-1))
 else if(hash==='process')html=processPage()
 else if(hash==='set'||hash==='pick'&&set.length===3)html=trio()
 else if(hash==='pick')html=picker()
 else if(hash==='saved'&&stored)html=order(stored.ids,true)
 else if(/^order-[0-4]$/.test(hash)||hash==='order-set'&&set.length===3){
 orderIds=hash==='order-set'?set:[+hash.at(-1)]
 html=order(orderIds)
 }else{filter=history.state?.weather||0;html=home()}
 main.innerHTML=html
 if(document.querySelector('#address'))document.querySelector('#address').textContent=Object.values(stored.data).join('\n')
 const form=main.querySelector('form')
 if(form){
 const draft=read('draft',{})
 for(let el of form.querySelectorAll('input'))el.value=draft[el.name]||''
 form.oninput=()=>save('draft',Object.fromEntries(new FormData(form)))
 form.onsubmit=e=>{
 e.preventDefault()
 const data=Object.fromEntries(new FormData(form))
 if(Object.values(data).some(v=>!v.trim()))return notice('Please fill in each delivery field.')
 save('order',{ids:orderIds,data});save('draft',null);go('saved')
 }
 }
 let focus=main.querySelector('h1')
 return {title:focus.textContent+' | Dew',focus}
})
main.onchange=e=>{
 if(e.target.name!=='weather')return
 filter=+e.target.value
 history.replaceState({...history.state,weather:filter},'')
 main.querySelector('.shelf').innerHTML=shelf()
}
main.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.id==='clear'){save('order',null);go('set');news('Saved order deleted.');return}
 if(b.hasAttribute('data-add')){
 if(set.length===3)return notice('Your set is full. Open My set and remove a scent to make room.')
 const i=+b.dataset.add
 if(!set.includes(i))set.push(i)
 save('set',set);go('set');news(scents[i][0]+' added to your set.')
 }else if(b.hasAttribute('data-remove')){
 set=set.filter(i=>i!==+b.dataset.remove);save('set',set);main.innerHTML=trio();main.querySelector('.empty a').focus({preventScroll:true});news('Scent removed.')
 }
}
const light=document.querySelector('.light')
light.innerHTML=`<svg class="shadow" viewBox="0 0 1400 900" preserveAspectRatio="none"><g fill="#586557">${Array.from({length:26},(_,j)=>`<ellipse cx="${j%2?1400-(j*43%255):j*51%200}" cy="${j%2?j*35%410-60:j*37%400-120}" rx="${65+j*7%95}" ry="${18+j*3%30}" transform="rotate(${j%2?-37:34} ${j%2?1400-(j*43%255):j*51%200} ${j%2?j*35%410-60:j*37%400-120})"/>`).join('')}</g></svg>`+
[[7,37,23],[9,36,9],[15,29,14],[24,17,9],[21,44,7],[80,18,23],[82,21,8],[92,35,14],[94,33,7],[87,43,26],[86,44,9],[2,71,15],[22,77,18],[23,76,7],[40,65,10],[59,79,16],[78,70,10],[96,83,22],[13,94,12],[71,94,9]].map(([x,y,s])=>`<i style="left:${x}%;top:${y}%;width:${s}px"></i>`).join('')
