const $=s=>document.querySelector(s),wall=$('#prints'),board=$('main'),stage=$('#focus'),record=$('#record'),search=$('input'),calm=matchMedia('(prefers-reduced-motion: reduce)'),phone=matchMedia('(max-width: 760px)');
const finds=[
['Red beanie','Mill Street','18','Still damp from the rain. Someone had pulled it down over the ticket validator, presumably to keep it warm.','What’s sewn inside the brim?','hat cap wool clothes'],
['Film camera','Old Market','18','Wedged against the window on the last run. The counter reads 23. We’ve resisted the temptation to see what happens at 24.','What’s written on the underside?','silver black photography'],
['Teddy bear','Park Gate','17','Rode up front beside the driver for two loops. He’s now supervising the biscuit tin at the depot.','Where has he been mended?','brown toy stuffed animal bow'],
['Cherry keys','Town Hall','17','A passenger heard these sliding back and forth under a seat every time we took a bend. The cherries are surprisingly loud.','How many keys are on the ring?','keyring brass red fruit house'],
['Rubber duck','River Pier','16','Found facing the river. Squeaks on the way back up, which gave the evening cleaner quite a turn.','What colour are the initials underneath?','yellow toy bath bird'],
['Green backpack','North End','16','Left on the luggage rack above the folding seats. Packed for either a short walk or a very long lunch.','Name two things in the front pocket.','bag green rucksack canvas school'],
['Round glasses','Old Market','15','Folded into a crossword at the back of the carriage. Three down is still giving us trouble.','What was tucked into the case?','spectacles eyewear brown tortoise'],
['Orange brolly','Mill Street','15','Hanging from a handrail by the rear door. It opens perfectly. Closing it took two conductors.','Describe the mark on the handle.','umbrella rain orange wood'],
['Pink tulips','Park Gate','14','Found on the first tram of the morning. We’ve put them in the depot’s least chipped teapot and changed the water twice.','Who is the little envelope addressed to?','flowers bouquet newspaper pink']
,
['Snowflake glove','Town Hall','13','One left glove, still warm when the driver found it tucked behind his seat. We have checked all the right places for its partner.','What colour is the repair on the thumb?','yellow wool mitten knit'],
['Booth strip','Old Market','12','Slipped between the pages of a timetable. Four attempts at a sensible portrait. The last one came closest.','What did you write on the back?','photographs pictures photo booth portrait']
];
const colors=['#da3023','#eab026','#188a83','#218588','#cc2d20','#e9b42b'];
let current,source,busy=false,audio,timer,claims=[];
try{claims=JSON.parse(localStorage.getItem('line7-claims')||'[]')}catch{}
let seed=70;
function fibre(){seed=(seed*16807)%2147483647;return seed/2147483647}
function tear(el){
 const points=[],t=el.classList.contains('tape');
 for(let side=0;side<4;side++){
 const n=t?(side%2?20:40):180;
 for(let i=0;i<n;i++){
 const a=100*i/n,b=t?(side%2?fibre()*3:fibre()*1.5):fibre()*.84+.43*Math.sin(i*.25)+.4;
 points.push([[a,b],[100-b,a],[100-a,100-b],[b,100-a]][side].map(v=>v.toFixed(2)+'%').join(' '));
 }}
 el.style.setProperty('--tear','polygon('+points.join(',')+')')
}
document.querySelectorAll('.torn,.tape').forEach(tear);
function sound(bell=false){
 try{
 audio??=new AudioContext();audio.resume();let t=audio.currentTime;
 if(bell){for(const f of [950,1425,2860])for(const lag of [0,.17]){
 let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;g.gain.setValueAtTime(.032,t+lag);g.gain.exponentialRampToValueAtTime(.0001,t+lag+.7);o.connect(g).connect(audio.destination);o.start(t+lag);o.stop(t+lag+.72)}return}
 const b=audio.createBuffer(1,audio.sampleRate*.34,audio.sampleRate),d=b.getChannelData(0);
 for(let i=0;i<d.length;i++){let p=i/d.length;d[i]=(Math.random()-.5)*.105*Math.sin(p*Math.PI)*(Math.sin(p*13)**6+.25)*Math.random()}
 let s=audio.createBufferSource(),f=audio.createBiquadFilter();s.buffer=b;f.type='bandpass';f.frequency.value=3100;s.connect(f).connect(audio.destination);s.start()
 }catch{}
}
// Each entry gives the left edge, top, width and angle in board units.
const desktop=[
[430,54,292,-6],[1055,56,298,6],[765,574,247,-5],[494,605,222,7],[57,831,245,-7],[703,1017,219,4],[1145,424,247,-8],[760,26,87,8],[1201,708,197,7],[333,571,150,-8],[902,28,103,-5]];
const mobile=[
[28,339,220,-6],[146,796,217,6],[26,1197,201,-6],[169,1618,190,6],[23,1983,195,-6],[116,2300,210,4],[164,1060,189,-7],[275,333,76,6],[230,1404,137,8],[37,1618,117,-8],[37,769,83,-5]];
const route=[
['Mill Street',538,483,112,675,-5],['Old Market',978,501,250,748,4],['Park Gate',1100,911,117,1516,-4],['Town Hall',565,939,240,1904,3],['River Pier',200,1234,109,1960,-5],['North End',608,1287,275,2251,5]];
const drawing=`<span class="drawing sheet torn">I lost Pip<svg viewBox="0 0 140 132" fill="#d19359" stroke="#864823" stroke-width="3" stroke-linecap="round">
<defs><filter id="crayon"><feTurbulence baseFrequency=".12" numOctaves="2" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5"/></filter></defs>
<g filter="url(#crayon)"><circle cx="40" cy="20" r="14"/><circle cx="95" cy="21" r="14"/><path d="M44 58Q5 52 16 75L40 81Q16 130 54 119L68 111Q115 138 93 83Q132 69 112 58L86 56Z"/><ellipse cx="68" cy="39" rx="36" ry="29"/><path d="M52 34l2 2m25-2 2 2M61 43l11 1-6 5zM66 49q-4 10-13 2m13-2q5 10 13 2" fill="#382020" stroke="#382020" stroke-width="4"/><path d="M68 73l-21-9 2 19 20-10 19-8-1 18z" fill="#d53028" stroke="#d53028"/><path d="M116 22q-14-25 2-15 14-12 8 4z" fill="#f63843" stroke="#f63843"/></g></svg>— Bea, 6<i class="tape"></i></span>`;
function front(i){
 const [name,stop,day]=finds[i];
 const tag='<span class="tag sheet torn">'+name+'</span>';
 const pin='<i class="pin"></i>';
 if([7,9,10].includes(i))return '<img alt="" src="assets/'+({7:'brolly',9:'glove',10:'strip'})[i]+'.webp">'+tag+(i===7?'<i class="hook"></i>':pin);
 if(i===6)return '<span class="envelope"><img alt="" src="assets/6.webp"><span class="pocket"></span>'+tag+'</span>'+pin;
 let extra=i===2?drawing:i===4?'<span class="reply sheet torn">Does he still squeak?<b>Yes. Sadly.<br>— Len</b></span>':'';
 return extra+'<span class="print film"><img alt="" src="assets/'+i+'.webp"><span class="caption">'+name+'</span><span class="meta"><span>'+stop+'</span><time>'+day+' Jun</time></span></span>'+([4,8].includes(i)?'<i class="tape"></i>':pin)
}
function place(el,[x,y,w,r]){
 for(const [k,v] of Object.entries({x,y,w,r:r+'deg'}))el.style.setProperty('--'+k,v)
}
function arrange(){
 const small=phone.matches,coords=small?mobile:desktop;
 coords.forEach((a,i)=>place($('#item'+i),a));
 const pts=route.map(([name,x,y,a,b,r],i)=>{
 if(small){x=a;y=b}const label=$('#stop'+i);place(label,[x,y,0,r]);
 const pin=label.querySelector('.pin'),unit=(small?390:1440)/board.offsetWidth;
 const offset=(pin.offsetLeft+pin.offsetWidth/2-label.offsetWidth/2)*unit;
 return [x+offset,y+offset*Math.sin(r*Math.PI/180)]});
 let d='M'+pts[0].join(' ');
 pts.slice(1).forEach(([x,y],i)=>{
 let [a,b]=pts[i]; const bend=small?[[0,24],[210,0],[0,75],[-10,18],[-165,55]][i]:[[0,38],[-38,0],[0,58],[-80,16],[0,60]][i];
 d+=' Q'+[(a+x)/2+bend[0],(b+y)/2+bend[1],x,y].join(' ')
 });
 $('#cord').setAttribute('viewBox','0 0 '+(small?'390 2990':'1440 1390'));
 $('#cord').innerHTML='<path class="thread" d="'+d+'"/><path class="shine" d="'+d+'"/>';
}
function toast(message){
 const s=$('#status');s.innerHTML='<span class="ticket"></span>';s.firstChild.textContent=message;
 if(!calm.matches)s.animate({translate:['0 -145%','0 7%','0 0']},410);
 clearTimeout(timer);timer=setTimeout(()=>s.replaceChildren(),2600)
}
$('#bell').onclick=()=>{sound(true);if(!calm.matches)$('#bell').animate({rotate:['0deg','-14deg','10deg','-6deg','0deg']},480);toast('Ding ding! Next stop, Mill Street.')};
function action(parent,label,fn,cls='link'){
 const b=document.createElement('button');b.className=cls;b.textContent=label;b.onclick=fn;parent.append(b);return b
}
function closeIndex(){
 $('.index')?.remove();const on=$('.stop [aria-expanded=true]');if(on)on.setAttribute('aria-expanded','false');
}
function listing(parent,ids,hide){
 parent.replaceChildren();
 if(!ids.length)parent.textContent='No match on this board.';
 ids.forEach(i=>action(parent,finds[i][0],()=>{hide();openFind(i)}));
 action(parent,'Clear filter',hide);
 $('#announce').textContent=ids.length+' finds'
}
function clearSearch(){search.value='';$('#results').hidden=true}
search.oninput=()=>{
 closeIndex();let q=search.value.trim().toLowerCase();$('#results').hidden=!q;
 if(q)listing($('#results'),finds.flatMap(([n,s,d,,,tags],i)=>q.split(/\s+/).every(w=>[n,s,d,tags,'june'].join(' ').toLowerCase().includes(w))?[i]:[]),clearSearch)
};
route.forEach(([name],i)=>{
 const el=document.createElement('div');el.id='stop'+i;el.className='placed stop lift';
 const button=document.createElement('button');button.className='paper-control';button.setAttribute('aria-expanded','false');
 button.innerHTML='<span class="label sheet torn">'+name+'</span><i class="pin"></i>';el.append(button);$('#route').append(el);
 const ids=finds.flatMap((f,j)=>f[1]===name?[j]:[]);
 button.onclick=()=>{
 const opened=el.querySelector('.index');closeIndex();clearSearch();if(opened)return;
 sound();button.setAttribute('aria-expanded','true');
 const list=document.createElement('div');list.className='index sheet torn';el.append(list);
 listing(list,ids,()=>{closeIndex();button.focus({preventScroll:true})});
 // A stop near the bottom edge needs the slip above its pin.
 if(list.getBoundingClientRect().bottom>$('#viewport').getBoundingClientRect().bottom){
  list.style.top='auto';list.style.bottom='100%'
 }
 const r=list.getBoundingClientRect();list.style.marginLeft=Math.max(12-r.left,Math.min(0,innerWidth-12-r.right))+'px';
 if(r.bottom>innerHeight)list.scrollIntoView({block:'nearest',behavior:calm.matches?'instant':'smooth'})
 };
 ids.forEach(j=>{
 const p=document.createElement('button');p.id='item'+j;p.className='find placed paper-control lift';p.innerHTML=front(j);p.style.setProperty('--gloss',colors[j%6]);p.style.setProperty('--delay',j*50+'ms');
 p.onclick=()=>openFind(j);wall.append(p);
 })
});
document.querySelectorAll('.torn,.tape').forEach(tear);arrange();
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('enter');e.target.onanimationend=()=>e.target.classList.remove('enter');observer.unobserve(e.target)}}));
wall.querySelectorAll('.find').forEach(el=>observer.observe(el));
document.addEventListener('click',e=>{if(!e.target.closest('.stop'))closeIndex();if(!e.target.closest('.search'))clearSearch()});
function motion(el,frames,duration,opts={}){
 if(calm.matches)return Promise.resolve();
 const a=el.animate(frames,{duration,easing:'cubic-bezier(.32,.03,.2,1)',...opts});return a.finished.catch(()=>{})
}
let camera,stored=true,fromCorner=false;
const exhibit=$('#findView');
let keyboard=false;
document.addEventListener('keydown',e=>{
 if(!e.metaKey&&!e.ctrlKey&&!e.altKey){keyboard=true;document.documentElement.classList.add('keyboard')}
},true);
document.addEventListener('pointerdown',()=>{
 keyboard=false;document.documentElement.classList.remove('keyboard')
},true);

