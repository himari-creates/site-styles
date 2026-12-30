const one=s=>document.querySelector(s), many=s=>[...document.querySelectorAll(s)]
const dishes=['Black sesame hot chocolate','Rose and cardamom latte','Burnt honey toast with sea salt','“Last light” chamomile']
const prices=['$7','$6','$8','Free for whoever is still here']
const moths=['Luna','Atlas',"Death’s-head",'Emperor','Cinnabar','Ghost','Hummingbird','Garden Tiger','Burnished Brass','Old Lady','Setaceous Hebrew']
const times=[1320,0,120,210]
const pad=x=>String(x).padStart(2,'0')
const clock=m=>((Math.floor(m/60)+11)%12+1)+':'+pad(m%60)+(m<720?' am':' pm')
function minutes(d){return d.getHours()*60+d.getMinutes()}
function night(d){
 const date=new Date(d);if(d.getHours()<4)date.setDate(date.getDate()-1)
 return date.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric'})
}
let preview=null,selected,booking,stamp
const id='moth-hour.demo.v1'
function sync(){
 const today=night(new Date())
 try{booking=JSON.parse(localStorage.getItem(id))}catch{}
 if(booking?.date!==today)booking=null
 one('#reserve').textContent=booking?'View my seat':'Save a seat'
}
function refresh(){
 const now=new Date(),m=preview??minutes(now),index=m>=1320?0:m<120?1:m<210?2:m<240?3:-1,open=index!==-1
 if(stamp!==night(now)){stamp=night(now);sync()}
 if(window.street)window.street(open,m)
 document.body.classList.toggle('lit',open)
 one('#lamp').setAttribute('aria-label',open?'Window lamp lit':'Window lamp unlit')
 const secs=(1320-m)*60-(preview===null?now.getSeconds():0)
 one('#status').textContent=open?'Open · Serving now':'Opens in '+Math.floor(secs/3600)+'h '+pad(Math.floor(secs%3600/60))+'m '+pad(secs%60)+'s'
 one('#dish').textContent=dishes[Math.max(0,index)]
 one('#price').textContent=prices[Math.max(0,index)]
 one('#price').parentElement.classList.toggle('last',index===3)
 one('#first').hidden=open
 one('#preview span').textContent=(preview===null?'Preview time':'Previewing')+' · '+clock(m)
 one('#live').hidden=preview===null
 many('[data-serving]').forEach((el,j)=>el.classList.toggle('current',j===index))
}
const dialog=one('#scene'),form=one('#details')
function panel(name){
 many('#scene section').forEach(el=>el.hidden=el.id!==name)
 dialog.setAttribute('aria-labelledby',name+'-title')
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;one('#'+name+'-title').focus({preventScroll:true})
}
function closeScene(){dialog.close()}
one('#close').onclick=closeScene
one('#preview').onclick=()=>{
 const m=preview??minutes(new Date())
 one('#when').value=pad(Math.floor(m/60))+':'+pad(m%60)
 panel('hours')
}
function showAt(m){preview=m;refresh();closeScene()}
many('[data-at]').forEach(el=>el.onclick=()=>showAt(+el.dataset.at))
function parseTime(t){return +t.slice(0,2)*60+ +t.slice(3,5)}
one('#setclock').onsubmit=e=>{e.preventDefault();showAt(parseTime(one('#when').value))}
one('#live').onclick=()=>showAt(null)
function choose(){
 panel('seats')
}
function saved(){
 one('#view-title').textContent=moths[booking.seat]
 one('#receipt').textContent=booking.name+' · '+clock(booking.time)+' · '+booking.day
 panel('view')
}
one('#reserve').onclick=()=>{sync();booking?saved():choose()}
one('#change').onclick=choose
one('#cancel').onclick=()=>{
 try{localStorage.removeItem(id)}catch{}
 booking=null;sync();closeScene()
}
one('#back').onclick=choose
many('.seat').forEach((b,i)=>{
 b.onclick=()=>{
  selected=i;one('#book-title').textContent=moths[i]
  one('#guest').value=booking?.name||''
  const now=minutes(new Date())
  const m=now>=240&&now<1320?1320:Math.min(now+15,now<240?239:1439)
  one('#arrival').value=pad(Math.floor(m/60))+':'+pad(m%60)
  one('#error').textContent=''
  one('#actual').textContent='Night of '+night(new Date())+' · 10 pm to 4 am'+(preview===null?'':' · Real time, not preview')
  panel('book')
 }
})
form.onsubmit=e=>{
 e.preventDefault()
 const name=one('#guest').value.trim(),m=parseTime(one('#arrival').value),d=new Date(),now=minutes(d),error=one('#error')
 if(!name){error.textContent='Enter a name for your seat.';return}
 if(m>=240&&m<1320){error.textContent='Choose an arrival between 10 pm and 3:59 am.';return}
 if(((now+120)%1440)<360&&((m+120)%1440)<((now+120)%1440)){error.textContent='Choose a time that hasn’t passed tonight.';return}
 const day=new Date(d)
 if(m<240&&now>=240)day.setDate(day.getDate()+1)
 const data={name,time:m,date:night(d),day:day.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}),seat:selected}
 try{localStorage.setItem(id,JSON.stringify(data))}catch{error.textContent='Enable browser storage to save this demo.';return}
 booking=data;sync();saved()
}
window.addEventListener('storage',sync)
window.addEventListener('pageshow',refresh)
refresh();setInterval(refresh,1000)
// Downsample the illustrations once per viewport size at the device resolution.
for(const image of many('main img')){
 const art=document.createElement('canvas')
 art.className=image.className
 art.setAttribute('aria-hidden','true')
 const dims=()=>{
  const w=art.clientWidth
  if(!w)return
  const h=Math.round(w*image.naturalHeight/image.naturalWidth)
  const ratio=window.devicePixelRatio||1
  if(art.width===Math.round(w*ratio)&&art.height===Math.round(h*ratio))return
  art.width=Math.round(w*ratio);art.height=Math.round(h*ratio)
  const ctx=art.getContext('2d',{willReadFrequently:true})
  ctx.imageSmoothingQuality='high'
  ctx.drawImage(image,0,0,art.width,art.height)
 }
 image.decode().then(()=>{
  art.width=image.naturalWidth;art.height=image.naturalHeight
  image.replaceWith(art);dims();new ResizeObserver(dims).observe(art)
 })
}
