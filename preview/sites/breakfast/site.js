const $=s=>document.querySelector(s), main=$('main'), ink='#102f37', cream='#fff6d9', gold='#ffb426', red='#fa4728', teal='#11a89b', dark='#066660'
const g=(x,y,body,extra='')=>`<g transform="translate(${x} ${y})" ${extra}>${body}</g>`
const rect=(x,y,w,h,r,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`
const path=(d,f='none',s=ink,w=5)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`
const c=(x,y,r,f,w=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke-width="${w}"/>`
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const spin=(a,art)=>`<g transform="rotate(${a})">${art}</g>`
const bolt=(x,y)=>g(x,y,c(0,0,8,gold,3.5)+path('M-4 -4L4 4','none',ink,3))
const pipe=(d,w=26,col=teal,shade=dark)=>path(d,'none',ink,w+10)+path(d,'none',shade,w)+`<g transform="translate(-2 -3)">${path(d,'none',col,w*.64)}</g><g transform="translate(-5 -6)">${path(d,'none','#ffffff77',w*.15)}</g>`
function gear(x,y,r,color=gold,n=12){
 const pts=Array.from({length:n*4},(_,i)=>{const a=Math.PI*2*(i+(i%4===0?.18:i%4===3?-.18:0))/(4*n),rad=i%4===1||i%4===2?r:r*.83;return [Math.cos(a)*rad,Math.sin(a)*rad]})
 return g(x,y,path('M'+pts.join('L')+'Z',color)+c(0,0,r*.59,'#b7671b',4)+c(0,2,r*.52,'#ffe097',3)+repeat(6,i=>spin(i*60,c(0,-r*.37,r*.09,ink,1)))+c(0,0,r*.21,teal,4)+bolt(0,0),'class="gear"')
}
const svg=(view,art)=>`<svg aria-hidden="true" viewBox="${view}" stroke="${ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" fill="none">${art}</svg>`
const shine=(d,w=5)=>path(d,'none','#fff9db',w)
const steam=(x,y)=>g(x,y,path('M0 0C-18 -16 17 -23 1 -41','none','#fff9e7',10),'class="steam"')
function bread(){
 const d='M-58 52V-11C-88 -27 -71 -63 -39 -60Q-10 -70 17 -62C66 -70 89 -28 57 -10V52Q57 62 47 62H-47Q-58 62 -58 52Z'
 return path(d,'#bc541d')+`<g transform="scale(.84 .82)">${path(d,'#ffc461','#713a1c',3)}</g>`+shine('M-53 -29Q-52 -43 -32 -43L-15 -46',6)+[[-32,-14],[10,-34],[34,-9],[-12,3],[24,20],[-27,29],[6,-12]].map(([x,y])=>c(x,y,3,'#e08a32',0)).join('')
}
const toast=()=>g(0,0,
 rect(-88,-18,34,18,6,ink)+rect(53,-18,34,18,6,ink)+
 g(0,-174,spin(-10,bread()),'class="slice"')+
 rect(-106,-141,204,125,30,'#ad2718')+rect(-106,-141,183,118,29,red)+
 path('M-100 -46Q-91 -33 -72 -33H46Q65 -34 74 -51Q71 -23 45 -23H-76Q-96 -23 -100 -46','#d8321b','none')+
 shine('M-94 -106Q-94 -129 -72 -129H25',7)+shine('M41 -129h6',7)+
 rect(82,-112,5,68,2,ink)+g(0,0,rect(82,-92,37,18,8,gold),'class="lever"')+
 c(33,-73,26,cream)+c(33,-73,17,teal,4)+path('M33 -73l8 -10')+
 repeat(3,i=>rect(-83+i*19,-82,7,34,3,ink))+
 rect(-110,-28,214,16,7,'#a7d4c9')+shine('M-98 -22H61',3))
function egg(){
 return path('M-76 0C-93 -21 -70 -41 -43 -40C-30 -64 4 -65 23 -48C58 -56 83 -29 76 -7Q76 14 40 13H-54Z','#fffdf0')+c(-4,-24,28,'#ee8616')+c(-6,-28,23,'#ffbf16',0)+shine('M-20 -33Q-17 -42 -7 -42',6)
}
const pan=()=>rect(-77,-30,155,28,9,dark)+rect(-85,-39,171,24,9,teal)+bolt(-64,-27)+bolt(65,-27)+
 repeat(5,i=>g(i*28-56,-40,path('M-10 0Q-15 -10 0 -27Q18 -7 10 0Z',i%2?red:gold,ink,3)))+
 g(0,0,path('M56 -82l57 -34',ink,ink,18)+path('M83 -98l34 -20','none',ink,27)+path('M83 -98l34 -20','none',red,17)+
 g(-9,-88,egg(),'class="egg"')+path('M-103 -89H81Q72 -55 44 -55H-64Q-91 -55 -103 -89','#365c64')+rect(-109,-94,193,14,7,'#84aaa7')+shine('M-83 -73l12 7h32',4),'class="skillet"')
const coffee=()=>rect(-96,-28,192,26,10,dark)+rect(-96,-32,192,19,8,teal)+bolt(-76,-22)+bolt(76,-22)+
 rect(50,-190,35,157,9,dark)+rect(52,-170,16,134,4,teal)+
 rect(-38,-150,41,35,8,gold)+rect(-45,-134,55,14,5,'#f59421')+
 path('M-17 -116V-90','none','#793616',9).replace('<path','<path class="pour"')+
 rect(-98,-220,192,85,26,dark)+rect(-98,-220,171,78,24,teal)+shine('M-86 -188Q-86 -207 -64 -207H25',6)+
 rect(-105,-228,204,24,10,gold)+shine('M-91 -220H65',4)+c(-16,-173,20,cream,4)+path('M-22 -162Q-28 -171 -15 -179L-10 -185Q1 -169 -22 -162','#713c22',ink,3)+
 path('M33 -88H58C85 -88 71 -45 30 -49',cream)+path('M39 -78H57Q63 -67 37 -61',teal,ink,3)+
 path('M-75 -97H42Q43 -49 14 -36H-45Q-72 -47 -75 -97',cream)+path('M-62 -53Q-1 -38 33 -70Q28 -48 13 -39H-44Z','#eac586','none')+
 rect(-83,-103,132,14,7,'#fffef1')+rect(-84,-43,139,11,5,cream)+path('M-68 -78H35','none',red,6)
const machines={toast,pan,coffee}, original=Object.keys(machines)
let order=[...original]
try{let saved=JSON.parse(localStorage.breakfast);if(saved?.slice().sort().join()===[...original].sort().join())order=saved}catch{}
const bell=()=>rect(-10,-79,20,32,7,gold)+c(0,8,15,red)+path('M-56 0C-24 -20 -54 -60 0 -60C52 -60 26 -20 56 0Z',gold)+path('M19 -52Q22 -19 9 -4H45Q32 -17 31 -35Z','#e18419','none')+rect(-58,-6,116,14,6,'#ffbe32')+shine('M-23 -25Q-23 -45 -8 -47',6)
const marble=()=>c(0,0,31,'#a71f15')+c(-3,-5,25,red,0)+shine('M-18 -8Q-15 -18 -5 -19',8)
const rail='M75 98L423 166'
function gauge(){
 return c(0,4,68,dark)+c(0,0,68,teal)+c(0,0,54,cream)+path('M25 -36Q39 -26 43 -8','none',red,9)+repeat(9,i=>spin(i*28-112,path('M0 -42v8','none',ink,4)))+g(0,0,path('M-8 8L25 -29','none',red,7)+c(0,0,10,gold,4),'class="needle"')
}
function engine(){
 return svg('0 0 820 710',
 '<ellipse cx="440" cy="667" rx="366" ry="21" fill="#ac5e2350" stroke="none"/>'+
 pipe('M164 437V182Q164 155 191 155H308V261H569V357',30)+
 pipe('M399 481V328Q399 298 429 298H729Q769 298 769 340V522',33,gold,'#c56d18')+
 pipe('M541 227V163Q541 100 604 100H1000',32)+
 rect(609,77,26,46,6,gold)+rect(767,77,26,46,6,gold)+
 rect(678,113,18,82,7,'#bd6522')+g(687,242,bell(),'class="bell"')+
 rect(141,220,46,23,6,gold)+rect(141,318,46,23,6,gold)+
 g(287,247,gear(0,0,84,gold,14),'class="drive"')+g(394,302,gear(0,0,48,red,9),'class="reverse"')+
 pipe('M514 206V333',38)+rect(487,238,55,22,5,gold)+
 g(493,290,gauge())+
 path('M440 148H583L538 219H489Z',gold)+path('M543 155L519 216H536L575 155Z','#dc7917','none')+shine('M469 168l21 33',6)+rect(427,137,169,24,10,gold)+shine('M440 145H575',5)+
 spinRail()+g(104,65,marble(),'class="marble"')+
 repeat(2,i=>g(100+i*545,0,rect(-14,595,79,67,12,dark)+rect(-22,640,95,24,9,ink)+rect(-13,635,78,14,5,gold)))+
 rect(55,558,723,81,20,dark)+rect(55,558,723,69,18,teal)+
 repeat(11,i=>bolt(86+i*66,611))+
 rect(26,536,780,62,31,ink)+rect(35,544,762,45,22,'#487079')+
 repeat(15,i=>g(59+i*51,566,c(0,0,18,'#b4d9cd',4)+bolt(0,0),'class="roller"'))+
 order.map((key,i)=>g(157+i*250,538,machines[key]()+(key==='pan'?steam(-47,-147)+steam(-10,-162)+steam(25,-149):''),`class="unit ${key}"`)).join(''))
}
function spinRail(){return g(67,92,spin(11,rect(-5,-1,380,24,9,'#c47122')+rect(-5,-6,380,20,8,gold)+shine('M5 0H359',4)+bolt(24,6)+bolt(344,6)+rect(-12,-53,24,76,9,teal)))}
const names={marble:'Red marble',toast:'Toaster',pan:'Frying pan',coffee:'Coffee maker',bell:'Bell'}
const notes={marble:'Gravity pulls the marble down the slope. It drops into the brass funnel and trips a catch that frees the drive shaft.',toast:'A cam on the shaft pushes the lever down. As the cam turns past the lever, a spring sends the toast up and trips the next switch.',pan:'The next cam lifts the handle of the pan. The pan stops suddenly, but the egg keeps moving until gravity brings it back down.',coffee:'The pump pushes hot water through ground coffee. A valve opens just long enough to fill the cup, then springs shut.',bell:'The last switch releases a little hammer. It strikes the brass shell, making the metal vibrate and the air around it ring.'}
const icons=[gear(25,25,22,gold,9),repeat(3,i=>g(0,10+i*15,path('M5 0H45','none',ink,5)+c([16,34,21][i],0,6,i===1?red:teal,3))),c(20,20,15,'#bdeee1',4)+shine('M12 19Q12 14 17 12',3)+path('M32 32L44 44','none',ink,11)+path('M32 32L44 44','none',red,5),c(25,25,21,gold,4)+c(25,25,16,cream,3)+path('M25 14V26L33 31','none',ink,4)]
const pages=['','order','parts','visit'],labels=['The Engine','Reorder','How it works','Show times']
let muted=false,audio,run,selected=null
function soundIcon(){return svg('0 0 50 50',path('M5 19H13L25 9V41L13 31H5Z',cream,cream,3)+(muted?path('M33 19L45 31M45 19L33 31','none',cream,4):path('M32 17Q39 25 32 33M39 11Q51 25 39 39','none',cream,4)))}
function home(){
 return `<header class="u-edge"><div class="k-stack copy"><h1 class="k-title"><span>The</span> Breakfast<br>Engine</h1><p class="k-lead" id="caption" aria-live="polite">Drop a marble and watch a chain reaction make your breakfast.</p><div class="k-row"><button class="k-button" id="start">Start engine</button><button class="k-button k-second" id="sound" aria-label="${muted?'Turn sound on':'Mute sound'}">${soundIcon()}</button></div></div><div class="u-art scene">${engine()}</div></header>`
}
function illustration(key){
 const art=key==='marble'?g(0,-116,marble(),'class="sampleBall"')+g(-105,-106,spin(12,rect(-6,-1,225,21,9,gold)+bolt(11,9)+bolt(195,9))):key==='bell'?g(0,-68,`<g transform="scale(1.8)">${bell()}</g>`,'class="bell"'):machines[key]()
 return svg('-136 -260 272 279','<ellipse cx="0" cy="1" rx="109" ry="12" fill="#9e4c1c30" stroke="none"/>'+art)
}
function workshop(){
 return `<section class="room u-wide"><h1 class="k-title">Reorder the machines</h1><p>Pick two machines to swap their places.</p><div class="rack">${order.map((k,i)=>`<button class="k-card" data-slot="${i}" aria-pressed="false">${illustration(k)}${names[k]}</button>`).join('')}</div><div class="k-row"><button class="k-button" id="test">Run this order</button><button class="k-button k-second" id="reset">Reset order</button></div><p class="save">Your order is saved on this device.</p></section>`
}
function guide(key){
 return `<section class="room"><h1 class="k-title">How it works</h1><div class="u-split"><nav aria-label="Machine parts" class="k-stack">${['marble',...order,'bell'].map(k=>`<a class="k-button ${k===key?'':'k-second'}" ${k===key?'aria-current="page"':''} href="#parts/${k}">${names[k]}</a>`).join('')}</nav><article class="k-card"><div class="sample">${illustration(key)}</div><div><h2 class="k-title">${names[key]}</h2><p>${notes[key]}</p><button class="k-button" id="demo">Try it</button></div></article></div></section>`
}
function visit(){
 return `<section class="room"><h1 class="k-title">Live show times</h1><p>Sample schedule for the museum’s main gallery.</p><div class="shows k-card"><div>${svg('-75 -85 150 110',bell())}</div><div><h2 class="k-title">Tuesday to Friday</h2><p>10:30 am and 2 pm</p></div><div><h2 class="k-title">Saturday and Sunday</h2><p>10:30 am, noon and 3 pm</p></div></div><div class="u-ask"><h2 class="k-title">At the museum</h2><div class="k-stack">${[['How long is a show?','Allow 15 minutes for the live run and a look inside the engine while the operator resets it.'],['Do I need to book?','The show is included with admission. Come to the main gallery five minutes early for a spot by the rail.'],['Does it run on Mondays?','The workshop closes on Mondays so the crew can clean the pan, oil the gears and test the springs.']].map(([q,a])=>`<details class="k-fold"><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div></section>`
}
const go=routes(hash=>{
 stop();selected=null
 let [page,key]=hash.split('/'),i=Math.max(0,pages.indexOf(page))
 $('.u-tabs').innerHTML=pages.map((p,j)=>`<a class="k-card" href="#${p}" ${i===j?'aria-current="page"':''} ${j?'':'data-home'}>${svg('0 0 50 50',icons[j])}<span>${labels[j]}</span></a>`).join('')
 main.innerHTML=[home,workshop,()=>guide(Object.hasOwn(names,key)?key:'marble'),visit][i]()
 return {title:i?labels[i]+' | The Breakfast Engine':'The Breakfast Engine',focus:$('h1')}
})
function chime(freq,length=.16,type='sine'){
 if(muted||!window.AudioContext)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume()
 const t=audio.currentTime,o=audio.createOscillator(),v=audio.createGain()
 o.type=type;o.frequency.value=freq;v.gain.setValueAtTime(.08,t);v.gain.exponentialRampToValueAtTime(.0001,t+length)
 o.connect(v).connect(audio.destination);o.start();o.stop(t+length)
}
function stop(){if(run)cancelAnimationFrame(run.frame);run=null}
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
function move(el,frames,duration){
 if(!el)return
 const a=el.animate(frames,{duration,easing:'ease-in-out',fill:'forwards'})
 run.animations.push(a)
}
function trigger(key,root){
 const q=s=>root.querySelector(s)
 chime({toast:520,pan:320,coffee:210,bell:1200,marble:700}[key],key==='bell'?1.8:.4,'triangle')
 if(reduced()){root.classList.add('lit');return}
 const bounce=(s,t)=>move(q(s),[{transform:'none'},{transform:t},{transform:'none'}],1100)
 if(key==='toast'){
 move(q('.slice'),[{translate:'0 0'},{translate:'0 79px',offset:.35},{translate:'0 79px',offset:.52},{translate:'0 -57px',offset:.74},{translate:'0 0'}],1380)
 bounce('.lever','translateY(35px)')
 }else if(key==='pan'){
 move(q('.egg'),[{translate:'0 0',rotate:'0deg'},{translate:'0 -126px',rotate:'180deg'},{translate:'0 0',rotate:'360deg'}],1350)
 bounce('.skillet','rotate(-8deg)')
 }else if(key==='coffee'){
 move(q('.pour'),[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.84},{opacity:0}],1450)
 }else if(key==='bell')move(q('.bell'),[0,-23,20,-14,9,-4,0].map(a=>({rotate:a+'deg'})),1250)
 else move(q('.sampleBall'),[{translate:'0 0'},{translate:'69px 15px'},{translate:'0 0'}],1300)
}
function start(){
 if(run){
 run.paused=!run.paused
 run.animations.forEach(a=>{if(a.playState!=='finished')run.paused?a.pause():a.play()})
 $('#start').textContent=run.paused?'Resume':'Pause'
 if(!run.paused){run.last=performance.now();tick(run.last)}
 return
 }
 $('.scene').innerHTML=engine()
 run={last:performance.now(),elapsed:0,stage:-1,animations:[],paused:false}
 $('#start').textContent='Pause'
 chime(425)
 if(!reduced()){
 move($('.marble'),[{translate:'0 0'},{translate:'324px 63px',offset:.61},{translate:'408px 49px',offset:.77},{translate:'408px 99px',scale:'1',offset:.9},{translate:'408px 160px',scale:'0'}],1750)
 for(const s of ['.drive','.reverse','.roller','.needle'])document.querySelectorAll(s).forEach(el=>move(el,[{rotate:'0deg'},{rotate:'0deg',offset:.2},{rotate:(s==='.reverse'?-840:s==='.needle'?-93:540)+'deg'}],7300))
 }
 tick(run.last)
}
function tick(t){
 if(!run||run.paused)return
 run.elapsed+=Math.max(0,t-run.last);run.last=t
 const stage=Math.floor(run.elapsed/1780)
 if(stage!==run.stage){
 run.stage=stage
 document.querySelectorAll('.lit').forEach(el=>el.classList.remove('lit'))
 if(stage>=5){stop();$('#start').textContent='Run again';$('#caption').textContent='Breakfast is ready! Try swapping the machines.';return}
 const key=['marble',...order,'bell'][stage]
 $('#caption').textContent={marble:'The marble drops into the funnel and frees the gears.',toast:'The spring lets go and the toast pops up.',pan:'The pan flicks up and flips the egg.',coffee:'The valve opens and coffee pours into the cup.',bell:'The last switch rings the breakfast bell.'}[key]
 if(stage)trigger(key,key==='bell'?$('.scene'):$('.'+key))
 }
 run.frame=requestAnimationFrame(tick)
}
function save(){
 main.innerHTML=workshop()
 try{localStorage.breakfast=JSON.stringify(order)}catch{$('.save').textContent='This order lasts until you reload.'}
 selected=null
}
main.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 if(b.id==='start')start()
 if(b.id==='sound'){muted=!muted;b.innerHTML=soundIcon();b.ariaLabel=muted?'Turn sound on':'Mute sound';chime(550)}
 if(b.id==='test'){go('');start()}
 if(b.id==='reset'){order=[...original];save();$('#reset').focus();news('Original order restored.')}
 if(b.id==='demo'){
 const sample=$('.sample'),key=location.hash.split('/')[1]||'marble'
 sample.classList.remove('lit');sample.getAnimations({subtree:true}).forEach(a=>a.cancel())
 run={animations:[]};trigger(Object.hasOwn(names,key)?key:'marble',sample)
 if(reduced())news(notes[key]?.split('.')[0]||'The marble trips the catch.')
 }
 if(b.hasAttribute('data-slot')){
 const i=Number(b.dataset.slot)
 if(selected===null){selected=i;b.setAttribute('aria-pressed',true)}
 else if(selected===i){selected=null;b.setAttribute('aria-pressed',false)}
 else{[order[i],order[selected]]=[order[selected],order[i]];save();$('[data-slot="'+i+'"]').focus();news('Machines swapped.')}
 }
})
