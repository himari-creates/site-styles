const main=document.querySelector('main'), header=document.querySelector('header')
const items=['Lawnmower','Ladder','Tent'], images=['mower','ladder','tent']
const names=['Ada Bell','Alf Pike','Bea Webb','Clara Moss','Ed Singh','Flo Reed','Ivy Lin','Kit Shaw','Mae Patel','Ned Hall','Rosa West','Tom Finch']
const terms=['One day','Two days','Three days']
const rules=[
 ['Membership','The twelve named neighbours of Kettle Street hold equal shares in one lawnmower, one ladder and one tent. No share extends to a visiting cousin.'],
 ['Taking possession','Enter your name and term before taking an item from the common shed at No. 6. The first entry stands. No private handovers.'],
 ['Time of return','Return each item to the shed by six in the evening on its due date. A loan lasts one, two or three days. Mark it returned in the register.'],
 ['Care of goods','Brush the mower clean, fold the ladder and dry the tent before packing it with all twelve pegs. The borrower must report damage and arrange repairs with the other owners.'],
 ['Disputes','Name the item and record the complaint. Meet with the other party and an uninvolved neighbour. Record the remedy only when both parties agree.'],
 ['Amendments','Any member may propose replacement wording for one article. Read the proposal at the next street meeting. Eight of the twelve must assent before the agreement changes.']]
