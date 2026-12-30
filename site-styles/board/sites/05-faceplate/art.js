// The dial is printed in layers, with eleven separately lit interiors.
const art=document.querySelector('#art'), c=art.getContext('2d')
c.scale(2.5,2.5)
let seed=491
function rand(){return (seed=seed*16807%2147483647)/2147483647}
const black='#1b100b',brass='#b77434',light='#ffce77'
function rect(x,y,w,h,col=black){c.fillStyle=col;c.fillRect(x,y,w,h)}
function path(d,col=black,w=0){let p=new Path2D(d);if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke(p)}else{c.fillStyle=col;c.fill(p)}}
function oval(x,y,w,h,col=black,r=0){c.beginPath();c.ellipse(x,y,w,h,r,0,7);c.fillStyle=col;c.fill()}
function wash(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function glow(x,y,s,col){let g=c.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,col);g.addColorStop(1,'transparent');rect(x-s,y-s,s*2,s*2,g)}
rect(0,0,1320,140,wash(0,116,'#1a100c','#653316','#e4842b','#ffd276'))
for(let i=0;i<228;i++)oval(rand()*1320,rand()*86,rand()*.95,.7,'#ffdb97aa')
glow(945,45,65,'#ffbd4e85')
path('M953 25 A18 18 0 1 0 965 54 A19 19 0 0 1 953 25',light)
for(let j=0;j<2;j++)for(let x=0;x<1320;){
 let w=15+rand()*52,y=44+j*21+rand()*45,ink=j?'#321a0c':'#663216'
 if(x>880&&x<980)y+=28
 rect(x,y,w,120-y,ink);rect(x+5,y-4,9,6,ink)
 for(let u=x+3;u<x+w-4;u+=6)for(let v=y+6;v<110;v+=8)if(rand()<.45)rect(u,v,2.5,4,rand()<.36?'#ffc062':'#a4541f')
 x+=w
}
function aerial(x,y){
 c.save();c.translate(x,y);rect(-1,0,2,96);path('M-24 12L26 3M-14 4L-11 22M-5 2L-2 20M6 0L9 18M16 -2L19 16M-14 14L0 32L14 6',black,1.5);c.restore()
}
for(let x of [102,361,715,1160])aerial(x,24+rand()*34)
for(let x of [238,1032]){
 c.save();c.translate(x, x===238?24:37);path('M-29 14L0 0L29 14H23V49H-23V14Z');path('M-20 48L-23 90M20 48L23 90M-20 51L20 78M20 51L-20 78',black,3)
 for(let i=-20;i<22;i+=4)rect(i,16,1,31,'#563119')
 for(let y of [18,29,43])rect(-24,y,48,2)
 c.restore()
}
path('M0 36 Q147 101 361 43 Q575 113 715 48 Q956 115 1160 42 Q1238 76 1320 61M361 44Q555 128 715 49',black,1.35)
for(let [x,y] of [[470,70],[483,72],[498,74],[1205,56]]){oval(x,y,3,5);oval(x+2,y-5,2.5,2.5);rect(x-2,y,1,9)}
for(let x of [34,182,425,603,805,1090,1250]){rect(x,70,21,27);rect(x-2,68,25,4);rect(x+3,58,5,12);rect(x+12,58,5,12)}
rect(0,92,1320,148,'#30170c')
for(let y=100;y<240;y+=5)for(let x=(y%2)*-10;x<1320;x+=20)rect(x,y,19,4,rand()<.5?'#43200e':'#381b0e')
for(let [y,h,col] of [[89,5,black],[94,1,brass],[95,5,black],[101,2,'#965220'],[104,3,black],[230,10,black],[231,1,brass]])rect(0,y,1320,h,col)
for(let x=0;x<1320;x+=10)rect(x,97,6,4,'#79401b')
function plant(x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);path('M-7 0L-10 -14H10L7 0Z');rect(-11,-15,22,3)
 for(let i=-3;i<=3;i++){let h=22+rand()*20;path('M0 -11Q0 -27 '+i*5+' '+(-h),black,1.2);oval(i*5,-h,3.6,8,black,i*.42)}
 c.restore()
}
function lamp(x,y){rect(x,y,2,90-y);path('M'+(x-11)+' '+y+'l4 -14h16l4 14Z');rect(x-6,88,14,2)}
function human(x,y,flip=1){
 c.save();c.translate(x,y);c.scale(flip,1)
 path('M-12 0Q-11 -24 -7 -31L-3 -34L-3 -39Q-12 -48 -5 -54Q2 -60 7 -52L8 -48L10 -45L8 -44Q9 -39 4 -39L4 -34Q10 -32 10 -19L14 0Z')
 oval(-5,-51,5,6);c.restore()
}
function cat(x,y){c.save();c.translate(x,y);path('M-9 0 Q-12 -9 -4 -16L-6 -26L-1 -22H4L8 -26L7 -17Q12 -6 8 0Z');path('M-6 -2Q-21 -1 -22 7T-28 12',black,3);c.restore()}
function scene(i){
 switch(i){
 case 0: plant(17,90,1.3);plant(45,90,.8);plant(67,90,1.5);break
 case 1:lamp(62,64);human(25,77);rect(0,72,80,20);rect(36,59,17,13);oval(53,65,5,5);break
 case 2:for(let a=0;a<3;a++){rect(0,20+a*21,80,3);for(let x=1;x<80;x+=5){let h=8+rand()*11;rect(x,20+a*21-h,4,h)}}cat(45,90);break
 case 3:rect(38,0,2,30);oval(39,39,20,16);for(let x=23;x<60;x+=6)rect(x,29,1,20,brass);plant(12,90);break
 case 4:human(53,86,-1);oval(57,30,8,7);rect(0,77,80,15);path('M5 76L10 47H37L34 76Z');break
 case 5:human(24,88);path('M0 90V78H29V69H43V46H78V90ZM24 58L46 65V69H24Z');rect(40,44,40,3);rect(52,36,16,9);break
 case 6:path('M0 23Q40 35 80 23',black,1);path('M6 25l7 1q4 6 8 1l8 2 3 9-6 1-2 14-16-3 1-12-6-3ZM42 29l24-3 3 32-9 1-5-20-1 22-10 1Z');break
 case 7:lamp(15,59);cat(46,90);cat(65,90);break
 case 8:human(50,88,-1);path('M0 90V68H80V90ZM5 68V55H33V68Z');oval(19,55,14,3);rect(17,51,5,4);break
 case 9:rect(0,64,80,26);rect(12,39,48,26);rect(15,42,33,19,brass);oval(54,47,3,3,brass);path('M16 19L34 41L52 14',black,1.5);break
 case 10:plant(62,90);human(31,89);oval(23,34,7,7);path('M34 63L54 53L55 56L35 72Z')
 }}
