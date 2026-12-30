const $=s=>document.querySelector(s),world=$('#world'),page=$('#page'),scene=$('#scenery'),words=$('#words'),cast=$('#cast')
let phone,W,H,U,state='home',visitor,sketch,quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
try{visitor=localStorage.underbed?.startsWith('data:image/png;base64,')?localStorage.underbed:null}catch{}
const names={blue:'Munch',red:'Blink',green:'Snork',guest:'My monster'}
const shapes={blue:[530,460,[194,166,67],[325,157,71]],red:[400,460,[189,182,117]],green:[470,410,[99,79,51],[211,62,54]],guest:[400,360]}
function node(tag,parent,cl='',html=''){let e=document.createElement(tag);e.className=cl;e.innerHTML=html;parent.append(e);return e}
function px(n){return n*U+'px'}
function place(e,a,b,w,r=0){Object.assign(e.style,{left:px(a),top:px(b),width:px(w)});e.style.setProperty('--r',r+'deg');return e}
function obj(parent,html,box,cl='',fn){let e=place(node(fn?'button':'div',parent,'obj '+cl,html),...box);if(fn)e.onclick=fn;return e}
function pic(n,box,fn,label,cl=''){let e=obj(fn?words:scene,'<img alt="" src="'+n+'.webp">',box,n+' '+cl,fn);if(!fn&&!['bed','floor','fringe'].includes(n))e.classList.add('little');if(label)e.setAttribute('aria-label',label);return e}
function label(t,box,size,colour='ink',fn,cl='name'){let e=obj(words,t,box,cl+' wax pressed',fn);e.style.fontSize=px(size);e.style.color='var(--'+colour+')';return e}
function makeCast(){
cast.replaceChildren()
for(let n of Object.keys(names)){if(n=='guest'&&!visitor)continue
let [w,h,...eyes]=shapes[n],e=node('button',cast,'creature','<span class="face"><img alt="" src="'+(n=='guest'?visitor:n+'.webp')+'"></span>');e.id=n;e.setAttribute('aria-label',names[n]);e.onclick=()=>go(n=='guest'?'draw':n)
for(let [a,b,d] of eyes){let eye=node('img',e.firstChild,'eye');eye.alt='';eye.src='pupil.webp';Object.assign(eye.style,{width:d/w*100+'%',left:(a-d/2)/w*100+'%',top:(b-d/2)/h*100+'%'})}
}}
function move(n,a,b,w,rot=0,show=true){let e=$('#'+n);if(!e)return;e.style.transform='translate('+px(a)+','+px(b)+') scale('+w*U/100+') rotate('+rot+'deg)';e.style.opacity=+show;e.disabled=state!='home';e.inert=e.disabled}
addEventListener('pointermove',ev=>{if(quiet)return;document.querySelectorAll('.eye').forEach(e=>{let rect=e.parentElement.getBoundingClientRect(),a=ev.clientX-rect.left-rect.width/2,b=ev.clientY-rect.top-rect.height*.35,t=Math.max(130,Math.hypot(a,b));e.style.translate=a/t*24+'% '+b/t*24+'%'})})
const glyphs={U:'M5 4L7 69Q8 105 40 94Q63 87 61 57L60 3',N:'M6 96L4 4 62 96 60 3',D:'M6 97L5 4Q61 -4 64 44T6 97',E:'M62 4L6 5 7 95 63 94M7 51L51 49',R:'M5 96L6 4Q62 -4 59 28Q58 51 9 54L65 98',M:'M4 97L7 5 39 56 67 4 72 94',Y:'M3 6L33 49 63 2M33 49L35 96',B:'M6 98L5 4Q57 -5 55 24Q57 43 10 47Q63 41 63 72Q63 97 6 98'}
function title(){
let html='<svg aria-hidden="true" viewBox="-5 -15 515 276"><defs><filter id="toothy" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".31" numOctaves="3" result="paper"/><feDisplacementMap in="SourceGraphic" in2="paper" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter></defs><g filter="url(#toothy)">' 
;[...'UNDERMYBED'].forEach((ch,i)=>{let a=[7,104,205,307,405,1,100,220,315,411][i],b=[16,11,8,3,0,142,139,131,129,122][i];html+='<g transform="translate('+a+' '+b+') rotate('+[-4,1,-2,2,4,-5,-4,2,-3,0][i]+')" stroke="'+(i>=7?'var(--red)':'currentColor')+'" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="'+glyphs[ch]+'" stroke-width="18"/><path d="'+glyphs[ch]+'" stroke-width="13" transform="translate(4 2) skewX(-2)"/></g>'})
place(node('h1',words,'obj wax','Under my bed'+html+'</g></svg>'),...(phone?[20,27,226,-5]:[60,34,519,-4]))
}
function home(){
let m=phone
pic('bed',m?[222,-12,430,5]:[542,-47,752,1])
pic('bulb',m?[314,129,62]:[1280,-19,122],()=>go('night'),'Lights out','lamp')
title()
label('Lights out',m?[274,229,114,7]:[1255,190,174,6],m?22:33,'ink',()=>go('night'))
let by=place(node('a',words,'obj byline pressed wax','A field guide by Sam, 6'),...(m?[24,161,235,-5]:[98,327,410,-5]));by.href='grown.html';by.style.fontSize=px(m?20:33)
pic('spider',m?[277,129,41]:[914,178,108],e=>{let b=e.currentTarget;b.classList.toggle('drop');b.setAttribute('aria-label',b.classList.contains('drop')?'Send Pip back up':'Wake Pip')},'Wake Pip')
let boxes=m?[[0,226,221],[193,346,190],[4,543,224]]:[[8,395,531],[510,319,401],[941,397,473]]
if(visitor)boxes=m?[[0,212,199],[202,304,175],[0,522,205],[204,543,172]]:[[0,420,436],[411,353,339],[740,402,385],[1090,360,330]]
boxes.forEach(([a,b,w],i)=>{let n=Object.keys(names)[i];pic('floor',[a-8,b+w*shapes[n][1]/shapes[n][0]-w*.12,w+12,-2],null,null,'graphite');move(n,a,b,w)})
let labs=m?[[55,451,97,6],[251,583,95,-5],[94,757,99,-7]]:[[193,838,160,4],[660,791,147,-6],[1084,328,151,6]]
if(visitor)labs=m?[[29,413,90,5],[240,505,85,-6],[29,707,90,-6],[209,715,150,4]]:[[100,781,153,5],[502,759,130,-6],[837,763,160,-5],[1102,681,260,5]]
labs.forEach((box,i)=>{let n=Object.keys(names)[i];label(names[n],box,m?30:46,'ink',()=>go(n=='guest'?'draw':n))})
pic('crayon',m?[240,visitor?800:709,151,-29]:[1194,801,269,-17],()=>go('draw'),'Draw one')
label('Draw one',m?[208,visitor?758:657,151,-10]:[957,818,217,-8],m?31:47,'purple',()=>go('draw'))
for(let box of m?[[177,183,35,12],[24,489,26,-9],[335,263,27,5]]:[[32,324,45,-14],[503,323,48,14],[857,333,40,-12],[1382,510,35,9]])pic('star',box)
}
function layout(){let a=world.clientWidth,b=world.clientHeight;phone=a/b<.8;W=phone?390:1440;H=phone?844:900;U=Math.min(a/W,b/H);page.style.setProperty('--stretch',Math.min(1.18,a/(W*U)));page.style.width=px(W);page.style.height=px(H);page.style.setProperty('--u',U+'px');render()}
function render(){page.dataset.room=state;$('.pigment')?.remove();scene.style.zIndex='';scene.replaceChildren();words.replaceChildren();if(state=='home')home();else inner()}

