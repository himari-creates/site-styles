const main=document.querySelector('main'), names=['Arthur Pike','Mabel Finch','Kit Bell'],pics=['arthur','mabel','kit']
const clip='<svg class="clip" aria-hidden="true"><use href="#clip"/></svg>'
const stamp='<img class="stamp" src="stamp.webp" alt="">'
const photo='<img class="silver marrow" src="marrow.webp" alt="A striped prize marrow wearing its rosette">'
let scene='desk', person=0, choice=-1, solved=false, revealed=false, busy=false, route=-1
const testimony=[
 ['Retired signalman','“I was in the hall when they tested the loudspeaker. Mabel was there too, folding raffle tickets. At least, her big green coat was on the chair. I never actually saw her face.”','Second in the marrow class, six years running. Told the judges this year’s winner was “mostly rain”.','The hall microphone picked up Arthur correcting the chairman’s pronunciation of courgette.'],
 ['Show secretary','“I hung my coat up in the hall and went to count the bunting in the tool shed. I heard the quarter chime from there. Kit trundled past with a harrow just afterwards, heading for the gate.”','Asked twice whether the champion could be moved indoors. Forecast overnight low of three degrees.','No lock on the shed. The bunting was still in its sealed parcel this morning.'],
 ['Grocer’s assistant','“I went straight out through the east gate on foot. I signed for the milk there. I didn’t go near the tool shed, and I certainly didn’t have a harrow.”','Offered ten shillings for the marrow on behalf of his employer. The grower declined.','The milkman remembers Kit making him wait while he counted every bottle.']
]
function print(){
 let d=''
 for(let i=1;i<=27;i++){
 const a=i*1.54,b=i*2.05
 d+='<ellipse cx="'+(51+Math.sin(i*.15)*5)+'" cy="60" rx="'+a+'" ry="'+b+'" stroke-dasharray="'+(20+i*2)+' 2 9 1"/>'
 }
 return '<svg class="finger" viewBox="0 0 100 120" fill="none" stroke="currentColor" stroke-width="1.12" aria-hidden="true">'+d+'</svg>'
}
function plan(){
 let detail=''
 for(let j=0;j<2;j++)for(let i=0;i<6;i++){
 let x=24+i*106,y=28+j*210
 detail+='<g transform="translate('+x+' '+y+') rotate('+(i%3-1)+')"><rect width="90" height="124" fill="url(#rows)" stroke-width="2"/><rect x="7" y="7" width="28" height="20" fill="#9ca88c"/><path d="M7 17h28M21 7v20"/>'
 for(let n=0;n<6;n++)detail+='<circle cx="'+(13+n*12)+'" cy="110" r="5" fill="#a3ad82"/>'
 detail+='</g>'
 }
 return `<svg class="survey" viewBox="0 0 676 400" role="img" aria-label="Minimum times from pump to hall six minutes, east gate four minutes, tool shed two minutes. Plot six is immediately north of the pump.">
 <defs><pattern id="rows" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path d="M0 0V8" stroke="#52735e" stroke-width="2" opacity=".62"/></pattern></defs>
 <g stroke="#354f40" fill="none"><path d="M14 166V17H662V166M14 220V374H662V220" stroke-width="4" stroke-dasharray="10 3"/>${detail}
 <path d="M20 183H655M345 190L474 288" stroke="#89342a" stroke-width="4" stroke-dasharray="9 6"/>
 <path d="M215 16L216 375M455 16L456 375" stroke-width="3" opacity=".5"/>
 </g>
 <g font-family="Courier Prime" font-size="28" font-weight="bold" text-anchor="middle" fill="#243a32">
 ${[[65,195,'Hall'],[335,195,'Pump'],[595,195,'East gate'],[508,309,'Tool shed'],[285,103,'Plot 6']].map(([x,y,t])=>`<rect x="${x-t.length*9-4}" y="${y-24}" width="${t.length*18+8}" height="34" fill="#f7ebc8"/><text x="${x}" y="${y}">${t}</text>`).join('')}
 </g>
 <g fill="#99251b" font-family="Caveat" font-size="34" font-weight="700"><text x="141" y="216">6 min</text><text x="403" y="216">4 min</text><text x="326" y="278">2 min</text></g>
 <path d="M323 62C257 35 190 91 229 124S361 141 351 83Q340 42 272 52" stroke="#b72b1b" stroke-width="5" fill="none"/>
 </svg>`
}
const portrait=i=>`<img class="silver portrait" src="${pics[i]}.webp" alt="${names[i]}">`
function desk(){return `<section class="desk">
<div class="back paper manila"><div class="tab paper manila typed">Little Wick • 1956</div></div>
<div class="file paper manila"><h1>The missing<br>marrow</h1><div class="imprint status">${solved?'Solved':'Unsolved'}</div>${print()}<div class="holes"></div></div>
<button class="exhibit paper object" data-go="case" style="--r:-9deg">${photo}<span class="ink">Last seen on plot 6</span><span class="typed">Case notes</span>${clip}</button>
<button class="map paper object" data-go="plan" style="--r:8deg"><span class="typed">Allotment plan</span>${plan()}<i class="crease"></i></button>
<button class="times paper carbon object" data-go="time" style="--r:5deg"><span class="typed">Timeline</span><span class="log">8.10 Last photo<br>8.15 <i class="censor"></i><br>8.18 Alarm raised</span>${clip}</button>
<button class="strip object" data-go="people" style="--r:6deg"><span class="tape ink">Suspects</span>${pics.map((_,i)=>portrait(i)).join('')}</button>
<button class="charge object" data-go="charge" style="--r:-7deg">${stamp}<span class="paper ink">${solved?'Read verdict':'Make an accusation'}</span></button></section>`}
function scratch(){
 let b=document.querySelector('#scratch'),c=b.querySelector('canvas'),ctx=c.getContext('2d')
 function open(){revealed=true;c.hidden=true;b.nextElementSibling.textContent='Signed in person';b.setAttribute('aria-label','Signed by Kit Bell')}
 if(revealed)return open()
 ctx.fillStyle='#211f1c'
 for(let y=5;y<117;y+=3)ctx.fillRect(Math.random()*14,y,450+Math.random()*16,6)
 ctx.globalCompositeOperation='destination-out'
 let drag=false,moved=false
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);drag=true;moved=false}
 b.onpointermove=e=>{
 if(!drag)return
 moved=true
 let r=c.getBoundingClientRect()
 ctx.beginPath();ctx.arc((e.clientX-r.left)*480/r.width,(e.clientY-r.top)*120/r.height,45,0,Math.PI*2);ctx.fill()
 let a=ctx.getImageData(0,0,480,120).data,n=0
 for(let i=3;i<a.length;i+=32)if(!a[i])n++
 if(n>2850)open()
 }
 b.onpointerup=()=>drag=false
 b.onclick=e=>{if(!e.detail||!moved)open()}
}
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion: reduce)')
const out='<button class="return ink tape" data-go="desk" data-home>Back to desk</button>'
const found=new Set()
const clues=[
 [28,49,'One boot tread','Only one set of prints. The thief worked alone.'],
 [78,46,'Harrow track','Fresh grooves run from plot 6 to the pump.'],
 [50,73,'Coat button','White china. Standard issue on every show coat.']
]
function notes(){return `<div class="enlargement paper"><div id="ground" tabindex="0" role="group" aria-label="Move the magnifier with the keyboard. Press Enter for the next trace."><img class="silver" src="ground.webp" alt="The soil just below the empty marrow table"><div id="lens"><i></i></div></div><div class="ink caption">Beneath the table, plot 6</div>${clip}</div>
<article class="findings paper"><h2>Case notes</h2><p>On the eve of the show, forty pounds of prize marrow vanished. Only three people were inside the fence. One took it.</p><b>Move the glass over the soil.</b><div id="clues" aria-live="polite"></div><button id="weight" class="ink">Forty pounds. Really?</button></article>`}
function inspect(){
 const g=$('#ground'),lens=$('#lens')
 let x=48,y=33
 function mark(){
 $('#clues').innerHTML=clues.map(([a,b,n,t],i)=>found.has(i)?`<p><strong class="ink">${n}</strong> ${t}</p>`:'<p class="emptyline"></p>').join('')
 found.forEach(i=>{if(!$('#ring'+i))g.insertAdjacentHTML('beforeend',`<i class="ring" id="ring${i}" style="left:${clues[i][0]}%;top:${clues[i][1]}%"></i>`)})
 }
 function move(a,b,detect=true){
 x=Math.max(0,Math.min(100,a));y=Math.max(0,Math.min(100,b))
 lens.style.left=x+'%';lens.style.top=y+'%'
 let w=g.clientWidth*2,h=g.clientHeight*2
 lens.style.backgroundSize=w+'px '+h+'px'
 lens.style.backgroundPosition=(lens.clientWidth/2-w*x/100)+'px '+(lens.clientHeight/2-h*y/100)+'px'
 if(detect)clues.forEach(([cx,cy],i)=>{if(!found.has(i)&&Math.hypot((cx-x)*g.clientWidth/100,(cy-y)*g.clientHeight/100)<lens.offsetWidth*.51){found.add(i);mark()}})
 }
 g.onpointerdown=g.onpointermove=e=>{
 let r=g.getBoundingClientRect();move((e.clientX-r.left)*100/r.width,(e.clientY-r.top)*100/r.height)
 }
 g.onkeydown=e=>{
 if(e.key==='Enter'||e.key===' '){e.preventDefault();let c=clues.find((_,i)=>!found.has(i))||clues[0];move(c[0],c[1])}
 if(e.key.startsWith('Arrow')){e.preventDefault();move(x+({'ArrowLeft':-4,'ArrowRight':4}[e.key]||0),y+({'ArrowUp':-4,'ArrowDown':4}[e.key]||0))}
 }
 mark();move(x,y,false)
 $('#weight').onclick=e=>e.target.textContent='Forty and a quarter. We deducted the ribbon.'
}
function statement(){
 const [job,words,motive,check]=testimony[person]
 return `<article class="statement paper"><h2>${names[person]}</h2><b>${job}</b><blockquote>${words}</blockquote><p>${motive}</p><p class="ink">${check}</p>${clip}</article>`
}
function people(){
 return `<div class="reel"><div class="frames" role="group" aria-label="Suspect photographs">${names.map((name,i)=>`<button data-person="${i}" aria-pressed="${i===person}">${portrait(i)}<span class="tape ink">${name}</span></button>`).join('')}</div></div>${statement()}`
}
function showPerson(i,focus=false){
 const frames=$('.frames')
 if(!frames)return
 person=i
 if(scene==='people'&&!restoring)history.replaceState({view:'people',id:i},'','#people/'+(i+1))
 const chosen=frames.children[i]
 for(const b of frames.children)b.setAttribute('aria-pressed',b===chosen)
 $('.statement').outerHTML=statement()
 if(focus)chosen.focus({preventScroll:true})
 frames.scrollTop=chosen.offsetTop-(frames.clientHeight-chosen.offsetHeight)/2
}
function mountReel(){
 const frames=$('.frames')
 showPerson(person)
 let drag
 frames.onpointerdown=e=>{
  if(e.pointerType!=='mouse')return
  drag={y:e.clientY,top:frames.scrollTop}
 }
 frames.onpointermove=e=>{
  if(!drag||!e.buttons||Math.abs(e.clientY-drag.y)<5)return
  frames.setPointerCapture(e.pointerId)
  frames.style.scrollSnapType='none'
  frames.scrollTop=drag.top+drag.y-e.clientY
 }
 frames.onpointerup=frames.onpointercancel=()=>{
  drag=null
  frames.style.scrollSnapType=''
 }
 frames.onscrollend=()=>{
  if(drag||!frames.isConnected)return
  const mid=frames.scrollTop+frames.clientHeight/2
  const index=[...frames.children].findIndex(b=>Math.abs(b.offsetTop+b.offsetHeight/2-mid)<b.offsetHeight/2)
  if(index>=0&&index!==person)showPerson(index)
 }
 frames.onfocusin=e=>{if(e.target.matches(':focus-visible'))showPerson(+e.target.dataset.person)}
}
const events=[
 [10,'Last photograph','Mrs Dodd pins on the rosette, takes a photograph and leaves the allotments.'],
 [12,'Sound test','Arthur corrects the chairman’s pronunciation of courgette. Both voices are on the hall recording.'],
 [15,'Quarter chime','The watchman sees a figure wheeling the striped marrow past the pump on a garden harrow. A hat hides the face.'],
 [17,'Milk delivery','The milkman hands over twelve pints at the east gate. He gets a signature on the spot.'],
 [18,'Alarm raised','Mrs Dodd returns to plot 6. The table is bare. Nobody else has come through the gates.']
]
let tick=15
function dial(small=false){
 let marks=''
 for(let i=0;i<60;i++){
 let a=i*Math.PI/30
 marks+=`<path transform="rotate(${i*6} 250 250)" d="M250 14v${i%5?13:25}" stroke="#26231e" stroke-width="${i%5?2:7}"/>`
 if(i%5===0)marks+=`<text x="${250+175*Math.sin(a)}" y="${250-175*Math.cos(a)+15}" text-anchor="middle" font-family="Courier Prime" font-size="${small?42:57}" font-weight="bold">${small?i/5:i/5||12}</text>`
 }
 return `<div class="dial"><svg viewBox="0 0 500 500" aria-hidden="true">${marks}${small?'':'<path id="hour" d="M241 275L239 156L250 114L261 156L259 275Z"/><text x="250" y="151" font-family="Special Elite" font-size="18" text-anchor="middle">Little Wick</text>'}<path id="hand" d="M245 294L244 85L250 28L256 85L255 294Z" fill="#a22a1c"/><circle cx="250" cy="250" r="14" fill="#2a241f"/><circle cx="250" cy="250" r="6" fill="#cb994a"/></svg></div>`
}
function time(){return `<div class="clock">${dial()}</div><article class="chronicle paper carbon"><h2>Friday evening</h2><div class="entries">${events.map(([m,t,d])=>`<button data-minute="${m}" aria-pressed="${m===tick}"><strong>8.${m}</strong><span><b>${t}</b>${d}</span></button>`).join('')}</div>${clip}</article><aside class="receipt paper"><h3 class="typed">East gate dairy receipt</h3>8.17 pm · Received by<button id="scratch" class="ink" aria-label="Reveal signature">Kit Bell<canvas width="480" height="120"></canvas></button><div>${revealed?'Signed in person':'Rub out the black ink'}</div>${clip}</aside>`}
function setTime(n){
 tick=n;$('#hand').style.transform='rotate('+n*6+'deg)';$('#hour').style.transform='rotate('+(240+n/2)+'deg)'
 all('[data-minute]').forEach(el=>el.setAttribute('aria-pressed',+el.dataset.minute===tick))
}
const stops=[[50,47,'Pump',0],[10,47,'Hall',6],[90,47,'East gate',4],[67,78,'Tool shed',2]]
function garden(){
 let beds=''
 for(let j=0;j<2;j++)for(let i=0;i<8;i++){
 let x=12+123*i,y=19+j*365
 if(j&&[4,5].includes(i))continue
 let plants=''
 let crop=(i+3*j)%4
 for(let k=0;k<18;k++){
 const u=k%3*30+20,v=53+Math.floor(k/3)*27
 if(crop===1){if(k%3===1)plants+=`<path d="M9 ${v}q44 -5 89 1m-89 8q42 -5 89 1" stroke="#586d39" stroke-width="4" fill="none"/>`;continue}
 if(crop===2){if(k%2===0)plants+=`<g transform="translate(${u+4} ${v+4})"><circle r="18" fill="#92a170" stroke="#4f6643"/><circle r="12" fill="url(#hatch)"/><path d="M-8 4L7 -5M0 -9V8" stroke="#4f6643"/></g>`;continue}
 plants+=`<g transform="translate(${u} ${v}) rotate(${k*71+i*52})"><path d="M0 0Q-20 -10 -9 5Q-4 12 0 0Q12 19 10 1Q8 -4 0 0Q5 -18 -5 -9Z" fill="${(i+j)%3?'#869364':'#b8aa66'}" stroke="#405a3a" stroke-width="1.2"/><circle r="3" fill="#dfdb9f"/></g>`
 }
 beds+=`<g transform="translate(${x} ${y}) rotate(${i%3-1})" stroke="#47593c"><rect width="108" height="218" fill="url(#hatch)" stroke-width="2"/><path fill="#878c78" d="M6 6h46v30H6zM6 21h46M29 6v30"/>${plants}</g>`
 }
 return `<svg preserveAspectRatio="none" viewBox="0 0 1000 620" aria-hidden="true"><defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(28)"><path d="M0 0V7" stroke="#536d43" opacity=".44" stroke-width="2"/></pattern></defs>${beds}<path d="M0 250H1000M0 350H490L654 535H740M1000 350H640L744 456" fill="none" stroke="#526649" stroke-width="3" stroke-dasharray="7 4"/><g fill="none" stroke="#8b412c" stroke-width="4" stroke-dasharray="10 6"><path d="M100 291H900M500 291L670 484"/></g><path id="thread" fill="none" stroke="#b22b16" stroke-width="6" stroke-linecap="round"/></svg>`
}
// Little surveyor’s pictographs printed on the four destinations.
const stopArt=['M7 22V7h7v15M5 22h12M4 7h13l4 4M10 7V3h7l4 2','M2 9l10-7 10 7H2M5 10v10m5-10v10m4-10v10m5-10v10M2 21h20','M3 22V3m18 19V3M3 7h18v12H3L21 7M8 7v12M16 7v12','M2 10l10-7 10 7M5 9v12h14V9m-9 12v-8h5v8']
function survey(){return `<div class="atlas paper"><i class="crease"></i><h2>Little Wick allotments</h2><div class="paths">${garden()}${stops.map(([x,y,n,m],i)=>`<button data-stop="${i}" style="left:${x}%;top:${y}%"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="${stopArt[i]}"/></svg>${n}</button>`).join('')}<span class="plot ink">Plot 6</span><span class="shed"></span><span class="north" aria-hidden="true">N<svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="29" stroke="currentColor" fill="none"/><path d="M40 0L49 44L40 36L31 44ZM0 40L40 36L80 40L44 44L40 80L36 44Z" fill="currentColor"/></svg></span><div id="pin"></div></div>
<div class="directions"><b>Drag the pin or tap a place.</b><br>Fastest times from the pump at 8.15 pm.</div>
<aside class="watch"><button id="reset" aria-label="Reset stopwatch">${dial(true)}<span class="ink">Reset</span></button><output></output></aside></div>`}
function navigate(){
 let leg=0,f=0,minutes=0,offsetX=0,offsetY=0
 const p=$('.paths')
 function travel(i,t){
 let old=f*stops[leg][3],now=t*stops[i][3]
 minutes+=leg===i?Math.abs(old-now):old+now
 leg=i;f=t
 let [x,y]=stops[i];x=50+(x-50)*f;y=47+(y-47)*f
 $('#pin').style.cssText='left:'+x+'%;top:'+y+'%'
 $('#thread').setAttribute('d','M500 291.4L'+x*10+' '+y*6.2)
 $('#hand').style.transform='rotate('+minutes*30+'deg)'
 let secs=Math.round(minutes*60),arr=secs+15*60
 $('output').innerHTML=Math.floor(secs/60)+' min '+String(secs%60).padStart(2,'0')+' s<br>Arrival '+(8+Math.floor(arr/3600))+'.'+String(Math.floor(arr/60)%60).padStart(2,'0')+' pm'
 }
 function drag(e){
 let svg=p.querySelector('svg')
 let pt=new DOMPoint(e.clientX-offsetX,e.clientY-offsetY).matrixTransform(svg.getScreenCTM().inverse())
 let r={width:p.clientWidth,height:p.clientHeight},x=(pt.x/1000-.5)*r.width,y=(pt.y/620-.47)*r.height,best=Infinity,pick
 stops.slice(1).forEach(([a,b],j)=>{
 let dx=(a-50)*r.width/100,dy=(b-47)*r.height/100
 let t=Math.max(0,Math.min(1,(x*dx+y*dy)/(dx*dx+dy*dy)))
 if(t>.94)t=1;if(t<.06)t=0
 let dist=Math.hypot(x-t*dx,y-t*dy)
 if(dist<best){best=dist;pick=[j+1,t]}
 })
 travel(...pick)
 }
 p.onpointerdown=e=>{
 if(e.target.closest('button'))return
 p.setPointerCapture(e.pointerId)
 offsetX=offsetY=0
 if(e.target.id==='pin'){
 const pos=new DOMPoint(parseFloat(e.target.style.left)*10,parseFloat(e.target.style.top)*6.2).matrixTransform(p.querySelector('svg').getScreenCTM())
 offsetX=e.clientX-pos.x;offsetY=e.clientY-pos.y
 }else drag(e)
 }
 p.onpointermove=e=>{if(p.hasPointerCapture(e.pointerId))drag(e)}
 all('[data-stop]').forEach(b=>b.onclick=()=>travel(+b.dataset.stop,1))
 $('#reset').onclick=()=>{minutes=leg=f=0;travel(0,0)}
 travel(0,0)
}
function charge(){return `<article class="form paper"><h2>Charge sheet</h2><p>Removal of one prize marrow from plot 6, Little Wick.</p><div class="candidates">${names.map((n,i)=>`<button data-pick="${i}" aria-pressed="${i===choice}">${portrait(i)}<span>${n}</span></button>`).join('')}</div>
<div id="accuse" class="ink" aria-live="polite"></div><div id="seal"></div>${print()}${clip}</article><button id="file" aria-label="Stamp accusation">${stamp}</button>`}
function holdStamp(){
 const b=$('#file')
 let startX,startY
 b.onpointerdown=e=>{
 if(busy||b.disabled)return
 b.setPointerCapture(e.pointerId)
 startX=e.clientX;startY=e.clientY
 b.style.transition='none'
 }
 b.onpointermove=e=>{
 if(b.hasPointerCapture(e.pointerId))b.style.translate=(e.clientX-startX)+'px '+(e.clientY-startY)+'px'
 }
 b.onpointerup=e=>{if(b.hasPointerCapture(e.pointerId))strike()}
 b.onpointercancel=()=>{b.style.translate='';b.style.transition=''}
}
function pick(i){
 choice=i
 all('[data-pick]').forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
 $('#accuse').textContent=i<0?'Choose a suspect, then press the stamp.':'I accuse '+names[i]+'.'
 $('#file').disabled=i<0
 $('.chargeview').classList.toggle('ready',i>=0)
}
function report(){
 let right=choice===1
 solved=right
 const headlines=['Pike cleared by his own voice','Marrow found under coat','Milk round clears Bell']
 const stories=['At 8.12 Arthur was correcting the chairman in the hall. The thief passed the pump just three minutes later. Even at a run, Arthur needed six.','Arthur needed six minutes from the hall and had three. Kit needed four minutes to reach the gate and had two. Only Mabel could have passed the pump at 8.15.','Kit signed for the milk at the east gate at 8.17. Even running from the pump at 8.15, he could only have arrived at 8.19.']
 $('.status').textContent=solved?'Solved':'Unsolved'
 $('.charge span').textContent=solved?'Read verdict':'Make an accusation'
 $('.chargeview').insertAdjacentHTML('beforeend',`<article class="news paper"><div class="mast">The Little Wick Gazette</div><h2>${headlines[choice]}</h2><div class="columns"><figure>${right?photo:portrait(choice)}<figcaption class="ink">${right?'Safe and sound at the show':names[choice]+', cleared'}</figcaption></figure><div><p>${stories[choice]}</p><p>${right?'The secretary admitted wheeling the champion to the tool shed. “Frost,” she said. “Have you any idea what that does to a marrow?”':'The committee has returned the charge sheet. The search for Mrs Dodd’s champion continues.'}</p>${right?'':'<button class="ink" id="retry">Amend the charge</button>'}</div></div></article>`)
 $('.form').inert=true;$('#file').hidden=true
 if(!solved)$('#retry').onclick=()=>{choice=-1;render('charge');if(document.body.classList.contains('keyboard'))$('[data-pick]').focus()}
 if(!calm.matches&&scene==='charge')$('.news').animate([{transform:'translateY(110%) rotate(12deg)'},{transform:'rotate(-2deg)'}],{duration:370,easing:'cubic-bezier(.18,.82,.19,1)'})
}
async function strike(){
 if(busy||choice<0||$('.news'))return
 busy=true
 const b=$('#file'),seal=$('#seal'),r=b.getBoundingClientRect(),s=seal.getBoundingClientRect()
 b.style.pointerEvents='none'
 let x=s.left+s.width/2-r.left-r.width/2,y=s.top+s.height/2-r.top-r.height*.8
 if(!calm.matches)await b.animate([{transform:'none'},{transform:'translate('+x+'px,'+(y-90)+'px) scale(1.24) rotate(-8deg)',offset:.76},{transform:'translate('+x+'px,'+y+'px) scale(.91)'}],{duration:350,fill:'forwards'}).finished
 seal.innerHTML='<span class="imprint">Filed</span>'
 if(!calm.matches){
 $('.chargeview').animate([{translate:'0 7px'},{translate:'-5px -4px'},{translate:'3px 2px'},{translate:'0 0'}],{duration:170})
 await b.animate([{opacity:1},{opacity:0,translate:'60px -95px'}],{duration:200,fill:'forwards'}).finished
 await new Promise(r=>setTimeout(r,230))
 }
 report();busy=false
 if(document.body.matches('.keyboard'))(solved?$('.return'):$('#retry')).focus({preventScroll:true})
}
const pages={case:notes,people,plan:survey,time,charge}
main.innerHTML='<div id="world">'+desk()+'</div><div id="detail" hidden></div>'
let world=$('#world'),detail=$('#detail')
function render(dest){
 detail.hidden=false
 detail.scrollTop=0
 detail.className=dest==='charge'?'chargeview':dest
 detail.innerHTML=out+pages[dest]()
 if(dest==='case')inspect()
 if(dest==='plan')navigate()
 if(dest==='time'){scratch();setTime(tick)}
 if(dest==='people')mountReel()
 if(dest==='charge'){if(solved){pick(choice);report();}else {pick(choice);holdStamp()}}
}
function camera(key){
 const el=$('[data-go="'+key+'"]'),box=el.getBoundingClientRect(),w=innerWidth,h=innerHeight
 const x=box.left+box.width/2,y=box.top+box.height/2
 const zoom=Math.min(2.65,Math.max(1.52,w/box.width*.77)),angle=-Math.atan2(new DOMMatrix(getComputedStyle(el).transform).b,1)*45
 const focus='translate('+w/2+'px,'+h/2+'px) rotate('+angle+'deg) scale('+zoom+') translate('+-x+'px,'+-y+'px)'
 return focus
}
let shot
function go(dest){
 if(busy||dest===scene)return
 busy=true
 if(!restoring)history.replaceState({...(history.state||readAddress()),scroll:detail.scrollTop},'')
 recordView(dest, dest==='desk')
 const back=dest==='desk',key=back?scene:dest
 if(!back){
 shot=camera(key)
 world.inert=true
 render(dest)
 }
 world.style.transform=back?'none':shot
 scene=dest
 if(back){detail.hidden=true;detail.replaceChildren();world.inert=false}
 busy=false
 if(document.body.matches('.keyboard'))$(back?'[data-go="'+key+'"]':'.return').focus({preventScroll:true})
}
main.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||busy)return
 if(b.dataset.go){
 if(b.dataset.go==='people'&&e.target.matches('.portrait'))person=all('.strip img').indexOf(e.target)
 return go(b.dataset.go)
 }
 if(b.hasAttribute('data-person'))showPerson(+b.dataset.person)
 if(b.dataset.minute)setTime(+b.dataset.minute)
 if(b.dataset.pick)pick(+b.dataset.pick)
 if(b.id==='file')strike()
})
document.addEventListener('keydown',e=>{
 if(e.key==='Tab'||e.key.startsWith('Arrow'))document.body.classList.add('keyboard')
 if(e.key==='Escape')go('desk')
 if(scene==='people'&&!busy&&e.key.startsWith('Arrow')){e.preventDefault();showPerson((person+(['ArrowLeft','ArrowUp'].includes(e.key)?2:1))%3,true)}
})
document.addEventListener('pointerdown',()=>document.body.classList.remove('keyboard'),true)
window.addEventListener('resize',()=>{
 if(scene==='desk'||busy)return
 world.style.transform='none';shot=camera(scene);world.style.transform=shot
 if(scene==='case')inspect()
})
if(!calm.matches)all('.desk>*').forEach((el,i)=>el.animate([{translate:'-12px -34px',opacity:.45},{translate:'0 0',opacity:1}],{duration:520,delay:i*66,fill:'backwards',easing:'cubic-bezier(.18,.8,.25,1)'}))

