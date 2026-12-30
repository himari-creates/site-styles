// Brush studies in a common 1440 by 900 landscape.
(()=>{
let c,seed=28
const r=()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296,rand=(a,b)=>a+(b-a)*r(),pick=a=>a[Math.floor(r()*a.length)],tau=2*Math.PI
function oval(x,y,w,h,fill,angle=0){c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);c.fill()}
function line(x,y,a,b,w,color){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
function grad(y,h,...cols){let g=c.createLinearGradient(0,y,0,h);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));return g}
function path(d,fill){c.fillStyle=fill;c.fill(new Path2D(d))}
function paper(canvas,strength){
let data=c.getImageData(0,0,canvas.width,canvas.height),a=data.data
for(let i=0;i<a.length;i+=4){let n=(r()+r()-1)*strength;for(let j=0;j<3;j++)a[i+j]+=n}
c.putImageData(data,0,0)
}
function bush(x,y,w,h,colors,n=120){
for(let i=0;i<n;i++){let a=r()*tau,t=Math.sqrt(r()),u=Math.cos(a)*t,v=Math.sin(a)*t
oval(x+w*u,y+h*v,rand(.02,.24)*w,rand(.04,.32)*h,pick(colors),rand(-.5,.5))}
}
function pine(x,y,h,col){
line(x,y,x,y-h,h*.016,col)
for(let i=0;i<65;i++){let t=r(),a=y-h+t*h*.91,w=(.035+.14*t)*h*rand(.35,1)*(r()<.5?-1:1)
line(x,a,x+w,a+Math.abs(w)*.65,1+h*.009,col)
for(let j=0;j<6;j++){let p=r();oval(x+w*p,a+p*Math.abs(w)*.65,h*rand(.006,.03),h*rand(.004,.024),col,r())}}
}
function rock(x,y,w,h,moss=true){
oval(x,y+h*.13,w*1.1,h*.29,'#0d39366b')
c.save();c.translate(x,y);c.scale(w,h)
let shape=new Path2D('M-1 0 Q-1.04 -.28 -.71 -.67 Q-.48 -.99 -.12 -1 Q.48 -1.12 .74 -.65 L1 -.13 Q1.06 .14 .5 .16 Q-.8 .28 -1 0')
c.fillStyle=grad(-1,.2,'#99a68b','#526861','#213d3c','#132e2f');c.fill(shape);c.clip(shape)
for(let i=0;i<80;i++)oval(rand(-1,1),rand(-1,.2),r()*.21,r()*.11,pick(['#14262120','#e5e3b121','#06252b30']),-.5)
c.restore()
if(moss){bush(x-w*.12,y-h*.79,w*.76,h*.29,['#405932','#607135','#7b8e41','#8b994b'],140)
bush(x-w*.21,y-h*.98,w*.57,h*.14,['#b0b55a','#93a54c','#d0c87a'],100)}
}
function fern(x,y,s,angle){
c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s)
for(let i=0;i<26;i++){
let t=i/26,X=40*t*t,Y=-112*t+30*t*t,l=17*Math.sin(Math.PI*t)**.7
for(let k of [-1,1]){let a=Math.atan2(80*t,112-60*t)+k*1.12
oval(X+Math.sin(a)*l*.55,Y-Math.cos(a)*l*.55,l*.68,1.85,pick(['#8daa55','#779946','#aac066','#53793f']),a-Math.PI/2)}
line(X,Y,40*(t+.04)**2,-112*(t+.04)+30*(t+.04)**2,.9,'#bdbe71')}
c.restore()
}
function lantern(x,y,s){
c.save();c.translate(x,y);c.scale(s,s)
let stone=grad(-180,0,'#263932','#51645c','#293e39','#76847a','#223a38')
path('M-40 0L-35 -13L-18 -19L-12 -77L-32 -83L-39 -96H40L33 -83L12 -77L19 -19L36 -13L43 0Z',stone)
c.fillStyle='#283d39';c.fillRect(-28,-143,56,48)
c.fillStyle='#ffdb89';c.shadowColor='#ffb23f';c.shadowBlur=18;c.fillRect(-20,-136,29,33);c.fillRect(15,-136,8,33);c.shadowBlur=0
for(let i of [-11,0])line(i,-136,i,-103,2,'#644b31')
line(-22,-121,9,-121,2,'#644b31')
path('M-63 -139Q-34 -150 -12 -173H12Q29 -149 63 -139L50 -133Q0 -139 -50 -133Z',stone)
oval(0,-177,12,9,'#394a3e');oval(0,-187,6,7,'#35453b')
for(let i=-48;i<52;i+=4)bush(i,-169+Math.abs(i)*.5,8,4,['#66783e','#879547','#adb157'],17)
c.restore()
}
function branch(x,y,ang,len,thick,depth){
let a=x+len*Math.cos(ang),b=y+len*Math.sin(ang)
line(x,y,a,b,thick,'#223b34');line(x,y-thick*.32,a,b-thick*.32,thick*.18,'#635f42')
if(depth){for(let k of [-1,1])branch(a,b,ang+k*rand(.22,.76),len*rand(.62,.86),thick*.62,depth-1)}
else{
let w=rand(23,66)
bush(a,b,w,w*.4,['#173f36d9','#254e3bea','#386042e0','#1e4538ee'],110)
for(let i=0;i<130;i++){let t=r()*tau,u=a+Math.cos(t)*r()*w,v=b+Math.sin(t)*r()*w*.44
line(u,v,u+rand(-10,10),v-rand(3,14),rand(.5,1.6),pick(['#244932','#43623a','#65804a','#1d493b']))}}
}
function water(x,y,w,h,n){
for(let i=0;i<n;i++){let u=x+r()*w,v=y+r()*h
oval(u,v,rand(1,w*.041),rand(.16,1.4),pick(['#feffde5c','#16483d22','#fffde936','#356f6821']))}
}
function koi(x,y,s,angle){
c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s)
path('M-17 1Q-31 -10 -41 -6Q-30 -1 -40 7Q-30 10 -17 1M3 0Q-9 -21 -10 -8L-4 1Q-12 17 0 9Z','#eabd8288')
path('M-28 1C-9 -1 3 -19 22 -5Q32 7 13 8Q3 9 -10 4Z','#f4deba')
oval(16,-1,8,5,'#dd5327');oval(1,1,6,6,'#cf4920');oval(-11,1,5,3,'#cf4722');oval(20,4,1,1,'#1e322b');c.restore()
}
function landscape(){
let canvas=document.querySelector('#garden'),mobile=canvas.clientWidth<700
canvas.width=2160;canvas.height=1350;c=canvas.getContext('2d');c.scale(1.5,1.5);c.lineCap='round'
c.fillStyle=grad(0,550,'#cae0d8','#f7f5df','#fff8df','#bed6c7');c.fillRect(0,0,1440,900)
oval(1035,172,60,60,'#e990657f')
for(let j=0;j<4;j++){
let z=0,col=['#9ebeb46b','#82ab9f70','#5793867a','#2f70676e'][j]
for(let x=0;x<1440;x++){z=z*.96+rand(-3,3)
let y=217+j*76+Math.sin(x*.009+j*4)*54+Math.sin(x*.023+j)*14+z+110*Math.sin(x/1440*Math.PI)
line(x,y,x,550,1.3,col)
if(j>0&&r()<.18)pine(x,y+14,rand(14,60),col)}
c.fillStyle=grad(260+j*56,515,'#f4f6e700','#eef4e6cb');c.fillRect(0,230,1440,310)}
for(let side of [0,1])for(let i=0;i<62;i++){
let d=r()*490;pine(side?1440-d:d,525,rand(100,490)*(1-d/530),pick(['#1d544caa','#35736788','#37635699']))}
c.fillStyle=grad(360,518,'#e6f2dd00','#dae8d8c4');c.fillRect(0,350,1440,170)
c.fillStyle=grad(515,900,'#cee1d2','#80b6a9','#417f78','#174943');c.fillRect(0,515,1440,390)
for(let i=0;i<385;i++){let y=515+i
c.globalAlpha=.36*(1-i/460);c.drawImage(canvas,0,(514-i)*1.5,2160,2,rand(-5,5)*(1+i/90),y,1440,1.2)}
c.globalAlpha=1;water(0,515,1440,390,2700)
for(let i=0;i<75;i++){let x=rand(0,390);rock(i%2?x:1440-x,564-x*.11,rand(19,75),rand(16,63))}
lantern(1250,535,1.18)
for(let i=0;i<19;i++)rock(i%2?rand(-10,203):rand(1235,1450),rand(552,611),rand(40,99),rand(27,67))
c.save();c.translate(-175,0);branch(-60,399,-1.05,196,49,6);branch(-40,159,-.59,166,28,5);c.restore()
c.save();c.translate(1440,0);c.scale(-1,1);branch(-158,135,-.46,145,21,5);c.restore()
for(let side of [0,1])for(let i=0;i<84;i++){
let x=rand(-10,355),y=rand(-28,168-x*.46)
bush(side?1440-x:x,y,rand(22,72),rand(10,31),['#163934ce','#254f3ce0','#426040d9','#58724094'],110)}
let mist=c.createRadialGradient(720,302,0,720,302,443)
mist.addColorStop(0,'#faf7e5dd');mist.addColorStop(1,'#faf7e500');c.fillStyle=mist;c.fillRect(0,0,1440,500)
for(let [x,y,w] of [[270,699,78],[1120,763,96],[480,810,50],[980,668,40],[763,721,72]])for(let i=1;i<=3;i++){c.strokeStyle='#f8f9d98c';c.lineWidth=1;c.beginPath();c.ellipse(x,y,w*i/3,w*i/15,0,0,tau);c.stroke()}
koi(343,745,1.26,-.47);koi(422,711,.87,-.15);koi(1090,812,1.1,-2.6)
for(let side of [0,1]){
c.save();if(side){c.translate(1440,0);c.scale(-1,1)}
for(let i=0;i<26;i++){let x=rand(-30,430);rock(x,rand(838,937)+x*.19,rand(54,145),rand(66,173))}
for(let i=0;i<36;i++){let x=r()*370;fern(x,rand(801,915)+x*.22,rand(.52,1.67),rand(-1.4,1.3))}
c.restore()}
paper(canvas,22)
}
function bath(canvas,id){
canvas.width=600;canvas.height=360;c=canvas.getContext('2d');c.scale(2,2);c.lineCap='round'
let wood=id===1
for(let i=0;i<50;i++){let x=rand(45,252);oval(x,87,rand(15,38),rand(29,68),['#93c6c023','#dbb67124','#8baa9b29'][id])}
for(let i=0;i<13;i++){let x=rand(43,257);pine(x,104,rand(38,96),['#58968f77','#7a8c5688','#34665d88'][id])}
oval(150,149,125,16,'#1c453823')
if(wood){
let g=c.createLinearGradient(40,0,260,0)
;['#7c4226','#e0a35e','#c07b3e','#794427'].forEach((v,i)=>g.addColorStop(i/3,v))
path('M40 91L48 137C58 171 242 171 252 137L260 91Z',g)
for(let i=0;i<25;i++){let a=i*Math.PI/24;line(150+109*Math.cos(a),91+29*Math.sin(a),150+101*Math.cos(a),138+22*Math.sin(a),1.5,'#663d23')}
for(let y of [101,127]){c.beginPath();c.ellipse(150,y,109-(y-91)*.17,25,0,0,Math.PI);c.strokeStyle='#413d30';c.lineWidth=4;c.stroke()}
oval(150,91,110,30,'#f0bf78');oval(150,91,101,25,'#80502b')
}else for(let i=0;i<=14;i++){let a=Math.PI*i/14;rock(150+107*Math.cos(a),112-24*Math.sin(a),rand(17,34),rand(18,45),id===0||r()<.27)}
oval(150,wood?94:115,wood?99:113,wood?21:29,grad(82,140,'#407d79','#98d6c9','#4e9c96'));water(69,wood?85:102,158,wood?21:26,90)
if(!wood)for(let i=0;i<=12;i++){let a=i*Math.PI/12;rock(150+111*Math.cos(a),124+32*Math.sin(a),rand(16,30),rand(17,30),id===0&&r()<.5)}
for(let i=0;i<9;i++)fern(40+r()*15,140,rand(.25,.69),rand(-1.5,.35))
if(wood){c.save();c.translate(219,104);c.rotate(.35);c.fillStyle='#fff8df';c.fillRect(-19,0,38,39);c.fillStyle='#afc7ba';c.fillRect(-19,31,38,3);c.restore()}
for(let i=0;i<id*2+1;i++){let x=150+(i-id)*23,y=rand(31,54)
c.beginPath();c.moveTo(x,95);c.bezierCurveTo(x+19,74,x-19,71,x+3,y);c.lineWidth=rand(4,9);c.strokeStyle='#fffff1d9';c.stroke()}
paper(canvas,34)
}
landscape();document.querySelectorAll('[data-bath-art]').forEach(el=>bath(el,+el.dataset.bathArt))
})()
document.querySelectorAll('.stretch,footer').forEach(section=>{
 const wash=document.createElement('canvas')
 wash.width=1080;wash.height=675;wash.className='wash';wash.setAttribute('aria-hidden','true')
 wash.getContext('2d').drawImage(document.querySelector('#garden'),0,0,1080,675)
 section.prepend(wash)
})
