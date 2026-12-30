const forest=document.querySelector('#forest')
function paint(){
const W=forest.width=Math.round(innerWidth/Math.max(2,Math.round(innerWidth/440))),H=forest.height=Math.round(innerHeight*W/innerWidth),mobile=innerWidth<760&&innerHeight>550||innerWidth/innerHeight<1.03
let c=forest.getContext('2d'),seed=73
const r=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n),box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},
oval=(x,y,a,b,col)=>{for(let i=-b;i<=b;i++){let k=Math.round(a*Math.sqrt(1-i*i/b/b));box(x-k,y+i,2*k+1,1,col)}},
line=(x,y,u,v,col,w=1)=>{let n=Math.max(Math.abs(x-u),Math.abs(y-v));for(let i=0;i<=n;i++)box(x+(u-x)*i/n,y+(v-y)*i/n,w,w,col)}
const X=Math.round(W*(mobile?.52:.726)),Y=Math.round(H*(mobile?.88:.791)),s=Math.min(W/(mobile?163:410),H/(mobile?355:245)),floor=Y-16*s
box(0,0,W,H,'#74d6ef')
for(let j=0;j<5;j++)box(0,H*(.1+j*.09),W,H,['#86e0f3','#98e6f4','#aff0f2','#c5f5ed','#e4f9da'][j])
for(let i=0;i<13;i++){
let x=r(W),y=r(H*.4)+14
for(let a=0;a<6;a++)oval(x+r(46),y-r(6),6+r(14),3+r(8),'#fffce0')
box(x-9,y+3,68,2,'#fffce0');box(x+48,y+8,19,1,'#fffce0')}
for(let j=0;j<3;j++)for(let x=0;x<W;x++){
let y=floor-H*(.28-.092*j+.05*Math.cos(x/32+j)+.025*Math.sin(x/14))+r(3)
box(x,y,1,H,['#80cacc','#5eb8ac','#429982'][j])
}
function pine(x,y,h,col,lit){
box(x-1,y-h,3,h,col)
for(let i=0;i<h*.9;i++){
let a=Math.floor(i*.23*(.73+(i%(h/7))/(h/7)*.38))
box(x-a-r(3),y-h+i,2*a+2+r(3),1,col)
if(r(3))box(x-a,y-h+i,r(a+1),1,lit)
}}
for(let j=0;j<2;j++)for(let x=-5;x<W;x+=4+r(10))pine(x,floor+3,14+r(31)+j*7,j?'#247766':'#419883',j?'#308c6a':'#55ab86')
function bush(x,y,a,pal){
oval(x,y,a,Math.ceil(a*.68),pal[0])
for(let i=0;i<a*2;i++){
let dx=r(a*2)-a,dy=Math.round(-Math.sqrt(a*a-dx*dx)*.57)+r(a*.65)
let k=r(5)+2
oval(x+dx,y+dy,k,k,pal[1]);box(x+dx-2,y+dy-k,4,2,pal[2]);box(x+dx-3,y+dy-k+2,2,1,pal[3])
}}
const mid=['#17544b','#277949','#58a63d','#9fd343'],dark=['#10363c','#105246','#197051','#3e9541']
for(let x=0;x<W;x+=13)bush(x,floor-4,10+r(10),mid)
box(0,floor,W,H,'#90c941')
for(let i=0;i<900;i++){let y=floor+r(H-floor);box(r(W),y,2+r(13),1+r(2),['#acd946','#74b83c','#bcdc52','#82bf36'][r(4)])}
function path(y){return X-10*s+Math.sin((y-Y)*.091/s)*11*s-(y-Y)*.55}
for(let y=Y-4;y<H;y++){
let a=13*s+(y-Y)*.51,x=path(y)
box(x-a-r(5),y,2*a+6,1,'#ce903f');box(x-a+r(3),y,2*a,1,'#efbc60')
for(let i=0;i<4;i++)box(x-a+r(a*2),y,r(6),1,r(2)?'#ffda85':'#dfa449')
}
function tree(x,y,w){
for(let j=0;j<y;j++){
let a=w+Math.round(3*Math.cos(j/20)+Math.max(0,j-y+19)*.65)
box(x-a,j,a*2,1,'#342537');box(x-a+3,j,a*1.65,1,'#583038');box(x-a+4,j,a,1,'#834339');box(x-a+5,j,a*.36,1,'#b5673a')
}
for(let i=0;i<w*4;i++)box(x-w+r(w*2),r(y-12),1+r(2),4+r(12),r(2)?'#452838':'#743939')
bush(x,y,w+6,dark)
}
for(let x of [W*.05,W*.96])pine(x,floor,Math.round(H*.56),'#14554c','#247455')
tree(W*.988,Y+4,Math.ceil(W*.036));tree(W*.008,Y+13,Math.ceil(W*.043))
for(let edge of [0,W])for(let i=0;i<15;i++){
let x=r(W*.29),y=H*.24-x*.57-r(27)
bush(edge?W-x:x,y,14+r(16),i<7?mid:dark)}
for(let i=0;i<2;i++)for(let j=0;j<5;j++){
let x=i?W-r(W*.26):r(W*.26),y=H-r(14)
bush(x,y,15+r(13),dark)}
const bg=c,tile=document.createElement('canvas');tile.width=244;tile.height=190;c=tile.getContext('2d');c.translate(122,140)
let ink='#351f2c',wood='#74352c',cream='#fff2ba'
function fence(x){
for(let y of [-19,-10]){box(x,y,44,6,ink);box(x,y+1,44,3,'#b66132');box(x,y+1,44,1,'#ffbe5c')}
for(let j=0;j<3;j++){let u=x+3+j*16;box(u,-24,7,25,ink);box(u+1,-23,5,21,'#ae5431');box(u+1,-23,2,20,'#e98d3c');box(u+1,-23,5,2,'#ffda7e');box(u+3,-17,2,2,ink)}}
fence(-89);fence(46)
oval(0,0,72,8,'#4d9135');oval(0,-1,56,6,'#286037')
for(let x of [-64,59])bush(x,-6,13,mid)
for(let y=-68;y<=0;y++){
let a=Math.round(40+11*(1-Math.cos((y+32)/14))*.53)
box(-a,y,2*a,1,ink);box(-a+2,y,2*a-4,1,'#ba6338');box(-a+3,y,2*a-11,1,'#eda550');box(-a+5,y,2*a-20,1,'#ffda80')
if(y<-39)box(-a+2,y,2*a-4,1,y<-44?'#87392c':'#ce7138')
}
for(let i=0;i<36;i++)box(r(83)-42,-r(35)-1,2+r(4),2,r(2)?'#e99546':'#ffed9e')
for(let i=0;i<3;i++){box(-46,-3-i*4,89,4,wood);for(let j=0;j<10;j++)box(-46+j*9+(i%2)*3,-3-i*4,8,3,r(2)?'#b95c35':'#d68443')}
function arch(x,y,a,h,col){oval(x,y,a,a,col);box(x-a,y,a*2+1,h,col)}
arch(-11,-22,18,24,ink);arch(-11,-22,16,23,'#a84b28');arch(-11,-22,14,23,'#ffb74d');arch(-11,-22,13,23,ink);arch(-11,-22,11,22,'#165153')
for(let i=-10;i<=10;i+=4){let y=-21-Math.floor(Math.sqrt(120-i*i));box(i-11,y,3,-y-1,'#238477');box(i-11,y,1,-y-3,'#43b48b')}
for(let y of [-16,-5]){box(-23,y,8,3,ink);box(-21,y,2,1,'#ed9848')}
oval(-4,-11,3,3,ink);oval(-4,-12,2,2,'#ffb630');box(-5,-13,2,1,cream)
function windowAt(x,y,a){
for(let [k,col] of [[0,ink],[2,'#aa4b29'],[3,'#ed8938'],[4,ink],[5,'#ffac24']])oval(x,y,a-k,a-k,col)
oval(x-1,y-1,a-7,a-7,'#fff079');box(x-a+3,y-1,2*a-5,3,wood);box(x-1,y-a+3,3,2*a-5,wood)
box(x-a,y+a-1,2*a+2,4,ink);box(x-a+1,y+a,2*a,2,'#e58134')}
windowAt(23,-24,13)
box(29,-111,17,33,ink);box(31,-110,13,31,'#994339')
for(let i=0;i<6;i++)box(31+(i%2)*5,-109+i*5,7,4,'#e16d3b')
box(26,-115,23,9,ink);box(28,-113,19,5,'#c45b37');box(28,-113,19,2,'#ffb961')
for(let i=0;i<4;i++)oval(37+i*3,-121-i*6,3+i,2+i,'#fffde6')
oval(0,-55,64,14,ink);oval(0,-56,62,13,'#a6462c')
for(let i=-57;i<60;i+=5)line(i,-56,i*.76,-45,'#f6a750',2)
for(let y=-118;y<=-51;y++){
let t=(y+118)/67,a=Math.round(65*Math.sqrt(1-(1-t)**1.55)+Math.sin(t*9)*1.6)
if(y>-56)a-=Math.pow(y+56,2)*.32
box(-a,y,a*2+1,1,ink)
if(t<.03)continue
box(-a+2,y,a*2-3,1,'#a12428')
box(-a+3,y,a*1.79-5,1,'#dc3024')
box(-a+4,y,a*1.52-5,1,'#f74725')
if(t<.77)box(-a+5,y,Math.max(1,a*(1-t)*1.2),1,'#ff6a30')
if(t<.46)box(-a+7,y,a*.34,1,'#ff9950')
if(y>-58)box(-a+3,y,2*a-6,1,y>-54?'#bf3022':'#ef4120')
}
for(let [x,y,a,b] of [[-10,-109,9,4],[18,-102,7,5],[-36,-91,8,6],[-14,-79,11,8],[9,-89,4,3],[38,-82,9,7],[-49,-66,6,5],[7,-61,6,4],[51,-63,4,4],[-27,-60,3,2],[25,-71,3,2]]){
oval(x,y+2,a,b,'#bb3024');oval(x,y,a,b,'#ffcb7b');oval(x-1,y-1,a-1,b-1,'#fff9d4')}
for(let i=0;i<36;i++){let x=r(95)-48;box(x,-57-r(17),1+r(2),1,'#ff8750')}
for(let i=0;i<3;i++){box(-27-i*2,i*3,32+i*4,4,ink);box(-26-i*2,i*3,30+i*4,2,'#ffd077');box(-26-i*2,i*3+2,30+i*4,1,'#ae5835')}
for(let x of [-45,43,31,-36])bush(x,-3,7,mid)
function shroom(x,y,a){
box(x-2,y-a,5,a+1,ink);box(x-1,y-a,3,a,cream)
oval(x,y-a,a,Math.ceil(a*.63),ink);oval(x,y-a-1,a-1,Math.ceil(a*.63)-1,'#f44323')
box(x-a+2,y-a-2,2,2,cream);box(x+1,y-a-3,2,2,cream)}
for(let p of [[-54,5,8],[-65,7,5],[48,8,6],[57,5,4],[-109,37,10],[-96,40,6],[80,31,9]])shroom(...p)
c=bg;c.imageSmoothingEnabled=false;c.drawImage(tile,Math.round(X-122*s),Math.round(Y-140*s),Math.round(244*s),Math.round(190*s))
for(let i=0;i<W*1.25;i++){
let x=r(W),y=floor+r(H-floor)
if(Math.abs(x-path(y))<20*s+(y-Y)*.6||Math.abs(x-X)<68*s&&y<Y+10*s)continue
let col=r(2)?'#438835':'#69a530'
line(x,y,x-2,y-2,col);line(x,y,x+2,y-3,col)
if(!r(5)){let f=['#fff9cb','#ffba19','#ff8190'][r(3)];box(x-2,y-5,5,2,f);box(x-1,y-6,2,4,f);box(x,y-5,1,1,'#ed7d28')}}
Object.assign(document.documentElement.style,{});for(let [key,val] of Object.entries({x:X/W*100+'vw',y:Y/H*100+'svh',unit:s*innerWidth/W+'px'}))document.documentElement.style.setProperty('--'+key,val)
}
paint();addEventListener('resize',paint)
