document.documentElement.style.setProperty("--burst","polygon("+Array.from({length:40},(_,i)=>{let a=i*Math.PI/20,r=i%2?42:50;return (50+r*Math.cos(a))+"% "+(50+r*Math.sin(a))+"%"}).join(",")+")")
const main=document.querySelector('main')
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const ink='#102b3c',cream='#fff1ce',red='#df3922',gold='#ffbf25'
const star='<path fill="currentColor" d="M0-20 5-6 20-6 8 3 12 17 0 9-12 17-8 3-20-6-5-6Z"/>'
const printDefs=`<defs><pattern id="shade" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(25)"><circle r="1.45" cx="2" cy="2" fill="${ink}" opacity=".58"/></pattern><linearGradient id="paint" x2="0" y2="1"><stop stop-color="#ff7442"/><stop offset=".25" stop-color="#ec4326"/><stop offset=".74" stop-color="#cb291b"/><stop offset="1" stop-color="#782322"/></linearGradient></defs>`
function sister(x,y,mirror){
return `<g transform="translate(${x} ${y}) scale(${mirror?-1:1} 1)" stroke="${ink}" stroke-linejoin="round" stroke-width="2.6" fill="${ink}">
<path d="M-12 0V-60H12V0M-30 0L-11-56M30 0L11-56" fill="none"/>
<path d="M-11-77Q-17-60-9-44L-17-7L-23-2Q-25 2-10 0L0-42 10-2Q23 3 23-2L16-8 10-43Q18-69 11-77Z"/>
<path d="M-10-60L-13-44-15-15-8-45 -6-59M4-61L10-41 14-18 12-46 10-59" fill="#588399" stroke="none"/>
<path d="M-10-67Q-6-79-16-91Q-23-109-9-106Q0-110 10-106Q23-109 14-92Q5-80 11-67Z" fill="${red}"/>
${[-1,1].map(side=>`<g transform="scale(${side} 1)"><g class="arm"><path d="M54-138L58-151 60-146 67-151Q69-147 59-134"/><path d="M9-106L32-119 54-140 60-134 39-111 15-91Q8-96 9-106" fill="${red}"/><path d="M54-137L33-116 10-103" stroke="${cream}" stroke-width="3" fill="none"/><circle cx="13" cy="-100" r="2" fill="#b5b9a8" stroke="none"/></g></g>`).join('')}
<path d="M-11-72L-13-64H13L11-72Z" fill="${gold}"/>
<path d="M-10-104L8-71M10-104L-8-71" stroke-width="5"/>
<g transform="rotate(${mirror?9:-8} 0 -118)"><ellipse cy="-120" rx="12" ry="15"/><path d="M-8-121Q-8-100 4-106L10-113 8-124Z" fill="#f9ba79"/><path d="M-11-123L11-125 9-118 2-116 0-119-4-116-9-117Z" stroke="${cream}" stroke-width="1.6"/><path d="M0-111h5" stroke="${red}"/></g>
<path fill="${gold}" d="M7-108Q-12-105-27-100T-61-98L-91-87-80-87-88-79Q-62-92-49-89T-17-96L8-102Z" transform="${mirror?'scale(-1 1)':''}"/>
</g>`}
const plane=`<svg viewBox="0 0 960 510" role="img" aria-label="Two wing walkers in flying goggles and gold scarves on a scarlet biplane">${printDefs}
<g stroke="${ink}" stroke-width="5" stroke-linejoin="round" fill="url(#paint)">
<path d="M606 305L867 256Q916 258 905 272L672 351Z"/><path d="M713 300L795 170 841 172 799 286Z" fill="none" stroke-width="8"/>
<path d="M120 309Q99 214 83 204Q11 176 36 262L72 331Z"/><path d="M43 219L95 229 103 250 42 241ZM49 257L108 266 115 286 58 281Z" fill="${cream}" stroke="none"/>
<path d="M65 294L425 260Q484 225 609 222L676 363Q553 405 312 363L68 323Q41 309 65 294Z"/>
<path d="M68 306L508 261 424 289 586 268 350 324 386 300Z" fill="${cream}" stroke="none"/>
<path d="M73 321L576 324 639 375Q461 406 73 321" fill="url(#shade)" stroke="none"/>
<path d="M158 301L47 336Q-6 339 11 322L84 297Z"/><path d="M39 325L127 306" stroke="${cream}" stroke-width="3"/>
<g transform="translate(216 321) scale(1.35)" color="${cream}" stroke="none">${star}</g>
<path d="M332 267Q392 253 427 263Q398 287 332 267" fill="${ink}"/><path d="M383 262Q351 248 372 228Q391 219 399 261" fill="${ink}"/><path d="M381 240L397 238" stroke="${cream}"/><path d="M410 263L404 231Q427 229 434 255" fill="#a8e6df"/>
<path d="M470 248L430 174M544 238L572 174M565 246L534 185" stroke-width="10"/>
<path d="M545 356L479 455 415 357M570 354L658 437 624 349" fill="none" stroke-width="14"/>
${[477,658].map((x,i)=>`<g transform="translate(${x} ${i?434:453}) rotate(-8)"><ellipse rx="33" ry="43" fill="${ink}"/><ellipse cx="7" rx="23" ry="32" fill="#375468"/><ellipse cx="9" rx="17" ry="25" fill="${red}"/><circle cx="10" r="7" fill="${cream}"/></g>`).join('')}
<path d="M585 330L190 362Q99 372 111 393Q148 420 285 416L607 364Z"/>
<path d="M119 390Q189 408 302 399L586 351 593 365 287 417Q120 424 119 390" fill="${ink}"/>
<path d="M175 366L222 360 317 397 264 405Z" fill="${cream}" stroke="none"/>
<path d="M187 203L279 379 317 194M357 198L402 361 454 187" fill="none" stroke-width="10"/>
<path d="M187 204L406 363 314 192M280 378L450 184" fill="none" stroke-width="2"/>
<path d="M580 225Q534 243 550 322T644 373L682 219Z" fill="${cream}"/>
<path d="M617 223Q566 259 595 344Q605 373 647 374L690 217Z"/>
<ellipse cx="677" cy="293" rx="77" ry="85" fill="${ink}"/>
<ellipse cx="680" cy="291" rx="71" ry="79" fill="none" stroke="${red}" stroke-width="8"/>
${seq(9,i=>`<g transform="translate(682 293) rotate(${i*40})"><path d="M-10-13L-15-54H15L10-13Z" fill="#68808a"/>${seq(5,j=>`<path d="M-14 ${-51+j*6}h28" stroke-width="3"/>`)}<path d="M-16-54h31" stroke="${cream}" stroke-width="3"/></g>`)}
<g transform="translate(699 292) rotate(26)"><ellipse rx="77" ry="174" stroke="none" fill="#fff4d5" opacity=".13"/><path d="M-60-112Q-37-186 4-176M47 136Q25 185-10 174M-71 70Q-81 26-76-13M71-72Q81-31 76 20" stroke="${cream}" stroke-width="3" fill="none"/>
${[0,180].map(a=>`<g transform="rotate(${a})"><path d="M-5 0Q-26-130-7-165Q16-191 12-119L6 0Z" fill="${ink}"/><path d="M-11-145Q-6-181 6-165L10-145Z" fill="${gold}" stroke="none"/></g>`).join('')}</g>
<ellipse cx="700" cy="292" rx="26" ry="28" fill="${gold}"/><ellipse cx="709" cy="289" rx="13" ry="17" fill="${cream}"/>
<path d="M107 181L790 152Q905 144 944 168Q953 184 878 190L243 223Q125 229 91 203Q76 190 107 181Z"/>
<path d="M88 194Q111 216 247 210L945 169Q955 190 870 195L246 230Q97 235 88 194" fill="${ink}"/>
<path d="M155 181L219 178 303 207 232 211Z M787 155L824 153 871 174 833 176Z" fill="${cream}" stroke="none"/>
<path d="M104 187L758 158" stroke="#ffa26a" stroke-width="4"/>
<path d="M115 196L912 165 223 216Z" fill="url(#shade)" stroke="none"/>
${sister(322,173,false)}${sister(559,162,true)}
</g></svg>`
const coast=`<svg class="coast" viewBox="0 0 1500 340" preserveAspectRatio="none" aria-hidden="true">
<path fill="${cream}" d="M0 28Q61 18 84 81Q138 53 170 111Q241 90 262 149Q310 110 358 168Q420 155 448 194L1070 202Q1106 150 1158 168Q1189 104 1247 129Q1274 60 1338 81Q1392 3 1445 46Q1460 13 1500 1V340H0Z"/>
<path fill="#9adacf" d="M0 85Q50 65 82 105Q119 84 150 139Q215 117 245 175Q313 141 358 191L500 215H1040Q1116 181 1171 194Q1200 148 1265 151Q1292 96 1373 107Q1412 48 1500 71V340H0Z"/>
<path fill="#338ca0" d="M0 182Q233 175 421 213L1025 219Q1344 182 1500 174V340H0Z"/>
<path fill="#096780" d="M0 219H1500V340H0Z"/>
${seq(86,i=>`<path d="M${i*227%1530-40} ${223+i*17%113}h${12+i*33%84}l-13 3Z" fill="${i%3?'#67bfbe':cream}"/>`)}
<g stroke="${ink}" fill="none" transform="translate(129 139)"><circle r="90" stroke-width="5"/><circle r="83" stroke-width="2"/>${seq(20,i=>`<g transform="rotate(${18*i})"><path d="M0 0L0-90 26-79Z" stroke-width="1.8"/><g transform="translate(0 -90) rotate(${-18*i})"><path d="M-8 3H8L6 12H-6Z" fill="${i%2?red:gold}" stroke-width="3"/></g></g>`)}<path d="M-37 113L0 0 40 113" stroke-width="10"/><circle r="13" fill="${red}" stroke-width="4"/></g>
<g fill="${ink}">${seq(12,i=>`<path d="M${i*38} 252v88h7v-77l38 46v-7l-38-48Z"/>`)}<path d="M0 243H456V258H0Z"/>${seq(25,i=>`<path d="M${i*19} 231v16h3v-16Z"/>`)}<path d="M0 231H458V234H0Z"/>
<g transform="translate(292 242)"><path d="M-65 0V-43H65V0M-74-43L-41-62H-18L0-93 18-62H41L74-43Z"/><path d="M0-90V-119" stroke="${ink}" stroke-width="3"/><path d="M0-119l-36 7 36 6Z" fill="${red}"/>${seq(7,i=>`<path d="M${i*17-56} 0v-27q6-17 12 0v27Z" fill="#64b6b7"/>`)}</g>
<g transform="translate(1368 204)" stroke="${ink}" stroke-width="4"><path d="M-32 0L-18-137H18L32 0Z" fill="${cream}"/><path d="M-22-110L20-125 23-93-26-76ZM-28-46L26-66 30-34-31-14Z" fill="${red}" stroke="none"/><path d="M-16-136V-164H16V-136Z" fill="${gold}"/><path d="M-25-165L0-184 25-165ZM-27-138H27V-130H-27Z"/><path d="M0-179v-17M-24-135v-15h48v15M0-164v27M0-94v10M0-55v10" fill="none"/></g>
<path d="M1183 244L1236 217 1299 213 1322 194 1408 193 1438 170 1500 181V340H1318L1354 316 1292 303 1250 268 1160 257Z"/>
<path d="M1176 247L1320 207 1451 194 1500 210 1330 228 1247 254Z" fill="#2a6873"/>
<path d="M1074 244l55-3-9 10h-36Z"/><path d="M1100 238v-58l-29 58ZM1105 238v-49l21 47Z" fill="${cream}"/></g></svg>`
const links={act:'Watch the act',tour:'Tour dates',tricks:'The tricks',plane:'Meet the plane',tickets:'Buy tickets'}
const nav=home=>`<nav class="${home?'u-signs':'inside'}" aria-label="Main">${home?'':'<a class="k-home" href="#">Loop Sisters</a>'}${Object.entries(links).map(([id,name])=>`<a class="k-button ${id} ${id==='tickets'||id==='act'?'':'k-second'}" href="#${id}">${home&&id==='act'?'<span>Watch<br>the act</span>':name}</a>`).join('')}</nav>`
const home=()=>`<header class="u-mast"><h1 class="k-title rubbed"><span class="brush">The</span>Loop Sisters</h1><div class="u-cols"><p>Seaside wing walking</p><p>Summer tour 2027</p></div></header>
<svg class="smoke" viewBox="0 0 700 450" aria-hidden="true"><path d="M-40 400C263 379 389 111 237 107C101 103 148 380 578 224" fill="none" stroke="${cream}" stroke-width="19" opacity=".88"/><path d="M-40 416C271 389 403 97 237 97C82 97 141 401 578 224" fill="none" stroke="${cream}" stroke-width="4"/></svg>
<div class="fly scuff">${plane}</div>${nav(true)}`
const stops=[['Margate','12 June','Palm Bay Green','Kent'],['Eastbourne','26 June','Western Lawns','East Sussex'],['Southsea','10 July','Southsea Common','Hampshire'],['Bournemouth','24 July','East Overcliff','Dorset'],['Weymouth','7 August','Lodmoor Country Park','Dorset'],['Weston-super-Mare','21 August','Beach Lawns','Somerset']]
const tricks=[['The loop','Mae and Kit stretch both arms wide as the pilot pulls the nose up. Their boots stay fixed to the wing as the plane carries them upside down and back to level flight.'],['The roll','The pilot rolls the plane around its nose-to-tail axis. Both sisters tuck their arms against their harnesses until the wings come level again.'],['The wave','On a slow pass along the shore, Mae lifts her hands first. Kit follows a beat later. From the grass it looks like a wave travelling across the wing.']]
const choice=(name,items,i=0)=>`<div class="k-choice" role="radiogroup" aria-label="${name}"><div>${items.map((v,j)=>`<label><input type="radio" name="${name}" value="${j}" ${i===j?'checked':''}>${v}</label>`).join('')}</div></div>`
const title=t=>`<h1 class="k-title">${t}</h1>`
const select=i=>`<label class="k-field">Choose a show<select name="town">${stops.map(([town,date,,county],j)=>`<option value="${j}" ${i==j?'selected':''}>${town}, ${county} · ${date}</option>`).join('')}</select></label>`
const show=i=>`<h2 class="k-title">${stops[i][0]}</h2><p>${stops[i][2]} · Saturday ${stops[i][1]} 2027</p>`
const get=k=>JSON.parse(localStorage.getItem('loop-'+k)||'null')
const save=(k,v)=>localStorage.setItem('loop-'+k,JSON.stringify(v))
const pages={
tour:i=>`${title('Tour dates')}<div class="dates"><div class="k-stack">${stops.map(([town,date,,county],j)=>`<a href="#tour/${j}" class="k-button ${i===j?'':'k-second'}"><span>${town}<small>${county}</small></span><span>${date}</span></a>`).join('')}</div><article class="k-card">${show(i)}<div class="schedule">${[['1 pm','Gates open for picnics'],['2 pm','Meet Mae and Kit by the plane'],['3 pm','Wing walking over the water'],['4 pm','Last autographs on the grass']].map(([t,s])=>`<b>${t}</b><span>${s}</span>`).join('')}</div><a class="k-button" href="#tickets/${i}">Buy grass tickets</a></article></div>`,
tricks:()=>`${title('The tricks')}<div class="u-three">${tricks.map(([t,s],j)=>`<a class="k-card" href="#act/${j}"><div class="mini" style="rotate:${[-25,168,4][j]}deg">${plane.replaceAll('shade','shade'+j).replaceAll('paint','paint'+j)}</div><h2 class="k-title">${t}</h2><p>${s}</p><strong>Watch ${t.toLowerCase()}</strong></a>`).join('')}</div>`,
plane:()=>`${title('Meet Ruby')}<div class="ruby">${plane}</div><article class="k-card detail">${choice('Part',['Wings','Engine','Harnesses'])}<p id="part"></p></article>`,
act:i=>`${title(tricks[i][0])}<div class="stage"><div class="perform">${plane}</div></div><div class="player k-card"><div class="k-row"><button class="k-button" id="play">Play</button><span>Drag across the sky to move Ruby.</span></div>${choice('Trick',tricks.map(t=>t[0]),i)}<a href="#tricks" class="k-link">How the tricks work</a></div>`,
tickets:i=>`${title('On the grass')}<form class="k-card k-stack">${select(i)}<div class="counts">${['Adults · £18','Under 16s · £8'].map((n,j)=>`<label class="k-field">${n}<input required type="number" min="${1-j}" max="30" name="${j?'kids':'adults'}" value="${get('draft')?.[j?'kids':'adults']??1-j}"></label>`).join('')}</div><label class="k-field">Name on the ticket<input required maxlength="55" name="visitor" autocomplete="name"></label><div class="k-row"><output></output><button class="k-button">Save grass ticket</button></div><p>Demo only. Your details stay in this browser. No payment is taken or places reserved.</p>${get('ticket')?'<a class="k-link" href="#stub">View saved ticket</a>':''}</form>`,
stub:()=>{let t=get('ticket');return t?`<article class="k-card stub">${show(t.town)}<h2 class="k-title" id="holder"></h2><p>Adults × ${t.adults} · Under 16s × ${t.kids} · £${18*t.adults+8*t.kids}</p><p>Grass admission · Gates 1 pm · Show 3 pm</p><p class="stamp">Souvenir only · No booking made</p><div class="k-row"><button class="k-button" onclick="print()">Print ticket</button><a class="k-link" href="#tickets/${t.town}">Edit ticket</a></div></article>`:pages.tickets(0)}
}
let frame
const $=s=>main.querySelector(s)
const go=routes(hash=>{
cancelAnimationFrame(frame)
let [page,arg]=hash.split('/')
if(!Object.hasOwn(pages,page))page=''
let i=Number(arg??(page==='tickets'?get('draft')?.town:0))||0
if(!Number.isInteger(i)||i<0||i> (['tour','tickets'].includes(page)?5:2))i=0
main.className=page?'inner':'poster'
main.innerHTML=coast+(page?nav(false)+'<section class="panel '+page+'Page">'+pages[page](i)+'</section>':home())
if(page)$('.inside .'+(page==='stub'?'tickets':page)).setAttribute('aria-current','page')
if($('#holder'))$('#holder').textContent=get('ticket').visitor
if($('form')){
const f=$('form')
f.visitor.value=get('draft')?.visitor||''
const update=()=>{let data=Object.fromEntries(new FormData(f));save('draft',data);$('output').textContent=f.adults.validity.valid&&f.kids.validity.valid?'Total £'+(18*data.adults+8*data.kids):'Check quantities';return data}
f.oninput=update;update()
f.onsubmit=e=>{e.preventDefault();if(!f.visitor.value.trim())return notice('Add a name for the ticket.');save('ticket',update());go('stub')}
}
if(page==='plane'){
const describe=()=>$('#part').textContent=['Ruby is a Stearman biplane. The struts between her two wings keep them apart, while the crossed wires stop them twisting out of shape.','The cylinders fan out around the propeller shaft like petals. Listen for the uneven rumble of Ruby’s radial engine before you see her.','Each sister wears a harness attached to a steel frame on the upper wing. It supports her hips and back so she can let go with both hands.'][$('input:checked').value]
$('.detail').onchange=describe;describe()
}
if(page==='act'){
let play=$('#play'),el=$('.perform'),start
const slider=adjust($('.stage'),'Flight position',()=>{},{max:1000,step:5})
function draw(){
let t=slider.value/1000,a=t*2*Math.PI
el.style.left=(i===0?50+26*Math.sin(a):21+58*t)+'%'
el.style.top=(i===0?50+20*Math.cos(a):50-10*Math.sin(a))+'%'
el.style.transform='translate(-50%,-50%) rotate('+(i===0?-360*t:7*Math.cos(a))+'deg) scaleY('+(i===1?Math.cos(a):1)+')'
if(i)el.querySelectorAll('.arm').forEach((g,j)=>g.setAttribute('transform','rotate('+(i===2?45*(1+Math.cos(2*a-Math.floor(j/2)*1.6)):122*Math.sin(a/2))+' 13 -100)'))
slider.setAttribute('aria-valuetext',Math.round(t*100)+'% of the trick')
}
function pause(){cancelAnimationFrame(frame);play.textContent='Play'}
function tick(now){slider.value=Math.min(1000,(now-start)/6);draw();if(slider.value<1000)frame=requestAnimationFrame(tick);else pause()}
play.onclick=()=>{if(play.textContent==='Pause')return pause();start=performance.now()-(slider.value==1000?0:slider.value*6);play.textContent='Pause';frame=requestAnimationFrame(tick)}
slider.oninput=()=>{pause();draw()};$('.k-choice').onchange=e=>go('act/'+e.target.value)
draw();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)play.click()
}
return {title:(links[page]||'The seaside show')+' | The Loop Sisters',focus:$('h1')||$('.stub')}
})
