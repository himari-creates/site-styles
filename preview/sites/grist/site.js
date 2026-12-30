const main=document.querySelector('main'), $=s=>document.querySelector(s)
const today=new Date();today.setHours(12,0,0,0)
const day=n=>{let d=new Date(today);d.setDate(d.getDate()+n);return d}
const fmt=(d,opts={weekday:'long',day:'numeric',month:'long',year:'numeric'})=>d.toLocaleDateString('en-GB',opts)
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const days=Array.from({length:366},(_,i)=>day(-i))
const grains=['Wholemeal wheat','Stoneground rye','Wholemeal spelt'], prices=[[3.2,36],[3.6,41],[4.8,56]]
const serial=d=>Math.round(d/86400000),grain=d=>[0,0,1,0,2,0,1][d.getDay()]
const level=d=>{let n=serial(d);return (1.19+.16*Math.sin(n/6)+.075*Math.cos(n*1.4)+.12*Math.cos(d.getMonth()/1.91)).toFixed(2)}
const money=v=>'£'+v.toFixed(2), read=(k,f)=>JSON.parse(localStorage.getItem('lowmill-'+k)||'null')||f, save=(k,v)=>localStorage.setItem('lowmill-'+k,JSON.stringify(v))
let basket=read('basket',{}),size=['1 kg bag','16 kg sack']
const svg=(body,v='0 0 32 32')=>`<svg aria-hidden="true" viewBox="${v}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`
const basketIcon=svg('<path d="M3 13h26l-3 14H6zM2 13h28M8 13l6-9m10 9-6-9M10 17l1 6m5-6v6m6-6-1 6"/>')
const wave=svg('<path d="M2 14q7 5 14 0t14 0 14 0 14 0M2 23q7 5 14 0t14 0 14 0 14 0M2 32q7 5 14 0t14 0 14 0 14 0M13 41q6-4 15 0t15 0" stroke-width="2.4"/>','0 0 60 54')
const wheat=svg(`<g transform="rotate(28 30 28)" stroke-width="1.2"><path d="M30 57V10 M30 15Q24 9 30 1Q36 8 30 15" fill="#e8bd67"/>${[12,20,28,36].map(y=>`<path d="M30 ${y+9}q-9 0-10-11q9 1 10 11q10 0 10-11q-9 1-10 11" fill="#e8bd67"/>`).join('')}</g>`,'0 0 60 60')
const links={'':'Low Mill',flour:'Order flour',book:'Miller’s book',visit:'Book a visit',river:'River level',basket:'Basket'}
function header(home){return `<details class="u-corner"><summary class="k-button">${svg('<path d="M4 8h24M4 16h24M4 24h24" stroke-width="2.5"/>')}Menu</summary><nav class="k-card" aria-label="Main">${Object.entries(links).map(([k,v])=>`<a href="#${k}">${v}</a>`).join('')}</nav></details><a class="basket k-link" href="#basket">${basketIcon}<span>${basketLabel()}</span></a>${home?'':'<a data-home href="#" class="k-title brand">Low Mill</a>'}`}
function basketLabel(){return 'Basket'+(Object.keys(basket).length?' '+money(total()):'')}
const action=(k,secondary=false)=>`<a class="k-button ${secondary?'k-second':''}" href="#${k}">${links[k]}</a>`
function home(){return `<section class="today"><header><h1 class="k-title"><a href="#" data-home>Low Mill</a></h1><div class="date">${fmt(today)}</div></header>
<a class="portrait" href="#river" aria-label="Explore the mill’s river levels"><canvas></canvas></a>
<div class="report"><a href="#river">${wave}<div>River level<strong>${level(today)} m</strong></div></a>
<a href="#flour">${wheat}<div>Now milling<strong>${grains[grain(today)]}</strong></div></a></div>
<div class="actions k-row">${action('flour')}${action('book',true)}${action('visit',true)}</div></section>`}
const choice=(name,legend,list,selected=0)=>`<fieldset class="k-choice"><legend>${legend}</legend><div>${list.map((x,i)=>`<label><input type="radio" name="${name}" value="${i}" ${i==selected?'checked':''}>${x}</label>`).join('')}</div></fieldset>`
function river(count=7){let readings=days.slice(0,count).reverse()
return `<article class="k-card gauge k-stack"><div class="k-row">${wave}<span class="date">Today at 8 am, ${level(today)} m</span></div>${choice('range','Morning readings',['7 days','30 days'],count===7?0:1)}
<div class="bars bars-${count}">${readings.map(d=>`<a aria-label="${fmt(d)}, ${level(d)} metres" title="${fmt(d)}, ${level(d)} m" href="#book/${iso(d)}" style="height:${level(d)*58}%">${count===7?`<span>${level(d)}</span><b>${fmt(d,{weekday:'short'})}</b>`:''}</a>`).join('')}</div>
<p>${fmt(readings[0],{day:'numeric',month:'short'})} to ${fmt(today,{day:'numeric',month:'short'})}. Choose a bar to read that day’s book. These are illustrative readings from the mill’s offline record.</p></article>`}
function note(d){
let n=serial(d),g=grain(d),weight=(12+n%10)*16
let first=['A moorhen picked through the reeds by the gate.','Fine mist over the pond when I opened up.','The first light caught the brass on the scales.','A heron stood on the sill until the wheel started.','A robin followed me down the mill steps.','The yard was quiet enough to hear the grain slide down the spout.','Two ducks took shelter under the footbridge.','A wren has been in among the empty sacks.','No wind this morning. The pond was a looking glass.','The post came just as I was lifting the sluice.','A thin line of foam marked the bend below the bridge.'][n%11]
let season=[
['The frost had lifted by the second turn of the wheel.','I brought the scales indoors to dry overnight.','There are catkins on the hazel above the leat.'],
['Snowdrops are up under the gate.','The winter wheat in the top field is showing green again.','The alder cones keep catching in the rack.'],
['I found frogspawn in the slack water.','The wagtails are back on the sill.','New nettles are coming through the gravel.'],
['The first swallow came low over the yard.','Marsh marigolds are out along the bank.','The ducks have a nest below the weir.'],
['Hawthorn blossom blew into the meal room.','The swifts were screaming round the chimney.','Bluebells all along the old cart road.'],
['The hay cart left a trail through the yard.','Wild roses are climbing the fence again.','A cloud of mayflies hung over the pool.'],
['I shut the shutters to keep the loft cool.','The wheat is turning at the edges of the field.','The mill pond is full of little fish.'],
['The first loads of grain came down the lane.','I set aside a jar of new wheat for testing.','The swallows have a second brood.'],
['Blackberries are ripe by the head gate.','There’s straw all along the lane after harvest.','I picked windfalls on the way home.'],
['Beech leaves piled up against the sluice.','We put the new grain up in the loft.','Chestnuts rattled down on the shed.'],
['I lit the lamp before the last sack was full.','A skein of geese passed over the pond.','The lane is thick with wet leaves.'],
['I took a small bag to the baker for mince pies.','The low sun reached right across the stone floor.','We finished by lamplight and shut the yard gate.']
][d.getMonth()][Math.floor(n/5)%3]
let work=['I dressed a burr on the runner stone.','Oiled the gudgeon and checked the wedges.','Swept the meal floor twice before lunch.','I tightened the belt on the sack hoist.','One loose paddle needed a new peg.','Cleaned the grain screen and brushed out the hopper.','I mended a split seam in the canvas chute.','I set the feed a little slower for the last sack.','We turned the spare stone with the crane.','I cleared a bundle of twigs from the rack.','The new bearing ran cool all morning.','I gave the wooden teeth a coat of beeswax.','The bell on the hopper needed a fresh cord.'][Math.floor(n/4)%13]
return `<p>${first} ${level(d)>1.3?'With water to spare I kept the gate half shut.':'I let the pond fill before starting the stones.'}</p><p>${work} We milled ${weight} kg of ${grains[g].toLowerCase()}. ${['The bran came through in broad flakes.','The flour has a fine grey cast and a scent of malt.','There’s a sweet, nutty smell to this lot.'][g]}</p><p>${season}</p>`}
function book(d){let months=[...new Set(days.map(t=>iso(t).slice(0,7)))],m=iso(d).slice(0,7)
return `<div class="archive"><div class="k-stack"><label class="k-field">Month<select id="month">${months.map(k=>`<option value="${k}" ${k===m?'selected':''}>${fmt(days.find(t=>iso(t).startsWith(k)),{month:'long',year:'numeric'})}</option>`).join('')}</select></label><div class="calendar">${days.filter(t=>iso(t).startsWith(m)).reverse().map(t=>`<a aria-label="${fmt(t)}" class="k-button ${iso(t)===iso(d)?'':'k-second'}" href="#book/${iso(t)}">${t.getDate()}</a>`).join('')}</div></div>
<article class="k-card entry"><i class="tape"></i><h2 class="k-title">${fmt(d)}</h2><div class="date">${level(d)} m at the gate</div>${note(d)}<small>Illustrative mill record</small></article></div>`}
function flour(){return `<div class="shop">${grains.map((g,i)=>`<form class="k-card k-stack" data-product="${i}"><div class="sack" style="color:${['#966328','#415c52','#974431'][i]}">${svg('<path fill="#fff3cf" d="M24 22L18 6Q24 3 31 7T48 5L57 8L50 22Q68 40 65 69L69 88Q42 94 7 88L10 74Q5 44 24 22Z"/><path d="M22 22q13 4 31 0M23 19q13 4 29 0M26 8l4 12m10 1 5-11M13 81l8-7m41 7-9-8M12 38l48 1M11 69h52"/>','0 0 76 96')}${wheat}</div><h2 class="k-title">${g}</h2><p>${['For a hearty tin loaf with a full, wheaty crumb.','For dark sourdough and crisp rye biscuits.','For tender pastry and nutty soda bread.'][i]}</p>${choice('pack','Pack size',size)}<div class="k-row"><b class="price">${money(prices[i][0])}</b><button class="k-button">Add to basket</button></div></form>`).join('')}</div><p>Collect at the mill. All flours contain gluten.</p>`}
const price=k=>prices[k[0]][k[1]], total=()=>Object.entries(basket).reduce((s,[k,v])=>s+price(k)*v,0)
const local='Saved on this device only. Nothing is sent to the mill.'
const field=(label,id,type='text',attrs='')=>`<label class="k-field">${label}<input name="${id}" type="${type}" required ${attrs}></label>`
function saved(k){return read(k,[]).map((x,i)=>`<article class="k-card saved"><p></p><button class="k-button k-second" data-remove="${i}">Delete slip</button></article>`).join('')}
function basketPage(){return `<div class="narrow k-stack">${total()?`<form id="order" class="k-stack">${Object.entries(basket).map(([k,v])=>`<div class="item k-row"><span>${grains[k[0]]}, ${size[k[1]]}</span><button type="button" class="k-button k-second" data-minus="${k}" aria-label="Remove one">−</button>${v}<button type="button" class="k-button k-second" data-plus="${k}" aria-label="Add one">+</button><b>${money(price(k)*v)}</b></div>`).join('')}<b class="price">Total ${money(total())}</b>${field('Name for collection','customer','text','maxlength="70"')}${field('Collection day, noon to 4 pm','date','date','min="'+iso(day(1))+'" max="'+iso(day(60))+'"')}<p>${local}</p><div class="k-row"><button class="k-button">Save collection order</button>${action('flour',true)}</div></form>`:`<p>Your basket is empty.</p>${action('flour')}`}${saved('basketSlips')}</div>`}
function visit(){return `<form id="visit" class="visit"><div class="k-stack"><p>Follow the grain from the hopper to the sack on a free, 45-minute tour. Meet in the mill yard. There are steep stairs to the stones.</p>${field('Visit date','date','date','min="'+iso(day(1))+'" max="'+iso(day(90))+'" value="'+iso(day(1))+'"')}${choice('time','Tour time',['10 am','2 pm'])}${field('Visitors','people','number','min="1" max="8" value="2"')}${field('Booking name','customer','text','maxlength="70"')}</div><article class="k-card k-stack"><i class="tape"></i><h2 class="k-title">Mill tour</h2><output class="date"></output><p>${local} This is a booking draft.</p><button class="k-button">Save visit request</button></article></form><div class="narrow k-stack">${saved('visitSlips')}</div>`}
function slip(){let f=$('#visit');return [f.customer.value,fmt(new Date(f.date.value+'T12:00:00')),f.time.value==='0'?'10 am':'2 pm',f.people.value+' visitor'+(f.people.value==1?'':'s')].filter(Boolean).join(', ')}
let go=routes(hash=>{
let [page,arg]=hash.split('/');if(!Object.hasOwn(links,page))page=''
let content=({flour,book:()=>book(days.find(t=>iso(t)===arg)||today),visit,basket:basketPage,river:()=>river(arg==='30'?30:7),'':home})[page]()
main.innerHTML=header(!page)+(page?`<section class="inside"><h1 class="k-title">${links[page]}</h1>${content}<a href="#" data-home class="k-home end-home">Back to Low Mill</a></section>`:content)
if(!page)engrave($('canvas'))
if(page==='visit')$('output').textContent=slip()
document.querySelectorAll('.saved p').forEach((p,i)=>p.textContent=read(page+'Slips',[])[i])
return {title:page?links[page]+' | Low Mill':'Low Mill',focus:$('h1')}
})
document.addEventListener('input',e=>{
let t=e.target
if(t.name==='pack')t.form.querySelector('.price').textContent=money(prices[t.form.dataset.product][t.value])
if(t.closest('#visit'))$('output').textContent=slip()
})
document.addEventListener('change',e=>{
let t=e.target
if(t.id==='month')go('book/'+iso(days.find(d=>iso(d).startsWith(t.value))))
if(t.name==='range')go(t.value==='1'?'river/30':'river')
})
document.addEventListener('submit',e=>{
e.preventDefault();let f=e.target
if(f.hasAttribute('data-product')){
let k=f.dataset.product+f.pack.value;basket[k]=(basket[k]||0)+1;save('basket',basket);$('.basket span').textContent=basketLabel();news(size[k[1]]+' of '+grains[k[0]].toLowerCase()+' added');return}
if(!f.customer.value.trim())return notice('Please enter a name for the slip.')
let tour=f.id==='visit',key=tour?'visitSlips':'basketSlips'
let value=tour?slip():[f.customer.value,fmt(new Date(f.date.value+'T12:00:00')), ...Object.entries(basket).map(([k,v])=>v+' × '+size[k[1]]+' of '+grains[k[0]]),money(total())].join(', ')
save(key,[value,...read(key,[])]);if(!tour){basket={};save('basket',basket)}
go(tour?'visit':'basket');notice(value+'. '+local,'Saved slip')
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('details').open){$('details').open=false;$('summary').focus()}})
document.addEventListener('click',e=>{
if(!e.target.closest('details'))$('details').open=false
let {plus,minus,remove}=e.target.dataset,k=plus||minus
if(k){let f=$('#order'),name=f.customer.value,date=f.date.value
basket[k]+=plus?1:-1;if(!basket[k])delete basket[k];save('basket',basket)
$('.narrow').outerHTML=basketPage();$('.basket span').textContent=basketLabel()
if($('#order')){$('#order').customer.value=name;$('#order').date.value=date}
document.querySelectorAll('.saved p').forEach((p,i)=>p.textContent=read('basketSlips',[])[i])
document.querySelector('[data-'+(plus?'plus':'minus')+'="'+k+'"]')?.focus()}
if(remove!=null){let key=($('#visit')?'visit':'basket')+'Slips',a=read(key,[]);a.splice(+remove,1);save(key,a);e.target.closest('article').remove();document.querySelectorAll('[data-remove]').forEach((b,i)=>b.dataset.remove=i);news('Slip deleted')}
})
