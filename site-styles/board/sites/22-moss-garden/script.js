const $=s=>document.querySelector(s), garden=$('main'), page=$('#page'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
const notes=[
['The low gate','The first stone is hollowed in the middle. That little spoonful of rain has been here since breakfast. A sparrow used it twice while we were sweeping.','Stand still until the rings disappear. Watch where the next one starts.'],
['Silver tips','On the wall to your left, the dry moss looks almost grey. A few minutes into a shower the leaves unfold, and the whole wall changes colour from the top down.','Look for a pale strip under the coping stone. The rain can’t quite reach it.'],
['A small forest','Bend down beside the soft green mound. Each upright shoot of haircap moss has its own crown of narrow leaves. From the height of an ant the path must be quite dark.','Cup your hands around one eye. How many shades of green fit inside?'],
['The drip line','The maple holds back the first few minutes of rain. Then a very large drop falls from the same leaf tip, again and again. It has made a small bare patch in the moss.','Listen for the slower beat underneath the rain.'],
['The crossing','At the middle stone you can hear the water running under the path. We left a gap beneath the slate so the newts could get through. They also go over the top.','Look across the pond at water level. A nose and two eyes make a very small island.'],
['Red threads','Those fine red stalks above the moss each carry a capsule. When it dries, a little lid comes loose and spores can travel on the breeze. Rain is a good time to see them standing still.','Find a capsule shaped like a bent street lamp. Leave it in place.'],
['The old lantern','One side of the lantern is thick with moss. The other side gets an hour of afternoon sun and has only a few green freckles. The compass has very little to do with it.','Follow the edge of the shade down the stone.'],
['A clean sweep','Every morning we lift the maple leaves with bamboo tongs. A wet leaf left flat here can shut out the light for weeks. The smallest leaves get away with it.','See if you can find the five-pointed shadow where a leaf used to be.'],
['Under the eaves','The last stone is dry at one end. Leave your umbrella there, point down in the gravel. The sound you can hear above the door is the rain chain emptying into a jar.','Take one last look back. From here the nine stones look like a single long brush mark.']
];
const coords=[[24,86,14,29,90],[36,77,12.6,50,82],[47,68,11,76,76],[57,73,11.8,57,69],[66,82,12,31,73],[76,77,10.7,16,65],[83,69,9.5,35,59],[76,63,8.6,59,61],[67,60.5,8,79,55]];
$('#path').innerHTML=coords.map(([x,y,w,a,b],i)=>`<button class="stone" data-open="${i}" aria-label="Stone ${i+1}, ${notes[i][0]}" style="--x:${x};--y:${y};--w:${w};--a:${a};--b:${b};--i:${i}"><span class="token"><img class="rock slate" src="art/${i}.webp" alt=""><span>${i+1}</span></span></button>`).join('');
const sky=$('#hills');
let w,h;
function size(){
 if(garden.hidden)return;
 w=garden.clientWidth;h=garden.clientHeight;sky.width=w;sky.height=h;
 const rand=Math.random,c=sky.getContext('2d');
 c.filter='blur(5px)';
 for(let j=0;j<3;j++){
 const grad=c.createLinearGradient(0,h*.08,0,h*.55);
 grad.addColorStop(0,'#6eaaa35c');grad.addColorStop(1,'#b9d9cc00');c.fillStyle=grad;c.beginPath();c.moveTo(0,h);
 for(let x=0;x<w+6;x+=4){
 let u=x/w,y=h*(.2+.093*j+.058*Math.sin(u*9+j*4)+.019*Math.cos(u*29+j)-.095*Math.cos(u*6));
 c.lineTo(x,y-rand()*16)
 }c.lineTo(w,h);c.fill()
 }
}
size();window.addEventListener('resize',size);
brushRing($('#ink'));
const homeRain=rainOn($('#weather'),.565);
const care=[
 ['A shallow dish','Start with a wide pot with drainage holes. Put it near a bright window, out of direct afternoon sun. If the sill feels hot at midday, move the dish back.','Fill with damp soil'],
 ['Make a bed','Firm the surface lightly. Match the soil to the bed the moss grew on. A moss that lived on bark may never settle on soil.','Press the moss into place'],
 ['A little hill','Use nursery-grown, soil-loving moss. Leave wild mats where they are. Press the underside into contact with the soil, right up to the edges.','Add pebbles and mist'],
 ['Let it settle','A pebble holds down a curling corner. Check underneath the moss each morning. If it feels dry, mist with clean rainwater and let the excess drain. A sour smell means it needs more air.','Start a fresh dish']
];
const teas=[
 ['Hojicha','We roast the leaves just before opening. The first sip tastes of toasted nuts, the last of burnt sugar. There’s a square of brown sugar cake to go with it.'],
 ['Gyokuro','Shade-grown leaves give this tea a savoury sweetness. We serve it barely warm in the blue cup. Keep the leaves for a second, quicker steep.']
];
const artAlt=['A sparrow beside a hollow filled with rain','Silver moss creeping over old stone','A miniature forest of star-shaped shoots','A raindrop gathering on a maple leaf','A newt climbing onto the slate','Crimson threads with golden capsules','A lantern with moss on its roof','Maple leaves and bamboo tongs','A copper rain chain dripping into a jar'];
const rock=i=>$('#path [data-open="'+i+'"]');
let current=null,origin,shower,busy=false,stage=0,selected=-1;
const back='<button id="back" data-home class="words">Back to the garden</button>';
function ahead(n){
 return n===9?'<button data-open="tea" class="door"><img src="art/shore.webp" alt=""><span class="words hand">Into the tea room</span></button>':
 `<button data-open="${n}" class="ahead" aria-label="Step to stone ${n+1}, ${notes[n][0]}"><img class="slate" src="art/${n}.webp" alt=""><span class="words">${n+1}</span><em class="words hand">Step here</em></button>`
}
function place(k){
 const [title,body,prompt]=notes[k];
 return `<div class="scene pond stop s${k} ${[1,3,6].includes(+k)?'reverse':''}">
 <div class="water"></div><canvas class="rain"></canvas>
 <img class="ground wet-slate" src="art/${k}.webp" alt="">
 <div class="shade"></div>
 <img class="subject" src="art/view${k}.webp" alt="${artAlt[k]}">
 ${back}
 <article class="words"><h2>${title}</h2><p>${body}</p><p class="hand">${prompt}</p></article>
 ${ahead(+k+1)}</div>`
}
function cup(i){
 return `<button class="cup c${i}" data-cup="${i}" aria-pressed="${selected===i}"><img src="art/view${10+i}.webp" alt=""><span class="hand words">${teas[i][0]}</span></button>`
}
function room(){
 return `<div class="scene tea cedar">
 <div class="window"><div class="water"></div><img src="art/bridge.webp" alt="A footbridge across the pond in the rain"><canvas class="rain"></canvas></div>
 <div class="jamb shoji"></div><div class="sill cedar"></div>
 ${back}<aside class="paper"><article class="words" aria-live="polite">${teaText()}</article></aside>
 ${cup(0)}${cup(1)}</div>`
}
function teaText(){
 let [name,note]=teas[selected]||['Tea room','Six seats face the pond. Take whichever one the cat has left you. We’re open from 2 to 5 pm, with the last pour at 4:30.'];
 return `<h2>${name}</h2><p>${note}</p><p class="hand">${selected<0?'Pick up a cup on the sill.':'Set the cup down or try the other tea.'}</p>`
}
function pot(){
 return `<div class="scene care paper ghost-print">${back}<img class="frond" src="art/view9.webp" alt="">
 <article class="words" aria-live="polite">${potText()}</article>
 <button class="dish" aria-label="${care[stage][2]}"><img src="art/dish${stage}.webp" alt=""><span class="words hand">${care[stage][2]}</span></button>
 </div>`
}
function potText(){
 return `<h2>${care[stage][0]}</h2><p>${care[stage][1]}</p>${stage?'<button class="undo">Undo last step</button>':''}`
}
function today(){
 return `<div class="scene pond today"><div class="water"></div><img class="distance" src="art/bridge.webp" alt=""><canvas class="rain"></canvas>${back}
 <article class="words"><h2>Rain today</h2><p>Light rain, 16°C. The maples have started dripping. We open for the three wettest hours of the afternoon, from 2 to 5 pm.</p><p class="hand">The fifth stone is slippery on the left.</p></article>${ahead(0)}</div>`
}
function render(k){
 if(k!==null)garden.classList.add("returned");
 shower?.stop();current=k;page.hidden=k===null;garden.hidden=k!==null;
 page.innerHTML=k===null?'':k==='tea'?room():k==='care'?pot():k==='today'?today():place(k);
 if($('.rain'))shower=rainOn($('.rain'),k==='tea'?.6:k==='today'?.55:0);
 if(notes[k])rock(k).classList.add('seen');
 window.scrollTo(0,0)
}
const ease='cubic-bezier(.42,0,.18,1)';
const animate=(el,frames,duration,delay=0)=>el.animate(frames,{duration,delay,fill:'both',easing:ease});
const gardenTitle=document.title;
function go(k){
 busy=false
 if(current===k)return
 const previous=current,backHome=k===null
 if(previous===null)origin=document.activeElement
 sceneHistory(k)
 render(k)
 document.title=backHome?gardenTitle:$('#page h2').textContent+' | '+gardenTitle
 if(backHome){size();(notes[previous]?rock(previous):origin)?.focus({preventScroll:true})}
 else{const heading=$('#page h2');heading.tabIndex=-1;heading.focus({preventScroll:true})}
 resume()
}
function resume(){
 busy=false;

}
function build(next){
 const btn=$('.dish'),old=btn.querySelector('img'),img=new Image();
 stage=next;img.src='art/dish'+stage+'.webp';img.alt='';
 btn.insertBefore(img,btn.querySelector('span'));btn.setAttribute('aria-label',care[stage][2]);
 btn.querySelector('span').textContent=care[stage][2];
 $('.care article').innerHTML=potText();
 if(reduce.matches){old.remove();return}
 busy=true;
 if(stage===3)for(let i=0;i<35;i++){
  const drop=document.createElement('i');drop.className='spray';
  drop.style.left=18+Math.random()*63+'%';drop.style.top=30+Math.random()*26+'%';btn.append(drop);
  animate(drop,[{transform:'translateY(-12vh)',opacity:0},{opacity:1,offset:.5},{opacity:0,transform:'none'}],620,260+Math.random()*400).finished.then(()=>drop.remove())
 }
 animate(img,[{clipPath:'inset(0 100% 0 0)',opacity:.7},{clipPath:'inset(0)',opacity:1}],570).finished.then(()=>{old.remove();if(img.isConnected)resume()})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.open!=null)go(b.dataset.open);
 else if(b.id==='back')go(null);
 else if(busy)return;
 else if(b.matches('.dish'))build((stage+1)%4);
 else if(b.matches('.undo')){$('.dish').focus();build(stage-1)}
 else if(b.matches('.cup')){
  selected=selected==b.dataset.cup?-1:+b.dataset.cup;
  document.querySelectorAll('.cup').forEach(el=>el.setAttribute('aria-pressed',selected==el.dataset.cup));
  $('.tea article').innerHTML=teaText()
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&current!==null)go(null)});
document.addEventListener('pointerdown',e=>{
 const c=current===null?$('#weather'):$('.rain');if(!c)return;
 const r=c.getBoundingClientRect(),y=e.clientY-r.top;
 if(current!==null||y>h*.5)(current===null?homeRain:shower).splash(e.clientX-r.left,y)
});
// A gust brings a handful of maple leaves to rest on the pond.
$('.seal').onclick=()=>{
 document.querySelectorAll('.falling').forEach(l=>l.remove());
 for(let i=0;i<7;i++){
 const leaf=document.createElement('div');
 leaf.className='falling';
 leaf.innerHTML=`<svg viewBox="0 0 80 80" aria-hidden="true"><defs><linearGradient id="ruby${i}" x2=".8" y2="1"><stop stop-color="#87301b"/><stop offset=".5" stop-color="#ce4b26"/><stop offset="1" stop-color="#f59d33"/></linearGradient></defs><path fill="url(#ruby${i})" stroke="#973c1a" stroke-width=".5" d="M40 56L14 64 19 60 17 59 31 52 6 44 10 43 2 37 19 40 18 37 31 44 15 14 22 21 21 16 36 38 34 23 37 25 40 1 44 24 47 21 44 39 60 16 59 22 67 14 49 45 64 37 63 40 79 36 69 43 73 44 50 52 66 60 61 60 67 65Z"/><path stroke="#ffca72" stroke-width=".8" d="M40 10V54L21 23M40 54L12 41M40 54L21 61M40 54L59 24M40 54L70 40M40 54L60 61"/><path stroke="#883c20" d="M40 55q-2 13 5 21"/></svg>`;
 const x=(.1+i*.13)*w,y=h*(.61+Math.random()*.35);
 leaf.style.cssText=`left:${x}px;top:${y}px;rotate:${Math.random()*75-35}deg`;
 $('.land').append(leaf);
 if(!reduce.matches){
 const a=leaf.animate([{transform:'translate(14vw,-65vh) rotate(100deg)',opacity:0},{transform:'translate(4vw,-42vh) rotate(10deg)',opacity:1,offset:.2},{transform:'translate(-4vw,-20vh) rotate(-65deg)',offset:.47},{transform:'scaleY(.52)',offset:.65},{transform:'translateX(12px) scaleY(.52)',opacity:1,offset:.9},{transform:'translateX(14px) scaleY(.52)',opacity:0}],{duration:6000,delay:i*250,fill:'both'});
 setTimeout(()=>homeRain.splash(x,y),3900+i*250);a.finished.then(()=>leaf.remove())
 }
 }
};


// Use a prefix so the browser never scrolls to a hidden scene element.
function sceneHistory(open) {
 const hash=open==null?'':'#visit/'+open
 if(location.hash!==hash)history.pushState({scene:open},'',hash||location.pathname+location.search)
}
function readScene(){
 const key=location.hash.split('#visit/')[1]
 go(['tea','care','today'].includes(key) || /^[0-8]$/.test(key)?key:null)
}
addEventListener('popstate',readScene)
if(location.hash)readScene()
