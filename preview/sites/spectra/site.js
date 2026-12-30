const $=s=>document.querySelector(s), main=$('main')
const works={phase:['Phase Shift','West Atrium, Copenhagen'],tide:['Tide Pool','Harbour Hall, Oslo'],fold:['Fold','East Arcade, Rotterdam']}
let hour=16.5,angle=.65,power=.85,timer,route
try{
 const data=JSON.parse(sessionStorage.getItem('spectraLight'))
 if(data)({hour,angle,power}=data)
}catch{}
const clamp=x=>Math.max(0,Math.min(1,x))
function room(c,w,h,id,light,strength=1,thumb=false){
 const phone=w<761&&!thumb, top=phone?.39:.435, floor=h*(phone?.63:.735)
 const {sin,cos,PI}=Math, tau=PI*2
 const grad=(x,y,X,Y,...colors)=>{let g=c.createLinearGradient(x,y,X,Y);colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g}
 function shape(color,...p){c.fillStyle=color;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();c.fill()}
 function box(color,...p){c.fillStyle=color;c.fillRect(...p)}
 function line(color,size,...p){c.strokeStyle=color;c.lineWidth=size;c.beginPath();c.moveTo(...p.slice(0,2));c.lineTo(...p.slice(2));c.stroke()}
 function glow(x,y,a,b,col){c.save();c.translate(x,y);c.scale(a,b);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col);g.addColorStop(1,'transparent');box(g,-1,-1,2,2);c.restore()}
 const night=clamp((light-.73)*4)+clamp((.16-light)*5),shift=(light-.65)*w*.88
 box(grad(0,0,w,h*.45,'#aba9a5','#e3e1db','#faf7ee','#c3c1bd'),0,0,w,h)
 // Recessed skylight and a cast shadow across the mineral wall
 const l=w*.1,r=w*.92
 box(grad(l,0,r,0,'#b4b1ac','#dfdcd6','#eceae5','#d6d4d0','#b6b3af'),l,0,r-l,floor)
 box(grad(0,0,0,floor,'#ffffff30','#ffffff00','#382d231a'),l,0,r-l,floor)
 for(let i=0;i<9;i++){
 let x=l+(r-l)*i/8
 line('#28232120',.8,x,0,x,floor);line('#ffffff60',1,x+1,0,x+1,floor)
 for(let j=0;j<6;j++){let y=(j+.5)*floor/6
 for(let a of [.012,.09]){c.beginPath();c.arc(x+w*a,y,w>800?1.45:.75,0,tau);c.fillStyle='#25201e33';c.fill()}}
 }
 for(let i=1;i<4;i++)line('#45403a24',.8,l,floor*i/4,r,floor*i/4)
 c.save();c.beginPath();c.rect(l,0,r-l,floor);c.clip()
 for(let i=0;i<5;i++){
 let x=w*(.36+i*.208)+shift,dx=w*(.68-light*.36)
 shape(grad(x,0,x-dx,floor,'#fffcf49c','#fffbeca1','#fffce450'),x,0,x+.192*w,0,x+.192*w-dx,floor,x-dx,floor)
 }
 c.restore()
 box(grad(0,0,l,0,'#f4f0e7','#d2d0ca','#9d9991'),0,0,l,floor+h*.06)
 for(let i=0;i<3;i++){
 let x=l*i/3
 box(grad(x,0,x+l*.3,0,'#bebbb6','#fffdf3','#ffffff'),x,0,l*.245,floor+h*.05)
 box('#433f383d',x+l*.245,0,l*.025,floor+h*.05)
 }
 box(grad(r,0,w,0,'#85837f','#bab7af','#d7d4ce'),r,0,w-r,floor+h*.06)
 for(let i=1;i<4;i++)line('#24211e30',1,r,floor*i/4,w,floor*i/4-h*.04)
 box(grad(0,floor,0,h,'#aaa8a3','#d4d1ca','#e3e0da','#cbc9c6'),0,floor,w,h-floor)
 shape('#97938d',0,floor,l,floor,0,floor+.045*h)
 shape('#aaa7a0',r,floor,w,floor,w,floor+.047*h)
 for(let i=-8;i<9;i++)line('#37342f21',1,w*(.5+i*.1),floor,w*(.5+i*.23),h)
 for(let t of [.08,.32,.81])line('#1919161c',1,0,floor+t*(h-floor),w,floor+t*(h-floor))
 for(let i=0;i<4;i++){
 let x=w*(.09+i*.208)+shift
 shape('#fff9e95c',x,floor,x+w*.19,floor,x-w*.16,h,x-w*.35,h)
 }
 box('rgba(255,143,66,'+(.24*clamp(1-Math.abs(light-.75)*9))+')',0,0,w,h)
 box('rgba(7,13,39,'+night*.95+')',0,0,w,h)
 let seed=18445,rand=()=>((seed=seed*16807%2147483647)/2147483647)
 if(!room.grain){
 const tile=document.createElement('canvas');tile.width=tile.height=256
 const ctx=tile.getContext('2d')
 for(let i=0;i<4700;i++){
 ctx.fillStyle=i%2?'#ffffff17':'#1009000e'
 ctx.fillRect(rand()*256,rand()*256,rand()*2,.9)
 }
 room.grain=tile
 }
 box(c.createPattern(room.grain,'repeat'),0,0,w,h)
 seed=19232
 if(!id)return
 const W=Math.min(w*(phone?.89:.735),h*1.55),H=Math.min(h*(phone?.345:.465),W*.72),cy=h*top
 let fins=[],n=id==='phase'?47:id==='fold'?32:52
 for(let i=0;i<n;i++){
 let t=i/(n-1),a=t*tau,z=cos(a*1.45-.8),x=w/2+W*(t-.5),y=cy-H*.212*sin(a*1.3-.93),len=H*(.44+.153*cos(a*1.45-.6)),b=W/n*(.85+.57*(1+sin(a*1.48+.5)))
 if(id==='tide'){x=w/2+W*.46*cos(a);y=cy+H*.24*sin(a);z=sin(a);len=H*(.31+.14*cos(a*4));b=W*.031}
 if(id==='fold'){len=H*(.21+.61*Math.abs(sin(a*1.5)));y=cy+H*(t-.5)*.24;b=W*.027}
 let hue=(283+340*t+105*(light-.65)+24*sin(a*2)+360)%360
 fins.push({x,y,z,len,b,hue,i,t})
 }
 glow(w*.5,floor+h*.023,W*.61,h*.05,'#28203a53')
 c.save();c.globalCompositeOperation='screen'
 for(let f of fins){
 let {x,y,z,len,b,hue,i,t}=f,dx=(.5-light)*W*.64+z*W*.08
 let color=(al)=>'hsla('+hue+',100%,55%,'+al*strength+')'
 glow(x+dx,floor+z*h*.017,b*3,h*.09,color(.46))
 glow(x+dx*1.7,y+H*.145,b*3,H*.59,color(.29))
 let xx=x+dx,yy=floor+Math.abs(z)*h*.018
 shape(grad(xx,yy,xx+dx*.6,h,color(.56),color(.01)),xx,yy,xx+b*.77,yy,xx+dx*1.7+b*2,h,xx+dx*1.7,h)
 }
 c.restore()
 for(let {x,y,len,b} of fins){
 line('#29282c69',.65,x,0,x,y-len/2);line('#ffffff80',.6,x+.75,0,x+.75,y-len/2)
 }
 fins.sort((a,b)=>a.z-b.z)
 for(let {x,y,z,len,b,hue,i,t} of fins){
 let u=x-b/2,v=y-len/2,d=b*.31*cos(t*tau*1.4),s=b*.18
 const col=(dh,l,alpha=1)=>'hsla('+(hue+dh)+',98%,'+l+'%,'+alpha+')'
 box('#494644',x-1.4,v-6,2.8,8)
 box('#f6f6f2',x-.4,v-6,.7,7)
 const face=[u,v+d,u+b,v-d,u+b,v+len-d,u,v+len+d]
 c.save();c.globalAlpha=.62+.38*strength
 shape(grad(u,v,u+b,v+len,col(32,79,.94),col(12,54,.72),col(-10,48,.9),col(-35,68,.81),col(-68,88,.92)),...face)
 shape(grad(u,0,u+b,0,'#140a414f','#ffffff88','#ffffff05','#10023a38','#ffffff90'),...face)
 shape(grad(u,v,u,v+len,col(-45,42),'#f7faff',col(20,40),col(-10,26),'white'),u,v+d,u+s,v+d-2*d*s/b,u+s,v+len+d-s,u,v+len+d)
 shape(grad(u,0,u+b,0,'#fff',col(-42,67),'#fff'),u,v+len+d,u+b,v+len-d,u+b-s,v+len-d+s,u+s,v+len+d+s)
 shape('#ffffff44',u+s,v+d,u+b,v-d,u+b,v+len*.24-d,u+s,v+len*.55+d)
 line('#fffffff0',1.2,u+b,v-d,u+b,v+len-d)
 line(col(70,29,.76),.9,u,v+d,u,v+len+d)
 line('white',1.2,u,v+d,u+b,v-d)
 line('white',.8,u+s,v+d,u+s,v+len+d)
 for(let j=0;j<6;j++){let X=u+b*rand();line('#ffffff45',.55,X,v+len*.05,X,v+len*.96)}
 c.restore()
 }
 c.save();c.globalCompositeOperation='screen'
 for(let {x,y,len,b,hue,t} of fins){
 let shine=Math.pow(Math.max(0,cos(t*21-light*12)),10)*strength
 glow(x,y,b*1.6,len*.63,'hsla('+hue+',100%,58%,'+.39*strength+')')
 if(shine>.18){
 let yy=y+len*(light-.5)*.8
 glow(x,yy,b*1.7,b*1.7,'rgba(255,250,241,'+shine+')')
 glow(x,yy,b*3,2,'rgba(255,255,255,'+shine+')')
 glow(x,yy,2,b*2,'rgba(255,255,255,'+shine+')')
 }}
 c.restore()
}
function paint(){
 try{sessionStorage.setItem('spectraLight',JSON.stringify({hour,angle,power}))}catch{}
 let live=!!$('.hero'),lab=route==='lab',light=lab?angle:(hour-6)/16
 Prism.set({dark:live&&(light>.86||light<.062)})
 const draw=(c,w,h)=>{
 if(live)room(c,w,h,lab?'phase':route,light,lab?power:1)
 else boxWall(c,w,h)
 }
 Prism.wall(draw)
 if(document.documentElement.classList.contains('no-gl')){
 let canvas=$('#background')||document.createElement('canvas')
 canvas.id='background';document.body.prepend(canvas)
 canvas.width=innerWidth;canvas.height=document.body.scrollHeight
 draw(canvas.getContext('2d'),canvas.width,canvas.height)
 }
}
function boxWall(c,w,h){
 let g=c.createLinearGradient(0,0,w,h*.7)
 ;['#c0bfbc','#efeee9','#fffdf4','#dad8d5','#c3c5cb'].forEach((s,i)=>g.addColorStop(i/4,s))
 c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0;i<6;i++){c.fillStyle='#fffdf633';c.beginPath();let x=w*(i*.24+.1);c.moveTo(x,0);c.lineTo(x+w*.21,0);c.lineTo(x-h*.65+w*.21,h);c.lineTo(x-h*.65,h);c.fill()}
}
const icon=path=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true">'+path+'</svg>'
function displayHour(){
 let mins=Math.round(hour*60),hr=Math.floor(mins/60)
 return (hr%12||12)+':'+String(mins%60).padStart(2,'0')+(hr>=12?' pm':' am')
}
function study(id){
 let [name,place]=works[id]
 main.innerHTML=`<header class="hero u-now"><div><h1 class="k-title">${name}</h1><p>${place}</p></div>
 <div class="time"><label class="k-slider clock"><output>${displayHour()}</output><span class="track">${icon('<circle cx="12" cy="12" r="4.6"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>')}<input aria-label="Time of day" type="range" min="360" max="1320" step="5" value="${hour*60}">${icon('<path d="M21 14A9.5 9.5 0 0 1 10 3a9.5 9.5 0 1 0 11 11Z"/>')}</span></label><button class="k-button">Play day</button></div></header>`
 let input=$('.clock input'),btn=$('.time button')
 function stop(){clearInterval(timer);timer=null;btn.textContent='Play day'}
 function update(){hour=input.value/60;$('.clock output').textContent=displayHour();input.setAttribute('aria-valuetext',displayHour());Kit.level(input);paint()}
 input.oninput=()=>{stop();update()}
 input.setAttribute('aria-valuetext',displayHour())
 btn.onclick=()=>{
 if(timer)return stop()
 btn.textContent='Pause'
 function tick(){input.value=+input.value>=1320?360:+input.value+10;update()}
 tick();timer=setInterval(tick,Kit.still?800:175)
 }
}
function lab(){
 main.innerHTML=`<section class="hero u-now"><div class="drag" aria-hidden="true"></div><div><h1 class="k-title">Light lab</h1><p>Drag across Phase Shift to move the light.</p></div><div class="lab-controls">${['Direction','Intensity'].map((s,i)=>`<label class="k-slider">${s}<input type="range" min="0" max="100" value="${(i?power:angle)*100}"></label>`).join('')}</div></section>`
 const [a,b]=main.querySelectorAll('input'),d=$('.drag')
 a.oninput=b.oninput=()=>{angle=a.value/100;power=b.value/100;paint()}
 function drag(e){a.value=100*clamp(e.clientX/innerWidth);Kit.level(a);a.oninput()}
 d.onpointerdown=e=>{d.setPointerCapture(e.pointerId);drag(e)}
 d.onpointermove=e=>{if(d.hasPointerCapture(e.pointerId))drag(e)}
}
function preview(id){return '<canvas data-view="'+id+'" aria-label="'+works[id][0]+' light sculpture"></canvas>'}
function previews(){
 main.querySelectorAll('canvas[data-view]').forEach(el=>{
 const w=el.clientWidth,h=el.clientHeight
 el.width=w*2;el.height=h*2
 room(el.getContext('2d'),w*2,h*2,el.dataset.view,(hour-6)/16,1,true)
 })
}
function commission(){
 main.innerHTML=`<section class="room"><h1 class="k-title">Commission</h1><p>Tell us about the building and where you’d like the light to fall.</p><div class="brief"><form class="k-stack">
 <label class="k-field">Your name<input name="name" required autocomplete="name"></label>
 <label class="k-field">Email<input name="email" required type="email" autocomplete="email"></label>
 <label class="k-field">Building and location<input name="place" required placeholder="Library atrium, Bristol"></label>
 <label class="k-field">Project notes<textarea name="notes" placeholder="Dimensions, daylight, timeline or budget"></textarea></label></form>
 <article class="k-card"><h2 class="k-title">Your brief</h2><p id="summary"></p><div class="k-row"><button class="k-button" id="mail">Open email draft</button><button class="k-button k-second" id="save">Download brief</button></div><p id="privacy">Your draft stays in this browser. Add the studio address in your email app before sending.</p></article></div></section>`
 const form=$('form'),key='spectraBrief'
 try{for(let [k,v] of Object.entries(JSON.parse(localStorage.getItem(key)||'{}')))form.elements.namedItem(k).value=v}catch{}
 function update(){
 const data=Object.fromEntries(new FormData(form))
 $('#summary').textContent=[data.place,data.notes,[data.name,data.email].filter(Boolean).join(', ')].filter(Boolean).join('\n\n')||'Your project details will appear here.'
 try{localStorage.setItem(key,JSON.stringify(data))}catch{$('#privacy').textContent='Storage is unavailable. Download a copy to keep your notes.'}
 }
 form.oninput=update;update()
 function ready(){if(!form.checkValidity()||![form.elements.name,form.elements.place].every(i=>i.value.trim())){notice('Add your name, a valid email and the building location to finish the brief.');return false}return true}
 $('#mail').onclick=()=>{if(ready())location.href='mailto:?subject=Light%20sculpture%20commission&body='+encodeURIComponent($('#summary').textContent)}
 $('#save').onclick=()=>{if(!ready())return;let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([$('#summary').textContent],{type:'text/plain'}));a.download='Spectra brief.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);news('Brief prepared for download.')}
}
routes(hash=>{
 clearInterval(timer);timer=null
 route=Object.hasOwn(works,hash)||['work','lab','process','commission'].includes(hash)?hash:'phase'
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+route)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 if(works[route])study(route)
 if(route==='lab')lab()
 if(route==='work')main.innerHTML=`<section class="room"><h1 class="k-title">Work</h1><p>We make light sculptures for buildings. Choose a piece to see it through the day.</p><div class="gallery">${Object.keys(works).map(id=>`<a href="#${id}">${preview(id)}${works[id][0]}</a>`).join('')}</div></section>`
 if(route==='process')main.innerHTML=`<div class="room story"><aside><h1 class="k-title">Process</h1><p>How we made Phase Shift for a west-facing atrium in Copenhagen.</p>${preview('phase')}</aside><div>${[
 ['Read the room','We tracked the sun from the upper walkway to the entrance. A strip of afternoon light crossed both levels. That gave us the height for the lowest glass fin.'],
 ['Test the glass','We hung coated glass samples in the window. A coating that reflected violet let amber light through onto the stone behind it. We turned each sample to check for glare at eye level.'],
 ['Build the wave','We cut and polished 47 fins, then fitted each one with a steel clamp. On a full-size test rig we adjusted the cable lengths until the wave read clearly from both floors.'],
 ['Tune it on site','After the riggers secured the ceiling rail, we hung the fins from the centre out. At dusk we aimed concealed lamps through the glass to carry the colour into the evening.']
 ].map(([title,p])=>`<section><h2 class="k-title">${title}</h2><p>${p}</p></section>`).join('')}<a class="k-button" href="#commission">Start a commission</a></div></div>`
 if(route==='commission')commission()
 paint();requestAnimationFrame(previews)
 return {title:main.querySelector('h1').textContent+' | Spectra',focus:main}
})
addEventListener('resize',()=>{paint();previews()})
