const el=s=>document.querySelector(s);
const start=el('#start'),ending=el('#ending'),dialog=el('#guide'),picker=el('#picker'),more=el('#more');
let state='ready',distance=0,mail=0,height=0,vy=0,low=false,objects=[],time=0,player=0;
let best=0,sound=false,audio,bonus=0;
try{best=Number(localStorage.roofBest)||0;sound=localStorage.roofAudio==='yes'}catch{}
const points=()=>Math.floor(distance/10)+mail*25;
const pad=n=>String(n).padStart(5,'0');
function tone(hz,len=.09,end=hz){
 if(!sound||!window.AudioContext)return;
 audio??=new AudioContext();
 if(audio.state==='suspended')audio.resume();
 const osc=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
 osc.type='square';osc.frequency.value=hz;osc.frequency.exponentialRampToValueAtTime(end,t+len);
 gain.gain.value=.038;gain.gain.exponentialRampToValueAtTime(.0001,t+len);
 osc.connect(gain).connect(audio.destination);osc.start();osc.stop(t+len)
}
function icon(){
 el('#sound').ariaLabel=sound?'Mute sound':'Turn sound on';
 el('#sound').title=el('#sound').ariaLabel;
 el('#sound').innerHTML=kit.icon(sound?'sound':'muted');
}
icon();
el('#sound').onclick=()=>{sound=!sound;icon();tone(620);try{localStorage.roofAudio=sound?'yes':'no'}catch{}};
el('#city').textContent=city;
if(edition===6){
 // The Pixel edition has a dedicated play surface.
 el('.brand [data-icon]').remove();
 el('#themes').hidden=true;
 el('#guide p:last-of-type').textContent='Press P to pause.';
}
routes.forEach(([name,p],i)=>{
 const b=document.createElement('button');
 b.style.setProperty('--band','linear-gradient(110deg,'+p[0]+' 32%, '+p[1]+' 32% 66%, '+p[6]+' 66%)');
 b.textContent=name;b.title=editions[i].slice(3).replaceAll('-',' ');
 if(p===pal)b.setAttribute('aria-current','true');
 b.onclick=()=>{if(p===pal)picker.close();else location.href=new URL(i===6?'19-pixel/index.html':'index.html?edition='+i,document.baseURI)};
 el('#picker nav').append(b)
});
function reset(){
 distance=mail=height=vy=bonus=0;low=false;
 const first=Math.max(270,W*.55);
 objects=[{x:first,fly:false},{x:first+10,letter:true},{x:first+210,fly:true}];
}
function resize(){
 const next=matchMedia('(max-width:760px)').matches?300:540;
 const rect=canvas.getBoundingClientRect();
 const rows=Math.max(146,Math.round(next*rect.height/rect.width));
 if(next===W&&player&&canvas.height===rows)return;
 if(state==='running')pause();
 const prev=player;
 W=canvas.width=next;canvas.height=rows;player=Math.round(W*.14);
 if(state==='ready')reset();else objects.forEach(o=>o.x+=player-prev);
 draw()
}
function setState(next){
 state=next;low=false;
 const [symbol,label]={running:['pause','Pause'],paused:['play','Resume'],over:['retry','Retry'],ready:['play','Start run']}[state];
 start.innerHTML=kit.icon(symbol)+label;
 el('.tip').hidden=state!=='ready';
 ending.hidden=state==='running'||state==='ready';
 if(!ending.hidden){
  el('#ending strong').textContent=state==='paused'?'Paused':'Route complete';
  el('#ending span').textContent=Math.floor(distance/10)+' m  ·  '+mail+' letter'+(mail===1?'':'s')+'  ·  '+points()+' pts';
 }
}
function pause(){if(state==='running')setState('paused')}
function play(){
 if(state==='running'){pause();return}
 if(state!=='paused')reset();
 setState('running');tone(330,.12,660)
}
function jump(){
 if(state!=='running')play();
 if(height<=0){low=false;vy=333;height=.01;tone(300,.16,890)}
}
function duck(){
 if(state!=='running')play();
 low=true;vy=Math.min(vy,-315)
}
function release(){low=false}
function step(dt){
 const speed=Math.min(278,154+distance*.009);
 const dx=speed*dt;
 distance+=dx;bonus=Math.max(0,bonus-dt);
 vy-=870*dt;height=Math.max(0,height+vy*dt);
 if(!height)vy=0;
 const foot=floorY-height,head=foot-(low?17:32);
 for(const obj of objects){
  obj.x-=dx;
  if(obj.letter){
   if(Math.abs(obj.x-player-23)<23&&head<103&&foot>86&&!obj.got){
    obj.got=true;mail++;bonus=.5;tone(920,.13,1480)
   }
   continue
  }
  if(obj.x+2<player+38&&obj.x+(obj.fly?26:20)>player+12&&
    (obj.fly?head<121&&foot>107:foot>132)){
   setState('over');tone(200,.38,48);break
  }
 }
 objects=objects.filter(o=>o.x>-40);
 let last=objects.filter(o=>!o.letter).at(-1);
 if(!last||last.x<W+65){
  let x=(last?.x??W)+speed*(1.02+Math.random()*.54),fly=Math.random()<.35;
  objects.push({x,fly});
  if(!fly&&Math.random()<.8)objects.push({x:x+10,letter:true})
 }
 if(points()>best){
  best=points();
  if(state==='over'||best%10===0)persist()
 }
 if(state==='over')persist()
}
function persist(){try{localStorage.roofBest=Math.max(best,Number(localStorage.roofBest)||0)}catch{}}
// Keep the same camera width and logical runway. Extend the scenery
// above and below the playfield, leaving the original sprites square.
function draw(){
 const rows=canvas.height;
 const top=Math.max(-48,Math.round(rows*.78)-floorY);
 ctx.setTransform(1,0,0,1,0,top);
 if(top>0){
  const gradient=ctx.createLinearGradient(0,-top,0,0);
  gradient.addColorStop(0,edition===6?"#35245f":mid);gradient.addColorStop(1,sky);
  box(0,-top,W,top,gradient);
  ctx.save();
  ctx.beginPath();ctx.rect(0,-top,W,top);ctx.clip();
  if(edition===1){
   ctx.globalAlpha=.18;
   for(let x=0;x<W;x+=12)box(x,-top,1,top,light);
   for(let y=-12;y>=-top;y-=12)box(0,y,W,1,light);
   ctx.globalAlpha=1;
  }
  for(let i=1;i<=Math.ceil(top/100);i++){
   if(edition===2||edition===5||edition===6){
    for(let n=0;n<44;n++)box((n*137+i*53)%W,(n*n+19*i)%100-i*100,1,1,light);
   }
   ctx.save();ctx.translate(0,-100*i);
   ctx.scale([1,1.25,.72,1.55][i%4],.84);
   ctx.globalAlpha=[.24,.42,.18,.28][i%4];
   repeat(clouds,(edition===6&&document.documentElement.dataset.motion==='off'?0:distance*.025+time*1.4)+i*159);ctx.restore()
  }
  ctx.restore()
 }
 for(let y=192;y<rows-top;y+=25){
  ctx.save();ctx.translate(0,y-167);ctx.beginPath();ctx.rect(0,167,W,25);ctx.clip();
  repeat(roof,distance);ctx.restore()
 }
 const still=edition===6&&(document.documentElement.dataset.motion==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches);
 backdrop(still?0:distance,still?0:time);
 if(edition===6)skyPost(top,still?0:distance,still?0:time);
 for(const o of objects){
  if(o.letter){if(!o.got)letter(o.x,95+Math.sin(time*4)*2)}
  else obstacle(o,time)
 }
 box(player+6,154,34,2,ink);
 courier(player,floorY-height,state==='ready'?time*.36:time,low,height>0);
 if(bonus){c.fillStyle=ink;c.font='bold 10px monospace';c.fillText('+25',player+34,63+bonus*25)}
 el('#score').textContent=pad(points());el('#best').textContent=pad(best)
}
let stamp=0;
function frame(now){
 let dt=Math.min((now-stamp)/1000,.06);stamp=now;
 if(state==='ready'||state==='running'){
  if(edition!==6||state==='running')time+=dt;
  while(dt>0&&state==='running'){const n=Math.min(dt,1/120);step(n);dt-=n}
  draw()
 }
 requestAnimationFrame(frame)
}
function blocked(){return picker.open||more.ariaExpanded==="true"||dialog.open||document.documentElement.hasAttribute('data-settings-open')}
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||blocked())return;
 if(!['Space','ArrowUp','ArrowDown','KeyP'].includes(e.code))return;
 if(e.code==='Space'&&e.target.closest('button:focus-visible')&&state!=='running')return;
 e.preventDefault();
 if(e.repeat)return;
 if(e.code==='KeyP'){if(state==='running'||state==='paused')play()}
 else if(e.code==='ArrowDown')duck();else jump()
});
document.addEventListener('keyup',e=>{if(e.code==='ArrowDown')release()});
start.onclick=()=>{start.blur();play()};
canvas.onpointerdown=e=>{
 if(e.button!==0||blocked())return;
 canvas.setPointerCapture(e.pointerId);
 const r=canvas.getBoundingClientRect();
 if(e.clientY>r.top+r.height*.73)duck();else jump()
};
canvas.onlostpointercapture=release;
el('#help').onclick=()=>{pause();dialog.showModal()};
el('#themes').onclick=()=>{pause();if(dialog.open)dialog.close();picker.showModal()};
function toggleMore(open){
 more.ariaExpanded=String(open);
 if(open)pause();
}
more.onclick=()=>toggleMore(more.ariaExpanded!=='true');
document.addEventListener('click',e=>{
 if(!more.contains(e.target))toggleMore(false);
 if(e.target===dialog||e.target===picker){
  const r=e.target.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()
 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&more.ariaExpanded==='true'){toggleMore(false);more.focus()}
});
document.addEventListener('focusin',e=>{
 if(!el('.tools').contains(e.target))toggleMore(false)
});
new MutationObserver(()=>{if(blocked())pause()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-settings-open']});
window.addEventListener('resize',()=>{toggleMore(false);resize()});
window.addEventListener('blur',pause);
window.addEventListener('pagehide',persist);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
resize();requestAnimationFrame(frame);
