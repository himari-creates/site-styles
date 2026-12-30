const $=s=>document.querySelector(s), main=$('main'), audio=$('audio')
function landscape(){
 const c=$('canvas'), g=c.getContext('2d')
 c.width=2800;c.height=860;g.scale(2,2)
 let seed=12
 const r=()=> (seed=seed*16807%2147483647)/2147483647
 function fill(f){g.fillStyle=f;g.fill()}
 function rect(f,...a){g.fillStyle=f;g.fillRect(...a)}
 function poly(f,...a){g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);fill(f)}
 function disk(f,x,y,s){g.beginPath();g.arc(x,y,s,0,7);fill(f)}
 function grad(a,...cs){cs.forEach((v,i)=>a.addColorStop(i/(cs.length-1),v));return a}
 function glow(x,y,s,col){disk(grad(g.createRadialGradient(x,y,0,x,y,s),col,'#ff9a1900'),x,y,s)}
 const ink='#21150f',gold='#ffca66'
 rect(grad(g.createLinearGradient(0,0,0,330),'#48281d','#a85726','#f9a139','#ffcd65'),0,0,1400,430)
 glow(951,250,335,'#ffdc74')
 for(let i=0;i<115;i++){
 let x=r()*1450,y=r()*249,w=40+r()*310
 poly(r()<.5?'#421c101c':'#ffdf841c',x-w,y,x-w*.35,y-r()*5,x,y-r()*10,x+w*.1,y-3,x+w,y+1,x,y+2)
 }
 disk('#fff2aa',938,256,56)
 for(let i=0;i<35;i++)rect('#f99b3444',840+r()*120,230+r()*69,140,r()*3)
 for(let k=0;k<3;k++){
 let a=[0,320]
 for(let x=0;x<=1410;x+=4)a.push(x,290+k*7-(Math.abs(x-935)/13+5)*(1.3+.44*Math.sin(x/51+k*2)+.24*Math.cos(x/14))-r()*4)
 poly(['#be692aac','#874021ad','#542416cc'][k],...a,1410,320)
 }
 rect(grad(g.createLinearGradient(0,300,0,430),'#dd8031','#61311d','#21140f'),0,300,1400,130)
 for(let i=0;i<3200;i++){
 let x=450+r()*950,y=r()*128
 rect(Math.abs(x-938)<r()*(80+y*.55)?'#ffe584bb':r()<.5?'#3e170fa6':'#ffa73d88',x,300+y,2+r()*48,.5+r()*2)
 }
 function boat(x,y,s){
 g.save();g.translate(x,y);g.scale(s,s)
 poly(ink,-31,0,29,-1,19,7,-20,7)
 rect(ink,1,-75,2,76);poly(ink,-24,-5,-1,-69,-1,-6);poly(ink,5,-56,23,-8,5,-7)
 for(let i=0;i<14;i++)rect('#432115aa',r()*17-15,9+r()*19,r()*20,1)
 g.restore()
 }
 boat(805,321,.72);boat(1007,304,.32)
 for(let [x,y,s] of [[829,126,1],[775,148,.62],[875,104,.56],[1294,106,.85],[1327,84,.5],[736,111,.41]]){
 g.save();g.translate(x,y);g.scale(s,s);g.rotate(-.19);g.beginPath();g.moveTo(-24,-6);g.quadraticCurveTo(-8,-7,0,0);g.quadraticCurveTo(9,-11,25,-9);g.quadraticCurveTo(7,-5,0,6);g.quadraticCurveTo(-10,-3,-24,-6);fill(ink);g.restore()
 }
 g.save();g.translate(1156,0)
 poly('#ffe49055',0,98,-635,61,-635,207,0,106)
 poly('#ffdf7866',0,99,300,74,300,136,0,104)
 const wall=grad(g.createLinearGradient(-50,0,45,0),'#ffd374','#e19034','#864118','#3a2015','#24150e')
 poly(ink,-25,133,25,133,53,304,-55,304)
 poly(wall,-24,134,24,134,50,303,-52,303)
 for(let y of [162,231]){
 let w=24+(y-134)*.16
 poly('#511c0df2',-w,y,w,y,w+6,y+32,-w-6,y+32)
 poly('#b83d1199',-w,y,-w*.35,y,-w*.4,y+32,-w-6,y+32)
 }
 for(let y of [143,203,273]){rect(ink,-14,y,8,14);rect(gold,-13,y+1,3,10);rect(ink,14,y,6,14)}
 poly(ink,-39,124,39,124,26,139,-26,139)
 rect(ink,-24,84,48,39);rect('#ffdc60',-20,89,40,26)
 poly(ink,-32,86,0,62,32,86);rect(ink,-1,44,2,28);disk(ink,0,60,4)
 for(let i=-36;i<=36;i+=9)rect(ink,i,108,2,17)
 rect(ink,-38,107,76,2);rect(ink,-38,115,76,1)
 glow(0,101,95,'#ffbb22');glow(0,101,48,'#fffca4');disk('#ffffcf',0,101,10)
 for(let x of [-20,-10,10,19])rect('#4c2915',x,87,2,30)
 rect(ink,45,244,119,55);rect('#df923e',45,245,47,50)
 poly(ink,33,246,69,215,141,215,173,246);rect(ink,122,203,12,22)
 for(let i=0;i<4;i++)rect('#ffca56',61+i*28,256,9,13)
 g.restore()
 for(let i=0;i<59;i++){
 let x=1300+r()*140,y=287-(x-1300)*.36,h=28+r()*75
 rect(ink,x,y-h*.7,2,h*.7+28)
 for(let j=1;j<16;j++)poly(ink,x,y-h+j*h/18-9,x-j*(.6+r()*.85),y-h+j*h/16+10,x+j*(.6+r()*.85),y-h+j*h/16+10)
 }
 for(let i=0;i<3;i++){
 let a=[885,430]
 for(let x=890;x<1410;x+=5)a.push(x,413-Math.min(145,(x-890)*.49)+i*26+12*Math.sin(x/29+i)+r()*11)
 poly(['#331b10','#23140d','#140f0b'][i],...a,1410,430)
 for(let j=0;j<90;j++){
 let n=2+2*Math.floor(r()*101),x=a[n],y=a[n+1]
 poly('#f092332b',x,y,x+22,y-4,x+5,y+1,x-8,y+10)
 }
 }
 rect(grad(g.createLinearGradient(210,0,925,0),'#160f0c','#23150ffb','#30190fdf','#34180966','#32170800'),0,0,940,430)
 rect(grad(g.createLinearGradient(0,345,0,430),'#160e0900','#160e09'),0,345,1400,85)
 let pixels=g.getImageData(0,0,2800,860),p=pixels.data
 for(let i=0;i<p.length;i+=4){let v=(r()-.5)*18;p[i]+=v;p[i+1]+=v;p[i+2]+=v}
 g.putImageData(pixels,0,0)
}
const shows=[
['Night Ferry','Nina Cole','Ambient synths for the crossing home.',3],
['First Light','Tom Bell','Gentle guitar and a view from the lantern room.',0],
['Morning Tide','Maya Ellis','Bright records and news from the market.',2],
['Salt Air','Leo Park','Bossa nova and samba from the pier café.',0],
['Low Tide','Jess Lane','A lunchtime mix of jazz and dusty beats.',1],
['Coast Road','Ellis Reed','Surf guitar and garage bands along the coast.',2],
['Harbour Lights','Jo Rivers','Slow grooves and dedications from the neighbourhood.',1],
['After Hours','Kit Shah','Long, quiet electronic pieces to end the day.',3],
['Boat Club','Sam Wu','Local guitar bands recorded in the old boathouse.',2],
['Driftwood','Alba Cruz','Brazilian guitar records from Alba’s family collection.',0],
['Tape Deck','Rae Moss','Bedroom beats and old keyboard loops.',1],
['Soundings','Ben Lowe','Ambient electronics inspired by the shipping forecast.',3]]
const hours=[0,6,8,10,12,14,17,20,22,24], days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const now=()=>new Date(), day=()=>now().getDay(), slot=()=>hours.findLastIndex(h=>h<=now().getHours())
const show=(d,i)=>shows[[0,1,2,[3,9,3,8,9,3,10][d],4,[8,5,10,5,8,5,9][d],6,[11,10,8,9,10,8,11][d],7][i]]
const time=h=>(h%12||12)+(h%24<12?'am':'pm'), span=i=>time(hours[i])+' – '+time(hours[i+1])
const heading=t=>'<h2 class="k-title">'+t+'</h2>'
function meter(){
 let marks='',nums=['20','10','7','5','3','1','0','1','2','3']
 for(let i=0;i<=45;i++){
 let a=(i-22.5)*2*Math.PI/180,x=l=>100+Math.sin(a)*l,y=l=>112-Math.cos(a)*l,color=i>=30?'#ac290e':'#2c1a0c'
 marks+='<path stroke="'+color+'" stroke-width="'+(i%5?.8:1.7)+'" d="M'+x(85)+' '+y(85)+'L'+x(i%5?89:94)+' '+y(i%5?89:94)+'"/>'
 if(!(i%5))marks+='<text x="'+x(102)+'" y="'+(y(102)+4)+'" fill="'+color+'">'+nums[i/5]+'</text>'
 }
 return '<div class="bezel"><svg viewBox="0 0 200 94" aria-hidden="true"><path d="M40 52 A85 85 0 0 1 160 52" fill="none" stroke="#43210e"/><path d="M122 30 A85 85 0 0 1 160 52" fill="none" stroke="#ac290e" stroke-width="4"/>'+marks+'<text x="100" y="65" font-size="17">VU</text><path class="needle" stroke="#291109" stroke-width="1.8" d="M100 112V16"/><path d="M74 96 Q100 72 126 96" fill="#251a12"/></svg></div>'
}
function player(){
 return '<div class="deck"><button class="k-button play"></button><div class="volume"><button class="k-link" data-object aria-label="Mute" id="mute"></button><div class="rim"><div class="knurl"><div class="turned"><i></i></div></div></div></div><div class="speaker"></div><div class="meters">'+meter()+meter()+'</div></div>'
}
audio.volume=.7
let clip=-1, page='',stamp='',savedVolume=.7
function refresh(){
 const playing=!audio.paused
 document.body.classList.toggle('playing',playing)
 $('.play').innerHTML='<i class="'+(playing?'pause':'triangle')+'"></i>'+(playing?'Pause':clip<0?'Listen live':'Resume')
 document.querySelectorAll('[data-clip]').forEach(b=>b.textContent=+b.dataset.clip===clip&&playing?'Pause':'Play excerpt')
 $('#mute').ariaLabel=audio.volume?'Mute':'Unmute'
 $('#mute').innerHTML='<svg viewBox="0 0 32 32" width="32" height="32"><path fill="currentColor" d="M3 11H9L16 5V27L9 21H3Z"/><path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="'+(audio.volume?'M20 11Q25 16 20 21M24 7Q33 16 24 25':'M21 12L29 20M21 20L29 12')+'"/></svg>'
}
function toggle(n){
 if(n===-1&&clip===-1&&audio.paused&&audio.currentTime===0)audio.currentTime=show(day(),slot())[3]*30
 if(n!==clip){clip=n;audio.currentTime=n<0?show(day(),slot())[3]*30:n*30}
 else if(!audio.paused){audio.pause();return}
 audio.loop=n<0
 if(n<0)news('Playing the offline station preview')
 audio.play().catch(error=>{if(error.name==='NotAllowedError')news('Press play to allow audio in this browser');else if(error.name!=='AbortError')notice('The audio could not play. Check that radio.mp3 is beside this page.')})
}
audio.onplay=audio.onpause=refresh
audio.onended=()=>{if(clip>=0)audio.currentTime=clip*30}
audio.ontimeupdate=()=>{if(clip>=0&&audio.currentTime>=(clip+1)*30-.15){audio.pause();audio.currentTime=clip*30}}
function wire(){
 $('.play').onclick=()=>toggle(clip)
 let range=adjust($('.knurl'),'Volume',v=>{
 audio.volume=v/100
 $('.turned i').style.transform='rotate('+(v*2.7-135)+'deg)'
 refresh()
 },{value:Math.round(audio.volume*100),at:(x,y)=>.5+Math.atan2(x-.5,.5-y)/(Math.PI*1.5)})
 $('#mute').onclick=()=>{if(audio.volume){savedVolume=audio.volume;range.value=0}else range.value=savedVolume*100;range.oninput()}
}
setInterval(()=>{if(!Kit.still&&!audio.paused)document.querySelectorAll('.needle').forEach((el,i)=>el.style.transform='rotate('+(-40+(levels.charCodeAt(Math.floor(audio.currentTime*10)*2+i)||0)*Math.sqrt(audio.volume))+'deg)')},100)
function entries(d,start=0,end=9){
 let html=''
 for(let i=start;i<end;i++){
 let [name,host,note]=show(d,i)
 html+='<article><time>'+span(i)+'</time><div><h3 class="k-title">'+name+'</h3>with '+host+'</div><p>'+note+'</p>'+(d===day()&&i===slot()?'<a class="k-button" href="#">On air</a>':'')+'</article>'
 }
 return '<div class="entries">'+html+'</div>'
}
function home(){
 let i=slot(),[name,host]=show(day(),i)
 return '<section class="k-card dial"><div class="scene"><canvas aria-label="The Kite Radio lighthouse at sunset"></canvas></div><div class="readout dial-ink"><div class="status"><i class="lamp lit"></i>On air now</div>'+heading(name)+'<div class="host">with '+host+'</div><div class="time">'+span(i)+'</div></div><div class="scale"><b>FM</b><div class="band">'+Array.from({length:11},(_,i)=>'<span>'+(88+i*2)+'</span>').join('')+'<i class="pointer"></i></div><b>MHz</b></div></section>'+player()+'<section class="next"><div class="pair">'+heading(i===8?'Tomorrow morning':'Up next today')+'<a class="k-button k-second" href="#schedule">Full schedule</a></div>'+ (i===8?entries((day()+1)%7,0,3):entries(day(),i+1,Math.min(i+4,9)))+'</section>'
}
function choice(name,labels,n){return '<fieldset class="k-choice" aria-label="'+name+'"><div>'+labels.map((label,i)=>'<label><input type="radio" name="'+name+'" value="'+i+'" '+(i===n?'checked':'')+'>'+label+'</label>').join('')+'</div></fieldset>'}
function schedule(){
 let n=+location.hash.split('/')[1]||0
 if(n<0||n>6||!Number.isInteger(n))n=0
 return heading('Schedule')+choice('Day',Array.from({length:7},(_,i)=>i?days[(day()+i)%7]:'Today'),n)+entries((day()+n)%7)
}
const archive=[9,10,5,0]
function library(){
 return '<div class="pair">'+heading('Archive')+'<label class="k-field"><input type="search" aria-label="Search archive" placeholder="Search shows, hosts or sounds"></label></div><p>Thirty-second excerpts from the lighthouse studio.</p><div class="records">'+archive.map((id,i)=>{
 let [name,host,note]=shows[id],date=now();date.setDate(date.getDate()-((day()-[1,2,5,4][i]+7)%7||7))
 return '<article class="k-card"><div>'+date.toLocaleDateString('en-GB',{day:'numeric',month:'long'})+'</div><h3 class="k-title">'+name+'</h3>with '+host+'<p>'+note+'</p><button class="k-button k-second" data-clip="'+i+'">Play excerpt</button></article>'
 }).join('')+'</div><p hidden id="empty">No recordings found. Try a presenter’s first name.</p>'
}
function field(label,name,multi=false){return '<label class="k-field">'+label+(multi?'<textarea maxlength="700" name="'+name+'"></textarea>':'<input maxlength="100" name="'+name+'">')+'</label>'}
function letter(pitch){
 return '<div class="letters"><section class="k-stack">'+heading(pitch?'Make a show':'Message the studio')+(pitch?'<p>Anyone in the neighbourhood can host a show. Start with a five-minute pilot on your phone.</p>'+[['Choose a subject','Pick one thing you can return to each week. Try interviews with night workers or a tour of local rehearsal rooms.'],['Record a pilot','Find a quiet spot. Introduce yourself, tell one story and sign off. Ask guests before recording. Use music you have permission to broadcast.'],['Send your idea','Tell us how often you can host. Attach your pilot in your email app. A volunteer producer will help you plan your first session at the lighthouse.']].map(([t,p])=>'<details class="k-fold"><summary>'+t+'</summary><p>'+p+'</p></details>').join(''):'<p>Broadcasting from the old lighthouse, Kite Radio is run by neighbours. Send a note to '+show(day(),slot())[1]+' or ask for a record on air.</p><div class="speaker"></div>')+'</section><form class="k-stack k-card">'+(pitch?field('Show title','title'):choice('Type',['Message','Song request'],0)+'<div id="song" hidden>'+field('Song and artist','song')+'</div>')+field('Your name','sender')+field(pitch?'What would we hear?':'Message or dedication','message',true)+'<p>Drafts stay in this browser. Replace the example studio address in your email app before sending.</p><button class="k-button">Open email draft</button></form></div>'
}
function bindForm(){
 const form=$('form'),key='kite-'+page
 const update=()=>{if($('#song'))$('#song').hidden=form.elements.Type.value!=='1'}
 for(let el of form.elements)if(el.name){
 let value=localStorage.getItem(key+el.name)
 if(value!==null){if(el.type==='radio')el.checked=value===el.value;else el.value=value}
 el.oninput=()=>{localStorage.setItem(key+el.name,el.value);update()}
 }
 update()
 form.onsubmit=e=>{
 e.preventDefault()
 let v=Object.fromEntries(new FormData(form)),song=v.Type==='1',pitch=page==='make'
 if(!v.sender.trim()||(song?!v.song.trim():!v.message.trim())||(pitch&&!v.title.trim()))return notice('Please add your name and '+(song?'a song and artist.':pitch?'your title and show idea.':'a message.'))
 location.href='mailto:studio@kiteradio.example?subject='+encodeURIComponent(pitch?v.title:song?'Song request':'Studio message')+'&body='+encodeURIComponent((song?v.song+'\n':'')+v.message+'\n'+v.sender)
 }
}
const go=routes(hash=>{
 page=hash.split('/')[0]
 if(!['schedule','archive','make','studio'].includes(page))page=''
 if(page!=='archive'&&clip>=0){audio.pause();clip=-1;audio.currentTime=0}
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 main.innerHTML=page?'<section class="inside">'+(page==='schedule'?schedule():page==='archive'?library():letter(page==='make'))+'</section>'+player():home()
 if(!page)landscape()
 wire()
 if(page==='schedule')$('.k-choice').onchange=e=>{go('schedule/'+e.target.value);$('.k-choice input:checked').focus({preventScroll:true})}
 if(page==='archive'){
 $('input[type=search]').oninput=e=>{document.querySelectorAll('.records article').forEach(a=>a.hidden=!a.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase()));$('#empty').hidden=!!$('.records article:not([hidden])')}
 document.querySelectorAll('[data-clip]').forEach(b=>b.onclick=()=>toggle(+b.dataset.clip))
 }
 if($('form'))bindForm()
 stamp=day()+'-'+slot()
 return {title:page?$('h2').textContent+' | Kite Radio':'Kite Radio',focus:$('h2')}
})
setInterval(()=>{if(stamp!==day()+'-'+slot()&&(!page||page==='schedule'))go(location.hash.slice(1))},15000)
