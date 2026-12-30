const $=s=>document.querySelector(s), main=$('main'), frame=$('.frame')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const articles=[
 {name:'The hedge',pos:[51,60],crop:'50% 76%',caption:'Privet, looking north',term:'The privet shall be cut to the height below, measured from the path at No. 8. Each party shall trim its own side.',unit:'Hedge height',min:90,max:210,step:10,format:n=>n+' cm',fair:[140,160],
 reactions:[['I can read his paper from the sink. I would prefer not to.','I can wear my dressing gown in peace.','Splendid. Even the upstairs landing feels private.'],['The lettuces are delighted.','Enough light for the beans, just.','My sundial has stopped working.']],
 evidence:'The surveyor found a difference of nine inches between the two lawns. She stood on a biscuit tin to establish whose ground was higher.',note:'The tin belonged to No. 8. Its contents remain unaccounted for.'},
 {name:'The fallen plums',pos:[30,43],crop:'17% 42%',caption:'The offending bough',term:'Of every dozen sound plums landing at No. 8, the following share shall return to the grower at No. 6. Wasps have first refusal.',unit:'Plums returned',min:0,max:12,step:1,format:n=>n+' of 12',fair:[5,7],
 reactions:[['I planted that tree before he had a kitchen.','That will do for a small crumble.','Good. I have already sterilised the jars.'],['I shall need another pie dish.','We can each have pudding on Sunday.','Then she can come over and pick them up herself.']],
 evidence:'One branch crosses the boundary by the length of a folded deckchair. At breakfast on Tuesday, twelve plums were found below it. One bore a bicycle tyre mark.',note:'Fruit still attached to a branch is outside the jurisdiction of this survey.'},
 {name:'The drum kit',pos:[76,72],crop:'96% 89%',caption:'Percussion, in situ',term:'Practice may begin at four on weekdays and shall cease at the appointed hour. A solo begun before the deadline enjoys no extension.',unit:'Last beat',min:16*60+15,max:20*60,step:15,format:n=>(Math.floor(n/60)-12)+':'+String(n%60).padStart(2,'0')+' pm',fair:[1050,1095],
 reactions:[['I can hear the entire shipping forecast.','I can hear the news again.','I have been lip-reading the weather.'],['That barely covers the warm-up.','Enough for two songs and a difficult bit.','At last, a proper rehearsal.']],
 evidence:'The bass drum faces west, directly into the pantry window at No. 6. A trial roll moved the lid of the blue sugar bowl a quarter turn.',note:'The cymbals were heard from the post office. The postmaster declined to take sides.'}
]
const riders=[
 ['Walter will put up a screen by the sink.',120,160],
 ['Agnes will pick up every windfall herself.',5,10],
 ['Walter will fit felt pads to the drums.',1050,1155]
]
const lathe='<svg aria-hidden="true" class="lathe" viewBox="-120 -120 240 240">'+Array.from({length:12},(_,i)=>'<path d="M'+Array.from({length:1081},(_,j)=>{let t=j*Math.PI/540,r=110+5*Math.sin(42*t+i*Math.PI/6);return (r*Math.cos(t)).toFixed(2)+','+(r*Math.sin(t)).toFixed(2)}).join('L')+'Z"/>').join('')+'</svg>'
let witness=0
let concessions=[false,false,false]
let terms=[170,3,1140],signed=false,broken=false,visited=[],state='home',current=0,busy=false
try{const save=JSON.parse(localStorage.plumRow);if(save?.concessions)({terms,signed,broken,visited,concessions}=save)}catch{}
function save(){try{localStorage.plumRow=JSON.stringify({terms,signed,broken,visited,concessions})}catch{}}
function drawBorder(){
 const wave=Array.from({length:8},(_,i)=>'<path d="M0 '+(6+5*Math.sin(i*Math.PI/4))+' '+Array.from({length:80},(_,j)=>'L'+(j+1)/2+' '+(6+5*Math.sin((j+1)*Math.PI/40+i*Math.PI/4))).join(' ')+'"/>').join('')
 const petals=Array.from({length:36},(_,i)=>'<ellipse cx="50" cy="50" rx="48" ry="22" transform="rotate('+i*5+' 50 50)"/>').join('')
 frame.innerHTML='<svg width="0" height="0" style="position:absolute"><defs><pattern id="lines" width="40" height="12" patternUnits="userSpaceOnUse" stroke="currentColor" stroke-width=".55" fill="none">'+wave+'</pattern></defs></svg>'+['','b','v','v r'].map(c=>'<svg class="edge '+c+'" style="'+(c.includes('v')?'width:'+frame.clientHeight+'px':'')+'" viewBox="0 0 '+(c.includes('v')?frame.clientHeight:frame.clientWidth)+' 12" preserveAspectRatio="none"><rect width="100%" height="100%" fill="url(#lines)"/></svg>').join('')+
 ['left:-1.2vmin;top:-1.2vmin','right:-1.2vmin;top:-1.2vmin','left:-1.2vmin;bottom:-1.2vmin','right:-1.2vmin;bottom:-1.2vmin'].map(style=>'<svg class="rose" viewBox="0 0 100 100" stroke-width=".65" style="'+style+'">'+petals+'<circle cx="50" cy="50" r="20"/><path fill="currentColor" d="M50 33Q51 49 67 50Q51 51 50 67Q49 51 33 50Q49 49 50 33"/></svg>').join('')
}
new ResizeObserver(drawBorder).observe(frame)
const back='<button class="back" data-go="home" data-home>Back to treaty</button>'
const numerals=['I','II','III']
const limits=i=>concessions[i]?riders[i].slice(1):articles[i].fair
const fair=i=>terms[i]>=limits(i)[0]&&terms[i]<=limits(i)[1]
function rows(review=false){return articles.map((a,i)=>`<button class="row" data-go="article" data-id="${i}"><span class="roman">${numerals[i]}.</span>${a.name}${review?'<span class="leader"></span>':''}${review?a.format(terms[i]):''}${visited.includes(i)&&fair(i)?'✓':''}</button>`).join('')}
function map(open){
 const tag=open?'div':'button',pin=open?'button':'span'
 return `<${tag} class="survey fold" ${open?'':'data-go="field" aria-label="Open the survey of the gardens"'}><span class="mapbox plate"><span class="maphead"><i>Annex A</i> Survey of the gardens <span>✥</span></span><span style="display:block;position:relative"><img class="intaglio" src="garden.webp" alt="The two gardens of Plum Row, with a shared hedge, an overhanging plum tree and a drum kit">${articles.map((a,i)=>`<${pin} class="pin ${open&&i===current?'active':''}" style="left:${a.pos[0]}%;top:${a.pos[1]}%" ${open?'data-mark="'+i+'" aria-label="'+a.name+'"':''}>${numerals[i]}</${pin}>`).join('')}</span></span></${tag}>`
}
const names=['Agnes Bell','Walter Finch']
const letters=[
 ['Dear Walter,','I remember the year we planted the plum. You held the ladder, and I told you it would never get tall enough to need one.','I am quite willing to come round for the windfalls. Leave me five for a tart and I shall return the dish you lent me in March.','As for the drums, have you considered felt pads? I would like to hear the six o’clock news before I read it in the morning.'],
 ['Dear Agnes,','You are welcome to the fruit. It is getting it off the path before I take the bicycle out that worries me.','About the privet. At a metre sixty, I still get a stripe of afternoon sun on the beans. Any higher and I shall have to grow mushrooms.','I could stop at half past five. Tell me honestly, though. Is the difficult bit getting any better?']
]
const seals=()=>'<div class="hands">'+names.map((n,i)=>`<button class="hand" data-go="letter" data-id="${i}" aria-label="Open the letter from ${n}"><img class="lac" src="wax.webp" alt="">${n}</button>`).join('')+'</div>'
function home(){return `<div class="home"><button class="arms" aria-label="Consult the squirrels"><img src="arms.webp" alt=""></button><div class="heading"><h1>The Treaty<br> <i>of</i> Plum Row</h1><p>Between the residents of Nos. 6 &amp; 8</p></div><nav class="articles" aria-label="Negotiate articles">${rows()}</nav>${seals()}${map(false)}<button class="pendant" data-go="seal" aria-label="Review the treaty"><span class="tail silk"></span><span class="tail silk"></span><img class="wax lac" src="wax.webp" alt=""></button><button class="hint" data-go="seal">${signed?'View accord':broken?'Review terms':'Break the seal'}</button></div>`}
function report(){const a=articles[current];return `<h2>Field notes</h2><h3>${numerals[current]}. ${a.name}</h3><p class="deposition">${a.evidence}</p><blockquote>${a.note}</blockquote><button class="next" data-go="article" data-id="${current}">Negotiate this clause</button>`}
const ease='cubic-bezier(.22,.76,.23,1)'
function move(el,frames,duration,delay=0){
 if(!reduced.matches)return el.animate(frames,{duration,delay,easing:ease,fill:'backwards'})
}
const small=matchMedia('(max-aspect-ratio:11/10)')
const sides=['Agnes','Walter']
let fruit=[],ink=[false,false],poured=false,keyboard=false
const choice=i=>terms[i]<limits(i)[0]?0:terms[i]>limits(i)[1]?2:1
const objector=i=>fair(i)?'':sides[Number((choice(i)===2)!==(i===2))]
function article(){
 const a=articles[current]
 const scenes=[hedge,orchard,drums]
 return `<section class="scene s${current}">${back}
 <button class="onward" data-go="${current===2?'seal':'article'}" data-id="${current+1}">${current===2?'Review treaty':articles[current+1].name}</button>
 <h2><i>${numerals[current]}.</i> ${a.name}</h2>
 ${scenes[current]()}
 <div class="bargain"><strong role="status"></strong><label class="rider"><input type="checkbox" ${concessions[current]?'checked':''}>${riders[current][0]}</label></div>
 </section>`
}
function quotes(){return sides.map((s,i)=>`<blockquote class="voice v${i}"><b>${s} <span></span></b><q></q></blockquote>`).join('')}
function hedge(){
 return `<p class="how">Drag the privet up or down.</p>
 <div class="yard"><img class="kitchen" src="agnes.webp" alt="Agnes leaning out of her kitchen"><img class="kitchen right" src="walter.webp" alt="Walter waving from his kitchen"><div class="rule"></div>
 <div class="privet"><output class="fold"></output></div></div>${quotes()}`
}
function orchard(){
 fruit=Array.from({length:12},(_,i)=>i<terms[1])
 return `<p class="how">Drag or tap a plum to send it across the boundary.</p>
 <div class="ground"><div class="boundary"></div>${[0,1,2,3].map(n=>`<img class="twig t${n}" src="plum3.webp" alt="">`).join('')}
 <div class="windfalls">${fruit.map((_,i)=>`<button class="fruit" data-fruit="${i}" style="--tilt:${(i*113)%140-70}deg"><img draggable="false" src="plum${i%3}.webp" alt=""></button>`).join('')}</div></div>${quotes()}`
}
function drums(){
 let clock=''
 ;['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((n,i)=>clock+=`<span style="left:${50+40*Math.sin(i*Math.PI/6)}%;top:${50-40*Math.cos(i*Math.PI/6)}%">${n}</span>`)
 return `<div class="time"><p>Turn the hour hand to end practice.</p><div class="dial">
 ${lathe}${clock}<div class="arc"></div><div class="needle minute"></div><div class="needle hour"></div><div class="boss"></div></div><output></output></div>
 <div class="performance"><div class="lit"><img src="agnes.webp" alt="Agnes at the pantry window"></div>
 <div class="kit"><img draggable="false" src="kit.webp" alt="Walter’s drum kit">
 ${[['Left cymbal',1,0,27,18],['High tom',26,6,24,29],['Low tom',51,6,22,29],['Right cymbal',73,0,27,18],['Snare',65,36,24,22],['Bass drum',27,34,39,59]].map(([n,x,y,w,h],i)=>`<button class="hit" data-hit="${i}" aria-label="${n}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"></button>`).join('')}</div>
 <p class="play">Tap the drums</p></div>${quotes()}`
}
function letter(){
 const [salute,...body]=letters[witness]
 return `<section class="scene mail">${back}
 <div class="envelope fold"><span class="flap"></span><img class="letterwax lac" src="wax.webp" alt=""></div>
 <button class="behind fold" data-go="letter" data-id="${1-witness}"><span>${sides[1-witness]}’s letter</span></button>
 <article class="page fold"><h2>${salute}</h2>${body.map(t=>'<p>'+t+'</p>').join('')}<div class="hand">${names[witness]}</div></article></section>`
}
function seal(){
 const [h,p,d]=terms,all=articles.every((_,i)=>fair(i))
 const texts=[`The privet shall stand at <em>${h} cm</em>, measured from the path at No. 8. Each household shall trim its own side.`,`Of every dozen sound windfalls, <em>${p}</em> shall go to Agnes and <em>${12-p}</em> to Walter. Wasps have first refusal.`,`Weekday practice shall run from four until <em>${articles[2].format(d)}</em>. A solo in progress enjoys no extension.`]
 return `<section class="scene document">${back}<img src="arms.webp" alt="" class="crest intaglio">
 <h2>${signed?'Peace at last':'Articles of peace'}</h2>
 <div class="deed">${texts.map((t,i)=>`<button class="provision" data-go="article" data-id="${i}"><span class="roman">${numerals[i]}.</span><span>${t} ${concessions[i]?riders[i][0]:''}</span><i class="${fair(i)?'assent':''}">${fair(i)?'Agreed':objector(i)+' objects'}</i></button>`).join('')}</div>
 <div class="signing">${names.map((n,i)=>`<button class="sign" data-sign="${i}" ${!all||ink[i]||signed?'disabled':''}><span>${ink[i]||signed?n:''}</span>${all&&!ink[i]&&!signed?'Sign for ':''}${all&&!ink[i]&&!signed?sides[i]:n}</button>`).join('')}
 <div class="finish">${!all?'<div class="split lac"><img src="wax.webp" alt=""><img src="wax.webp" alt=""></div><p>Settle the objections</p>':signed?'<img class="finalwax lac" src="wax.webp" alt="Ratified"><button data-reset>Reopen talks</button>':`<button class="pour ${poured?'warm':''}" ${!ink.every(Boolean)?'disabled':''}><span class="well"></span>${poured?'Press the seal':ink.every(Boolean)?'Pour the wax':'Awaiting signatures'}</button>`}</div></div></section>`
}
function render(){
 main.innerHTML=state==='home'?home():state==='letter'?letter():state==='field'?'<div class="inside field">'+back+map(true)+'<div class="copy">'+report()+'</div></div>':state==='seal'?seal():article()
 if(state==='article')bindArticle()
}
function setTerm(v){
 const a=articles[current]
 const n=Math.min(a.max,Math.max(a.min,Math.round(v/a.step)*a.step))
 if(terms[current]===n)return
 terms[current]=n
 amend()
}
function amend(){signed=false;ink=[false,false];poured=false;save();respond()}
function respond(){
 const n=terms[current],a=articles[current],k=choice(current)
 sides.forEach((s,i)=>{
  $('.v'+i+' q').textContent=a.reactions[i][k]
  if(current===1)$('.v'+i+' span').textContent='· '+(i?12-n:n)
 })
 $('.bargain strong').textContent=k===1?'Both agree.':objector(current)+' objects.'
 if(current===1){positionPlums();return}
 const slider=$('.privet,.dial')

 $('output').textContent=a.format(n)
 if(!current)slider.style.top=hedgeY(n)+'%'
 else{
  $('.hour').style.rotate=n/2+'deg';$('.minute').style.rotate=n*6+'deg'
 }
}
// The final inches pass the sill quickly. Leave room below the handle at 90 cm.
function hedgeY(n){
 const phone=small.matches
 return (phone?63:76)-(n-90)*(phone?.24:.31)-Math.max(0,n-170)*.07-(phone?0:Math.max(0,150-n)*.13)
}
function positionPlums(){
 const counts=[0,0],mobile=small.matches
 document.querySelectorAll('.windfalls button').forEach((el,i)=>{
  const side=fruit[i]?0:1,slot=counts[side]++,total=side?12-terms[1]:terms[1]
  const cols=mobile?(total>8?3:2):(total>9?4:3),rows=Math.ceil(total/cols)
  const row=Math.floor(slot/cols),col=slot%cols,len=Math.min(cols,total-row*cols)
  const x=25+side*50+(col-(len-1)/2)*(mobile?(cols===2?21:14):10.7)+Math.sin(slot*13+side)*1.6
  const y=50+(row-(rows-1)/2)*(mobile?22:29)+Math.cos(slot*4+side)*3
  el.style.left=x+'%';el.style.top=y+'%';el.style.setProperty('--size',mobile?(cols===3?13:18)+'%':(cols===4?9:11)+'%')
  el.setAttribute('aria-label','Plum '+(i+1)+' · Send to '+sides[1-side])
 })
}
function transfer(i){
 fruit[i]=!fruit[i];setTerm(fruit.filter(Boolean).length)
}
function bindArticle(){
 respond()
 $('.rider input').onchange=e=>{concessions[current]=e.target.checked;amend()}
 if(current===1){
  document.querySelectorAll('.fruit').forEach((b,i)=>{
   b.onpointerdown=e=>{
    if(e.button!==0)return
    const x=e.clientX,y=e.clientY
    b.setPointerCapture(e.pointerId);b.classList.add('held')
    b.onpointermove=t=>{b.style.translate=(t.clientX-x)+'px '+(t.clientY-y)+'px'}
    b.onpointerup=t=>{
     b.onpointercancel()
     if(Math.hypot(t.clientX-x,t.clientY-y)<6||fruit[i]!== (t.clientX<innerWidth/2))transfer(i)
    }
    b.onpointercancel=()=>{b.style.translate='';b.classList.remove('held');b.onpointermove=b.onpointerup=null}
   }
   b.onclick=e=>{if(!e.detail)transfer(i)}
  });return
 }
 const a=articles[current],surface=$(current?'.dial':'.yard')
 function at(x,y){
   if(current===2){
     const angle=Math.atan2(x-.5,y-.5)
     const minutes=Math.hypot(x-.5,y-.5)<.08?terms[current]:1080-angle*360/Math.PI
     return (minutes-a.min)/(a.max-a.min)
   }
   // Compare the pointer with the actual crown at each marked height.
   let best=a.min
   for(let h=a.min;h<=a.max;h+=a.step)
     if(Math.abs(hedgeY(h)-100*y)<Math.abs(hedgeY(best)-100*y))best=h
   return (best-a.min)/(a.max-a.min)
 }
 const input=adjust(surface,a.unit,(v,field)=>{
   setTerm(v);field.setAttribute('aria-valuetext',a.format(v))
 },{min:a.min,max:a.max,step:a.step,value:terms[current],at})
 if(!current)input.setAttribute('aria-orientation','vertical')
}
let audio,lightTimer
function strike(b){
 const i=+b.dataset.hit,kit=$('.kit img'),light=$('.lit')
 light.classList.add('on');clearTimeout(lightTimer);lightTimer=setTimeout(()=>light.classList.remove('on'),1300)
 move(kit,[{scale:'1'},{scale:'1.012 .982'},{scale:'1'}],185)
 move(b,[{background:'#ffeb9a85'},{background:'transparent'}],240)
 if(!window.AudioContext)return
 audio??=new AudioContext();audio.resume()
 const t=audio.currentTime,vol=audio.createGain(),hiss=[0,3,4].includes(i)
 const duration=[.7,.23,.33,.9,.16,.4][i]
 vol.connect(audio.destination);vol.gain.setValueAtTime((concessions[2]?.32:1)*(hiss?.26:.54),t);vol.gain.exponentialRampToValueAtTime(.0001,t+duration)
 let src
 if(hiss){
  src=audio.createBufferSource()
  const buf=audio.createBuffer(1,Math.ceil(audio.sampleRate*duration),audio.sampleRate),samples=buf.getChannelData(0)
  for(let j=0;j<samples.length;j++)samples[j]=Math.random()*2-1
  src.buffer=buf
  const filter=audio.createBiquadFilter();filter.type='highpass';filter.frequency.value=i===4?800:i?4500:6800
  src.connect(filter);filter.connect(vol)
 }else{
  src=audio.createOscillator();const f=i===1?175:i===2?115:52
  src.frequency.setValueAtTime(f*2,t);src.frequency.exponentialRampToValueAtTime(f,t+.055);src.connect(vol)
 }
 src.start(t);src.stop(t+duration)
}
function focusKey(el){if(keyboard)el?.focus({preventScroll:true})}
function go(dest,id){
 if(busy)return
 busy=true
  recordView(dest,dest==='home',id)
 const old=state
 state=dest
 if(dest==='letter')witness=id
 if(dest==='article'){current=id;if(!visited.includes(id))visited.push(id)}
 if(dest==='seal')broken=true
 save();render();window.scrollTo(0,0)
 if(dest==='seal')document.querySelectorAll('.split img').forEach(el=>move(el,[{transform:'none'},{transform:getComputedStyle(el).transform}],295))

 busy=false
 focusKey(dest==='home'?(old==='article'?document.querySelectorAll('.row')[current]:old==='letter'?document.querySelectorAll('.hand')[witness]:old==='field'?$('.survey'):$('.pendant')):dest==='article'?$('.fruit,input[type=range]'):$('.back'))
}
document.addEventListener('pointerdown',()=>{keyboard=false;document.body.classList.remove('keys')},true)
document.addEventListener('keydown',e=>{
 if(!e.metaKey&&!e.ctrlKey&&!e.altKey){keyboard=true;document.body.classList.add('keys')}
 if(e.key==='Escape'&&state!=='home')go('home')
},true)
main.onclick=e=>{
 const b=e.target.closest('button');if(!b||busy)return
 if(b.dataset.go==='field'&&e.target.matches('.pin'))current=[...b.querySelectorAll('.pin')].indexOf(e.target)
 if(b.dataset.go)return go(b.dataset.go,+b.dataset.id)
 if(b.dataset.hit!=null)return strike(b)
 if(b.dataset.mark!=null){current=+b.dataset.mark;$('.active')?.classList.remove('active');b.classList.add('active');$('.copy').innerHTML=report()}
 if(b.dataset.sign!=null){
  ink[+b.dataset.sign]=true
  const i=+b.dataset.sign;render()
  move(document.querySelectorAll('.sign span')[i],[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],630)
  focusKey($('.sign:not(:disabled),.pour'))
 }
 if(b.matches('.pour')){
  if(!poured){
   poured=true;render();focusKey($('.pour'))
   move($('.well'),[{scale:'.06',translate:'25% -65%'},{scale:'.68',translate:'0 0'},{scale:'1'}],710)
  }else{
   signed=true;save();render();focusKey($('[data-reset]'))
   move($('.finalwax'),[{scale:'1.4',rotate:'-16deg'},{scale:'.93',rotate:'0deg'},{scale:'1'}],390)
  }
 }
 if(b.hasAttribute('data-reset')){
  signed=poured=false;ink=[false,false];terms=[170,3,1140];visited=[];concessions=[false,false,false];save();render();focusKey($('.back'))
 }
 if(b.matches('.arms')){const p=$('.heading p');p.textContent='The witnesses request payment in hazelnuts.';move(b,[{rotate:'0deg'},{rotate:'-4deg'},{rotate:'4deg'},{rotate:'0deg'}],440);setTimeout(()=>p.textContent='Between the residents of Nos. 6 & 8',3600)}
}
small.addEventListener('change',()=>{if(state==='article')respond()})
render()
if(!reduced.matches){
 move($('.survey'),[{translate:'16% -12%',rotate:'7deg',opacity:.35},{translate:'0 0',rotate:'0deg',opacity:1}],870)
 move($('.pendant'),[{translate:'0 -40%',rotate:'-18deg',opacity:0},{translate:'0 0',rotate:'0deg',opacity:1}],620,300)
 move($('.arms'),[{opacity:.2},{opacity:1}],680)
}

// Home starts a new visit. Back restores the scene it came from.
function readAddress(){
  const [view,number]=location.hash.slice(1).split('/')
  if(!['article', 'letter', 'field', 'seal'].includes(view))return {}
  const count=view==='article' ? articles.length : view==='letter' ? names.length : 0
  const id=Number(number)-1
  if(count && !(Number.isInteger(id)&&id>=0&&id<count))return {}
  return {view,id:count?id:0}
}
if(!history.state && location.hash)history.replaceState(readAddress(),'')
let restoring=false
const siteTitle=document.title
function recordView(view, closing, id){
  document.title=closing ? siteTitle : (view==='article'?articles[id].name:view==='letter'?names[id]:view==='field'?'Survey of the gardens':'Seal')+' — '+siteTitle
  if(restoring)return
  const path=['letter','article'].includes(view)?view+'/'+(id+1):view
  history.pushState(closing ? {} : {view,id},'',closing ? location.href.split('#')[0] : '#'+path)
  window.scrollTo(0,0)
}
addEventListener('popstate',()=>{
  if(!history.state?.view)document.title=siteTitle
  function sync(){
    if(busy){setTimeout(sync,40);return}
    const {view,id}=history.state||readAddress()
    if(state===(view||'home') && (view!=='article'||id===current) && (view!=='letter'||id===witness))return
    restoring=true
    try{
      go(view||'home',id)
    }finally{restoring=false}
  }
  sync()
})

if(history.state?.view)dispatchEvent(new PopStateEvent('popstate'))
