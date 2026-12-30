const $=q=>document.querySelector(q)
let c,r,deep,sky,sun,red
function start(el,w,h,seed=87){
 const {parts,light}=Paint.theme
 let turn=(parts.wash.h-240)*.22+(parts.shade.h-157)*.22
 el.style.filter='hue-rotate('+turn+'deg) saturate('+(.44+(parts.wash.v+parts.accent.v)/330)+') brightness('+(light==='dusk'?.61:1)+')'
 let scale=Math.min(2,devicePixelRatio+0.5)
 el.width=el.clientWidth*scale;el.height=el.clientHeight*scale
 c=el.getContext('2d');c.scale(el.width/w,el.height/h)
 r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let css=getComputedStyle(document.documentElement)
 ;[deep,sky,sun,red]=['shade','wash','light','accent'].map(k=>css.getPropertyValue('--'+k).trim())
}
function dab(x,y,w,h,a,col){
 c.save();c.translate(x,y);c.rotate(a);c.fillStyle=col
 if(c.canvas.classList.contains('portrait')&&h>9&&w>12){
  for(let j=0;j<36;j++){
   let v=r()-.5,u=r()-.5
   let length=w*(.38+r()*.48)*Math.sqrt(1-v*v*3.5)
   c.fillStyle=col
   c.fillRect(u*w*.32-length/2,v*h,length,h*.16)
   c.fillStyle=j%3?'#fff3c635':'#38194325'
   c.fillRect(u*w*.32-length/2,v*h,length,h*.048)
  }
  c.restore();return
 }
 c.beginPath();c.moveTo(-w*.52,0);c.lineTo(-w*.4,-h*.46);c.lineTo(w*.26,-h*.54);c.lineTo(w*.49,-h*.33);c.lineTo(w*.46,h*.31);c.lineTo(w*.14,h*.47);c.lineTo(-w*.45,h*.39);c.fill()
 c.fillStyle='rgba(255,250,212,.21)';c.fillRect(-w*.41,-h*.4,w*.7,h*.12)
 c.fillStyle='rgba(24,23,54,.13)';c.fillRect(-w*.35,h*.28,w*.72,h*.13);c.restore()
}
const any=a=>a[Math.floor(r()*a.length)],pi=Math.PI
function line(x,y,X,Y,w,color){
 let d=Math.hypot(X-x,Y-y)
 dab((x+X)/2,(y+Y)/2,d*1.08,w,Math.atan2(Y-y,X-x),color)
}
const tones=[
 ['#aa202f','#ed3321','#ff5330','#ff9270'],['#c9b8c6','#fff4da','#fffcf0','#fffdea'],
 ['#49348d','#7456be','#a987ec','#cfabff'],['#c85a0a','#ffac0b','#ffda32','#fff089'],
 ['#ac2550','#ec5080','#ff95af','#ffced6'],['#293985','#425ed9','#799dfa','#9ebaff']]
