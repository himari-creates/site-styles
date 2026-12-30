const $=s=>document.querySelector(s), sea=$('#sea'), subject=$('#subject'), view=$('#view'), sweep=$('#sweep')
let seed=42
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const sin=Math.sin,cos=Math.cos, tau=2*Math.PI, green='#85ffac', pale='#c5ffcf'
function path(c,d,col=green,w=1,fill){let p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}c.lineWidth=w;c.strokeStyle=col;c.stroke(p);return p}
function dot(c,x,y,r,col){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()}
function whale(c){
seed=7
c.lineJoin='round'
const back='M165 282 C230 302 285 288 348 257 Q366 249 355 236 Q384 231 403 236 C552 163 663 72 851 60 Q914 53 961 69 Q982 75 974 92 C960 126 916 161 865 196 Q782 251 677 273 C524 298 438 290 337 312 Q233 338 157 298Z'
const tail='M182 288 C126 266 107 207 13 217 Q40 226 64 259 Q95 298 132 293 C93 303 86 345 30 372 Q111 368 149 327 Q169 304 188 300'
const fin='M626 236 C567 251 526 291 475 358 Q445 390 380 430 Q361 443 395 440 Q454 434 487 410 Q502 413 511 396 Q528 398 534 383 Q553 381 556 369 Q571 367 579 350 Q594 350 602 331 Q618 326 622 315 Q645 305 659 267'
function skin(d,x,y,w,h,light,n){
let p=path(c,d,green,1.65,'#041b11')
c.save();c.clip(p)
for(let i=0;i<n;i++){
let a=x+rand()*w,b=y+rand()*h,l=light(a,b)
if(rand()>l)continue
c.fillStyle='rgba(152,255,174,'+(.18+rand()*.69)+')';let r=.45+rand()*1.18;c.fillRect(a,b,r,r*.87)
}
c.restore();return p
}
skin('M742 230 Q730 304 641 345 Q652 300 678 250Z',630,230,120,115,()=>.29,6000)
skin(tail,10,210,180,170,(x,y)=>.2+.5*Math.abs(sin(x*.02+y*.036)),23000)
for(let i=0;i<9;i++)path(c,`M176 294 Q${115+i*3} ${275-i*6} ${40+i*6} ${231+i*3} M174 296 Q${126+i*4} ${314+i*4} ${58+i*4} 361`,'#93ffb576',.85)
let top=x=>60+235/(1+Math.exp((x-500)/89))-5*sin(x*.016)
let base=x=>310-42*Math.exp((x-650)/178)
let p=skin(back,156,54,830,290,(x,y)=>{
let t=y-top(x),u=base(x)-y
return .054+.67*Math.exp(-Math.abs(t-7)/14)+.51*Math.exp(-Math.abs(u-6)/19)+.12*(1+sin(x*.037+y*.069+sin(y*.1)))*Math.exp(-Math.abs(t-31)/52)+.13*(y>191-(x-730)*.29)
},320000)
c.save();c.clip(p)
for(let i=0;i<28;i++){
let x=975-i*4.2,y=88+i*3
path(c,`M${x} ${y} Q${866-i*4} ${241+i*3} ${504+i*6} ${272+i*2.5}`,i%4?'#92ffb692':pale,1.1)
}
for(let i=0;i<46;i++){
let x=180+rand()*565,y=top(x)+rand()*43
path(c,`M${x} ${y} q38 -13 86 -38`,'#8effad48',.72)
}
c.restore()
path(c,'M735 163 C771 176 858 136 901 113 Q940 95 974 86','#012410',7)
path(c,'M732 162 C773 175 856 135 901 112 Q940 94 974 85',pale,2.5)
path(c,'M723 169 C796 194 909 119 963 102','#82ffac',1.3)
path(c,'M700 160 Q717 148 746 158 M699 166 Q719 178 739 165 M740 147 Q790 145 844 124',green,1.4)
dot(c,722,162,8,green);dot(c,722,162,6,'#001809');dot(c,724,160,2,pale)
for(let i=0;i<57;i++){
let x=786+rand()*177,y=58+Math.pow((x-880)/41,2)*2+rand()*(963-x)*.31,r=1+rand()*3
dot(c,x,y,r,'#9fffb5');dot(c,x-1,y+1,r*.74,'#08341c')
}
skin(fin,370,231,300,215,(x,y)=>.28+.41*(1+sin((y+x*.71)*.081)),94000)
for(let i=0;i<12;i++)path(c,`M${638+i} ${247+i*1.5} Q${581+i*3} ${273+i*6} ${494+i*2} ${374+i*2} L${394+i*4} 435`,'#a2ffbf80',.9)
path(c,'M568 266 Q611 219 670 229 M600 257 Q634 234 662 238',green,1.2)
}
function ship(c){
seed=310
path(c,'M2 54H222L199 77H25Z M17 53V29H66V53 M11 29V21H69V29Z M28 21V14H53V21 M38 14V0 M29 6H52 M203 54V33 M109 54V20L151 50 M164 54V21L195 50',green,1.6,'#07321b')
for(let i=0;i<7;i++)path(c,`M${18+i*7} 25h4 M${20+i*7} 36h3`,pale,2.4)
for(let i=0;i<6;i++)path(c,`M${75+i*19} 53v-10h16v10`,green,1)
for(let x=21;x<67;x+=4){
path(c,`M${x} 42v11 M${x} 31v2`,'#5aca80',.38)
}
path(c,'M7 58H217 M15 66H210 M20 72H204 M17 40H66 M23 11H52 M38 2L4 53 M38 4L109 20L164 21L203 33 M109 20L101 52 M164 21L157 53 M64 52V45H74V52 M196 52L213 44H220V53',green,.45)
for(let i=0;i<6;i++)for(let x=78+i*19;x<90+i*19;x+=2)path(c,`M${x} 45v7`,'#9effbf',.48)
for(let x=14;x<214;x+=5){
dot(c,x,61, .52,green)
path(c,`M${x} 54v-3h4`,green,.4)
}
for(let i=0;i<1700;i++){let x=rand()*180+21,y=rand()*20+56;c.fillStyle='rgba(123,255,165,'+rand()*.68+')';c.fillRect(x,y,.54,.4)}
for(let i=0;i<75;i++){let x=rand()*220;path(c,`M${x} ${78+rand()*11}h${rand()*28}`,'#8affa880',1)}
}
let W,H,mobile,D,mode='home',selected=1,artBox
function size(el,w,h){el.width=w*D;el.height=h*D;el.style.width=w+'px';el.style.height=h+'px';let c=el.getContext('2d');c.scale(D,D);return c}
function terrain(c){
seed=12
let y0=H*(mobile?.661:.635),n=mobile?54:106
function point(i,j){
let t=j/36,x=W*(.5+(i/n-.5)*(1+t*.67)),u=x/W,
a=(.18+1.3*Math.pow(Math.abs(u-.52)*2,1.7)),
z=a*(.065+.019*sin(u*21+t*4)+.026*cos(u*32-t*3)+.012*sin(u*62+t*13)+.007*cos(u*96-t*9)+.004*sin(u*172+t*16))*(1-t*.82)
return [x,y0+H*((mobile?.082:.155)*t*t-z*(mobile?.68:1))]
}
for(let j=0;j<=36;j++){
c.beginPath()
for(let i=0;i<=n;i++)c.lineTo(...point(i,j))
c.strokeStyle='rgba(87,244,139,'+(.54-j*.009)+')';c.lineWidth=.86;c.stroke()
c.lineTo(W,H);c.lineTo(0,H);c.fillStyle='#03160e';c.fill()
if(j)for(let i=0;i<=n;i++){c.beginPath();c.moveTo(...point(i,j-1));c.lineTo(...point(i,j));c.strokeStyle='#54dc8166';c.stroke()}
}
}
function drawSea(){
let c=size(sea,W,H);seed=3
let step=mobile?48:Math.round(W/18)
for(let x=W/2%step;x<W;x+=step)for(let y=H/2%step;y<H;y+=step){
path(c,`M${x-3} ${y}h6 M${x} ${y-3}v6`,'#7dffae47',1)
}
for(let i=0;i<W*H/425;i++)dot(c,rand()*W,rand()*H,rand()**3*1.4+.22,'rgba(132,255,171,'+rand()*.72+')')
if(mode==='home'){
terrain(c)
let w=mobile?91:W*.133,x=W*(mobile?.07:.074),y=H*(mobile?.486:.298)
c.save();c.translate(x,y);c.scale(w/236,w/236);ship(c);c.restore()
for(let i=0;i<3;i++){
let [a,b,x,y]=coords(i)
if(i===2){
for(let r=0;r<6;r++){
c.beginPath();c.ellipse(a,b,(21+r*10)*(mobile?.7:1),14+r*3,-.17,.24+r*.09,5.95-r*.064)
c.strokeStyle='rgba(140,255,171,'+(.79-r*.11)+')';c.stroke()
}}
c.setLineDash([4,5]);path(c,`M${a} ${b}L${a+(y>b?-1:1)*Math.abs(y-b)} ${y}H${x}`,'#96ffb7',1.3);c.setLineDash([])
}
}else if(mode==='log')printout(c)
else if(selected===0)hull(c)
else if(selected===2){c.fillStyle='#010704ed';c.fillRect(0,0,W,H)}
}
function coords(i){
let p=(mobile?[[.195,.53,.095,.572],[.601,.298,.69,.218],[.686,.583,.681,.519]]:[[.14,.367,.081,.448],[.553,.35,.612,.225],[.766,.564,.836,.474]])[i]
return p.map((v,j)=>v*(j%2?H:W))
}
const artCache=new Map()
function drawArt(){
subject.style.translate=""
subject.hidden=mode==='log'
if(subject.hidden)return
if(mode==='detail')return closeup()
let id=1,w=Math.min(W*(mobile?.967:.702),H*1.26),h=w*.46
let x=W*(mobile?.5:.522)-w/2,y=H*(mobile?.37:.426)-h/2
let c=surface(x,y,w,h),k=w/1000
let key=[id,subject.width,subject.height].join()
if(!artCache.has(key)){
  c.scale(k,k);whale(c)
  let copy=document.createElement('canvas');copy.width=subject.width;copy.height=subject.height
  copy.getContext('2d').drawImage(subject,0,0)
  if(artCache.size>5)artCache.clear()
  artCache.set(key,copy)
}else{c.resetTransform();c.drawImage(artCache.get(key),0,0)}
}
const names=['Freighter','Humpback','Unknown'],times=['02:48','03:00','03:12'],freq=[38,112,258]
const icon=(d)=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65">${d}</svg>`
const book=icon('<path d="M5 3h15v18H5zM9 3v18M2 7h5M2 12h5M2 17h5M12 8h5M12 12h4"/>')
const speaker=icon('<path d="M3 9h4l5-5v16l-5-5H3ZM15 8q4 4 0 8M18 4q8 8 0 16"/>')
function home(){
view.innerHTML=`<header><h1>Night shift</h1><div>Deep sea listening station</div><a class="archive" href="grown.html">Sounding book</a></header>
<button id="log" aria-label="Operator’s log">${book}Operator’s log</button>
${names.map((n,i)=>`<button class="target t${i}" data-id="${i}"><i></i><span>${n}<small>${times[i]}${i===2?' ?':''}</small></span></button>`).join('')}
<svg id="lead" aria-hidden="true"><path/></svg><div class="tuner"><canvas id="wave"></canvas></div>
<button class="reverse" id="listen">${speaker}<span>Listen</span><output id="hz"></output></button>`
}
function layout(){
W=innerWidth;H=Math.max(640,innerHeight);mobile=W<740||H>W;D=Math.max(1.4,devicePixelRatio)
drawSea();drawArt()
if(mode==='home')document.querySelectorAll('.target').forEach((el,i)=>{
let [a,b,x,y]=coords(i);el.style.left=a+'px';el.style.top=b+'px'
let label=el.lastChild;label.style.left=x-a+'px';label.style.top=y-b+'px'
})
if($('#wave'))drawWave();drawInterior()
}
let tune=112
function drawWave(){
$('#hz').textContent=tune+' Hz';
$('.tuner input').setAttribute('aria-valuetext',tune+' Hz, nearest contact '+names[selected])
document.querySelectorAll('.target').forEach((el,i)=>el.classList.toggle('locked',i===selected&&Math.abs(freq[i]-tune)<14))
let el=$('#wave'),w=el.parentElement.clientWidth,h=el.parentElement.clientHeight,c=size(el,w,h)
seed=13
let mid=h*.38,edge=mobile?13:22,span=w-edge*2
c.font=(mobile?16:20)+'px Mono';c.textAlign='center'
for(let i=0;i<=300;i+=5){
let x=edge+i/300*span
path(c,`M${x} ${h*.72}v${i%50?5:11}`,'#6bda90',1)
if(i%50===0){c.fillStyle=green;c.fillText(i,x,h-3)}
}
c.beginPath()
for(let i=0;i<span;i++){
let f=i/span*300,amp=.025+rand()*.04
freq.forEach((p,j)=>amp+=Math.exp(-Math.abs(p-f)/(j===1?10:6))*(.55+rand()*.58))
let a=amp*h*.315*(.25+rand()*.75)
c.moveTo(edge+i,mid-a);c.lineTo(edge+i,mid+a)
}
c.strokeStyle=green;c.lineWidth=1;c.stroke()
let x=edge+tune/300*span
let bx=$('#listen').offsetLeft,by=$('#listen').offsetTop+$('#listen').offsetHeight/2,px=x+el.parentElement.offsetLeft,py=el.parentElement.offsetTop
$('#lead path').setAttribute('d',mobile?`M${px} ${py+h*.75}v${h*.4}L${px+18} ${by}H${bx+20}`:`M${px} ${py}v-13H${bx-40}L${bx-13} ${by}H${bx+18}`)
path(c,`M${x-7} 1h14l-7 10Z M${x} 10V${h*.75}`,pale,2,pale)
}
function render(){
 if(mode==='home')home();else interior()
 let live=false
 const change=value=>{if(live)retune(value)}
 const wave=$('#wave'),trace=$('#phrase')?.ownerSVGElement,scale=$('.scale')
 if(wave)adjust(wave,'Tune hydrophone',change, {max:300,value:tune,at:x=>{
   const margin=(mobile?13:22)/wave.clientWidth
   return (x-margin)/(1-2*margin)
 }})
 if(trace)adjust(trace,selected?'Scrub the song':'Seek through the wake',change, {max:23.99,step:.01,value:offset})
 if(scale)adjust(scale,'Tune the return in Hz',change, {min:220,max:296,value:tune})
 layout()
 live=true
}

