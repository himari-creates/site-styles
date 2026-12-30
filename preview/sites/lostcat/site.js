const main=document.querySelector('main')
const people=[
['Mabel Finch','Trifle maker','I went to judge the scones at ten to three. When the bell rang, I came back to a wet circle on the cloth.','That trolley squeaks like a mouse. I heard it leave just after the band struck up.','I promised the first helping to the children. There’s no sherry in it this year.'],
['Arthur Bell','Bandmaster','Both hands on the baton from 2.50 to three. Ask any of my dreadful trumpeters.','From the bandstand I saw a covered bowl go past the roses. The chap pushing it wore a striped cuff.','Cecil begged me to play an extra verse. Said he needed time before the judging.'],
['Rose Avery','Raffle seller','I took the raffle money at the gate. My last ticket before the bell went to Vera.','I sold striped blazers to the whole committee last year. Every man here owns one.','The jeweller came to my stall at half past two. He was looking for our treasurer.'],
['George Pike','Groundskeeper','I was up the church tower ringing the judging bell. The vicar held the ladder.','My trolley has a split left tyre. I lent it to the treasurer at 2.45 to move a box of medals.','I keep the cold room locked. There’s one key and every borrower signs for it.'],
['Vera Moss','Fête secretary','Rose sold me a strip of tickets just as the bell rang. I won a tin of peaches.','I found the trolley empty by the dairy. There was cream on the handle.','Cecil told us the silver cup was paid for. I put that in the minutes myself.'],
['Cecil Webb','Treasurer','I stayed in the accounts tent from half past two until the bell. Quite alone, I’m afraid.','George has me confused with someone else. I haven’t touched his trolley in weeks.','The cup? A delay at the engraver’s. Postponing the judging would save us all a little embarrassment.']
]
const questions=['Where were you at the bell?','What about the trolley?','Anything about the prize?']
const exhibits=[
['The last photograph','Mabel’s trifle stood on the judging table at 2.50 pm. The photographer remembers the first notes of the march just as she pressed the shutter.','The bowl was too heavy for one person to carry far.'],
['Fête programme','The band played without a break until the judging bell at three. By then, the trifle had vanished.','The thief had ten minutes.','Little Wick Fête','2.30   Raffle opens|2.50   Brass band|3.00   Trifle judging|3.15   Prize giving'],
['Wheel tracks','Two wet tracks lead from the marquee to the dairy cold room. The left wheel left a double line all the way to the door.','A split tyre would leave just such a mark.','Grounds report','Marquee to dairy|Distance  80 yards|Left track  Ⅱ|Right track  Ⅰ'],
['Key ledger','The groundskeeper confirms there is no spare. The key was out for the entire time the trifle could have disappeared.','Who had access when the band was playing?','Dairy cold room','1.30  G. Pike  in|2.42  C. Webb  out|3.05  C. Webb  in'],
['Telegram','Found folded inside the treasurer’s cash box. The jeweller sent it on the morning of the fête.','Without a trifle there could be no prize giving.','Wick Post Office','TO C WEBB|CUP STILL UNPAID STOP|NO DELIVERY UNTIL|ACCOUNT SETTLED STOP'],
['Till receipt','The butcher remembers the treasurer buying ice and asking how long cream would keep in the dairy.','The thief meant to keep the pudding fresh.','F. Lamb & Son','Ice, two blocks   2s|Paid in cash|Saturday, 2.35 pm']
]
const paths=['M3 6h7l2 2h9v12H3z M3 6V4h7l2 2h8v2','M10 17a7 7 0 1 1 0-14 7 7 0 1 1 0 14 M15 15l6 6','M9 12a4 4 0 1 0 0-8 4 4 0 1 0 0 8 M2 20q0-6 7-6t7 6 M16 5q6 3 0 6 M18 14q4 1 4 6','M8 3h8l-1 7 4 4H5l4-4z M12 14v8','M5 16h14v4H5z M7 16v-4q5 0 3-5a3 3 0 1 1 4 0q-2 5 3 5v4']
const icon=i=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[i]}"/></svg>`
const pages=['Case file','Evidence','Suspects','Pinboard','Make accusation'], keys=['','evidence','suspects','pinboard','accuse']
let state={pins:[],links:[],asked:{},notes:'',solved:false},picked=''
try{Object.assign(state,JSON.parse(localStorage.getItem('wick-fete')))}catch{}
function save(){try{localStorage.setItem('wick-fete',JSON.stringify(state))}catch{news('Storage unavailable. Keep this tab open to retain notes.')}}
const button=(s,attr,second=false)=>`<button class="k-button ${second?'k-second':''}" ${attr}>${s}</button>`
const link=(s,url,second=false)=>`<a class="k-button ${second?'k-second':''}" href="#${url}">${s}</a>`
const pin=id=>button(state.pins.includes(id)?'Unpin from board':'Pin to board',`data-pin="${id}"`)
const portrait=i=>`<a class="k-card print face" href="#suspects/${i}" style="--angle:${[-4,2,-2.5,3,-2,4][i]}deg"><i class="tack"></i><img src="images/${i}.jpg" alt=""><span class="ink">${people[i][0]}</span></a>`
const photo=()=>`<a class="k-card print trifle" href="#evidence/0" aria-label="Inspect the last photograph"><i class="tape"></i><img src="images/trifle.jpg" alt="Berry trifle in a glass bowl"><span class="ink">Little Wick Fête, 2.50 pm</span><span class="imprint">${state.solved?'Found':'Missing'}</span></a>`
function home(){return `<section class="hero"><div><h1 class="k-title"><span>The Case of the</span>Missing Trifle</h1><p>In the ten minutes before judging, the prize trifle vanished from the village fête. Six suspects. One very empty table.</p>${link('Examine evidence','evidence')}</div><div class="stack">${photo()}</div></section><section class="lineup"><h2 class="k-title">The suspects</h2><div class="faces">${people.map((_,i)=>portrait(i)).join('')}</div></section>`}
function evidence(i){
 const [title,copy,note,head,lines]=exhibits[i]
 return `<h1 class="k-title">Evidence</h1><section class="split"><nav class="k-menu list" aria-label="Exhibits">${exhibits.map(([t],j)=>`<a href="#evidence/${j}" ${i===j?'aria-current="page"':''}>${t}</a>`).join('')}</nav><article class="k-card exhibit"><div>${i?`<div class="k-card slip"><h3 class="k-title">${head}</h3>${lines.split('|').join('<br>')}</div>`:`<img class="record" src="images/trifle.jpg" alt="The trifle before judging">`}</div><div><h2 class="k-title">${title}</h2><p>${copy}</p><p class="ink">${note}</p>${pin('e'+i)}</div></article></section>`
}
function interview(i){
 const p=people[i],q=state.asked[i]
 return `<section class="interview"><div>${portrait(i)}<p>${p[1]}</p></div><div><h1 class="k-title">Question ${p[0].split(' ')[0]}</h1><div class="questions">${questions.map((t,j)=>button(t,`data-ask="${j}" aria-pressed="${q===j}"`,q!==j)).join('')}</div><article class="k-card answer" aria-live="polite">${q===undefined?'Ask about the bell, the trolley or the prize. You can pin any answer to your board.':`<p class="typed">“${p[q+2]}”</p>${pin('s'+i+q)}`}</article></div></section><div class="k-row others">${people.map(([name],j)=>j!==i?link(name,'suspects/'+j,true):'').join('')}</div>`
}
const titleFor=id=>id[0]=='e'?exhibits[id[1]][0]:people[id[1]][0]
function board(){
 return `<h1 class="k-title">Pinboard</h1><div class="board"><section><p>${state.pins.length<2?'Pin evidence and answers from interviews, then select two pins to join them with thread.':picked?'Choose another pin to add or remove a thread.':'Select two pins to add or remove a thread.'}</p><div class="pins"><svg aria-hidden="true"></svg>${state.pins.map(id=>`<button data-object class="k-card pinned" data-pick="${id}" aria-pressed="${id===picked}"><i class="tack"></i><b>${titleFor(id)}</b><span>${id[0]=='e'?exhibits[id[1]][2]:people[id[1]][Number(id[2])+2]}</span></button>`).join('')}</div><div class="k-row">${link('Find evidence','evidence',true)}${link('Question suspects','suspects',true)}</div></section><aside class="k-card"><label class="k-field">Detective’s notes<textarea rows="8" placeholder="Who had the key?"></textarea></label><p>Notes and pins stay in this browser.</p><div class="joined"></div></aside></div>`
}
function threads(){
 const svg=main.querySelector('.pins svg')
 if(!svg)return
 const describe=id=>titleFor(id)+(id[0]==='s'?' ('+['bell','trolley','prize'][id[2]]+')':'')
 main.querySelector('.joined').innerHTML=state.links.length?'<h3 class="k-title">Threads</h3>'+state.links.map(([a,b],i)=>`<p>${describe(a)} &amp; ${describe(b)}</p>${button('Cut thread','data-cut="'+i+'"',true)}`).join(''):''
 const point=id=>{const r=main.querySelector('[data-pick="'+id+'"] i').getBoundingClientRect(),b=svg.getBoundingClientRect();return [r.left+r.width/2-b.left,r.top+r.height/2-b.top]}
 svg.innerHTML=state.links.map(pair=>{const [[x,y],[u,v]]=pair.map(point);const mid=innerWidth<=690?-12:svg.clientWidth/2
 const path=Math.abs(y-v)<12 ? `M${x} ${y} Q${(x+u)/2} ${y-13} ${u} ${v}` : `M${x} ${y} L${mid} ${y-10} L${mid} ${v-10} L${u} ${v}`
 return `<path d="${path}" stroke-linejoin="round"/>`}).join('')
}
addEventListener('resize',threads)
document.fonts.ready.then(threads)
function choices(name,legend,options){return `<fieldset class="k-choice"><legend>${legend}</legend><div>${options.map((t,i)=>`<label><input type="radio" name="${name}" value="${i}">${t}</label>`).join('')}</div></fieldset>`}
function accuse(){return state.solved?`<article class="k-card verdict"><span class="imprint">Case closed</span><h1 class="k-title">Trifle recovered!</h1><p>Cecil Webb hid the trifle in the dairy cold room. He had forgotten to pay for the silver cup. No pudding meant no judging, buying him another day to settle the bill.</p><p>George lent him the trolley. Its split tyre left a double track to the dairy, and the ledger puts the only key in Cecil’s pocket. His story fell apart.</p><p class="ink">Mabel served the children first, as promised.</p>${button('Start a fresh case','data-reset',true)}</article>`:`<h1 class="k-title">Make an accusation</h1><form class="k-card k-stack charge">${choices('who','Who took the trifle?',people.map(p=>p[0]))}${choices('where','Where did they hide it?',['Church tower','Dairy cold room','Accounts tent','Bandstand'])}<div>${button('File accusation','type="submit"')}</div></form>`}
let current
const go=routes(hash=>{
 let [key,n]=hash.split('/'),page=Math.max(0,keys.indexOf(key))
 current=/^[0-5]$/.test(n)?Number(n):0
 picked=''
 main.innerHTML=`<nav class="k-menu top" aria-label="Investigation">${pages.map((name,j)=>`<a href="#${keys[j]}" ${!j?'data-home':''} ${page===j?'aria-current="page"':''} class="k-button ${j!==4?'k-second':''}">${icon(j)}${j===4&&state.solved?'Case closed':name}</a>`).join('')}</nav><div class="page">${[home,evidence,interview,board,accuse][page](current)}</div>`
 if(page===3){main.querySelector('textarea').value=state.notes;requestAnimationFrame(threads)}
 return {title:pages[page]+' | The Case of the Missing Trifle',focus:main.querySelector('h1')}
})
main.oninput=e=>{if(e.target.matches('textarea')){state.notes=e.target.value;save()}}
main.onclick=e=>{
 const b=e.target.closest('button');if(!b)return
 const {ask,pin:id,pick,reset}=b.dataset
 if(ask!==undefined){
 state.asked[current]=Number(ask);save()
 main.querySelectorAll('[data-ask]').forEach(el=>{el.classList.toggle('k-second',el!==b);el.setAttribute('aria-pressed',el===b)})
 main.querySelector('.answer').innerHTML=`<p class="typed">“${people[current][Number(ask)+2]}”</p>${pin('s'+current+ask)}`
 }
 if(id){
 const exists=state.pins.includes(id)
 if(exists){state.pins=state.pins.filter(x=>x!==id);state.links=state.links.filter(pair=>!pair.includes(id))}
 else state.pins.push(id)
 save();b.textContent=exists?'Pin to board':'Unpin from board';news(exists?'Removed from pinboard':'Pinned to board')
 }
 if(b.dataset.cut!==undefined){state.links.splice(Number(b.dataset.cut),1);save();threads();news('Thread removed');main.querySelector('[data-pick]')?.focus();return}
 if(pick){
 if(picked&&picked!==pick){
 const i=state.links.findIndex(a=>a.includes(picked)&&a.includes(pick))
 if(i<0)state.links.push([picked,pick]);else state.links.splice(i,1)
 news(i<0?'Thread added':'Thread removed');picked='';save();threads()
 }else picked=picked?'':pick
 main.querySelectorAll('[data-pick]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.pick===picked))
 main.querySelector('.board section p').textContent=picked?'Choose another pin to add or remove a thread.':'Select two pins to add or remove a thread.'
 }
 if(reset!==undefined){const d=document.createElement('div');d.innerHTML='<p>Clear all your notes, pins and interviews?</p>'+button('Clear and restart','');const box=notice(d,'Restart case');d.querySelector('button').onclick=()=>{localStorage.removeItem('wick-fete');box.close();location.replace(location.href.split('#')[0]);location.reload()}}
}
main.onsubmit=e=>{
 e.preventDefault();const data=new FormData(e.target)
 if(!data.has('who')||!data.has('where'))return notice('Choose both a suspect and a hiding place.')
 if(data.get('who')!=='5')return notice('The accusation doesn’t hold up. Compare George’s statement about the trolley with the name in the key ledger.','Case still open')
 if(data.get('where')!=='1')return notice('You have the right person, but the bowl isn’t there. Follow the wheel tracks.','Keep looking')
 state.solved=true;save();go('accuse')
}
