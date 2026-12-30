const $=s=>document.querySelector(s)
const crew=[
 {id:'bear',name:'Biscuit',ward:'Stuffing ward'},
 {id:'bunny',name:'Pip',ward:'Patch ward'},
 {id:'duck',name:'Puddle',ward:'Wing ward'},
 {id:'box',name:'Post a toy'}
]
const lobby=$('#lobby'),room=$('#room'),calm=matchMedia('(prefers-reduced-motion:reduce)')
const names=['<span class="stitched">Biscuit</span>','<span class="band">Pip</span>','<span class="ticket">Puddle</span>','<span class="tag twill">Post a toy</span>']
const eyes=[[[38.1,36.2],[63.5,31.5]],[[36.4,50.2],[59.4,48.3]],[[35.5,39.9],[61.7,34.7]]]
const fabrics=['mint','lemon','cherry']
let repaired=[false,false,false],fabric=0,active=-1,busy=false
try{[repaired,fabric]=JSON.parse(localStorage.mochiRepairs)}catch{}
function save(){
 try{localStorage.mochiRepairs=JSON.stringify([repaired,fabric])}catch{}
}
const picture=(id,cls='')=>`<img draggable="false" class="${cls}" src="art/${id}.webp" alt="">`
const wingWrap='<span class="strap gauze"></span><span class="sling gauze"></span>'
function heals(i){
 return ['<span class="fixedFoot"></span>',`<span class="earPatch applique ${fabrics[fabric]} sewn"></span>`,wingWrap][i]
}
function drawBench(){
 $('#patients').innerHTML=crew.map((p,i)=>`<button data-i="${i}" class="patient ${p.id}" aria-label="${i===3?p.name:p.name+(repaired[i]?', mended, visit again':', '+p.ward)}"><span class="figure"><span class="body"><span class="portrait">${picture(p.id)}${(eyes[i]||[]).map(([x,y])=>`<i class="eye" style="left:${x}%;top:${y}%;background-image:url(art/${p.id}.webp);background-position:${(x-4)/.92}% ${(y-4)/.92}%"></i>`).join('')}${repaired[i]?heals(i):''}</span>${names[i]}</span></span></button>`).join('')
 document.querySelectorAll('.patient').forEach((b,i)=>b.onclick=()=>travel(i))
}
lobby.classList.add('grain')
$('.decor').innerHTML='<i style="left:35%;top:8%;--c:#ffbd51;--s:3vw;--r:16deg"></i><i style="left:2%;top:39%;--c:#ff859e;--s:2.6vw;--r:15deg"></i><svg viewBox="0 0 80 76" style="width:4%;left:64%;top:9%"><use href="#heart"/></svg>'
drawBench()
let tracking=false
lobby.onpointermove=e=>{
 if(tracking||calm.matches||busy)return
 tracking=true
 requestAnimationFrame(()=>{
 document.querySelectorAll('.patient:not(.box)').forEach(b=>{
  const r=b.getBoundingClientRect(),x=Math.tanh((e.clientX-r.left-r.width/2)/r.width*2),y=Math.tanh((e.clientY-r.top-r.height*.4)/r.height*2)
  b.style.setProperty('--look',x*1.8+'deg');b.style.setProperty('--dx',x*5+'%');b.style.setProperty('--dy',y*5+'%')
 })
 tracking=false
 })
}

