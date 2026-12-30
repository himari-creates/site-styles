const $=s=>document.querySelector(s), article=$('#article'), lab=$('#lab')
const corners='<span class="corner"></span>'.repeat(4)
$('.illusion').innerHTML=corners
const calm=matchMedia('(prefers-reduced-motion: reduce)')
const wait=ms=>new Promise(resolve=>setTimeout(resolve,calm.matches?0:ms))
const animate=(el,frames,ms)=>calm.matches?Promise.resolve():el.animate(frames,{duration:ms,easing:'cubic-bezier(.22,.7,.23,1)'}).finished
let current=-1,busy=false,origin,round=0,records=[]
const names=['The standard fit','The absent box','The observer effect']
function change(n){
 if(busy)return
 busy=true
  recordView('lab', n===-1, n)
 clearInterval(clockId)
 document.querySelectorAll('.track').forEach(mark=>mark.remove())
 const back=n===-1,old=back?lab:article,next=back?article:lab
 if(!back){origin=document.querySelectorAll('.plate')[n]}
 old.inert=true
 current=n
 if(!back)render(n)
 else article.classList.add('returned')
 article.hidden=!back
 lab.hidden=back
 if(!back)lab.scrollTop=0
 next.inert=false
 window.scrollTo(0,0)
 ;(back?origin:$('.back')).focus({preventScroll:true})
 busy=false
}
document.querySelectorAll('.plate').forEach((b,i)=>b.onclick=()=>change(i))
addEventListener('keydown',e=>{if(e.key==='Escape'&&current!==-1)change(-1)})
let turn=false
$('#errata').onclick=function(){
 turn=!turn
 this.querySelector('span').textContent=turn?'The authors regret that the first correction was also ignored.':'In §1, for “asked” read “begged”.'
 animate(this,[{transform:'rotateX(90deg)'},{transform:'none'}],360)
}
function render(n){
 round=0;records=[]
 lab.className=n===2?'night':''
 lab.innerHTML=`<div class="labtop imprint"><button class="back" data-home>All experiments</button><i>Fig. ${n+1}. &nbsp;${names[n]}</i></div>`
 if(n===0)lab.innerHTML+=`<div class="labgrid fit"><section><div class="rig standard"><div class="apparatus"><img class="etch" src="box.webp" alt="Basil in the standard carton"></div><div class="flap"><span>Drag</span></div></div>
 <div class="rule"><div class="measure"></div><div class="extremes"><span>10</span><b>Inside width &nbsp; <output>30 cm</output></b><span>60</span></div></div></section>
 <section class="info"><h1>How small <br>is <i>too small?</i></h1><p class="intro">Drag the right flap to change the width. Let go to offer Basil the box. Two paws inside constitute a sit.</p>
 <div class="book"><h2>Field notes</h2><div class="observations" aria-live="polite">No offers made.</div><div class="pencil">Please keep the cat a constant size.</div></div></section></div>`
 if(n===1)lab.innerHTML+=`<section class="testhead"><h1>Is a box <i>necessary?</i></h1><p>Predict where Basil will sit by choosing a shape. The inward corners suggest a square. The outward ones are the control. Try five predictions.</p></section>
 <section class="arena">${['Tape','Inward corners','Outward corners'].map((x,i)=>`<button class="action"><span class="target ${['tape','inward','outward'][i]}">${i?corners:''}</span>${i?'':'<img class="etch" src="loaf.webp" alt="Basil">'}<span>${x}</span></button>`).join('')}</section>
 <section class="report"><div aria-live="polite">Basil is warming up on the tape.</div><div class="pencil">Where do you think he’ll go?</div></section>`
 if(n===2)lab.innerHTML+=`<div class="labgrid"><section class="nightinfo"><h1>When nobody <br>is <i>looking</i></h1><p class="intro">Close the door. Let a few minutes pass on the clock, then open it again. How long before Basil falls asleep?</p>
 <div class="clock">Time away <output class="elapsed">0 min</output></div>
 <section class="book" aria-live="polite">A floorboard creaks.<span class="pencil">He knows we’re here.</span></section></section>
 <div class="doorway"><div class="scope paper"><img class="etch" src="nap.webp" alt="Basil asleep"></div>
 <button class="door" aria-label="Close door"><span class="leaf"><i></i><i></i><i></i><i></i><span class="knob"></span></span><span class="doorlabel">Close door</span></button></div></div>`
 $('.back').onclick=()=>change(-1)
 if(n===1){document.querySelectorAll('.arena button').forEach((b,i)=>b.onclick=()=>predict(i));return}
 if(n===0)installFlap()
 else installDoor()
}
function build(w,pose){
 $('.apparatus').innerHTML=`<div class="build"><img class="etch ${pose==='sit'?'':'low'}" src="${pose}.webp" alt="Basil, ${pose}"><div class="carton" style="width:${w*1.4}%"><i></i></div></div>`
}
function offer(w){
 if(busy)return

 let [pose,paws,note]=w<15?['sit',0,'He has requested a second shoe.']:w<20?['sit',1,'A tentative application.']:w<25?['sit',2,'Technically a sit.']:w<35?['box',2,'The other two paws are on sabbatical.']:w<45?['loaf',4,'The paws have been filed away.']:w<55?['nap',4,'Full occupancy. No vacancies.']:['nap',0,'All four paws are now in the air.']
 if(pose==='box')$('.apparatus').innerHTML='<img class="etch" src="box.webp" alt="Two paws hang outside the carton">'
 else build(w,pose)
 animate($('.rig img'),[{transform:'translateY(-7%)'},{transform:'translateY(2%)',offset:.65},{transform:'none'}],440)
 records.unshift(`<div class="row"><span>${w} cm</span><span>${paws} ${paws===1?'paw':'paws'}</span><i>${paws>=2?'Sit':'No sit'}</i></div>`)
 $('.observations').innerHTML=records.slice(0,3).join('')
 $('.book .pencil').textContent=note
}
async function predict(i){
 if(busy)return
 busy=true
 document.querySelectorAll(".track").forEach(mark=>mark.remove())
 const buttons=document.querySelectorAll('.arena button'),img=$('.arena img'),old=img.getBoundingClientRect()
 let choice=[1,0,1,1,2,0,1,0,0,1][round%10]
 buttons[choice].prepend(img)
 const r=img.getBoundingClientRect()
 await animate(img,[{transform:'translate('+(old.x-r.x)+'px,'+(old.y-r.y)+'px)'},{transform:'translateY(-15%) rotate(-5deg)'},{transform:'none'}],560)
 round++;records.push(i===choice)
 $('.report div').textContent=(choice===i?'Correct. ':'He disagrees. ')+buttons[choice].innerText+'. '+records.filter(Boolean).length+' of '+round+' predicted.'
 $('.report .pencil').textContent=round%5===0?(['He has read your notes.','A single point of agreement.','A promising misunderstanding.','A majority. Publish at once.','One of you blinked.','Are you also a cat?'][records.slice(-5).filter(Boolean).length]):['A square without rent.','A firm believer in tape.','The corners seem sufficient.','Still no cardboard.','A blow to our hypothesis.'][round%5-1]
 busy=false
}
let clockId
function installFlap(){
 const flap=$('.flap'),rig=$('.rig'),out=$('.rule output')
 let w=30
 function resize(value){
  w=Math.max(10,Math.min(60,Math.round(value/5)*5))
  rig.classList.remove('standard')
  out.value=w+' cm'
  rig.style.setProperty('--width',w*1.4+'%')
  $('.rule').style.setProperty('--read',(w-10)*2+'%')
  build(w,'sit')
 }
 function release(){
  offer(w)
  rig.classList.toggle('standard',w>=25&&w<35)
 }
 const control=adjust(rig,'Carton width in centimetres',(value,input)=>{
  input.setAttribute('aria-valuetext',value+' centimetres')
  if(value!==w)resize(value)
 },{min:10,max:60,step:5,value:w,at:x=>(Math.round((x-.55)/.007)-10)/50})
 control.onchange=release
}
function installDoor(){
 const door=$('.door'),img=$('.scope img'),time=$('.elapsed'),report=$('.night .book')
 let m=0,closed=false
 door.onclick=()=>{
  if(busy)return
  closed=!closed
  door.classList.toggle('closed',closed)
  const label=closed?'Open door':'Close door'
  $('.doorlabel').textContent=label
  door.setAttribute('aria-label',label)
  clearInterval(clockId)
  if(closed){
   m=0;time.textContent='0 min'
   report.textContent='The corridor is quiet.'
   clockId=setInterval(()=>{
    time.textContent=++m+' min'
    if(m===30){clearInterval(clockId);report.textContent='Half an hour. Something has rattled the doorknob.'}
   },580)
  }else{
   const [pose,note,comment]=m===0?['sit','Basil watches you back.','Which of us is the subject?']:m<4?['sit','He remains upright. One ear is tracking the door.','Try a longer absence.']:m<9?['box','The carton has acquired a tenant.','Entry time unknown.']:m<14?['loaf','Limbs withdrawn. Eyes still open.','A near miss.']:m<27?['nap','Asleep. The belly is fully exposed.','Do not touch the belly.']:['sit','Awake again. He has heard the fridge.','We missed it.']
   img.src=pose+'.webp';img.alt=note
   records.push(m)
   const found=records.includes(14)&&records.includes(13)
   report.innerHTML=note+'<span class="pencil">'+(found?'Sleep begins at 14 minutes. Please tiptoe.':comment)+'</span>'
  }
 }
}
let tracking=false
$('#basil').onclick=async()=>{
 if(tracking)return
 tracking=true
 const review=$('.review'),first=review.firstChild
 first.textContent='Signed in ink.'
 for(let j=0;j<8;j++){
  if(current!==-1||busy)break
  const mark=document.createElement('div')
  mark.className='track'
  mark.style.cssText='left:'+(60-j*8)+'%;top:'+(82-j*10+(j%2)*7)+'%;rotate:'+(-42+(j%2)*18)+'deg'
  mark.innerHTML='<svg viewBox="0 0 80 84" fill="currentColor"><ellipse cx="12" cy="34" rx="8" ry="12" transform="rotate(-22 12 34)"/><ellipse cx="30" cy="18" rx="8" ry="13"/><ellipse cx="51" cy="17" rx="8" ry="13"/><ellipse cx="68" cy="34" rx="8" ry="12" transform="rotate(22 68 34)"/><path d="M16 62Q19 53 27 48Q40 25 53 48Q75 67 58 73C50 77 45 69 38 71Q10 80 16 62"/></svg>'
  document.body.append(mark)
  animate(mark,[{transform:'scale(1.25)'},{transform:'scale(1)'}],145)
  setTimeout(()=>mark.remove(),2100)
  await wait(165)
 }
 setTimeout(()=>{first.textContent='Did he consent?';tracking=false},2300)
}

// Home starts a new visit. Back restores the scene it came from.
function readAddress(){
  const [view,number]=location.hash.slice(1).split('/')
  if(!['lab'].includes(view))return {}
  const count=names.length
  const id=Number(number)-1
  if(!Number.isInteger(id)||id<0||id>=count)return {}
  return {view,id}
}
if(!history.state && location.hash)history.replaceState(readAddress(),'')
let restoring=false
const siteTitle=document.title
function recordView(view, closing, id){
  document.title=closing ? siteTitle : (names[id])+' — '+siteTitle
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
    if(current===(view?id:-1))return
    restoring=true
    try{
      change(view ? id : -1)
    }finally{restoring=false}
  }
  sync()
})

if(history.state?.view)dispatchEvent(new PopStateEvent('popstate'))