// Home starts a new visit. Back restores the scene it came from.
function readAddress(){
  const [view,number]=location.hash.slice(1).split('/')
  if(!['case', 'plan', 'time', 'people', 'charge'].includes(view))return {}
  return {view,id:view==='people' && /^[1-3]$/.test(number)?+number-1:0}
}
history.scrollRestoration='manual'
if(!history.state && location.hash)history.replaceState(readAddress(),'')
let restoring=false
const siteTitle=document.title
function recordView(view, closing){
  document.title=closing ? siteTitle : (view[0].toUpperCase()+view.slice(1))+' — '+siteTitle
  if(restoring)return
  const path=view==='people'?view+'/'+(person+1):view
  history.pushState(closing ? {} : {view,id:person},'',closing ? location.href.split('#')[0] : '#'+path)
  window.scrollTo(0,0)
}
addEventListener('popstate',()=>{
  if(!history.state?.view)document.title=siteTitle
  function sync(){
    if(busy){setTimeout(sync,40);return}
    const {view,id}=history.state||readAddress()
    if(scene===(view||'desk'))return
    restoring=true
    try{
      if(view==='people')person=id
      go(view||'desk')
      const savedTop=history.state?.scroll
      if(savedTop)requestAnimationFrame(()=>{detail.scrollTop=savedTop})
    }finally{restoring=false}
  }
  sync()
})

if(history.state?.view)dispatchEvent(new PopStateEvent('popstate'))