const records=[
['02:41','Took the watch from Kit. Rain on the west buoy. The east line is quiet.'],
['02:48','Freighter outbound. Heard the propeller seven minutes before the mast lights came into view.',0],
['03:00','Humpback off the shelf. Same three notes as Tuesday, in a different order.',1],
['03:07','The rain stopped. I can hear the little rattle in the cable again.'],
['03:12','No lights. Nothing on the shipping list. Left this one open for the morning crew.',2],
['03:26','Put the kettle on. If it answers, I’m going home.']
]
const pause=icon('<path stroke-width="4" d="M8 4v16M16 4v16"/>')
const lengthSec=24, rate=22050, clips=[], envelopes=[]
let ctx,source,gain,playing=false,speed=1,offset=0,start=0,verdict='',muteTimer
function makeClip(id){
if(clips[id])return
let data=clips[id]=new Float32Array(rate*lengthSec),env=envelopes[id]=new Float32Array(1200)
let phase=0,hiss=0,deep=0
seed=159+id
function pulse(x,d){return x<0||x>d?0:sin(Math.PI*x/d)**2}
for(let i=0;i<data.length;i++){
let t=i/rate,x=t%8,y=t%6,v=0
hiss=hiss*.92+(rand()-.5)*.08;deep=deep*.991+hiss*.065
if(id===0){
phase+=tau*(41-6*t/24+.24*sin(t*1.6))/rate
let beat=(.5+.5*cos(4*tau*t))**4
v=(sin(phase)*.21+sin(phase*2)*.17+sin(phase*4)*.085+sin(phase*7)*.052+hiss)*(.47+.52*beat)+hiss*.8+sin(phase*9.125)*pulse(t%.96,.17)*.1
}else if(id===1){
phase+=tau*(88+54*sin(.84*x)+4*sin(7*x)+12*sin(.7*t))/rate
let song=pulse(x,3.8)+.87*pulse(x-4,1.16)+.68*pulse(x-5.55,1.9)
v=song*(sin(phase)*.34+sin(2*phase+.4)*.15+sin(3*phase)*.073+sin(5*phase)*.033)
if(i>rate*.48)v+=data[i-Math.round(rate*.48)]*(t>16?.37:.17)
}else{
for(let k of [0,.42,1.06]){
let u=y-k
if(u>=0&&u<.8)v+=Math.exp(-u*8)*(1-Math.exp(-u*180))*(sin(tau*u*258)*.46+sin(tau*u*554)*.17+hiss)
}
phase+=tau*(258+42*sin(y*2.13)+8*cos(t*8))/rate
v+=pulse(y-1.42,3.7)*(.24*sin(phase)+.16*sin(phase*1.016)+.09*sin(phase*2.47))
}
v=(v+deep*.53+hiss*.11)*Math.min(1,t*8,(24-t)*6)
data[i]=v
let j=Math.floor(t*50);env[j]=Math.max(env[j],Math.abs(v))
}}
function elapsed(){return playing?(offset+(ctx.currentTime-start)*speed)%24:offset}
function stop(){
if(!playing)return
offset=elapsed();playing=false
let old=source;gain.gain.setTargetAtTime(0,ctx.currentTime,.012);old.stop(ctx.currentTime+.07);updateSound()
}
function play(){
ctx??=new AudioContext();ctx.resume();makeClip(selected)
let buffer=ctx.createBuffer(1,clips[selected].length,rate)
buffer.copyToChannel(clips[selected],0)
source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;source.playbackRate.value=speed
gain=ctx.createGain();gain.gain.value=0;source.connect(gain).connect(ctx.destination)
start=ctx.currentTime;source.start(start,offset);playing=true;level();updateSound()
}
function level(){if(playing)gain.gain.setTargetAtTime(.62/(1+((tune-freq[selected])/14)**2),ctx.currentTime,.03)}
function updateSound(){
view.classList.toggle('playing',playing);if(!playing)document.querySelectorAll('.target i').forEach(i=>i.style.scale='');let btn=$('#listen')
if(btn){btn.querySelector('span').textContent=playing?'Pause':'Listen';btn.querySelector('svg').outerHTML=playing?pause:speaker}
if($('#touch')){
$('#touch').setAttribute('aria-label',(playing?'Pause ':'Listen to ')+names[selected])
$('#hint').textContent=(playing?'Pause':'Listen')+' · '+['Hold the screw to slow it','Drag along the song','Turn the dial below'][selected]
}
}
function graph(el,id){
makeClip(id)
el.style.width='';el.style.height=''
let w=el.clientWidth,h=el.clientHeight,c=size(el,w,h),env=envelopes[id]
for(let x=0;x<w;x++){
let y=env[Math.floor(x/w*1200)]*h*.56
c.fillStyle=x%3===0?green:'#79f9a688';c.fillRect(x,h/2-y,1,1+2*y)
}}
function retune(value){
if(mode==='home'){
tune=value
let idx=freq.reduce((a,p,i)=>Math.abs(p-tune)<Math.abs(freq[a]-tune)?i:a,0)
if(idx!==selected){let resume=playing;stop();selected=idx;offset=0;if(resume)play()}
level();drawWave()
}else{
if(selected===2){tune=value;resolveEcho();level();if(!playing)play();tick()}
else seek(value)
}}
view.onclick=e=>{
let el=e.target.closest('button')
if(!el&&mode==='detail'&&selected===1&&e.target===view){
 let rect=subject.getBoundingClientRect()
 if(subject.getContext('2d').getImageData((e.clientX-rect.left)*D,(e.clientY-rect.top)*D,1,1).data[3])el=$('#touch')
}
if(!el&&mode==='home'&&e.target===view){
let x=e.clientX/W,y=e.clientY/H
if(x>.07&&x<(mobile?.30:.204)&&y>(mobile?.48:.30)&&y<(mobile?.54:.38))el=$('.t0')
else if(Math.abs(x-(mobile?.686:.766))<(mobile?.12:.055)&&Math.abs(y-(mobile?.583:.564))<.032)el=$('.t2')
else if(subject.getContext('2d').getImageData((e.clientX-artBox[0])*D,(e.clientY-artBox[1])*D,1,1).data[3])el=$('.t1')
}
if(!el)return
if(el.dataset.id!=null){
let id=+el.dataset.id
if(selected!==id){stop();offset=0}
selected=id;tune=id===2&&!playing?239:freq[id];level();go('detail',el)
}else if(el.id==='back')leave()
else if(el.id==='log'){stop();go('log',el)}
else if(el.id==='listen'){if(playing)stop();else{play();tick()}}
else if(el.id==='touch'){if(!held)toggle();held=false}
else if(el.id==='speed')changeSpeed(speed===1?.5:1)
else if(el.id==='file'){stop();go('log',el)}
else if(el.dataset.choice){verdict=el.dataset.choice;mark()}
}
function leave(){if(mode==='home')return;stop();speed=1;go('home',$('#back'))}
document.addEventListener('keydown',e=>{if(e.key==='Escape')leave()})
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else tick()})
const calm=matchMedia('(prefers-reduced-motion: reduce)')
const ease='cubic-bezier(.36,0,.2,1)'
function animate(el,frames,duration,delay=0){
return el.animate(frames,{duration,delay,easing:ease,fill:'backwards'})
}
function beam(a,b,ms){
let minX=Math.min(a[0],b[0])-18,minY=Math.min(a[1],b[1])-76
let w=Math.abs(b[0]-a[0])+36,h=Math.abs(b[1]-a[1])+100
let c=size(sweep,w,h),t0=performance.now()
sweep.style.left=minX+'px';sweep.style.top=minY+'px'
c.translate(-minX,-minY)
function frame(now){
let t=Math.min(1,(now-t0)/ms)
c.clearRect(minX,minY,w,h)
for(let j=0;j<32;j++){
let u=Math.max(0,t-j*.004),v=u*u*(3-2*u)
let x=a[0]+(b[0]-a[0])*v,y=a[1]+(b[1]-a[1])*v-54*sin(Math.PI*v)
c.globalAlpha=(1-j/32)*Math.min(1,(1-t)*9)
dot(c,x,y,3.1,pale)
}
if(t<1)requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
}
function go(next,el){
 if(!restoring)history.replaceState({...(history.state||readAddress()),scroll:view.scrollTop},'')
 recordView(next,next==='home',selected)
 let old=mode,id=selected,travelLog=old!=='detail'&&next!=='detail'
 subject.getAnimations().forEach(a=>a.cancel())
 subject.style.transition='none'
 subject.style.rotate='';subject.style.scale='';subject.style.translate=''
 mode=next;view.className=next==='log'?'logbook':next==='home'?'':'scene scene'+id
 view.scrollTop=0;render()
 if(next==='home')subject.style.transition=''
 let focus=next==='home'?(travelLog?$('#log'):$('[data-id="'+id+'"]')):next==='log'&&old==='detail'?$('[data-id="'+id+'"]'):$('#back')
 focus?.focus({preventScroll:true})
}
function noise(){
let tile=document.createElement('canvas');tile.width=tile.height=190
let c=tile.getContext('2d')
for(let i=0;i<9200;i++){c.fillStyle='rgba(138,238,157,'+rand()*.3+')';c.fillRect(rand()*190,rand()*190,1,1)}
$('#dust').style.backgroundImage='url('+tile.toDataURL()+')'
}
function bubbles(x,y){
if(calm.matches)return
for(let i=0;i<14;i++){
let el=document.createElement('i');el.className='bubble';el.style.left=x+'px';el.style.top=y+'px'
view.append(el)
animate(el,[{transform:'scale(.2)'},{opacity:1,offset:.3},{transform:`translate(${rand()*94-47}px,-${80+rand()*128}px) scale(${rand()*1.5+.35})`,opacity:0}],1200+rand()*800,i*52).finished.then(()=>el.remove())
}}
view.addEventListener('pointerdown',e=>{
if(mode==='home'&&e.target===view&&e.clientY>H*.6)bubbles(e.clientX,e.clientY)
})
view.addEventListener('pointermove',e=>{
if(mode==='detail'&&selected===1&&!calm.matches){
 $('#eye').style.backgroundPosition=(e.clientX/W-.5)*5+'px '+(e.clientY/H-.5)*5+'px'
 }
 if(!calm.matches&&mode==='home')subject.style.translate=(e.clientX/W-.5)*9+'px '+(e.clientY/H-.5)*8+'px'
})
let held=false,holdTimer,eyeX,eyeY,angle=0,last=0,breath=0
function surface(x,y,w,h){
 artBox=[x,y,w,h]
 subject.style.left=x+'px';subject.style.top=y+'px'
 return size(subject,w,h)
}
function screwBox(){
 let r=Math.min(W*(mobile?.37:.258),H*.333)
 return [W*(mobile?.46:.33),H*(mobile?.365:.447),r]
}
function hull(c){
 let [x,y,r]=screwBox()
 c.save();c.translate(x,y);c.scale(r/300,r/300)
 seed=73
 // Foreshortened plates, keel and shaft underneath the stern.
 let p=path(c,'M-580 -820 Q-523 -253 -150 -111 Q-34 -57 96 -77 Q610 -173 1450 -735 L1450 -1700Z',green,2,'#051d11')
 c.save();c.clip(p)
 for(let i=0;i<78;i++){
 let u=i/78
 path(c,`M${-640+720*u} -730 Q${-470+390*u} ${-125-530*u} ${-110+130*u} -83`,'#7bffa666',1)
 path(c,`M${-80+95*u} -66 Q${306+145*u} ${-165-562*u} 1460 ${-674-352*u}`,'#91ffc279',1)
 }
 for(let i=0;i<19;i++)path(c,`M${-540+i*118} -740 q-100 195 96 752`,'#a4ffbf9c',1.35)
 for(let i=0;i<23000;i++)dot(c,rand()*1900-510,rand()*620-680,rand()*1.5,'#a3ffc755')
 c.restore()
 path(c,'M-119 -535 L-56 -16 Q-15 44 45 5 L143 -613Z',green,2,'#092b19')
 for(let i=0;i<34;i++)path(c,`M${-114+i*7} -535 L${-54+3*i} -18`,'#7effac77',.95)
 c.restore()
 // Cavitation trails pulled out from each blade.
 seed=59
 for(let i=0;i<68;i++){
 let u=rand(),x0=x+r*(u-.55)*1.45,y0=y+r*.34
 c.beginPath()
 for(let j=0;j<170;j++){
 let t=j/169,px=x0+t*W*(mobile?.65:.78)+r*.25*sin(7*t+u*7),py=y0+t*H*(mobile?.6:.48)+r*(.45*sin(t*5+u*3)+.21*sin(9*t+u*2))
 if(mobile)px-=W*.81*t; c.lineTo(px,py)
 if(rand()<.23){c.fillStyle='#92ffbb8c';c.fillRect(px+rand()*30,py+rand()*33,rand()*2,rand()*2)}
 }
 c.strokeStyle='rgba(99,255,159,'+(.12+rand()*.32)+')';c.lineWidth=.8;c.stroke()
 }
}
function screw(c,r){
 c.translate(r,r);c.scale(r/300,r/300);seed=47
 for(let n=0;n<4;n++){
 c.rotate(Math.PI/2)
 let p=path(c,'M-41 -18 C-126 -89 -136 -220 -43 -272 C30 -313 146 -258 121 -201 C93 -141 20 -144 21 -47Z',pale,2.1,'#062612')
 c.save();c.clip(p)
 for(let j=0;j<85;j++){
 let u=j/85
 path(c,`M${-73+108*u} -23 Q${-217+318*u} ${-197+98*u} ${-46+228*u} ${-330+105*u}`,j%5?'#71ff9b85':'#acffbf',1)
 }
 for(let i=0;i<13500;i++){let x=rand()*253-125,y=rand()*276-291;c.fillStyle='rgba(166,255,185,'+(rand()*(.38+.45*cos(x*.044+y*.013)))+')';c.fillRect(x,y,1.8,1.7)}
 c.restore()
 }
 for(let i=62;i>0;i-=4){dot(c,0,0,i,i%8===6?'#86ffab':'#0a2717')}
 dot(c,0,0,47,'#092718')
 for(let i=0;i<8;i++)dot(c,37*cos(i*tau/8),37*sin(i*tau/8),3.5,pale)
 path(c,'M-19 0L-10 -17H10L19 0L10 17H-10Z',green,2,'#206839')
}
function closeup(){
 if(selected===0){
 let [x,y,r]=screwBox()
 screw(surface(x-r,y-r,2*r,2*r),r)
 }else if(selected===1){
 let k=Math.min(W*(mobile?2.74:1.81),H*3.42)/1000
 eyeX=mobile?W*.38:W-.302*k*1000;eyeY=H*(mobile?.438:.408)
 let c=surface(0,0,W,H)
 c.translate(eyeX-722*k,eyeY-162*k);c.scale(k,k);whale(c)
 let eye=$('#eye')
 eye.style.cssText=`left:${eyeX}px;top:${eyeY}px;width:${k*14}px;height:${k*14}px`
 }else{
 let d=Math.min(W*.91,H*.61)
 surface((W-d)/2,H*.421-d/2,d,d);resolveEcho()
 }
}
function resolveEcho(){
 let d=artBox[2],c=subject.getContext('2d'),delta=Math.abs(tune-258),focus=Math.exp(-delta/10)
 c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,d,d)
 c.translate(d/2,d/2);c.scale(d/500,d/500);seed=323
 for(let i=0;i<56;i++){
 c.beginPath()
 for(let j=0;j<=300;j++){
 let a=tau*j/300,b=i/56,r=122+51*b+32*sin(3*a+b*5)+19*cos(7*a-b*8)
 let x=r*cos(a),y=r*sin(a)*.84
 let blur=(1-focus)*(22+64*b)
 x+=blur*sin(a*5+i*.39);y+=blur*cos(4*a-i*.43)
 let visible=sin(a*5+b*8)+cos(i*.7+a*11)>1.12-focus*3.4
 if(visible)c.lineTo(x,y);else c.moveTo(x,y)
 if(rand()<.075){c.fillStyle='#97ffb997';c.fillRect(x+blur*(rand()-.5),y+blur*(rand()-.5),1.6,1.6)}
 }
 c.strokeStyle=`rgba(129,255,164,${.22+.54*focus})`;c.lineWidth=1.15;c.stroke()
 }
 $('#read').textContent=tune+' Hz'
 $('#bearing').style.setProperty('--ratio',(tune-220)/76)
 $('#lock').textContent=delta<2?'Three knocks. Then a whistle.':delta<8?'Nearly clear.':'Find the signal.'
}
function printout(c){
 c.fillStyle='#092719';c.fillRect(0,0,W,H);seed=42
 let x=W*(mobile?.824:.829),y=H*(mobile?.107:.155),r=Math.min(W*.093,H*.122)
 for(let i=0;i<3700;i++){
 let a=rand()*tau,b=r*(.91+.06*rand()+.018*sin(a*9)+rand()**10*.16)
 if(sin(a*5)+rand()>.15)dot(c,x+cos(a)*b,y+sin(a)*b*.91,rand()*1.5,'#9effb877')
 }
 for(let i=0;i<1700;i++)dot(c,rand()*W,rand()*H,rand()*1.1,'#a2ffc135')
 c.save();c.translate(W*(mobile?.54:.59),H*(mobile?.052:.112));c.scale(mobile?.38:1.1,mobile?.38:1.1);c.rotate(-.16)
 path(c,'M-80 5 Q-55 -28 -12 -10 Q8 0 28 -6 L45 -20 L42 -4 L60 6 L31 3 Q-37 51 -80 5 M-78 5 Q-49 17 -34 5 M-19 9 Q5 38 16 29 M-42 -14 Q-48 -40 -65 -31 M-42 -14 Q-38 -41 -22 -34',green,2)
 dot(c,-51,1,2.6,green);c.restore()
 if(!mobile){
 c.save();c.translate(W*.797,H*.569);c.rotate(.18)
 path(c,'M-40 12H44L30 30H-21Z M-24 9V-9H1V10M-14 -9V-26M9 10V-23L33 6 M-49 33q13 -6 25 0t25 0t25 0t25 0',green,1.8)
 c.restore()
 }
}
function interior(){
 view.innerHTML=`<button id="back" data-home>All depths</button>`
 if(mode==='log'){
 view.innerHTML+=`<div class="paper folds"></div><div class="holes feed"></div><h1 class="journal">Operator’s log</h1><div class="entries">${records.map(([t,msg,id],i)=>`<div class="entry" style="--i:${i}"><time>${t}</time><div>${msg}</div>${id==null?'':`<button data-id="${id}"><canvas></canvas>${names[id]}</button>`}${id===2?`<div class="writing">File as ${['Animal','Ice','Machinery','Unsolved'].map(s=>`<button data-choice="${s}">${s}</button>`).join('')}</div>`:''}</div>`).join('')}</div>`
 mark();return
 }
 makeClip(selected)
 let titles=['Freighter','Humpback','03:12']
 view.innerHTML+=`<h1 class="place">${titles[selected]}</h1><button id="touch"><span id="hint"></span></button>`
 if(selected===1)view.innerHTML+=`<i id="eye"></i><div id="song"><svg preserveAspectRatio="none" class="halo"><path id="phrase"/><path id="thread"/><path id="cursor" d="M-7 -26H7V-20H3V20H7V26H-7V20H-3V-20H-7Z"/></svg><button id="speed" aria-label="Toggle half speed">1×</button></div><div id="aside">03:00 · 112 Hz<br>A long rise, a grunt, a pause.<br>Listen for the second echo.</div>`
 if(selected===0)view.innerHTML+=`<div id="wake"><svg preserveAspectRatio="none" class="halo"><path id="phrase"/><path id="thread"/><path id="cursor" d="M-7 -26H7V-20H3V20H7V26H-7V20H-3V-20H-7Z"/></svg><button id="speed" aria-label="Toggle half speed">1×</button></div><div id="aside">02:48 · 38 Hz<br>Four beats to a turn.<br>The west buoy heard it first.</div>`
 if(selected===2)view.innerHTML+=`<button id="file">${book} File in log</button><div id="bearing"><div id="lock"></div><div class="scale"><i></i></div><output id="read"></output></div>`
 updateSound()
}
function mark(){
 for(let b of view.querySelectorAll('[data-choice]'))b.setAttribute('aria-pressed',b.dataset.choice===(verdict||'Unsolved'))
}
function locus(u){
 return selected===1?.75-.5*u+.072*sin(2*tau*u)-.033*sin(6*tau*u):.18+.62*u+.092*sin(tau*u)
}
function drawInterior(){
 cancelAnimationFrame(muteTimer)
 if(mode==='log')document.querySelectorAll('.entry button[data-id]').forEach(el=>graph(el.firstChild,+el.dataset.id))
 if(mode!=='detail')return
 if(selected!==2){
 let svg=$('#phrase').ownerSVGElement,w=svg.clientWidth,h=svg.clientHeight,env=envelopes[selected],strokes='',line=''
 for(let i=0;i<w;i+=1.65){
 let u=i/w,y=locus(u)*h,a=env[Math.floor(u*1200)]*h*(selected?.28:.256)
 line+=(i?'L':'M')+i+' '+y;strokes+=`M${i} ${y-a}v${a*2}`
 }
 $('#phrase').setAttribute('d',strokes);$('#thread').setAttribute('d',line)
 }
 tick()
}
function toggle(){if(playing)stop();else play();tick()}
function seek(t){stop();offset=t;play();tick()}
function changeSpeed(v){
 offset=elapsed();speed=v
 if(playing){start=ctx.currentTime;source.playbackRate.value=v}
 if($('#speed')){$('#speed').textContent=v===1?'1×':'½×';$('#speed').setAttribute('aria-pressed',v===.5)}
}
view.addEventListener('pointerdown',e=>{
 if(mode!=='detail'||!e.target.closest('#touch'))return
 held=false
 if(selected===0){
 let btn=$('#touch');btn.setPointerCapture(e.pointerId)
 holdTimer=setTimeout(()=>{held=true;if(!playing)play();changeSpeed(.5);tick()},180)
 }
})
function release(){clearTimeout(holdTimer);if(held&&mode==='detail'&&selected===0)changeSpeed(1)}
view.addEventListener('pointerup',release)
view.addEventListener('pointercancel',()=>{release();held=false})
view.addEventListener('keydown',e=>{
 if(e.target.matches('#touch')&&selected===0&&e.key===' '&&!e.repeat)holdTimer=setTimeout(()=>{held=true;if(!playing)play();changeSpeed(.5);tick()},180)
})
view.addEventListener('keyup',release)
function tick(now=performance.now()){
 cancelAnimationFrame(muteTimer)
 if(mode==='detail'){
 let t=elapsed(),u=t/24,a=envelopes[selected][Math.floor(t*50)]||0
 if(selected!==2){
 let p=$('#cursor'),svg=p.ownerSVGElement
 p.setAttribute('transform','translate('+u*svg.clientWidth+' '+locus(u)*svg.clientHeight+')')
 if(playing)$('#view input').value=t
 }
 if(!calm.matches){
 if(selected===0){
 angle+=Math.min(50,Math.max(0,now-last))*.36*(playing?speed:.06)
 subject.style.rotate=angle+'deg'
 }else if(selected===1){
 let rise=playing?-a*12:0
 subject.style.translate='0 '+rise+'px'
 $('#eye').style.translate='0 '+rise+'px'
 $('#eye').style.scale=playing?1+a*.4:1
 if(playing&&now-breath>2500&&a>.29){breath=now;bubbles(eyeX+W*.05,eyeY-H*.183)}
 }else if(playing)subject.style.scale=1+a*.09
 }
 last=now
 }

if(mode==='home'&&playing&&!calm.matches){
let a=envelopes[selected][Math.floor(elapsed()*50)]
$('.locked i')?.style.setProperty('scale',1+a*.68)
}
if(!document.hidden&&(mode==='detail'&&(playing||selected===0&&!calm.matches)||playing&&!calm.matches)){cancelAnimationFrame(muteTimer);muteTimer=requestAnimationFrame(tick)}
}
render();noise();document.fonts.ready.then(layout);window.onresize=layout
if(!calm.matches){
animate(subject,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],960)
animate(sea,[{opacity:.18},{opacity:1}],720)
beam([artBox[0],artBox[1]+artBox[3]*.68],[artBox[0]+artBox[2]*.97,artBox[1]+artBox[3]*.18],960)
}

