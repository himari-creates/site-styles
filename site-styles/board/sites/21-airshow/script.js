const $=s=>document.querySelector(s), main=$('main'), craft=$('.craft'), crowd=$('.crowd')
document.documentElement.style.setProperty('--burst','polygon('+Array.from({length:44},(_,i)=>{
 const a=i*Math.PI/22,r=i%2?42:50
 return (50+r*Math.cos(a))+'% '+(50+r*Math.sin(a))+'%'
}).join(',')+')')
// Cut the moving pieces from the same impression, then pin them back on.
function hinge(root,cls,points,x,y){
 const img=root.querySelector('img').cloneNode()
 img.className=cls;img.alt='';img.style.clipPath='polygon('+points+')'
 img.style.transformOrigin=x+'% '+y+'%';root.append(img)
}
function pin(root,x,y){
 const p=document.createElement('i');p.className='brass';p.style.cssText='left:'+x+'%;top:'+y+'%';root.append(p)
}
const walker=$('.bob')
hinge(walker,'sleeve left','28% 0,38.7% 0,38.7% 11%,28% 11%',38,8.8)
hinge(walker,'sleeve right','45% 0,57% 0,57% 6.5%,49% 6.5%,46% 8%,45% 7%',45.5,7.2)
hinge(walker,'silk','45% 6%,51% 7%,57% 6%,69% 6%,69% 16%,49% 16%,45% 9%',45.5,7.4)

hinge(crowd,'cap','0 0,17% 0,16% 22%,5% 52%,0 51%',9,41)
hinge(crowd,'boater','76% 32%,91% 32%,90% 39%,85% 53%,81% 84%,76% 80%',82,54)
pin(crowd,23,52)
crowd.insertAdjacentHTML('afterbegin',`<svg class="wave" viewBox="0 0 100 160" aria-hidden="true"><path fill="#203548" stroke="#ffedc6" stroke-width="2" d="M85 150Q77 157 62 146L24 97 21 46 8 32Q3 19 12 26L20 32 16 11Q17 3 21 10L27 25 29 5Q32 -1 35 6L35 25 42 8Q49 5 47 14L43 29 53 20Q61 18 56 26L41 47 49 82 94 126Z"/><path fill="#eedcc1" d="M24 47 11 29 25 39 20 16 30 35 32 11 35 35 44 16 40 39 53 25 37 47 43 84 35 95Z"/><path fill="#abc1be" d="M31 102 48 82 61 94 40 114Z"/><circle cx="78" cy="133" r="7" fill="#e5ba61" stroke="#392c23" stroke-width="2"/></svg>`)
function hats(){
 for(const [i,h] of [$('.boater'),$('.cap')].entries())
  animate(h,[{transform:'none'},{transform:'translateY(-22%) rotate('+(i?15:-17)+'deg)',offset:.4},{transform:'translateY(-17%) rotate('+(i?9:-11)+'deg)',offset:.6},{transform:'none'}],1200+i*120)
}
function wave(){
 const hand=$('.wave')
 if(hand.getAnimations().length)return
 animate(hand,[164,-12,16,-18,12,-6,164].map(a=>({transform:'rotate('+a+'deg)'})),1700)
}
const calm=matchMedia('(prefers-reduced-motion: reduce)')
const acts=[
 ['The wing walk','Nell Bellamy','Nell climbs out over the orchard. At the first pass she waves with one hand. On the way back she lets go with both. Her father, at the controls, looks straight ahead.','Watch the silk scarf. It goes over the top before she does.'],
 ['The falling leaf','Arthur Bellamy','With the engine ticking over, Dad rocks the old kite from wingtip to wingtip, losing a little height on each swing. From the ground it looks just like a sycamore seed.','Listen for the engine picking up again above the hedge.'],
 ['A loop for Lou','Lou Bellamy','Our youngest pilot draws one tall loop in smoke. On a still afternoon you can see the nose come out through the very hole the tail went in.','Follow the wheels. For a second they’re the highest thing in Sussex.'],
 ['The hat trick','Stan & Nell Bellamy','Uncle Stan throws his best hat into the air by the white flag. Nell comes past on the wing and hooks it with her walking stick. Three runs, one hat.','If she misses, Stan gets to wear it home.']
]
const fields=[
 ['12 Jun','Ditchling','Mill Meadow','East Sussex','Take the footpath north from the village green. Our gate is on the left, just before the stile.','The level entrance is off the farm lane.'],
 ['26 Jun','Alfriston','The Watermead','East Sussex','Walk south from the church along the riverbank. Turn inland at the first white flag.','Use the church end of the field for step-free access.'],
 ['10 Jul','Steyning','Chalk Pit Field','West Sussex','From the clock tower, follow the High Street west. Look for the striped windsock beyond the last cottage.','The grass slopes gently down from the gate.'],
 ['24 Jul','Petworth','Orchard Close','West Sussex','Leave Market Square by the bakery. Follow the apple crates down the lane to the orchard gate.','A firm track leads from the gate to the front rope.']
]
const content=$('#content'),article=$('article')
let page='sky',current=0,field=0,count=1,detail='list',holds={}
try{holds=JSON.parse(localStorage.bellamy27||'{}')}catch{}
function save(){try{localStorage.bellamy27=JSON.stringify(holds);return true}catch{return false}}
function animate(el,frames,duration=730){
 if(!calm.matches)return el.animate(frames,{duration,easing:el===glide||el===tow||el===rig||el===craft||el.matches('.cap,.boater,.wave,.seed')?'linear':'cubic-bezier(.32,.76,.24,1)'})
}
const trail=$('.trail path'),homeTrail=trail.getAttribute('d')
const air=$('#air'),glide=$('#glide'),rig=$('#rig'),route=$('#route'),tow=$('.tow')
const routes=[
 'M780 234 C490 0 36 255 263 398 S723 356 646 604',
 'M740 170 Q120 14 224 182 T589 347 Q784 432 484 507 T170 596',
 'M800 602 C650 770 26 673 81 308 C123 -73 727 -15 719 333 C716 644 364 716 25 563',
 'M750 199 C475 107 600 460 373 468 S120 300 175 605']
