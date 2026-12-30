const stops = [
  ['North Gate', 'The last key', 'At dusk, the keeper locked the city and slipped the iron key into his coat. One winter night he heard a child outside, begging to come in. He turned the key. There was only snow, smooth all the way to the woods. Then a small, cold hand reached out of his pocket and locked the gate again.'],
  ['Bell Tower', 'The thirteenth stroke', 'When the bell cracked, the town sold it for scrap. The bell ringer kept his job. Every night at twelve he climbed the tower, took hold of the severed rope and counted twelve strokes in perfect silence. On the thirteenth, every dog in Greywick began to howl.'],
  ['Widow’s Well', 'A penny for a name', 'Agnes dropped a penny down the well each evening and whispered her husband’s name. For forty years she heard only the splash. On the day of her funeral, pennies began to rain from the mouth of the well. Between each one, a man was calling for Agnes.'],
  ['Candle Lane', 'The blue window', 'The candle maker left a blue taper in her window so her son could find his way home from sea. His ship went down that autumn. Some nights a line of wet footprints leads up to her door. Look closely. The prints are bare, and they start halfway up the wall.'],
  ['South Wall', 'One more shadow', 'Before he took us home, our guide held his lamp against the wall. There were seven of us and eight long shadows. He asked us to raise a hand. Seven hands went up. The eighth stayed low, feeling along the stones until it found a latch.']
];
const $ = selector => document.querySelector(selector);
const repeat = (n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const mirror = art => art+'<g transform="translate(360) scale(-1 1)">'+art+'</g>';
$('#lantern').innerHTML = `<svg viewBox="0 0 360 570" aria-hidden="true" fill="url(#brass)" stroke="#241508" stroke-width="2">
<defs>
<linearGradient id="brass"><stop stop-color="#261b17"/><stop offset=".09" stop-color="#996333"/><stop offset=".18" stop-color="#38221b"/><stop offset=".33" stop-color="#b4783c"/><stop offset=".39" stop-color="#ffdd8e"/><stop offset=".48" stop-color="#976030"/><stop offset=".62" stop-color="#492919"/><stop offset=".8" stop-color="#160f10"/><stop offset=".95" stop-color="#945f32"/><stop offset="1" stop-color="#24171a"/></linearGradient>
<linearGradient id="rim" x2="0" y2="1"><stop stop-color="#ffe294"/><stop offset=".18" stop-color="#b77432"/><stop offset=".48" stop-color="#45231b"/><stop offset=".76" stop-color="#130e10"/><stop offset="1" stop-color="#a76b31"/></linearGradient>
<radialGradient id="fire"><stop stop-color="white"/><stop offset=".22" stop-color="#fff8ae"/><stop offset=".55" stop-color="#ffc445"/><stop offset=".82" stop-color="#ec7115"/><stop offset="1" stop-color="#883311"/></radialGradient>
<radialGradient id="shine"><stop stop-color="#ffdc72" stop-opacity=".93"/><stop offset=".45" stop-color="#ff9920" stop-opacity=".42"/><stop offset="1" stop-color="#ff8215" stop-opacity="0"/></radialGradient>
<linearGradient id="wax"><stop stop-color="#ad4914"/><stop offset=".23" stop-color="#ffbc44"/><stop offset=".44" stop-color="#fff9a1"/><stop offset="1" stop-color="#c0540c"/></linearGradient>
</defs>
<circle cx="180" cy="310" r="268" fill="url(#shine)" stroke="none"/>
${repeat(19,i=>`<rect x="${i%2?176:170}" y="${12-i*22}" width="${i%2?8:20}" height="34" rx="10" fill="none" stroke="url(#brass)" stroke-width="7"/>`)}
<circle cx="180" cy="62" r="30" fill="none" stroke="url(#brass)" stroke-width="10"/>
<path d="M154 111L167 84H193L206 111Z"/><rect x="145" y="98" width="70" height="13" rx="6" fill="url(#rim)"/>
<path d="M48 212Q122 185 146 111H214Q238 185 312 212L300 232H60Z"/>
<path d="M111 211Q158 155 164 112H196Q202 155 249 211Z" fill="#231716"/>
${mirror(`<path d="M59 207Q126 179 153 111H164Q145 175 115 216Z"/><path d="M112 204Q151 163 164 110" fill="none" stroke="#e5a555" stroke-width="3"/>
<path d="M170 135Q155 173 142 188H170Z" fill="#8e4e21"/><path d="M175 162L160 191H175Z" fill="#ffaf38"/>
<path d="M135 157C96 182 92 139 110 146C122 152 107 161 105 153M106 174Q74 181 67 204" stroke="url(#brass)" stroke-width="6" fill="none"/>`)}
<path d="M52 215H308L286 457L239 473H121L74 457Z" fill="url(#fire)"/>
${mirror(`<path d="M56 226L108 236L129 464L76 452Z" fill="#8a2b0c" opacity=".5"/>
<path d="M58 220L82 452M77 228L101 457M106 229L125 465" fill="none" stroke="#ffcf66" stroke-width="3"/>
<path d="M53 232L119 325L66 414M110 239L63 326L122 420" fill="none" stroke="#4b2715" stroke-width="5"/>
<path d="M44 207L60 207L85 456L69 456ZM99 225H116L133 471H115Z"/>
<path d="M108 226L125 466M56 234L77 444" stroke="#f9b655" stroke-width="2"/>
<path d="M109 223H181V251Q125 292 122 350Z" fill="#291710"/>
<path d="M118 331Q125 281 180 250M118 282Q143 258 144 231" stroke="#d78c3d" stroke-width="5" fill="none"/>
<circle cx="128" cy="250" r="9" fill="#f9a327"/>
<path d="M125 445Q128 406 149 424C160 437 140 446 140 433Q134 450 154 456" fill="none" stroke="#572815" stroke-width="5"/>`)}
<path d="M150 462L153 368Q169 360 205 365L211 463Z" fill="url(#wax)" stroke="none"/>
<path d="M153 367Q156 390 161 377T171 395T181 380T196 379T205 365Q180 357 153 367" fill="#fff58f" stroke="none"/>
<path d="M181 368L178 348" stroke="#532014" stroke-width="4"/>
<g id="flame" stroke="none"><circle cx="180" cy="333" r="112" fill="url(#shine)"/><path d="M181 355C146 344 185 313 174 282C203 323 202 344 181 355" fill="#fffed1"/></g>
<path d="M39 205L107 219H253L321 205V222L255 238H105L39 222Z" fill="url(#rim)"/>
<path d="M69 453L118 468H242L291 453Q282 495 216 507L197 524H163L144 507Q78 495 69 453"/>
<path d="M61 441L115 455H245L299 441V459L246 476H114L61 459Z" fill="url(#rim)"/>
<path d="M96 485Q180 506 264 485Q180 529 96 485Z" fill="url(#rim)"/>
${repeat(9,i=>`<path d="M${124+14*i} 479l5 6l-5 6l-5 -6Z" fill="#ffbb54"/>`)}
${[48,109,251,312].map((x,i)=>`<g transform="translate(${x} ${i===0||i===3?209:223})"><path d="M0 -40Q-23 -7 0 4Q23 -7 0 -40Z"/><circle r="10"/></g>`).join('')}
<rect x="154" y="515" width="52" height="12" rx="6" fill="url(#rim)"/><path d="M180 565Q143 530 180 526Q217 530 180 565Z"/>
</svg>`;
let seed=98;
const rand=()=> (seed=seed*16807%2147483647)/2147483647;
function house(x,y,w,tower=false){
 const h=tower?w*2.1:w*(.37+rand()*.65);
 return `<g transform="translate(${x} ${y})"><rect width="${w}" height="420"/>
 <path d="M-5 1L${w/2} ${-h}L${w+5} 1Z"/>
 <path fill="#7095b1" opacity=".17" d="M0 0L${w/2} ${-h}L${w*.29} 0V380H0Z"/>
 ${tower?`<path d="M${w/2} ${-h-29}v43m-7 -32h14" stroke="currentColor" stroke-width="3"/><path d="M-5 13h${w+10}v6H-5zM-4 -17l6 -25l6 25v26H-4zM${w-9} -17l6 -25l6 25v26h-12z"/>`:`<rect x="5" y="-34" width="8" height="37"/>`}
 ${repeat(12,i=>`<path transform="translate(${w*(.14+i%3*.29)} ${24+Math.floor(i/3)*32})" d="M0 14V4L3 0L6 4V14Z" fill="${rand()>.68?'#ffbd62':'#010717'}" opacity="${.24+rand()*.7}"/>`)}
 </g>`;
}
$('#city').innerHTML=`<svg viewBox="0 0 1500 500" preserveAspectRatio="none">
${['#243953','#13243b','#071429','#030b1b'].map((color,i)=>`<g fill="${color}" color="${color}">${repeat(35,j=>house(j*46-25,260+i*61-rand()*79,34+rand()*42,rand()<.09))}${i===1?house(844,139,69,true)+house(930,201,46,true)+house(210,230,57,true):''}</g>`).join('')}
<path d="M0 417${'h15v-13h17v13'.repeat(48)}V500H0Z" fill="#010715"/>
</svg>`;
const coords=[[44,13],[80,35],[59,57],[21,46],[34,84]];
$('#map').innerHTML=`<svg viewBox="0 0 500 400" aria-hidden="true">
<defs><pattern id="blocks" width="45" height="32" patternUnits="userSpaceOnUse" patternTransform="rotate(-23)"><path fill="#38516a" d="M2 3h18v19H2zM24 3h17v11H24zM24 17h17v8H24z"/></pattern></defs>
<path d="M41 207L87 81L220 34L375 52L467 150L431 283L306 367L159 355L64 304Z" fill="url(#blocks)" stroke="#94724d" stroke-width="11"/>
<path d="M41 207L87 81L220 34L375 52L467 150L431 283L306 367L159 355L64 304Z" stroke="#ffe0ac" fill="none" stroke-width="3" stroke-dasharray="7 5"/>
<path d="M220 52L283 113L355 87L400 140L362 201L295 228L245 175L199 202L105 184L98 260L181 287L170 336" stroke="#ffcc73" stroke-width="5" fill="none"/>
</svg>`+stops.map(([name],i)=>`<button class="k-button k-second" style="left:${coords[i][0]}%;top:${coords[i][1]}%">${name}</button>`).join('');
let current=0;
const audio=$('#voice'),pins=[...document.querySelectorAll('#map button')];
function selectStop(i){
 current=i;
 try{sessionStorage.setItem("greywick-stop",i)}catch{}
 pins.forEach((pin,j)=>{pin.classList.toggle('k-second',j!==i);pin.setAttribute('aria-pressed',i===j)});
 [$('#location').textContent,$('#story').textContent,$('#words').textContent]=stops[i];
 audio.src='voices/'+i+'.mp3';
 $('#play').textContent='Listen';
}
pins.forEach((pin,i)=>pin.onclick=()=>{selectStop(i);if(innerWidth<850)$('#stories').scrollIntoView()});
selectStop(0);
$('#next').onclick=()=>selectStop((current+1)%stops.length);
async function listen(){
 if(!audio.paused){audio.pause();return}
 try{await audio.play();Gothic.swell()}catch{notice('This recording could not play. The full story is printed at the stop.')}
}
$('#play').onclick=listen;
audio.onplay=()=>$('#play').textContent='Pause';
audio.onpause=()=>$('#play').textContent=audio.ended?'Replay':audio.currentTime?'Resume':'Listen';
$('#lantern').onclick=()=>{selectStop(0);location.hash='stories';listen()};
// Approximate each principal phase from the mean synodic month.
const phases=['New moon','First quarter','Full moon','Last quarter'];
const descriptions=['Bring a torch for the darkest lanes. The stars are easiest to see tonight.','Look west for a half moon above the bell tower.','Watch the moon rise over the east wall as the walk begins.','The moon rises late. We’ll walk by lantern light all the way.'];
const epoch=Date.UTC(2000,0,6,18,14),quarter=29.530588853*86400000/4;
const first=Math.ceil((Date.now()+86400000-epoch)/quarter);
const form=$('form'),size=form.elements.size;
size.innerHTML=repeat(12,i=>`<option>${i+1}</option>`);
let saved;
try{saved=JSON.parse(localStorage.getItem('greywick'))}catch{}
const nights=Array.from({length:4},(_,i)=>{
 const n=first+i,date=new Date(epoch+quarter*n);
 return {phase:n%4,id:n,day:date.toLocaleDateString('en-GB',{weekday:'short',month:'short',day:'numeric'}),year:date.getFullYear()};
});
let chosen=nights.find(n=>n.id===saved?.id)||nights[0];
$('#phases').innerHTML=nights.map(n=>`<label><input type="radio" name="moon" value="${n.id}" ${n===chosen?'checked':''}><span class="orb moon${n.phase}"></span>${phases[n.phase]}<span>${n.day}</span></label>`).join('');
function choose(){
 $('#when').textContent=chosen.day+' '+chosen.year;
 $('#light').textContent=descriptions[chosen.phase];
}
function showTicket(){
 $('#ticket').hidden=!saved;
 $('#cancel').hidden=!saved;
 $('#join').textContent=saved?'Save changes':'Join this walk';
 form.hidden=!!saved;
 if(saved){
 form.elements.guest.value=saved.name;
 size.value=saved.size;
 $('#ticket p').textContent=saved.name+' — '+saved.size+(saved.size===1?' person':' people')+' on '+saved.day+'. Meet at North Gate at 8:45 pm.';
 }
}
$('#phases').onchange=e=>{
 chosen=nights.find(n=>n.id===+e.target.value);choose();form.hidden=false;$('#ticket').hidden=true;
 Gothic.swell();
};
form.onsubmit=e=>{
 e.preventDefault();
 const entry={id:chosen.id,day:chosen.day+' '+chosen.year,name:form.elements.guest.value.trim(),size:+size.value};
 try{localStorage.setItem('greywick',JSON.stringify(entry))}catch{return notice('Allow local storage in this browser to save your walk.')}
 saved=entry;showTicket();news('Your walk is saved.');Gothic.swell();
};
$('#cancel').onclick=()=>{
 chosen=nights.find(n=>n.id===saved.id)||nights[0];
 document.querySelector('#phases input[value="'+chosen.id+'"]').checked=true;
 choose();showTicket();
};
$('#edit').onclick=()=>{form.hidden=false;$('#ticket').hidden=true;location.hash='nights';$('#nights').scrollIntoView()};
$('#leave').onclick=()=>{localStorage.removeItem('greywick');saved=null;form.reset();showTicket();news('Your group entry has been removed.')};
choose();showTicket();
function mark(){
 $('nav').classList.toggle('scrolled',scrollY>50);
 const visible=['home','route','questions','nights'].filter(id=>$('#'+id).getBoundingClientRect().top<innerHeight*.4).pop();
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+(visible==='route'&&location.hash==='#stories'?'stories':visible))a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
addEventListener('scroll',mark,{passive:true});addEventListener('hashchange',mark);mark();
document.documentElement.style.setProperty('--lunar','url('+$('.moon canvas').toDataURL()+')');
