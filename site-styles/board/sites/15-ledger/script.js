const months='January February March April May June July August September October November December'.split(' ')
const names=['Clover','Willow','Pear','Brook','Bramble','Poppy']
const queens=['Ada','Ivy','Dot','Nell','Maud','Rose']
const mothers=['Mabel','Ada','Ivy','Mabel','Hettie','Nell']
const born=[1984,1985,1986,1984,1985,1986]
const origin=[
'Ada came from the old orchard before they felled it. Her daughters sit still on the comb. I can work this box in shirtsleeves.',
'Ivy has her mother’s yellow bands. Look for her on the shady side, usually two frames in from the wall.',
'Dot arrived in a matchbox with six attendants, tucked inside Bill’s coat. She is the smallest queen I’ve ever marked.',
'Nell and Ada are sisters. Only Nell’s lot take exception to the lawn mower. I leave a long strip here.',
'Maud’s family has lived in straw since Grandad’s day. We weigh the whole skep, board and all, with the spring balance.',
'Rose came from a cell on Nell’s bottom bar. We watched her first flight from the kitchen step, tea going cold.'
]
const weather=['Hard frost, clear sky','Sleet before noon','Bright, cold wind','Showers, then sun','Still and warm','Sunny, light west wind','Close, thunder late','Hot and dry','Mist over the brook','Wet, blustery','Low cloud, drizzle','Frost in the hollows']
const temp=[2,4,9,13,18,22,25,24,17,12,7,3]
const notes=[
'Found a wren asleep under the lid of Clover. Put the lid back.',
'First yellow pollen on Willow. The hazel by the gate is out.',
'Hefted the boxes. Brook is light again. Gave them the last of the fondant.',
'The pear opened on Tuesday. By Wednesday you could hear it from the lane.',
'Willow went over the hedge at dinner. Brought them home in the laundry basket.',
'Clover in full bloom. Caught the Pear swarm in Mrs Bell’s apple tree.',
'Lime trees humming till dusk. Even the dog came out to listen.',
'Last spin of the extractor. The handle came off in Arthur’s hand.',
'Left the ivy to the bees. It makes a honey you could stand a nail in.',
'Mouse guards on. Found my missing pencil inside the roof of Poppy.',
'Washed forty jars in the kitchen sink. Only one label put up a fight.',
'Snow on all six roofs. Made a clean copy of the sums and lost it.'
]
const jars=[12,8,10,14,18,36,49,52,38,24,19,32]
const weights=[
[32,30,34,28,24,31],[30,28,32,26,23,29],[28,27,31,24,22,27],[32,31,35,29,25,32],
[40,34,42,36,29,39],[46,42,38,44,32,48],[51,47,45,49,35,52],[43,41,42,40,33,46],
[41,40,41,39,32,44],[39,38,40,36,30,41],[37,35,38,33,28,39],[35,33,36,31,26,36]]
const honey={4:[3,0,4,2,0,3],5:[8,6,4,7,0,9],6:[12,10,9,11,0,13],7:[9,8,7,8,0,10]}
const stings={2:[0,0,0,1,0,0],3:[1,0,0,0,0,0],4:[0,2,0,1,0,0],5:[0,1,2,0,0,1],6:[1,0,0,3,0,0],7:[0,1,1,0,0,2],8:[0,0,0,1,0,0]}
const blank=[0,0,0,0,0,0],sum=a=>a.reduce((x,y)=>x+y,0)
const ledger=months.map((_,i)=>[weights[i],honey[i]||blank,blank.map((_,h)=>+(i===4&&h===1||i===5&&h===2)),stings[i]||blank])
const labels=['Hive weight','Honey taken','Swarms','Stings']
const leaf=document.querySelector('main'),nav=document.querySelector('nav'),visitor=document.querySelector('#visitor')
let month=5,place='book',hive=0
const pauseBees=new IntersectionObserver(entries=>{
 for(const entry of entries)entry.target.style.animationPlayState=entry.isIntersecting?'running':'paused'
})
const stamp=()=>`<button class="stamp" data-go="year" aria-label="See 1986 totals">1986</button>`
const snow=()=>[0,11].includes(month)
const art=h=>`<img class="house" src="h${h}.webp" alt="">`
const flower=()=>'<div class="flower"><img src="'+(month===5?'clover':'plant'+month)+'.webp" alt=""><i class="tape"></i></div>'
const back=()=>`<button class="back" data-home data-go="book">All hives</button>`
function book(){
return `<header><h1>Apiary Ledger</h1>${stamp()}${flower()}
<div class="weather"><strong>${months[month]}</strong><span>${weather[month]} · ${temp[month]}°C</span></div></header>
<section class="register" role="table" aria-label="Monthly observations">
<div class="key" role="row"><div class="hint" role="columnheader">Open a hive</div>${labels.map((l,i)=>`<div role="columnheader"><span>${l}</span><em>${['Wt.','Crop','Swarm','Sting'][i]}</em>${i<2?' <small>kg</small>':''}</div>`).join('')}</div>
${[...names,'Total'].map((n,h)=>`<div role="row" class="column ${h===6?'total':''}"><span role="rowheader">${h===6?'<b>Total</b>':`<button data-h="${h}">${art(h)}<b>${n}</b></button>`}</span>${ledger[month].map((row,i)=>`<div role="cell" aria-label="${n}, ${labels[i]}, ${h===6?sum(row):row[h]}">${h===6?sum(row):row[h]||'–'}</div>`).join('')}</div>`).join('')}</section>
<footer>${[11,0,1].includes(month)?'':'<i class="scout"></i>'}<p>${notes[month]}</p><button class="sales" data-go="year">${jars[month]} jars sold <span>Year’s accounts</span></button></footer>
${[1,3,8,10].includes(month)?'<i class="ring"></i>':'<img class="wax" alt="" src="wax.webp">'}`
}
const calm=matchMedia('(prefers-reduced-motion: reduce)')
const ink=['#3f5660','#414b68','#37513a','#65516a','#325722','#215642','#54521c','#763c24','#524364','#75452a','#493830','#294e63']
const actions=['Lift the roof','Slide the lid','Look in the swarm','Tip the lid back','Look underneath','Unhook the roof']
const mark=['green','blue','white','green','blue','white']
const qFrame=[1,2,0,3,0,2]
const heights=[30,16,34,23,62,29]
const seam=['0 24%,11% 25%,50% 30%,91% 24%,100% 26%','0 3%,11% 4%,44% 16%,92% 14%,100% 14%','','0 13%,9% 16%,39% 23%,91% 19%,100% 17%','','0 28%,14% 28%,59% 29%,93% 27%,100% 26%']
const aspect=['445/481','414/483','501/494','458/462','444/488','443/487']
const garden=['In the clover meadow','Beside the willow','Mrs Bell’s apple tree','Down by the brook','Under the straw','At the kitchen step']
const findNotes=['Ada likes the warm outer comb.','Ivy keeps to the shade.','Dot is in the thick of it.','Nell favours the far wall.','Maud is between the wax tongues.','Rose stays near the middle.']
let lifted=false,frame=0,found=false,busy=false
function curve(){
 const vals=weights.map(w=>w[hive]),x=i=>31+i*55,y=v=>134-(v-20)*3
 const line=vals.map((v,i)=>i?`Q${x(i)-29} ${(y(v)+y(vals[i-1]))/2+(i%2?4:-4)} ${x(i)} ${y(v)}`:`M31 ${y(v)}`).join(' ')
 return `<section class="curve"><h2>Weight at month’s end <small>kg</small></h2><svg class="graph" viewBox="0 0 668 158" role="group" aria-label="Monthly weights">${[30,40,50].map(v=>`<path d="M4 ${y(v)}h660" stroke="var(--rule)"/>`).join('')}<path d="${line}" stroke="var(--green)" fill="none" stroke-width="2.4"/><path d="${line}" transform="translate(0 1.5)" stroke="var(--green)" stroke-opacity=".35" fill="none"/>${vals.map((v,i)=>`<g role="button" tabindex="0" data-month="${i}" aria-label="${months[i]}, ${v} kg"><rect x="${x(i)-26}" y="1" width="52" height="155" fill="transparent" rx="8"/><circle cx="${x(i)}" cy="${y(v)}" r="${i===month?6:4}" fill="${month===i?'#a14324':'var(--green)'}"/><text x="${x(i)}" y="${y(v)-10}">${v}</text><text x="${x(i)}" y="152">${months[i][0]}</text></g>`).join('')}</svg></section>`
}
function workers(n,box=[6,13,85,68]){
 return Array.from({length:n},(_,i)=>`<i class="worker" style="left:${box[0]+((i*37+frame*7)%101)*box[2]/101}%;top:${box[1]+((i*23+7*frame)%83)*box[3]/83}%;--delay:-${i*1.7}s;--angle:${i*77}deg"></i>`).join('')
}
function mother(){
 const pos=[[32,45],[65,37],[49,55],[23,58],[57,51],[55,64]][hive]
 return `<button class="mother ${found?'spotted':''}" data-action="queen" aria-label="Queen ${queens[hive]}, ${mark[hive]} dot" style="left:${pos[0]}%;top:${pos[1]}%;--paint:${['#22a951','#1989dc','#fff'][hive%3]}"><img src="queen.webp" alt=""><i></i></button>`
}
function inside(){
 if(hive===2||hive===4)return `<div class="wild"><img src="${hive===2?'branch':'skep'}.webp" alt="${hive===2?'A swarm on an apple bough':'Comb beneath the skep'}">${workers(16,hive===2?[37,34,24,45]:[21,26,51,49])}${mother()}</div>`
 return `<div class="bars" ${frame?'inert':''}>${[1,2,3].map(i=>`<button data-frame="${i}" aria-label="Pull frame ${i}">${i}</button>`).join('')}</div>
 <div class="comb"><img src="comb.webp" alt="Capped wax and open honey cells">${workers(14)}${frame===qFrame[hive]?mother():''}</div>`
}
function instruction(){
 if(!lifted)return ['The zinc is warm already.','Push from the left edge.','June, the day the apple tree started humming.','Mind the water below.','No frames here. They built the comb themselves.','Lift the gable by its corner.'][hive]
 if(found)return `There’s ${queens[hive]}! ${mothers[hive]}’s daughter, marked in ${born[hive]}.`
 if(hive===2||hive===4||frame)return `${frame&&frame!==qFrame[hive]?['','Only workers on this side.','Pollen and a little honey.','No queen here.'][frame]:findNotes[hive]+' Look for a '+mark[hive]+' dot.'}`
 return 'Pull a numbered frame'
}
function colony(){
 const h=hive,normal=h!==2&&h!==4,d=ledger[month]
 return `${back()}<div class="visit v${h} ${lifted?'lifted':''} ${frame?'pulled':''}" style="--seam:${seam[h]||'0 0,100% 0'};--edge:${heights[h]}%;--shape:${aspect[h]}">
 <div class="story"><h1>${names[h]}</h1><h2>${garden[h]}</h2><p>${origin[h]}</p></div>
 <div class="stage">${[0,3].includes(h)?`<img class="land" src="${h?'brook':'meadow'}.webp" alt="">`:''}
 <div class="model"><img class="house" src="h${h}.webp" alt="${names[h]} hive">
 ${normal?`<button class="lid" tabindex="-1" aria-label="${actions[h]}" data-action="roof"><img src="h${h}.webp" alt=""></button>`:''}
 <div class="inside" ${lifted?'':'inert'}>${inside()}</div></div></div>
 <div class="field"><p class="instruction" aria-live="polite">${instruction()}</p>
 <button class="operate" data-action="roof">${frame?'Put frame '+frame+' back':lifted?['Close the hive','Slide it shut','Close Pear','Lower the lid','Set it down','Hook it shut'][h]:actions[h]}</button>
 <div class="tally"><h2>${months[month]} · ${d[0][h]} kg</h2><p>${d[1][h]} kg taken · ${d[2][h]} swarm${d[2][h]===1?'':'s'}<br>${d[3][h]} sting${d[3][h]===1?'':'s'} · ${sum(ledger.map(r=>r[1][h]))} kg this year</p></div></div></div>${curve()}`
}
const batches=['Heather','Heather','Ivy','Ivy','Apple blossom','Clover','Lime','Bramble','Bramble','Wildflower','Wildflower','Heather']
const shade=['-16deg .72','-16deg .72','16deg 1.18','16deg 1.18','9deg 1.1','4deg 1.04','13deg 1.14','-9deg .88','-9deg .88','-4deg .96','-4deg .96','-16deg .72']
function colour(i){const [h,b]=shade[i].split(' ');return 'hue-rotate('+h+') brightness('+b+')'}
function sheet(){
 return `<section class="fold vellum"><button data-action="fold">Fold it up</button><h2>Year’s accounts</h2>
 <table><thead><tr><th>Month</th><th>Honey<br>kg</th><th>Swarms</th><th>Stings</th><th>Jars<br>sold</th></tr></thead><tbody>
 ${[...months,'Total'].map((n,i)=>`<tr class="${i===12?'sum':i===month?'selected':''}"><th>${i===12?n:`<button data-month="${i}">${n}</button>`}</th>${[1,2,3,4].map(j=>`<td>${i===12?j===4?sum(jars):sum(ledger.map(d=>sum(d[j]))):j===4?jars[i]:sum(ledger[i][j])}</td>`).join('')}</tr>`).join('')}</tbody></table><p>January to April came out of last year’s cupboard.</p></section>`
}
function year(){
 return `${back()}<div class="cupboard"><h1>The honey shelf</h1>
 <div class="rack">${months.map((m,i)=>`<button class="shelf ${jars[i]>18?'stacked':''}" data-month="${i}" aria-label="${m}, ${jars[i]} jars, ${batches[i]}"><span>${m}</span><i style="filter:${colour(i)};--count:${jars[i]}">${'<img src="jar.webp" alt="">'.repeat(jars[i])}</i><b>${jars[i]}</b></button>`).join('')}</div>
 <section class="price chalk"><h2>At the gate</h2><p>½ lb jar &nbsp; £1.20</p><p>${sum(jars)} sold in 1986</p><strong>£${(sum(jars)*1.2).toFixed(2)}</strong></section>
 <div class="sample"><img src="jar.webp" style="filter:${colour(month)}" alt=""><div class="label">${batches[month]}<small>${months[month]} · ${jars[month]} sold</small></div></div>
 <button class="paperSlip vellum" data-action="fold">Unfold accounts</button></div>`
}
nav.innerHTML=months.map((m,i)=>`<button class="index" aria-label="${m}" data-month="${i}">${m.slice(0,3)}</button>`).join('')
function paint(){
 leaf.className=place==='year'?'year':'vellum '+place
 leaf.style.setProperty('--green',ink[month])
 leaf.dataset.month=month
 leaf.innerHTML=place==='book'?book():place==='year'?year():colony()
 if(snow()&&place==='book')frost()
 nav.hidden=place==='year'
 nav.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',i===month))
 document.title=place==='book'?'Apiary Ledger | 1986':(place==='year'?'Honey shelf':names[hive])+' | Apiary Ledger 1986'
 visitor.hidden=place!=='book'||[11,0,1].includes(month)
 visitor.classList.toggle('wasp',month===7)
 pauseBees.disconnect()
 document.querySelectorAll('#visitor,.scout,.worker').forEach(el=>pauseBees.observe(el))
}
paint()
leaf.classList.add('open')
function inspect(action,id){
 const visit=leaf.querySelector('.visit')
 if(action==='queen'){found=true;visit.querySelector('.mother').classList.add('spotted')}
 else{
 if(id)frame=id
 else if(frame)frame=0
 else lifted=!lifted
 sceneHistory(frame ? 2 : 1,{lifted,frame})
 found=false
 visit.classList.toggle('lifted',lifted)
 visit.classList.toggle('pulled',!!frame)
 const nest=visit.querySelector('.inside')
 nest.innerHTML=inside()
 nest.inert=!lifted
 nest.querySelectorAll('.worker,.mother').forEach(el=>pauseBees.observe(el))
 if(frame){
 const comb=nest.querySelector('.comb')
 run(comb,[
 {transform:'translate(-50%, -6%) scale(.61)',clipPath:'inset(0 0 88%)'},
 {transform:'translate(-50%, -64%) scale(.82)',clipPath:'inset(0 0 9%)',offset:.57},
 {transform:'translate(-50%, -50%) scale(1)',clipPath:'inset(-15%)'}
 ],560,'cubic-bezier(.28,.05,.22,1)')
 }else if(lifted&&(hive===2||hive===4)){
 run(nest.querySelector('.wild'),[{transform:hive===2?'translate(-50%,-89%) rotate(-17deg) scale(.3)':'translate(-50%,-50%) perspective(680px) rotateX(95deg)',opacity:0},{transform:'translate(-50%,-50%)',opacity:1}],510)
 }
 visit.querySelector('.operate').textContent=frame?'Put frame '+frame+' back':lifted?['Close the hive','Slide it shut','Close Pear','Lower the lid','Set it down','Hook it shut'][hive]:actions[hive]
 if(frame)visit.querySelector('.comb').style.setProperty('--hue',(frame-2)*9+'deg')
 if(document.body.matches('.keyboard'))((lifted&&(visit.querySelector('.mother')||(!frame&&visit.querySelector('.bars button'))))||visit.querySelector('.operate')).focus({preventScroll:true})
 }
 visit.querySelector('.instruction').textContent=instruction()
}