const pictures=['plane','leaf','loop','hat'].map(n=>{const a=new Image();a.src='art/'+n+'.webp';a.alt='';return a})
const cues=['Drag along the dots to make Nell wave.','Drag through the bends to scatter sycamore seeds.','Trace the smoke loop to turn Lou upside down.','Drag Nell down to scoop up Stan’s hat.']
const hat='<svg viewBox="0 0 100 70"><path d="M19 48L24 12Q48 -2 74 12L81 48Q101 43 99 54Q48 77 1 54Q-1 43 19 48" fill="#182e41" stroke="#fff1ce" stroke-width="3"/><path d="M22 35Q49 41 78 35L80 45Q48 52 20 45" fill="#e3b455"/></svg>'
const portrait=matchMedia('(max-aspect-ratio:6/5)')
let samples=[],progress=0,drag=false,dropAt=0
function renderAct(){
 air.querySelectorAll('.seed').forEach(s=>s.remove())
 main.dataset.act=current
 const [title,name,story]=acts[current]
 const lines=[['The wing','Walk'],['The falling','Leaf'],['A loop','for Lou'],['The hat','Trick']][current]
 const heading=lines.map((word,i)=>'<text x="5" y="'+(i?292:126)+'" textLength="565" lengthAdjust="spacingAndGlyphs" font-size="'+(i?188:148)+'">'+word.toUpperCase()+'</text>').join('')
 article.innerHTML='<div class="copy"><h2 aria-label="'+title+'" class="rubbed"><svg viewBox="0 0 585 320" aria-hidden="true"><g transform="translate(5 7)" fill="var(--shadow)">'+heading+'</g><g fill="var(--face)" stroke="var(--ink)" stroke-width="1.5">'+heading+'</g></svg></h2><div class="story"><div class="brush">'+name+'</div><p>'+story+'</p><p class="cue">'+cues[current]+'</p></div></div>'
 const following=acts[(current+1)%4][0]
 $('#next').textContent=following
 $('#next').setAttribute('aria-label','Watch '+following)
 route.setAttribute('d',current===2&&portrait.matches?'M780 550 C-130 783 6 48 368 76 S900 541 295 568 L40 480':routes[current])
 const length=route.getTotalLength()
 samples=Array.from({length:301},(_,i)=>route.getPointAtLength(i*length/300))
 rig.replaceChildren(current?pictures[current]:walker.cloneNode(true))
 if(current===3)rig.insertAdjacentHTML('beforeend','<i class="caught cut">'+hat+'</i>')
 $('.drop').innerHTML=current===3?hat:''
 tow.textContent=title
 dropAt=0
 position((portrait.matches?[.39,.29,.31,.36]:[.37,.29,.36,.38])[current])
}
function position(t){
 const point=samples[Math.round(300*t)]
 const r=[Math.sin(t*10)*12,-13+Math.sin(t*14)*23,360*Math.min(1,Math.max(0,(t-.11)/.75)),Math.cos(t*6)*9][current]
 towLine(point,r)
 glide.style.translate='calc('+point.x/8+'cqw - 50%) calc('+point.y/7+'cqh - 50%)'
 rig.style.transform='rotate('+r+'deg)'
 glide.setAttribute('aria-valuenow',Math.round(t*100))
 if(!current){
  rig.style.setProperty('--reach',Math.sin(t*25)*31+'deg')
  rig.style.setProperty('--lag',(-8+Math.cos(t*14)*12)+'deg')
 }
 if(current===1&&drag&&Math.abs(dropAt-t)>.065){
  dropAt=t
  const seed=document.createElement('span')
  seed.className='seed';seed.style.cssText='left:'+point.x/8+'%;top:'+point.y/7+'%'
  air.append(seed)
  const fall=animate(seed,[{transform:'translateY(4vh)'},{transform:'translate(-40px,17vh) rotate(380deg)',opacity:1},{transform:'translate(20px,36vh) rotate(710deg)',opacity:0}],2600)
  if(fall)fall.onfinish=()=>seed.remove();else setTimeout(()=>seed.remove(),1100)
 }
 if(current===3){
  const caught=t>=.53
  $('.drop').style.visibility=caught?'hidden':'visible'
  $('.caught').style.visibility=caught?'visible':'hidden'
 }
 progress=t
}
// Anchor the cord to the rotating tail and let the pennant follow more slowly.
function towLine(point,angle){
 const w=air.clientWidth,h=air.clientHeight,button=$('#next')
 if(!w||!h)return
 const width=glide.offsetWidth,height=glide.offsetHeight
 const [u,v]=[[.9,.77],[.82,.54],[.96,.51],[.97,.43]][current]
 const a=angle*Math.PI/180,x=(u-.5)*width,y=(v-.5)*height
 const tx=point.x*w/800+x*Math.cos(a)-y*Math.sin(a)
 const ty=point.y*h/700+y*Math.cos(a)+x*Math.sin(a)
 const [bx,by]=(portrait.matches?[[.68,.82],[.67,.78],[.67,.85],[.72,.2]]:[[.7,.68],[.62,.64],[.49,.14],[.69,.21]])[current]
 const bw=button.offsetWidth,bh=button.offsetHeight
 const cx=Math.min(w-bw/2-10,Math.max(bw/2+10,bx*w+(tx-w*.55)*.13))
 let cy=by*h+(ty-h*.5)*.12
 if(Math.abs(cy-point.y*h/700)<height*.52+bh*.6 && Math.abs(cx-point.x*w/800)<width*.46+bw*.5)
  cy=point.y<350?h*.82:h*.18
 const endX=cx-bw*.48
 button.style.translate=(cx-bw/2)+'px '+(cy-bh/2)+'px'
 $('.line path').setAttribute('d','M'+tx+' '+ty+' Q'+(tx+endX)/2+' '+((ty+cy)/2+h*.06)+' '+endX+' '+cy)
}
function nearest(e){
 const rect=air.getBoundingClientRect()
 let best=Infinity,idx=0
 samples.forEach(({x,y},i)=>{
  const gap=Math.hypot(e.clientX-rect.left-x*rect.width/800,e.clientY-rect.top-y*rect.height/700)
  const cost=gap+Math.abs(i/300-progress)*12
  if(cost<best){idx=i;best=cost}
 })
 return idx/300
}
air.onpointerdown=e=>{
 if(e.target.closest('button'))return
 drag=true;air.setPointerCapture(e.pointerId);focusOn(glide);position(nearest(e))
}
air.onpointermove=e=>{if(drag)position(nearest(e))}
air.onlostpointercapture=()=>drag=false
glide.onkeydown=e=>{
 const step={ArrowRight:.04,ArrowUp:.04,ArrowDown:-.04,ArrowLeft:-.04,Home:-1,End:1}[e.key]
 if(!step)return
 e.preventDefault();drag=true;position(Math.max(0,Math.min(1,progress+step)));drag=false
}
function nextAct(){
 current=(current+1)%acts.length
 renderAct()
 remember()
}
// The paper map and booking slip share a fixed sheet.
const atlas=$('#atlas')
const stops=[[24,34],[73,35],[26,73],[74,71]]
function printMap(){
 let state=21
 const random=()=>((state=state*16807%2147483647)/2147483647)
 const road='M-30 528 Q206 444 339 489 T641 483 T1000 467 Q1190 519 1430 414 M684 -20 Q753 176 678 310 T718 619 Q785 726 666 944'
 const hedges=['M-40 170L375 136 631 191 581 372 280 421 -23 347Z','M794 137L981 172 1300 109 1420 311 1220 421 829 369Z','M-30 606L255 538 607 576 621 796 372 875 -50 778Z','M833 543L1043 514 1377 560 1290 823 917 795 809 691Z']
 let ink=`<svg class="countryside" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 900" preserveAspectRatio="none" aria-hidden="true"><defs>
 <pattern id="hatch" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><path stroke="#417973" stroke-width="2" d="M0 0V9"/></pattern>
 <g id="oak"><path d="M-2 4L-3 20 1 19 2 5" fill="#273e42"/><path d="M0 8Q-16 12 -12 0Q-17 -8 -8 -9Q-6 -22 4 -15Q13 -16 12 -6Q22 8 5 9Z" fill="#528780" stroke="#143d49" stroke-width="1.6"/><path d="M-9 0l6 -6m-4 10 9 -10m-4 11 8 -9" stroke="#e7dab0" fill="none"/></g>
 <g id="house" stroke="#203d48" stroke-width="3" stroke-linejoin="round"><path fill="#f6e8c5" d="M0 0V-34L19 -56 40 -33V0ZM40 -33H96V0H40Z"/><path fill="#17627a" d="M18 -56H77L99 -33H40Z"/><path fill="#1c3742" d="M13 0V-22H24V0M49 -23H57V-12H49ZM72 -23H80V-12H72Z"/><path d="M59 -54V-66H68V-46" fill="#fff2cd"/></g>
 </defs><path fill="#c3cfac" d="M0 0H1400V900H0Z"/><path fill="url(#hatch)" opacity=".45" d="M0 0H1400V900H0Z"/>
 <path d="M1170 -25Q1050 125 1250 245T1244 590T1345 950" stroke="#037c97" stroke-width="40" fill="none"/>
 <path d="M1170 -25Q1050 125 1250 245T1244 590T1345 950" stroke="#91cdd1" stroke-width="35" fill="none"/>
 <path d="${road}" fill="none" stroke="#435351" stroke-width="34"/><path d="${road}" fill="none" stroke="#fff0c8" stroke-width="29"/>
 <path d="${road}" fill="none" stroke="#947d58" stroke-dasharray="5 13" stroke-width="2"/>`
 for(const [i,d] of hedges.entries()){
  ink+='<path d="'+d+'" fill="'+['#bad0a0','#98c3ad','#d8d39b','#abca99'][i]+'" stroke="#32564f" stroke-width="7"/>'
  const hedge=document.createElementNS('http://www.w3.org/2000/svg','path')
  hedge.setAttribute('d',d)
  const len=hedge.getTotalLength()
  for(let s=0;s<len;s+=12+random()*10){
   const {x,y}=hedge.getPointAtLength(s)
   ink+='<use href="#oak" transform="translate('+x+' '+y+') scale('+(.37+random()*.68)+')"/>'
  }
 }
 for(let i=0;i<1250;i++){
  let x=random()*1400,y=random()*900
  if(Math.abs(y-475)>52&&Math.abs(x-700)>60)ink+='<path fill="none" stroke="#35644e" stroke-width="1.5" opacity=".48" d="M'+Math.round(x)+' '+Math.round(y)+'l-4 -6m4 6 2 -8m1 8 5 -4"/>'
 }
 ink+='<g transform="translate(520 445)"><use href="#house"/><path fill="#fff2ce" stroke="#183748" stroke-width="3" d="M-7 0V-70H26V0ZM-11 -70L8 -127 30 -70Z"/><path stroke="#1c3949" stroke-width="4" d="M9 -128V-145M2 -137H16M9 -57V-41M9 -22V0"/></g>'
 ink+='<g transform="translate(831 473)"><use href="#house"/><path d="M-9 -28V-68H-45" stroke="#213a42" stroke-width="4" fill="none"/><path fill="#173a47" d="M-44 -62H-13V-33H-44Z"/><text x="-39" y="-40" font-size="24" fill="#ffcf47">★</text></g>'
 for(const [x,y] of [[62,414],[122,428],[713,215],[786,242],[1254,448],[395,533],[751,765],[658,812],[232,132],[1012,846]]){
  ink+='<use href="#house" transform="translate('+x+' '+y+') scale(.56)"/>'
 }
 ink+='<path d="M125 290Q320 40 529 281T930 280Q1220 240 1100 590T340 678" fill="none" stroke="#154054" stroke-width="3" stroke-dasharray="8 10" opacity=".62"/></svg>'
 const print=new Image()
 print.className='countryside';print.alt=''
 print.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(ink)
 atlas.innerHTML='<span class="landmark pub">The Star Inn</span><span class="landmark church">St Mary’s</span><div class="shadow"><img src="art/leaf.webp" alt=""></div>'+fields.map(([date,village,site],i)=>'<button class="field" style="left:'+stops[i][0]+'%;top:'+stops[i][1]+'%;rotate:'+[-6,5,3,-5][i]+'deg" data-field="'+i+'"><strong class="bill scuff">'+village+'</strong><span class="stamp scuff">'+date+'</span><small></small></button>').join('')
 atlas.prepend(print)
}
printMap()
function showList(){
 content.getAnimations().forEach(a=>a.finish())
 detail='list';remember()
 $('.rug')?.remove()
 main.classList.remove('landed')
 atlas.style.transform=''
 atlas.inert=false
 atlas.querySelectorAll('small').forEach((el,i)=>el.textContent=holds[i]?holds[i]+' held':'')
 content.innerHTML='<h2 class="bill rubbed">Fields & dates</h2><p>Sussex · Summer 2027 · Free entry</p>'
}
function land(){
 $('.sheet').getAnimations().forEach(a=>a.finish())
 const phone=matchMedia('(max-aspect-ratio:6/5)').matches
 const [x,y]=stops[field]
 main.classList.add('landed')
 atlas.inert=true
 atlas.style.transform='translate('+( (phone?50:24)-x )+'%,'+( (phone?18:54)-y )+'%) scale(1.78)'
 atlas.style.transformOrigin=x+'% '+y+'%'
}
function showField(){
 const [date,village,site,county,directions,access]=fields[field], held=holds[field]
 if(detail!=='field'){
  land()
  atlas.insertAdjacentHTML('afterend','<div class="rug gingham"><span></span></div>')
 }
 detail='field';remember()
 content.innerHTML='<button class="link" id="list">All fields</button><h2 class="bill scuff">'+site+'</h2><h3>'+village+' · Sat '+date+' 2027</h3><p>Gates at noon · Flying 2–3 pm · Free entry</p><p>'+directions+' '+access+'</p>'+
 (held?'<h3 role="status">'+held+(held===1?' place':' places')+' held on the grass</h3><small class="hint">Fictional show · '+(save()?'Saved in this browser only.':'Saved until you leave this page.')+'</small><a class="action" download="Bellamys-'+village+'.ics" href="'+calendar()+'">Add to calendar</a><button id="release">Release '+(held===1?'my place':'our places')+'</button>':
 '<div class="qty">Places on the grass <button aria-label="Fewer places" id="minus">−</button><output>'+count+'</output><button aria-label="More places" id="plus">+</button></div><button class="action" id="hold">Hold my place</button><small class="hint">Fictional show · Holds stay in this browser only.</small>')
 if(!held)quantity(0);else $('.rug span').textContent=held===1?'One place':held+' places'
}
function quantity(delta){
 count=Math.min(8,Math.max(1,count+delta));$('output').value=count;$('.rug span').textContent=count===1?'One place':count+' places'
 $('#minus').disabled=count===1;$('#plus').disabled=count===8
 $('#hold').textContent=count===1?'Hold my place':'Hold '+count+' places'
}
function calendar(){
 const date='2027'+['0612','0626','0710','0724'][field]
 return 'data:text/calendar;charset=utf-8,'+encodeURIComponent(['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Bellamy//Summer//EN','BEGIN:VEVENT','UID:'+date+'@bellamy.example','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART:'+date+'T130000Z','DTEND:'+date+'T140000Z','SUMMARY:Bellamy’s Flying Circus (fictional)','LOCATION:'+fields[field][2]+' - '+fields[field][1],'DESCRIPTION:Gates at noon. Bring a rug.','END:VEVENT','END:VCALENDAR',''].join('\r\n'))
}
function focusOn(el){el.focus({preventScroll:true})}
const posterTitle=document.title
function remember(){
 const title=page==='sky'?'':page==='acts'?acts[current][0]:detail==='field'?fields[field][2]:'Fields & dates'
 document.title=title?title+' | '+posterTitle:posterTitle
 if(restoring)return
 const address=page==='sky'?'':page==='acts'?'#act/'+current:detail==='field'?'#field/'+field:'#fields'
 if(location.hash!==address)history.pushState({page,field,current},'',address||location.pathname+location.search)
}
function go(to){
 const from=page
 drag=false
 if(to==='sky')main.classList.add('returning')
 $('#'+from).hidden=true
 $('#'+to).hidden=false
 page=main.dataset.page=to
 if(to==='acts'){current=0;renderAct()}
 else{delete main.dataset.act;trail.setAttribute('d',homeTrail)}
 if(to==='tour')showList()
 if(to==='sky')main.classList.remove('landed')
 window.scrollTo(0,0)
 if(to!=='sky')$('#'+to).tabIndex=-1
 focusOn(to==='sky'?$('#sky '+(from==='acts'?'.burst':'.notice')):$('#'+to))
 remember()
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.dataset.go)return go(b.dataset.go)
 if(b.dataset.field!==undefined){field=+b.dataset.field;count=1;showField();focusOn($('#tour'))}
 switch(b.id){
 case 'next':nextAct();break
 case 'list':showList();focusOn($('[data-field="'+field+'"]'));break
 case 'plus':quantity(1);break
 case 'minus':quantity(-1);break
 case 'hold':holds[field]=count;showField();focusOn($('.action'));break
 case 'release':delete holds[field];save();showField();focusOn($('#hold'));break
 }
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&page!=='sky'){
 if(page==='tour'&&detail==='field')$('#list').click()
 else go('sky')
 }
})
main.addEventListener('pointermove',e=>{
 if(calm.matches||page!=='sky')return
 const box=crowd.getBoundingClientRect()
 if(Math.hypot(e.clientX-box.x-box.width*.57,e.clientY-box.y-box.height*.2)<box.width*.15)wave()
 if(e.pointerType!=='mouse')return
 $('.arm').style.rotate=((e.clientY/innerHeight-.5)*8)+'deg'
 craft.style.setProperty('--dx',(e.clientX/innerWidth-.5)*16+'px')
 craft.style.setProperty('--dy',(e.clientY/innerHeight-.5)*12+'px')
})
crowd.onclick=()=>{if(page!=='sky'||calm.matches)return;current=0;animate($('.arm'),[{transform:'rotate(0deg)'},{transform:'rotate(-14deg)'},{transform:'rotate(0deg)'}],1150);animate(crowd,[{rotate:'0deg'},{rotate:'-3deg'},{rotate:'2deg'},{rotate:'0deg'}],780);wave();animate(craft,[{transform:'none'},{transform:'translate(-46%,22%) rotate(-8deg)',offset:.35},{transform:'translate(-190%,15%)',opacity:1,offset:.62},{transform:'translate(-210%,10%) scale(.01)',opacity:0,offset:.63},{transform:'translate(120%,-30%)',opacity:1,offset:.64},{transform:'none',opacity:1}],2650);setTimeout(hats,390)}
window.addEventListener('resize',()=>{if(page==='tour'&&detail==='field')land();if(page==='acts'){const t=progress;renderAct();position(t)}})
craft.onclick=()=>{if(page==='sky')go('acts');else if(page==='acts')$('#next').click()}
 
let restoring=false
function restore(){
 const [kind,id]=location.hash.slice(1).split('/')
 const to=kind==='act'&&acts[+id]?'acts':kind==='fields'||kind==='field'&&fields[+id]?'tour':'sky'
 restoring=true
 try{
  if(page!==to)go(to)
  if(page==='acts'){current=+id;renderAct();remember()}
  if(page==='tour'){
   if(kind==='field'){field=+id;count=1;showField();focusOn($('#tour'))}
   else{showList();focusOn($('#tour'))}
  }
 }finally{restoring=false}
}
addEventListener('popstate',restore)
if(location.hash)restore()
