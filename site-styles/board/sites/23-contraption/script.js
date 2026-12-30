'use strict'
const $=s=>document.querySelector(s), canvas=$('canvas'), ctx=canvas.getContext('2d'), chain=$('#chain'),room=$('#room')
const ink='#14373d',dark='#09242f', teal='#0d9287', jade='#32c1a3', red='#f64727',wine='#a32a19', gold='#ffb72a',cream='#fff0be',white='#fff9dd',wood='#c9672d',steel='#aec7bf',blue='#358acc',pink='#ff9790'
const {sin,cos,PI,min,max,abs,round}=Math,T=2*PI, mix=(a,b,t)=>a+(b-a)*t,clamp=t=>max(0,min(1,t)),ease=t=>t*t*(3-2*t)
let W,H,mobile,dpr,Y=0,A=.43,B=.39,C,S,U,V,ox=0,oy=0,oz=0,phase=0,explode=0,parts=[],labels=[],scale=1
const shades=new Map()
function tint(c,k){if(k===1)return c;let key=c+k;if(!shades.has(key)){let n=parseInt(c.slice(1),16);shades.set(key,'rgb('+[16,8,0].map(b=>round((n>>b&255)*k)).join(',')+')')}return shades.get(key)}
function camera(a,b){A=a;B=b;C=cos(a);S=sin(a);U=cos(b);V=sin(b)}
function p(x,y,z){x+=ox;y+=oy;z+=oz;return [C*x-S*z,U*y+V*(S*x+C*z)]}
function fill(c){ctx.fillStyle=c;ctx.fill()}
function poly(v,c){ctx.beginPath();for(let q of v)ctx.lineTo(...q);ctx.closePath();fill(c)}
function dot([x,y],r,c){ctx.beginPath();ctx.arc(x,y,r,0,T);fill(c)}
function line(v,w,c){ctx.beginPath();for(let q of v)ctx.lineTo(...q);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.lineCap=ctx.lineJoin='round';ctx.stroke()}
function pipe(v,w,c){let pts=v.map(q=>p(...q));line(pts,w,tint(c,.61));line(pts.map(([x,y])=>[x-w*.06,y-w*.11]),w*.77,c);if(w>8)line(pts.map(([x,y])=>[x-w*.14,y-w*.31]),w*.16,tint(c,1.28))}
function ball(q,r,c){let [x,y]=q;dot(q,r,tint(c,.69));dot([x-r*.1,y-r*.14],r*.86,c);dot([x-r*.37,y-r*.46],r*.17,tint(c,1.55))}
function box(x,y,z,w,h,d,c,r=4){
r=min(w/2,d/2,r)
let pts=[],n=r>8?7:2
for(let j=0;j<4;j++)for(let i=0;i<=n;i++){let a=(j+i/n)*PI/2;pts.push([x+(j===0||j===3?1:-1)*(w/2-r)+cos(a)*r,z+(j<2?1:-1)*(d/2-r)+sin(a)*r])}
let top=pts.map(([a,b])=>p(a,y-h/2,b))
for(let i=0;i<pts.length;i++){let a=top[i],b=top[(i+1)%pts.length];if(b[0]>=a[0])continue
let [x1,z1]=pts[i],[x2,z2]=pts[(i+1)%pts.length],k=round((.79-.22*(z2-z1)/(Math.hypot(x2-x1,z2-z1)||1))*12)/12
poly([[a[0]+.45,a[1]-.3],[b[0]-.45,b[1]-.3],[b[0]-.45,b[1]+h*U],[a[0]+.45,a[1]+h*U]],tint(c,k))}
poly(top,tint(c,1.12))
}
// A turned profile. Its two transverse axes project to an ellipse.
function spool(x,y,z,r,h,c,axis='y',end=r){
let q=p(x,y,z),dx=axis==='y'?0:axis==='x'?C:-S,dy=axis==='y'?-U:axis==='x'?V*S:V*C,l=Math.hypot(dx,dy),f=axis==='y'?V:axis==='x'?U*S:U*C
if(f<0){dx=-dx;dy=-dy;f=-f;[r,end]=[end,r]}
ctx.save();ctx.translate(...q);ctx.rotate(Math.atan2(dy,dx)+PI/2)
let b=h*l/2
ctx.beginPath();ctx.ellipse(0,b,r,r*f,0,0,PI);ctx.ellipse(0,-b,end,end*f,0,PI,T);ctx.closePath();fill(tint(c,.62))
for(let [a,m,k] of [[-.91,.52,.87],[-.75,.2,1],[-.57,-.38,1.13],[.71,.9,.72]]){
let pt=(t,r,y)=>[t*r,y+Math.sqrt(1-t*t)*r*f]
poly([pt(a,r,b),pt(m,r,b),[m*end,-b],[a*end,-b]],tint(c,k))}
ctx.beginPath();ctx.ellipse(0,-b,end,end*f,0,0,T);fill(tint(c,axis==='y'?1.17:1));ctx.restore()
}
function stud(x,y,z,r=9,c=gold){spool(x,y,z,r,7,ink,'z');spool(x,y,z+4,r*.8,5,c,'z');line([p(x-r*.38,y+r*.25,z+7),p(x+r*.38,y-r*.25,z+7)],2.5,ink)}
function face(x,y,z,draw){if(C<=0)return;ctx.save();ctx.transform(C,V*S,0,U,...p(x,y,z));draw();ctx.restore()}
function tag(x,y,z,w,h,t,size=26,c=cream){
face(x,y,z,()=>{ctx.beginPath();ctx.roundRect(-w/2,-h/2,w,h,8);fill(c);ctx.strokeStyle=ink;ctx.lineWidth=3;ctx.stroke()
ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=size+'px Lilita';ctx.fillStyle=ink;ctx.fillText(t,0,1,w-50)
for(let i of [-1,1])dot([i*(w/2-12),0],4,ink)})}
function spring(x,y,z,h,r){pipe(Array.from({length:101},(_,i)=>[x+r*cos(i*.38),y-h*i/100,z+r*sin(i*.38)]),8,steel)}
function gear(x,y,z,r,c,t){
spool(x,y,z,r,18,c,'z')
face(x,y,z+10,()=>{ctx.rotate(t)
for(let j=0;j<12;j++){ctx.rotate(T/12);ctx.fillStyle=c;ctx.fillRect(-r*.115,-r*1.14,r*.23,r*.21)}
dot([0,0],r*.78,tint(c,.75));dot([0,0],r*.67,c)
for(let i=0;i<5;i++){ctx.rotate(T/5);dot([0,r*.44],r*.14,ink)}})
stud(x,y,z+15,r*.24,cream)}
function gauge(x,y,z,r){
spool(x,y,z,r+6,22,ink,'z');spool(x,y,z+13,r,9,gold,'z');spool(x,y,z+20,r-5,4,white,'z')
face(x,y,z+23,()=>{for(let i=-5;i<=5;i++){let a=i*.24;line([[sin(a)*r*.63,-cos(a)*r*.63],[sin(a)*r*.78,-cos(a)*r*.78]],3,i>2?red:ink)}
let a=.45+sin(phase)*.62;line([[0,5],[sin(a)*r*.68,-cos(a)*r*.68]],5,red);dot([0,0],6,ink)})}
function bell(x,y,z,r,c=gold){
spool(x,y+7,z,r*.91,9,ink)
spool(x,y,z,r,12,c)
let [cx,cy]=p(x,y-5,z),R=r*.88
ctx.save();ctx.translate(cx,cy)
ctx.beginPath();ctx.ellipse(0,0,R,R*.9,0,PI,T);ctx.ellipse(0,0,R,R*V,0,0,PI);fill(tint(c,.73));ctx.clip()
ctx.beginPath();ctx.ellipse(-R*.28,-R*.27,R*.92,R*.7,0,0,T);fill(c)
ctx.beginPath();ctx.ellipse(-R*.42,-R*.56,R*.24,R*.105,-.54,0,T);fill(tint(c,1.36));ctx.restore()
spool(x,y-r*.83-10,z,r*.15,12,ink);ball(p(x,y-r*.83-18,z),r*.13,c)}
function pillar(x,z,h,c=teal){spool(x,-10,z,45,20,ink);spool(x,-25,z,38,15,gold);spool(x,-h/2-15,z,25,h-30,c);spool(x,-h+8,z,32,20,ink);spool(x,-h-6,z,31,10,gold)}
function funnel(x,y,z,c=red){spool(x,y+38,z,23,54,gold);spool(x,y,z,32,65,c,'y',80);spool(x,y-34,z,84,12,c);spool(x,y-40,z,72,2,tint(c,.48))}
function arm(a,b,w,c){pipe([a,b],w,ink);pipe([a,b],w*.79,c);for(let q of [a,b])stud(...q,w*.47)}
function base(w,d,c,title){
for(let i of [-1,1])for(let j of [-1,1]){let x=i*(w/2-65),z=j*(d/2-50);spool(x,106,z,34,23,ink);spool(x,86,z,29,24,gold)}
box(0,64,0,w-12,40,d-12,ink,46);box(0,39,0,w,70,d,c,48);box(0,6,0,w+4,12,d+4,ink,48);box(0,-1,0,w-8,10,d-8,c,46)
if(title)tag(0,40,d/2+2,min(w-120,365),49,title,32)
for(let i of [-1,1]){stud(i*(w/2-66),39,d/2,11);for(let j of [-1,1])spool(i*(w/2-39),-9,j*(d/2-39),10,6,gold)}
}
function slice(x,y,z){
box(x,y-64,z-4,138,123,19,wood,9)
spool(x,y-107,z-4,47,20,wood,'z')
if(C<0){box(x,y-66,z-17,118,110,6,'#ffcd69');return}
for(let [off,c,r] of [[0,'#a34819',0],[6,'#ec9031',6],[9,'#ffcd69',16]]){
face(x,y,z+off,()=>{ctx.beginPath();ctx.rect(-110,-200,220,200-max(0,sin(phase+(z>50?1:-1))*26));ctx.clip();ctx.beginPath();ctx.moveTo(-68+r,14);ctx.lineTo(-68+r,-91);ctx.bezierCurveTo(-112+r,-128,-49,-166+r,0,-146+r);ctx.bezierCurveTo(49,-166+r,112-r,-128,68-r,-91);ctx.lineTo(68-r,14);fill(c)
if(r===16)for(let i=0;i<28;i++)dot([sin(i*7.1)*45,-115+(i*37%99)],2+i%4,'#eb9f43')})}}
function toaster(x,z){
box(x,-19,z,248,28,174,ink,40);box(x,-97,z,244,148,170,red,44);box(x,-172,z,241,12,167,'#ff7041',44)
for(let j of [-1,1]){box(x,-181,z+34*j,179,9,37,cream,18);box(x,-186,z+34*j,164,5,26,ink,12);slice(x,-185+sin(phase+j)*26,z+34*j)}
for(let i=-2;i<=2;i++)pipe([[x+i*15-32,-112,z+86],[x+i*15-32,-68,z+86]],7,wine)
spool(x+53,-92,z+87,30,14,cream,'z');spool(x+53,-92,z+101,22,19,ink,'z');pipe([[x+53,-92,z+112],[x+60,-107,z+112]],5,cream)
pipe([[x+118,-120,z],[x+151,-120,z]],10,steel);box(x+156,-122,z,40,16,54,ink,9)}
const exhibits=[
['The remote butterer','Mabel Pike','I like to butter my toast from the next room. That way I can finish the crossword without getting the paper greasy.','The knife travels beautifully. I still have to go in for the toast.','ffdfa1'],
['A round of applause','Gil Moss','My wife plays the bassoon. I work nights. These hands clap whenever she finishes a piece.','They also clap when she stops to breathe. She finds this pointed.','a4dace'],
['The Tuesday teller','Dot Pym','Biscuit gets sardines on Tuesdays. I built a speaking horn to save him the bother of learning the calendar.','He has taught himself to operate it on Mondays.','ffbca8'],
['The tea cooler','Nell Dale','The vicar has precisely four minutes for his tea between services. A gust from these blades saves him two.','We now serve the tea in a much wider saucer.','a4d8ed'],
['The sock inspector','Arthur Fen','Feed it one sock and it whistles if the other is missing. I made it for the laundry at the baths.','It has been whistling since November.','f6cd82'],
['A portable echo','Jo Bell','Our village has no cliffs. I thought the children deserved the chance to hear their own names come back.','The little drum has room for one name. All the children are now called Jim.','baccae'],
['The rain tester','Sal Wren','A drop on the copper dish rings a bell in my shed. I can bring in the washing before it gets wet.','I used the bell from my bicycle. When it rains I keep looking behind me.','b8d6ec'],
['The crumb lift','Pat Cole','One crumb at a time, from the floor to the table. The mouse asked for a return service.','I have had to put a weight limit on the lift.','ffdca9'],
['The hat saluter','Ida Plum','I pass the mayor on my bicycle each morning. With this little lift I can tip my hat and keep both hands on the bars.','The mayor has bought one too. They can take an hour to finish.','f8b5a0'],
['The book blower','Kit Banks','My hands are busy knitting, so a pair of bellows turns the pages of my detective novels.','On full wind I go straight from the murder to the confession.','a2d8cb'],
['The punctual egg','Mo Finch','I wanted a boiled egg that would tell me when its three minutes were up. A clock seemed the obvious starting point.','The clock is keeping very good time. The egg is still raw.','ffe096'],
['The snore recorder','Val Clay','My brother wanted proof. I fitted a trumpet to a drum so the paper would carry a lasting record of the night.','We used a mile of paper. He says it was the dog.','b8ddea'],
['One last biscuit','Ted Reed','A little revolving counter divides the last biscuit fairly between every member of the committee.','We have agreed to keep the committee at one member.','ffbe9f'],
['The closing bell','Bea Woods','The attendant used to walk the length of the hall to tell us it was time to leave. Now a single marble rings all three bells.','We stay to hear it again. Please send the marble back.','a3d6bf']
]
let userMachines=[]
try{userMachines=JSON.parse(localStorage.getItem('needlessWorks')||'[]')}catch{}
function addRecord(m){exhibits.push([m.name,'You','Built at the village workbench from '+m.bits.filter(n=>n!=null).map(i=>tools[i].toLowerCase()).join(', ')+'.','The museum accepts no responsibility for useful results.','ffd692',m.bits])}
const tools=['Bell','Fan','Hand','Horn','Clock','Spring','Hat','Biscuit']
userMachines.forEach(addRecord)
function horn(x,y,z,r,c=red){spool(x,y,z,r*.22,80,ink,'z');spool(x,y,z+53,r*.24,55,gold,'z',r*.42);spool(x,y,z+104,r*.4,58,c,'z',r);spool(x,y,z+139,r*1.05,12,gold,'z');spool(x,y,z+146,r*.91,3,tint(c,.61),'z');spool(x,y,z+149,r*.42,4,ink,'z')}
function fan(x,y,z,r){spool(x,y,z,34,55,ink,'z')
face(x,y,z+30,()=>{ctx.rotate(phase*2);for(let j=0;j<4;j++){ctx.rotate(PI/2);for(let k of [7,0]){ctx.beginPath();ctx.ellipse(8,k-r*.55,r*.23,r*.48,.35,0,T);fill(k?wine:red)}}});stud(x,y,z+38,24)}
function hand(x,y,z,k=1){
pipe([[x,y+110,z],[x,y,z]],46,ink);spool(x,y+58,z,38,30,red)
for(let i=-1;i<=2;i++)pipe([[x+i*21,y,z],[x+i*23,y-77+abs(i-.4)*16,z]],23,cream)
pipe([[x,y+20,z],[x-64*k,y-18,z]],30,cream)
ball(p(x+7,y,z),51,cream)}
function hat(x,y,z){spool(x,y,z,104,17,ink);spool(x,y-63,z,66,121,ink,'y',78);spool(x,y-26,z,69,30,red);box(x,-0+y-26,z+69,27,24,7,gold)}
function clock(x,y,z){spool(x,y,z,91,47,red,'z');spool(x,y,z+27,80,17,gold,'z');spool(x,y,z+38,72,5,cream,'z');face(x,y,z+42,()=>{for(let i=0;i<12;i++)dot([58*sin(i*PI/6),58*cos(i*PI/6)],4,ink);line([[0,-37],[0,0],[51*sin(phase),-51*cos(phase)]],7,ink);dot([0,0],8,red)})}
function biscuit(x,y,z){spool(x,y,z,70,19,wood);spool(x,y-11,z,67,6,'#ec9842');for(let i=0;i<10;i++)spool(x+sin(i*5)*46,y-17,z+cos(i*8)*42,7,5,'#692e18')}
function tank(x,z,h,c){spool(x,-h/2,z,70,h,c);for(let y of [-h+10,-20])spool(x,y,z,74,19,ink);spool(x,-h-11,z,42,24,gold);gauge(x,-h*.59,z+71,42)}
function bellows(x,z,h){for(let j=0;j<8;j++)spool(x,-h*(j+.5)/8,z,j%2?90:70,h/8+1,j%2?red:wine,'y',j%2?70:90);box(x,-h,z,196,18,180,wood,25)}
function motor(x,z,r=62){gear(x,-r-25,z,r,red,phase);gear(x+r*1.35,-r*.76,z+1,r*.45,gold,-phase*2.22)}
// Inspection furniture stays level while the toy turns on its bearing.
let rim={},turned=false,letterRect,dragging=null,sockets=[]
function oval(x,y,w,h,c){ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,T);fill(c)}
function block(x,y,w,h,r,c){ctx.beginPath();ctx.roundRect(x,y,w,h,r);fill(c)}
function place(el,x,y,w,h){
 if(!el)return
 let st=el.style
 st.left=x+'px';st.top=y+'px';st.width=w+'px';st.height=h+'px'
}
function dais(x,b,s,i,z){
 let r=min(W*.492,H*.765),ry=H*(mobile?.115:.158),cy=H*.815-ry,deep=H*.137
 let y=cy+ry
 ctx.save();ctx.globalAlpha=z
 ctx.translate(x,cy);ctx.scale(.75+.25*z,.75+.25*z)
 for(let [h,c] of [[deep+10,'#75472933'],[deep,ink],[deep-8,'#2b6062'],[deep-16,'#133c42'],[8,'#ae5b1d'],[0,gold],[-7,'#11776d']]){
 oval(0,h,r,ry,c)
 if(h===deep-16){block(-r,0,2*r,h,0,c)}
 }
 oval(0,-8,r-14,ry-7,'#319c8b')
 for(let j=0;j<80;j++){
 let a=j*T/80+turn*.2
 line([[cos(a)*(r-25),sin(a)*(ry-13)-8],[cos(a)*(r-(j%5?35:50)),sin(a)*(ry-(j%5?17:22))-8]],j%5?2.5:5,cream)}
 ctx.restore()
 let h=mobile?54:58,knob=mobile?122:164
 let slotL=x-r*.55,slotR=x+r*.55
 let trackY=y+deep*.47-ry*.045
 // The brass clutch is centred on the turntable apron.
 rim={a:slotL,b:slotR}
 if(mode!=='inspect'||!$('.split'))return

 place($('.split'),(slotL+slotR-knob)/2,trackY-h/2,knob,h)
 let ew=mobile?144:238,eh=mobile?84:102
 let foot=i===7?85:210
 let ex=x+min(r*.48,s*foot*(mobile?.80:1.10)),ey=b+s*(133+48*split)
 letterRect=[min(W-ew-14,ex-ew*.12),min(H*.803-eh,ey-eh*.12),ew,eh]
 let [lx,ly]=letterRect
 place($('.letter'),...letterRect)
 ctx.save();ctx.globalAlpha=z
 ctx.translate(lx+ew/2,ly+eh/2);ctx.rotate(-.17)
 block(-ew/2,-eh/2+7,ew,eh,3,'#0b3f434f')
 block(-ew/2,-eh/2+3,ew,eh,3,'#c29053')
 block(-ew/2,-eh/2,ew,eh,3,'#fff3d5')
 poly([[-ew/2,-eh/2],[ew/2,-eh/2],[0,-4]],'#f6deb0')
 line([[-ew/2,-eh/2],[0,-4],[ew/2,-eh/2]],1.6,'#c39159')
 dot([0,-8],12,wine);dot([0,-10],10,red);dot([0,-10],6,wine)
 ctx.restore()
}
// Model-space points on the drive wheel, winding post, fan, or clapper.
function actuator(i,x,b,s){
 let pin=[[141,-100,127],[-31,-79,115],[48,-71,120],[-138,-251,61],[78,-112,105],[0,-153,0],[-84,-105,0],[0,-141-sin(phase)*51,0],[-167,-185,0],[-163,-222,-5],[-71,-298,49],[220,-135,19],[-105,-71,112],[0,-73,125]][i]||[0,0,146]
 let [px,py]=p(...pin),r=mobile?42:69
 let ax=x+px*s,ay=b+py*s
 let side=[3,6,8,9,10,12].includes(i)?-1:1
 let angle=i===0?phase:phase*.5
 let dx=side*(r+cos(angle)*r*.32),dy=sin(angle)*r*.52-r*.33
 let kind=[6,13].includes(i)?'pull':[3,5,9,11].includes(i)?'key':'crank'
 if(kind==='pull'){dx=r*.48;dy=r*1.45}
 let w=mobile?83:110,h=mobile?52:62
 let cx=max(w/2+7,min(W-w/2-7,ax+dx)),cy=max(70,min(H*.60,ay+dy))
 ctx.save();ctx.globalAlpha=1-split
 if(kind==='pull'){
 let wire=[[ax,ay],[cx,ay-12],[cx,cy]]
 line(wire,9,ink);line(wire,4,gold)
 }else{line([[ax,ay],[cx,cy]],mobile?17:25,ink);line([[ax,ay],[cx,cy]],mobile?11:16,gold)}
 dot([ax,ay],mobile?11:17,ink);dot([ax,ay],mobile?7:11,gold);dot([ax,ay],4,ink)
 ctx.restore()
 let btn=$('.run');if(btn){btn.dataset.kind=kind;place(btn,cx-w/2,cy-h/2,w,h);btn.hidden=split>.05}
}
function pullSet(q){
 split=clamp(q)
 let knob=$('.split')
 if(knob){knob.textContent=split>=.5?'Reassemble':'Pull apart'
 knob.setAttribute('aria-pressed',split>=.5)}
 paint()
}
function fitHandle(){
 const el=$('.split')
 let start,slid=false
 function glide(to){let f=split;animate('split',530,t=>pullSet(mix(f,to,t)))}
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);animator.split=(animator.split||0)+1;start=[e.clientX,split];slid=false}
 el.onpointermove=e=>{if(!start)return
 let dx=e.clientX-start[0];if(abs(dx)>3)slid=true
 if(slid)pullSet(start[1]+dx/max(1,rim.b-rim.a))}
 el.onpointerup=el.onpointercancel=()=>start=null
 el.onclick=e=>{if(!slid||!e.detail)glide(split>=.5?0:1);slid=false}
 el.onkeydown=e=>{
 let delta={ArrowRight:.05,ArrowUp:.05,ArrowLeft:-.05,ArrowDown:-.05,Home:-1,End:1,PageUp:.25,PageDown:-.25}[e.key]
 if(delta){e.preventDefault();animator.split=(animator.split||0)+1;pullSet(split+delta)}}
}
function toolDrawing(n,x,y,size){
 ctx.save();ctx.translate(x,y);ctx.scale(size/224,size/224)
 let a=A,b=B,temp=phase;camera(.27,.31);phase=.32
 ;[()=>bell(0,39,0,93),()=>fan(8,0,-12,97),()=>hand(-3,-6,0),()=>horn(28,-19,-68,84),()=>clock(0,0,-10),()=>spring(0,79,0,160,60),()=>hat(0,55,0),()=>biscuit(0,7,0)][n]()
 phase=temp;camera(a,b);ctx.restore()
}
function rack(z){
 let rows=mobile?2:1,cols=8/rows,cell=W/cols,bar=mobile?57:67,h=min(H*(mobile?.345:.32),cell*rows*1.42),ch=(h-bar)/rows
 ctx.save();ctx.globalAlpha=z;ctx.translate(0,(z-1)*h)
 block(0,0,W,h+15,0,'#673514');block(0,0,W,h+7,0,wood);block(0,0,W,h,0,'#c48a51')
 let gap=mobile?19:26
 for(let y=bar+8;y<h-5;y+=gap)for(let x=gap*.5;x<W;x+=gap){dot([x,y+1],3,'#e1a969');dot([x,y],2.7,'#774426')}
 block(0,0,W,bar,0,ink);block(0,bar-4,W,4,0,gold)
 for(let j=0;j<8;j++){
 let cx=(j%cols+.5)*cell,y=bar+Math.floor(j/cols)*ch,sz=min(cell*.95,ch-31)
 let el=room.querySelector('[data-tool="'+j+'"]')
 if(el)place(el,cx-cell*.48,y,cell*.96,ch-3)
 line([[cx,y+11],[cx,y+26],[cx-8,y+29]],7,ink);dot([cx,y+10],5,gold)
 if(build.includes(j)||dragging?.id===j)ctx.globalAlpha=z*.26
 toolDrawing(j,cx,y+(ch-30)*.52,sz)
 ctx.globalAlpha=z
 }
 ctx.restore()
}
function benchGeometry(x,b,s,z){
 sockets=[]
 for(let j=0;j<3;j++){
 let [u,v]=p((j-1)*182,-21,0),cx=x+s*u,cy=b+s*v
 sockets.push([cx,cy])
 let el=room.querySelector('[data-seat="'+j+'"]')
 let w=150*s,h=(j===1?402:270)*s
 if(el)place(el,cx-w/2,cy-h,w,h+20)
 if(dragging&&dragging.seat===j){ctx.save();ctx.strokeStyle=cream;ctx.lineWidth=5;ctx.beginPath();ctx.ellipse(cx,cy,67*s,29*s,0,0,T);ctx.stroke();ctx.restore()}
 }
 let input=$('#room input'),[u,v]=p(0,40,168)
 let width=min(W*.61,405*s),height=max(36,53*s)
 if(input){place(input,x+u*s-width/2,b+v*s-height/2,width,height);input.style.transform='matrix('+[C,V*S,0,U,0,0]+')';input.style.fontSize=max(18,min(31,width/(input.value.length*.54+2)))+'px'}
 let end=[W+58,H*(mobile?.965:.77)],start=[x+s*(mobile?238:243),b+s*55]
 let route=mobile?[start,[W*.74,H*.95],[W*.21,H*.91],end]:[start,[x+s*426,b+H*.18],[W*.55,H*.98],end]
 ctx.save();ctx.globalAlpha=z;rail(route,mobile?11:18)
 let [bx,by]=curve(...route,mobile?.22:.31)
 ball([bx,by-17],mobile?21:37,red)
 let [cx,cy]=curve(...route,mobile?.80:.625),w=mobile?162:220
 place($('.join'),min(W-w-12,cx-w/2),min(H-80,cy-30),w,60)
 ctx.restore()
 if(dragging)toolDrawing(dragging.id,dragging.x,dragging.y-21,mobile?95:150)
}
function workbench(){
 room.innerHTML=exit+'<span class="error" role="status"></span>'+tools.map((t,j)=>'<button class="tool" data-tool="'+j+'" aria-pressed="false"><span>'+t+'</span></button>').join('')+[0,1,2].map(j=>'<button class="seat" data-seat="'+j+'"></button>').join('')+'<input maxlength="26" placeholder="Name it here" aria-label="Machine name"><button class="join enamel">Join the chain</button>'
 let status=$('.error')
 function update(){
 room.querySelectorAll('.tool').forEach((el,j)=>el.setAttribute('aria-pressed',build.includes(j)))
 room.querySelectorAll('.seat').forEach((el,j)=>{el.disabled=build[j]==null;el.setAttribute('aria-label',el.disabled?'Empty socket':'Take off '+tools[build[j]])})
 status.textContent=build.some(n=>n!=null)?'Press a fitted part to take it off.':mobile?'Fit up to three parts.':'Drag a part to a socket or press it to fit.'
 paint()
 }
 function fit(n,slot){
 let old=build.indexOf(n)
 if(slot===undefined&&old!==-1){build[old]=null;update();return}
 if(slot===undefined)slot=build.indexOf(null)
 if(slot<0){status.textContent='Take off a part first.';return}
 if(old!==-1)build[old]=build[slot]
 build[slot]=n;update();animate('test',670,t=>run=T*t)
 }
 room.querySelectorAll('.seat').forEach((el,j)=>el.onclick=()=>{let n=build[j];build[j]=null;update();room.querySelector('[data-tool="'+n+'"]').focus({preventScroll:true})})
 room.querySelectorAll('.tool').forEach((el,j)=>{
 let origin,moved=false
 el.onpointerdown=e=>{origin=[e.clientX,e.clientY];moved=false;el.setPointerCapture(e.pointerId)}
 el.onpointermove=e=>{
 if(!origin)return
 let x=e.clientX,y=e.clientY
 if(Math.hypot(x-origin[0],y-origin[1])<6&&!moved)return
 moved=true
 let seat=-1,best=Infinity
 sockets.forEach(([cx,cy],k)=>{let d=Math.hypot(x-cx,y-cy);if(d<best&&d<max(54,W*.09)){seat=k;best=d}})
 dragging={x,y,id:j,seat};paint()}
 el.onpointerup=()=>{if(dragging?.seat>=0)fit(j,dragging.seat);origin=dragging=null;paint()}
 el.onpointercancel=()=>{origin=dragging=null;paint()}
 el.onclick=e=>{if(!moved||!e.detail)fit(j);moved=false}
 })
 $('input').oninput=paint
 $('.join').onclick=()=>{
 let name=$('input').value.trim()
 if(!build.some(n=>n!=null)){status.textContent='Fit a part first.';return}
 if(!name){status.textContent='Stamp a name on the plate.';$('input').focus();return}
 let m={name,bits:build.slice()};userMachines.push(m)
 try{localStorage.setItem('needlessWorks',JSON.stringify(userMachines))}catch{status.textContent='Storage is unavailable here.';userMachines.pop();return}
 addRecord(m);populate();selected=exhibits.length-1;lastY=positions[selected];savedFocus=$('#ex'+selected+' .take');leave()}
 $('.exit').onclick=leave;room.tabIndex=-1;room.focus({preventScroll:true});update()
}
const stands={1:'wagon',3:'table',5:'case',6:'tripod',7:'matchbox',12:'pedestal'}
function mounting(i,w,d,c,title){
 switch(i){
 case 1:
 for(let j of [-1,1])for(let k of [-1,1]){
 let x=j*194,z=k*138
 spool(x,55,z,68,30,ink,'z');spool(x,55,z+k*16,48,12,red,'z');stud(x,55,z+k*25,19)}
 box(0,2,0,w,35,298,gold,16);box(0,-12,0,w-10,11,293,red,12)
 pipe([[-257,0,0],[-349,-87,0],[-349,-87,57]],17,ink);ball(p(-349,-87,65),25,red)
 tag(0,17,157,316,43,title,27);break
 case 3:
 for(let a of [0,2.09,4.19]){let x=sin(a)*150,z=cos(a)*150;pipe([[x,14,z],[1.45*x,108,z*1.45]],33,wood);spool(x*1.45,111,z*1.45,24,13,ink)}
 spool(0,13,0,317,39,wood);spool(0,-8,0,320,10,cream);spool(0,-13,0,305,3,teal);if(zoom)tag(0,17,312,250,44,title,25);break
 case 5:
 box(0,52,0,720,114,291,'#9c522b',10)
 for(let y of [9,48,87])box(0,y,154,734,34,24,wood)
 for(let j of [-1,1]){box(j*291,42,174,51,143,20,gold);for(let y of [0,89])stud(j*291,y,188,10)}
 if(zoom)tag(0,49,174,309,62,title,32);break
 case 6:
 for(let a of [0,2.09,4.19]){let x=sin(a)*244,z=cos(a)*187;arm([0,-102,0],[x,102,z],32,gold);spool(x,112,z,28,19,ink)}
 spool(0,0,0,160,31,teal);tag(0,17,156,270,43,title,27);break
 case 7:
 box(0,50,0,276,100,154,cream)
 box(22,50,0,212,111,164,red)
 box(22,50,84,190,75,9,wine)
 for(let j=-3;j<=3;j++)for(let k=-1;k<=1;k++)dot(p(22+j*26,50+k*22,91),5,cream)
 for(let j=0;j<4;j++){let x=-128+j*11;pipe([[x,-6,-66],[x,-6,64]],8,cream);ball(p(x,-7,63),8,wine)}
 break
 case 12:
 spool(0,109,0,171,18,ink);spool(0,89,0,160,29,gold,'y',67);spool(0,50,0,67,50,teal);spool(0,16,0,67,27,cream,'y',228);spool(0,-3,0,239,15,red);break
 default:base(w,d,c,title)
 }
}
// The plaques share a mechanical connection with each travelling support.
function bracket(i,x,y,s,z){
 let el=$('#ex'+i+' .copy'),copy=el.getBoundingClientRect()
 if([3,5,12].includes(i)){
 let mid=copy.left+copy.width/2, top=copy.top
 ctx.save();ctx.globalAlpha=1-z
 if(i===3){
 for(let j of [-1,1]){let q=mid+j*copy.width*.4
 line([[x+j*170*s,y],[q,copy.bottom+31]],24,'#804722');line([[x+j*170*s,y],[q,copy.bottom+31]],12,wood);oval(q,copy.bottom+30,20,8,ink)}
 }else if(i===5){
 block(copy.left-8,top-12,copy.width+16,copy.height+20,5,'#8e4623')
 for(let j of [-1,1])block(mid+j*copy.width*.38-18,top-34,36,50,4,gold)
 }else{
 oval(x,copy.bottom+4,copy.width*.56,19,ink);oval(x,copy.bottom,copy.width*.56,15,gold)
 block(x-copy.width*.34,y,copy.width*.68,copy.height*.8,5,teal)
 }
 ctx.restore();return
 }
 if(i===1&&!z){
 let y=copy.bottom+9,r=mobile?22:41
 for(let n of [.17,.83]){
 let x=copy.left+copy.width*n
 dot([x,y],r,ink);dot([x,y],r*.72,red);dot([x,y],r*.31,gold)
 }}
 let left=copy.left+copy.width/2<x
 let end=mobile?[copy.left+copy.width*.48,copy.bottom-9]:[left?copy.right-15:copy.left+15,copy.top+copy.height*.65]
 let start=[x,y+s*35],corner=mobile?[end[0],start[1]]:[end[0],start[1]]
 ctx.save();ctx.globalAlpha=1-z
 if(i===7){
 let path=[start,[end[0]+(mobile?60:0),start[1]+48],end]
 line(path,9,wood);line(path,4,gold)
 }else{
 if(mobile)corner=[end[0]+W*.33,start[1]]
 for(let [thick,color] of [[26,ink],[17,i===3?wood:gold],[5,cream]])line([start,corner,[corner[0],end[1]],end],mobile?thick*.6:thick,color)
 dot(corner,mobile?14:24,ink);dot(corner,mobile?9:15,gold)
 }
 ctx.restore()
}

