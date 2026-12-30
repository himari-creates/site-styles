const stories=[
['Bernard waters the ferns in order of height. He measures them again each Sunday.','A thin stream hits the saucer. He moves the smallest fern up a book.','“There,” he says. “Now you can see the trains.”'],
['Two cups on the table. Jo stirs both, then tips the sugar out of one with a spoon.','A key turns in the door. “I’ve given it up,” someone says.','Jo stirs the sugar back in. “So have I.”'],
['Every few seconds a book hits the floor. The cat has made it as far as Dickens.','There’s a long pause at the dictionary. It takes both front feet.','Downstairs, a broom handle taps the ceiling. The cat taps back.'],
['A paper lantern turns in the draught. Behind it, a little music box is running down.','The ballerina gets slower on every turn. She stops facing the wall.','Someone winds her up again. This time she gets a whole extra turn.'],
['Nina types a letter to the council about the noise. The keys stick on the word “quiet”.','She frees the Q with a teaspoon. The typewriter bell rings.','Through the wall, the piano plays the same note back.'],
['Someone is learning the piano. The same four notes, over and over.','On the fifth try, a spoon taps the right note on a pipe next door.','The pianist tries it. A little applause comes through the pipe.'],
['The washing machine has walked halfway across the kitchen on its spin cycle.','A shirt sleeve waves from the line. The machine makes a bid for the hall.','Two pairs of hands push it home. Someone puts a slipper under it.'],
['Two cats watch the lift numbers change across the courtyard. One purrs in low gear.','The lift stops on seven. Both heads turn towards the door.','A tin opens somewhere below. Both cats leave the window at speed.'],
['The lid of a saucepan is keeping time with the piano two doors down.','A wooden spoon comes down on the lid. For a moment the kitchen falls silent.','Then the peas boil over. There’s a word you don’t learn in cookery school.'],
['A television flickers through the last lap of a race recorded twenty years ago.','The crowd gets to its feet. A man on the sofa holds his breath.','He wins again. His granddaughter asks to see it one more time.'],
['Edith whistles out of the window. A blackbird on the aerial gives it straight back.','She tries a longer tune. The bird leaves out the difficult bit.','They settle on two notes. Neither of them will be the first to stop.']
]
const $=s=>document.querySelector(s),wheel=$('#wheel'),dial=$('#dial'),sound=$('#sound'),street=$('#street'),copy=$('#copy'),needle=$('#needle'),snow=$('#snow').getContext('2d'),quiet=matchMedia('(prefers-reduced-motion: reduce)')
let visits=0,flat=5,pos=5,target=5,origin=5,drag,frame,phase=0,reading,tuned=true,ac,master,noise,timer,beat=0,enabled=false
const clamp=n=>Math.min(10,Math.max(0,n))
const portrait=matchMedia('(max-aspect-ratio:11/10)'),interior=$('#interior'),back=$('#back'),object=$('#object'),sceneView=$('#scene')
let inside=false,zooming=false
for(let i=0;i<11;i++)for(let id of ['rooms','scale']){
 const b=document.createElement('button')
 b.setAttribute('aria-label','Flat '+(i+1))
 if(id==='scale')b.textContent=i+1
 b.onclick=e=>{if(!e.detail||!moved){if(id==='rooms'&&flat===i&&tuned)zoom();else go(i)}}
 $('#'+id).append(b)
}
let dialWidth,dialHeight
function measure(){
 dialWidth=dial.clientWidth;dialHeight=dial.clientHeight
 draw()
 if(inside)renderRoom()
}
function draw(){
 const x=(pos+.5)/11
 needle.style.transform=portrait.matches?'translateY('+((.0711+.6952*(1-x))*dialHeight-1)+'px)':'translateX('+((.02+.96*x)*dialWidth-2)+'px)'
 wheel.style.setProperty('--rotation',((pos-5)*28)+'deg')
}
function linked(){
 if(flat===4&&changes[3])return 'The tune from Flat 4 comes through the plaster. Nina types three letters to a bar.'
 if(flat===5&&changes[4])return 'A D rings through the wall from Flat 5. The pianist holds both hands still.'
 if(flat===7&&changes[2])return 'A thud from Flat 3. Both cats are wide awake.'
 if(flat===7&&changes[6])return 'The washer next door has stopped. The cats can hear a tin being opened.'
 if(flat===8&&changes[5])return 'Four clean notes from Flat 6. The lid taps out all four.'
 if(flat===5&&changes[8])return 'A saucepan in Flat 9 plays the tune back. The pianist bows.'
 return ''
}
function read(){
 $('h2').textContent='Flat '+(flat+1)
 const l=linked()
 const echo=l?({4:'The music box in Flat 4 sets the pace. Nina’s Q sticks on the third beat. Push it.',5:changes[8]?'The saucepan in Flat 9 answers. Play the last note back.':'A D rings through the wall from Flat 5. Try it on the piano.',7:'Both cats are awake now. Open the tin before they start on the curtains.',8:'The lid is playing along with Flat 6. Lift it to answer.'})[flat]:''
 $('p').textContent=inside?(changes[flat]?results[flat]:echo||invitations[flat]):(phase===0&&(l||changes[flat])?l||results[flat]:stories[flat][phase])
 clearTimeout(reading)
 if(!inside)reading=setTimeout(()=>{if(tuned&&!zooming){phase=(phase+1)%3;read()}},8200)
}
function renderRoom(){
 sceneView.innerHTML=artwork(flat,changes[flat])
 object.setAttribute('aria-label',changes[flat]?'Reset Flat '+(flat+1):actions[flat])
 object.title=object.getAttribute('aria-label')
 // Bounds in the room's 1200 by 340 drawing coordinates.
 const [x,y,w,h]=[[610,156,250,175],[614,174,180,177],[610,218,changes[2]?275:170,changes[2]?220:127],[615,158,269,207],[600,189,288,147],[600,251,731,88],[600,201,248,252],[600,217,126,108],[600,149,250,189],[581,157,254,169],[590,164,247,188]][flat]
 const span=portrait.matches?398:1200
 object.style.width=Math.min(98,w*100/span)+'%'
 object.style.height=h*100/340+'%'
 object.style.left=(50+(x-600)*100/span)+'%'
 object.style.top=y*100/340+'%'
}
function zoom(){
 if(zooming||!tuned)return
 clearTimeout(reading)
  recordView('flat', inside, flat)
 const entering=!inside
 if(entering)renderRoom()
 inside=entering;zooming=false
 dial.classList.toggle('inside',inside)
 interior.hidden=!inside;back.hidden=!inside
 street.inert=inside
 $('#push').textContent=inside?'Push to play':'Push to enter'
 wheel.setAttribute('aria-label',$('#push').textContent)
 phase=0;copy.style.opacity=1;read()
 if(inside){object.classList.toggle('keys',keyboard);object.focus({preventScroll:true})}else wheel.focus({preventScroll:true})
}
back.onclick=zoom
object.onclick=()=>{
 if(moved||zooming||!tuned)return
 changes[flat]=!changes[flat];beat=0;renderRoom();read();play()
 if(enabled&&changes[flat])note([810,1300,145,1760,1175,587,88,2220,970,410,1380][flat],.66,.13,flat===2?'noise':'sine')
}
function settle(){
 if(inside){
   history.replaceState({view:'flat',id:target},'','#flat/'+(target+1))
   document.title='Flat '+(target+1)+' — '+siteTitle
 }
 tuning.value=target+1
 tuned=true;flat=target;if(!inside&&flat===7&&++visits%2===0)rooftop();phase=beat=0;copy.style.opacity=1;if(inside){renderRoom();interior.style.opacity=1;}$('#snow').style.opacity=0
 for(let id of ['rooms','scale'])Array.from($('#'+id).children).forEach((b,i)=>{b.setAttribute('aria-label','Flat '+(i+1));b.classList.toggle('active',i===flat);b.setAttribute('aria-pressed',i===flat)})
 $('#rooms').children[flat].setAttribute('aria-label','Enter Flat '+(flat+1))
 read();play()
}
function lose(){
 if(!tuned)return
 for(const a of [...needle.getAnimations(),...copy.getAnimations()])a.cancel()
 tuned=false;clearTimeout(reading);copy.style.opacity=0;if(inside)interior.style.opacity=.33
 document.querySelectorAll('.active').forEach(el=>el.classList.remove('active'))
 play()
}
let last=0
function hiss(t){
 if(quiet.matches||t-last<42)return
 last=t
 let d=snow.createImageData(600,170),a=new Uint32Array(d.data.buffer)
 for(let i=0;i<a.length;i++)a[i]=0xff000000+Math.floor(Math.random()*215)*0x010101
 snow.putImageData(d,0,0);$('#snow').style.opacity=.32
}
let prev=0
function travel(t){
 if(!prev)prev=t
 const elapsed=(t-prev)/1000
 const spring=1-needleResponse(elapsed)
 pos=target+(origin-target)*spring
 hiss(t)
 if(quiet.matches||elapsed>=.65){pos=target;draw();settle();return}
 draw();frame=requestAnimationFrame(travel)
}
function go(n){
 if(zooming)return
 target=clamp(Math.round(n));if(tuned&&flat===target)return
 cancelAnimationFrame(frame)
 if(inside){pos=target;draw();settle();return}
 lose();origin=pos;prev=0;frame=requestAnimationFrame(travel)
}
let keyboard=false,moved=false
// The metal rim tunes by displacement. Pressing the hub enters a room.
let grip=null
wheel.addEventListener('pointerdown',e=>{
 if(e.button||!e.isPrimary)return
 keyboard=moved=false
 object.classList.remove('keys')
 const b=wheel.getBoundingClientRect()
 grip={x:(e.clientX-b.left)/b.width,y:(e.clientY-b.top)/b.height,start:pos}
})
const tuning=adjust(wheel,'Tune to flat',(value,input)=>{
 if(!grip){
   if(input.isConnected&&value-1!==target)go(value-1)
   return
 }
 if(!moved)return
 cancelAnimationFrame(frame)
 lose()
 pos=grip.position
 draw()
 hiss(performance.now())
},{min:1,max:11,value:flat+1,at:(x,y)=>{
 const dx=x-grip.x,dy=y-grip.y
 if(Math.hypot(dx,dy)*wheel.clientWidth>=5)moved=true
 grip.position=clamp(grip.start+(dx-dy)/.27)
 return grip.position/10
}})
tuning.onchange=()=>{
 if(!grip)return
 grip=null
 if(moved)go(pos)
 else pressDial()
}
wheel.onpointercancel=()=>{grip=null;if(moved)go(pos)}
for(let el of [dial]){
 el.onpointerdown=e=>{
 keyboard=false;object.classList.remove('keys');if(e.button!==0||zooming)return
 moved=false;drag={x:e.clientX,y:e.clientY,start:pos,el,id:e.pointerId,step:dial.clientWidth*.96/11}

 }
 el.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId||drag.el!==el)return
 let dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!moved&&Math.hypot(dx,dy)<5)return
 moved=true;if(!el.hasPointerCapture(e.pointerId))el.setPointerCapture(e.pointerId);cancelAnimationFrame(frame);lose()
 pos=clamp(drag.start+(portrait.matches&&!inside?-dy/(dialHeight*.6952/11):dx/drag.step));draw();hiss(performance.now())
 }
 el.onpointerup=e=>{
 if(!drag)return
 if(moved)go(pos)

 drag=null
 }
 el.onpointercancel=()=>{if(drag&&moved)go(pos);drag=null}
 el.onwheel=e=>{e.preventDefault();if(performance.now()-(el.wheelTime||-500)>200){go(target+Math.sign(e.deltaY||e.deltaX));el.wheelTime=performance.now()}},{passive:false}
}
wheel.onwheel=dial.onwheel
function pressDial(){if(inside)object.click();else zoom()}
wheel.onclick=e=>{if(!e.detail)pressDial()}
window.addEventListener('pointerup',()=>drag=null)
window.onkeydown=e=>{keyboard=true;object.classList.add('keys')
 moved=false
 if(e.key==='Escape'&&inside)zoom()
 if((e.key==='Enter'||e.key===' ')&&[wheel,tuning].includes(document.activeElement)){e.preventDefault();pressDial();return}
 if(e.target===tuning)return
 let n={ArrowLeft:target-1,ArrowRight:target+1,ArrowUp:target+1,ArrowDown:target-1,Home:0,End:10}[e.key]
 if(n!==undefined){e.preventDefault();go(n)}
}
window.onresize=measure
function note(f,d,v,type='sine',end=f,delay=0){
 const t=ac.currentTime+delay,g=ac.createGain(),o=type==='noise'?ac.createBufferSource():ac.createOscillator()
 if(type==='noise'){
 o.buffer=noise;o.loop=true;let filter=ac.createBiquadFilter();filter.type='bandpass';filter.frequency.value=f;filter.Q.value=.9;o.connect(filter).connect(g)
 }else{o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(end,t+d);o.connect(g)}
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.009);g.gain.exponentialRampToValueAtTime(.0001,t+d)
 g.connect(master);o.start(t);o.stop(t+d+.02)
}
function play(){
 clearTimeout(timer)
 if(!enabled||document.hidden)return
 if(!tuned){note(2200,.32,.23,'noise');timer=setTimeout(play,100);return}
 let i=beat++,k=i%8,delay=420
 const noise=(f,d,v)=>note(f,d,v,'noise')
 if(flat===4&&changes[3]&&changes[4]&&i%2===0)note([523,659,784][(i/2)%3],.46,.08)
 if(flat===5&&changes[8]&&changes[5]&&k===3)note(970,.5,.09,'triangle',800,.5)
 if(changes[flat]){
 const tones=[[920,710,530],[1420,1414],[95,68],[1046,1318,1568,2093],[1175,587],[293.66,369.99,440,587.33],[81],[820,1210],[293,370,440,587],[523,659,784],[860,1140,1320]][flat]
 let f=tones[i%tones.length]
 note(f,.65,.12,flat===2||flat===6?'triangle':'sine',flat===10?f*1.2:f)
 timer=setTimeout(play,i%tones.length===tones.length-1?1450:320);return
 }
 if(flat===4&&changes[3]){note([523,659,784][i%3],.47,.11);noise(1760,.075,.32);timer=setTimeout(play,i%3===2?540:265);return}
 if(flat===5&&changes[4]&&k===0)note(1175,.7,.065)
 if(flat===7&&(changes[2]||changes[6])&&k===0)noise(370,.29,.45)
 if(flat===8&&changes[5]){note([587,740,880,1175][k%4],.31,.08,'triangle');timer=setTimeout(play,k%4===3?1220:480);return}
 if(flat===5&&changes[8]&&k===3)note(970,.5,.09,'triangle',800,.5)
 switch(flat){
 case 0:noise(1600,.65,.08);note(840+Math.random()*300,.14,.09,'sine',510);delay=230;break
 case 1:note(1420,.35,.077);note(2330,.27,.038);delay=k===4?1350:310;break
 case 2:noise(420,.33,.55);note(117,.23,.18,'sine',49);delay=740+Math.random()*1100;break
 case 3:note([1046,1318,1568,2093,1760,1568,1318,988][k],1.4,.085);delay=250+45*k;break
 case 4:noise(1700,.07,.43);note(235,.09,.09,'triangle',90);if(k===7)note(1175,1,.088);delay=k===7?990:95+Math.random()*160;break
 case 5:{let f=[293.66,369.99,440,554.37][k%4];note(f,1.6,.155);note(f*2,1,.047);note(f*3,.37,.025);note(f*.5,1.2,.04,'triangle');delay=k%4===3?1350:480;if(phase===1&&k%4===3)note(1174,.6,.07,'sine',1174,.72);break}
 case 6:noise(260,.7,.45);note(78,.45,.14,'triangle',51);delay=330;break
 case 7:note(48,.38,.095,'triangle',57);noise(230,.23,.3);delay=100;break
 case 8:noise(2100,.85,.08);note(730,.15,.051,'triangle',628);delay=220+Math.random()*320;break
 case 9:noise(860,1.4,.22);noise(1700,.85,.08);delay=540;break
 case 10:note(k%2?1110:798,.41,.067,'sine',k%2?780:1220);delay=k%2?1280:275
 }
 timer=setTimeout(play,delay)
}
sound.onclick=()=>{
 if(!ac){
 ac=new AudioContext();master=ac.createGain();master.connect(ac.destination)
 noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate)
 let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 }
 enabled=!enabled;ac.resume();master.gain.setTargetAtTime(enabled?.67:0,ac.currentTime,.012)
 sound.setAttribute('aria-checked',enabled);$('small').textContent=enabled?'On':'Off';play()
}
document.onvisibilitychange=()=>{if(ac){if(document.hidden)ac.suspend();else if(enabled)ac.resume()}play()}
measure();settle()

