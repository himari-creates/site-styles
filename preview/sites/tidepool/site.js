const $=s=>document.querySelector(s)
// Browsers can disable persistent storage for local files.
let storage
try {
 storage=window.localStorage
 storage.setItem('tidepool-check','1')
 storage.removeItem('tidepool-check')
} catch { storage={} }
function read(key){
 try {return JSON.parse(storage[key])} catch {return null}
}
const customTheme=read('aero '+location.pathname.replace(/[^/]*$/, ''))
Aero.set({parts:[235,100,128,100,227,100,240,100],bubbles:.8})
if(customTheme) Aero.set(customTheme)
const residents=[
 ['clownfish','Clownfish','Look for three white bands among the anemone’s tentacles. A coat of mucus helps protect this fish from its host’s sting.','Watch the pair dart out for tiny shrimp.'],
 ['butterflyfish','Butterflyfish','Follow the pointed snout along the reef. Butterflyfish use it to pick tiny animals from cracks in the rock.','See how a narrow mouth reaches food tucked into a crevice.'],
 ['tang','Surgeonfish','The sharp spine at the base of the tail gives surgeonfish their name. Look for the blue one grazing on the sunlit ledge.','Watch the fish graze on sheets of seaweed.'],
 ['crab','Rock crab','Check the shaded cracks at the foot of the pool. A crab can leave its old shell behind in one piece as it grows.','See the claws pull apart a piece of mussel.'],
 ['star','Sea star','Look through the low window for rows of tiny tube feet. The sea star uses water pressure to move them across the glass.','Watch the tube feet work their way around a clam.']
]
const tabs=[['','home','Home'],['animals','fish','Animals'],['feeds','clock','Feeding'],['water','wave','Tides'],['visit','pin','Visit'],['tickets','ticket','Tickets']]
$('.k-menu').innerHTML=tabs.map(([route,icon,name])=>`<a href="#${route}"><i data-icon="${icon}" data-tint="${route==='tickets'?'land':'gloss'}"></i><span>${name}</span></a>`).join('')
const icon=n=>`<i class="k-symbol" data-icon="${n}"></i>`
const link=(path,label,style='')=>`<a class="k-button ${style}" href="#${path}">${label}</a>`
const photo=i=>`<img src="animals/${residents[i][0]}.webp" alt="${residents[i][1]}">`
const feeds=[[630,2],[690,0],[780,3],[870,1],[960,4]]
const clock=m=>`${Math.floor(m/60)%12||12}:${String(m%60).padStart(2,'0')} ${m>=720?'pm':'am'}`
function readings(){
 const now=new Date(),m=now.getHours()*60+now.getMinutes()
 const phase=(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/60000-210)%745.2
 const height=t=>2.6+1.65*Math.cos((t+phase)*2*Math.PI/745.2)
 const rising=height(m+1)>height(m),temp=(25.3+.6*Math.sin((m-540)/1440*6.283)).toFixed(1)
 return {m,height,rising,temp,phase}
}
function home(){
 return `<section class="u-low" aria-label="Rock pool">
 <div class="hud"><a href="#water" class="k-card reading">${icon('wave')}<span id="reading"></span></a>
 <div class="k-row"><button class="k-orb" aria-label="Night mode" data-aero="night"><i data-icon="moon"></i></button><button class="k-orb" aria-label="Change colours" data-aero="colours"><i data-icon="drop"></i></button></div></div>
 ${[0,1,2,3,4].map(i=>`<a data-object class="resident r${i}" href="#animals/${residents[i][0]}">${photo(i)}</a>`).join('')}
 <div class="welcome"><h1 class="k-title">Tidepool</h1><p class="k-lead">A little aquarium with one enormous rock pool.</p>
 <div class="k-row">${link('tickets',icon('ticket')+'Buy tickets','lime')}${link('animals','Meet the animals','k-second')}</div></div></section>`
}
function animals(id){
 const i=Math.max(0,residents.findIndex(r=>r[0]===id)),r=residents[i]
 return `<section class="guide"><nav class="k-stack" aria-label="Animals">${residents.map(([slug,name],j)=>`<a class="k-button ${j===i?'':'k-second'}" href="#animals/${slug}" ${j===i?'aria-current="page"':''}>${photo(j)}${name}</a>`).join('')}</nav>
 <article class="k-card k-stack specimen">${photo(i)}<h2 class="k-title">${r[1]}</h2><p>${r[2]}</p>${link('feeds','Feeding at '+clock(feeds.find(f=>f[1]===i)[0]))}</article></section>`
}
function schedule(){
 let next=feeds.find(f=>f[0]>=readings().m)
 return `<section class="k-card k-stack"><p>Meet a keeper at the pool edge. Each feed takes about 15 minutes and is included with admission.</p>${feeds.map(f=>`<a class="feed" href="#animals/${residents[f[1]][0]}"><strong>${clock(f[0])}</strong>${photo(f[1])}<span><b>${residents[f[1]][1]}${f===next?' · Next feed':''}</b><br>${residents[f[1]][3]}</span></a>`).join('')}${!next?'<p>Today’s feeds have finished. We start again tomorrow at 10:30 am.</p>':''}</section>`
}
function water(){
 const {m,height,rising,temp,phase}=readings(),times=[]
 for(let t=(-phase%372.6+372.6)%372.6;t<1440;t+=372.6)times.push(`<div><b>${height(t)>2.6?'High':'Low'} tide</b><br>${clock(Math.floor(t))}</div>`)
 const y=t=>145-height(t)*30
 return `<section class="k-card k-stack"><div class="facts"><div><b>${temp}°C</b>Pool temperature</div><div><b>35 ppt</b>Salinity</div><div><b>${height(m).toFixed(2)} m</b>${rising?'Rising':'Falling'} tide</div></div>
 <h2 class="k-title">Today’s tides</h2><svg viewBox="0 0 720 150" aria-label="Tide height from midnight to midnight" role="img"><defs><linearGradient id="fill" x2="0" y2="1"><stop stop-color="#00beee"/><stop offset="1" stop-color="#00a3ee" stop-opacity=".1"/></linearGradient></defs><path d="M0 150 ${Array.from({length:361},(_,i)=>'L'+i*2+' '+y(i*4)).join(' ')} V150" fill="url(#fill)" stroke="#0088c5" stroke-width="3"/><path d="M${m/2} 0v150" stroke="currentColor" stroke-width="2"/><circle cx="${m/2}" cy="${y(m)}" r="7" fill="white" stroke="#0088c5" stroke-width="4"/></svg>
 <div class="turns">${times.join('')}</div><p>The marker shows the time now. These simulated readings update every minute using your device clock. Use local tide tables for coastal trips.</p></section>`
}
function visit(){
 return `<div class="visit"><section class="k-card k-stack"><h2 class="k-title">Open daily</h2><b>10 am to 5 pm</b><p>Last entry is at 4 pm. Allow an hour to walk around the pool and catch a feed.</p><p>Tidepool Aquarium<br>1 Harbour Walk, Shell Bay</p>${link('tickets','Buy tickets','lime')}</section><section class="k-stack">${[['Getting here','Follow Harbour Walk from the pier for five minutes. Cycle racks and accessible parking are beside the entrance.'],['Step-free access','A gently sloping path circles the pool. Low windows let you see beneath the surface from a seated position.'],['Quiet visits','Come at opening time for a quieter half hour before the first keeper feed. Ear defenders are available at reception.'],['Around the pool','Keep your hands out of the water and turn off your camera flash. Only keepers feed the animals.']].map(([q,a])=>`<details class="k-fold"><summary>${q}</summary><p>${a}</p></details>`).join('')}${link('feeds','See feeding times')}</section></div>`
}
const prices=[['Adult',14,'Ages 16 and up'],['Child',8,'Ages 3 to 15'],['Under 3',0,'Free entry']]
function firstDate(){
 const d=new Date()
 if(d.getHours()>=16)d.setDate(d.getDate()+1)
 return d.toLocaleDateString('sv-SE')
}
let order=read('party')||{date:firstDate(),qty:[1,0,0]}
const total=()=>order.qty.reduce((s,n,i)=>s+n*prices[i][1],0)
const summary=o=>`<b>${new Date(o.date+'T12:00').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</b><p>${o.qty.map((n,i)=>n?n+' × '+prices[i][0]:'').filter(Boolean).join(', ')}</p>`
function tickets(){
 if(order.date<firstDate())order.date=firstDate()
 return `<div class="booking"><section class="k-card k-stack"><label class="k-field">Visit date<input type="date" min="${firstDate()}" value="${order.date}" id="date" required></label>
 ${prices.map(([n,p,a],i)=>`<div class="price"><div><b>${n} · £${p}</b><br>${a}</div><button class="k-button k-second" data-step="-1" data-index="${i}" aria-label="Remove ${n}">−</button><b id="q${i}">${order.qty[i]}</b><button class="k-button" data-step="1" data-index="${i}" aria-label="Add ${n}">+</button></div>`).join('')}</section>
 <aside class="k-card k-stack"><h2 class="k-title">Your visit</h2><div id="summary"></div><button class="k-button lime" id="review">Review tickets</button><p>Demo checkout only. No payment is taken. ${storage.setItem?'Your choices and last demo ticket stay in this browser.':'Storage is disabled. Your ticket lasts until you close or reload this page.'}</p>${storage.ticket?'<button class="k-button k-second" id="saved">View saved ticket</button>':''}</aside></div>`
}
function setupTickets(){
 const update=()=>{
  storage.party=JSON.stringify(order)
  order.qty.forEach((n,i)=>$('#q'+i).textContent=n)
  document.querySelectorAll('[data-step]').forEach(b=>b.disabled=b.dataset.step==='-1'&&!order.qty[b.dataset.index])
  $('#summary').innerHTML=(order.date?summary(order):'Choose a date')+'<b class="sum">Total £'+total()+'</b>'
 }
 update()
 $('#date').onchange=e=>{order.date=e.target.value;update()}
 document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{order.qty[b.dataset.index]+=Number(b.dataset.step);update()})
 function show(saved){
  const o=saved?JSON.parse(storage.ticket):order
  const el=document.createElement('div')
  el.className='k-stack'
  el.innerHTML=`<h2 class="k-title">${saved?'Demo ticket':'Review tickets'}</h2>${summary(o)}<p>Tidepool Aquarium, Shell Bay<br>Entry from 10 am to 4 pm</p><b>Total £${o.qty.reduce((s,n,i)=>s+n*prices[i][1],0)}</b><p>${saved?'This demo ticket is not valid for admission.':'This demo purchase won’t charge you or reserve admission.'}</p>${saved?'':'<button class="k-button">Complete demo purchase</button>'}`
  notice(el,'Tickets')
  if(!saved)el.querySelector('button').onclick=()=>{storage.ticket=JSON.stringify(o);el.closest('dialog').close();$('.booking').outerHTML=tickets();setupTickets();show(true)}
 }
 $('#review').onclick=()=>{
  if(!order.date||order.date<firstDate())return notice('Choose a date with time left for entry.')
  if(!order.qty[0])return notice('Add at least one adult for your visit.')
  show(false)
 }
 if($('#saved'))$('#saved').onclick=()=>show(true)
}
const rooms={animals:['Meet the animals',animals],feeds:['Feeding times',schedule],water:['Water right now',water],visit:['Plan a visit',visit],tickets:['Buy tickets',tickets]}
function refresh(){
 const {temp,rising}=readings()
 if($('#reading'))$('#reading').innerHTML=`<b>${temp}°C</b> Tide ${rising?'rising':'falling'}`
 if($('.room.water'))$('.room section').outerHTML=water()
 if($('.room.feeds'))$('.room section').outerHTML=schedule()
}
setInterval(refresh,60000)
$('main').addEventListener('scroll',()=>{
 history.replaceState({...history.state,poolScroll:$('main').scrollTop},'')
},{passive:true})
routes(hash=>{
 let [page,id]=hash.split('/')
 if(!Object.hasOwn(rooms,page))page=''
 const room=rooms[page]
 document.body.classList.toggle('inside',!!room)
 $('main').toggleAttribute('data-scroller',!!room)
 $('main').innerHTML=room?`<div class="room ${page}"><a class="k-home" href="#">Tidepool</a><h1 class="k-title">${room[0]}</h1>${room[1](id)}</div>`:home()
 document.querySelectorAll('.k-menu a').forEach(a=>{if(a.getAttribute('href')==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 if(page==='tickets')setupTickets()
 $('main').scrollTop=history.state?.poolScroll||0
 if(!room)refresh()
 return {title:room?room[0]+' | Tidepool':'Tidepool Aquarium',focus:$('h1')}
})
// Project ripples onto the underside of the surface.
function scene(){
 let seed=197
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const surface=$('#sunlight'),w=surface.width=Math.min(1900,innerWidth*1.3),h=surface.height=360
 const ctx=surface.getContext('2d'),img=ctx.createImageData(w,h)
 const field=Float32Array.from({length:65536},rnd)
 function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j,k=(i&255)+((j&255)<<8)
  return ((1-a)*field[k]+a*field[(k+1)&65535])*(1-b)+((1-a)*field[(k+256)&65535]+a*field[(k+257)&65535])*b
 }
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  let v=y/h,X=(x-w*.55)/(100+v*180),Y=4/(.18+v)
  let t=0
  for(let j=0;j<5;j++)t+=(noise(X*3,Y*4)-.5)*(.58**j),X*=2.1,Y*=2.1
  const a=Math.exp(-Math.abs(t)*19),k=(x+y*w)*4
  img.data.set([180+75*a,250,255,Math.min(255,(a*215+Math.max(0,t)*250)*(1-v)**2)],k)
 }
 ctx.putImageData(img,0,0)
 const c=$('#garden'),W=c.width=innerWidth*1.5,H=c.height=innerHeight*1.5,g=c.getContext('2d')
 for(let side of [0,1]){
  g.save()
  if(side){g.translate(W,0);g.scale(-1,1)}
  for(let layer=0;layer<3;layer++){
   for(let j=0;j<48;j++){
    let x=rnd()**1.8*W*.38,l=(.15+rnd()*.45)*H*(1-x/(W*.42))*(1-layer*.18),d=(rnd()-.36)*l*.56,b=(.017+rnd()*.042)*l,p=rnd()*6
    const point=(t,s)=>[x+d*t+Math.sin(t*6+p)*l*.07+s*b*(.1+Math.sin(t*3.1))*(1-t**7),H+10-t*l]
    let hue=layer===0?172:76+rnd()*72
    const grad=g.createLinearGradient(x,H,x+d,H-l)
    ;[9,21,40,61].forEach((n,i)=>grad.addColorStop(i/3,`hsl(${hue+22-i*9} 90% ${n}% / ${layer===0?.34:.94})`))
    g.beginPath()
    for(let i=0;i<=60;i++)g.lineTo(...point(i/60,1))
    for(let i=60;i>=0;i--)g.lineTo(...point(i/60,-1))
    g.fillStyle=grad;g.fill()
    g.beginPath();for(let i=0;i<=60;i++)g.lineTo(...point(i/60,.68))
    g.strokeStyle='#e0ffad50';g.lineWidth=b*.085;g.stroke()
   }
  }
  for(let i=0;i<125;i++){
   const x=rnd()*W*.48,y=H-H*.14*rnd()*(1-x/(W*.5)),r=(.01+rnd()*.045)*H
   const grad=g.createRadialGradient(x-r*.23,y-r*.44,0,x,y,r)
   ;['#a1e7cc','#477f83','#174558','#042a42'].forEach((s,j)=>grad.addColorStop(j/3,s))
   g.fillStyle=grad;g.beginPath();g.ellipse(x,y,r,r*(.52+rnd()*.35),rnd()-.5,0,Math.PI*2);g.fill()
  }
  g.restore()
 }
 $('#air').innerHTML=Array.from({length:46},(_,i)=>{
 const x=rnd()*100,y=rnd()*95,r=5+rnd()**3*49
 return Math.abs(x-50)<24&&y>35?'':`<i style="left:${x}%;top:${y}%;width:${r}px;animation-delay:-${rnd()*8}s"></i>`
 }).join('')
}
scene()
let timer
addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(scene,180)})