const run=(el,frames,duration,easing='cubic-bezier(.32,.02,.18,1)')=>el.animate(frames,{duration:calm.matches?0:duration,easing,fill:'both'})
function move(next,m=month,h=hive){
 const prev=place,focusGraph=document.activeElement.matches('.graph g')
 sceneHistory(next==='book'?0:next===place&&frame?2:1,{place:next,month:m,hive:h,lifted:next===place&&lifted,frame:next===place?frame:0})
 if(next!==prev){lifted=false;found=false;frame=0}
 place=next;month=m;hive=h;paint()
 if(next!==prev)window.scrollTo(0,0)
 if(!restoring)history.replaceState({...history.state,place,month,hive},'')
 if(focusGraph&&place==='colony')leaf.querySelector('.graph [data-month="'+month+'"]').focus({preventScroll:true})
 else if(prev!==place)(place!=='book'?leaf:prev==='colony'?leaf.querySelector('[data-h="'+h+'"]'):leaf.querySelector('.sales'))?.focus({preventScroll:true})
 busy=false
}
function frost(){
 const paths=['M5 22L30 1L74 5L94 22L74 8L51 28Z','M9 1L55 1L92 12L44 14Z','M7 31L31 0L75 6L94 31L55 30L32 5Z','M6 6L42 0L62 1L94 9L39 14Z','M21 30Q36 2 50 8Q66 3 80 30Q71 26 64 31T47 28T32 32Z','M4 25L31 0L76 4L98 23L59 26L32 4Z']
 leaf.querySelectorAll('.house').forEach((img,i)=>{
 const wrap=document.createElement('span')
 wrap.className='snowy';wrap.style.aspectRatio=aspect[i];img.replaceWith(wrap);wrap.append(img)
 wrap.insertAdjacentHTML('beforeend',`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${paths[i]}" fill="#bbcfdf" stroke="#889da5" stroke-width="2" stroke-linejoin="round"/><path d="${paths[i]}" transform="translate(0 -2)" stroke="#fffefa" stroke-width="4" stroke-linejoin="round" fill="#f7fbff"/></svg>`)
 })
}
function fold(){
 const page=leaf.querySelector('.fold')
 sceneHistory(page ? 1 : 2,{folded:!page})
 if(page){
 page.remove();leaf.querySelector('.cupboard').inert=false
 leaf.querySelector('.paperSlip').focus({preventScroll:true})
 }else{
 leaf.insertAdjacentHTML('beforeend',sheet())
 leaf.querySelector('.cupboard').inert=true
 const paper=leaf.querySelector('.fold')
 paper.querySelector('button').focus({preventScroll:true})
 }
}
let drag=null
document.addEventListener('pointerdown',e=>{
 document.body.classList.remove('keyboard')
 const bar=e.target.closest('[data-frame]')
 if(!bar||busy)return
 bar.setPointerCapture(e.pointerId)
 drag={bar,y:e.clientY}
})
document.addEventListener('pointermove',e=>{
 if(!drag)return
 const d=Math.max(0,drag.y-e.clientY)
 drag.bar.style.translate='0 -'+Math.min(90,d)+'px'
 if(d>32){const id=+drag.bar.dataset.frame;drag=null;inspect('pull',id)}
})
for(const event of ['pointerup','pointercancel'])document.addEventListener(event,()=>{if(drag)drag.bar.style.translate='';drag=null})
document.addEventListener('click',e=>{
 if(busy)return
 const b=e.target.closest('button,.graph g')
 if(!b){
 if(e.target.closest('.model')&&!frame)inspect('roof')
 return
 }
 if(b.dataset.action==='fold')fold()
 else if(b.dataset.action||b.dataset.frame)inspect(b.dataset.action,+b.dataset.frame)
 else if(b.dataset.h!=null)move('colony',month,+b.dataset.h)
 else if(b.dataset.month!=null)move(place==='year'?'book':place,+b.dataset.month)
 else if(b.dataset.go&&place!==b.dataset.go)move(b.dataset.go)
})
document.addEventListener('keydown',e=>{
 document.body.classList.add('keyboard')
 if(busy)return
 if(e.target.matches('.graph g')&&['Enter',' '].includes(e.key)){e.preventDefault();move('colony',+e.target.dataset.month);return}
 if(e.key==='Escape'&&place!=='book'){
 if(leaf.querySelector('.fold'))fold()
 else if(frame)inspect('roof')
 else move('book')
 }
 if(['ArrowRight','ArrowLeft'].includes(e.key)&&place!=='year')move(place,(month+(e.key==='ArrowRight'?1:11))%12)
})
visitor.addEventListener('pointerenter',()=>{
 if(!calm.matches)visitor.animate([{translate:'0'},{translate:'-36px -28px',rotate:'-38deg'},{translate:'-72px 8px',rotate:'-150deg'},{translate:'0',rotate:'-360deg'}],{duration:1100,easing:'ease-in-out'})
})
 