const menu={'':'Home',register:'Loan register',agreement:'Agreement',disputes:'Disputes',amendments:'Amendments'}
const key='kettle-commons-v1'
function day(n=0){let d=new Date();d.setDate(d.getDate()+n);return d.toLocaleDateString('sv-SE')}
const date=s=>new Date(s+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'})
const initial={loans:[{item:1,who:'Clara Moss',start:day(-1),due:day(1)}],cases:[],letters:[]}
let db=JSON.parse(localStorage.getItem(key))||initial
function save(){localStorage.setItem(key,JSON.stringify(db))}
save()
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const loan=i=>db.loans.find(l=>l.item===i&&!l.end)
const art=i=>'<img class="intaglio" src="'+images[i]+'.svg" alt="">'
const status=i=>loan(i)?'With '+loan(i).who:'Available to borrow'
const seal='<a class="seal" href="#agreement" aria-label="Read the sealed agreement"><i class="silk"></i><i class="silk"></i><span class="lac">K</span></a>'
const leaf='<svg aria-hidden="true" viewBox="0 0 150 48" fill="none" stroke="currentColor"><path d="M4 37Q47 11 144 27Q91 26 64 13M68 23Q104 36 119 31" stroke-width="1.7"/>'+Array.from({length:11},(_,j)=>'<g transform="translate('+(13+11*j)+' '+(22+.15*(j-7)**2)+') rotate('+((j%2?138:222)+(j<4?-12:0))+')"><path d="M0 0Q7 -8 22 0Q9 7 0 0" fill="currentColor"/><path d="M1 0L18 0" stroke="#efdaa0" stroke-width=".75"/></g>').join('')+'</svg>'
const flourish='<svg class="flourish" viewBox="0 0 180 64" fill="none" stroke="currentColor" aria-hidden="true">'+['','translate(180) scale(-1 1)'].map(t=>'<g transform="'+t+'"><path d="M8 31C68 -15 108 65 137 34S53 12 84 44C98 58 121 33 85 20S35 50 20 38C8 27 47 16 60 38S16 47 35 32" stroke-width="1.5"/><path d="M5 35Q29 13 66 34T101 31Q90 49 66 37T5 35" fill="currentColor"/></g>').join('')+'</svg>'
const local='<p class="local">Records stay in this browser on this device.</p>'
const choice=(label,name,list,index=-1)=>'<fieldset class="k-choice"><legend>'+label+'</legend><div>'+list.map((x,i)=>'<label><input type="radio" name="'+name+'" value="'+i+'" '+(index===i?'checked':'')+'>'+x+'</label>').join('')+'</div></fieldset>'
const who=()=>choice('Your name','who',names)
const button=t=>'<button class="k-button">'+t+'</button>'
const title=t=>'<h1 class="k-title">'+t+'</h1>'
const field=t=>'<label class="k-field">'+t+'<textarea name="words" maxlength="1200"></textarea></label>'
function home(){
 return '<div class="mast">'+title('Kettle Street Commons')+'<div class="motto">'+leaf+'<em>Twelve neighbours, three possessions, one very serious agreement.</em>'+leaf+'</div></div><section class="goods">'+items.map((name,i)=>`<article><a href="#item${i}" class="drawing" aria-label="Open the ${name.toLowerCase()}">${art(i)}</a><h2 class="k-title">The ${name}</h2><p class="${loan(i)?'out':''}">${status(i)}</p><a class="k-button ${loan(i)?'k-second':''}" href="#item${i}">${loan(i)?'View loan':'Borrow'}</a></article>`).join('')+'</section><footer>'+flourish+seal+flourish+'</footer>'
}
function detail(i){
 const l=loan(i)
 return '<section class="split"><div class="object">'+title('The '+items[i])+art(i)+'<p>'+status(i)+'</p></div><form class="k-card k-stack" data-item="'+i+'">'+(l?'<h2 class="k-title">On loan</h2><p>'+l.who+' borrowed the '+items[i].toLowerCase()+' on '+date(l.start)+'. Return due by 6 pm on '+date(l.due)+'.</p><label class="k-check"><input name="back" type="checkbox">It’s back in the common shed.</label>'+button('Record return'):'<h2 class="k-title">Borrow today</h2>'+who()+choice('Loan term','term',terms,0)+'<p id="due">Return by 6 pm on '+date(day(1))+'.</p>'+button('Record loan'))+local+'</form></section>'
}
function register(){
 return title('Loan register')+'<div class="ledger">'+items.map((x,i)=>`<a href="#item${i}">${art(i)}<span>${x}</span><strong>${status(i)}</strong><span>${loan(i)?'Due '+date(loan(i).due):'At No. 6'}</span></a>`).join('')+'</div><section class="history"><h2 class="k-title">Handovers</h2>'+db.loans.flatMap(l=>[[l.start,l.who+' borrowed the '+items[l.item].toLowerCase()+'.'],...(l.end?[[l.end,l.who+' returned the '+items[l.item].toLowerCase()+'.']]:[])] .reverse()).sort((a,b)=>b[0].localeCompare(a[0])).map(([d,t])=>'<p><em>'+date(d)+'</em> '+t+'</p>').join('')+local+'</section>'
}
function agreement(){
 return '<section class="split rules"><div>'+title('The Agreement')+'<p>Held in common by the twelve neighbours of Kettle Street.</p>'+seal+'<a class="k-link" href="#amendments">Propose an amendment</a></div><div class="k-stack">'+rules.map(([t,d],i)=>'<details class="k-fold" '+(!i?'open':'')+'><summary>'+t+'</summary><p>'+d+'</p></details>').join('')+'</div></section>'
}
function disputes(){
 return title('Disputes')+'<section class="cases k-stack">'+db.cases.map((c,i)=>`<article class="k-card"><h2 class="k-title">${items[c.item]} petition</h2><em>${c.who}, ${date(c.date)}</em><p>${esc(c.words)}</p>${c.result?'<h3 class="k-title">Settled on '+date(c.closed)+'</h3><p>'+esc(c.result)+'</p>':'<form class="k-stack" data-case="'+i+'">'+field('Agreed remedy')+'<label class="k-check"><input type="checkbox" name="agreed">Both parties agree before a witness.</label>'+button('Record settlement')+'</form>'}</article>`).join('')+'<form class="k-stack" id="petition"><h2 class="k-title">Open a dispute</h2>'+choice('Which possession?','item',items)+field('What happened?')+who()+button('File dispute')+local+'</form></section>'
}
function amendments(){
 return title('Propose an amendment')+'<section class="split draft"><form class="k-stack" id="letter">'+choice('Article','article',rules.map(r=>r[0]),0)+field('Proposed wording')+who()+button('File proposal')+local+'</form><aside class="k-card"><h2 class="k-title" id="clause"></h2><p id="current"></p><h3 class="k-title">Proposed text</h3><p id="copy"></p><div id="signature"></div></aside></section><section class="cases k-stack">'+db.letters.map(l=>'<article class="k-card"><h2 class="k-title">'+rules[l.article][0]+'</h2><em>Proposed by '+l.who+' on '+date(l.date)+'</em><p>'+esc(l.words)+'</p>Awaiting the street meeting.</article>').join('')+'</section>'
}
function preview(){
 const f=document.querySelector('#letter')
 if(!f)return
 const d=new FormData(f),rule=rules[d.get('article')]
 document.querySelector('#clause').textContent=rule[0]
 document.querySelector('#current').textContent=rule[1]
 document.querySelector('#copy').textContent=d.get('words')||'Your wording will appear here.'
 document.querySelector('#signature').textContent=names[d.get('who')]||''
}
function draftKey(form){
 return key+'-draft-'+(form.id||'case-'+db.cases[form.dataset.case]?.id)
}
function restoreDrafts(){
 for(const field of main.querySelectorAll('textarea')){
  const f=field.form, draft=JSON.parse(localStorage.getItem(draftKey(f))||'{}')
  for(const name of ['words','who','article','item']){
   if(draft[name]!=null&&f.elements[name])f.elements[name].value=draft[name]
  }
 }
}
const go=routes(hash=>{
 db=JSON.parse(localStorage.getItem(key))||db
 let i=/^item[012]$/.test(hash)?+hash[4]:-1
 let page=Object.hasOwn(menu,hash)?hash:''
 header.innerHTML='<nav class="k-menu" aria-label="Main">'+Object.entries(menu).map(([k,v])=>'<a href="#'+k+'" '+(page===k?'aria-current="page"':'')+'>'+v+'</a>').join('')+'</nav>'
 main.className=(!page&&i<0)?'home':'inside'
 main.innerHTML=i>=0?detail(i):({'':home,register,agreement,disputes,amendments})[page]()
 restoreDrafts()
 preview()
 return {title:(i>=0?items[i]:menu[page])+' | Kettle Street Commons',focus:main.querySelector('h1')}
})
main.oninput=e=>{
 const f=e.target.form
 if(f?.elements.words)localStorage.setItem(draftKey(f),JSON.stringify(Object.fromEntries(new FormData(f))))
 preview()
 if(e.target.name==='term')document.querySelector('#due').textContent='Return by 6 pm on '+date(day(+e.target.value+1))+'.'
}
main.onsubmit=e=>{
 e.preventDefault()
 const f=e.target,d=Object.fromEntries(new FormData(f)),i=+f.dataset.item
 if(JSON.stringify(db)!==localStorage.getItem(key)){
  go(location.hash)
  return notice('The register changed in another tab. Check the latest record and try again.')
 }
 let message,route=location.hash
 if(f.querySelector('[name=who]')&&!d.who)return notice('Choose your name from the twelve neighbours.')
 if(f.elements.words&&!d.words.trim())return notice('Please write a few words for the record.')
 const record={who:names[d.who],date:day(),words:d.words?.trim()}
 if(!isNaN(i)){
  if(loan(i)){
   if(!d.back)return notice('Confirm the item is back in the shed before recording its return.')
   loan(i).end=day();message='Return recorded.'
  }else{
   db.loans.unshift({item:i,who:record.who,start:day(),due:day(+d.term+1)});message='Loan recorded for '+record.who+'.'
  }
  route='register'
 }else if(f.id==='petition'){
  if(!d.item)return notice('Choose the item in dispute.')
  db.cases.unshift({id:Date.now(),...record,item:+d.item});message='Dispute filed.'
 }else if(f.id==='letter'){
  db.letters.unshift({...record,article:+d.article});message='Proposal filed for the next meeting.'
 }else{
  if(!d.agreed)return notice('Both parties must agree before a witness.')
  Object.assign(db.cases[f.dataset.case],{result:record.words,closed:day()});message='Settlement recorded.'
 }
 if(f.elements.words)localStorage.removeItem(draftKey(f))
 save();go(route);news(message)
 if(f.id==='letter')main.querySelector('.cases').scrollIntoView({block:'center'})
}
