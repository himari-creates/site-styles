// Copperplate tabby. Each stroke follows the coat, from the bridge of the nose out.
function engrave(stage){
 const canvas=document.createElement('canvas')
 canvas.width=1200;canvas.height=1080
 const c=canvas.getContext('2d'),ink='#241f19', paper='#fffef9'
 c.scale(3,3);c.translate(200,0);c.lineCap='round';c.lineJoin='round'
 let seed=724
 function r(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 function path(s,fill=null,w=1,col=ink){
  const p=new Path2D(s)
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke(p)}
  return p
 }
 function stroke(x,y,u,v,b=0,w=1,col=ink){
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+u)/2-b*(v-y),(y+v)/2+b*(u-x),u,v)
  c.lineWidth=w;c.strokeStyle=col;c.stroke()
 }
 function oval(x,y,w,h,f=ink,l=0){c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=f;c.fill();if(l){c.lineWidth=l;c.strokeStyle=ink;c.stroke()}}
 function pair(fn){for(let side of [1,-1]){c.save();c.scale(side,1);fn();c.restore()}}
 const t=[0,.36,1][stage],lift=t*39, nose=213-lift,eye=161-lift*.64, jaw=274+t*46
 // ruff
 pair(()=>{
  for(let i=0;i<2100;i++){
   let x=r()*111,y=205+r()*117
   if(y>319-x*x*.0025+8*r()|| x>76+(y-243)*.48)continue
   let a=x/95
   stroke(x,y,x+a*(13+r()*20)-6*r(),y+9+r()*20,-.11,.3+r()*(x<58&&y>264?.14:.78))
  }
 })
 c.save();c.translate(0,-t*14)
 pair(()=>{
  c.save();c.translate(101,103);c.rotate(t*.22);c.translate(-101,-103)
  path('M39 86 Q72 46 121 16 Q130 9 130 26 Q136 100 112 140Z','#e4dfd4',2)
  path('M58 91 Q94 47 121 27 Q121 83 105 121Z',ink,1)
  for(let i=0;i<480;i++){
   let a=r(),x=124-12*a+7*Math.sin(a*3),y=20+106*a
   stroke(x+r()*6,y,x-4-r()*(15+29*a),y-6-r()*20*a,-.2,.35+r(),i%4?paper:ink)
   stroke(48+a*71,80-a*59,61+a*67,66-a*54,-.1,.35+r()*.7)
  }
  for(let i=0;i<110;i++){
   let x=89+30*r(),y=74+48*r()
   stroke(x,y,x-7-r()*30,y-r()*45,.17,.3+r()*.85,paper)
  }
  c.restore()
 })
 c.restore()
 // skull and cheeks
 let mid=168-t*15
 pair(()=>{
  path('M-1 '+(59-t*14)+' C82 '+(54-t*18)+' 118 99 124 '+mid+' Q137 234 48 '+(jaw-21)+' Q33 '+jaw+' -1 '+jaw,null,0)
  for(let i=0;i<8600;i++){
   let x=r()*127,y=43+r()*229, yy=y+t*14
   let d=Math.hypot(x/123,(yy-162)/104)
   if(d>1)continue
   let a=Math.atan2((yy-158)*.97,x*.87), len=4+r()*13
   let vx=Math.cos(a)*len,vy=Math.sin(a)*len
   if(yy<135){vy-=5;vx*=.6}
   let shade=.16+.23*d
   if(yy<139){
    let stripe=x+(.5+.3*Math.cos(x*.09))*(yy-95)
    if((x<9+5*Math.cos(yy*.07)&&yy<103)||(Math.abs(x-24+(yy-95)*.24)<(133-yy)*.19)||(Math.abs(x-53+(yy-92)*.52)<(127-yy)*.29)||(x>77&&Math.cos((yy+x*.46)*.26)>.05))shade=1.22
    if(yy>113&&x<24)shade*=.35
   }else{
    if(x>70&&Math.sin((yy+x*.36)*.249)>.12)shade=1.28
    if(x<27)shade=.13
    if(yy>193&&x<73)shade=.13
    if(yy>222&&x>58)shade=.78
   }
   if(Math.hypot(x-50,y-eye)<24)shade*=.55; if(r()>.33+shade*.59)continue
   stroke(x,y,x+vx+r()*4-2,y+vy+r()*4-2,.07+r()*.15,.18+r()*shade*1.18)
  }
 })
 // Lower jaw and oral cavity
 const gap=jaw-nose
 c.save();c.translate(0,nose)
 oval(0,gap-23,43+t*6,25,paper,1.6)
 pair(()=>{for(let i=0;i<330;i++){
  let x=r()*(42+t*6),y=Math.sqrt(1-(x/(43+t*6))**2)*23+gap-24
  stroke(x,y-r()*11,x+2+r()*4,y+r()*5,.1,.25+r()*.82)
 }})
 if(t){
  let h=gap-12,w=38+t*14
  c.save();c.scale(w/50,h/130)
  path('M0 12 Q68 4 49 61 C38 99 35 130 0 130 C-35 130 -38 99 -49 61 Q-68 4 0 12',ink,4)
  pair(()=>{for(let i=0;i<100;i++){
   let x=r()*33
   stroke(x,27+12*r(),x+6,65+18*r(),-.17,.34,'#8c8273')
  }})
  path('M-31 104 Q-36 69 -12 74 Q0 78 12 74 Q36 69 31 104 Q26 126 0 127 Q-26 126 -31 104','#e6dac9',1.5)
  pair(()=>{
   for(let i=0;i<46;i++){
    let x=r()*30
    stroke(x,77+r()*10,x*.72,118+r()*7,-.12,.15+r()*.4)
   }
   path('M31 21 Q29 43 32 62 Q44 42 45 21Z',paper,1.6)
   path('M31 114 Q40 102 34 87 L24 117Z',paper,1.7)
   for(let i=0;i<6;i++)stroke(34+i,32,32,58-i*2,0,.45)
  })
  c.restore()
 }
 c.restore()
 pair(()=>{
  // eyes and brows
  c.save();c.translate(51,eye);c.rotate(-.12)
  for(let i=0;i<75;i++){
   let x=r()*66-33,y=-23+x*x*.011-r()*9
   stroke(x,y,x+10,y-4+r()*8,-.14,.35+r()*.78)
  }
  if(!stage){
   oval(0,0,24,17,paper);let lid=path('M-25 3 Q-11 -22 24 -11 Q16 19 -12 13Z','#dfd8c3',3.6)
   c.save();c.clip(lid)
   for(let i=0;i<130;i++){let a=r()*6.29;stroke(6*Math.cos(a),7*Math.sin(a),22*Math.cos(a),21*Math.sin(a),.04,.25+r()*.66)}
   oval(-2,-1,8,17);oval(-7,-7,3,3,paper);oval(2,-4,1.6,1.6,paper);c.restore()
  }else{
   path('M-27 3 Q-1 '+(18-28*t)+' 27 -6 Q7 '+(25-26*t)+' -27 3',ink,2)
   for(let i=0;i<33;i++)stroke(-25+r()*7,8+r()*6,21+r()*10,5+r()*6,-.17,.55)
  }
  if(!stage)path('M-29 9 Q-25 -19 27 -15 L36 -20 Q18 -12 12 -13 Q-15 -13 -29 9',ink,1.5)
  for(let i=0;i<28;i++)stroke(-26+r()*7,7, -15+r()*4,28+r()*6,.1,.52)
  c.restore()
  // muzzle
  c.save();c.translate(0,nose)
  path('M0 12 C10 -2 29 -22 54 -8 C83 16 46 39 22 33 Q6 32 0 21',paper,0)
  for(let i=0;i<300;i++){
   let a=r()*2.85,x=29+31*Math.cos(a),y=10+22*Math.sin(a)
   stroke(x,y-r()*8,x+r()*8,y+r()*4,.09,.28+r()*.58)
  }
  path('M0 12 Q-3 30 35 33 Q9 35 0 23',ink,1.6)
  for(let j=0;j<3;j++)for(let i=0;i<5;i++)oval(14+i*7+j*3,7+j*6-i*1.7,1.45,1)
  for(let i=0;i<11;i++){
   let x=25+r()*24,y=4+r()*18
   stroke(x,y,134+r()*56,-52+i*13+r()*10,-.23,1.95,paper)
   stroke(x,y,135+r()*55,-50+i*13+r()*8,-.23,.67+r()*.65)
  }
  for(let i=0;i<6;i++)stroke(42+r()*18,-68,81+r()*51,-119-r()*42,-.15,.65)
  c.restore()
 })
 c.save();c.translate(0,nose)
 path('M-20 -5 Q0 -11 20 -5 Q19 2 12 4 L3 13 Q0 15 -3 13 L-12 4 Q-19 3 -20 -5','#918575',2)
 for(let i=-15;i<16;i++)stroke(i,-5,i*.24,10-Math.abs(i)*.39,0,.5)
 pair(()=>path('M19 -3 Q3 -4 6 9 Q9 4 17 2Z',ink,1))
 c.restore()
 return canvas.toDataURL()
}
