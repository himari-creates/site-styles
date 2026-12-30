const $=s=>document.querySelector(s), ink='#082f34',cream='#fffdeb',mint='#a1ddca'
function art(id,w,h,content){$(id).insertAdjacentHTML('afterbegin',`<svg aria-hidden="true" viewBox="0 0 ${w} ${h}" fill="${cream}" stroke="${ink}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${content}</svg>`)}
const star=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" fill="${ink}" d="M0 -32Q4 -3 23 0Q3 4 0 32Q-3 4 -23 0Q-4 -3 0 -32Z"/>`
art('#clerk',500,500,`<path fill="#062e32" opacity=".35" d="M68 488Q111 367 101 227C85 11 414 -1 415 243Q412 407 489 493Z"/>
<path d="M28 490Q87 405 83 235C72 6 390 -13 401 218Q406 393 475 490Z"/>
<path fill="${mint}" stroke="none" d="M34 486Q94 383 85 228Q88 106 193 76Q106 134 124 281Q137 411 221 441L106 482ZM370 144Q397 256 361 355Q342 418 266 456L465 488Q404 392 398 218Q396 173 370 144"/>
<path fill="#0a5a54" d="M86 165C80 127 89 107 105 94Q226 49 373 102Q417 136 400 177Q240 131 86 165Z"/>
<path fill="#58b999" d="M91 141L97 116Q235 66 385 120L395 150Q223 109 91 141Z"/>
<path fill="#249580" d="M400 167Q316 115 122 138Q75 145 46 166Q24 190 88 194L310 187Q378 183 400 167Z"/>
<path fill="#0c5853" d="M56 184Q226 141 381 176Q315 206 129 202Q45 198 56 184Z"/>
<path stroke="#b4ead1" stroke-width="5" d="M71 164Q114 144 208 144"/>
<circle fill="#ffc445" cx="382" cy="147" r="8"/>
<g fill="#fffef0" fill-opacity=".72" stroke-width="8"><circle cx="155" cy="259" r="58"/><circle cx="304" cy="259" r="58"/><path fill="none" d="M213 253Q230 242 246 253M96 242L83 225M362 243L400 213"/></g>
<g class="eyes" fill="${ink}"><ellipse cx="169" cy="261" rx="10" ry="20"/><ellipse cx="290" cy="261" rx="10" ry="20"/></g>
<path fill="none" stroke-width="5" d="M210 324Q230 342 248 322"/>
<g stroke="#f7a375" stroke-width="7"><path d="M110 313l-5 10m18 -8 -4 10m218 -10 -5 10m19 -13 -5 10"/></g>
<path fill="#14726a" d="M190 383L267 381L246 416L275 494H182L212 417Z"/><path fill="#fddb58" d="M203 443L250 428L256 445L196 466ZM192 482L261 459L266 475L211 494H188Z"/>
<path fill="white" d="M141 354L229 380L174 423ZM229 380L318 354L279 423Z"/>
<path d="M207 414Q228 408 247 415" fill="none"/>
`)
const hand=`<path d="M11 70Q32 3 97 7Q162 12 165 71Q166 98 138 93Q127 126 95 104Q65 128 50 101Q14 113 11 70Z"/><path fill="${mint}" stroke="none" d="M14 66Q21 87 48 84Q71 103 94 88Q125 98 139 78Q153 84 162 68Q166 97 136 90Q123 119 95 101Q66 123 51 98Q16 110 14 66"/><path fill="none" d="M50 101Q43 87 49 70M95 104Q87 90 93 74M138 93L137 76"/>`
art('#hands',560,130,`<g transform="translate(0 0) scale(.93)">${hand}</g><g transform="translate(558 4) scale(-.93 .93)">${hand}</g>`)
function spirit(x,y,s,face,hat=false){return `<g transform="translate(${x} ${y}) scale(${s})"><path fill="#b8e4ce" d="M4 383Q35 279 24 149C8 -6 221 -19 219 135Q216 273 280 383Z"/><path stroke="none" d="M7 381Q36 270 26 147Q23 29 126 31Q206 67 183 187Q158 334 210 380Z"/><g fill="${ink}"><ellipse cx="53" cy="158" rx="8" ry="17"/><ellipse cx="116" cy="158" rx="9" ry="17"/>${face}</g>${hat?'<path fill="#144e4b" d="M-9 90Q-23 68 30 66L37 7Q41 -10 146 12L155 75Q209 89 180 108Q62 102 -9 90Z"/><path fill="#f8af37" d="M30 66L33 42L152 51L155 75Z"/>':''}</g>`}
art('#waiting',430,435,`${spirit(212,25,1.06,'<ellipse cx="79" cy="199" rx="7" ry="12"/>',true)}${spirit(5,108,1,'<path d="M69 196q13 -10 24 0" fill="none"/>')}
<g transform="rotate(-13 51 339)"><path fill="#fef4c9" d="M12 285H108V358H12Z"/><path stroke-dasharray="3 6" stroke-width="2" d="M17 298h86M17 346h86"/></g><path d="M133 379Q84 373 74 343Q68 322 89 324Q96 296 123 326Q144 341 160 335"/><path d="M89 324l12 11"/>`)
$('#waiting').insertAdjacentHTML('beforeend','<b>43</b>')
art('#plant',260,400,`<path fill="none" stroke-width="7" d="M136 348Q148 151 77 48M134 285Q134 211 210 128M132 240L31 167M139 323L238 230"/>
${[[106,129,-32,1.15],[128,198,34,1.2],[116,228,-65,1.2],[145,283,62,1.12],[135,310,-71,.98],[145,239,7,.84]].map(([x,y,r,s])=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path fill="#0c6253" d="M0 0C-69 -26 -29 -100 -5 -113C18 -111 56 -39 0 0Z"/><path fill="#409d64" stroke="none" d="M0 -4Q-7 -53 -5 -110C-29 -89 -58 -37 0 -4"/><path stroke="#a7ce76" stroke-width="2" d="M0 -1L-5 -95"/></g>`).join('')}
<path fill="#cc522c" d="M63 304H208L190 397H84Z"/><rect x="55" y="294" width="161" height="30" rx="6" fill="#ff8351"/>`)
art('#scene',1440,900,star(509,225,1.02)+star(550,185,.46)+star(469,260,.44)+star(66,54,.48))
art('#tickets',345,405,`<ellipse cx="171" cy="378" rx="166" ry="22" stroke="none" fill="#0d3837" opacity=".4"/>
<path fill="#0b4645" d="M47 361L99 318H245L302 360V376Q187 403 47 376Z"/><path fill="#408f81" d="M47 361L99 318H245L302 360Q167 383 47 361Z"/>
<path fill="#155853" d="M133 355V213H211V355Q180 372 133 355Z"/>
<path fill="#ac2e23" d="M7 153C-4 -47 321 -44 332 143L314 247Q300 280 265 284H68Z"/>
<path fill="#fc5433" d="M8 155C-2 -23 283 -38 294 152L277 250Q271 282 252 284H53Q31 284 24 251Z"/>
<path fill="none" stroke="#ffae73" stroke-width="7" d="M23 139Q32 56 112 36M132 33L145 32"/>
<circle cx="32" cy="174" r="5" fill="#ffc474"/><circle cx="270" cy="174" r="5" fill="#ffc474"/>
<rect x="47" y="207" width="211" height="55" rx="15" fill="#962d21"/><rect x="57" y="218" width="190" height="33" rx="10" fill="${ink}"/>
<path fill="#fff6d7" d="M90 232H218Q222 301 200 341L193 334L185 341L177 334L169 341L161 334L153 341L145 334L137 341L129 334L121 341L113 334L105 341L97 334L89 341L81 334L73 341Q98 291 90 232Z"/>
<path stroke-dasharray="4 5" stroke-width="2" d="M95 251H214M87 320H202"/>`)
art('#bell',242,168,`<ellipse stroke="none" fill="#352d15" opacity=".37" cx="124" cy="148" rx="117" ry="19"/>
<path fill="#0a383a" d="M12 122Q119 76 230 122V143Q132 176 12 143Z"/><ellipse cx="121" cy="122" rx="109" ry="19" fill="#23736a"/>
<g class="ding"><path fill="#ffbf37" d="M113 50V19H129V50Z"/><rect fill="#ffce50" x="95" y="6" width="52" height="17" rx="8"/>
<path fill="#ffcc43" d="M26 118C31 5 209 1 216 118Q125 143 26 118Z"/>
<path stroke="none" fill="#d9851e" d="M29 114Q111 102 134 39Q184 43 198 80L207 94Q208 103 214 116Q126 141 29 116"/>
<path stroke="none" fill="#f6ad26" d="M84 124Q165 108 158 46Q178 54 186 63Q199 99 136 128Z"/>
<path fill="none" stroke="#fff6b5" stroke-width="10" d="M55 84Q68 57 99 53"/><path d="M25 110Q120 130 215 110" fill="none"/></g>`)
art('#report',365,282,`<rect fill="#985323" x="7" y="21" width="307" height="249" rx="15"/><rect fill="#ca7940" x="7" y="13" width="307" height="247" rx="15"/><path fill="#edcc96" d="M24 30H294V245H24Z"/><path d="M26 26H294V213L263 238H26Z"/><path fill="#e2bc82" d="M263 238V212H294Z"/>
<path fill="#a0bbb0" d="M91 48V14H131Q136 -6 188 7L191 14H229V48Z"/><path d="M102 37H218M151 16H170"/>
<g stroke-width="2.6" opacity=".77"><path d="M49 119H268M92 145H245M92 174H268M92 204H206" fill="none"/><path d="M52 136h17v17H52ZM52 166h17v17H52ZM52 196h17v17H52Z"/><path fill="none" stroke-width="5" stroke="#cf3b25" d="M49 140l12 10 20 -21"/></g>
<g transform="rotate(6 321 134)"><rect fill="#ff8063" x="309" y="13" width="28" height="48" rx="9"/><path fill="#ffcc2e" d="M309 44H337V210L323 255L309 210Z"/><path fill="#f9d78c" d="M309 210L318 204L326 211L337 210L323 255Z"/><path fill="${ink}" d="M318 239H328L323 255Z"/><path d="M319 205V55" stroke-width="2"/><rect x="308" y="37" width="30" height="22" fill="#9cbeb2"/></g>`)
function resize(){
 let w=innerWidth,h=innerHeight,phone=w/h<.86
 document.body.classList.toggle('phone',phone)
 let scale=phone?Math.min(w/390,h/795):Math.min(w/1410,h/867)
 $('#scene').style.transform='translate(-50%,-50%) scale('+scale+')'
}
resize();addEventListener('resize',resize)
const topics=[
['Footsteps overhead','Noise','The attic has no floor. Who is pacing?','Start a log of the time, direction and number of steps. Ask once, in a normal voice, whether the walker would mind wearing slippers.','After three noisy nights, file a noise report. A floor plan helps. The walker may still be following the old one.','steps walking boots ceiling sounds loud banging'],
['Cold spots','Temperature','One corner is always January.','Check the window seal and move the thermometer across the room. Note the temperature at each end and the time of day.','If the cold patch follows you, report it as a visitor. If it stays put, request a draught inspection.','freezing chill frost ice air heat heating'],
['Missing teaspoons','Lost property','Where do the spoons go?','Leave a saucer by the cutlery drawer. Put one spoon on it and write down its pattern. Borrowers generally return a matching set by morning.','List only items still missing after breakfast. Do not include the saucer until tomorrow.','keys lost objects moved things kitchen'],
['A face in the mirror','Reflections','My reflection has started arriving late.','Stand still and count to ten. If the other party is still brushing their teeth, leave them a note with your preferred bathroom hours.','For a face you do not recognise, include the mirror’s previous address if known. A likeness is optional.','glass bathroom stranger mirror ghost'],
['Uninvited residents','Visitors','Must I share the spare bedroom?','Ask for a name and dates of residence. A former occupant may be looking for a room that moved during renovations. A sketch of the old landing can help.','If the visitor wants to stay, request a shared occupancy appointment. Bring both names. One signature will do.','visitor person ghost spirit apparition tenant eviction'],
['Midnight piano','Noise','The piano plays the same four bars.','Leave the next page of sheet music open. If the piece continues, agree on rehearsal hours and mark them on the music stand.','If you do not own a piano, note which wall the sound comes from. We will consult the adjoining addresses.','sound music song instrument organ loud'],
['Letters to the dead','Post','How do I forward old post?','Pencil “resident departed” on the envelope. Leave it unopened in the hall overnight, with the address facing up.','If it remains at sunrise, file a post report. Include the year on the postmark. Centuries are useful here.','mail delivery envelope parcel'],
['Writing on the wall','Messages','May I paint over a message?','Copy the message exactly, including spelling. Check whether it is a reply to an earlier layer of wallpaper.','Once the correspondence is on file you may redecorate. We cannot guarantee the writer will like the colour.','words drawing handwriting paint wallpaper']
]
const room=$('#room'),home=$('#home'),calm=matchMedia('(prefers-reduced-motion: reduce)')
let state='',origin,timer,rings=0,queueTimer,draft={},records=[],ticket=0,stored=true
try{records=JSON.parse(localStorage.getItem('netherwick.reports')||'[]')}catch{stored=false}
function safe(str){return String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
function clone(id){return $(id+' svg').outerHTML}
const back='<button class="back" data-home onclick="go()">Return to counter</button>'
function render(){
 room.className=state
 if(state==='queue'){
 if(!ticket)ticket=history.state?.ticket||Date.now()
 room.innerHTML=back+`<div class="display"><span data-lettering>Now serving</span><strong id="serving"></strong></div><div class="bench"></div><div class="line">${clone('#waiting')}</div><div class="floor joinery"></div><section class="stub target"><h2>Your number</h2><div class="digits">45</div><div id="progress" aria-live="polite"></div></section>`
 advance();queueTimer=setInterval(advance,1000)
 }else if(state==='answers'){
 drawIndex()
 }else if(state==='file'){
 room.innerHTML=back+`<div class="formClerk">${clone('#clerk')}</div><div class="memo stock">“If you’re unsure who started it, just tell us who was there.”<br><b>— Mabel, night clerk</b></div><form class="target board"><div class="paper"><h2>File a report</h2>
 <label>Where did it happen?<input name="place" required maxlength="70" pattern=".*\\S.*" placeholder="e.g. Upstairs landing" value="${safe(draft.place||'')}"></label>
 <label>What sort of trouble?<select name="kind">${[...new Set([...topics.map(t=>t[1]),'Other'])].map(k=>`<option ${draft.kind===k?'selected':''}>${k}</option>`).join('')}</select></label>
 <label>What did you notice?<textarea required maxlength="600" name="detail" placeholder="Include the time, if the clock still works.">${safe(draft.detail||'')}</textarea></label>
 <p>Filed in this browser only. No address needed.</p><button class="action">Stamp and file</button></div></form>`
 const form=$('form')
 form.noValidate=true
 form.oninput=()=>{draft=Object.fromEntries(new FormData(form));form.detail.setCustomValidity('')}
 form.onsubmit=e=>{e.preventDefault();const missing=[form.place,form.detail].find(el=>!el.value.trim())
 if(missing){missing.focus();notice(missing===form.detail?'Please describe the haunting.':'Where did it happen?');return}
 const rec={...Object.fromEntries(new FormData(form)),id:'H-'+(246+records.length),date:new Date().toLocaleDateString()}
 records.unshift(rec);draft={};try{localStorage.setItem('netherwick.reports',JSON.stringify(records))}catch{stored=false}
 history.replaceState({...history.state,receipt:rec.id},'')
 showReceipt(rec)
 }
 const filed=records.find(r=>r.id===history.state?.receipt)
 if(filed)showReceipt(filed)
 }else{
 drawArchive()
 }
}
function showReceipt(rec){
 const paper=$('.paper')
 const height=paper.offsetHeight
 $('.paper').innerHTML=`<h2>Report filed</h2><div class="stamp">${rec.id} · Received</div><p>Keep this number. Your report is in the case drawer under ${rec.kind.toLowerCase()}.</p><p>${stored?'Saved in this browser.':'Storage is unavailable. Keep this tab open.'}</p><button type="button" class="action" onclick="pendingCase='${rec.id}';go('cases')">Open case ${rec.id}</button>`;$('.paper button').focus({preventScroll:true})
 paper.style.minHeight=height+'px'
 scrollTo(0,0)
}
function advance(){
 let n=Math.min(45,42+Math.floor((Date.now()-ticket)/12000))
 history.replaceState({...history.state,ticket},'')
 $('#number').textContent=n
 if(!$('#serving')||$('#serving').textContent==n)return
 $('#serving').textContent=n;$('.line').style.translate=-(n-42)*20+'vw 0'
 $('#progress').innerHTML=n===45?`<p>Mabel is ready for you.</p><button class="action" onclick="go('file')">Speak to the clerk</button>`:`<p>${['A disputed inheritance. Both parties are here.','The gentleman in the hat is renewing his haunting permit.','One last change of address.'][n-42]}</p><button class="action" onclick="ticket-=12000;advance()">Call the next number</button>`
}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go))
addEventListener('keydown',e=>{if(e.key==='Escape'){if($('#held'))putBack();else if($('#delivery'))reshelve();else if(state)go();else $('#speech').hidden=true}})
addEventListener('pointermove',e=>{if(!state&&!calm.matches)$('#clerk .eyes').style.translate=(e.clientX/innerWidth-.55)*19+'px '+(e.clientY/innerHeight-.4)*13+'px'})
let audio
$('#bell').onclick=()=>{
 if(!calm.matches) ringBell()
 $('#speech').hidden=false;$('#speech').textContent=['“Yes, I can see you. That’s unusual for this line.”','“The drawers know most things. I handle the rest.”','“Three rings summons the supervisor.”','“I’m also the supervisor.”','“We used to have a suggestion box. It suggested we let it go.”'][rings++%5]
 clearTimeout(timer);timer=setTimeout(()=>$('#speech').hidden=true,3700)
 try{audio??=new AudioContext();for(const f of [1150,1740,2740]){let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.value=.046;g.gain.exponentialRampToValueAtTime(.00001,audio.currentTime+1.25);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+1.3)}}catch{}
}
function ringBell(){$('.ding').animate([{translate:'0 7px'},{rotate:'4deg'},{rotate:'-3deg'},{}],{duration:340})}

const labels=['Who’s pacing upstairs?','Why is it freezing?','Where are my spoons?','Whose reflection is that?','Do I have a lodger?','Who’s playing piano?','Forward their mail?','Who wrote on the wall?']
const tints=['#ffcb49','#92ddbd','#ff946a','#ffdd64','#8ed9d3','#ff9b76','#a3dbac','#ffce43']
const icon=(view,paths)=>`<svg aria-hidden="true" viewBox="${view}" stroke="${ink}" stroke-linejoin="round" stroke-linecap="round" stroke-width="4" fill="${cream}">${paths}</svg>`
const clip=icon('0 0 40 80','<path fill="none" stroke-width="7" d="M6 53V16C6 -3 34 -2 34 15V62C34 81 12 81 12 62V24Q12 12 22 16L23 55"/><path fill="none" stroke="#a8c9bc" stroke-width="3" d="M6 53V16C6 -3 34 -2 34 15V62C34 81 12 81 12 62V24Q12 12 22 16L23 55"/>')
const mouse=icon('0 0 112 78',`<circle cx="24" cy="25" r="19" fill="#c98255"/><circle cx="88" cy="25" r="19" fill="#c98255"/><path fill="#e7b17c" d="M12 78Q11 16 56 16Q99 16 100 78"/><g fill="${ink}"><ellipse cx="36" cy="47" rx="3" ry="7"/><ellipse cx="76" cy="47" rx="3" ry="7"/><path d="M50 58h12l-6 6Z"/></g><path d="M23 61L3 55M91 61L109 53M23 67L4 70M91 67L107 70"/>`)
const tiny=icon('0 0 100 90',`<path d="M6 90Q12 74 11 44C12 -9 87 -9 88 43Q88 72 94 90" /><g fill="${ink}"><ellipse cx="30" cy="41" rx="4" ry="9"/><ellipse cx="64" cy="41" rx="4" ry="9"/><ellipse cx="47" cy="64" rx="5" ry="7"/></g>`)
function drawIndex(){
 room.innerHTML=back+`<div class="wood"></div><div class="tray">
 <div class="rails">${icon('0 0 1000 800','<path fill="#328e7e" d="M170 5H830L996 777V798H4V777Z"/><path fill="#073d3c" d="M197 40H803L956 770H44Z"/><path fill="none" stroke="#7dcbae" stroke-width="6" d="M16 767L177 14H821"/><path fill="none" stroke="#0e5352" stroke-width="10" d="M832 31L985 768"/>')}</div>
 <div class="spine steel"><h2>Find an answer</h2><div class="brass"><input id="search" type="search" placeholder="Search the drawer" aria-label="Search the drawer"></div></div>
 <div class="pack">${labels.map((l,i)=>`<div class="leaf" style="--i:${i};--tab:${[5,52,22,55,4,40,7,52][i]}%;--tint:${tints[i]};--slant:${[-1,1,-.6,1.2,-1,.4,-.7,.8][i]}deg">
 <i class="edges cutEdges"></i><button class="question" onclick="lift(${i},this)">${l}</button>
 ${i===2||i===5?`<button class="peek" aria-label="${i===2?'A small ghost':'The drawer mouse'}" onclick="surprise(this,${i})">${i===2?tiny:mouse}</button>`:i===0||i===6?`<i class="clip">${clip}</i>`:''}</div>`).join('')}</div>
 <div class="lip steel"><div class="grip brass"></div></div></div>
 <div id="noCards" class="stock" hidden>No cards filed under that. Try “noise” or “mirror”.<button class="action" onclick="go('file')">File a report</button></div>`
 $('.rails svg').setAttribute('preserveAspectRatio','none')
 $('#search').oninput=riffle
 $('#search').onkeydown=e=>{if(e.key==='Enter')$('.question:not(:disabled)')?.click()}
}
function riffle(){
 const words=$('#search').value.trim().toLowerCase().split(/\s+/)
 let count=0
 document.querySelectorAll('.leaf').forEach((el,i)=>{
 const match=words.every(w=>(topics[i].join(' ')+' '+labels[i]).toLowerCase().includes(w))
 count+=match?1:0
 el.classList.toggle('miss',!match)
 el.querySelector('.question').disabled=!match
 if(!calm.matches)el.animate([{transform:'translateY(0)'},{transform:'translateY(-13px) skewX(-4deg)'},{transform:'none'}],{duration:280,delay:i*29})
 })
 $('#noCards').hidden=!!count
}
function surprise(b,i){
 b.classList.toggle('up')
 b.querySelector('span')?.remove()
 if(b.classList.contains('up'))b.insertAdjacentHTML('beforeend','<span>'+(i===2?'Filed under Boo.':'I eat duplicates.')+'</span>')
}
let pulled,closing=false
function lift(i,b){
 if($('#held'))return
 sceneHistory(2,{topic:i})
 pulled=b;const t=topics[i]
 $('.tray').inert=true
 room.insertAdjacentHTML('beforeend',`<article class="stock buff" id="held" style="--tint:${tints[i]}"><button class="return" onclick="putBack()">Put back</button><h3>${t[2]}</h3><p>${t[3]}</p><p>${t[4]}</p><button class="action" onclick="draft.kind='${t[1]}';go('file')">File a report</button><div class="fingers">${icon('0 0 176 125',hand)}</div></article>`)
 document.title=t[2]+' | '+counterTitle
 room.classList.add('studying')
 $('.return').focus({preventScroll:true})
}
function putBack(){
 if(closing)return
 sceneHistory(1)
 document.title=roomTitle()
 closing=true
 const card=$('#held')
 room.classList.remove('studying')
 card.remove();if($('.tray'))$('.tray').inert=false
 pulled.focus({preventScroll:true});closing=false;scrollTo(0,0)
}

const sample={id:'H-245',kind:'Noise',place:'Council chamber',detail:'Every empty chair scrapes backwards when a vote is called.',date:'Sample case',done:true}
let pendingCase='',hunt=0,typeTimer
function stacks(){
 const colours=['#e8a84d','#dc6940','#edc06e','#528e75','#e3b658','#cd8251','#73aa91']
 let paths='<rect width="1600" height="800" fill="#103b3b"/>'
 for(let row=0;row<5;row++){
 for(let col=0;col<8;col++){
 const j=row*8+col,k=(col*9+row*13)%7
 let items=''
 if(k===1||k===3||k===6){
 for(let b=0;b<5;b++){
 let h=98+(j+b*19)%28
 items+=`<g transform="translate(${9+b*35} ${144-h}) rotate(${(b===4&&k===1)?8:0} 0 ${h})"><rect width="33" height="${h}" rx="4" fill="${colours[(b+j*3)%7]}"/><path fill="#fdecba" d="M5 13H28V56H5Z"/><path d="M11 21H21M11 27H21M11 34H18M7 ${h-13}H26" stroke-width="2"/><circle cx="16" cy="${h-31}" r="6" fill="${ink}"/></g>`
 }
 }else{
 items=`<rect x="12" y="35" width="172" height="111" fill="${colours[k]}" rx="5"/><path d="M13 59H183V69H13" fill="#063134" opacity=".25"/><rect x="6" y="28" width="183" height="31" rx="4" fill="${k===2?'#fcce72':'#d19347'}"/><path d="M13 34H180" stroke="#ffda8b"/><rect x="68" y="72" width="58" height="13" rx="6" fill="${ink}"/><rect x="52" y="96" width="92" height="37" fill="#fff0be" rx="3"/><path d="M64 106H127M64 113H103M64 121H114" stroke-width="2.5"/>`
 }
 if(j===12||j===33)items=`<path d="M17 142Q21 60 99 59Q178 60 178 142" fill="#154e4a"/><g fill="#ffcf41"><ellipse cx="75" cy="100" rx="9" ry="17"/><ellipse cx="122" cy="100" rx="9" ry="17"/></g>`
 paths+=`<g transform="translate(${col*200} ${row*160})">${items}</g>`
 }
 paths+=`<rect y="${row*160+143}" width="1600" height="19" fill="#38796a"/><path d="M0 ${row*160+148}h1600" stroke="#75a785" stroke-width="3"/>`
 }
 for(let i=0;i<9;i+=2)paths+=`<rect x="${i*200-9}" width="18" height="820" fill="#21655b"/><path d="M${i*200-3} 0V804" stroke="#5b9783" stroke-width="3"/>`
 return icon('0 0 1600 800',paths)
}
function porter(){
 const steps=Array.from({length:10},(_,i)=>`<rect x="0" y="${70+i*63}" width="154" height="16" rx="4" fill="#ffcf5c"/>`).join('')
 return icon('0 0 490 760',`<g transform="translate(272 10) skewX(-12)">${steps}<g fill="#e58532"><rect width="24" height="710" rx="10"/><rect x="135" width="24" height="710" rx="10"/></g>
 <path stroke="#ffda6d" d="M7 13V694M142 13V694"/>${[12,146].map(x=>`<circle cx="${x}" cy="719" r="23" fill="#22625b"/><circle cx="${x}" cy="719" r="8" fill="#ffcd4e"/>`).join('')}</g>
 <g class="otto"><path fill="#a6dbc4" d="M105 257Q110 113 235 126Q368 131 345 310Q313 475 391 490C367 532 323 544 286 524C236 592 201 549 186 541C142 585 90 563 84 530C36 538 7 493 39 465Q100 413 105 257Z"/>
 <path stroke="none" d="M108 258Q117 127 229 128Q308 130 307 257Q286 389 220 436Q132 507 87 505Q31 505 42 466Q104 410 108 258Z"/>
 <path fill="#b63722" d="M98 208Q75 179 120 135Q187 66 299 100Q360 119 335 176Z"/>
 <path fill="#fb6340" d="M102 191Q73 158 128 111Q213 45 302 95Q342 118 332 155Q195 145 102 191Z"/>
 <path fill="#a33322" d="M324 157Q181 131 53 215Q46 238 169 203Z"/>
 <path fill="#ffcf4d" d="M167 117L204 103L211 136L178 148Z"/><path d="M177 121L195 114M180 129L198 122" stroke-width="3"/>
 <g class="eyes" fill="${ink}"><ellipse cx="141" cy="266" rx="8" ry="17"/><ellipse cx="223" cy="249" rx="8" ry="17"/></g>
 <path d="M118 241L148 228M200 208L231 216" stroke-width="7"/>
 <path fill="${ink}" d="M176 294Q151 275 127 306Q117 318 102 302Q114 349 176 316Q241 337 249 279Q232 304 216 288Q193 271 176 294Z"/>
 <path fill="#e64a2c" d="M91 347Q214 385 336 293L325 342Q232 424 82 385Z"/><path fill="#ffbf39" d="M129 357L149 359L137 394L115 391ZM263 334L280 327L287 365L270 375Z"/>
 <path d="M288 386Q336 366 351 299Q360 274 377 286Q405 273 411 301Q431 300 424 335Q383 442 304 444" fill="#fffde8"/>
 <path fill="none" d="M377 286L371 307M411 301L398 319"/>
 <g class="cargo"><path fill="#e4a34c" d="M17 389H177V490H17Z"/><rect x="10" y="379" width="174" height="28" fill="#ffcc65"/><rect x="65" y="424" width="61" height="13" rx="6" fill="${ink}"/></g>
 <g transform="translate(47 438) scale(.66)">${hand}</g></g>`)
}
function drawArchive(){
 const requested=pendingCase;pendingCase=''
 room.innerHTML=back+`<div class="stacks">${stacks()}</div><div class="sunbeam"></div><div class="ladder">${porter()}</div>
 <div class="sign stock"><h2>Check a case</h2><p data-lettering>Records office</p></div>
 <div class="writing wood"></div>
 <form class="lookup steel" novalidate><label for="lookup">Case number</label><div><input id="lookup" autocomplete="off" required placeholder="H-245" maxlength="22"><button class="action">Fetch file</button></div>
 <p>Try <button type="button" class="sample" onclick="fetchFile('H-245')">H-245</button> from the council chamber.</p>
 ${records.length?'<label class="recent">Your files<select aria-label="Your files"><option value="">Choose a number</option>'+records.map(r=>'<option>'+r.id+'</option>').join('')+'</select></label>':''}</form>
 <div class="basket">${icon('0 0 340 190','<path fill="#944d2a" d="M8 85L66 7H307L333 87V171H8Z"/><path fill="#ffc755" d="M29 98L68 31H133L152 47H299L319 121Z"/><path fill="#fff5d4" d="M22 120L53 60H298L315 120Z"/><path fill="#ba6333" d="M8 89H123L141 115H210L229 89H333V177H8Z"/><path d="M18 97H116M237 97H325" stroke="#fdb566"/><rect x="99" y="123" width="145" height="44" rx="6" fill="#ffd772"/>')}<b>Returns</b></div><div id="archiveStatus" role="status"></div>`
 $('#lookup').oninput=e=>{
 clearTimeout(typeTimer)
 hunt++; $('.ladder').getAnimations().forEach(a=>{if(a.id==='retrieval')a.cancel()});$('.ladder').classList.remove('searching');$('#archiveStatus').textContent=''
 const value=e.target.value.trim()
 if(/^([Hh]-?)?\d{3,}$/.test(value))typeTimer=setTimeout(()=>fetchFile(value),500)
 }
 $('.lookup').onsubmit=e=>{e.preventDefault();fetchFile($('#lookup').value)}
 if($('.recent select'))$('.recent select').onchange=e=>{if(e.target.value)fetchFile(e.target.value)}
 if(requested)fetchFile(requested)
}
async function fetchFile(q){
 clearTimeout(typeTimer)
 q=q.trim()
 if(!q)return notice('Enter a case number.')
 if($('#delivery'))return
 const record=[...records,sample].find(r=>r.id.slice(2)===q.toUpperCase().replace(/^H-?/,''))
 const seq=++hunt,ladder=$('.ladder')
 $('#lookup').value=q;$('#archiveStatus').textContent='Otto is checking the shelves…'
 ladder.getAnimations().forEach(a=>{if(a.id==='retrieval')a.cancel()})
 const run=ladder.animate([{transform:'translateX(0)'},{transform:'translateX(-65vw)',offset:.43},{transform:'translateX(-65vw)',offset:.57},{transform:'translateX(0)'}],{duration:calm.matches?0:860,easing:'ease-in-out'})
 run.id='retrieval'
 ladder.classList.add('searching')
 try{await run.finished}catch{return}
 if(seq!==hunt||state!=='cases')return
 ladder.classList.remove('searching');$('#archiveStatus').textContent=''
 const notes={
 Noise:'Enter the time and duration of each disturbance in a log. The night clerk accepts estimates from clocks that have stopped.',
 Temperature:'Record the temperature near the draught and across the room at the same time tomorrow.',
 'Lost property':'Keep one item from the set for comparison. We will ask the borrower to describe the pattern.',
 Reflections:'Note which side of the glass the incident began on.',
 Visitors:'Please ask whether the visitor remembers the previous street name.',
 Post:'Keep the envelope with its postmark intact.',
 Messages:'Copy the exact wording before you redecorate.'
 }
 const note=record?.done?'Felt pads fitted. The motion carried in silence.':(notes[record?.kind]||'Keep a dated log of any further visits.')
 room.insertAdjacentHTML('beforeend',record?`<article id="delivery" class="folio">
 <section><h3>${record.id}</h3><b>${record.date} · ${record.kind}</b><h4>${safe(record.place)}</h4><p>${safe(record.detail)}</p></section>
 <section class="buff"><div class="stamp">${record.done?'Resolved':'Received'}</div><h4>Clerk’s note</h4><p>${note}</p><button class="action" onclick="reshelve()">Return file</button></section></article>`:
 `<article id="delivery" class="emptyBox"><div class="flaps"></div><div class="web">${icon('0 0 200 180','<g fill="none" stroke="#fdf4cd" stroke-width="3"><path d="M0 0L190 56M0 0L120 150M0 0L33 160M0 0L164 112M0 132Q25 116 28 134Q35 102 96 121Q88 78 138 93Q122 52 160 47L158 0M0 75Q9 60 15 74Q30 50 56 71Q53 40 82 56Q76 30 97 29L98 0"/></g><path d="M96 121V148"/><circle cx="96" cy="155" r="9" fill="#082f34"/><path d="M85 167L96 154L108 167M80 153H112"/>')}</div><h3>No file found</h3><p>“Just the usual tenant.” Try the digits on your receipt, or H-245 for the sample case.</p><button class="action" onclick="reshelve()">Return box</button></article>`)
 $('.lookup').inert=true
 sceneHistory(2,{query:q})
 document.title=(record?.id||'No file found')+' | '+counterTitle
 const el=$('#delivery')
 room.classList.add('reading')
 el.querySelector('button').focus({preventScroll:true})
}
function reshelve(){
 if(closing)return
 sceneHistory(1)
 document.title=roomTitle()
 closing=true
 const el=$('#delivery')
 room.classList.remove('reading')
 el.remove();closing=false
 if(state==='cases'){$('.lookup').inert=false;$('#lookup').focus({preventScroll:true});$('#lookup').select();scrollTo(0,0)}
}

const counterTitle=document.title
function roomTitle(){
 return state?({queue:'Your number',answers:'Find an answer',cases:'Check a case',file:'File a report'})[state]+' | '+counterTitle:counterTitle
}
function go(next=''){
 if(next===state)return
 clearTimeout(typeTimer);hunt++;clearInterval(queueTimer);$('#speech').hidden=true
 if(next)origin=$('[data-go="'+next+'"]')
 state=next
 sceneHistory(Number(!!next))
 home.classList.add('returned')
 home.hidden=!!next;room.hidden=!next
 room.classList.remove('studying','reading')
 if(next)render()
 else room.replaceChildren()
 document.title=roomTitle()
 scrollTo(0,0)
 room.tabIndex=-1
 ;(next?room:origin).focus({preventScroll:true})
}
addEventListener('pointerdown',()=>document.body.classList.remove('keyboard'),true)
addEventListener('keydown',e=>{if(e.key==='Tab'||e.key.startsWith('Arrow'))document.body.classList.add('keyboard')},true)
 
let restoring=false
function sceneHistory(depth,detail={}) {
 if(restoring)return
 const address=state?'#'+state+(detail.topic!=null?'/'+detail.topic:''):location.pathname+location.search
 const same=history.state?.depth===depth && history.state?.state===state
 history[same?'replaceState':'pushState']({depth,state,...detail},'',address)
}
function restore(){
 const [roomName,id]=location.hash.slice(1).split('/')
 const target=['queue','file','answers','cases'].includes(roomName)?roomName:''
 const saved=history.state||{}
 restoring=true
 try{
  if(target!==state)go(target)
  if(state==='answers'&&/^\d+$/.test(id)&&topics[id])lift(+id,document.querySelectorAll('.question')[id])
  else if(state==='cases'&&saved.depth===2)fetchFile(saved.query)
  else if($('#held'))putBack()
  else if($('#delivery'))reshelve()
 }finally{restoring=false}
}
addEventListener('popstate',restore)
restore()
