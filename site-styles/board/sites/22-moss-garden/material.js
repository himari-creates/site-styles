// Each bristle follows a slightly different arc.
function brushRing(canvas){
const ink=canvas.getContext('2d'),rand=Math.random;
canvas.width=canvas.height=680;
ink.translate(340,340);
for(let i=0;i<390;i++){
 let d=rand()-.5,r=272+rand()*12,begin=-1.56+rand()**3*.42,end=4.55-rand()**2*1.65;
 ink.beginPath();ink.strokeStyle='rgba(28,92,79,'+(.06+rand()*.23)+')';ink.lineWidth=.5+rand()*2;
 for(let t=begin;t<end;t+=.026){
 let a=r+d*(77+39*Math.sin(t*1.5)-7*t)+Math.sin(4*t)*4+rand()*2;
 ink.lineTo(a*Math.cos(t),a*Math.sin(t))
 }ink.stroke()
}
}
// Paint one expanding pair of rings. Progress runs from zero to one.
function ripple(ctx,x,y,p,r){
 const alpha=(1-p)**.78;
 for(const k of [1,.68]){
  const radius=Math.max(0,r*p*k);
  ctx.beginPath();ctx.ellipse(x,y,radius,radius*.215,0,0,7);
  ctx.strokeStyle='rgba(15,76,72,'+alpha*.36+')';ctx.lineWidth=2.6;ctx.stroke();
  ctx.strokeStyle='rgba(248,255,243,'+alpha*.95+')';ctx.lineWidth=1.35;ctx.stroke()
 }
 if(p<.17){ctx.fillStyle='#faffed';ctx.beginPath();ctx.ellipse(x,y-2,1.65,2.7,0,0,7);ctx.fill()}
}
// A self-sizing shower. Set waterline from 0 to 1. Call stop when disposing.
function rainOn(canvas,waterline=0){
 const ctx=canvas.getContext('2d'),random=Math.random,motion=matchMedia('(prefers-reduced-motion: reduce)');
 const rings=Array.from({length:62},()=>[random(),waterline+random()*(1-waterline),random(),24+random()*55]);
 const drops=Array.from({length:195},()=>[random(),random(),random()]);
 let touches=[],frame,w,h;
 function draw(t){
  ctx.clearRect(0,0,w,h);
  for(const [x,y,v] of drops.slice(0,w<600?85:195)){
   const a=x*w,b=((y+t*(.00032+v*.00028))%1)*h;
   ctx.lineWidth=1.1;ctx.strokeStyle='rgba(255,255,245,'+(.25+v*.4)+')';ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(a-2,b+10+v*16);ctx.stroke()
  }
  for(const [x,y,u,r] of rings.slice(0,w<600?26:62))ripple(ctx,x*w,y*h,(u+t/3300)%1,r);
  touches=touches.filter(([x,y,start])=>t-start<1800);
  for(const [x,y,start] of touches)ripple(ctx,x,y,Math.max(0,(t-start)/1800),110);
 }
 let visible=false;
 function tick(t){draw(t);frame=requestAnimationFrame(tick)}
 function resume(){
  cancelAnimationFrame(frame);
  if(visible&&!motion.matches)frame=requestAnimationFrame(tick)
 }
 const observer=new ResizeObserver(()=>{
  w=canvas.width=canvas.clientWidth;h=canvas.height=canvas.clientHeight;
  if(w&&h)draw(500)
 });
 const viewport=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()});
 observer.observe(canvas);viewport.observe(canvas);motion.addEventListener('change',resume);
 return {
  splash(x,y){if(!motion.matches)touches.push([x,y,performance.now()])},
  stop(){observer.disconnect();viewport.disconnect();motion.removeEventListener('change',resume);cancelAnimationFrame(frame)}
 }
}
