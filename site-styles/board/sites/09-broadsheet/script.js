const paper=document.querySelector('#paper'), wire=document.querySelector('#wire')
const cut=(name,alt)=>`<img class="cut" data-art="${name}" src="assets/${name}.webp" alt="${alt}">`
const judge=cut('court','Justice Pottle in his full wig'), flight=cut('weather','A correspondent over the clouds'), bench=cut('bench','The iron and timber seat'), bread=cut('ads','A fresh heel'), editor=cut('editor','Our editor')
const more=t=>`<strong class="more">${t}</strong>`
const gridMark=()=>`<span data-art="puzzle" class="mini" aria-hidden="true">${Array.from({length:25},(_,i)=>`<i>${[0,4,20,24].includes(i)?'':numbers[i]||''}</i>`).join('')}</span>`
let late=false, current='front', busy=false,returnPending=false
function front(){return `
<header>
<div class="nameplate"><a class="stamp" href="grown.html" aria-label="Evening edition · open The Square Exchange">Evening edition</a><h1>The Daily Coo</h1><div class="price">One crumb<em>Payable on delivery</em></div></div>
<div class="edition date"><span data-lettering>Vol. XLII &nbsp; No. 118</span><b><time datetime="1935-05-16">Belfry Square, Thursday, 16 May 1935</time></b><span>Reported entirely by pigeons</span></div>
</header>
<div class="spread">
<button data-page="court" class="lead">
<div class="leadCopy"><h2>Crumb<br> case<br> dismissed</h2><p>Judge finds no evidence after brief recess for lunch.</p>${more('Read the court report')}</div>
<figure>${judge}<figcaption>Mr Justice Pottle, shortly before the recess.</figcaption></figure>
</button>
<aside>
<button data-page="weather"><h3>Weather by wing</h3>${flight}<p>Westerly, with considerable difficulty going east to west.</p>${more('Full forecast')}</button>
<button data-page="bench"><h3>In memoriam</h3>${bench}<p>Bench No. 4, South Walk.<br>1891–1935.</p>${more('Read the obituary')}</button>
</aside>
</div>
<section class="below">
<button data-page="puzzle">${gridMark()}<div><h3>The crossword</h3><p>Five squares each way. No assistance from the flock.</p>${more('Take a pencil')}</div></button>
<button data-page="ads"><div><h3>Small ads</h3><p>Wanted, for sale and one offer of lodgings.</p>${more('Answer an ad')}</div>${bread}</button>
<button data-page="editor">${editor}<div><h3>From the editor</h3><p>A word on our coverage of the square.</p>${more('Letters desk')}</div></button>
</section>${late?bulletin():''}`}
function bulletin(){return '<button class="late" data-page="late"><b>Stop press</b> &nbsp; Evidence recovered &nbsp;</button>'}
const back=`<nav><button data-page="front" data-home>Front page</button><span>The Daily Coo</span><i>Evening edition</i></nav>`
const stories={
court:()=>`<article class="court"><div><h1>Crumb case dismissed</h1><h4>By Ada Crop, at the Sessions</h4>
<p>Mr Justice Pottle this afternoon dismissed the charge of unlawful possession of a white crumb brought against a young cock of the East Gutter.</p>
<p>The crumb, described by three witnesses as “a very fair size”, was placed before His Honour on a saucer. At twelve precisely the court rose for luncheon. On its return the saucer was still there.</p>
<p>Asked whether the exhibit had been moved, the usher said he had not taken his eyes off the door. Counsel established that the door was at the opposite end of the room.</p>
<p>“I have looked into this matter personally,” said His Honour, brushing down his front. “There is absolutely nothing in it.”</p>
<p>The accused left by an open window. An application for the return of his property was adjourned indefinitely.</p></div>
<figure><button class="justice" aria-label="Watch the evidence" aria-pressed="false">${judge}<span class="lid"></span><span class="evidence"></span></button><figcaption id="testimony" aria-live="polite">Watch the evidence. His Honour is looking away.</figcaption><blockquote>“There is absolutely nothing in it.”</blockquote></figure></article>`,
weather:()=>`<article class="weather"><h1>Weather by wing</h1><div class="sky"><button class="compass" aria-label="Turn the wind clockwise. Use the keyboard or drag to set direction."><svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="73" fill="none" stroke="currentColor"/><circle cx="100" cy="100" r="68" fill="none" stroke="currentColor" stroke-width="5" stroke-dasharray="1 4.34"/>${Array.from({length:8},(_,i)=>`<g transform="rotate(${45*i} 100 100)"><path d="M100 ${i%2?47:22} L111 100H89Z" fill="var(--paper)" stroke="currentColor"/><path d="M100 ${i%2?47:22} L111 100H100Z" fill="currentColor"/></g>`).join('')}<circle cx="100" cy="100" r="10" fill="var(--ink)"/><g fill="var(--ink)" text-anchor="middle" font-size="18"><text x="100" y="18">N</text><text x="100" y="196">S</text><text x="10" y="106">W</text><text x="190" y="106">E</text></g><path class="needle" d="M100 93 L24 100 100 107 132 100Z" fill="var(--spot)" stroke="var(--paper)"/></svg><span>Turn the wind</span></button><div class="gale" data-art="weather"><div class="clouds"></div><div class="wings"></div></div><div class="reading" aria-live="polite">W<em>Force 4</em></div></div><div class="reports">${[
['At the roofs','Loose soot over Bell Lane. A test pigeon released from the library at four was back on the library at four.'],
['Below the eaves','Sheltered, except at the gap above Miller’s. Cross in single file. The drainpipe is occupied by the observer.'],
['After dark','Wind easing. Light rain by nine, first on the north side of the statue, then, by the usual process, underneath it.']].map(([h,t])=>`<section><h3>${h}</h3><p>${t}</p></section>`).join('')}</div><h4>Observations by Nell Gale, still at the drainpipe</h4></article>`,
bench:()=>`<article class="obit mourning"><h1>Bench No. 4</h1><em>South Walk, 1891–1935</em><button class="seat" aria-pressed="false">${bench}<span class="visitor"></span><strong class="more">Take a seat</strong></button><div class="columns"><p>We record with regret the removal on Tuesday of the fourth bench along South Walk. It was forty-four years in the ground and had lately developed a list to port.</p><p>For thirty seasons it received the same gentleman at a quarter past ten. On the first morning of his retirement he came at nine. The bench was ready.</p><p>Its broad back gave three generations their first experience of landing. The small brass plate was warm even in October.</p><p>It is survived by two iron ends and a space in the gravel. Friends will assemble there tomorrow. No flowers. Seed, if desired.</p></div><div class="ornament">❧</div></article>`,
editor:()=>`<article class="editor"><figure>${editor}<figcaption>Edwin Sill, proprietor and editor.</figcaption></figure><div><h1>From the editor</h1><h4>Sir,</h4><p>Your paper claims to cover the whole of Belfry Square. I live under the third arch and have yet to see one of your reporters down here.</p><p>Yours faithfully,<br><i>A subscriber of long standing</i></p><p class="answer">Our correspondent is quite right. In common with every member of the editorial staff, I am a pigeon. We have always taken “the whole of Belfry Square” to mean that portion visible from the clock.</p><p>We have today appointed a reporter to the third arch. He will take up his post as soon as the cat has taken up another.</p><button id="signature" aria-label="Tap the editor’s signature">E. Sill</button></div></article>`,
late:()=>`<article class="extra"><h1>Stop press</h1><div>${bread}<section><h2>Evidence recovered</h2><p>A crumb has been found in the turn-up of the judge’s robe. Police are asking the public to refrain from identifying it until the family has been informed.</p><p>The saucer has been recalled.</p><button data-page="court">${more('Original court report')}</button></section></div></article>`
}
const ads=[['Room to let','Dry recess over the chemist’s. South facing. Would suit a quiet pair who rise before the shutters.','Mrs Tile','Come at dawn. The second drain from the left is the bell.'],['Wanted','One length of pink wool, about a beak and a half. Last seen attached to a fairly large jumper.','Alf Twine','Please bring a sample to the nest above the tobacconist. Leave the jumper.'],['For sale','Half a roll. One careful owner. Some loss at one end. Will exchange for the other half.','Miss Crust','I shall meet you at the fountain. I will be holding the roll.'],['Companion sought','Steady walker to accompany retired racing pigeon on short trips round the bandstand. No racing.','Bert West','Saturday at two, by the tuba. We shall go at your pace.']]
ads.push(['Lost','Silver ring marked B17. Last seen round my left ankle. No questions if returned with ankle.','Dot Bell','Thank you. I can walk over to collect it, with some difficulty.'],['Clock service','Woken at first light, on your own sill. Sundays by arrangement. No refunds in June.','Mr Early','Leave the curtains open one inch. I shall do the rest.'],['Exchange','Two sound twigs for one bent one. Must turn a corner.','Kit Reed','Kindly bring it round. The corner is on the left.'])
let answers={}, drafts={}
try{answers=JSON.parse(localStorage.cooLetters||'{}')}catch{}
stories.ads=()=>`<article class="ads"><h1>Small advertisements</h1><p class="instructions">Write to the name beneath each notice. Replies by return pigeon.</p><div class="adsheet">${[[0,4,6],[2,3],[1,5]].map(group=>`<div>${group.map(i=>{
 const [h,t,n]=ads[i]
 return `<section class="notice n${i}">${i===2?bread:i===3?editor:i===5?flight:''}<h3>${h}</h3><p>${t}</p><button data-ad="${i}" class="more" aria-expanded="false">${answers[i]?'Reply from':'Write to'} ${n}</button></section>`
}).join('')}</div>`).join('')}</div></article>`
function reply(i,posted=false){
 const [, ,n,r]=ads[i],btn=paper.querySelector('[data-ad="'+i+'"]')
 let box=document.querySelector('dialog.post')
 if(!box){
   box=document.createElement('dialog')
   box.className='post'
   box.setAttribute('aria-label','Correspondence with '+n)
   box.innerHTML='<button data-close aria-label="Close">×</button><div class="correspondence"></div>'
   document.body.append(box)
   box.firstChild.onclick=()=>box.close()
   box.onclose=()=>{btn.setAttribute('aria-expanded','false');box.remove()}
   box.showModal()
 }
 const area=box.querySelector('.correspondence')
 if(area.childElementCount&&!posted){area.replaceChildren();btn.setAttribute('aria-expanded','false');return}
 btn.setAttribute('aria-expanded','true')
 area.innerHTML=answers[i]?'<div class="returned" tabindex="-1"><i>Your note</i><p></p><b>By return post</b><p>'+r+'</p><em>'+n+'</em></div>':'<form novalidate><i>Dear '+n+',</i><textarea aria-label="Your note to '+n+'" rows="3" maxlength="400" required placeholder="Write here…"></textarea><button class="more">Send by pigeon</button><small>Fictional post. Saved on this device.</small></form>'
 if(answers[i]){
  btn.textContent='Reply from '+n
  area.querySelector('p').textContent=answers[i]
  area.firstChild.focus({preventScroll:true})
 }else{
  const field=area.querySelector('textarea')
  field.value=drafts[i]||''
  field.oninput=()=>{drafts[i]=field.value;field.setCustomValidity('')}
  field.form.onsubmit=e=>{e.preventDefault();if(!field.value.trim()){notice('A few words, please.');return}answers[i]=field.value;try{localStorage.cooLetters=JSON.stringify(answers)}catch{news('Saved for this visit.')}reply(i,true)}
  field.focus({preventScroll:true})
 }
 box.scrollTop=0
}
const solution=' COO SOLARARISEDAVID LES '
const clues=[
[1,1,1,'What our reporters say'],[4,5,1,'Powered by the sun'],[6,10,1,'Get up'],[7,15,1,'Goliath’s opponent'],[8,21,1,'French “the”, plural'],
[1,1,5,'Reef builder'],[2,2,5,'Fruit of a peace offering'],[3,3,5,'Watering hole in the desert'],[4,5,5,'Down in the beak'],[5,9,5,'Colour of our late edition stamp']]
const numbers=Object.fromEntries(clues.map(([n,i])=>[i,n]))
let letters=Array(25).fill(''),selected=1,step=1
const cellsOf=([n,i,d])=>Array.from({length:d===1?(i===1||i===21?3:5):(i>=5?3:5)},(_,k)=>i+d*k)
stories.puzzle=()=>`<article class="puzzle"><section><h1>The crossword</h1><div class="grid" data-art="puzzle">${[...solution].map((c,i)=>c===' '?'<div class="black"></div>':`<label class="cell">${numbers[i]||''}<input autocomplete="off" autocapitalize="characters" spellcheck="false" value="${letters[i]}" data-cell="${i}" aria-label="Row ${Math.floor(i/5)+1}, column ${i%5+1}"></label>`).join('')}</div><button class="more" id="check">Check my pencil marks</button></section><section class="clues">${clues.map((c,i)=>`${i===0?'<h3>Across</h3>':i===5?'<h3>Down</h3>':''}<button data-clue="${i}"><b>${c[0]}</b> ${c[3]} (${cellsOf(c).length})</button>`).join('')}<button id="hint" class="more">Reveal selected letter</button></section></article>`
const cell=i=>document.querySelector('[data-cell="'+i+'"]')
function select(i,d=step,focus=true){
 if(!cell(i))return
 selected=i;step=d
 let word=clues.find(c=>c[2]===step&&cellsOf(c).includes(i))
 document.querySelectorAll('.cell').forEach(l=>l.classList.toggle('lit',cellsOf(word).includes(+l.firstElementChild.dataset.cell)))
 document.querySelectorAll('[data-clue]').forEach(b=>b.classList.toggle('active',clues[b.dataset.clue]===word))
 if(focus){cell(i).focus({preventScroll:true});cell(i).select()}
}
function pencil(){
 function check(){let errors=0,empty=0; letters.forEach((v,i)=>{if(!cell(i))return;let wrong=!!v&&solution[i]!==v;cell(i).parentNode.classList.toggle('wrong',wrong);if(wrong)errors++;if(!v)empty++})
 news(errors?errors+' incorrect. See the red marks.':empty?'All clear so far. '+empty+' to go.':'Correct in every particular. — Ed.')}
 function write(i,v){letters[i]=cell(i).value=v;cell(i).parentNode.classList.remove('wrong');if(letters.join('')===solution.trim().replaceAll(' ',''))check()}
 document.querySelectorAll('[data-cell]').forEach(el=>{
 const i=+el.dataset.cell
 el.onpointerdown=()=>{if(document.activeElement===el)select(i,6-step)}
 el.onfocus=()=>{select(i,step,false);el.select()}
 el.onclick=()=>el.select()
 el.oninput=()=>{const v=el.value.toUpperCase().replace(/[^A-Z]/g,'').slice(-1);write(i,v);if(v&&cell(i+step)&&(step===5||i%5!==4))select(i+step)}
 el.onkeydown=e=>{let k=e.key,delta={ArrowUp:-5,ArrowDown:5,ArrowRight:1,ArrowLeft:-1}[k]
 if(delta){e.preventDefault();if(Math.abs(delta)===5||Math.floor(i/5)===Math.floor((i+delta)/5))select(i+delta,Math.abs(delta))}
 if(k===' '||k==='Enter'){e.preventDefault();select(i,6-step)}
 if(k==='Backspace'){e.preventDefault();if(!letters[i]&&(step===5||i%5))select(i-step);write(selected,'')}}
 })
 document.querySelectorAll('[data-clue]').forEach(b=>b.onclick=()=>{let c=clues[b.dataset.clue];select(c[1],c[2]);cell(selected).scrollIntoView({block:'nearest'})})
 document.querySelector('#check').onclick=check
 document.querySelector('#hint').onclick=()=>{write(selected,solution[selected]);select(selected)}
 select(selected,step,false)
}
function wind(){
 const rose=paper.querySelector('.compass'),sky=paper.querySelector('.weather')
 let index=0,drag=false,start
 function blow(n){
  index=n
  const angle=n*Math.PI/4,x=Math.cos(angle),y=Math.sin(angle)
  const direction=['W','NW','N','NE','E','SE','S','SW'][(n%8+8)%8]
  rose.querySelector('.needle').style.transform='rotate('+n*45+'deg)'
  sky.querySelector('.reading').innerHTML=direction+'<em>Force 4</em>'
  sky.style.setProperty('--lean',(-x*7+y*2)+'deg')
  sky.style.setProperty('--dx',x*8+'%')
  sky.style.setProperty('--dy',y*9+'%')
  sky.classList.add('blowing')
  if(!calm.matches)for(const el of sky.querySelectorAll('.clouds,.wings,.reports p,h1')){
   const f=el.matches('.clouds')?2:el.matches('.wings')?-1:.35
   el.animate([{translate:'0px 0px'},{translate:x*f*26+'px '+y*f*23+'px',rotate:f*4+'deg',offset:.28},{translate:-x*f*9+'px '+-y*f*10+'px',offset:.6},{translate:'0px 0px',rotate:'0deg'}],{duration:850,easing:'ease-out'})
  }
 }
 rose.onclick=e=>{if(!drag||!e.detail)blow(index+1);drag=false}
 rose.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();blow(index+(['ArrowLeft','ArrowDown'].includes(e.key)?-1:1))}}
 rose.onpointerdown=e=>{drag=false;start=[e.clientX,e.clientY];rose.setPointerCapture(e.pointerId)}
 rose.onpointermove=e=>{
  if(!rose.hasPointerCapture(e.pointerId)||!start)return
  if(Math.hypot(e.clientX-start[0],e.clientY-start[1])<6&&!drag)return
  drag=true
  const box=rose.querySelector('svg').getBoundingClientRect()
  const n=Math.round(Math.atan2(box.y+box.height/2-e.clientY,box.x+box.width/2-e.clientX)*4/Math.PI)
  const delta=((n-index)%8+12)%8-4
  if(delta)blow(index+delta)
 }
}
// A second impression belongs only on sheets longer than two windows.
const endStamp=document.createElement('button')
endStamp.textContent='Front page'
endStamp.dataset.home=''
endStamp.dataset.page='front'
new ResizeObserver(()=>{
 const story=paper.querySelector('article')
 if(story && story.getBoundingClientRect().bottom+scrollY>2*innerHeight){
   if(!endStamp.isConnected)paper.append(endStamp)
 }else endStamp.remove()
}).observe(paper)
function render(page){
 current=page;paper.innerHTML=page==='front'?front():back+stories[page]()
 if(page==='puzzle')pencil()
 if(page==='weather')wind()
 if(page==='bench')paper.querySelector('.seat').onclick=function(){
  const sat=this.classList.toggle('sat')
  this.setAttribute('aria-pressed',sat)
  this.querySelector('strong').textContent=sat?'Rise quietly':'Take a seat'
 }
 if(page==='court')paper.querySelector('.justice').onclick=function(){
  const gone=this.classList.toggle('gone')
  this.setAttribute('aria-pressed',gone)
  paper.querySelector('#testimony').textContent=gone?'The court regrets the loss of Exhibit A. Re-enact':'Watch the evidence. His Honour is looking away.'
 }
 if(page==='editor')document.querySelector('#signature').onclick=e=>{e.currentTarget.textContent='Coo. Coo. — E. Sill, dictating'}
}
const calm=matchMedia('(prefers-reduced-motion: reduce)')
function turn(page){
 if(busy)return
 busy=true
  recordView(page,page==='front')
 paper.classList.remove('opening')
 const from=current,home=page==='front'

 render(page)
 window.scrollTo(0,0)
 ;(home?paper.querySelector('[data-page="'+from+'"]'):paper.querySelector('nav button'))?.focus({preventScroll:true})
 busy=false
 if(returnPending){returnPending=false;if(current!=='front')turn('front')}
}
document.addEventListener('click',e=>{
 const btn=e.target.closest('button');if(!btn)return
 if(busy){if(btn.dataset.page==='front')returnPending=true;return}
 if(btn.dataset.page){wire.innerHTML='';turn(btn.dataset.page)}
 if(btn.dataset.ad)reply(+btn.dataset.ad)
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]')){if(busy)returnPending=true;else if(current!=='front')turn('front')}})
render('front');paper.classList.add('opening')
setTimeout(()=>{late=true;wire.innerHTML=bulletin();if(current==='front')paper.insertAdjacentHTML('beforeend',bulletin());setTimeout(()=>wire.innerHTML='',8500)},42000)

// Home starts a new visit. Back restores the scene it came from.
function readAddress(){
  const view=location.hash.slice(1)
  if(!['court', 'weather', 'bench', 'puzzle', 'ads', 'editor', 'late'].includes(view))return {}
  return {view}
}
if(!history.state && location.hash)history.replaceState(readAddress(),'')
let restoring=false
const siteTitle=document.title
function recordView(view, closing){
  document.title=closing ? siteTitle : (view[0].toUpperCase()+view.slice(1))+' — '+siteTitle
  if(restoring)return
  history.pushState(closing ? {} : {view},'',closing ? location.href.split('#')[0] : '#'+view)
  window.scrollTo(0,0)
}
addEventListener('popstate',()=>{
  if(!history.state?.view)document.title=siteTitle
  function sync(){
    if(busy){setTimeout(sync,40);return}
    const {view}=history.state||readAddress()
    if(current===(view||'front'))return
    restoring=true
    try{
      turn(view||'front')
    }finally{restoring=false}
  }
  sync()
})

if(history.state?.view)dispatchEvent(new PopStateEvent('popstate'))
