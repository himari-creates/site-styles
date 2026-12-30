const $=s=>document.querySelector(s)
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const svg=(w,h,body)=>`<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`
const use=(id,x,y,s=1,r=0)=>`<use href="#${id}" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"/>`
const paint=(id,colors,rad=false)=>{
 const tag=rad?'radialGradient':'linearGradient'
 return `<${tag} id="${id}" ${rad?'cx="38%" cy="25%" r="76%"':'x2="0" y2="1"'}>${colors.split(' ').map((c,i,a)=>`<stop offset="${i/(a.length-1)}" stop-color="#${c}"/>`).join('')}</${tag}>`
}
const rect=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c[0]=='#'?c:'url(#'+c+')'}"/>`
const art=svg(1,1,`<defs>
${paint('red','ffb19f ff5349 f72533 c81234')}${paint('front','ff8471 ff443c f52230 cc1330',true)}
${paint('glass','45809a 83d5df ceffff')}${paint('gold','fff7ad ffda56 ffa821 d76518')}${paint('cream','ffffff fff7db ffd89e')}
${paint('pink','ffb1a3 ff5457 d71a41',true)}${paint('rubber','875344 502829 311626',true)}
${paint('wood','ffe0a0 f6ae55 c36328')}${paint('shade','ffe3c0 e9a362')}
${['ffffff fff9e9 ffe7c4 e8a675','fffaf6 ffdecd ffb494 ea725b','fcffe2 dcfaac aed276 649546','fff5ce ffd880 fca45e d65030'].map((c,i)=>paint('skin'+i,c,true)).join('')}
<filter id="blur" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="6"/></filter>
<g id="eye"><ellipse rx="6" ry="8" fill="#421920"/><circle cx="-2" cy="-3" r="2.4" fill="white"/><circle cx="2" cy="3" r="1.1" fill="white"/></g>
<g id="face">${use('eye',-19,0)}${use('eye',19,0)}<g fill="#ff8993" opacity=".8"><ellipse cx="-27" cy="9" rx="8" ry="4.5"/><ellipse cx="27" cy="9" rx="8" ry="4.5"/></g><path d="M-7 3 Q0 5 7 3 Q6 14 0 14 Q-6 14 -7 3" fill="#521b23"/><ellipse cy="10" rx="4" ry="2.4" fill="#ff818d"/></g>
${repeat(4,i=>`<g id="bao${i}">
<path d="M-57 12 Q-59 -6 -37 -24 Q-30 -32 -21 -32 Q-12 -43 -4 -38 Q4 -47 15 -37 Q25 -39 32 -28 Q53 -20 58 8 C66 42 24 44 -3 44 C-44 44 -57 37 -57 12" fill="url(#skin${i})"/>
<g fill="#a35623" opacity=".25"><path d="M-34 -26 Q-26 -35 -19 -30 L-28 -10 Q-27 -24 -34 -26M-15 -35 Q-6 -41 -1 -34 L-9 -14 Q-8 -31 -15 -35M6 -37 Q17 -38 20 -28 L14 -15 Q13 -31 6 -37M25 -30 Q38 -28 39 -9 Q34 -21 25 -30"/></g>
<path d="M-48 -5 Q-43 -15 -36 -17 M-23 -25 L-21 -27" stroke="#fff" stroke-width="5" opacity=".8" fill="none" stroke-linecap="round"/>
${use('face',0,9,.98)}</g>`)}
<g id="wheel"><circle r="43" fill="#83162b"/><circle cy="4" r="39" fill="url(#rubber)"/><circle cy="4" r="23" fill="url(#cream)"/><circle cy="4" r="14" fill="url(#red)"/><ellipse cx="-4" cy="-1" rx="6" ry="3" fill="#fff9"/></g>
<g id="star"><path d="M0 -28 Q4 -29 8 -11 Q10 -6 23 -3 Q30 0 21 4 Q8 7 7 13 Q0 42 -6 14 Q-8 7 -21 4 Q-31 0 -21 -4 Q-8 -7 -7 -13 Q-3 -28 0 -28" fill="url(#gold)"/><path d="M-11 -3 Q-4 -4 0 -15" fill="none" stroke="white" stroke-width="3" stroke-linecap="round"/></g>
<g id="heart"><path d="M0 24 C-54 -3 -17 -38 0 -14 C17 -38 54 -3 0 24" fill="url(#pink)"/><ellipse cx="-14" cy="-10" rx="6" ry="3" transform="rotate(-35 -14 -10)" fill="white"/></g>
</defs>`)
document.body.insertAdjacentHTML('afterbegin','<div class="defs">'+art+'</div>')
$('#pin').innerHTML=svg(100,100,`<ellipse cx="52" cy="88" rx="26" ry="5" fill="#b752343d" filter="url(#blur)"/><g transform="rotate(12 50 50)"><path d="M50 91 C44 91 14 55 14 39 A36 36 0 1 1 86 39 C86 55 56 91 50 91" fill="url(#pink)"/><circle cx="50" cy="38" r="16" fill="#b9223b"/><circle cx="50" cy="40" r="14" fill="#fff8e6"/><path d="M24 29 Q27 17 40 14" stroke="white" stroke-width="6" fill="none" stroke-linecap="round"/></g>`)
$('#basket').innerHTML=svg(160,112,`<ellipse cx="80" cy="98" rx="65" ry="6" fill="#9c55184f" filter="url(#blur)"/><ellipse cx="80" cy="54" rx="71" ry="21" fill="#a15422"/>${use('bao0',45,42,.55,-12)}${use('bao0',114,42,.56,12)}${use('bao0',80,33,.74)}<path d="M9 50 Q80 77 151 50 L148 87 Q80 115 12 87Z" fill="url(#wood)"/><path d="M10 70 Q80 96 150 70" stroke="#bd682d" stroke-width="4" fill="none"/><path d="M9 53 Q80 80 151 53" stroke="#ffd58b" stroke-width="8" stroke-linecap="round" fill="none"/>`)
const windowGlass=(x,y,w,h)=>`<g transform="translate(${x} ${y})">${rect(-5,-5,w+10,h+10,21,'#b71f32')}${rect(0,0,w,h,17,'glass')}<path d="M8 30 L30 4 H48 L8 50 M13 53 L52 5 H59 L18 56" fill="#ffffff54"/></g>`
$('#bus').innerHTML=svg(680,468,`
<ellipse cx="342" cy="432" rx="258" ry="18" fill="#91243b52" filter="url(#blur)"/>
${use('star',63,153,.94,-10)}${use('star',115,74,.58,10)}${use('heart',571,76,.95,16)}${use('star',627,163,.72,5)}${use('heart',88,372,.65,-17)}${use('star',610,369,.98,8)}
<g stroke="#fffdf7" stroke-linecap="round" stroke-width="12" fill="none"><path d="M227 82 C193 65 239 55 215 32 M263 68 C237 50 279 44 257 17 M447 75 C425 55 465 48 446 29"/></g>
<g transform="rotate(-3 340 260)">
${rect(126,101,432,308,58,'#a9122c')}${rect(115,91,445,309,56,'red')}
${rect(112,92,198,308,52,'front')}
${rect(111,205,448,22,8,'cream')}
${rect(114,214,443,7,3,'gold')}
${rect(123,85,429,39,20,'red')}
<path d="M151 97 Q159 92 193 93 H393" fill="none" stroke="#fff7df" stroke-width="7" stroke-linecap="round"/>
${windowGlass(136,130,146,63)}
${[0,1,2].map(i=>windowGlass(315+i*78,130,66,63)+use('bao'+[0,2,1][i],348+i*78,168,.55,i*7-7)).join('')}
${use('bao0',207,167,.74)}
${rect(306,238,235,117,18,'#aa2330')}${rect(313,246,221,97,14,'#673636')}
${rect(320,257,207,81,10,'#a85e40')}
${use('bao3',362,302,.71,-8)}${use('bao0',464,296,.88,6)}
${rect(303,325,245,20,10,'gold')}${rect(307,326,236,6,3,'#ffefa8')}
${repeat(7,i=>`<path d="M${310+i*32} 216 h32 l${(i-2)*2} 31 v7 a17 17 0 0 1 -34 0 v-7Z" fill="url(#${i%2?'cream':'gold'})"/>`)}
${rect(305,207,236,16,8,'cream')}
${windowGlass(135,235,148,71)}
${use('bao0',211,272,.81,4)}
${rect(102,252,26,44,12,'red')}${rect(106,256,14,26,7,'#ffd4a0')}
${use('face',208,344,1.38)}
${[139,275].map(x=>`<circle cx="${x}" cy="354" r="17" fill="url(#gold)"/><circle cx="${x}" cy="352" r="11" fill="#fffce9"/>`).join('')}
${rect(110,375,445,20,10,'cream')}${rect(167,379,80,20,8,'gold')}
${use('wheel',331,395)}${use('wheel',502,395)}${use('wheel',162,403,.76)}
${rect(116,375,169,21,10,'cream')}
${use('heart',416,369,.66)}
${use('bao0',338,57,1.2,1)}
</g>`)
const stops=[['Victoria Park','Grove Road, E3'],['King’s Cross','Granary Square, N1C'],['London Fields','Broadway Market, E8'],['South Bank','Belvedere Road, SE1'],['Camden Lock','Chalk Farm Road, NW1'],['Spitalfields','Brushfield Street, E1'],['Battersea Park','Chelsea Gate, SW11']]
const foods=[['Pork & chive','Juicy pork shoulder with garlic chives and a splash of black vinegar.',48],['Prawn & ginger','Chopped prawns with fresh ginger and crunchy water chestnuts.',32],['Shiitake & greens','Shiitake, pak choi and tofu with toasted sesame oil. Vegan.',40],['Chilli chicken','Chicken thigh, spring onion and a spoonful of Sichuan chilli crisp.',24]]
const clock=()=>new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/London'}))
const now=clock(),day=now.getDay(),date=now.toDateString()
const [place,street]=stops[day]
$('#place').textContent=place
$('#street').textContent=street
function route(){
 const list=document.createElement('div')
 list.innerHTML='<strong>London this week, 11:30 am – 7 pm</strong>'+repeat(7,i=>{
 const j=(i+day)%7
 return '<p>'+(i?['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][j]:'Today')+' · '+stops[j].join(', ')+'</p>'
 })
 notice(list,'Weekly route')
}
$('#bus').onclick=$('.route').onclick=route
const minutes=d=>d.getHours()*60+d.getMinutes()
const time=m=>(Math.floor(m/60)%12||12)+':'+String(m%60).padStart(2,'0')+(m>=720?' pm':' am')
const schedule=[690,750,810,870,930,990,1050,1125]
const tomorrow=minutes(now)+10>schedule.at(-1)
const slots=tomorrow?schedule:schedule.filter(m=>m>=minutes(now)+10)
const pickupPlace=tomorrow?stops[(day+1)%7][0]:place
const when=tomorrow?'Tomorrow':'Today'
const serviceDate=new Date(now)
if(tomorrow){
 serviceDate.setDate(now.getDate()+1)
 $('.stock strong').textContent='Tomorrow’s batch'
}
const key='dumpling-bus-'+serviceDate.toDateString()
let state=JSON.parse(localStorage.getItem(key)||'null')||{box:[],name:'',order:null}
const save=()=>localStorage.setItem(key,JSON.stringify(state))
const count=(box,i)=>box.filter(n=>n===i).length
const left=i=>foods[i][2]-count(state.order?.box||[],i)
const dumpling=i=>svg(140,115,use('bao'+i,70,56,1.08))
$('#menu').innerHTML=foods.map(([name,info],i)=>`<article>${dumpling(i)}<h3 class="k-title">${name}</h3><p>${info}</p><strong></strong><button class="k-button" data-add="${i}">Add to box</button></article>`).join('')
$('#choices').innerHTML=foods.map(([name],i)=>`<div class="pick"><span>${name}</span><button class="k-button k-second" aria-label="Remove ${name}" data-minus="${i}">−</button><b></b><button class="k-button" aria-label="Add ${name}" data-add="${i}">+</button></div>`).join('')
const describe=box=>foods.map(([name],i)=>count(box,i)?count(box,i)+' '+name:'').filter(Boolean).join(', ')
const customer=$('[name=customer]')
customer.value=state.name
customer.oninput=()=>{state.name=customer.value;save()}
$('#times').innerHTML=slots.map((m,i)=>`<label><input type="radio" name="slot" value="${m}" ${m===(slots.includes(state.slot)?state.slot:slots[0])?'checked':''}>${time(m)}</label>`).join('')
$('#times').onchange=e=>{state.slot=+e.target.value;save()}
function render(){
 const {box,order}=state
 $('#remaining').textContent=foods.reduce((sum,_,i)=>sum+left(i),0)
 document.querySelectorAll('#menu strong').forEach((el,i)=>el.textContent=left(i)+' left')
 document.querySelectorAll('.pick').forEach((el,i)=>{
 el.querySelector('b').textContent=count(box,i)
 el.querySelector('[data-minus]').disabled=!box.includes(i)
 })
 $('#tray').innerHTML=repeat(8,i=>i<box.length?`<button data-object data-remove="${i}" aria-label="Remove ${foods[box[i]][0]}">${dumpling(box[i])}</button>`:'<span></span>')
 $('#progress').textContent=box.length===8?'All eight packed!':box.length+' of 8 packed'
 $('#clear').disabled=!box.length
 $('#mix').disabled=box.length===8
 $('#summary').textContent=when+' at '+pickupPlace+'. '+(box.length?describe(box)+'.':'Choose eight dumplings to get started.')
 $('#ticket').hidden=!order
 $('#pickup').hidden=!!order
 if(order)$('#receipt').textContent=order.name+' · '+when+' at '+time(order.slot)+' · '+order.place+' · £10. '+describe(order.box)+'. This demo order stays on your device.'
 save()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-add],[data-minus],[data-remove],#mix,#clear')
 if(!b)return
 if(state.order)return notice('You already have a saved order. Cancel it under Order ahead to build a new box.')
 let box=state.box
 if(b.hasAttribute('data-add')){
 const i=+b.dataset.add
 if(box.length===8)return news('Box full! Take one out first.')
 if(count(box,i)>=left(i))return news('That filling has sold out.')
 box.push(i)
 if(b.closest('#menu'))news(box.length+' of 8 packed')
 }else if(b.hasAttribute('data-minus'))box.splice(box.lastIndexOf(+b.dataset.minus),1)
 else if(b.hasAttribute('data-remove'))box.splice(+b.dataset.remove,1)
 else if(b.id==='clear')box.length=0
 else while(box.length<8){
 const fewest=Math.min(...foods.map((_,i)=>count(box,i)))
 box.push(foods.findIndex((_,i)=>count(box,i)===fewest))
 }
 render()
})
$('#pickup').onsubmit=e=>{
 e.preventDefault()
 if(state.box.length!==8)return notice('Fill all eight places in your box first.')
 if(!customer.value.trim())return notice('Enter a pickup name.')
 const slot=+$('#times input:checked').value
 if(clock().toDateString()!==date||(!tomorrow&&slot<minutes(clock())+10))return notice('That pickup time has passed. Reload to see the next available times.')
 state.order={name:customer.value.trim(),box:[...state.box],slot,when,place:pickupPlace}
 render()
 $('#order').scrollIntoView()
 news('Order saved on this device')
}
$('#cancel').onclick=()=>{state.order=null;render();news('Order cancelled')}
render()
const navLinks=[...document.querySelectorAll('.u-shelf a')]
function track(){
 const active=navLinks.filter(a=>$(a.hash).getBoundingClientRect().top<160).pop()||navLinks[0]
 navLinks.forEach(a=>{if(a===active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
}
addEventListener('scroll',track,{passive:true})
track()