const roomTitle=document.title
let token=0
function go(next){
 if(next===state)return
 sceneHistory(next==='home'?null:next)
 token++
 const was=state,keyboard=document.activeElement.matches(':focus-visible')
 document.title=next==='home'?roomTitle:(names[next]|| (next==='night'?'Lights out':'Draw one'))+' | Under my bed'
 if(was=='draw')sketch=null;state=next;world.classList.toggle('soot',state=='night')
 if(next=='home'&&visitor&&!$('#guest')){makeGuest()}
 render()
 if(keyboard)(next=='home'?$('#'+was+':enabled')||words.querySelector('button'):words.querySelector('button'))?.focus({preventScroll:true})
}
addEventListener('keydown',e=>{if(e.key=='Escape'&&state!='home')go('home')})
function inner(){
 let m=phone
 for(let n of Object.keys(names)){
 if(n==state)continue
 if(state=='night'){move(n,...(m?{blue:[-18,252,240],red:[188,410,200],green:[-8,609,211],guest:[240,645,130]}:{blue:[-18,346,550],red:[515,231,438],green:[963,407,465],guest:[1070,103,280]})[n])}
 else if(state=='draw'&&n=='green')move(n,...(m?[-18,681,218,-9]:[1000,657,502,-9]))
 else move(n,n=='blue'?-680:W+70,n=='red'?-350:H*.5,500,0,false)
 }
 node('button',words,'room-tag','Back to my room').onclick=()=>go('home')
 $('.room-tag').setAttribute('data-home','')
 ;({blue:laundry,red:stars,green:sneeze,night:dark,draw:draw})[state]()
}
function note(t,box,s=32){
 let e=label(t,box,s,'ink',null,'note')
 e.style.setProperty('--caption',px(s))
 return e
}
function room(rail,shadows,things){
 pic('fringe',rail)
 for(let box of shadows)pic('floor',box,null,null,'graphite')
 for(let [name,box] of things)pic(name,box)
}
function head(t,box,s,col){let h=label(t,box,s,col);h.role='heading';h.setAttribute('aria-level','2');return h}
function status(t,box,s){let e=note(t,box,s);e.setAttribute('aria-live','polite');return e}
function bounce(n){let e=$('#'+n);e.classList.add('chew');setTimeout(()=>e.classList.remove('chew'),650)}
function laundry(){
 let m=phone
 if(m)room([212,-10,209,-4],[[-14,721,391,-2],[209,794,208,1]],[['slipper',[234,752,145,8]]])
 else room([839,-74,660,-4],[[-90,767,941,-6],[803,792,712,1]],[['slipper',[1060,705,318,-7]]])
 move('blue',...(m?[-16,420,418,-3]:[-95,158,893,-5]))
 head('Munch',m?[157,55,190,-6]:[268,19,395,-7],m?60:108,'blue')
 note('Eats <span class="scar">feet</span> <em>socks.</em> I counted my toes.',m?[28,118,348,-3]:[649,102,772,2],m?25:46)
 obj(scene,'<svg viewBox="0 0 800 120"><path d="M-4 11Q408 158 810 23" fill="none" stroke="#463121" stroke-width="8"/></svg>',m?[-4,169,405,-4]:[645,164,820,3],'wax')
 let info=status('Give him the one he asks for.',m?[27,317,353,-3]:[808,490,625,-4],m?25:43)
 let ask=label('',m?[66,357,311,2]:[805,591,614,4],m?35:62,'blue')
 let colours=['yellow','pink','blue','green'],hues=[0,271,173,86],queue=[2,0,3,1],step=0
 function prompt(){ask.textContent=step==4?'“Toes are safe.”':'“'+['Yellow','Pink','Blue','Green'][queue[step]]+', please.”'}
 prompt()
 colours.forEach((colour,i)=>{
 let a=m?10+94*i:685+189*i,b=(m?194:213)+[0,17,21,8][i]*(m?.5:1)
 let sock=pic('sock',[a,b,m?79:169,[-10,9,-13,10][i]],async()=>{
 if(queue[step]!==i){info.textContent='That’s '+colour+'. He can wait.';return}
 sock.disabled=true;let target=$('#blue').getBoundingClientRect(),rect=sock.getBoundingClientRect()
 sock.style.animation='none'
 let fly=sock.animate([{translate:'0 0'},{translate:(target.left+target.width*.48-rect.left-rect.width/2)/parseFloat(page.style.getPropertyValue('--stretch'))+'px '+(target.top+target.height*.65-rect.top-rect.height/2)+'px',scale:.24,rotate:'70deg',opacity:0}],{duration:quiet?0:495,fill:'forwards'})
 await fly.finished;if(state!='blue')return;bounce('blue');step++;prompt();info.textContent=['','He eats the heel first.','He says stripes taste hot.','Last one. Mind your fingers.','Four socks. Still ten toes.'][step]
 if(step==4)label('Hang more socks',m?[62,259,270,3]:[860,321,460,-6],m?31:48,'purple',render)
 },colour+' sock')
 sock.style.filter='hue-rotate('+hues[i]+'deg)';sock.style.animationDelay=-i*.9+'s';pic('peg',[a+(m?45:96),b-(m?13:25),m?19:40,6])
 })
}
function stars(){
 let m=phone
 if(m)room([211,-17,212,-5],[[27,582,334,2],[-16,805,216,0]],[['brick',[-7,767,92,-8]],['marble',[326,768,43,0]]])
 else room([929,-44,592,-3],[[345,765,803,-2],[1053,807,467,1]],[['brick',[1224,728,200,5]],['marble',[1125,775,83,-8]]])
 move('red',...(m?[31,311,268]:[440,193,560]))
 head('Blink',m?[155,55,184,-3]:[578,12,335,-4],m?66:107,'red')
 note('One eye. Wins every staring contest.',m?[15,115,364,-3]:[372,117,810,-2],m?24:43)
 let coords=m?[[11,259],[86,176],[207,171],[296,256],[302,393]]:[[90,376],[287,173],[941,175],[1155,349],[1032,565]]
 let seq=[0,3],idx=0,running=false,ready=false,stars=[],session=token
 let info=status('Watch the stars. Tap them back in order.',m?[23,648,345,-2]:[50,626,373,-5],m?25:40)
 let start=label('Show me',m?[80,735,235,4]:[87,767,330,4],m?42:55,'purple',play)
 async function play(){if(running)return;running=true;ready=false;idx=0;start.disabled=true;start.textContent='Look…';info.textContent='Blink says';await new Promise(r=>setTimeout(r,350))
 for(let i of seq){if(session!=token)return;info.textContent+=' '+(i+1);stars[i].classList.add('lit');await new Promise(r=>setTimeout(r,610));stars[i].classList.remove('lit');await new Promise(r=>setTimeout(r,190))}
 info.textContent='Your turn.';running=false;ready=true;start.disabled=false;start.textContent='Show again'}
 coords.forEach(([a,b],i)=>{let e=pic('star',[a,b,m?78:191,[-10,10,-6,11,-8][i]],()=>{
 if(!ready){if(!running)play();return}
 if(seq[idx]!=i){info.textContent='Nearly. Try from the first star.';idx=0;return}
 e.classList.add('lit');setTimeout(()=>e.classList.remove('lit'),310);idx++
 info.textContent='You tapped '+seq.slice(0,idx).map(n=>n+1).join('  ')
 if(idx==seq.length){bounce('red');ready=false;info.textContent=seq.length==6?'Six! Blink shut his eye. You win.':'Right! One more star?';start.textContent=seq.length==6?'Play again':'Next round';if(seq.length==6)seq=[2,1];else seq.push([1,4,2,0][seq.length-2])}
 },'Star '+(i+1));node('b',e,'',i+1);stars.push(e)})
}
function sneeze(){
 let m=phone
 if(m)room([195,-13,250,-5],[[-47,552,255,0],[91,781,439,4]],[['biscuit',[5,523,99,-14]]])
 else room([826,-18,718,1],[[500,814,965,1],[-81,799,635,-4]],[['biscuit',[138,727,234,-8]]])
 move('green',...(m?[64,547,432,-6]:[628,217,905,-4]))
 head('Snork',m?[130,63,230,5]:[269,28,405,6],m?64:117,'leaf')
 note('Allergik to dust.<br><em>Correction. Just the fluffy bits.</em>',m?[22,132,361,-3]:[74,183,667,-5],m?26:47)
 let info=status('Catch all seven before he sneezes.',m?[20,219,366,2]:[76,345,656,2],m?24:42)
 let coords=m?[[23,287],[156,274],[281,323],[101,379],[221,421],[8,452],[315,495]]:[[57,512],[317,430],[518,555],[195,593],[437,740],[18,755],[666,31]]
 let count=0
 coords.forEach(([a,b],i)=>{let d=pic('dust',[a,b,(m?81:148)*[1,.81,1.12,.93,1.05,.72,.97][i],i%2?12:-13],()=>{
 d.disabled=true;d.animate([{scale:1},{scale:0,translate:'0 -50%',opacity:0}],{duration:quiet?0:340,fill:'forwards'})
 count++;info.textContent=['','Six left.','Five. One is hiding.','Four. His nose is making a noise.','Three.','Two. Hurry up.','One. Aaaaa…','…thank you.'][count]
 if(count==7){bounce('green');label('Stir up the dust',m?[57,327,288,-5]:[126,543,493,-7],m?33:53,'leaf',render);pic('star',m?[158,422,77]:[274,662,128])}
 },'Dust bunny '+(i+1));d.style.animationDelay=-.41*i+'s'})
}
function makeGuest(){
 let e=node('button',cast,'creature','<span class="face"><img alt="" src="'+visitor+'"></span>');e.id='guest';e.setAttribute('aria-label','My monster');e.onclick=()=>go('draw');move('guest',W,H,180,0,false);e.offsetWidth
}
function pad(box,height,label,layer=words){
 let c=place(node('canvas',layer,'obj'),...box)
 c.width=1200;c.height=Math.round(1200*height/box[2]);c.style.height=px(height);c.tabIndex=0;c.setAttribute('aria-label',label);return c
}
function pen(c,begin,line,end){
 let x=600,y=c.height/2,drawing=false
 function point(e){let r=c.getBoundingClientRect();return [(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]}
 c.onpointerdown=e=>{if(e.button!==0)return;c.setPointerCapture(e.pointerId);drawing=true;[x,y]=point(e);begin();line(x,y,x,y)}
 c.onpointermove=e=>{if(!drawing)return;let [a,b]=point(e);line(x,y,a,b);x=a;y=b}
 c.onlostpointercapture=()=>{drawing=false;end()}
 c.onkeydown=e=>{let dx={ArrowLeft:-1,ArrowRight:1},dy={ArrowUp:-1,ArrowDown:1}
 if(!(e.key in dx||e.key in dy||e.key==' '))return
 e.preventDefault();let a=Math.max(0,Math.min(c.width,x+(dx[e.key]||0)*24)),b=Math.max(0,Math.min(c.height,y+(dy[e.key]||0)*24));if(!e.shiftKey){if(!e.repeat)begin();line(x,y,a,b);end()}x=a;y=b}
}
function dark(){
 let m=phone
 let c=pad([0,0,W],H,'Scratch the wax with a pointer or direction keys',scene);c.style.pointerEvents='auto';c.style.zIndex=1
 scene.style.zIndex=1
 let ctx=c.getContext('2d');ctx.fillStyle='#191822';ctx.fillRect(0,0,1200,c.height)
 for(let i=0;i<120000;i++){ctx.fillStyle=Math.random()>.5?'#fff2e510':'#00000030';ctx.fillRect(Math.random()*1200,Math.random()*c.height,1.6,1.6)}
 let scale=1200/W
 // Only the grooves expose pigment. Keep the figures above the bright ground.
 let pigment=place(node('canvas',page,'obj wax pigment'),0,0,W)
 pigment.width=1200; pigment.height=c.height
 let ground=pigment.getContext('2d'), band=ground.createLinearGradient(0,0,1200,120)
 for(let i=0;i<=12;i++)band.addColorStop(i/12,'hsl('+i*60+' 91% 64%)')
 ground.lineCap='round';ground.strokeStyle=band;ground.lineWidth=m?92:44
 function erase(a,b,x,y,width){ctx.globalCompositeOperation='destination-out';ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(x,y);ctx.stroke()}
 for(let n of ['blue','red','green']){
 let [a,b,w]=m?{blue:[-18,252,240],red:[188,410,200],green:[-8,609,211]}[n]:{blue:[-18,346,550],red:[515,231,438],green:[963,407,465]}[n]
 for(let [i,j,d] of shapes[n].slice(2)){let x=(a+i*w/shapes[n][0])*scale,y=(b+j*w/shapes[n][0])*scale;erase(x,y,x+.1,y,d*w/shapes[n][0]*1.48*scale)}
 }
 function scratch(a,b,x,y){ground.beginPath();ground.moveTo(a,b);ground.lineTo(x+.1,y);ground.stroke();erase(a,b,x,y,m?99:48);ctx.globalCompositeOperation='source-over';for(let i=0;i<10;i++){let d=((i%2)?1:-1)*((m?40:21)+Math.random()*8);ctx.strokeStyle='hsl('+((x+y)*.3+i*32)+' 94% 68%)';ctx.lineWidth=1+Math.random()*3;ctx.beginPath();ctx.moveTo(a+d,b+d*.3);ctx.lineTo(x+d,y+d*.3);ctx.stroke()}}
 pen(c,()=>{},scratch,()=>{})
 head('After dark',m?[31,83,340,-6]:[278,31,671,-5],m?56:107,'gold')
 note('Scratch the black wax. They’re still here.',m?[29,172,342,2]:[377,164,763,1],m?21:35)
 label('Scratch it all',m?[180,756,190,-6]:[935,40,305,4],m?26:37,'purple',()=>{ctx.clearRect(0,0,c.width,c.height);ground.clearRect(0,0,c.width,c.height);c.style.pointerEvents='none'})
 pic('bulb',m?[300,-16,61]:[1266,-48,128],()=>go('home'),'Lights on','lamp unlit')
 ctx.globalCompositeOperation='source-over'
 function rainbow(a,b,r){
 let grad=ctx.createLinearGradient(a-r,b-r,a+r,b+r)
 ;['#ff5161','#ffca31','#99ea8d','#39cfea','#cb93ff'].forEach((col,i)=>grad.addColorStop(i/4,col));return grad}
 for(let [a,b,r] of (m?[[49,246,18],[306,271,29],[230,352,11],[54,505,23],[179,548,13],[319,690,27],[226,722,11]]:[[145,248,53],[389,322,21],[1275,248,45],[1017,325,18],[532,608,38],[862,751,23],[1302,697,49],[155,757,22],[690,307,19]])){
 a*=scale;b*=scale;r*=scale;ctx.strokeStyle=rainbow(a,b,r)
 for(let j=0;j<6;j++){ctx.lineWidth=1.3*scale;ctx.beginPath()
 for(let k=0;k<=5;k++){let t=k*Math.PI*.8-1.7;ctx.lineTo(a+r*Math.cos(t)+Math.random()*4*scale,b+r*Math.sin(t)+Math.random()*4*scale)}
 ctx.stroke()}}
 ctx.strokeStyle=rainbow(1100,c.height*.9,145);ctx.lineWidth=3*scale
 for(let i=0;i<28;i++){let a=960+i*12,b=c.height-20-57*Math.sin(i*.1);ctx.beginPath();ctx.moveTo(a,b+76);ctx.lineTo(a+111,b-55+Math.random()*41);ctx.stroke()}
}
let historyInk=[],ink='#7430b1',hasInk=false
function draw(){
 let m=phone
 let box=m?[14,171,362]:[279,99,834],w=box[2],h=w*.9
 head('Draw one',m?[81,66,286,-4]:[465,5,535,-3],m?55:88,'purple')
 let help=status('It can have as many knees as it likes.',m?[26,126,352,-2]:[1116,123,296,6],m?20:32)
 let c=pad(box,h,'Draw a monster. Direction keys draw. Hold Shift to move without drawing.')
 let ctx=c.getContext('2d',{willReadFrequently:true})
 obj(scene,'<svg viewBox="0 0 400 360"><path d="M23 23Q178 4 381 18L386 341Q148 356 16 337Z" stroke="#958d7a" fill="none" stroke-dasharray="3 8" stroke-width="1.6" stroke-linecap="round"/></svg>',box,'wax')
 if(!sketch){historyInk=[];hasInk=!!visitor}
 let base=sketch||visitor
 if(base){let im=new Image();im.onload=()=>ctx.drawImage(im,0,0);im.src=base}
 function save(){if(hasInk)sketch=c.toDataURL()}
 // Stamp a different worn part of the tip at each step.
 let stamps=[],lastInk
 function tip(){
 if(lastInk!==ink){
 lastInk=ink;stamps=Array.from({length:10},()=>{
 let stamp=document.createElement('canvas');stamp.width=stamp.height=38
 let tip=stamp.getContext('2d');tip.fillStyle=ink
 for(let n=0;n<112;n++){let t=Math.random()*6.284,r=Math.sqrt(Math.random())*16;tip.globalAlpha=.28+Math.random()*.67;tip.fillRect(17+Math.cos(t)*r,17+Math.sin(t)*r,2+Math.random()*3,1.9+Math.random()*3)}
 return stamp})}
 return stamps[Math.floor(Math.random()*stamps.length)]}
 pen(c,()=>{historyInk.push([c.toDataURL(),hasInk]);if(historyInk.length>36)historyInk.shift()},(x,y,a,b)=>{
 let steps=Math.max(1,Math.ceil(Math.hypot(a-x,b-y)/4))
 ctx.fillStyle=ink
 for(let j=0;j<steps;j++){let i=x+(a-x)*j/steps,k=y+(b-y)*j/steps
 ctx.drawImage(tip(),i-19,k-19)}
 ctx.globalAlpha=1;hasInk=true
 },save)
 let colours=['#7430b1','#dd281d','#1446c8','#0b893c','#ffab03','#221e20'],hues=[0,86,-42,209,141,0]
 let pens=colours.map((col,i)=>{let p=pic('crayon',m?[10+i*63,514+(i%2)*6,77,-64]:[-48+(i%2)*36,158+i*109,269,174+(i%3)*4],()=>{ink=col;select()},['Purple','Red','Blue','Green','Yellow','Black'][i]+' crayon','pen')
 p.style.filter=i==5?'grayscale(1) brightness(.36)':'hue-rotate('+hues[i]+'deg) saturate(1.55)';return p})
 function select(){pens.forEach((p,i)=>{p.setAttribute('aria-pressed',ink==colours[i]);p.style.translate=ink==colours[i]?(m?'0 -20%':'15% 0'):'0 0'})}select()
 label('Undo',m?[19,597,106,6]:[1155,339,179,-7],m?28:45,'ink',()=>{
 if(!historyInk.length){help.textContent='Nothing to undo yet.';return}
 let [url,has]=historyInk.pop();let im=new Image();im.onload=()=>{ctx.clearRect(0,0,1200,c.height);ctx.drawImage(im,0,0);sketch=url;hasInk=has};im.src=url})
 label('Rub out',m?[247,600,121,-7]:[1143,427,247,6],m?28:44,'red',()=>{historyInk.push([c.toDataURL(),hasInk]);ctx.clearRect(0,0,1200,c.height);sketch=c.toDataURL();hasInk=false;help.textContent='A clean bit of paper.'})
 label('Move in!',m?[188,695,192,-9]:[1088,545,304,-6],m?42:65,'leaf',()=>{
 if(!hasInk){help.innerHTML='<em>Draw a monster first.</em>';return}
 visitor=c.toDataURL();try{localStorage.underbed=visitor}catch{}
 if($('#guest'))$('#guest img').src=visitor
 sketch=null;go('home')})
}
function layoutStart(){makeCast();layout();if(!location.hash)page.classList.add('open');setTimeout(()=>page.classList.remove('open'),900);addEventListener('resize',layout)}
layoutStart()


// Use a prefix so the browser never scrolls to a hidden scene element.
function sceneHistory(open) {
 const hash=open==null?'':'#visit/'+open
 if(location.hash!==hash)history.pushState({scene:open},'',hash||location.pathname+location.search)
}
function readScene(){
 const key=location.hash.split('#visit/')[1]
 go(['blue','red','green','night','draw'].includes(key)?key:'home')
}
addEventListener('popstate',readScene)
if(location.hash)readScene()