// A month changes the open leaf. A different depth gets its own history entry.

let restoring=false
function sceneHistory(depth,extra={}) {
 if(restoring)return
 const next={depth,place,month,hive,...extra}
 const route=next.place==='book'?location.pathname+location.search:
  '#'+(next.place==='year'?'year':names[next.hive].toLowerCase())+'/'+(next.month+1)+
  (next.folded?'/accounts':next.frame?'/frame/'+next.frame:next.lifted?'/open':'')
 // A second month in the same hive is still a different address.
 const same=depth===0?!location.hash:location.hash===route
 history[same?'replaceState':'pushState'](next,'',route)
}
function restore(){
 const [name,m,detail,number]=location.hash.slice(1).split('/')
 const index=names.findIndex(n=>n.toLowerCase()===name)
 const saved=history.state||{folded:detail==='accounts',lifted:detail==='open'||detail==='frame',frame:/^[123]$/.test(number)?+number:0}
 restoring=true
 try{
  lifted=found=false;frame=0
  move(index>=0?'colony':name==='year'?'year':'book',months[m-1]?m-1:saved.month??5,index>=0?index:hive)
  if(place==='year'&&saved.folded)fold()
  if(place==='colony'&&saved.lifted){
   inspect('roof')
   if(saved.frame)inspect('pull',saved.frame)
  }
 }finally{restoring=false}
}
addEventListener('popstate',restore)
if(location.hash||history.state?.place)restore()