function model(i,custom){
let item=exhibits[i],t=sin(phase),u=cos(phase),w=[640,570,510,640,440,720,440,300,600,660,510,680,500,580][i]||600,d=i===7?190:330,col=[teal,blue,red,teal,blue,red,teal,red,teal,blue,red,teal,red,teal][i]||teal
parts=[];labels=[]
function group(name,x,y,z,draw,ex=x*.55,ey=-110,ez=z*.45){
parts.push({depth:x*S+z*C,paint(){ox=ex*explode;oy=ey*explode;oz=ez*explode;draw();if(explode>.85)labels.push([p(x,y,z),name]);ox=oy=oz=0}})}
oy=explode*85;mounting(i,w,d,col,custom?'':item[0]);oy=0
if(i===0){
group('Bell tower',172,-435,-78,()=>{pillar(172,-78,355);bell(172,-365,-78,82);pipe([[172,-287,-78],[273,-318,-78],[273,-396+u*10,-78]],13,ink);ball(p(273,-396+u*10,-78),22,red)},96,-165)
group('Butter arm',-15,-443,1,()=>{
let a=[172,-289,0],b=[40+t*42,-444+u*19,-20],c=[-103+t*65,-391,42]
arm(a,b,46,gold);arm(b,c,39,teal);pipe([c,[c[0],-349,42]],19,ink)
box(c[0],-343,42,184,13,58,steel,22);box(c[0]-27,-370,42,71,40,49,'#ffce27',7)
},-70,-246)
group('Drive wheels',169,-163,83,()=>{box(158,-112,41,147,215,63,ink,25);gauge(161,-205,74,44);motor(140,94,75);pipe([[141,-100,118],[141+u*55,-100+t*55,118],[141+u*55,-100+t*55,161]],14,steel);ball(p(141+u*55,-100+t*55,165),21,red)},153,0,60)
group('Bread carriage',-110,-181,42,()=>toaster(-101,42),-45,12,100)
group('Ball hopper',-254,-290,-82,()=>{pillar(-240,-87,207);funnel(-240,-248,-87,teal)},-210,-128)
}else if(custom||item[5]){
let bits=custom||item[5]
if(custom)for(let j=-1;j<=1;j++){spool(j*182,-12,0,59,16,ink);spool(j*182,-20,0,44,9,gold);spool(j*182,-26,0,31,4,dark)}
bits.forEach((n,j)=>{if(n==null)return;let x=(j-(bits.length-1)/2)*182,h=175+(j%2)*145;group(tools[n],x,-h,-4,()=>{pillar(x,0,h);[()=>bell(x,-h-10+t*14,0,70),()=>fan(x,-h,23,106),()=>hand(x+u*21,-h-66,0),()=>horn(x,-h,22*t,89),()=>clock(x,-h,30),()=>spring(x,-h,0,127+t*33,46),()=>hat(x,-h-42+32*u,0),()=>biscuit(x,-h-40+24*t,0)][n]()},x*.8,-90-j*35)})
}else{
const part=(name,x,h,z,fn)=>group(name,x,-h,z,()=>fn(x,-h,z),x*.75,-h*.48,z)
const stand=(x,h,z=0)=>part('Spindle',x,h/2,z,()=>pillar(x,z,h))
const boiler=(x,h,c=red)=>part('Pressure tank',x,h*.5,-74,()=>tank(x,-74,h,c))
const drive=(x,r)=>part('Flywheel',x,r+30,100,()=>motor(x,100,r))
const ring=(x,h,r,c)=>{stand(x,h);part('Chime',x,h+55,5,()=>bell(x+sin(phase*3+x)*9,-h-10,0,r,c))}
switch(i){
case 1:for(let j of [-1,1]){let x=j*(97+t*37);part('Sleeve',j*154,154,0,()=>{pillar(j*154,0,135);arm([j*154,-137,0],[x,-253,0],50,red)});part('Palm',x,342,8,()=>hand(x,-345,0,j))}drive(-31,54);break
case 2:boiler(-112,257,teal);stand(77,321);part('Sardine call',77,325,70,()=>{horn(77,-325+t*9,8,131,gold);tag(77,-192,64,184,53,'Tuesday',33)});drive(48,46);break
case 3:stand(-138,251);part('Propeller',-138,251,40,()=>fan(-138,-251,25,158));part('Teacup',139,88,35,(x,y,z)=>{spool(x,-22,z,124,24,white);pipe([[x+50,-45,z],[x+119,-73,z],[x+119,-134,z],[x+68,-125,z]],17,cream);spool(x,-91,z,50,130,cream,'y',88);spool(x,-156,z,76,3,wood)});break
case 4:stand(-123,515);part('Clothesline',0,511,1,()=>{arm([-125,-515,0],[163,-515,0],24,gold);pipe([[50,-491,0],[50,-299+t*18,0],[-32,-255+t*18,0]],87,red);spool(50,-466,0,49,47,cream);box(50,-507,0,22,66,41,wood)});part('Whistle',84,93,16,()=>horn(78,-112,-30,78));break
case 5:for(let j of [-1,1]){stand(j*215,213);part('Echo horn',j*215,214,14,()=>horn(j*215,-214,-18,109,j<0?teal:red))}boiler(0,294,blue);break
case 6:stand(0,475);part('Rain dish',0,507,6,()=>funnel(0,-523,0,gold));part('Float',0,319,36,()=>{spring(0,-219,33,164+t*48,46);ball(p(0,-397-t*48,33),39,red)});ring(-84,90,72);break
case 7:part('Spring',0,72,0,()=>spring(0,0,0,141+t*51,36));part('Lift tray',0,146,1,()=>spool(0,-146-t*51,0,68,13,gold));group('Crumb',0,-173,2,()=>ball(p(0,-173-t*51,0),21,wood),84,-151,0);break
case 8:boiler(-167,303);part('Lifter',68,119,0,()=>bellows(68,0,216+t*70));part('Best hat',68,342,5,()=>hat(68,-240-t*70,0));break
case 9:part('Wind supply',-163,121,0,()=>{bellows(-163,0,157+t*44);horn(-163,-222-t*44,-28,68,teal)});part('Novel',106,80,30,()=>{for(let j=0;j<3;j++)box(113,-28-j*45,38,238,44,170,[red,cream,teal][j]);box(113,-151,38,218,16,159,white);tag(113,-97,125,188,36,'Whodunit?',23)});break
case 10:stand(-71,298);part('Timer',-71,300,40,()=>clock(-71,-298,31));part('Egg cup',89,143,61,()=>{spool(89,-40,61,58,75,teal,'y',23);ball(p(89,-154+t*9,61),61,white);spool(89,-91,61,33,50,teal,'y',69)});break
case 11:stand(-186,277);part('Receiver',-186,285,28,()=>horn(-186,-283,-15,120));part('Paper drum',109,135,12,()=>{spool(101,-135,16,110,250,cream,'x');for(let j of [-1,1])spool(101+j*125,-135,16,121,13,red,'x');pipe(Array.from({length:38},(_,j)=>[j*6,-135+sin(j*3+phase)*sin(j*.14)*40,128]),5,ink)});break
case 12:part('Cake stand',0,180,0,()=>{pillar(0,0,181);spool(0,-193,0,165,21,cream);biscuit(71*u,-217,71*t)});drive(-105,46);break
case 13:ring(-161,138,92,red);ring(0,379,104,gold);ring(164,229,86,blue);drive(0,48)
}}
parts.sort((a,b)=>a.depth-b.depth).forEach(o=>o.paint())
}
let positions=[],sizes=[],selected=-1,zoom=0,turn=0,tilt=0,mode='',build=[],run=0,split=0,request=0,hover=-1,openTime=performance.now(),motion=!matchMedia('(prefers-reduced-motion: reduce)').matches,locked=false
const esc=s=>s.replace(/[&<>"']/g,a=>'&#'+a.charCodeAt(0)+';')
function populate(){
chain.innerHTML=exhibits.map(([title,by,why,fault],i)=>`<section class="${i%2?'right':''}" id="ex${i}"><div class="copy ${i?'':'intro'}">${i?`<h2 class="cast">${esc(title)}</h2><p>${esc(why)}</p><strong>${esc(by)}</strong>`:`<h1 class="cast"><small>Museum of</small><span>Needless</span>Machines</h1><p>A village collection of inventions that solve problems nobody had.</p><button class="scroll"><i class="wheel"></i>Scroll to set things off</button>`}</div><button class="take" aria-label="Inspect ${esc(title)}"></button>${i===0||i===exhibits.length-1?'<button class="hook enamel">Workbench</button>':''}</section>`).join('')
document.querySelectorAll('.take').forEach((el,i)=>{el.onclick=()=>visit(i);el.onpointerenter=()=>{hover=i;paint()};el.onpointerleave=()=>{hover=-1;paint()}})
document.querySelectorAll('.hook').forEach(b=>b.onclick=()=>visit(-2))
$('.scroll').onclick=()=>scrollTo({top:positions[1],behavior:'instant'})
resize()
}
function resize(){
W=innerWidth;H=innerHeight;mobile=W<=760||W<=H;dpr=min(devicePixelRatio,2);canvas.width=W*dpr;canvas.height=H*dpr;canvas.style.width=W+'px';canvas.style.height=H+'px'
let y=0;positions=[];sizes=[]
exhibits.forEach((_,i)=>{let h=i===4||i===6?H*1.38:H;positions.push(y);sizes.push(h)
let el=$('#ex'+i);if(stands[i])el.classList.add(stands[i],'mounted');el.style.top=y+'px';el.style.height=h+'px'
let [x,b,s]=pose(i,0)
if([3,5,12].includes(i)){
 let label=el.querySelector('.copy')
 label.style.top=b+s*([0,0,0,80,0,104,0,0,0,0,0,0,77][i])+'px'
 label.style.width=min(W*.88,s*(i===12?573:745)+(mobile?92:0))+'px'
}
let w=min(W*.97,(i===7?390:760)*s)
Object.assign(el.querySelector('.take').style,{left:x-w/2+'px',top:b-s*(i===7?255:550)+'px',width:w+'px',height:s*(i===7?440:775)+'px'})
y+=h})
chain.style.height=y+'px';paint()
}
function pose(i,t){
let tiny=i===7,tall=i===4||i===6
let s=mobile?min(W/810,H/1290):min(W/1370,H/818)
if(tall)s*=mobile?1.18:1.58
if(tiny)s*=.66
if([3,5,12].includes(i))return [W*.5,H*(mobile?.50:.489),mobile?min(W/825,H/1280):min(W/950,H/974),.17+t*.31,.29+.045*cos(i+t)]
return [W*(mobile?.50:i%2?.32:.676),sizes[i]*(mobile?i?.686:.625:tall?.71:.66),s,.41+sin(i*2.3)*.19+t*.42,.38+.07*cos(i+t*2)]}
function curve(a,b,c,d,q){let l=1-q;return a.map((v,i)=>v*l*l*l+3*b[i]*q*l*l+3*c[i]*q*q*l+d[i]*q*q*q)}
function rail(v,r){
let pts=Array.from({length:55},(_,j)=>curve(...v,j/54))
function edge(j){return pts.map(([x,y],i)=>{
let a=pts[max(0,i-1)],b=pts[min(54,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1
return [x-j*r*1.28*dy/l,y+j*r*1.28*dx/l]})}
let left=edge(-1),right=edge(1)
for(let i=2;i<54;i+=5)line([left[i],right[i]],r*.54,ink)
for(let path of [left,right]){line(path,r*1.15,'#713717');line(path.map(([x,y])=>[x,y-r*.15]),r*.82,gold);line(path.map(([x,y])=>[x,y-r*.39]),r*.2,cream)}
}
function labelParts(){
let placed=[]
for(let [[x,y],name] of labels){
ctx.font=(mobile?'16':'19')+'px DM';let w=ctx.measureText(name).width+20
let a=max(w/2+6,min(W-w/2-6,x)),b=max(H*.24,min(H*.77,y-36))
while(placed.some(([u,v,l])=>abs(u-a)<(w+l)/2+4&&abs(v-b)<35))b+=37
placed.push([a,b,w]);line([[x,y],[a,b]],2,ink);dot([x,y],4,ink);ctx.beginPath();ctx.roundRect(a-w/2,b-16,w,32,6);fill(cream);ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,a,b)}
}
function paint(){if(!request)request=requestAnimationFrame(draw)}
function draw(now){
request=0;Y=scrollY;ctx.setTransform(dpr,0,0,dpr,0,0)
let k=positions.findLastIndex(y=>y<=Y+1);k=max(0,k)
let v=clamp((Y-positions[k])/sizes[k]),rgb=i=>exhibits[min(i,exhibits.length-1)][4].match(/../g).map(n=>parseInt(n,16))
let ground=rgb(k).map((a,j)=>round(mix(mix(a,rgb(k+1)[j],ease(v)),(mode==='bench'?[245,187,118]:mode==='letter'?[244,172,109]:[255,222,155])[j],zoom)))
ctx.fillStyle='rgb('+ground.join(',')+')';ctx.fillRect(0,0,W,H)
let intro=motion?clamp((now-openTime)/1250):1
if(intro<1)paint()
let scenes=positions.map((y,i)=>{
let t=(Y-y)/sizes[i], [x,b,s,a,f]=pose(i,t),h=sizes[i]
b+=y-Y
if(i===0){a+=(1-intro)**3*.53;b-=(1-intro)**3*95}
camera(a,f)
function world(q){let [u,v]=p(...q);return [x+s*u,b+s*v]}
return {i,t,x,b,s,a,f,start:world([[ -240,-289,-87],[-94,-332,14],[-114,-257,-74],[-138,-247,36],[-124,-521,0],[0,-295,-76],[0,-563,0],[0,-179,0],[-167,-307,-74],[-163,-222,0],[-72,-298,20],[-186,-283,24],[0,-207,0],[-161,-214,0]][i]||[0,-263,0]),end:world([i===7?80:175,42,i===7?90:165])}
})
let marble=null
if(zoom<1){
ctx.save();ctx.globalAlpha=1-zoom
for(let {i,x,b,s,start} of scenes){
let prev=i?scenes[i-1].end:[W*(mobile?.86:.46),-Y-H*.27]
if(start[1]<-H*.4||prev[1]>H*1.2)continue
let route=i?[prev,[prev[0]+W*.07,prev[1]+H*.34],[start[0]-W*.18,start[1]-H*.41],start]:[prev,[prev[0]-W*.19,prev[1]+H*.53],[start[0]+W*.12,start[1]-H*.24],start]
if(i&&mobile)route=[prev,[W*1.23,prev[1]+H*.05],[W*1.09,start[1]-H*.09],start]
if(!i&&mobile)route=[prev,[W*.96,-Y+H*.13],[W*1.09,-Y+H*.33],start]
rail(route,mobile?5.5:12*min(W/1440,H/900))
let progress=i?(Y-positions[i-1])/sizes[i-1]:.62*ease(intro)+Y/H*3.8
if((i&&progress>=(i===1?.31:.21)&&progress<1)||(!i&&progress<1)){
let [x,y]=curve(...route,i?(progress-(i===1?.31:.21))/(i===1?.69:.79):progress);marble=[x,y-(mobile?14:32)]}
}
ctx.restore()}
let list=scenes.filter(o=>o.b+o.s*248>0&&o.b-o.s*620<H&&o.i!==selected)
if(zoom===1)list=[]
if(selected>=0)list.push(scenes[selected])
if(selected===-2){
let incoming={...scenes[k],i:exhibits.length}
incoming.x+=W*(1-zoom)
list.push(incoming)
}
for(let o of list){
let {i,t,x,b,s,a,f}=o,is=i===selected||i===exhibits.length,z=is?zoom:0,bench=i===exhibits.length
if(zoom&&!is){if(selected===-2)x-=W*zoom;else b+=(b>H*.5?1:-1)*H*zoom}
let target=mobile?min(W/750,H/887):min(W/901,H/869)
if(bench)target=mobile?min(W/703,H/1390):min(W/872,H/1030)
if(i===7)target*=1.72
if(i===5&&mobile)target*=.89
if(i===6||i===4)target*=.87
target*=1-.19*letterProgress
if(bench)exhibits[i]=['Work in progress']
x=mix(x,W*(bench&&!mobile?.45:.5-.265*letterProgress),z)
b=mix(b,H*(bench?.728:.593+.06*letterProgress),z)
s=mix(s,target*(1-.28*split),z)
phase=t*13+run*z+(i===0?(intro-1)*5:0)
explode=is?split:0
camera(mix(a,bench?.18:.43+turn,z),mix(f,bench?.32:.31+tilt,z))
if(stands[i]&&zoom<1)bracket(i,x,b,s,zoom)
if(is&&zoom&&letterProgress<1){if(bench)rack(z);else dais(x,b,s,i,z*(1-letterProgress))}
ctx.save();ctx.translate(x,b);ctx.scale(s,s)
ctx.save();ctx.scale(1,.31);ctx.beginPath();ctx.ellipse(28,415,i===7?218:426,i===7?112:224,0,0,T);fill('#853b1926');ctx.restore()
if(is&&zoom&&letterProgress<1){
ctx.save();ctx.globalAlpha=zoom*(1-letterProgress)
if(bench){
for(let j=-1;j<=1;j++)box(0,160,j*272,2240,72,267,j===0?'#d7803f':'#d98a46',10)
}
ctx.restore()}
if(hover===i&&!zoom&&motion&&!stands[i])ctx.translate(0,-5)
model(i,bench?build:null)
if(bench)exhibits.pop()
if(!z&&t>=(i?0:.1)&&t<(i?.21:.31)){
let q=(t-(i?0:.1))/.21
marble=curve(o.start,[o.start[0]+s*72,o.start[1]-s*156],[o.end[0]-s*50,o.end[1]-s*237],o.end,q)
marble[1]-=mobile?14:32
}
ctx.restore()
if(bench&&z>0)benchGeometry(x,b,s,z)
if(is&&!bench&&mode==='inspect'&&letterProgress===0&&z===1)actuator(i,x,b,s)
if(explode>.85&&letterProgress===0){labels=labels.map(([[u,v],l])=>[[x+u*s,b+v*s],l]);labelParts()}
}
if(marble&&zoom<1){ctx.globalAlpha=1-zoom;ball(marble,mobile?19:42*min(W/1440,H/900),red);ctx.globalAlpha=1}
}
populate()
addEventListener('resize',resize);addEventListener('scroll',paint);document.fonts.ready.then(paint)
let animator={},savedFocus=null,lastY=0
function animate(key,duration,fn,done){
let id=animator[key]=(animator[key]||0)+1,start=performance.now()
function frame(time){if(animator[key]!==id)return
let t=motion?clamp((time-start)/duration):1;fn(ease(t));paint()
if(t<1)requestAnimationFrame(frame);else done?.()}
frame(start)}
function visit(i){
// Save the approach before centering a distant machine, including across reloads.
history.pushState({returnY:scrollY},'',i===-2?'#workbench':'#'+slug(i))
route()
}
function slug(i){return 'machine/'+(i+1)+'-'+exhibits[i][0].toLowerCase().replace(/[^a-z0-9]+/g,'-')}
document.addEventListener('pointerdown',()=>document.body.classList.remove('keys'),true)
document.addEventListener('keydown',e=>{if(e.key==='Tab')document.body.classList.add('keys')},true)
function route(){
let hash=location.hash.slice(1).replace(/\/letter$/,''),i=hash==='workbench'?-2:exhibits.findIndex((_,i)=>slug(i)===hash)
if(i===selected){
 if(i>=0&&location.hash.endsWith('/letter')!==(mode==='letter'))change(location.hash.endsWith('/letter')?'letter':'inspect',true)
 return
}

if(i!==-1){
savedFocus=document.activeElement
lastY=history.state?.returnY??scrollY
if(i>=0&&abs(positions[i]-scrollY)>H*.65)scrollTo(0,positions[i])
selected=i;letterProgress=0;mode=i===-2?'bench':'inspect';turned=false;dragging=null;build=[null,null,null];split=turn=tilt=run=0
if(i>=0&&location.hash.endsWith('/letter')){mode='letter';letterProgress=1}
document.title=(i===-2?'Workbench':exhibits[i][0])+' | Museum of Needless Machines'
chain.inert=true;document.body.style.overflow='hidden'
}else{
scrollTo(0,lastY)
document.title='Museum of Needless Machines';for(let key of ["run","split","turn","test","fold"])animator[key]=(animator[key]||0)+1}
zoom=i===-1?0:1
if(!zoom)split=letterProgress=0
if(i===-1){
room.innerHTML='';chain.inert=false;chain.classList.remove('hidden');document.body.style.overflow='';let old=selected;selected=-1;mode=''
if(savedFocus?.isConnected&&savedFocus!==document.body)savedFocus.focus({preventScroll:true});else $('#ex'+max(0,old)+' .take')?.focus({preventScroll:true})
}else{chain.classList.add('hidden');showRoom()}
paint()
}
function leave(){history.pushState(null,'',location.pathname+location.search);route()}
const exit='<button class="exit enamel riveted" data-home>All machines</button>',turner='<button class="turn" aria-label="Turn the machine. Drag or press to rotate."></button>'
function showRoom(){
room.dataset.mode=mode
let item=exhibits[selected]
if(mode==='bench'){workbench();return
}else if(mode==='letter'){
room.innerHTML=exit+'<article class="paper stock"><div class="stamp" aria-hidden="true">M</div>Dear Museum,<p>'+esc(item[2])+'</p><p>'+esc(item[3])+'</p><strong>'+esc(item[1])+'</strong><button>Fold up</button></article>'
$('.exit').onclick=leave
$('.paper button').onclick=()=>change('inspect')
$('.paper button').focus({preventScroll:true});return
}else{
room.innerHTML=exit+turner+'<h2 class="name cast">'+esc(item[0])+'</h2><button class="run lacquer">Run it</button><button class="split brass" aria-pressed="'+(split>=.5)+'">'+(split?'Reassemble':'Pull apart')+'</button><button class="letter stock">'+esc(item[1])+'’s letter</button><span class="hint">Drag to turn the machine</span>'
$('.letter').onclick=()=>change('letter')
fitHandle()
$('.hint').hidden=turned
$('.run').onclick=()=>{
if([0,6,13].includes(selected))chime();let a=run;$('.run').textContent='Running'
animate('run',2450,t=>run=a+(motion?T*2:1.2)*t,()=>{if($('.run'))$('.run').textContent='Run it'})}
}
$('.exit').onclick=leave
let el=$('.turn'),origin=null
el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);origin=[e.clientX,e.clientY,turn,tilt]}
el.onpointermove=e=>{if(!origin)return;if(Math.hypot(e.clientX-origin[0],e.clientY-origin[1])>5)turned=$('.hint').hidden=true;turn=origin[2]+(e.clientX-origin[0])*6/W;tilt=min(.22,max(-.17,origin[3]+(e.clientY-origin[1])*2/H));paint()}
el.onpointerup=el.onpointercancel=()=>origin=null
el.onclick=e=>{if(!e.detail){turned=$('.hint').hidden=true;let a=turn;animate('turn',480,t=>turn=a+t*PI/4)}
else if(selected===0&&e.clientY<H*.43&&e.clientX>W*.54){chime();let a=run;animate('run',900,t=>run=a+T*t)}}
room.tabIndex=-1;room.focus({preventScroll:true})
}
function chime(){
try{const audio=new AudioContext()
for(let n of [692,1390,1910]){let wave=audio.createOscillator(),gain=audio.createGain()
wave.frequency.value=n;gain.gain.value=.045;gain.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+1)
wave.connect(gain).connect(audio.destination);wave.start();wave.stop(audio.currentTime+1)}
setTimeout(()=>audio.close(),1150)}catch{}
}
function change(next,restoring=false){
 if(!restoring){
  if(next==='letter')history.pushState({...history.state,letter:true},'',location.hash+'/letter')
  else if(history.state?.letter)history.back()
  else history.pushState({returnY:lastY},'','#'+slug(selected))
 }
 mode=next
 letterProgress=Number(next==='letter')
 showRoom()
 paint()

}
let letterProgress=0
addEventListener('keydown',e=>{if(e.key==='Escape'&&selected!==-1){if(mode==='letter')change('inspect');else leave()}})
addEventListener('popstate',route)
addEventListener('hashchange',route)
history.scrollRestoration='manual'
route()