for(let i=0;i<11;i++){
 c.save();c.translate(20+i*120,122)
 rect(-7,-7,94,103,black);rect(-10,-10,100,4,'#9f5724');rect(-8,-6,96,2,'#683617')
 rect(-3,-3,86,97,'#75401b');rect(0,0,80,90,wash(0,90,'#8e4011','#f69829','#ffcb63'))
 glow(40,55,54,'#ffb43988')
 c.save();c.beginPath();c.rect(0,0,80,90);c.clip()
 if([1,3,5,7,10].includes(i)){path('M0 0H21Q19 33 7 53L14 90H0ZM80 0H63Q62 30 74 54L67 90H80Z','#512208')}
 scene(i)
 if([0,4,6,8,9].includes(i))rect(38,0,4,92)
 rect(0,17,80,4);rect(0,0,80,4)
 if(i===0||i===9||i===4)for(let j=0;j<(i===9?8:4);j++)rect(0,j*4,80,2)
 c.restore()
 rect(-9,90,98,4);rect(-11,94,102,2,brass);rect(-8,96,96,4)
 rect(96,-15,8,122);rect(97,-15,1,120,'#995120')
 if([0,3,6,8,10].includes(i)){rect(-14,70,108,3);for(let x=-12;x<96;x+=9)rect(x,72,2,31);rect(-14,102,108,4)}
 c.restore()
}
// A narrow lift scale. Each landing carries its own printed silhouette.
function buildTower(){
 const g=document.querySelector('#tower').getContext('2d')
 g.scale(2,2)
 const fill=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)}
 const sky=g.createLinearGradient(0,0,0,495)
 ;['#241108','#bd5b1d','#f6a23e','#783511','#201009'].forEach((s,i)=>sky.addColorStop(i/4,s))
 fill(0,0,278,495,sky)
 for(let i=0;i<160;i++)fill(rand()*275,rand()*200,1,1,'#ffc875')
 for(let i=0;i<2;i++)for(let x=0;x<280;x+=22){
 let y=85+rand()*135+110*i
 fill(x,y,24,490,i?'#241109':'#623111');fill(x+3,y-9,9,10,'#48210e')
 for(let j=y+6;j<480;j+=10)for(let u=x+3;u<x+22;u+=6)if(rand()<.48)fill(u,j,3,5,rand()<.55?'#eea24b':'#a05123')
 }
 g.drawImage(art,2110,0,625,225,0,0,278,79)
 fill(45,40,186,455,'#1a0d07')
 for(let n=0;n<11;n++){
 let y=44.55+(10-n)*39.6
 for(let j=-1;j<=1;j++){
 let x=109+j*58
 g.drawImage(art,300*((n+j*3+11)%11),274,300,300,x,y,58,39.6)
 if(j!==0)fill(x,y,58,40,'#160c08a8')
 }
 fill(43,y+38,190,2,'#9c5623')
 fill(47,y+39,182,2,'#1c0c06')
 }
 for(let x of [48,225]){fill(x,42,4,438,'#8b4a23');fill(x+1,43,2,438,'#34190d')}
 fill(39,38,198,5,'#190d08');fill(40,43,196,1,'#d48536')
 fill(45,481,185,14,'#1e1009')
}
buildTower()
