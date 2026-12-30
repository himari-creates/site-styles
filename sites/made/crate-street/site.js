Blocks.palette('Viaduct','#202044',['#ff724e','#58e4be','#c59aff','#ffca45','#fff2cb','#f84e68'])
Blocks.set({palette:'Viaduct',size:46,floor:'plain'})
// Start in the night palette before the renderer draws its first frame.
function linearColour(hex){
 return [1,3,5].map(i=>{
  const v=parseInt(hex.slice(i,i+2),16)/255
  return v<=.04045?v/12.92:((v+.055)/1.055)**2.4
 })
}
const [ground,...pieces]=Blocks.colours('Viaduct').map(linearColour)
Object.assign(Blocks.pal,{floor:ground,gap:linearColour('#090822'),slab:linearColour('#3b3c59'),pieces})
const main=document.querySelector('main')
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const cream='#fff2cb',red='#ff503c',gold='#ffb126',mint='#36d8af',purple='#ac78ff',ink='#242043',wood='#be602e',pink='#ff638b'
function tone(c,k){return '#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(c.slice(i,i+2),16)*k))).toString(16).padStart(2,'0')).join('')}
function box(x,y,w,h,c,d=4){
 let a=d*.72,b=-d*.65
 return `<g transform="translate(${x} ${y})"><path fill="${tone(c,.63)}" d="M${w-1} 0l${a} ${b}v${h}l-${a} ${-b}Z"/><path fill="${tone(c,1.23)}" d="M0 0l${a} ${b}h${w-1}l-${a} ${-b}Z"/><rect width="${w}" height="${h}" fill="${c}" rx="1.4"/><path d="M1 ${h-1}V1H${w-1}" stroke="#fff" stroke-opacity=".23" fill="none"/><path d="M1 ${h-1}H${w-1}" stroke="#100830" stroke-opacity=".2"/></g>`
}
const rot=(x,y,a,s)=>`<g transform="translate(${x} ${y}) rotate(${a})">${s}</g>`
function rail(){
let car=()=>box(0,12,437,65,cream,7)+box(0,58,437,18,'#11a79f')+box(0,54,437,5,red)+box(0,6,437,10,'#66648a')+repeat(3,i=>box(48+i*136,1,66,6,'#999bb6'))+repeat(8,i=>{
let x=i*54+6
return i==1||i==6?box(x,17,45,59,'#e45738',2)+repeat(2,j=>box(x+3+21*j,21,18,26,ink,1)+box(x+5+21*j,23,14,21,gold,1)+box(x+4+21*j,52,15,20,'#ff8253',1)):box(x,20,43,29,ink,2)+box(x+3,23,37,23,i%3?'#ffcb60':'#ffeb94',1)+box(x+6,24,5,19,cream,0)+box(x+25,23,3,23,'#785248',0)
})+repeat(2,i=>box(38+300*i,77,65,11,ink)+box(47+300*i,80,19,10,'#545371')+box(78+300*i,80,19,10,'#545371'))
return `<svg class="rail" viewBox="0 0 1440 175" aria-hidden="true"><g class="cars">${repeat(6,i=>rot(i*451-480,0,0,car()))}</g>${box(-5,89,1450,29,'#363455')+repeat(24,i=>box(i*60,90,8,27,'#605f82')+rot(i*60+8,92,22,box(0,0,54,6,'#535477',2))+box(i*60+1,94,5,5,'#aaa8be',1))+box(-4,86,1450,6,'#9694b3')+box(-4,116,1450,7,'#54537b')+repeat(4,i=>rot(i*360,121,0,'<path d="M0 0Q180 66 360 0" fill="none" stroke="#100e24" stroke-width="5"/>'+repeat(9,j=>{let t=(j+.5)/9,x=t*360,y=132*t*(1-t);return box(x-4,y,8,9,ink,1)+`<g class="light" style="color:${[gold,pink,mint][j%3]}">${box(x-6,y+7,12,14,[gold,pink,mint][j%3],3)+box(x-4,y+8,5,9,cream,0)}</g>`})))}</svg>`
}
function art(type,c=red){
let s='',b=(...args)=>s+=box(...args)
if(type===0){
 b(29,68,130,100,'#743537',20)
 b(38,82,112,61,ink)
 for(let x of [27,150]){b(x,68,11,101,wood,7);b(x+2,87,7,30,gold)}
 for(let i=0;i<5;i++){b(29+i*26,145,25,34,wood,11);b(32+i*26,148,19,25,'#ec8740',2)}
 b(19,136,151,11,'#ffbf5a',13)
 for(let i=0;i<3;i++){b(45+i*34,122,25,12,cream);b(48+i*34,117,18,6,[mint,gold,red][i]);b(52+i*34,112,8,6,[gold,red,mint][i])}
 b(23,48,146,18,c,12)
 for(let i=0;i<7;i++){let col=i%2?cream:c;for(let j=0;j<4;j++)b(30+i*22-j*5,42+j*9,22,10,col,7);b(15+i*22,78,22,17,col,5);b(18+i*22,94,16,5,col,4)}
 b(32,36,151,7,wood,7)
}else if(type===1){
 for(let i=0;i<15;i++){
 let x=12+i*11,y=77-Math.abs(i%10-5)*3
 b(x,y,11,95,cream,7);b(x,y+6,11,82,i%10<5?'#4aca98':'#24a888',1)
 b(x,y+24+(i>8?11:0),11,10,cream,1);b(x,y+61,11,12,'#58c9fe',1)
 if([3,8,12].includes(i))b(x,y+4,10,84,cream,1)
 }
 let pin=['..rrrrr..','.rrrrrrr.','rrrwwwrrr','rrwwwwwrr','rrwwwwwrr','rrrwwwrrr','.rrrrrrr.','..rrrrr..','...rrr...','....r....']
 pin.forEach((r,j)=>[...r].forEach((v,i)=>{if(v!='.')b(48+i*11,17+j*11,11,11,v=='w'?cream:red,10)}))
}else if(type===2){
 b(17,66,104,108,'#513693',17);b(23,72,92,95,ink,5);b(25,75,88,19,purple)
 for(let i=0;i<4;i++)b(31+i*20,80,10,9,cream)
 for(let i=0;i<8;i++)b(27,101+i*8,82,5,'#4b466b',2)
 s+=rot(100,142,33,box(-9,-123,18,124,wood,7)+box(-13,-146,26,35,gold,7)+repeat(3,i=>box(-19,-142+i*11,8,7,cream)+box(12,-142+i*11,8,7,cream))+box(-29,-50,58,67,purple,10)+box(-38,-21,76,42,purple,10)+box(-28,19,57,10,purple,7)+box(-15,-44,31,53,cream)+box(-8,-113,16,101,ink)+repeat(7,i=>box(-8,-106+i*11,16,3,cream,1))+box(-12,-6,24,8,ink)+box(22,4,7,7,gold))
}else{
 s+=rot(114,106,24,box(0,-99,7,106,'#ff9449')+box(17,-99,7,106,'#ff9449'))
 b(43,80,43,35,mint,10);b(30,92,130,22,wood,14)
 for(let i=0;i<6;i++)b(41+i*18,86-i%3*5,17,23,gold,6)
 b(65,70,38,38,cream,8);b(61,78,46,23,cream,6);b(75,80,20,20,'#ff991c',5)
 for(let i=0;i<4;i++)b(113+i*10,95-i%2*8,10,10,mint)
 b(61,167,72,13,cream,8)
 for(let i=0;i<5;i++)b(21+i*8,110+i*12,150-i*16,13,[cream,red,red,cream,red][i],10)
 for(let i=0;i<6;i++)b(36+i*21,126,11,10,gold)
 for(let i=0;i<2;i++)for(let j=0;j<4;j++)b(50+i*30+j%2*6,22+j*10,10,11,cream)
}
return `<svg class="toy" viewBox="0 0 200 196" aria-hidden="true">${s}</svg>`
}
const font={C:[30,63,48,48,48,63,30],R:[62,63,51,62,60,54,51],A:[30,63,51,51,63,51,51],T:[63,63,12,12,12,12,12],E:[63,63,48,62,48,63,63],S:[31,63,48,30,3,63,62]}
function sign(word,n){return Array.from({length:7},(_,i)=>[...word].map(l=>font[l][i].toString(2).padStart(6,'0').replaceAll('0','.').replaceAll('1',n)).join('.'))}
let lettering=sign('CRATE',5).map((v,i)=>v+'...'+sign('STREET',4)[i]).join('/')
const places=['stalls','map','music','plan'],titles=['Tonight’s stalls','Stall map','Live music','Food plan']
function home(){return `<section class="home">${rail()}<div class="front"><h1 class="k-title" data-plain data-loose><span class="sr">Crate Street</span><span tabindex="0" role="button" aria-label="Tumble the Crate Street blocks" data-picture="${lettering}" data-move="drop" style="--cell:44;aspect-ratio:78/9"></span></h1><div class="hours k-card">Night market <span>under the railway</span> <strong>5 pm – 11 pm</strong></div><nav class="destinations" aria-label="Market">${repeat(4,i=>`<a href="#${places[i]}" class="entrance">${art(i)}<span class="k-button" data-piece="${i+1}">${titles[i]}</span></a>`)}</nav></div></section>`}
const stalls=[
['Red Lantern','Mei','Pork dumplings','Black vinegar and a crisp lace skirt on six pan-fried dumplings.',8,'Smashed cucumber',4],
['Masa Moon','Luis','Birria tacos','Three corn tortillas with slow-cooked beef and a mug of broth for dipping.',10,'Charred corn',4],
['Coal Club','Efe','Lamb shish','Sumac onions, flatbread and lamb straight off the coals.',11,'Mint yoghurt',3],
['Katsu Corner','Ren','Chicken sando','A thick panko cutlet on milk bread with plum sauce and cabbage.',9,'Sesame slaw',3],
['Soft Peak','Ana','Honey soft serve','Salted honeycomb crumbled over a swirl of fresh milk ice cream.',5,'Espresso float',5],
['Little Lagos','Ada','Smoky jollof','Tomato rice with a crisp bottom, fried plantain and pepper stew.',8,'Puff-puff',4],
['Tin Roof','Kit','Crab toast','Brown butter crab and lemon on a thick slice of sourdough.',10,'Dill pickles',3],
['Sizzle Seoul','Jin','Kimchi pancake','A sharing pancake with lacy edges and a soy dipping sauce.',8,'Chilli rice cakes',5],
['Green Engine','Noor','Falafel wrap','Green herb falafel with pink turnips and lemon tahini.',7,'Garlic potatoes',4],
['Mango Radio','Priya','Mango lassi','Alphonso mango, yoghurt and crushed cardamom, blended to order.',5,'Masala chai',3],
['Noodle Signal','Bo','Chilli oil noodles','Wide hand-pulled noodles tossed with garlic, cumin and hot oil.',9,'Tea egg',2],
['Dockside','Jo','Fish bun','Beer-battered haddock with tartare sauce in a soft potato roll.',9,'Skin-on chips',4],
['Fire Peach','Nia','Jerk chicken','Allspice and Scotch bonnet chicken with rice and peas.',11,'Grilled pineapple',4],
['Basil Bell','Luca','Margherita','A blistered crust with crushed tomatoes, mozzarella and basil.',10,'Rosemary focaccia',4],
['Sugar Loop','Paz','Hot churros','Cinnamon sugar curls with a pot of dark chocolate.',6,'Iced horchata',4],
['Butter & Brick','Asha','Paneer kati roll','Grilled paneer, coriander chutney and onions in a flaky paratha.',8,'Onion bhaji',4],
['Saigon Sun','Linh','Tofu bánh mì','A crackly baguette with lemongrass tofu, pickled carrot and herbs.',8,'Iced coffee',4],
['Smoke Stack','Sam','Brisket bun','Oak-smoked beef with mustard slaw and bread-and-butter pickles.',11,'Pit beans',4],
['The Pierogi Pot','Ola','Potato pierogi','Hand-folded dumplings browned in butter with caramelised onions.',8,'Beetroot soup',4],
['Night Bloom','Yuki','Matcha sundae','Matcha ice cream with chewy mochi, red beans and toasted rice.',6,'Yuzu soda',4]]
const lanes=['West arch','Clock arch','East arch','Stage arch']
const lane=i=>lanes[Math.floor(i/5)]
const link=(hash,label,n=2)=>`<a class="k-button" data-piece="${n}" href="#${hash}">${label}</a>`
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const read=(k,f)=>JSON.parse(localStorage.getItem('crate-'+k)||'null')??f
const save=(k,v)=>localStorage.setItem('crate-'+k,JSON.stringify(v))
let plan=read('plan',{}),meet=read('meet',''),notes=read('notes',{}),set=read('gig','')
const gigs=[['6 pm','Copper Sundays','Brass and drums from a six-piece street band.'],['7:30 pm','Lime Soda','Guitar pop with bright harmonies and a pair of vintage synths.'],['9 pm','The Last Freight','A late set of dub and deep bass with live horns.']]
function board(){return `<article class="k-card board"><header><h1 class="k-title">Tonight’s stalls</h1><label class="k-field">Find a stall, cook or dish<input type="search" placeholder="Try dumplings" id="search"></label></header><div class="directory">${lanes.map((l,j)=>`<div class="laneGroup"><h2 class="k-title" style="color:var(--c${j+1})">${l}</h2>${repeat(5,k=>{let i=j*5+k,a=stalls[i];return `<a class="listing" href="#stall-${i+1}"><b class="k-badge" data-piece="${j+1}">${i+1}</b><span><strong>${a[0]}</strong> with ${a[1]}<br>${a[2]} · £${a[4]}</span></a>`})}</div>`).join('')}</div><p hidden id="empty">No matches. Try a different dish or name.</p></article>`}
function map(){return `<article class="k-card map"><header><h1 class="k-title">Stall map</h1>${link('music','Railway stage',3)}</header><p>Enter at the west end. Follow the tracks east to the stage.</p><div class="track">${rail()}</div><div class="arches">${lanes.map((l,j)=>`<div><h2 class="k-title">${l}</h2>${repeat(5,k=>{let i=j*5+k;return link('stall-'+(i+1),`<b>${i+1}</b> ${stalls[i][0]}`,j+1)})}</div>`).join('')}</div></article>`}
function music(){return `<div class="concert"><div>${art(2)}<div class="k-card"><h1 class="k-title">Live music</h1><p>Free sets at the Railway stage, beside stall 20.</p>${link('map','Find the stage')}</div></div><article class="k-card sets">${gigs.map(([time,name,desc],i)=>`<section><b style="color:var(--c${i+2})">${time}</b><h2 class="k-title">${name}</h2><p>${desc}</p><button class="k-button" data-piece="3" data-gig="${name}">${set===name?'Remove from plan':'Plan this set'}</button></section>`).join('')}</article></div>`}
function noteItem(text){
 return `<div class="note"><p>${esc(text)}</p><button class="k-button" data-piece="5" type="button" data-copy-note>Copy note</button></div>`
}
async function copyText(text,kind){
 try{await navigator.clipboard.writeText(text)}
 catch{
  const field=document.createElement('textarea')
  field.value=text
  field.readOnly=true
  field.setAttribute('aria-label',kind)
  main.append(field)
  field.select()
  let copied=false
  try{copied=document.execCommand('copy')}catch{}
  field.remove()
  if(!copied){
   const label=document.createElement('label')
   label.className='k-field'
   label.append('Select and copy your '+kind.toLowerCase(),field)
   notice(label)
   field.select()
   return
  }
 }
 news(kind+' copied.')
}
function stall(i){let [name,cook,dish,desc,price,side,cost]=stalls[i]
return `<div class="kitchen"><div>${art(0,[red,mint,purple,gold][Math.floor(i/5)]).replace('</svg>',box(73,5,48,33,ink,6)+'<text fill="#fff2cb" text-anchor="middle" x="97" y="30" font-size="25" font-weight="900">'+(i+1)+'</text></svg>')}<article class="k-card"><h1 class="k-title">${name}</h1><p>${cook} is cooking at stall ${i+1} in the ${lane(i)}.</p>${link('map','Stall map')}</article></div><article class="k-card dishes">${[dish,side].map((d,j)=>`<div><h2 class="k-title">${d} · £${j?cost:price}</h2>${j?'':`<p>${desc}</p>`}<button class="k-button" data-piece="${j?5:4}" data-add="${i*2+j}">Add to food plan</button></div>`).join('')}<form><label class="k-field">Leave ${cook} a note<textarea required maxlength="500" placeholder="What did you enjoy?"></textarea></label><p>Notes stay on this device. Show yours at the stall or copy it to share.</p><button class="k-button" data-piece="2">Save note</button></form><div id="notes">${(notes[i]||[]).map(noteItem).join('')}</div></article></div>`}
function summary(){
let total=0,lines=Object.keys(plan).map(k=>{let a=stalls[k>>1],p=plan[k]*a[k%2?6:4];total+=p;return `${plan[k]} × ${a[k%2?5:2]} · £${p} at ${a[0]}, stall ${1+(k>>1)}`})
return {lines,total,text:['Crate Street, 5 pm – 11 pm',meet,...lines,'Total £'+total,set&&set+' at '+gigs.find(g=>g[1]==set)[0]+' on the Railway stage'].filter(Boolean).join('\n')}
}
function food(){let {lines,total}=summary();return `<div class="meal"><article class="k-card"><h1 class="k-title">Food plan</h1>${lines.length?lines.map((l,i)=>`<div class="order"><p>${l}</p><button class="k-button" data-piece="5" data-sub="${Object.keys(plan)[i]}">Remove one</button></div>`).join('')+`<h2 class="k-title">Total £${total}</h2>`:'<p>Choose a dish from any stall. Add it again for a friend.</p>'}${link('stalls','Pick dishes',4)}${set?`<p>${set} at ${gigs.find(g=>g[1]==set)[0]} on the Railway stage</p>`:''}</article><div>${art(3)}<article class="k-card"><label class="k-field">Where and when shall we meet?<textarea maxlength="500" placeholder="West entrance at 6 pm" id="meet">${esc(meet)}</textarea></label><p>Saved on this device. Copy the plan into your group chat.</p><button class="k-button" data-piece="2" id="copy">Copy plan</button></article></div></div>`}
function render(hash){
let i=Number(hash.split('-')[1])-1,detail=hash.startsWith('stall-')&&!!stalls[i],page=places.indexOf(hash)
main.innerHTML=page<0&&!detail?home():`<section class="inside"><nav><a class="k-home" href="#">Back to Crate Street</a>${page===3?link('music','Live music',3):link('plan','Food plan',4)}</nav>${detail?stall(i):[board,map,music,food][page]()}<footer><a class="k-home" href="#">Back to Crate Street</a></footer></section>`
let q=s=>main.querySelector(s)
if(q('#search'))q('#search').oninput=e=>{
 main.querySelectorAll('.listing').forEach((a,k)=>a.hidden=!stalls[k].join(' ').toLowerCase().includes(e.target.value.trim().toLowerCase()))
 main.querySelectorAll('.laneGroup').forEach(g=>g.hidden=!g.querySelector('.listing:not([hidden])'))
 q('#empty').hidden=!!q('.listing:not([hidden])')
}
if(q('form'))q('form').onsubmit=e=>{e.preventDefault();let t=q('textarea'),v=t.value.trim();if(!v)return notice('Write a note first.');(notes[i]??=[]).unshift(v);save('notes',notes);q('#notes').insertAdjacentHTML('afterbegin',noteItem(v));t.value='';news('Note saved.')}
if(q('#meet'))q('#meet').oninput=e=>save('meet',meet=e.target.value)
if(q('#copy'))q('#copy').onclick=()=>copyText(summary().text,'Plan')
if(q('[data-picture]'))q('[data-picture]').onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();let c=Blocks.cluster(e.currentTarget);c?.knock(c.cols/2,c.rows/2)}}
return {title:(detail?stalls[i][0]+' | ':page>=0?titles[page]+' | ':'')+'Crate Street',focus:q('h1')}
}
main.addEventListener('click',e=>{
let b=e.target.closest('button');if(!b)return
if(b.hasAttribute('data-copy-note'))return copyText(b.previousElementSibling.textContent,'Note')
let {add,sub,gig}=b.dataset
if(add!=null){plan[add]=(plan[add]||0)+1;save('plan',plan);news('Added to your food plan.')}
if(sub!=null){if(!--plan[sub])delete plan[sub];save('plan',plan);render('plan');main.querySelector('[data-sub],#copy').focus({preventScroll:true});news('Dish removed.')}
if(gig){set=set===gig?'':gig;save('gig',set);main.querySelectorAll('[data-gig]').forEach(x=>x.textContent=set===x.dataset.gig?'Remove from plan':'Plan this set');news(set?'Set saved to your plan.':'Set removed.')}
})
routes(render)
