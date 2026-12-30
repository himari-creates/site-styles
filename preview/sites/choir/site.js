const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const colors={blue:['#428afa','#0a2c89'],sky:['#a3efff','#3389d1'],ruby:['#ff5152','#a40026'],gold:['#fff3a1','#ee8c0d'],white:['#fffef2','#aed6ee'],green:['#8ee6be','#037864'],night:['#3655bb','#111649'],pink:['#ffc9b9','#eb5261']}
const gradients=Object.entries(colors).map(([id,[a,b]])=>`<radialGradient id="${id}" cx=".42" cy=".38" r=".69"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`).join('')
const ring=(r,c,w=3,y=0,x=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${c})" stroke-width="${w}"/>`
const path=(d,c,w=3)=>`<path d="${d}" fill="${c?'url(#'+c+')':'none'}" stroke-width="${w}"/>`
const radial=(n,fn,offset=0)=>Array.from({length:n},(_,i)=>`<g transform="rotate(${i*360/n+offset})">${fn(i)}</g>`).join('')
const star=path('M0 -19 L4 -5 15 0 4 4 0 19 -4 4 -15 0 -4 -5Z','gold',2)
const flower=`<g>${radial(6,()=>path('M0 0Q-16 -11 0 -22Q16 -11 0 0','ruby',2))}${ring(7,'gold',2)}</g>`
const mirror=s=>s+`<g transform="scale(-1 1)">${s}</g>`
const wing=path('M-9 20 C-41 10 -84 -17 -97 -66 Q-72 -43 -44 -41 Q-22 -39 -9 -10','white')+
path('M-87 -43 Q-73 -27 -47 -25 M-74 -23 Q-54 -10 -38 -11 M-56 -5 Q-39 3 -27 1',null,2)
const dove=mirror(wing)+path('M0 3 L-39 55 Q-26 65 -17 63 Q-12 73 0 70 Q12 73 17 63 Q29 65 39 55Z','white')+path('M-17 63L-5 22 M17 63L5 22',null,2)+path('M15 -35 L34 -29 14 -25Z','gold')+path('M-16 -22 Q-15 -47 3 -45 Q16 -44 19 -31 Q7 -23 16 -7 Q24 15 0 36 Q-24 17 -19 -5Z','white')+'<circle cx="6" cy="-35" r="2"/>'
const glass=(box,body)=>`<svg viewBox="${box}" aria-hidden="true" stroke="#161b2d" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`
const rose=ring(297,'gold',6)+ring(288,'night')+radial(60,i=>path('M-14 -287L14 -287 13 -263 -13 -263Z',i%2?'ruby':'sky')+ring(6,'gold',1.7,-275))+ring(263,'gold')+ring(255,'blue',5)+
radial(12,i=>path('M0 -105 C-20 -139 -65 -166 -48 -213 Q-40 -237 0 -253 Q40 -237 48 -213 C65 -166 20 -139 0 -105Z','night',6)+
path('M0 -120 Q-86 -203 0 -243 Q86 -203 0 -120Z',i%2?'ruby':'sky')+
path('M0 -133 C-6 -158 -59 -195 0 -232 C59 -195 6 -158 0 -133Z',i%2?'pink':'blue')+
mirror(path('M0 -151 Q-43 -184 -23 -211 Q-2 -197 0 -151Z',i%2?'ruby':'sky',2.5))+
path('M0 -146Q-26 -199 0 -221Q26 -199 0 -146','gold')+ring(13,'ruby',2,-187)+ring(6,'white',1.7,-187))+
radial(12,()=>path('M0 -115 Q-6 -170 -25 -238 L0 -254 25 -238 Q6 -170 0 -115Z','green')+path('M0 -164 L-10 -208 0 -227 10 -208Z','white')+`<g transform="translate(0 -233) scale(.82)">${flower}</g>`,15)+
ring(127,'gold',5)+ring(118,'night')+radial(24,i=>path('M0 0 L-15 -116 15 -116Z',i%2?'blue':'sky',2.5))+ring(92,'gold',4)+ring(84,'blue')+radial(12,()=>`<g transform="translate(0 -104) scale(.64)">${star}</g>`)+ring(50,'gold',3,-24)+ring(42,'gold',2,-24)+dove
$('.rose').innerHTML=glass('-302 -302 604 604','<defs>'+gradients+'</defs>'+rose)
const arch='M8 412V125Q8 52 90 5Q172 52 172 125V412Z'
const lily=path('M90 400Q115 340 86 265T91 164',null,7)+
mirrorLeaf()+path('M90 215Q73 188 67 151Q61 120 91 96Q118 127 113 154Q110 188 90 215','white')+
path('M90 209Q61 156 31 168Q45 114 90 172Q132 114 149 168Q118 156 90 209','white')+
path('M90 211Q79 169 90 129Q101 169 90 211','gold')+
path('M90 206 Q72 150 26 195Q54 188 63 213Q73 229 90 206Q107 229 117 213Q126 188 154 195Q108 150 90 206','white')
function mirrorLeaf(){return `<g transform="translate(90 0)">${mirror(path('M10 370 Q-58 335 -54 246 Q-37 254 10 370','green')+path('M11 387 Q-26 348 -62 353Q-42 330 11 387','green')+path('M0 305 Q-45 240 -28 226 Q-6 248 0 305','green'))}</g>`}
const pane=glass('0 0 180 420',path(arch,'gold',6)+'<g transform="translate(6 14) scale(.933 .95)">'+path(arch,'ruby',3)+'</g><g transform="translate(14 34) scale(.844 .879)">'+path(arch,'blue',5)+'</g>'+
path('M21 144L90 42 159 144 21 304 90 395 159 304Z','night')+path('M21 215L90 120 159 215 90 307Z','sky')+lily+
[0,1].map(i=>[125,179,233,287,341,393].map(y=>ring(6,'gold',2,y,i?164:16)).join('')).join('')+
`<g transform="translate(90 69)">${star}</g><g transform="translate(90 370)">${flower}</g>`)
all('.lancet,.chapel').forEach(el=>el.innerHTML=pane)
const menu=$('#places')
menu.addEventListener('click',e=>{if(e.target.closest('a'))menu.hidePopover()})
const audio=$('audio'), seek=$('[type=range]'), trial=new Audio()
function start(track){
 (track===audio?trial:audio).pause()
 track.play().catch(e=>{if(e.name==='NotAllowedError')news('Press play to start the audio.');else if(e.name!=='AbortError')notice('Audio could not start. Check that the MP3 files are in the site folder.')})
}
function toggle(){if(audio.paused)start(audio);else audio.pause()}
all('.play,.rose').forEach(b=>b.onclick=toggle)
function playing(){
 const on=!audio.paused
 all('.play').forEach((b,i)=>b.firstChild.nodeValue=on?'Pause':audio.currentTime&&!audio.ended?'Resume':i?'Play':'Listen to us')
 $('.rose').classList.toggle('playing',on)
 $('.rose').setAttribute('aria-label',(on?'Pause':'Play')+' Ubi caritas')
}
audio.onplay=audio.onpause=audio.onended=playing
$('#reset').onclick=()=>{audio.currentTime=0;start(audio)}
function clock(n){return Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')}
function sync(){
 if(!isFinite(audio.duration))return
 seek.max=audio.duration;seek.value=audio.currentTime
 $('#time').textContent=clock(audio.currentTime)+' of '+clock(audio.duration)
 seek.dispatchEvent(new Event('input',{bubbles:true}))
}
seek.addEventListener('input',e=>{if(e.isTrusted)audio.currentTime=+seek.value})
audio.ontimeupdate=audio.onloadedmetadata=sync
sync()
const ranges={bass:'A2 C3 E3 C3 A2',tenor:'E3 G3 B3 G3 E3',alto:'B3 D4 F4 D4 B3',soprano:'G4 B4 D5 B4 G4'}
const part=()=>$('[name=part]:checked').value
function select(){
 trial.src=part()+'.mp3'
 $('#notes').innerHTML=ranges[part()].split(' ').map(n=>'<span>'+n+'</span>').join(' ')
 trialState()
}
function trialState(){
 $('#try').firstChild.nodeValue=trial.paused?'Play '+part():'Stop notes'
 all('#notes span').forEach((s,i)=>s.classList.toggle('active',!trial.paused&&i===Math.floor(trial.currentTime/.86)))
}
trial.ontimeupdate=trial.onplay=trial.onpause=trialState
$('.k-choice').onchange=()=>{select();start(trial)}
$('#try').onclick=()=>{if(trial.paused){trial.currentTime=0;start(trial)}else trial.pause()}
$('#pick').onclick=()=>notice('Try singing '+part()+' at rehearsal. Tell the section leader you felt comfortable singing from '+ranges[part()].split(' ')[0]+' to '+ranges[part()].split(' ')[2]+'. You can try another part during the warm-up.','Your starting part')
select()
const today=new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/London'}))
today.setDate(today.getDate()+((3-today.getDay()+7)%7|| (today.getHours()>=19?7:0)))
const date=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('')
const calendar=$('#calendar')
calendar.textContent='Save '+today.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})
calendar.href=URL.createObjectURL(new Blob([['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Rosebery Voices//EN','BEGIN:VEVENT','UID:practice-'+date+'@roseberyvoices','DTSTAMP:20261229T120000Z','DTSTART;TZID=Europe/London:'+date+'T190000','DTEND;TZID=Europe/London:'+date+'T210000','SUMMARY:Rosebery Voices rehearsal','LOCATION:St James\\, Clerkenwell Close\\, London EC1R 0EA','DESCRIPTION:Meet at the main door at 6.45 pm.','END:VEVENT','END:VCALENDAR',''].join('\r\n')],{type:'text/calendar'}))
