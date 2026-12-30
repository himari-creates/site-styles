// Pen and wash on a 1200-unit plate
function engrave(canvas){
 const c=canvas.getContext('2d'),ink='#393b2b',paper='#fff6dd',green='#545f3e',tau=Math.PI*2
 canvas.width=3000;canvas.height=1075;c.scale(2.5,2.5);c.lineJoin=c.lineCap='round'
 let seed=435
 const r=(n=1)=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)*n
 function line(x,y,X,Y,w=.8,col=ink){
 c.beginPath();c.moveTo(x,y);let n=Math.ceil(Math.hypot(x-X,y-Y)/5)
 for(let i=1;i<n;i++)c.lineTo(x+(X-x)*i/n+r(.88)-.44,y+(Y-y)*i/n+r(.84)-.42)
 c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 function shape(p,f,w=1,col=ink){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();if(f){c.fillStyle=f;c.fill()}if(w){c.strokeStyle=col;c.lineWidth=w;c.stroke()}}
 function oval(x,y,a,b,f,w=0,angle=0){c.beginPath();c.ellipse(x,y,a,b,angle,0,tau);c.fillStyle=f;c.fill();if(w){c.lineWidth=w;c.strokeStyle=ink;c.stroke()}}
 function box(x,y,a,b,f,w=1){shape([x,y,x+a,y,x+a,y+b,x,y+b],f,w)}
 function limit(p,fn){c.save();shape(p,null,0);c.clip();fn();c.restore()}
 function leaves(x,y,s,dark){
 let p=[];for(let i=0;i<32;i++){let a=i*tau/32,l=s*(.72+r(.38));p.push(x+l*Math.cos(a),y+l*Math.sin(a)*.85)}
 shape(p,dark?'#73795193':'#b5b47699',0)
 for(let i=0;i<s*6;i++){let a=r(tau),l=s*Math.sqrt(r()),u=x+l*Math.cos(a),v=y+l*Math.sin(a)*.85
 let t=v>y+r(s*.6)||dark,clr=t?'#343e29a6':r()<.36?'#4a5236a1':'#e4d69e9c'
 line(u,v,u+2+r(3),v-1-r(4),.4+r(1.1),clr);if(r()<.45)line(u+1,v+1,u+4,v-1,.45,clr)}
 }
 function tree(x,y,h){
 function limb(x,y,len,a,w,n){
 let X=x+Math.sin(a)*len,Y=y-Math.cos(a)*len
 line(x,y,X,Y,w,ink);line(x-w*.21,y,X-w*.21,Y,w*.32,'#aaa06d')
 if(n){for(let j=-1;j<=1;j++)limb(X,Y,len*(.56+r(.27)),a+j*(.41+r(.44))+r(.34)-.17,w*.58,n-1)}
 else leaves(X,Y,h*(.042+r(.08)),r()<.29)}
 limb(x,y,h*.31,-.08,h*.052,4)
 }
 // distant folds of pasture
 for(let j=0;j<3;j++){
 let y=x=>183+j*30+Math.sin(x/65+j)*14+Math.sin(x/156+4)*25+Math.cos(x/29)*4
 for(let x=0;x<1200;x+=1.6){let v=y(x)+r(3)
 line(x,v,x-13,v+36+r(20),.6,'#79826365');if(r()<.36)line(x,v,x+r(12),v,.7,'#6068499c')}
 }
 for(let i=0;i<165;i++){let x=r(1200);leaves(x,253+r(27)+Math.sin(x/82)*10,6+r(16),false)}
 for(let a of [[175,283,135],[313,280,156],[390,269,115],[841,264,180],[950,278,141],[1030,276,210],[246,292,260],[904,287,252]])tree(...a)
 function wall(p,x,y,w,h,shade){
 shape(p,shade?'#c3b38d':'#f5e8c5',1.8)
 limit(p,()=>{
 for(let v=y;v<y+h;v+=7){
 for(let u=x-r(20);u<x+w;){let l=7+r(19)
 box(u,v,l,6,'rgba(115,82,50,'+r(.16)+')',0)
 if(r()<.76){line(u,v,u+l,v,.55,'#65533d');line(u,v,u,v+5,.65,'#675842')}
 for(let k=0;k<r(5);k++){let b=u+r(l);line(b,v+5,b+3,v+2,.48,'#665c4a')}
 u+=l}}
 if(shade)for(let i=x-h;i<x+w;i+=2.3)line(i,y+h,i+h,y,.58,'#534631b0')
 })
 }
 function roof(p,x,y,w,h,slope){
 shape(p,'#ad6242',2)
 limit(p,()=>{c.translate(x,y);c.transform(1,slope,0,1,0,0)
 for(let v=-35;v<h+40;v+=6){
 for(let u=-r(14);u<w;u+=10){
 let k=(v+35)*-.58%10;box(u+k,v,10,6,r()<.5?'#e6a57460':'#622f2066',0)
 line(u+k,v,u+k-3.5,v+6,.7);line(u+k-4,v+6,u+k+7,v+6,1)
 line(u+k+1,v+1,u+k+6,v+1,.8,'#f6c792')}
 }})
 for(let i=0;i<6;i+=2)line(...p.slice(i,i+4),2)
 }
 function windowPane(x,y,w,h){
 box(x-3,y-3,w+6,h+6,'#e5d4ad');box(x,y,w,h,'#303629',1.6)
 for(let i=1;i<w;i+=3)line(x+i,y,x+i-1,y+h,.6,'#b3a58165')
 for(let i=1;i<3;i++)line(x,y+h*i/3,x+w,y+h*i/3,1.35,paper)
 line(x+w/2,y,x+w/2,y+h,1.7,paper);box(x-5,y+h+2,w+10,3,'#837056')
 }
 // rear grain store
 wall([364,224,432,156,507,215,507,294,364,298],364,156,143,145)
 roof([353,226,429,149,515,143,527,214],353,152,185,104,-.065)
 for(let x of [380,422,465])windowPane(x,244,19,27)
 wall([482,73,507,73,507,149,482,149],482,73,25,80,true);box(478,68,33,8,'#9c6245',1.7)
 // mill house
 wall([458,147,682,134,682,306,458,293],458,134,224,178,false)
 wall([682,134,752,49,823,154,823,291,682,306],682,49,142,265,true)
 roof([440,155,520,51,751,43,681,147],440,54,320,124,-.035)
 shape([679,146,751,43,837,159,831,162,752,56,685,152],'#714934',1.8)
 line(517,49,752,41,4);line(520,48,749,40,1.4,'#e9b087')
 line(445,158,683,150,6);line(445,156,681,147,2,'#ad8356')
 for(let i=0;i<234;i+=8)line(448+i,158-i*.035,448+i,164-i*.035,2)
 for(let x of [480,531,589,640]){windowPane(x,177-(x-480)*.04,23,32);if(x!=589)windowPane(x,241,23,33)}
 windowPane(740,101,20,26);windowPane(696,164,18,25);windowPane(784,165,18,25)
 box(577,232,43,66,'#463827',2);for(let i=0;i<40;i+=5)line(579+i,233,579+i,297,2,'#836346')
 for(let v of [240,285])line(577,v,618,v,4)
 line(580,283,614,242,4);box(569,227,59,6,'#74533a')
 for(let i=0;i<4;i++)box(568-i*4,296+i*4,62+i*8,4,'#c3b38d')
 // reflections and races
 for(let i=0;i<3700;i++){
 let x=r(1200),y=288+r(140),d=Math.abs(x-636)
 if(y>421-r(24)-d*.15)continue
 let len=r(38)*(y-253)/100
 line(x,y,x+len,y+r(1.7)-.85,.45+r(1.55),r()<.4?'#36626699':y<340?'#45463088':'#72928b66')
 }
 for(let i=0;i<420;i++){let x=679+r(158),y=314+r(58)
 line(x,y,x+r(23),y,.6+r(1.6),'#413d32a1')}
 // wooden launder
 for(let x=824;x<1060;x+=47){box(x,231,8,81,'#6c5035');line(x,302,x+49,235,5)}
 box(796,220,255,23,'#946c47',2)
 for(let i=0;i<22;i++)line(796,220+r(23),1050,221+r(21),.6,'#392b23b0')
 for(let i=0;i<65;i++){let x=809+r(34);line(x,243,x+12+r(7),308+r(12),.7+r(2),r()<.6?paper:'#738981')}
 // wheel, two rims connected by boards
 function wheel(x,y){
 c.save();c.translate(x,y);c.scale(.86,1)
 for(let j=0;j<12;j++){c.rotate(tau/12);box(-4,-70,8,71,'#795638',1.8);line(-2,-69,-2,0,1,'#dfb577')}
 for(let [radius,width,color] of [[68,13,'#2f291f'],[68,9,'#895d39'],[70,1.5,'#dfb77b'],[61,2,ink],[51,2,ink]]){
 c.beginPath();c.arc(0,0,radius,0,tau);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
 for(let j=0;j<36;j++){c.rotate(tau/36);line(0,-63,0,-74,1.4);oval(3,-67,1.4,1.4,ink)}
 oval(0,0,14,14,'#67492c',2);oval(0,0,9,9,'#b48a54',1.5);oval(0,0,5,5,ink);c.restore()
 }
 wheel(735,253)
 for(let i=0;i<40;i++){let a=i*tau/40,x=735+65*Math.cos(a),y=253+76*Math.sin(a)
 shape([x,y,x+32,y+5,x+31,y+11,x-1,y+6],'#765334',1.6);line(x,y,x+29,y+5,1,'#f1cf92')}
 wheel(767,258)
 for(let i=0;i<165;i++){let x=670+r(206),y=326+r(17);line(x,y,x+r(12),y-r(3),.7+r(2),paper)}
 // mossy banks and split-rail fence
 for(let side of [0,1]){
 c.save();if(side){c.translate(1200,0);c.scale(-1,1)}
 for(let i=0;i<1100;i++){let x=r(side?326:545),y=286+r(42)+Math.cos(x/45)*7
 line(x,y,x+r(32),y+r(2),.7+r(1.8),r()<.5?'#74754a':'#beb781')}
 for(let i=0;i<38;i++){let x=50+r(side?281:375);leaves(x,286+r(26),8+r(22),r()<.3)}
 for(let i=0;i<8;i++){let x=113+i*39,y=342-i*4;box(x,y-39,5,41,'#806242');if(i<7)for(let j of [12,28])line(x,y-j,x+40,y-j-4,3.4)}
 for(let i=0;i<780;i++){let x=40+r(side?383:461),y=350+r(27)-x*.08;line(x,y,x+r(18)-9,y-r(33),.5+r(1.4),r()<.5?green:'#988647')}
 c.restore()}
 for(let [x,y,s] of [[375,92,1],[405,69,.69],[853,69,.8],[884,48,.55],[341,78,.52]]){
 shape([x-14*s,y-6*s,x-4*s,y-4*s,x,y,x+8*s,y-9*s,x+17*s,y-10*s,x+7*s,y-6*s,x,y+4*s,x-5*s,y-2*s],ink,.4)}
}