function move(el,frames,d=400,ease='cubic-bezier(.5,0,.15,1)'){
 return el.animate(frames,{duration:calm.matches?0:d,easing:ease,fill:'both'})
}
function pop(el){move(el,[{scale:'1'},{scale:'1.08 .88'},{scale:'.96 1.07'},{scale:'1'}],430).finished.then(a=>a.cancel())}
const back='<button class="back twill words" data-home>Waiting room</button>'
const $all=s=>[...document.querySelectorAll(s)]
function travel(i=-1){
 if(busy)return
 busy=true
  recordView('room', i<0, i)
 const out=i<0
 if(!out)active=i
 const old=out?room:lobby,next=out?lobby:room
 old.inert=true;next.inert=true
 if(out)drawBench()
 else{
  room.className=['stuff','cut','scan','packing'][i]+' grain'
  room.innerHTML=back
  ;[bearWard,pipWard,duckWard,packTable][i]()
  $('.back').onclick=()=>travel()
 }
 const bench=$('.'+crew[active].id+' .portrait')
 lobby.classList.add('visited')
 old.hidden=true
 next.hidden=false
 if(out)room.replaceChildren()
 next.inert=false;busy=false
 ;(out?bench.closest('button'):$('.back')).focus({preventScroll:true})
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!room.hidden)travel()})
function tell(title,message,done=false){
 $('.directions').innerHTML=`<h2>${title}</h2><p>${message}</p>`
 if(done){
  if(active<3){repaired[active]=true;save()}
  $('.back').focus({preventScroll:true})
 }
}
const textArea='<div class="directions words" aria-live="polite"></div>'
// A moving stitch has one focusable destination. Drag through the points or tap each one.
function stitch(host,points,thread,complete){
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('class','stringPath');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none')
 const needle=document.createElement('button')
 needle.className='needle'
 host.append(svg,needle)
 let index=0,drag=false,ignore=false
 function position(){
  const [x,y]=points[index]
  Object.assign(needle.style,{left:x+'%',top:y+'%'})
  needle.setAttribute('aria-label','Sew stitch '+(index+1))
  svg.innerHTML=points.map(([a,b],j)=>`<ellipse cx="${a}" cy="${b}" rx="1.8" ry="1.8" fill="#59231e" opacity="${j<index?.2:.65}"/>`).join('')+`<polyline points="${points.slice(0,index).map(p=>p.join(',')).join(' ')}" stroke="${thread}"/>`
 }
 function go(){
  if(index>=points.length)return
  index++
  if(index===points.length){
   drag=false;needle.remove()
   svg.innerHTML=`<polyline points="${points.map(p=>p.join(',')).join(' ')}" stroke="${thread}"/>`
   complete()
  }else position()
 }
 needle.onclick=e=>{if(!ignore||e.detail===0)go();ignore=false}
 needle.onpointerdown=e=>{drag=true;ignore=false;needle.setPointerCapture(e.pointerId);go();ignore=true}
 needle.onpointermove=e=>{if(!drag||index===points.length)return
  const r=needle.getBoundingClientRect()
  if(Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)<Math.min(22,r.width*.43))go()
 }
 needle.onlostpointercapture=()=>drag=false
 position()
}
// Tap is sufficient, but the cloth and packing supplies can also be carried.
function carry(el,dest,drop){
 let startX,startY,moved=false
 el.onpointerdown=e=>{
  if(el.disabled||el.inert)return
  startX=e.clientX;startY=e.clientY;moved=false
  el.setPointerCapture(e.pointerId)
 }
 el.onpointermove=e=>{
  if(!el.hasPointerCapture(e.pointerId))return
  let x=e.clientX-startX,y=e.clientY-startY
  if(Math.hypot(x,y)>8)moved=true
  if(moved){el.style.animation='none';el.style.zIndex=8;el.style.translate=x+'px '+y+'px'}
 }
 el.onpointercancel=()=>{el.style.translate='';el.style.animation='';el.style.zIndex=''}
 el.onpointerup=e=>{
  if(!moved)return
  const r=dest.getBoundingClientRect()
  const hit=e.clientX>=r.left-28&&e.clientX<=r.right+28&&e.clientY>=r.top-28&&e.clientY<=r.bottom+28
  if(hit)drop()
  else el.onpointercancel()
  el.addEventListener('click',e=>{e.stopImmediatePropagation()},{capture:true,once:true})
  moved=false
 }
}
function flyTo(el,dest,fn){
 const r=el.getBoundingClientRect(),t=dest.getBoundingClientRect()
 const a=move(el,[{transform:'none'},{transform:`translate(${t.left+t.width/2-r.left-r.width/2}px,${t.top+t.height/2-r.top-r.height/2}px) scale(${t.width/r.width})`}],450)
 a.finished.then(()=>{a.cancel();fn()})
}
function bearWard(){
 room.insertAdjacentHTML('beforeend',`<div class="quilt"></div>${textArea}
 <div class="paw target">${picture('paw')}<div class="tear"><div class="split"></div></div></div>
 <div class="yarn">${spool()}</div>`)
 const paw=$('.paw'),tear=$('.tear')
 if(repaired[0]){tear.remove();return finish()}
 tell('Biscuit’s paw','One leap off the bunk bed. One split seam. Push each bit of fluff back into the paw.')
 for(let i=2;i>=0;i--){
  const tuft=document.createElement('button')
  tuft.className='fluff f'+i;tuft.setAttribute('aria-label','Push fluff into the seam')
  tuft.innerHTML=picture('fluff')
  paw.append(tuft)
  let x,y
  tuft.onpointerdown=e=>{x=e.clientX;y=e.clientY;tuft.setPointerCapture(e.pointerId)}
  tuft.onpointermove=e=>{if(!tuft.hasPointerCapture(e.pointerId))return
   tuft.style.translate=(e.clientX-x)*.6+'px '+(e.clientY-y)*.6+'px'
   if(Math.hypot(e.clientX-x,e.clientY-y)>38)tuft.click()
  }
  tuft.onclick=()=>{
   if(tuft.disabled)return
   tuft.disabled=true
   move(tuft,[{scale:1},{scale:.1,translate:'-22% 24%',opacity:0}],300).finished.then(()=>{
    tuft.remove()
    if(!paw.isConnected||busy||paw.querySelector('.fluff'))return
    tell('A ladder stitch','Follow the bright dot across the split. Drag the thread or tap one stitch at a time.')
    stitch(tear,Array.from({length:12},(_,i)=>[i%4===0||i%4===3?25:75,9+Math.floor(i/2)*16]),'#a72d4f',()=>{
     tell('Pull gently','Take hold of the red spool and pull the two sides together.')
     const spool=$('.yarn')
     spool.innerHTML='<button aria-label="Pull the thread snug" class="squish">'+spool.innerHTML+'</button>'
     const knot=$('.yarn button')
     knot.onpointerdown=e=>{x=e.clientX;knot.setPointerCapture(e.pointerId)}
     knot.onpointermove=e=>{if(knot.hasPointerCapture(e.pointerId)&&Math.abs(e.clientX-x)>26)knot.click()}
     knot.onclick=()=>{
      if(knot.disabled)return
      knot.disabled=true
      move(tear,[{scale:'1 1'},{scale:'.02 1',opacity:0}],550).finished.then(()=>tear.remove())
      move(spool,[{rotate:'0deg'},{rotate:'-45deg'},{rotate:'0deg'}],550)
      finish()
     }
    })
   })
  }
 }
 function finish(){tell('Paw sorted','The ladder disappears into the fold. Biscuit has agreed to sleep on the bottom bunk.',true)}
}
function pipWard(){
 room.insertAdjacentHTML('beforeend',`<div class="mat"></div><div class="ruler"></div><div class="rabbit target">${picture('bunny')}<span class="earPatch"></span></div>${textArea}<div class="scraps"></div>`)
 const patch=$('.rabbit .earPatch')
 if(repaired[1]){patch.className='earPatch applique sewn '+fabrics[fabric];return finish()}
 tell('Pip’s ear','A zip caught the old patch in the wash. Pick a scrap for a fresh one.')
 fabrics.forEach((print,i)=>{
  const piece=document.createElement('button')
  piece.className='piece applique '+print
  piece.setAttribute('aria-label',['Mint polka dots','Lemon stripes','Cherry checks'][i])
  $('.scraps').append(piece)
  carry(piece,patch,()=>{piece.click();$('.place')?.click()})
  piece.onclick=()=>{
   fabric=i
   $all('.piece').forEach(b=>b.disabled=true)
   piece.style.zIndex=5
   tell('Line it up','Lay the patch over the worn spot on Pip’s floppy ear.')
   const spot=document.createElement('button')
   spot.className='place';spot.setAttribute('aria-label','Lay the patch on the ear');patch.append(spot)
   spot.focus({preventScroll:true})
   spot.onclick=()=>{
    spot.disabled=true
    flyTo(piece,patch,()=>{
     if(!patch.isConnected||busy)return
     piece.remove();spot.remove();patch.className='earPatch applique '+print
     tell('Around the edge','Stitch through the patch and the ear. Follow the glowing dot all the way round.')
     stitch(patch,[[12,12],[38,12],[63,12],[88,12],[88,38],[88,63],[88,88],[63,88],[38,88],[12,88],[12,63],[12,38],[12,12]],'#8c2741',()=>{
      patch.innerHTML='';patch.classList.add('sewn');finish()
     })
    })
   }
  }
 })
 function finish(){tell('Two good ears','Pip can hear the biscuit tin opening from three rooms away.',true)}
}
function spool(){return `<svg aria-hidden="true" viewBox="0 0 210 126">
 <defs>
 <linearGradient id="wood"><stop stop-color="#bc6536"/><stop offset=".26" stop-color="#ffe5ad"/><stop offset=".6" stop-color="#f4b76a"/><stop offset="1" stop-color="#a25426"/></linearGradient>
 <linearGradient id="yarn"><stop stop-color="#220218" stop-opacity=".45"/><stop offset=".27" stop-color="#fff" stop-opacity=".45"/><stop offset=".63" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#300621" stop-opacity=".56"/></linearGradient>
 </defs>
 <path d="M51 77C166 149 177 61 131 68S124 138 201 91" fill="none" stroke="var(--floss)" stroke-width="4" stroke-linecap="round"/>
 <g transform="rotate(-19 56 62)">
 <rect x="13" y="92" width="91" height="19" rx="9" fill="url(#wood)"/>
 <rect x="20" y="25" width="76" height="73" rx="8" fill="var(--floss)"/>
 ${Array.from({length:21},(_,i)=>`<path d="M21 ${28+i*3.2}q38 ${i%3+4} 74 0" stroke="#ffeedc" opacity=".35" stroke-width="1.5" fill="none"/>`).join('')}
 <rect x="20" y="25" width="76" height="73" rx="8" fill="url(#yarn)"/>
 <rect x="13" y="13" width="91" height="17" rx="8" fill="url(#wood)"/>
 <ellipse cx="58" cy="15" rx="44" ry="8" fill="#ffdb98"/><ellipse cx="58" cy="15" rx="13" ry="4" fill="#9d582a"/>
 </g></svg>`}