function squeak(){
 try{
 audio??=new AudioContext();audio.resume();
 const osc=audio.createOscillator(),env=audio.createGain(),t=audio.currentTime;
 osc.type='triangle';
 for(const [delay,hz] of [[0,510],[.055,1090],[.12,890],[.2,1240],[.29,560]])osc.frequency.exponentialRampToValueAtTime(hz,t+delay);
 env.gain.setValueAtTime(.001,t);env.gain.exponentialRampToValueAtTime(.095,t+.04);env.gain.exponentialRampToValueAtTime(.001,t+.31);
 osc.connect(env).connect(audio.destination);osc.start(t);osc.stop(t+.32)
 }catch{}
}
function crossword(){
 const rows=['TRAM#P#','I#I##I#','C#LAMP#','K#L####','E##RIDE','TOWN##N','###D#OD'];
 return '<div class="puzzle crease"><b>Evening crossword</b><div class="squares">'+
 rows.join('').split('').map((c,i)=>'<span class="'+(c==='#'?'black':'')+'">'+
 ([0,2,5,16,24,35].includes(i)?'<small>'+(1+[0,2,5,16,24,35].indexOf(i))+'</small>':'')+
 (c!=='#'&&i!==5&&i!==12&&i!==19&&i<21?c:'')+'</span>').join('')+
 '</div><b class="clue"><em>3 down</em> Bea’s bear (3)</b><img class="specs" src="assets/specs.webp" alt="Round tortoiseshell glasses"></div>'
}
function buildView(){
 const i=current;
 exhibit.className='view'+i;
 exhibit.innerHTML='<div class="kept lift">'+front(i)+'</div>';
 const kept=exhibit.firstChild;
 kept.style.setProperty('--gloss',colors[i%6]);
 if(i===7)kept.insertAdjacentHTML('beforeend','<img class="opened" src="assets/open.webp" alt="Open orange umbrella">');
 if(i===6)kept.insertAdjacentHTML('beforeend',crossword());
 if(i===1)kept.insertAdjacentHTML('beforeend','<div class="rear lift"><img src="assets/rear.webp" alt="Open camera back"><div class="negative">'+[0,2,4].map(n=>'<img alt="" src="assets/'+n+'.webp">').join('')+'</div><img class="lid" src="assets/lid.webp" alt=""></div>');
 if(i===4){
 const squeeze=action(kept,'Squeeze me',()=>{squeak();bounce()},'squeeze sheet torn');
 squeeze.setAttribute('aria-label','Squeeze the duck')
 }
}
function bounce(){
 const photo=exhibit.querySelector('.print');
 if(photo)motion(photo,[{scale:'1 1'},{scale:'1.08 .87'},{scale:'.97 1.05'},{scale:'1 1'}],360)
}
function zoom(){
 const r=source.getBoundingClientRect(),base=board.getBoundingClientRect();
 const aim=fromCorner?null:exhibit.getBoundingClientRect();
 const scale=fromCorner?1.6:phone.matches?1.62:2.12;
 const x=(aim?aim.left+aim.width/2:innerWidth/2)-(r.left+r.width/2-base.left)*scale;
 const y=(aim?aim.top+aim.height/2:innerHeight/2)-(r.top+r.height/2-base.top)*scale-base.top;
 return 'translate('+x+'px,'+y+'px) scale('+scale+')'
}
function handleFind(){
 const part=s=>exhibit.querySelector(s)
 function play(el,frames,start,end){
   if(el)motion(el,frames,end-start)
 }
 if(current===7){
 play(part('.opened'),[{transform:'scaleX(.035) scaleY(.9)',clipPath:'inset(0 48%)'},{transform:'scaleX(1.04)',clipPath:'inset(0)',offset:.84},{transform:'none',clipPath:'inset(0)'}],220,870);
 play(part('img'),[{transform:'scaleX(1)'},{transform:'scaleX(0)'}],260,440)
 }
 if(current===6){
 play(part('.envelope'),[{transform:'none'},{transform:'translateY(105%) rotate(-10deg) scale(.78)'}],180,770);
 play(part('.puzzle'),[{clipPath:'inset(100% 0 0)',translate:'0 55%'},{clipPath:'inset(0)',translate:'0 0'}],165,690);
 play(part('.specs'),[{translate:'0 125%',rotate:'12deg'},{translate:'0 0',rotate:'0deg'}],330,890)
 }
 if(current===1){
 play(part('.rear'),[{transform:'scale(.02) rotate(14deg)'},{transform:'scale(1) rotate(6deg)'}],120,470);
 play(part('.lid'),[{transform:'perspective(500px) rotateX(0deg)'},{transform:'perspective(500px) rotateX(116deg)'}],370,690);
 play(part('.negative'),[{clipPath:'inset(0 0 0 98%)'},{clipPath:'inset(0)'}],540,900)
 }
 if(current===2)play(part('.drawing'),[{transform:'rotateY(0deg)'},{transform:'rotateY(90deg)'}],100,360);
 if(current===4){play(part('.squeeze'),[{scale:0},{scale:1}],450,840);squeak();bounce()}
 if(current===10)play(part('img'),[{clipPath:'inset(0 0 62%)'},{clipPath:'inset(0)'}],140,800);

}
const boardTitle=document.title
let boardY=0
function openFind(i){
 if(busy||!stage.hidden)return;busy=true;fromCorner=false;current=i;source=$('#item'+i);
 if(!restoring)boardY=scrollY
 closeIndex();clearSearch();source.classList.remove('enter');source.blur();
 let r=source.getBoundingClientRect();if(r.bottom<40||r.top>innerHeight-40)source.scrollIntoView({block:'center',behavior:'instant'});
 board.inert=true;document.body.classList.add('near');stage.hidden=false;stage.setAttribute('data-scroller','');stage.scrollTop=0;
 buildView();item();camera=zoom();sound();source.classList.add("off");board.style.transform=camera;handleFind();busy=false;stage.focus({preventScroll:true})
}
function closeFind(){
 if(busy||stage.hidden)return;sceneHistory(false);busy=true;sound();stage.scrollTop=0;
 board.style.transform=''
 document.title=boardTitle
 if(fromCorner){source.classList.remove('off');source=$('#savedStub'+current)||$('#home')}
 stage.hidden=true;stage.removeAttribute("data-scroller");record.replaceChildren();exhibit.replaceChildren();source.classList.remove('off');board.inert=false;document.body.classList.remove('near');scrollTo(0,boardY);if(keyboard)source.focus({preventScroll:true});busy=false
}
stage.tabIndex=-1
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(!stage.hidden)($('#fold')||$('#back')).click();else if($('.index')){const b=$('.stop [aria-expanded=true]');closeIndex();b.focus()}else clearSearch()}
});
document.fonts.ready.then(arrange);
window.addEventListener('resize',arrange);
window.addEventListener('resize',()=>{if(!stage.hidden&&!busy){board.style.transform='';camera=zoom();board.style.transform=camera}});
function item(){
 sceneHistory(1);
 const [name,stop,day,story]=finds[current],type=({1:'photo-log',2:'bea',4:'duck-note',5:'tagback',6:'letter',7:'rain',9:'tagback',10:'long'})[current]||'torn';
 const text=current===2?'Dear driver, I left Pip on the seat by the window. He likes to see where he’s going. Please let him sit up front until I come back.<br>Love, Bea':story;
 record.innerHTML='<div class="paper '+type+'-paper"><div class="sheet crease '+type+'"></div><h2>'+(current===2?'A letter about Pip':name)+'</h2><strong>'+day+' June · '+stop+'</strong><p class="story">'+text+'</p><p>Held at the North End tram depot until '+day+' July.</p></div>';
 $('#back').onclick=closeFind;
 const claim=claims.find(c=>c.id===current);
 const tab=action(record,'',()=>swap(()=>claim?receipt(claim):form()),'ticket-end');
 tab.innerHTML='<span class="serial">7</span><b>'+(claim?'View my claim':'This is mine')+'</b><span class="tear-text">'+(claim?'Read slip':'Tear here')+'</span>'
}
function swap(next){
 if(busy)return;busy=true;sound();
 next();stage.scrollTop=phone.matches?Math.max(0,record.offsetTop-94):0;
 busy=false;($('#record input')||$('#back'))?.focus({preventScroll:true})
}
function form(){
 sceneHistory(2,"form");
 record.innerHTML='<div class="binding crease"><button id="fold" type="button">Fold ticket</button>Line 7 · Claim ticket</div><form class="stub claim"><h2>'+finds[current][0]+'</h2><label>Your name<input required maxlength="60" autocomplete="off"></label><label>'+finds[current][4]+'<textarea required maxlength="240"></textarea></label><p>Practice claim only. Use a made-up name. Saved on this device.</p><div class="perf"><button class="primary">Tear off claim</button></div></form>';
 $('#fold').onclick=()=>swap(item);
 const f=$('#record form');f.noValidate=true;
 f.onsubmit=async e=>{
 e.preventDefault();if(busy)return;
 for(const el of f.querySelectorAll('input,textarea'))if(!el.value.trim()){el.focus();toast(el.closest('label').textContent.trim());return}
 const c={id:current,name:f.querySelector('input').value.trim(),proof:f.querySelector('textarea').value.trim()};
 busy=true;sound();await motion(f,[{transform:'none'},{transform:'translate(-2px,3px) rotate(-5deg)',offset:.46},{transform:'translate(14px,36px) rotate(-10deg)',offset:.73},{transform:'translate(30px,105vh) rotate(-14deg)'}],560,{easing:'ease-in'});
 claims.push(c);persist();receipt(c);stage.scrollTop=phone.matches?Math.max(0,record.offsetTop-94):0;
busy=false;
 $('#back').focus({preventScroll:true});toast(stored?'Pinned in My claims':'Saved for this visit only')
 }
}
function receipt(c){
 sceneHistory(1,"receipt");
 const [name,stop,day]=finds[c.id];
 record.innerHTML='<div class="stub claim"><h2>'+name+'</h2><strong>'+day+' June · '+stop+'</strong><p></p><p></p><p>Show this slip at North End tram depot, 8 am to 6 pm, by '+day+' July. Bring ID.</p><p>Demo ticket. Nothing has been sent.</p></div>';
 $('#back').onclick=closeFind;const paper=$('#record .claim');paper.children[2].textContent=c.name;paper.children[3].textContent=c.proof;
 action(paper,'Print slip',()=>window.print(),'primary');action(paper,'Remove claim',()=>swap(()=>removePrompt(c)),'remove-claim')
}
function removePrompt(c){
 const name=finds[c.id][0];
 sceneHistory(2,'remove');
 record.innerHTML='<div class="paper sheet torn"><button id="fold">Keep slip</button><h2>Remove this slip?</h2><p>This erases your saved details for the '+name.toLowerCase()+'.</p></div>';
 $('#fold').onclick=()=>swap(()=>receipt(c));action($('#record .paper'),'Remove slip',()=>{claims=claims.filter(x=>x!==c);persist();if(fromCorner)closeFind();else swap(item)},'primary')
}
function persist(){
 try{localStorage.setItem('line7-claims',JSON.stringify(claims));stored=true}catch{stored=false}
 updateCorner()
}
function updateCorner(){
 const stubs=$('#stubs');stubs.replaceChildren();
 function add(){
 const wrap=document.createElement('div');wrap.className='stubwrap lift';wrap.innerHTML='<i class="pin"></i>';stubs.append(wrap);return wrap
 }
 if(!claims.length)add().innerHTML+='<div class="stub">Your torn tickets go here.<br>Pull a find to make a claim.</div>';
 claims.forEach(c=>{
 const [name,stop,day]=finds[c.id],wrap=add();
 const b=action(wrap,'',()=>{if(!restoring)boardY=scrollY;fromCorner=true;source=wrap;current=c.id;camera=zoom();wrap.classList.add('off');board.inert=true;stage.hidden=false;stage.setAttribute('data-scroller','');stage.scrollTop=0;document.body.classList.add('near');receipt(c);record.style.visibility='visible';board.style.transform=camera;sound();$('#back').focus({preventScroll:true})},'paper-control');
 b.id='savedStub'+c.id;b.style.width='100%';b.innerHTML='<span class="stub"><strong>'+name+'</strong>'+stop+' · '+day+' June<br>Read ticket</span>'
 });
 sizeBoard()
}
function go(el){
 el.scrollIntoView({block:'center',behavior:'instant'});
 el.focus({preventScroll:true})
}
$('#saved').onclick=()=>go($('#corner'));$('#home').onclick=()=>go(search);
function sizeBoard(){
 const base=innerWidth*(phone.matches?2990/390:1390/1440);
 board.style.height=Math.max(base,$('#corner').offsetTop+$('#corner').offsetHeight)+'px';
 $('#cord').style.height=base+'px'
}
updateCorner();
new ResizeObserver(sizeBoard).observe($('#corner'));
 

