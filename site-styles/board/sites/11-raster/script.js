const days=[
['Brodick','Lamlash',42,480,'The promenade','Two laps over the hill. Stand at the church in Lamlash and you’ll see the bunch twice, once with good manners.','Village green','10:30','11:34',[0,18,82,105,57,9,0,8,26,10,6,28,85,105,65,24,4,0],3840,[0,7,4,0,10,16]],
['Lamlash','Kildonan',68,960,'Pierhead','South to Whiting Bay, then a loop through the forest. The last bend tightens just as the lighthouse comes into view.','Shore road','11:00','12:52',[4,49,37,2,50,137,170,100,115,24,6,34,75,11,3],6720,[18,0,6,7,24,15]],
['Kildonan','Blackwaterfoot',54,730,'Village hall','A crosswind off Ailsa Craig can split the line before the first bend. Watch from the grass above the beach at Kilmory.','The harbour','10:00','11:25',[5,72,92,67,87,40,53,16,22,6,2,12,24,5],5100,[0,12,22,9,3,0]],
['Blackwaterfoot','Brodick',34,625,'Shiskine green','One rider every minute. The String cuts straight across the island and leaves very little in the legs for the descent.','Ferry terminal','13:00','13:51',[3,35,80,70,88,159,204,234,200,122,82,10,0],3060,[44,18,0,26,31,56]],
['Brodick','Lochranza',62,1110,'The old pier','The road hugs the water to Sannox, then turns inland. Bring a coat to the pass. There’s no shelter after the last birch.','Castle slipway','11:30','13:13',[2,10,12,6,12,57,18,12,36,109,188,201,141,59,2],6180,[30,0,8,12,21,18]],
['Lochranza','Pirnmill',47,520,'Castle slipway','Three circuits along the west shore. The feed point at Catacol is a good place to collect a discarded bottle.','Beach steps','10:30','11:41',[2,10,17,59,27,5,12,24,59,27,5,12,24,59,27,5],4260,[6,9,15,0,0,6]],
['Pirnmill','Brodick',89,1270,'Beach steps','A long way round the south end. From the museum wall you can see the sprint start and hear it finish.','The promenade','12:00','14:24',[2,12,16,24,98,44,24,75,17,22,6,49,103,61,6,3],8640,[5,3,7,8,6,0]]]
const hills=[
['The Ross',12,5.2,170,'A blind bend hides the steepest pitch. Save a low gear for the cattle grid just beyond it.',1],
['The String',9,6.4,234,'The trees give way to open moor halfway up. A headwind here costs more than a missed gear.',3],
['Boguillie',14,3.9,201,'From North Sannox the road kicks twice. The second ramp is shorter, steeper and visible from the first.',4],
['Lamlash hill',8,2.8,105,'A steady pull out of the bay. The crest is a poor place to celebrate. There’s another lap.',0]]
const riders=[
['Finn','Kerr',24,'Sprinter','Ayr','A former track rider who wants exactly one thing from a lead-out. A clear lane on the right.'],
['Ivo','Marin',17,'Climber','Girona','Likes a steep road and a small group. On the Ross he went alone before anyone had taken off their rain cape.'],
['Euan','Bell',32,'Time trialist','Glasgow','Rode the String six times in April to settle on a front wheel. Brought both in June.'],
['Leo','Costa',48,'All-rounder','Porto','Makes his move when the others reach for a bottle. Grew up racing the short hills above the Douro.'],
['Kit','Reid',56,'Sprinter','Brodick','Knows which drains to avoid on the promenade. His family runs the bakery beside the finish.'],
['Max','Voss',63,'Breakaway rider','Bremen','Spent most of Friday in the wind. On Sunday the bunch let him go once more, with five seconds to spare.']]
const $=s=>document.querySelector(s),body=document.body,page=$('#page'),plot=$('#plot'),nav=$('nav')
let tableMode=false
let view='home',day=0,hill=0,rider=0,result=7,busy=false
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const choices=(list,i,label)=>`<select class="programme" aria-label="${label}">${list.map((n,j)=>`<option value="${j}" ${i===j?'selected':''}>${n}</option>`).join('')}</select>`
const date=i=>['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][i]+', '+(7+i)+' June'
const num=i=>String(i+1)
const names=['Stages','Climbs','Riders','Results']
nav.innerHTML=names.map((n,i)=>`<button data-go="${n.toLowerCase()}"><img src="${['crowd','hill','face0','bunch'][i]}.webp" alt="">${n}</button>`).join('')
const time=n=>[Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(v=>String(v).padStart(2,0)).join(':')
function ranking(i){return riders.map((r,id)=>({id,t:days.reduce((sum,d,j)=>sum+(i===7||i===j?d[10]+d[11][id]:0),0)})).sort((a,b)=>a.t-b.t)}
function draw(){
document.title='Arran Tour — '+({home:'7–13 June 2027',stages:'Stage '+(day+1),climbs:hills[hill][0],riders:riders[rider].slice(0,2).join(' '),results:result===7?'Overall results':'Results for stage '+(result+1)})[view]
const d=days[day],c=hills[hill],r=riders[rider],all=ranking(7),rank=all.findIndex(v=>v.id===rider),rows=ranking(result)
body.className=view+(body.classList.contains('opening')?' opening':'')
const flag=$('header button')
flag.className=view==='home'?'brand':'flag'
flag.toggleAttribute('data-home',view!=='home')
flag.setAttribute('aria-label',view==='home'?'Sprint to the ferry':'Back to programme')
$('#brandText').innerHTML=view==='home'?'7–13 June 2027<br>Isle of Arran, Scotland':'Back to programme'
nav.querySelectorAll('button').forEach(b=>b.toggleAttribute('aria-current',b.dataset.go===view))
const art={stages:'crowd',climbs:'hill',riders:'face'+rider,results:'bunch'}[view]
const photo=$('#photo')
if(art)photo.src=art+'.webp'
photo.hidden=!art

if(view==='home'){
page.innerHTML=`<h1 class="title" aria-label="Arran Tour"><svg viewBox="0 0 820 440" preserveAspectRatio="none" aria-hidden="true"><text x="0" y="209" font-size="306" textLength="818" lengthAdjust="spacingAndGlyphs">ARRAN</text><text x="0" y="435" font-size="306" textLength="680" lengthAdjust="spacingAndGlyphs">TOUR</text></svg></h1><div class="streaks"><i></i><i></i><i></i></div><div class="itinerary"><span class="block stampNum">${num(day)}</span><div>${choices(days.map((_,i)=>'Stage '+(i+1)+' · '+date(i)),day,'Select stage')}<button class="stageStamp" data-go="stages"><strong>${d[0]} to ${d[1]}</strong>${d[2]} km &nbsp; / &nbsp; ${d[3]} m ascent</button></div></div>`
}else if(view==='stages'){
page.innerHTML=`<div class="meta">${choices(days.map((_,i)=>'Stage '+(i+1)+' · '+date(i)),day,'Select stage')}</div><h1 class="stageTitle block"><span>${d[0]}</span><span>${d[1]}</span></h1><div class="stats"><span>${d[2]} km</span><span>${d[3]} m ascent</span><button data-go="results" data-result="${day}">Stage results</button></div><div class="courseNotes">${[['Start · '+d[7],d[0]+', '+d[4]],['Road notes',d[5]],['Finish · '+d[8],d[1]+', '+d[6]]].map(a=>`<article ><h3>${a[0]}</h3><p>${a[1]}</p></article>`).join('')}</div>`
}else if(view==='climbs'){
page.innerHTML=`<div class="meta">${choices(hills.map(v=>v[0]),hill,'Select climb')}<span>Maximum gradient</span></div><div class="block grade">${c[1]}%</div><section class="climbCopy"><h1>${c[0]}</h1><p>${c[4]}</p><button data-day="${c[5]}" data-go="stages">Stage ${c[5]+1}</button></section><div class="climbStats"><strong>${c[2]} km</strong>Summit at ${c[3]} m</div>`
}else if(view==='riders'){
page.innerHTML=`<b class="bib block">${r[2]}</b><div class="form"><div class="finishes">${days.map((d,i)=>{let place=ranking(i).findIndex(v=>v.id===rider)+1;return `<button data-go="results" data-result="${i}" style="height:${115-place*13}%" aria-label="Stage ${i+1}, place ${place}">${place}</button>`}).join('')}</div><small>Stage finishes · Mon–Sun</small></div><section class="bio"><div class="meta">${choices(riders.map(a=>'No. '+a[2]+' · '+a[1]),rider,'Select rider')}</div><h1 class="block">${r[0]} <br>${r[1]}</h1><h3>${r[3]} · ${r[4]}</h3><p>${r[5]}</p><div class="row">Overall place <b>${rank+1}</b></div><div class="row">Race time <b>${time(all[rank].t)}</b></div><button class="row" data-go="results" data-result="7">Full standings</button></section>`
}else{
const span=rows.at(-1).t-rows[0].t
const strip=rows.map(({id,t},i)=>{
const gap=t-rows[0].t
return `<div class="lane" style="--gap:${gap/span};--size:${[1,.71,.57,.46,.39,.34][i]}"><button data-go="riders" data-rider="${id}"><span class="block">${i+1} &nbsp;${riders[id][0]} ${riders[id][1]}</span><b>${i?'+'+gap+' s':time(t)}</b></button></div>`
}).join('')
const table=`<table><thead><tr><th>Place</th><th>Rider</th><th>No.</th><th>Time</th></tr></thead><tbody>${rows.map(({id,t},i)=>`<tr><td>${i+1}</td><td><button data-go="riders" data-rider="${id}">${riders[id][0]} ${riders[id][1]}</button></td><td>${riders[id][2]}</td><td>${time(t)}</td></tr>`).join('')}</tbody></table>`
page.innerHTML=`<h1 class="block">Results</h1><div class="switch">${choices([...days.map((d,i)=>'Stage '+(i+1)+' · '+d[1]),'Overall'],result,'Classification')}<button id="mode">${tableMode?'Photo finish':'All times'}</button></div>${tableMode?table:`<div class="strip">${strip}</div>`}`

}
drawProfile(d)
plot.tabIndex=view==='home'?0:-1
plot.removeAttribute('aria-valuenow');plot.removeAttribute('aria-valuetext')
if(view==='home')plot.setAttribute('role','button');else plot.removeAttribute('role')
plot.setAttribute('aria-label',view==='stages'?'Elevation along the course':'Open stage profile')
if(view==='stages'){plot.innerHTML+='<div id="marker"><span class="reverse"></span></div>';adjust(plot.firstChild,'Elevation along the course',(value,input)=>{
 mark(value/100)
 input.setAttribute('aria-valuetext',$('#marker').innerText)
},{value:50,step:.5})}
fit()
$('.programme').onchange=e=>change(+e.target.value)
}
function drawProfile(d){
let pts=d[9].map((y,i)=>[1000*i/(d[9].length-1),94-y/Math.max(...d[9])*89])
plot.innerHTML=`<svg viewBox="0 0 1000 100" preserveAspectRatio="none"><path d="M0 100 L${pts.join(' ')} L1000 100Z" fill="currentColor"/></svg>`
}
function fit(){
for(const stamp of document.querySelectorAll('.stageStamp strong')){
 stamp.style.fontSize=''
 const space=stamp.parentElement.parentElement.clientWidth
 if(stamp.offsetWidth>space)stamp.style.fontSize=parseFloat(getComputedStyle(stamp).fontSize)*space/stamp.offsetWidth*.98+'px'
}
let el=$('.stageTitle')
if(el){el.style.fontSize='';if(el.scrollWidth>el.clientWidth)el.style.fontSize=parseFloat(getComputedStyle(el).fontSize)*el.clientWidth/el.scrollWidth*.98+'px'}
for(const lane of document.querySelectorAll('.lane')){
let b=lane.firstChild,txt=b.firstChild
let room=lane.clientWidth-b.offsetLeft-b.lastChild.offsetWidth-25
if(txt.offsetWidth>room)txt.style.fontSize=parseFloat(getComputedStyle(txt).fontSize)*room/txt.offsetWidth+'px'
}
}
let pos=.5
function mark(x){
pos=Math.min(1,Math.max(0,x));let d=days[day],a=d[9],n=pos*(a.length-1),i=Math.floor(n),m=$('#marker')
m.style.left=pos*100+'%';let val=(d[2]*pos).toFixed(1)+' km · '+Math.round(a[i]+((a[i+1]??a[i])-a[i])*(n-i))+' m'
m.firstChild.textContent=val;m.firstChild.style.transform='translateX('+-pos*100+'%)'
const input=plot.querySelector('input')
if(input){input.value=pos*100;input.setAttribute('aria-valuetext',val)}
}
function go(to,push=true){
if(busy||view===to||!['home','stages','climbs','riders','results'].includes(to))return
busy=true
menu(false)
body.classList.remove('opening')
if(push)history.pushState({to},'',to==='home'?location.href.split('#')[0]:address(to))
view=to;tableMode=!!history.state?.tableMode;scrollTo(0,0);draw()
busy=false
page.tabIndex=-1;page.focus({preventScroll:true})
}
function change(i){
if(busy)return
body.classList.remove('opening')
let focus=document.activeElement
if(view==='climbs')hill=(i+4)%4
else if(view==='riders')rider=(i+6)%6
else if(view==='results')result=i
else day=(i+7)%7
draw()
history.replaceState(history.state,'',address(view))
if(focus.matches('.programme'))$('.programme').focus({preventScroll:true})
}
function menu(open){
$('#menu').setAttribute('aria-expanded',String(open))
$('#menu').textContent=open?'Done':'Menu'
nav.classList.toggle('shown',open)
}
document.onclick=e=>{
if(busy)return
if(e.target.closest('#menu')){menu(!nav.classList.contains('shown'));return}
if(nav.classList.contains('shown'))menu(false)
if(e.target.closest('#mode')){tableMode=!tableMode;history.replaceState({tableMode},'',address(view));draw();$('#mode').focus();return}
let b=e.target.closest('button');if(!b||busy)return
let a=b.dataset
if(a.result)result=+a.result
if(a.rider)rider=+a.rider
if(a.day!=null)day=+a.day
if(a.go==='results'&&!a.result)result=7
if(a.go===view){tableMode=false;draw();history.replaceState({to:view},'',address(view))}else if(a.go)go(a.go)
if(b.matches('.flag'))go('home')
else if(b.matches('.brand'))sprint()
}
document.onkeydown=e=>{
if(busy)return
if(e.key==='Escape'){if(nav.classList.contains('shown')){menu(false);$('#menu').focus()}else go('home')}
if(e.target===plot&&view==='home'&&['Enter',' '].includes(e.key)){e.preventDefault();go('stages')}
if(e.target.matches('select,input'))return
if(['ArrowLeft','ArrowRight'].includes(e.key)){
let delta=e.key==='ArrowLeft'?-1:1
{
 const rail=$('.programme'),n=rail.options.length,current=rail.selectedIndex
 change((current+delta+n)%n)
}
e.preventDefault()
}}
plot.onclick=e=>{if(view==='home')go('stages')}
plot.onpointermove=e=>{if(view==='stages')mark((e.clientX-plot.getBoundingClientRect().left)/plot.clientWidth)}
document.onpointermove=e=>{if(view==='home'&&!motion.matches&&!busy){let s=$('.racer').style;s.setProperty('--dx',(e.clientX/innerWidth-.5)*15+'px');s.setProperty('--dy',(e.clientY/innerHeight-.5)*8+'px')}}
function sprint(){
if(!motion.matches) $('.racer img').animate([{transform:'none'},{transform:'translateX(100%)',offset:.42},{transform:'translateX(-120%)',opacity:0,offset:.43},{opacity:1,offset:.5},{transform:'none'}],{duration:1050,easing:'ease-in-out'})
$('#toast').textContent='One more lap, then the ferry.';$('#toast').classList.add('show');setTimeout(()=>$('#toast').classList.remove('show'),2100)
}
// Every printed programme selection has a cold-loadable address.
function address(to){
 const index={home:day,stages:day,climbs:hill,riders:rider,results:result}[to]
 return '#'+to+'/'+(index+1)
}
function restore(){
 const [to,number]=location.hash.slice(1).split('/')
 const count={home:days.length,stages:days.length,climbs:hills.length,riders:riders.length,results:days.length+1}
 if(!Object.hasOwn(count,to)){day=0;return 'home'}
 const index=Number.isInteger(+number)&&+number>0&&+number<=count[to]?+number-1:to==='results'?7:0
 if(to==='riders')rider=index
 else if(to==='results')result=index
 else if(to==='climbs')hill=index
 else day=index
 return to
}
onpopstate=()=>{
 const to=restore()
 if(view===to){tableMode=!!history.state?.tableMode;draw()}
 else go(to,false)
}
onresize=fit
for(const name of ['crowd','hill','bunch',...riders.map((r,i)=>'face'+i)]){let im=new Image();im.src=name+'.webp'}
view=restore()
tableMode=!!history.state?.tableMode
draw();document.fonts.ready.then(fit);setTimeout(()=>body.classList.remove('opening'),1150)
