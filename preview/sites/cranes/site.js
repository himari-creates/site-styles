Blocks.palette('Harbour','#55c9e6',['#ed4235','#133467','#ffc225','#148965','#fff8e7','#2676e8'])
Blocks.set({palette:'Harbour',size:50,speed:2.2})
const $=s=>document.querySelector(s), main=$('main'), drawer=$('details')
const places={'':'Little Docks',ships:'Ships in port',crane:'The crane',yard:'Container yard',duties:'Duty list',shift:'Sign up for a shift'}
const ships=[
 ['Pepper Gull','East pier','Lemonade','noon',1],
 ['Blue Button','West pier','Beach balls','3 pm',6],
 ['Sea Pickle','South pier','Sun hats','5 pm',4]
]
const roles=['Crane crew','Yard crew','Lookout']
let state=JSON.parse(localStorage.getItem('docks1')||'null')||{ship:0,moved:[0,0,0],jobs:[],shifts:[],yard:[]}
const save=()=>localStorage.setItem('docks1',JSON.stringify(state))
const link=(to,label,piece=2)=>`<a class="k-button" data-piece="${piece}" href="#${to}">${label}</a>`
const act=(id,label,piece=1)=>`<button class="k-button" data-piece="${piece}" id="${id}">${label}</button>`
const close=()=>drawer.open=false
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drawer.open){close();$('summary').focus()}})
document.addEventListener('click',e=>{if(!drawer.contains(e.target)||e.target.closest('a'))close()})
const letters={L:'1000/1000/1000/1000/1111',I:'111/010/010/010/111',T:'11111/00100/00100/00100/00100',E:'1111/1000/1110/1000/1111',D:'11110/10001/10001/10001/11110',O:'01110/10001/10001/10001/01110',C:'01111/10000/10000/10000/01111',K:'10001/10010/11100/10010/10001',S:'01111/10000/01110/00001/11110'}
function word(s,c){return Array.from({length:5},(_,i)=>[...s].map(l=>letters[l].split('/')[i]).join('0').replaceAll('1',c).replaceAll('0','.')).join('/')}
const logo=word('LITTLE',5)+'/............................../'+word('DOCKS',2)
const art='<div class="port" data-solid role="img" aria-label="A yellow gantry crane moving ribbed containers between a cargo ship and the quay"></div>'
function home(){return `<header class="u-corners" data-loose>
<h1 class="k-title" data-plain aria-label="Little Docks" data-picture="${logo}" data-move="drop" style="--cell:44"><span>Little Docks</span></h1>
${art}<div class="tug" aria-hidden="true"></div><div class="k-card u-note"><p>A container port run by kids for one summer.</p></div>
<div class="k-row jobs">${link('ships','Ships in port',2)}${link('crane','Take the crane',3)}</div></header>`}
let phase=0,busy=false,flight=null
const colour=(i,n)=>[[1,6,4,3,1,6],[6,3,4,6,1,3],[4,1,3,4,6,1]][i][n]
function port(page){
 const box=$('.port')
 if(!box)return
 if($('.tug'))Blocks.scene($('.tug'),{corner:true,width:275,height:220,lift:.68,draw(b,t){
 const hull=(x,y,z,w,h,d,c)=>b(x+8*Math.sin(t*.62),y,z+Math.sin(2*t)*3,w,h,d,c)
 for(let [a,w,d] of [[0,130,64],[77,25,46],[96,15,26]]){
 hull(a,0,4,w,d,19,1);hull(a,0,16,w,d+3,10,2);hull(a,0,23,w,d,6,5)}
 hull(16,0,40,57,46,32,3);hull(16,0,59,57,46,19,2)
 for(let i of [-1,1])hull(16+i*12,24,59,5,3,20,5)
 hull(16,0,72,69,55,9,5);hull(-29,0,47,20,24,47,1);hull(-29,0,71,24,27,10,2)
 hull(25,0,88,5,5,29,2);hull(25,0,104,9,9,7,3)
 for(let x of [-45,-5,35]){hull(x,34,20,22,9,22,2);hull(x,39,20,9,3,9,5)}
 for(let j=0;j<5;j++)hull(-90-j*10,j%2?25:-23,1,21,7,4,5)
 }})
 let angle=0,drag=null
 const rotate=a=>angle=Math.max(-.63,Math.min(.63,a))
 box.tabIndex=0
 box.setAttribute('aria-description','Drag horizontally or use the left and right keys to turn the harbor. Home resets the view.')
 box.onkeydown=e=>{
 if(e.key==='Home'){rotate(0);e.preventDefault()}
 if(['ArrowLeft','ArrowRight'].includes(e.key)){rotate(angle+(e.key==='ArrowRight'?.12:-.12));e.preventDefault()}
 }
 box.onpointerdown=e=>{drag=[e.clientX,angle];box.setPointerCapture(e.pointerId)}
 box.onpointermove=e=>{if(drag)rotate(drag[1]+(e.clientX-drag[0])*3.4/box.clientWidth)}
 box.onlostpointercapture=()=>drag=null
 const scene=Blocks.scene(box,{corner:true,width:1040,height:850,lift:.69,draw(put,t){
 // Rotate the whole quay about the vertical axis, including each pitched truss.
 const cos=Math.cos(angle),sin=Math.sin(angle),u=Math.cos(angle/2),v=Math.sin(angle/2)
 const b=angle===0?put:(x,y,z,w,h,d,c,opt={})=>{
 let turn=[0,0,angle]
 if(opt.turn){
 const a=opt.turn[0]/2,scale=2*Math.acos(u*Math.cos(a))/Math.sqrt(1-(u*Math.cos(a))**2)
 turn=[scale*u*Math.sin(a),scale*v*Math.sin(a),scale*v*Math.cos(a)]
 }
 put(x*cos-y*sin,x*sin+y*cos,z,w,h,d,c,{...opt,turn})
 }
 const ship=state.ship,n=state.moved[ship],bob=Math.sin(t*1.7)*2
 const beam=(x,y,z,dy,dz,w,c)=>b(x,y,z,w,Math.hypot(dy,dz),w,c,{turn:[Math.atan2(dz,dy),0,0]})
 function cargo(x,y,z,c){
 b(x,y,z,111,54,51,c,{round:3})
 for(let j=-48;j<=48;j+=12)b(x+j,y+27,z,5,4,43,c)
 for(let k of [-1,1]){
 b(x+56,y+12*k,z,3,22,43,c)
 b(x+58,y+13*k,z,3,3,39,5)
 b(x+59,y+13*k,z-7,3,8,3,2)
 b(x,y+27,z+23*k,110,5,5,c)
 }
 }
 // Granite quay, fenders and paint
 b(55,-157,4,590,405,42,2)
 for(let i=0;i<6;i++)for(let j=0;j<4;j++)b(-190+i*98,-308+j*101,31,97,100,16,'slab',{round:3})
 for(let i=0;i<12;i++){
 let x=-215+i*49
 b(x,44,31,48,10,14,i%2?2:3)
 if(i%2){b(x,53,11,29,19,44,'dark');b(x,22,48,14,14,19,2);b(x,22,58,22,19,6,2)}
 b(x,-245,40,25,5,2,5)
 }
 for(let i=0;i<4;i++)cargo(-120+i*119,-301,66,[4,6,1,3][i])
 for(let j=0;j<3;j++)for(let i=0;i<(j===1?2:1);i++)cargo(254,-180+67*j,66+53*i,[1,4,6][j])
 state.yard.forEach(({col,row,c},i)=>cargo(-137+col*119,-77-row*70,66+53*state.yard.slice(0,i).filter(v=>v.row===row&&v.col===col).length,c))
 // Ship, stepped bow and waterline
 const boat=(x,y,z,w,h,d,c)=>b(x,163+y,z+bob,w,h,d,c)
 for(const [x,w,h] of [[-65,520,176],[220,52,144],[264,38,105],[295,26,58]]){
 boat(x,6,9,w,h,28,1);boat(x,6,43,w,h,48,2);boat(x,6,69,w,h,7,5)
 }
 for(let i=-300;i<194;i+=41)boat(i,95,48,13,5,12,5)
 for(let k of [-1,1]){
 boat(-284,k*55,101,77,22,63,5)
 boat(-284,k*55,133,78,24,9,ships[ship][4])
 }
 boat(-265,5,118,81,116,94,5);boat(-259,5,167,101,145,15,2)
 boat(-259,5,188,95,135,31,5)
 for(let i=-2;i<=2;i++)boat(-210,5+i*25,190,6,18,18,2)
 for(let i=-1;i<=1;i++)boat(-260+i*29,74,190,21,5,18,2)
 boat(-259,5,207,107,148,9,ships[ship][4])
 boat(-278,4,236,8,8,54,2);boat(-278,4,261,16,15,9,3)
 boat(-278,24,249,6,34,16,1)
 boat(-314,28,225,23,27,38,1);boat(-314,28,246,25,29,10,2)
 for(let j=0;j<3;j++)cargo(-137+j*119,130,99+bob,[3,4,1][j])
 for(let i=n;i<6;i++)if(i!==n||!phase||page!=='crane')cargo(-137+(i%3)*119,202,99+bob+(i<3?53:0),colour(ship,i))
 for(let i of [-1,1])boat(222,38*i,81,17,17,19,2)
 // A-frame and trussed girder
 let x=-137+n%3*119
 if(page!=='crane')x=-38
 for(let y of [-215,-12]){
 b(36,y,43,474,11,7,2)
 b(x,y,62,182,31,32,3)
 for(let k of [-1,1]){
 b(x+k*67,y,55,41,38,20,2)
 beam(x+k*62,y+(y===-12?-17:17),196,y===-12?-34:34,249,25,3)
 }
 b(x,y+(y===-12?-34:34),314,152,31,28,3)
 }
 for(let k of [-1,1]){
 let a=x+k*51
 b(a,-10,329,18,557,19,3);b(a,-10,370,18,557,16,3)
 for(let j=0;j<15;j++)beam(a,-269+j*37,350,37,j%2?39:-39,10,3)
 b(a,-98,393,18,18,104,3)
 beam(a,70,409,334,-68,5,2);beam(a,-188,409,180,68,5,2)
 b(a,-98,448,19,19,10,1)
 }
 for(let j=0;j<7;j++)b(x,-281+j*90,333,105,13,16,3)
 b(x,-259,361,124,70,69,3);b(x,-259,394,128,71,12,2)
 b(x+82,-43,298,57,63,69,3);b(x+82,-43,305,61,67,34,2)
 b(x+82,-43,325,68,73,9,3)
 let y=198,z=237,show=page!=='crane'||phase!==0
 if(page==='crane'){
 y=phase>=2?-77-Math.floor(n/3)*70:202;z=phase===0?(n<3?152:99)+bob:238
 if(flight){const p=Math.min(1,(performance.now()-flight.start)/flight.duration),s=p*p*(3-2*p)
 y=flight.y0+(flight.y1-flight.y0)*s;z=flight.z0+(flight.z1-flight.z0)*s}
 }else{y+=Math.sin(t)*8;z+=Math.sin(t*1.4)*5}
 b(x,y,324,122,41,22,2)
 for(let k of [-1,1])b(x+k*39,y,(315+z+33)/2,5,5,315-z-33,2)
 b(x,y,z+34,116,35,15,3)
 for(let i=-4;i<=4;i+=2)b(x+i*12,y+18,z+34,12,4,14,2)
 if(show&&n<6)cargo(x,y,z,colour(ship,n))
 // Deckhands in hard hats
 for(let [x,y,c] of [[316,-106,1],[199,-234,6],[178,-8,4]]){
 for(let i of [-1,1]){b(x+i*5,y,46,8,11,14,2);b(x+12*i,y,61,6,10,14,3)}
 b(x,y,61,19,14,19,c);b(x,y,74,17,16,14,5)
 for(let i of [-1,1])b(x+i*4,y+8,75,3,2,4,2)
 b(x,y,82,24,22,4,3);b(x,y,87,18,17,8,3)
 }
 // Buoys and glints
 for(let [a,d] of [[-315,302],[445,-96],[365,208]]){
 let z=Math.sin(t*2+a)*3
 b(a,d,z,38,38,12,1);b(a,d,z+13,26,26,16,5);b(a,d,z+27,18,18,14,1);b(a,d,z+39,8,8,11,3)
 }
 for(let [a,d] of [[-288,275],[-161,302],[-129,311],[79,314],[174,290],[285,269],[354,151],[368,132],[400,-11],[-330,81],[-312,44],[389,-200],[340,305],[-373,170]]){
 b(a+6*Math.sin(t+a),d,0,26,8,5,5)
 }
 }})
 if(!scene.ok)box.innerHTML='<div class="k-card">Enable WebGL to see the harbor in 3D.</div>'
}
const shipPic=c=>`....2........./....211......./..55555......./..52525......./..55555.4433../.2222222666633/.${c.toString().repeat(12)}./..2222222222../...11111111...`
function shipsPage(){return `<div class="u-three fleet">${ships.map(([name,pier,load,time,c],i)=>`<a href="#crane" data-ship="${i}" class="k-card"><div data-move="pop" data-picture="${shipPic(c)}" aria-hidden="true"></div><h3 class="k-title">${name}</h3><p>${pier}. Sails at ${time}.</p><p>${state.moved[i]===6?'All cargo ashore.':(6-state.moved[i])+' loads of '+load.toLowerCase()+' to unload.'}</p><b>${state.moved[i]===6?'Visit the ship':'Run this crane'}</b></a>`).join('')}</div>`}
const jobs=[
 ['8 am','Mina','Count the life jackets and put one on each bench.'],
 ['9 am','Otis','Read the ship names over the radio.'],
 ['10 am','Bea','Lift the first load off Pepper Gull.'],
 ['Noon','Leo','Bring the lemonade to the shade tent.'],
 ['2 pm','Pip','Check the locks on each stack in the yard.'],
 ['5 pm','June','Tie up the tug and take down the flag.']
]
function duties(){return `<section class="k-card schedule">${jobs.map(([time,name,task],i)=>`<label class="k-check"><input type="checkbox" data-job="${i}" ${state.jobs.includes(i)?'checked':''}><strong>${time}</strong><span><b>${name}</b> · ${task}</span></label>`).join('')}${link('shift','Sign up for a shift',4)}</section>`}
const choice=(name,legend,items)=>`<fieldset class="k-choice"><legend>${legend}</legend><div>${items.map((s,i)=>`<label><input type="radio" name="${name}" value="${s}" ${i?'':'checked'}>${s}</label>`).join('')}</div></fieldset>`
function signup(){return `<section class="signup"><form class="k-card k-stack"><label class="k-field">Crew nickname<input name="nickname" required maxlength="20" autocomplete="off" placeholder="Your nickname"></label>${choice('role','Pick a job',roles)}${choice('watch','Today’s shift',['8 am to noon','Noon to 5 pm'])}<p>Shifts are saved only in this browser.</p>${act('join','Join the crew',4)}</form><aside class="k-card k-stack"><h3 class="k-title">Your crew sheet</h3><div id="crew"></div></aside></section>`}
function crew(){
 const list=$('#crew');list.replaceChildren()
 if(!state.shifts.length)list.innerHTML='<p>No shifts yet. Pick a job and a time to get on the sheet.</p>'
 state.shifts.forEach(({nickname,role,watch},i)=>{
 const row=document.createElement('div');row.className='watch'
 row.innerHTML='<b></b><p></p><button class="k-button" data-piece="2">Leave shift</button>'
 row.firstChild.textContent=nickname;row.children[1].textContent=role+', '+watch
 row.lastChild.onclick=()=>{state.shifts.splice(i,1);save();crew();news('Shift removed.')}
 list.append(row)
 })
}
function panel(page){
 const i=state.ship,n=state.moved[i]
 if(page==='yard')return `<h3 class="k-title">On the quay</h3><p>${state.yard.length?'The crane has landed '+state.yard.length+(state.yard.length===1?' container.':' containers.'):'The first stacks are in place. Bring more cargo ashore with the crane.'}</p>${ships.map((s,k)=>state.moved[k]?`<p>${s[2]} from ${s[0]} · ${state.moved[k]}</p>`:'').join('')}${state.yard.length===18?act('reset','Start a new day'):link('crane','Take the crane',3)}`
 return `<h3 class="k-title">${ships[i][0]}</h3><p>${n===6?'All six loads are ashore.':[`Lift the next load of ${ships[i][2].toLowerCase()} from the deck.`,'The load is clear of the ship. Move it over the quay.','Lower the container onto the stack.'][phase]}</p>${n<6?act('lift',['Lift cargo','Move to yard','Lower cargo'][phase],3):link('ships','Choose a ship')}${link('yard','See the yard',2)}`
}
function lift(){
 if(busy)return
 const i=state.ship,n=state.moved[i],y=-77-Math.floor(n/3)*70,col=n%3,row=Math.floor(n/3)
 const end=66+53*state.yard.filter(x=>x.col===col&&x.row===row).length
 const duration=Blocks.still?0:850
 flight={start:performance.now(),duration:duration||1,y0:phase===2?y:202,y1:phase===0?202:y,z0:phase===0?(n<3?152:99):238,z1:phase===2?end:238}
 busy=true;$('#lift').disabled=true
 const current=flight
 setTimeout(()=>{
 if(flight!==current)return
 flight=null;busy=false;phase++
 if(phase===3){
 state.yard.push({col,row,c:colour(i,n)});state.moved[i]++;phase=0;save();news('Cargo landed!',4)
 }
 $('#console').innerHTML=panel('crane');$('#console .k-button').focus({preventScroll:true})
 },duration)
}
function render(page){
 if(!Object.hasOwn(places,page))page=''
 phase=0;busy=false;flight=null;close()
 $('nav').innerHTML=Object.entries(places).map(([key,label],i)=>`<a class="k-button" href="#${key}" data-piece="${[2,6,3,4,2,1][i]}" ${key===page?'aria-current="page"':''}>${label}</a>`).join('')
 let working=page==='yard'||page==='crane'
 main.innerHTML=!page?home():`<section class="inside ${working?'work':''}"><a href="#" class="k-home" data-home>Little Docks</a><h2 class="k-title" data-move="pop" data-piece="2">${({yard:'Yard',shift:'Shifts',ships:'Ships',duties:'Duties',crane:'Crane'})[page]}</h2>${working?`<div class="machine">${art}<aside class="k-card k-stack" id="console">${panel(page)}</aside></div>`:page==='ships'?shipsPage():page==='duties'?duties():signup()}</section>`
 port(page)
 if(page==='shift'){
 crew();$('form').onsubmit=e=>{
 e.preventDefault();const data=Object.fromEntries(new FormData(e.target));data.nickname=data.nickname.trim()
 if(!data.nickname)return notice('Enter your crew nickname.')
 if(state.shifts.some(s=>s.nickname.toLowerCase()===data.nickname.toLowerCase()&&s.watch===data.watch))return notice('You already have a job on this shift. Leave it first to change jobs.')
 state.shifts.push(data);save();crew();news('You’re on the crew!',4);e.target.reset()
 }
 }
 return {title:page?places[page]+' | Little Docks':'Little Docks',focus:$('h1,h2')}
}
main.addEventListener('click',e=>{
 const ship=e.target.closest('[data-ship]')
 if(ship){state.ship=+ship.dataset.ship;save()}
 if(e.target.closest('#lift'))lift()
 if(e.target.closest('#reset')){state.yard=[];state.ship=0;state.moved=[0,0,0];state.jobs=[];save();render('yard');news('Fresh cargo has arrived.')}
})
main.addEventListener('change',e=>{if(e.target.matches('[data-job]')){state.jobs=[...main.querySelectorAll('[data-job]:checked')].map(el=>+el.dataset.job);save()}})
routes(render)
// The block lettering takes its final height after the route mounts.
addEventListener('popstate',()=>{
 const entry=history.state
 if(entry?.xy)requestAnimationFrame(()=>requestAnimationFrame(()=>{
 if(history.state?.routeKey===entry.routeKey)scrollTo(...entry.xy)
 }))
})
