const $=s=>document.querySelector(s)
const icons={
bath:'<path fill="url(#wood)" d="M11 47L17 77Q50 94 83 77L89 47Z"/><path d="M17 59Q50 74 83 59M18 72Q50 87 82 72M33 58L35 81M66 58L65 81M50 58V84"/><ellipse fill="#e5bd80" cx="50" cy="46" rx="39" ry="13"/><ellipse fill="#7dbbae" cx="50" cy="48" rx="33" ry="8"/><path stroke-width="4" stroke="#43796b" d="M35 37C45 27 26 25 36 15M50 33C60 23 41 20 51 9M65 37C75 27 56 24 66 14"/>',
towel:'<rect x="11" y="53" width="78" height="25" rx="12" fill="#8fb7a1"/><path d="M76 71H25Q16 65 25 61H78"/><rect x="14" y="31" width="72" height="24" rx="12" fill="#fcf3d9"/><path d="M74 47H27Q20 42 27 39H74M60 33V53M65 33V53"/><path fill="#699350" d="M51 31Q32 35 29 15Q47 13 51 31Q53 10 77 12Q72 32 51 31Z"/>',
tea:'<ellipse fill="#99784a" cx="50" cy="77" rx="44" ry="9"/><path fill="#c7d7bb" d="M16 39Q17 79 50 79T84 39Z"/><ellipse fill="#f7f3d7" cx="50" cy="39" rx="34" ry="10"/><ellipse fill="#b88739" cx="50" cy="41" rx="29" ry="6"/><path stroke="#93b896" stroke-width="4" d="M42 29C30 19 51 19 39 8M58 29C46 19 67 19 55 8"/>',
clock:'<circle cx="50" cy="50" r="39" fill="url(#wood)"/><circle cx="50" cy="50" r="32" fill="#fff7df"/><path stroke-width="4" d="M50 29V51L66 61M50 19V22M50 78V81M19 50H22M78 50H81"/>',
book:'<rect x="15" y="21" width="70" height="63" rx="6" fill="#fff6dc"/><path fill="#be5137" d="M15 40V26Q15 20 21 20H79Q85 20 85 26V40Z"/><path stroke-width="5" d="M33 13V28M67 13V28"/><path stroke="#517c58" stroke-width="6" d="M35 60L45 70L66 49"/>'}
document.querySelectorAll('[data-icon]').forEach((el,i)=>el.innerHTML=`<svg viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="#304f44" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><defs><linearGradient id="wood${i}"><stop stop-color="#93623c"/><stop offset=".4" stop-color="#e9b976"/><stop offset="1" stop-color="#996039"/></linearGradient></defs><ellipse stroke="none" fill="#13362733" cx="50" cy="83" rx="40" ry="6"/>${icons[el.dataset.icon].replace('#wood','#wood'+i)}</svg>`)
const baths=['Spring','Cedar','Stone'],info=['34°C for 30 minutes in a shallow, moss-lined pool.','38°C for 20 minutes in a fragrant cedar tub.','41°C for 10 minutes among dark river stones.']
const date=$('#date'),guest=$('[name=guest]'),form=$('#booking'),chart=$('#chart div')
const iso=d=>new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
const day=n=>{let d=new Date();d.setDate(d.getDate()+n);return iso(d)}
const fmt=s=>new Date(s+'T12:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})
const time=h=>(h%12||12)+(h<12?' am':' pm')
let bath=1,hour,visits=[],key='stillwater.visits'
try{visits=JSON.parse(localStorage.getItem(key)||'[]');guest.value=localStorage.getItem('stillwater.name')||''}catch{}
date.min=day(0);date.max=day(30);date.value=day(new Date().getHours()>=19?1:0)
$('#bathsList').innerHTML=baths.map((v,i)=>`<label><input type="radio" name="bath" value="${i}">${v}</label>`).join('')
function count(h){
let seed=Date.parse(date.value)/86400000
return Math.min(8,[1,2,4,5,3,2,1,3,4,6,5,2][h-8]+(seed*7+h*5+h*h)%3+visits.filter(v=>v.date===date.value&&v.hour===h).length)}
function open(h){return date.value&&date.validity.valid&&new Date(date.value+'T'+String(h).padStart(2,'0')+':00')>new Date()&&count(h)<8}
function draw(preferred){

$('#bathsList').children[bath].firstChild.checked=true
$('#description').textContent=baths[bath]+' Bath · '+info[bath]
let hrs=Array.from({length:12},(_,i)=>i+8)
hour=hrs.includes(preferred)&&open(preferred)?preferred:hrs.filter(open).sort((a,b)=>count(a)-count(b))[0]
chart.innerHTML=hrs.map(h=>`<label><input name="hour" type="radio" value="${h}" ${open(h)?'':'disabled'} ${hour===h?'checked':''} aria-label="${time(h)}, ${count(h)} of 8 booked"><em style="--level:${count(h)*12.5}%"></em>${count(h)}<span>${time(h)}</span></label>`).join('')
preview()}
function preview(){
try{localStorage.setItem('stillwater.choice',JSON.stringify({bath,hour,date:date.value}))}catch{}
let n=count(hour)
$('#report').textContent=hour?time(hour)+' · '+(n<4?'Quiet':n<6?'Moderate':'Busy')+' with '+(n+1)+' of 8 guests including you.':'No hours available. Choose another date.'
$('#choose').hidden=!hour
$('#ticket h3').textContent=baths[bath]+' Bath'
$('#ticket p').textContent=hour?fmt(date.value)+' · '+time(hour)+' to '+time(hour+1)+' · $38':'Choose another date for an available hour.'
$('#ticket strong').textContent=guest.value.trim()
$('#ticket button').disabled=!hour
}
function save(next){
try{localStorage.setItem(key,JSON.stringify(next));visits=next;return true}catch{notice('Browser storage is unavailable. Your change could not be saved.');return false}}
function saved(){
let list=$('#saved');list.replaceChildren()
for(let v of visits){
let item=document.createElement('article'),button=document.createElement('button')
item.className='k-card paper';item.textContent=v.name+' · '+baths[v.bath]+' Bath · '+fmt(v.date)+' at '+time(v.hour)
button.className='k-button k-second';button.textContent='Cancel reservation'
button.onclick=()=>{let div=document.createElement('div');div.textContent='Cancel the '+time(v.hour)+' reservation on '+fmt(v.date)+'? '
let ok=document.createElement('button');ok.className='k-button';ok.textContent='Yes, cancel';div.append(ok)
let box=notice(div,'Cancel reservation');ok.onclick=()=>{box.close();if(save(visits.filter(a=>a!==v))){saved();draw();news('Reservation cancelled.')}}}
item.append(button);list.append(item)}}
document.querySelectorAll('[data-bath]').forEach(a=>a.onclick=()=>{bath=+a.dataset.bath;draw()})
$('#bathsList').onchange=e=>{bath=+e.target.value;$('#description').textContent=baths[bath]+' Bath · '+info[bath];preview()}
chart.onchange=e=>{hour=+e.target.value;preview()}
date.onchange=()=>{if(!date.value||!date.validity.valid){notice('Choose a date from today through '+fmt(date.max)+'.');date.value=day(1)}draw()}
guest.oninput=()=>{try{localStorage.setItem('stillwater.name',guest.value)}catch{}preview()}
form.onsubmit=e=>{e.preventDefault()
if(!guest.value.trim())return notice('Enter a guest name.')
if(!hour||!open(hour)){draw();return notice('That hour is unavailable. Please choose another.')}
if(visits.some(v=>v.date===date.value&&v.hour===hour&&v.name.toLowerCase()===guest.value.trim().toLowerCase()))return notice('You already saved a reservation for this hour.')
if(save([...visits,{name:guest.value.trim(),date:date.value,hour,bath}])){
notice(baths[bath]+' Bath saved for '+guest.value.trim()+' on '+fmt(date.value)+' from '+time(hour)+' to '+time(hour+1)+'. This reservation is stored only in this browser.','Reservation saved')
saved();draw()}}
function highlight(){
let active='baths'
for(let id of ['visit','hours','reserve'])if($('#'+id).getBoundingClientRect().top<innerHeight*.42)active=id
document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
addEventListener('scroll',highlight,{passive:true});highlight()
let initialHour
try{
 const choice=JSON.parse(localStorage.getItem('stillwater.choice'))
 if(choice && baths[choice.bath]){
  bath=choice.bath
  if(choice.date>=date.min&&choice.date<=date.max){date.value=choice.date;initialHour=choice.hour}
 }
}catch{}
draw(initialHour);saved()