function bloom(x,y,s,t,n=6){
 let p=tones[t],a=r()*3
 for(let i=0;i<n;i++){
 let u=a+i*2*pi/n,b=s*(.46+r()*.14),X=x+b*Math.cos(u),Y=y+b*.81*Math.sin(u)
 dab(X,Y,s*1.1,s*(n>9?.28:.76),u,p[0])
 dab(X,Y-s*.11,s,s*(n>9?.22:.68),u,any([p[1],p[2],t===0?red:p[1]]))
 dab(X+Math.cos(u)*s*.28,Y+Math.sin(u)*s*.23-s*.14,s*.45,s*.17,u,p[3])
 }
 dab(x,y,s*.73,s*.54,a,t===1?'#df780e':'#382132')
 for(let i=0;i<9;i++)dab(x+(r()-.5)*s*.53,y+(r()-.6)*s*.39,s*.16,s*.13,r()*3,t===1?'#ffd334':any(['#231d37','#fdb62a','#59302c']))
}
function landscape(el){
 let W=el.clientWidth,H=el.clientHeight,m=W<700,w=m?640:1440,h=900
 start(el,w,h)
 let horizon=m?443:400
 const green=['#1f5640',deep,'#67882e','#92ab35','#bacc4d'],blue=['#416796',sky,'#74bbce','#b1dfe0','#fff1cb']
 function bush(x,y,rx,ry,p=green){
 for(let i=0;i<rx*ry/13;i++){
 let a=r()*pi*2,b=Math.sqrt(r()),u=b*Math.cos(a),v=b*Math.sin(a)
 dab(x+rx*u,y+ry*v,8+r()*15,5+r()*8,-1.1+r()*1.8,p[Math.max(0,Math.min(p.length-1,Math.floor((.48-u*.24-v*.2+(r()-.5)*.66)*p.length)))])
 }}
 for(let y=horizon-54;y<915;y+=5)for(let x=0;x<w+20;x+=9){
 let u=x/w,d=y-horizon
 if(d< -18-24*Math.sin(u*8+2)-13*Math.cos(18*u))continue
 dab(x,y+r()*6,22+r()*23,10+r()*6,.08*Math.sin(u*12)+r()*.19,d<0?any(['#68868d','#88a7aa',sky,'#83978a']):any(green.slice(2)))
 }
 for(let i=0;i<85;i++){let x=r()*w;bush(x,horizon+10,12+r()*39,8+r()*30,[deep,'#31604b','#648335','#9dad49'])}
 let fx=w*(m?.71:.746),fy=horizon+27
 c.save();c.translate(fx,fy);c.scale(m?.78:1,m?.78:1)
 for(let [x,y,s] of [[-164,-82,85],[-122,-115,118],[-78,-76,84],[132,-60,70],[175,-96,111],[218,-81,80]]){
 line(x,0,x,y,9,'#533c31');bush(x,y,s*.2,s,['#153f3b','#184a40',deep,'#49712a','#709331'])
 }
 function house(x,y,k){
 c.save();c.translate(x,y);c.scale(k,k)
 for(let j=-77;j<=0;j+=5)for(let i=-96;i<104;i+=9)dab(i,j,16,10,r()*.3,any(i<34?['#f9d59a','#ffefbe','#ffe4ac']:['#b78e75','#cfa47e','#eabd87']))
 for(let j=-126;j<-72;j+=5)for(let i=64-(j+126)*.8;i<66+(j+126)*.8;i+=6)dab(i,j,11,11,0,'#ecc995')
 line(-54,-100,-54,-150,17,'#f3d197');line(-66,-151,-43,-151,8,'#873d2a')
 for(let j=0;j<=52;j+=4)for(let i=-62;i<68;i+=7)dab(i-j*.79,j-128,14,9,-.17,any(['#bb4124','#d15625','#f47735',red,'#a43626']))
 line(66,-131,110,-71,9,'#873d2a');line(-107,-72,26,-72,6,'#753f32')
 for(let i of [-76,-35,6,66]){line(i,-51,i,i===-35?0:-26,i===-35?22:15,'#293e3c');line(i-6,-50,i-6,-29,3,'#528286')}
 c.restore()}
 house(-102,6,.56);house(0,0,1)
 for(let i=0;i<25;i++)bush(r()*490-245,4,12+r()*27,6+r()*12)
 c.restore()
 // Reflections follow the bends of the river.
 for(let y=0;y<183;y+=3){
 let t=y/183,x=w*(.55-.65*t+.14*Math.sin(t*6)),b=w*(.06+.22*t)
 for(let i=x-b;i<x+b;i+=8)dab(i,y+horizon+46+r()*4,18+r()*39,6+r()*5,r()*.12-.07,any(i<x-b*.75||i>x+b*.8?[deep,sky,'#438799']:blue))
 }
 let top=x=>horizon+72+124*(1-x/w)+17*Math.sin(x/w*6)
 for(let y=horizon+40;y<955;y+=5)for(let x=-10;x<w+20;x+=6){
 let d=(y-top(x))/350
 if(d<0)continue
 let path=w*(.63-.29*d+.12*Math.sin(d*5)),edge=Math.abs(x-path)/w
 let field=Math.floor((x/w-.69)/(d+.32)*7+20)%6
 let size=1+Math.max(0,d)*1.55
 if(edge<.025+d*.049){dab(x,y,24*size,10*size,-.18,any(['#d9ad77','#f1ce88',sun,'#eed49f']));continue}
 dab(x,y,17*size,8*size,-1.45+(r()-.5)*1.5,any(green))
 if(r()<.66)dab(x+r()*8,y-6,6*size+r()*9,5*size,r()-.5,any(tones[[2,3,0,4,1,5][field]]))
 }
 for(let i=0;i<Math.round(w*.27);i++){
 let x=r()*w,y=940-r()**2*207
 if(x>w*.34&&x<w*.53&&r()<.85)continue
 let s=7+r()*17
 line(x+18,950,x,y,4,deep)
 for(let j=0;j<4;j++)dab(x+r()*24,y+25+r()*104,38,10,r()*2-1,any(green))
 if(i%6===0){for(let j=0;j<13;j++)dab(x+(r()-.5)*12,y-j*5,16-j*.65,10,r()-.5,any(tones[2]))}
 else bloom(x,y,s,any([0,0,0,1,1,3,4]),i%3?5:12)
 }
}
const link=(id,label,cl='')=>`<a href="#${id}" class="k-button ${cl}">${label}</a>`
const painting=(scene,extra='')=>`<div class="k-painting k-ground" data-bleed="all" data-scene="${scene}" data-seed="12" ${extra}></div>`
function home(){return `<section class="farm">${painting('sky','data-bare="left:.09" data-brush=".83"')}<canvas id="farm" aria-hidden="true"></canvas><div class="k-words"><h1 class="k-title">Tansy Field</h1><p>Pick your own flowers by the river.</p>${link('book','Book a picking hour')}</div>${['What’s in flower','Build a bunch','Field map'].map((s,i)=>`<div class="sign s${i}">${link(['flowers','bunch','map'][i],s,'k-second')}</div>`).join('')}</section>`}
const months='January February March April May June July August September October November December'.split(' ')
const flowers=[
 ['Tulip',4,5,0,6,'Cut when the closed cup first shows colour. Leave two leaves on the plant.'],
 ['Narcissus',4,4,3,6,'Pick a nodding bud with a pale yellow tip. Condition these separately before mixing.'],
 ['Anemone',4,6,2,7,'Look for a dark centre and a collar of leaves just below the petals.'],
 ['Ranunculus',4,6,4,18,'Gently squeeze the bud. Pick it when it feels as soft as a marshmallow.'],
 ['Oxeye daisy',5,8,1,16,'Choose a flat golden centre with a fresh ring of white petals.'],
 ['Cornflower',5,9,5,10,'Snip a branching stem with one bright blue flower just open.'],
 ['Sweet pea',5,7,4,4,'Pick a long stem with the top bud still furled. The lower flowers carry the scent.'],
 ['Poppy',6,7,0,5,'Look for a split green case with a flash of red inside. Put it straight into water.'],
 ['Sunflower',7,10,3,17,'Choose a firm stem just as the first golden petals lift away from the centre.'],
 ['Cosmos',7,10,4,8,'Cut just above a pair of leaves when the petals have started to unfold.'],
 ['Dahlia',7,10,0,19,'Pick a fully open head. Check that the petals at the back are still firm.'],
 ['Zinnia',7,10,4,13,'Wiggle the stem gently. If the head stays upright it’s ready to cut.'],
 ['Aster',8,10,2,15,'Choose a spray with a few violet flowers open and plenty of buds.'],
 ['Strawflower',8,10,3,9,'Pick when two rings of papery petals have opened. Hang upside down to dry.']
]
const now=new Date(),season=[4,5,6,7,8,9,10]
let month=+(localStorage.tansyMonth|| (season.includes(now.getMonth()+1)?now.getMonth()+1:7)),selected,place=0
const available=()=>flowers.filter(f=>month>=f[1]&&month<=f[2])
const readBunch=()=>JSON.parse(localStorage['tansy'+month]||'[]')
const choice=(name,title,items,value)=>`<fieldset class="k-choice"><legend>${title}</legend><div>${items.map(([id,label])=>`<label><input type="radio" name="${name}" value="${id}" ${value==id?'checked':''}>${label}</label>`).join('')}</div></fieldset>`
const monthBar=(all=false)=>choice('month','Picking month',(all?months.map((_,i)=>i+1):season).map(i=>[i,months[i-1].slice(0,3)]),month)
function guide(){
 return `<section class="inside guide"><h1 class="k-title">What’s in flower</h1>${monthBar(true)}<div id="display"></div></section>`
}
function display(){
 const list=available()
 if(!list.length){$('#display').innerHTML=`<h2 class="k-title">${months[month-1]}</h2><p>The fields are resting. Picking runs from April to October.</p><div class="winter k-painting" data-scene="willow" data-bleed="bottom"></div>`;return}
 selected=list.includes(selected)?selected:list[0]
 $('#display').innerHTML=`<div class="study"><canvas class="portrait" aria-label="${selected[0]}"></canvas><div class="k-stack">${flowerBar(list)}<h2 class="k-title">${selected[0]}</h2><p>${selected[5]}</p>${link('bunch','Build a '+months[month-1]+' bunch')}</div></div>`
 draw()
}
const flowerBar=list=>choice('flower','In flower in '+months[month-1],list.map(f=>[flowers.indexOf(f),f[0]]),flowers.indexOf(selected))
function stem(x,y,X,Y,s,f){
 let ang=Math.atan2(Y-y,X-x)
 line(x,y,X,Y,6,deep)
 for(let j=0;j<6;j++){
 let d=.24+j*.12,a=ang+(j%2?-2.6:2.5),u=x+(X-x)*d,v=y+(Y-y)*d
 for(let k=-2;k<=2;k++)dab(u+Math.cos(a)*s*.69+k*3,v+Math.sin(a)*s*.69,s*1.65,s*.21,a+k*.07,any([deep,'#568346','#85a445','#266044']))
 }
}
function bouquet(ids,study){
 let el=$('.portrait')
 start(el,520,520)
 c.globalAlpha=.38
 for(let i=0;i<110;i++)dab(268+r()*80,481+r()*24,24+r()*116,6,r()*.15,any([sun,sky,deep]))
 c.globalAlpha=1
 let points=ids.map((id,i)=>{
 let a=i*2.4,R=ids.length===1?0:Math.sqrt((i+.65)/ids.length)
 return [260+Math.sin(a)*R*180,study?170:180+Math.cos(a)*R*114,study?135:ids.length===1?98:64-R*7,flowers[id]]})
 for(const [x,y,s,f] of points)stem(x,y,260+(260-x)*.27,482,s*.58,f)
 for(const [x,y,s,f] of points){
 bloom(x,y,s,f[3],f[4])
 if(f[4]>=13&&f[0]!=='Sunflower'&&f[0]!=='Oxeye daisy')bloom(x,y,s*.63,f[3],10)
 }
 if(!study&&ids.length){
 for(let i=0;i<9;i++)dab(260,381+i*2,75,7,-.18,any([red,'#d93836','#fa8a66']))
 for(let i of [-1,1]){line(260,390,260+i*64,456,14,red);for(let j=0;j<26;j++)dab(260+i*(40+38*Math.cos(j/4)),379+17*Math.sin(j/4),17,9,j/4,red)}
 }
}
function bunch(){
 if(!available().length){month=7;localStorage.tansyMonth=month}
 if(!available().includes(selected))selected=available()[0]
 return `<section class="inside arrange"><div class="tools k-stack"><h1 class="k-title">Build a bunch</h1>${monthBar()}<div id="picks">${flowerBar(available())}</div><button class="k-button" id="add">Add a stem</button><p>Up to twelve stems. Each month’s bunch stays on this device.</p>${link('book','Book a picking hour','k-second')}</div><div class="wrap"><canvas class="portrait"></canvas><div id="recipe"></div></div></section>`
}
function recipe(){
 let ids=readBunch()
 $('#recipe').innerHTML=ids.length?`<p>${[...new Set(ids)].map(id=>flowers[id][0]+' × '+ids.filter(i=>i===id).length).join(', ')}</p><button class="k-button k-second" id="undo">Remove last stem</button>`:'<p>Preview your first stem</p>'
 bouquet(ids.length?ids:[flowers.indexOf(selected)],false)
 $('#add').textContent=ids.length===12?'Bunch full':'Add '+(/^[aeiou]/i.test(selected[0])?'an ':'a ')+selected[0].toLowerCase()
 $('#add').disabled=ids.length===12
}
const places=[['Farm gate',49,87,'Park outside the gate. Follow the wide track to the red roof to collect snips and a water bucket.'],['Picking shed',49,55,'Straight ahead from the gate. Check in here and come back after picking to wrap your bunch.'],['Spring beds',21,67,'Take the first left at the gate for tulips, narcissus, ranunculus and anemones.'],['River meadow',24,32,'Turn left at the shed for daisies, sweet peas, poppies and cornflowers. Stay on the field side of the hedge.'],['Sunflower hill',76,36,'Take the uphill fork right of the shed for sunflowers and strawflowers.'],['Cutting garden',78,72,'Turn right just inside the gate for cosmos, dahlias, asters and zinnias.']]
function mapPage(){return `<section class="inside map"><h1 class="k-title">Field map</h1><div class="atlas"><canvas id="plan"></canvas>${places.map(([name,x,y],i)=>`<button class="k-button k-second" style="left:${x}%;top:${y}%" data-place="${i}">${name}</button>`).join('')}</div><p id="detail" aria-live="polite"></p></section>`}
function plan(){
 start($('#plan'),1000,500)
 for(let y=12;y<500;y+=5)for(let x=10;x<995;x+=8){
 let bank=83+Math.sin(x/141)*34
 let path=Math.abs(x-500)<28||Math.abs(y-265-(x-500)*.095)<16
 let col=y<bank?any([sky,'#61b8df','#518da6','#99d6e4']):path?sun:y<bank+22?deep:any([deep,'#8ca631','#b3c961'])
 dab(x,y+r()*7,25,14,y<bank?.2*Math.cos(x/141):r()*1.6,col)
 if(!path&&y>bank+30&&Math.abs(y-265-(x-500)*.095)>30&&x%80<55&&x>65&&x<944)dab(x,y,11,8,r(),any(tones[x<500?y<225?5:4:y<290?3:0]))
 }
 for(let i=0;i<20;i++)dab(498,203+i*3,126,10,.08,i>13?'#ffda91':red)
}
function detail(){
 $('#detail').innerHTML='<strong>'+places[place][0]+'. </strong>'+places[place][3]
 document.querySelectorAll('[data-place]').forEach((b,i)=>b.setAttribute('aria-pressed',i===place))
}
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const times=['9 am','11 am','1 pm','3 pm']
function booking(){
 const saved=JSON.parse(localStorage.tansyVisit||'null')
 let day=new Date(now.getFullYear(),(season.includes(month)?month:4)-1,1)
 if(day.getMonth()===now.getMonth()&&now.getHours()<9)day=new Date(now)
 else if(day.getMonth()===now.getMonth()&&now.getDate()<new Date(now.getFullYear(),now.getMonth()+1,0).getDate())day=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1)
 else if(iso(day)<=iso(now))day.setFullYear(day.getFullYear()+1)
 return `<section class="inside booking"><h1 class="k-title">Book a picking hour</h1><div class="visit">${painting('garden','data-bare="left:.01" data-brush=".8"')}<div class="k-words"><h2 class="k-title" id="when"></h2></div></div><form><div class="k-stack"><label class="k-field">Picking date, April to October<input required type="date" name="date" min="${iso(now)}" value="${saved?.date||iso(day)}"></label>${choice('hour','Start time',times.map(t=>[t,t]),saved?.hour||times[0])}</div><div class="k-stack">${choice('party','Pickers',[1,2,3,4,5,6].map(i=>[i,i]),saved?.party||1)}<p id="visitNote"></p><button class="k-button">${saved?'Update':'Save'} picking hour</button></div></form><p>This visit is saved on this device only. The farm won’t receive a reservation.</p><div id="saved"></div></section>`
}
function calendar(saved){
 const hour=[9,11,13,15][times.indexOf(saved.hour)]
 const date=saved.date.replaceAll('-','')
 const at=h=>date+'T'+String(h).padStart(2,'0')+'0000'
 const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
 const event=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Tansy Field//Picking hours//EN','BEGIN:VEVENT','UID:'+at(hour)+'@tansy.local','DTSTAMP:'+stamp,'DTSTART:'+at(hour),'DTEND:'+at(hour+1),'SUMMARY:Tansy Field picking plan','STATUS:TENTATIVE','DESCRIPTION:Meet at the picking shed. Visit not confirmed by the farm.','END:VEVENT','END:VCALENDAR',''].join('\r\n')
 return 'data:text/calendar;charset=utf-8,'+encodeURIComponent(event).replaceAll("'",'%27')
}
function preview(){
 let {date,hour,party}=Object.fromEntries(new FormData($('form')))
 let d=new Date(date+'T12:00'),ok=season.includes(d.getMonth()+1)
 $('#when').textContent=ok?d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'long'})+', '+hour:'Choose April to October'
 $('.visit .k-painting').dataset.seed=String(d.getDate()||1);$('.visit .k-painting').dataset.scene=['sunrise','garden','meadow','willow'][times.indexOf(hour)]
 $('#visitNote').textContent='Meet at the picking shed for '+party+(party==='1'?' bucket':' buckets')+' and snips.'
 let saved=JSON.parse(localStorage.tansyVisit||'null')
 $('#saved').innerHTML=saved?`<p>Saved for ${Number(saved.party)} on ${new Date(saved.date+'T12:00').toLocaleDateString('en-GB',{dateStyle:'long'})} at ${times.find(t=>t===saved.hour)}.</p><div class="k-row"><a class="k-button k-second" download="Tansy Field.ics" href="${calendar(saved)}">Add to calendar</a><button id="cancel" class="k-button k-second">Delete visit</button></div>`:''
}
function draw(){
 if($('#farm'))landscape($('#farm'))
 if($('#plan'))plan()
 if($('.study'))bouquet([flowers.indexOf(selected)],true)
 if($('.arrange'))recipe()
}
document.addEventListener('paint',draw)
addEventListener('resize',draw)
document.addEventListener('change',e=>{
 let {name,value}=e.target
 if(name==='month'){
 month=+value;localStorage.tansyMonth=month;selected=available()[0]
 if($('#display'))display()
 else{$('#picks').innerHTML=flowerBar(available());recipe()}
 }
 if(name==='flower'){
 selected=flowers[value]
 if($('#display')){ $('.portrait').setAttribute('aria-label',selected[0]);$('.study h2').textContent=selected[0];$('.study p').textContent=selected[5];draw() }
 else recipe()
 }
 if(e.target.closest('.booking form'))preview()
})
document.addEventListener('click',e=>{
 let b=e.target.closest('button')
 if(!b)return
 if(b.hasAttribute('data-place')){place=+b.dataset.place;detail()}
 if(['add','undo'].includes(b.id)){
 let ids=readBunch()
 if(b.id==='add')ids.push(flowers.indexOf(selected));else ids.pop()
 localStorage['tansy'+month]=JSON.stringify(ids);recipe()
 if(b.id==='undo')($('#undo')||$('#add')).focus({preventScroll:true})
 if(ids.length===12)news('Your bunch is full.')
 }
 if(b.id==='cancel'){delete localStorage.tansyVisit;preview();$('form button').textContent='Save picking hour';news('Visit deleted.')}
})
document.addEventListener('submit',e=>{
 e.preventDefault()
 let data=Object.fromEntries(new FormData(e.target)),d=new Date(data.date+'T12:00')
 if(data.date===iso(new Date())&&[9,11,13,15][times.indexOf(data.hour)]<=new Date().getHours())return notice('That hour has passed. Choose a later time or date.')
 if(!season.includes(d.getMonth()+1))return notice('Choose a picking date from April to October.')
 localStorage.tansyVisit=JSON.stringify(data);preview();$('form button').textContent='Update picking hour';news('Picking hour saved on this device.')
})
routes(id=>{
 let page=({flowers:guide,bunch,map:mapPage,book:booking})[id]||home
 $('main').innerHTML=(page===home?'':'<a class="k-home" href="#">Back to Tansy Field</a>')+page()
 if($('#display'))display()
 if($('#plan'))detail()
 if($('.booking'))preview()
 draw()
 return {title:$('h1').textContent+(page===home?'':' | Tansy Field'),focus:$('h1')}
})