function duckWard(){
 room.insertAdjacentHTML('beforeend',`<div class="glow"></div><div class="stars"></div>${textArea}
 <div class="xduck target">${picture('duck')}<svg class="bones" viewBox="0 0 500 500" aria-hidden="true">
 <g fill="none" stroke="#bbfff7" stroke-width="8" stroke-linecap="round">
 <path d="M215 274Q247 344 232 428M177 430L201 384M332 431L288 391M173 307L81 328M321 301L357 336M383 366L413 390"/>
 <path d="M161 324Q216 298 306 316M163 351Q237 320 309 346M173 378Q219 352 297 372"/>
 <circle cx="232" cy="164" r="86"/><circle cx="177" cy="201" r="15"/><circle cx="304" cy="174" r="15"/>
 </g><path fill="#fc91a6" d="M256 365 C188 329 237 302 256 326 C275 302 321 332 256 365Z"/>
 </svg></div><button class="cord" aria-label="Pull the light cord"><span></span></button>`)
 const toy=$('.xduck'),cord=$('.cord')
 if(repaired[2]){toy.insertAdjacentHTML('beforeend',wingWrap);cord.remove();return finish()}
 tell('Puddle’s X‑ray','Someone picked Puddle up by one wing. Pull the yellow cord so we can look inside.')
 cord.onpointerdown=e=>{cord.setPointerCapture(e.pointerId);cord.dataset.y=e.clientY}
 cord.onpointermove=e=>{if(cord.hasPointerCapture(e.pointerId)&&e.clientY-cord.dataset.y>22)cord.click()}
 cord.onclick=()=>{
  cord.disabled=true;room.classList.add('lit')
  tell('Spot the gap','Two button eyes. One marshmallow heart. Can you find the loose joint in the droopy wing?')
  toy.insertAdjacentHTML('beforeend','<button class="joint" aria-label="Loose wing joint"></button>')
  $('.joint').onclick=()=>{
   $('.joint').remove();room.classList.remove('lit')
   tell('A little lift','Tuck the wing into a sling. Lift the roll of gauze up to the shoulder, or tap it.')
   toy.insertAdjacentHTML('beforeend','<button class="roll gauze" aria-label="Wrap the wing"></button>')
   const roll=$('.roll')
   roll.onpointerdown=e=>{roll.setPointerCapture(e.pointerId);roll.dataset.start=e.clientY}
   roll.onpointermove=e=>{if(roll.hasPointerCapture(e.pointerId)){
    const d=Math.min(0,e.clientY-roll.dataset.start)
    roll.style.translate=d*.6+'px '+d+'px'
    if(d<-50)roll.click()
   }}
   roll.onclick=()=>{
    roll.remove();toy.insertAdjacentHTML('beforeend',wingWrap)
    move($('.strap'),[{scale:'1 0'},{scale:'1 1'}],440)
    tell('Pin the sling','Fasten the soft pink heart to keep the sling in place.')
    $('.sling').innerHTML='<button class="pin" aria-label="Fasten the heart"></button>'
    $('.pin').onclick=()=>{$('.pin').remove();pop(toy);finish()}
   }
  }
 }
 function finish(){tell('Cleared for waddling','No flying until Friday. Puddle has asked us to put that in writing.',true)}
}
let note=['','',''],stage=0
function packTable(){
 room.insertAdjacentHTML('beforeend',`<div class="tablecloth gingham"></div>${textArea}
 <div class="carton target">${picture('open','empty')}<div class="nest"></div><div class="passenger"></div><div class="slip"></div></div>
 <button class="supply paper" aria-label="Line the box with tissue">${picture('tissue')}</button>
 <button class="supply cargo" aria-label="Set Biscuit inside">${picture('bear')}${repaired[0]?heals(0):''}</button>
 <button class="supply twine" aria-label="Tie the parcel">${picture('string')}</button>
 <div class="label words"></div>`)
 const label=$('.label'),box=$('.carton'),paper=$('.paper'),cargo=$('.cargo'),twine=$('.twine')
 function step(){
  if(!box.isConnected)return
  ;[paper,cargo,twine].forEach((b,i)=>{b.disabled=stage!==[0,1,3][i];b.classList.toggle('ready',!b.disabled)})
  label.classList.toggle('writing',stage===2)
  label.innerHTML=stage<2?'<strong>Care label</strong><span>For the mender</span>':''
  if(stage>=1){paper.hidden=true;$('.nest').innerHTML=picture('tissue')}
  if(stage>=2){cargo.hidden=true;$('.passenger').innerHTML=cargo.innerHTML}
  if(stage>=3){label.hidden=true;$('.slip').innerHTML='<i></i>'}
  if(stage===0)tell('Pack a toy','Mochi is pretend. Ask a grown-up to agree on repairs with a real mender. First, line the box with tissue.')
  if(stage===1)tell('In you go','Take a photo before posting. Now tuck Biscuit into the paper nest, ears and all.')
  if(stage===2){
   tell('A note for the mender','Write on the label, then tuck it in. A grown-up can add contact details on paper.')
   label.innerHTML='<strong>Care label</strong>'+['Name','Please mend','Keep as it is'].map((s,i)=>`<label>${s}<input maxlength="65" placeholder="${['Biscuit','My paw','My wonky smile'][i]}"></label>`).join('')+'<button class="step vinyl">Tuck it in</button>'
   $all('.label input').forEach((el,i)=>{el.value=note[i];el.oninput=()=>note[i]=el.value})
   $('.step').onclick=()=>{label.classList.remove('words');put(label,$('.slip'))}
  }
  if(stage===3)tell('One last bow','Wind the red and white twine round the box. Give it a tug to tie it up.')
  if(stage===4){
   twine.hidden=true
   box.innerHTML=picture('box')
   pop(box)
   tell('Ready for the post','Use tape for the real trip. Copy the mender’s address, add a return address and keep the tracking receipt.')
   $('.directions').insertAdjacentHTML('beforeend','<button class="step vinyl">Save care label</button>')
   $('.step').onclick=saveNote
   room.insertAdjacentHTML('beforeend','<button class="again words twill">Pack again</button>')
   $('.again').onclick=()=>{stage=0;room.innerHTML=back;packTable();$('.back').onclick=()=>travel()}
  }
 }
 function put(el,dest){
  if(el.inert)return
  el.inert=true
  flyTo(el,dest,()=>{if(box.isConnected&&!busy){stage++;step()}})
 }
 paper.onclick=()=>put(paper,$('.nest'))
 cargo.onclick=()=>put(cargo,$('.passenger'))
 twine.onclick=()=>put(twine,box)
 for(const el of [paper,cargo,twine])carry(el,box,()=>el.click())
 step()
}
function saveNote(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob(['Mochi Toy Hospital\n\n'+note.map((v,i)=>['Name','Please mend','Keep as it is'][i]+'\n'+(v||'________________________')+'\n\n').join('')+'Grown-up’s contact details and return address\n\n________________________\n\n________________________']))
 a.download='mochi-care-label.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}

// Home starts a new visit. Back restores the scene it came from.
function readAddress(){
  const [view,number]=location.hash.slice(1).split('/')
  if(!['room'].includes(view))return {}
  const count=crew.length
  const id=Number(number)-1
  if(!Number.isInteger(id)||id<0||id>=count)return {}
  return {view,id}
}
if(!history.state && location.hash)history.replaceState(readAddress(),'')
let restoring=false
const siteTitle=document.title
function recordView(view, closing, id){
  document.title=closing ? siteTitle : (crew[id].ward||crew[id].name)+' — '+siteTitle
  if(restoring)return
  const path=view+'/'+(id+1)
  history.pushState(closing ? {} : {view,id},'',closing ? location.href.split('#')[0] : '#'+path)
  window.scrollTo(0,0)
}
addEventListener('popstate',()=>{
  if(!history.state?.view)document.title=siteTitle
  function sync(){
    if(busy){setTimeout(sync,40);return}
    const {view,id}=history.state||readAddress()
    if(room.hidden===!view && (!view||active===id))return
    restoring=true
    try{
      travel(view ? id : -1)
    }finally{restoring=false}
  }
  sync()
})

if(history.state?.view)dispatchEvent(new PopStateEvent('popstate'))
