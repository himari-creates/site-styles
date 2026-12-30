const main=document.querySelector('main')
const names=['At rest','The onset','Full yawn']
const plates=names.map((_,i)=>'tabby-'+i+'.png')
const image=i=>`<img class="etch" src="${plates[i]}" alt="Tabby cat, ${names[i].toLowerCase()}">`
const start='<a class="k-button" href="#experiment">Take the experiment</a>'
let trials=[],saved=true,clock,selected=0
try{trials=JSON.parse(localStorage.getItem('yawning.v1')||'[]')}catch{saved=false}
function home(){
 return `<section class="opening">
 <h1 class="k-title">Why are yawns <em>contagious?</em></h1>
 <p class="k-lead">We study how a yawn travels from one individual to another.</p>
 <div class="plates">${names.map((name,i)=>`<a class="plate" href="#experiment" aria-label="Take the experiment, ${name}">${image(i)}<span><i>Fig. ${i+1}.</i> ${name}</span></a>`).join('')}</div>
 <div class="invitation">${start}<span class="pencil">Takes 30 seconds</span></div>
 </section>`
}
function findings(){
 return `<section class="reading"><h1 class="k-title">What makes a yawn <em>catch?</em></h1>
 <p class="k-lead">Seeing a yawn can prompt one of your own. Why that happens so easily for some people is still an open question.</p>
 <div class="facts"><div><strong>222</strong>of 328 people yawned during a three-minute film of people yawning.</div><div><strong>2.66</strong>yawns per person on average, including those who never yawned.</div><div><strong>7.8%</strong>of the variation in susceptibility could be explained by age.</div></div>
 <article class="aside">${image(1)}<div><h2 class="k-title">A test of empathy?</h2><p>In the Duke study, older adults tended to yawn less. Once the researchers accounted for age, empathy scores didn’t reliably predict who caught a yawn.</p><p>People who repeated the test tended to respond similarly each time. Try again another day and compare your own trials.</p><div class="k-row">${start}<a class="k-link" href="#paper">Read the paper</a></div></div></article></section>`
}
function experiment(){
 return `<section class="trial"><h1 class="k-title">Can you catch <em>a yawn?</em></h1><p class="k-lead">Watch the cat for 30 seconds. Press “I yawned” as soon as you start to yawn. If you don’t, let the time run out.</p><div class="stimulus">${image(0)}</div><button class="k-button" id="begin">Start the trial</button><p>Your last three trials stay in this browser.</p></section>`
}
function begin(){
 window.scrollTo(0,0)
 const trial=main.querySelector('.trial')
 trial.innerHTML=`<h1 class="k-title">Watch the cat</h1><div class="stimulus">${image(0)}</div><p role="timer">30 seconds left</p><div class="k-row"><button class="k-button" id="caught">I yawned</button><button class="k-link" id="stop">Stop trial</button></div>`
 const target=trial.querySelector('img'),timer=trial.querySelector('[role=timer]')
 let frame=0,elapsed=0,last=performance.now()
 function tick(){
  const now=performance.now()
  if(!document.hidden)elapsed+=now-last
  last=now
  if(elapsed>=30000){finish(null);return}
  let next=Kit.still?2:[0,1,2,2,1,0][Math.floor(elapsed/1000)%6]
  if(next!==frame){target.src=plates[next];target.alt='Tabby cat, '+names[next];frame=next}
  let left=Math.ceil(30-elapsed/1000)
  timer.textContent=left+(left===1?' second left':' seconds left')
 }
 clock=setInterval(tick,80)
 const caught=document.querySelector('#caught')
 caught.focus({preventScroll:true})
 caught.onclick=()=>{tick();if(elapsed<30000)finish(Math.round(elapsed/100)/10)}
 document.querySelector('#stop').onclick=()=>{clearInterval(clock);main.innerHTML=experiment();main.querySelector('#begin').focus()}
}
function finish(seconds){
 clearInterval(clock)
 trials.unshift({seconds,date:Date.now()});trials.length=Math.min(3,trials.length);selected=0
 try{localStorage.setItem('yawning.v1',JSON.stringify(trials))}catch{saved=false}
 go('results')
}
function results(){
 const trial=trials[selected],caught=trial?.seconds!=null
 return `<section class="reading comparison"><h1 class="k-title">${!trial?'Study results':caught?'You caught <em>a yawn.</em>':'No yawn <em>this time.</em>'}</h1>
 ${trial?`<p class="k-lead">${caught?'You reported a yawn after '+trial.seconds.toFixed(1)+' seconds.':'You watched for 30 seconds without reporting a yawn.'} You share that outcome with ${caught?'222':'106'} of the 328 people in the study.</p>`:'<p class="k-lead">Take the experiment to see where your response falls among the 328 participants in the published study.</p>'}
 <div class="chart"><div><b>Yawned</b><b>Didn’t yawn</b></div><div class="bargraph"><span>67.7%</span><span>32.3%</span></div><div><span>222 people${trial&&caught?' (like you)':''}</span><span>106 people${trial&&!caught?' (like you)':''}</span></div></div>
 <p>The study used a three-minute video of human yawns. Our cat sequence is shorter, so the figures give context only.</p>
 <div class="k-row"><a class="k-button" href="#experiment">${trial?'Try again':'Take the experiment'}</a><a class="k-link" href="#findings">Explore the findings</a></div>
 ${trial?`<article class="k-card ledger"><h2 class="k-title">Your recent trials</h2><fieldset class="k-choice"><legend>Choose a trial to compare</legend><div>${trials.map((item,i)=>`<label><input type="radio" name="history" value="${i}" ${i===selected?'checked':''}>${i===0?'Latest':i===1?'Previous':'Oldest'} · ${item.seconds===null?'No yawn':item.seconds.toFixed(1)+' s'}</label>`).join('')}</div></fieldset><p>${new Date(trial.date).toLocaleString()}<br>${saved?'Saved only in this browser.':'Browser storage is unavailable. Trials last until reload.'}</p></article>`:''}</section>`
}
function paper(){
 return `<article class="reading paperpage"><h1 class="k-title">Individual Variation in Contagious Yawning Susceptibility Is Highly Stable and Largely Unexplained by Empathy or Other Known Factors</h1>
 <p class="imprint">Alex J. Bartholomew and Elizabeth T. Cirulli</p><p><i>PLOS ONE</i> 9(3), e91773. Published March 14, 2014.</p>
 <div class="k-row"><a class="k-button" href="study.pdf" target="_blank">Read full paper (PDF)</a><a class="k-link" href="study.pdf" download="Bartholomew-Cirulli-2014.pdf">Download PDF</a></div>
 <h2 class="k-title">Study summary</h2><p>Researchers asked 328 adults to count their yawns while watching a film of other people yawning. They also measured traits that might account for differences between viewers, including empathy, sleepiness and time-of-day preferences.</p>
 <p>Of the participants, 222 yawned at least once. A subset watched the film again weeks later. Their responses were fairly consistent across sessions, yet the measures collected explained little of the variation between people.</p>
 <p>The cat plates on this site are a separate demonstration. The authors tested human yawns.</p>
 <p class="k-soft">DOI 10.1371/journal.pone.0091773<br>© 2014 Bartholomew and Cirulli. Reproduced under the Creative Commons Attribution License.</p></article>`
}
const pages={home,findings,experiment,results,paper}
const go=routes(hash=>{
 clearInterval(clock)
 const key=Object.hasOwn(pages,hash)?hash:'home'
 document.querySelectorAll('.k-menu a').forEach(a=>{if(a.hash==='#'+key)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 main.innerHTML=pages[key]()
 const focus=main.querySelector('h1')
 return {title:(key==='home'?'':key[0].toUpperCase()+key.slice(1)+' | ')+'Institute of Yawning',focus}
})
main.addEventListener('click',e=>{if(e.target.closest('#begin'))begin()})
main.addEventListener('change',e=>{
 if(e.target.name==='history'){
  selected=Number(e.target.value);main.innerHTML=results()
  main.querySelector('input:checked').focus({preventScroll:true})
  scrollTo(0,0)
 }
})