// Rebuild the paper at this history entry without adding a second visit.
let restoring=false
function sceneHistory(depth,view='item'){
 if(depth)document.title=({form:'Claim',receipt:'Claim ticket',remove:'Remove claim'}[view]||finds[current][0])+' | '+boardTitle
 if(restoring)return
 depth=Number(depth)
 const url=depth?'#find/'+current+'/'+view:location.pathname+location.search
 if(location.hash!==url){
  if(location.hash.startsWith('#find/')){
   const prior=history.state||{depth:1,current,fromCorner,view:location.hash.split('/')[2],boardY}
   history.replaceState({...prior,readingY:stage.scrollTop},'')
  }
  history.pushState({depth,current,fromCorner,view,boardY},'',url)
 }
}
function restore(){
 const [,id,view]=location.hash.split('/')
 const saved=history.state || (/^\d+$/.test(id)&&finds[id]?{depth:1,current:+id,view}:null)
 restoring=true
 try{
  if(!stage.hidden)closeFind()
  if(!saved?.depth||!finds[saved.current])return
  boardY=saved.boardY||0
  const claim=claims.find(c=>c.id===saved.current)
  if(saved.fromCorner&&claim)$('#savedStub'+saved.current).click()
  else openFind(saved.current)
  if(claim&&saved.view==='remove')swap(()=>removePrompt(claim))
  else if(claim&&saved.view!=='item')swap(()=>receipt(claim))
  else if(saved.view==='form'&&!claim)swap(form)
  if(saved.readingY!=null)stage.scrollTop=saved.readingY
 }finally{restoring=false}
}
addEventListener('popstate',restore)
restore()