// Home starts a new visit. Back restores the scene it came from.
function readAddress(){
  const [view,number]=location.hash.slice(1).split('/')
  if(!['log', 'detail'].includes(view))return {}
  const count=view==='detail' ? 3 : 0
  const id=Number(number)-1
  if(count && !(Number.isInteger(id)&&id>=0&&id<count))return {}
  return {view,id:count?id:0}
}
history.scrollRestoration='manual'
if(!history.state && location.hash)history.replaceState(readAddress(),'')
let restoring=false
const siteTitle=document.title
function recordView(view, closing, id){
  document.title=view==='home' ? siteTitle : (view==='log'?'Operator’s log':names[id])+' — '+siteTitle
  if(restoring)return
  const path=view==='log'?view:view+'/'+(id+1)
  history.pushState(closing ? {} : {view,id},'',closing ? location.href.split('#')[0] : '#'+path)
  window.scrollTo(0,0)
}
addEventListener('popstate',()=>{
  if(!history.state?.view)document.title=siteTitle
  function sync(){
    const {view:destination,id}=history.state||readAddress()
    if(mode===(destination||'home') && (destination!=='detail'||selected===id))return
    restoring=true
    try{
      stop()
      if(destination==='detail'){selected=id;tune=id===2?239:freq[id]}
      go(destination||'home')
      const savedTop=history.state?.scroll
      if(savedTop)requestAnimationFrame(()=>{view.scrollTop=savedTop})
    }finally{restoring=false}
  }
  sync()
})

if(history.state?.view)dispatchEvent(new PopStateEvent('popstate'))