// The downstairs cats recognise the piano if you tune back to them twice.

function rooftop(){
 const cat=document.createElementNS('http://www.w3.org/2000/svg','svg')
 cat.setAttribute('viewBox','0 0 58 34')
 cat.innerHTML='<path fill="#180e08" d="M12 18Q3 19 2 6Q2 1 6 4Q6 16 16 13Q29 8 40 13L42 3L47 7L53 3L53 12L57 15L48 19L44 26L50 33H44L36 23H25L15 33H9L16 23Z"/><path fill="#ffe889" d="M48 11h3v2h-3z"/>'
 cat.style.cssText='position:absolute;width:4%;bottom:62.5%;left:0;pointer-events:none'
 street.append(cat)
 if(portrait.matches){cat.style.width='10%';cat.style.bottom='92%'}
 const anim=cat.animate(portrait.matches?[{left:'40%'},{left:quiet.matches?'40%':'56%'}]:quiet.matches?[{left:'67%'},{left:'67%'}]:[{transform:'translateX(1350%)'},{transform:'translateX(2170%)'}],{duration:5000,easing:'ease-in-out'})
 anim.onfinish=()=>cat.remove()
}
if(!quiet.matches&&!portrait.matches){
 needle.animate([{translate:'-12vw'},{translate:'.55vw',offset:.74},{translate:'0'}],{duration:1050,easing:'cubic-bezier(.25,.65,.35,1)'})
}

// Home starts a new visit. Back restores the scene it came from.
function readAddress(){
  const [view,number]=location.hash.slice(1).split('/')
  if(!['flat'].includes(view))return {}
  const count=11
  const id=Number(number)-1
  if(!Number.isInteger(id)||id<0||id>=count)return {}
  return {view,id}
}
if(!history.state && location.hash)history.replaceState(readAddress(),'')
let restoring=false
const siteTitle=document.title
function recordView(view, closing, id){
  document.title=closing ? siteTitle : ('Flat '+(flat+1))+' — '+siteTitle
  if(restoring)return
  const path=view+'/'+(id+1)
  history.pushState(closing ? {} : {view,id},'',closing ? location.href.split('#')[0] : '#'+path)
  window.scrollTo(0,0)
}
addEventListener('popstate',()=>{
  if(!history.state?.view)document.title=siteTitle
  function sync(){
    if(zooming || !tuned){setTimeout(sync,40);return}
    const {view,id}=history.state||readAddress()
    if(inside===Boolean(view))return
    restoring=true
    try{
      if(view){target=pos=flat=id;draw();settle()}
      zoom()
    }finally{restoring=false}
  }
  sync()
})

if(history.state?.view)dispatchEvent(new PopStateEvent('popstate'))
