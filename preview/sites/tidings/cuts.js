function carve(canvas){
let c=canvas.getContext('2d'),seed=281,r=(n=1)=>((seed=seed*16807%2147483647)/2147483647)*n,K='#211f19',P='#fff',R='#ab3020'
canvas.width=2000;canvas.height=1200;c.scale(2,2)
function line(a,b,x,y,w=1,f=K){c.strokeStyle=f;c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()}
function poly(a,f=K){c.fillStyle=f;c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fill()}
function box(x,y,w,h,f=K){c.fillStyle=f;c.fillRect(x,y,w,h)}
function oval(x,y,w,h,f=K){c.fillStyle=f;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
box(0,0,1000,600,P)
for(let i=0;i<148;i++){let y=i*2.55;for(let j=0;j<5;j++){let x=r(1150)-170;line(x,y,x+r(295),y+r(1),r(.88))}}
for(let [x,y,w] of [[75,99,148],[900,82,230],[490,209,130],[80,268,150],[893,233,208],[320,45,100]]){
for(let i=0;i<26;i++){let a=x+r(w*2)-w,b=y-r(37);oval(a,b,18+r(72),r(18)+4,P)}
for(let i=0;i<75;i++){let a=x-w+r(w*1.8),b=y+r(22)-11;line(a,b,a+r(115),b-.8,.4+r(1.3))}
}
oval(306,274,94,94,R)
for(let i=0;i<100;i++){let y=288+r(87);line(185+r(120),y,325+r(125),y,r(2.6),P)}
for(let i=0;i<1900;i++){let x=r(1000),y=342+r(258),s=(y-310)/150;poly([x,y,x+r(25)*s,y-r(4)*s,x+r(65)*s,y+r(2)*s,x-25*s,y+r(1.7)*s],Math.abs(x-300)<r(122)&&r()<.8?P:K)}
for(let j=0;j<3;j++)for(let x=0;x<630;x+=1.2){let y=338-(1-x/630)*(39+14*Math.sin(x/47+j)+7*Math.sin(x/20)+r(4))+j*6;line(x,y,x-6,350, .6+j*.29)}
function boat(x,y,s){c.save();c.translate(x,y);c.scale(s,s);poly([-67,-12,-24,-7,78,-15,54,0,-54,2]);line(-80,-12,78,-15,2);line(0,-7,-4,-121,3);poly([-6,-113,-60,-17,-5,-23]);poly([0,-103,63,-21,4,-24]);poly([-7,-104,-51,-21,-9,-28],P);poly([3,-97,55,-25,8,-29],P);for(let i=0;i<11;i++)line(-9,-98+i*6,-13-i*3.7,-25,.75);line(0,-109,73,-14);poly([-4,-120,-30,-115,-4,-112]);c.restore()}
boat(152,419,.94);boat(459,365,.34)
for(let [x,y,s,t] of [[135,166,1,-.22],[221,113,.69,.2],[314,100,.48,-.17],[471,149,.93,.17],[534,92,.49,-.14],[790,177,.48,-.4],[846,142,.7,-.26]]){
c.save();c.translate(x,y);c.rotate(t);c.scale(s,s);c.fillStyle=K;c.fill(new Path2D('M-41 -13 Q-16 -14 0 0 Q14 -16 39 -10 Q17 -10 3 6 L-4 5 Q-14 -6 -41 -13'));c.restore()}
function house(x,y,s){c.save();c.translate(x,y);c.scale(s,s);box(0,-49,117,55);poly([0,-48,26,-78,53,-49,53,0,0,0],P);poly([-7,-44,25,-84,99,-84,125,-44,52,-44,25,-76]);box(82,-97,12,23);box(79,-99,18,5);box(19,-35,13,34);box(21,-59,9,11);for(let i=0;i<9;i++)line(34+i*7,-78,57+i*7,-48,1,P);for(let i=0;i<3;i++)box(61+i*18,-38,9,14,P);for(let i=0;i<14;i++)line(1,-43+3*i,50,-43+3*i,.65);c.restore()}
house(769,301,1.13);house(890,298,.68)
poly([603,333,629,128,697,128,726,333]);poly([608,332,633,130,684,130,695,331],P)
for(let y=135;y<330;y+=3){let a=(y-130)*.13;line(632-a,y,699+a,y-1,.74);line(660+r(18),y,695+a,y-1,1.65);line(690+a*.6,y,693+a,y-1,1,P)}
for(let y of [154,206,263]){box(644,y,11,19);box(646,y+2,2,13,P)}
poly([611,119,714,119,698,135,628,135]);box(633,76,58,44);box(639,80,45,35,P)
for(let x=640;x<690;x+=11)line(x,79,x,118,2)
oval(662,97,9,12,R);poly([622,77,635,67,656,55,662,45,669,55,689,67,701,77]);line(662,36,662,57,3);oval(662,35,4,4)
for(let i=0;i<6;i++)line(657+i*3,56,631+i*6,73,1,P)
for(let x=613;x<=713;x+=10)line(x,101,x,122,2)
line(611,102,715,102,3);line(611,111,715,111,1.5);line(619,124,705,124,1.7,P)
for(let i=0;i<20;i++){let x=473+i*28,y=330-(x-473)*.11;line(x,y,x,y-24,3);line(x,y-19,x+28,y-22,2)}
function rock(x,y,w,h){
let a=[x-w,y+h,x-w*.77,y+h*.24,x-w*.24,y,x+w*.6,y+h*.11,x+w,y+h*.66,x+w,y+h*1.4];poly(a);c.save();c.clip()
for(let i=0;i<35;i++){let u=x-w+r(w*1.7),v=y+r(h*.83);let size=r(h*.63);line(u,v,u-size*.62,v+size,r(2.3),P)}
poly([x-w,y+h*.7,x-w*.24,y,x+w*.6,y+h*.11,x-w*.2,y+h*.16],P)
for(let i=0;i<18;i++){let u=x-w+r(w*1.4),v=y+r(h*.3);line(u,v,u+r(w*.48),v-4,r(2))}
c.restore()}
poly([1000,277,728,302,564,315,475,341,437,409,370,453,224,516,0,575,0,600,1000,600])
for(let j=0;j<6;j++)for(let x=1030;x>440-j*93;x-=44+r(95))rock(x,284+j*55+(1000-x)*.094+r(28),40+r(95),58+r(105))
for(let i=0;i<4500;i++){let x=r(1000),y=600-r(100);if(y<604-x*.19)continue;let h=r(9+x/28);line(x,y,x-h*r(.8),y-h,r(2),r()<.35?P:K)}
for(let i=0;i<140;i++){let x=r(1000),y=r(600);line(x,y,x+r(67),y-.8,.4,P)}
// Worn edges and flecks of unprinted stock
let im=c.getImageData(0,0,2000,1200),d=im.data
for(let i=0;i<d.length;i+=4){let x=i/4%2000,y=Math.floor(i/8000),e=Math.min(x,1999-x,y,1199-y);if(e<r(15)+5*Math.sin((x+y)/18)||r()<.039)d[i+3]=0;else if(r()<.06)d[i+3]=135}
c.putImageData(im,0,0)
}
