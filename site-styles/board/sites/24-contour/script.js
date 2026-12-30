const $=s=>document.querySelector(s), el=id=>document.getElementById(id), {sin,cos,PI,abs,max,min,hypot,exp,floor}=Math,clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let seed=391,rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),noise=Float32Array.from({length:65536},rand)
function n(x,y){
let i=floor(x),j=floor(y),u=smooth(x-i),v=smooth(y-j),k=(i+j*256)&65535
return mix(mix(noise[k],noise[k+1&65535],u),mix(noise[k+256&65535],noise[k+257&65535],u),v)
}
function field(x,z){
let r=hypot(x,z),a=Math.atan2(z,x),w=n(x*4,z*4)-.5
let peak=max(1.27-r*1.47,.95-1.45*hypot(x+.38,z+.04),.89-1.3*hypot(x-.45,z+.07),.94-1.7*hypot(x+.12,z+.41),.73-1.16*hypot(x-.15,z-.49))
let ridge=abs(sin(5*a+1.8*r+1.1*w))*.15+abs(sin(a*11-r*3+w*3))*.057
let h=max(peak,.87-.65*r)+clamp(r*5)*(ridge-.085)+w*.245
for(let f=8;f<190;f*=2) h+=.85/f*(.45-abs(n(x*f,z*f)*2-1))
h-=.2*exp(-((x+.27)**2+(z-.64)**2)*26)
let l=hypot((x+.3+.04*sin(z*27))/.36,(z-.94)/.178)
h=mix(h,.128+.123*(l-1)+.065*w,clamp((1.31-l)*3.5))
if(l<1.12)h=max(h,.129);return max(.025+n(x*5,z*5)*.028,h)
}
const N=420,B=1.83,D=2*B/N,mesh=new Float32Array((N+1)**2*3),idx=[]
for(let j=0,k=0;j<=N;j++)for(let i=0;i<=N;i++,k++){
 let x=i*D-B,z=j*D-B;mesh.set([x,field(x,z),z],k*3)
 if(i*j)idx.push(k,k-1,k-N-1,k-N-1,k-1,k-N-2)
}
// Reuse the same surveyed vertices at a coarser stride during software rotation.
const sparse=[]
for(let j=3;j<=N;j+=3)for(let i=3;i<=N;i+=3){
 const k=j*(N+1)+i,l=k-3*(N+1)
 sparse.push(k,k-3,l,l,k-3,l-3)
}
const gl=el('land').getContext('webgl2',{alpha:true,antialias:false,preserveDrawingBuffer:true}),program=gl.createProgram()
function shader(type,code){let sh=gl.createShader(type);gl.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+code);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(program,sh)}
shader(gl.VERTEX_SHADER,`in vec3 p;uniform vec4 cam;uniform vec4 rot;out vec3 v;
void main(){
v=p;
float d=dot(p.xz,rot.yx);
gl_Position=vec4(cam.x+cam.z*dot(p.xz,vec2(rot.x,-rot.y)),cam.y+cam.w*(p.y*.9165-d*.4),-(d*.9165+p.y*.4)*.24,1.);
}`)
shader(gl.FRAGMENT_SHADER,`in vec3 v;out vec4 frag;uniform vec4 rot;uniform vec3 paper,ink,water;
float line(float z,float w){float a=abs(fract(z+.5)-.5)/max(fwidth(z),.0001);return 1.-smoothstep(w-.45,w+.45,a);}
void main(){
vec2 p=v.xz;
float h=v.y;
vec3 norm=normalize(cross(dFdx(v),dFdy(v)));
if(norm.y<0.)norm=-norm;
float shade=clamp(.54-dot(norm,normalize(vec3(-.86,.64,.36))),0.,1.);
float lake=length((p+vec2(.3-.04*sin(p.y*27.),-.94))/vec2(.36,.178));
bool wet=lake<1.13 && h<.13;
bool ice=h>.49&&h<1.19&&abs(p.x+.14-.13*sin(p.y*6.)-.023*sin(p.y*40.))<.125*(1.32-h)&&p.y>.06;
float k=rot.z;
float contour=max(line(h*74.,.39*k)*.82,line(h*14.8,.74*k));
float cut=line((p.x+.42*p.y)*96.+h*21.,.39*k);
float crossh=line((p.y-.28*p.x)*98.-h*19.,.34*k);
float a=max(contour*(.71+.27*shade),max(cut*min(1.,shade*1.44),crossh*max(0.,shade-.48)*1.5));
vec3 col=mix(paper,ice||wet?water:ink,clamp(a+.25*shade,0.,1.));
if(wet)col=mix(paper,water,.21+.63*line((p.x*rot.y+p.y*rot.x)*72.,.5*k)+.14*line(lake*15.,.5*k));
float alpha=smoothstep(.044,.15,h)*(1.-smoothstep(1.28,1.69,length(p)));
if(wet)alpha=1.;
frag=vec4(col*alpha,alpha);
}`)
gl.linkProgram(program);gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
function buffer(t,data){gl.bindBuffer(t,gl.createBuffer());gl.bufferData(t,data,gl.STATIC_DRAW)}
buffer(gl.ARRAY_BUFFER,mesh);buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(idx.concat(sparse)));let pos=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,0,0)
let uniform=name=>gl.getUniformLocation(program,name)
let W,H,S,X,Y,A=0,C=1,T=0,P=0,turn=0,goal=0,phone,dpr,active=0,night=0,opening=0,inside=-1,searching=false,selected=null
const pen=el('ink').getContext('2d'),sky=el('sky').getContext('2d')
function resize(){
 baseKey=null;skyAngle=null;oldGuide=null
 W=innerWidth;H=el('stage').clientHeight||innerHeight;phone=W<701;dpr=min(2,devicePixelRatio)
 for(let c of document.querySelectorAll('#stage canvas')){c.width=W*dpr;c.height=H*dpr}
 for(let c of [pen,sky])c.scale(dpr,dpr)
 gl.viewport(0,0,gl.canvas.width,gl.canvas.height);dirty=true
}
function project(x,h,z){let d=x*T+z*C;return [X+(x*C-z*T)*S,Y+(.4*d-h*.9165)*S,d*.9165+h*.4]}
const roots=[[-.86,.72],[-.61,.54],[.075,.78],[.54,.42],[.44,-.36],[-.17,-.54],[-.42,-.035],[-.22,.22],[0,0]]
let route=[]
for(let i=0;i<8;i++)for(let j=0;j<100;j++){
 let [x,z]=roots[i],[u,v]=roots[i+1],q=j/100,f=sin(q*PI)*(.06*sin(q*16)+.019*sin(q*36))
 x=mix(x,u,q)+(v-z)*f;z=mix(z,v,q)-(u-roots[i][0])*f;route.push([x,field(x,z),z])
}
route.push([0,field(0,0),0])
const trees=[]
for(let i=0;i<8600;i++){
 let x=rand()*3-1.5,z=rand()*3-1.5,h=field(x,z)
 if(h>.14&&h<.36&&n(x*8,z*8)>.44&&hypot(x,z)<1.44)trees.push([x,h,z,.017+rand()*.038])
}
const beck=Array.from({length:160},(_,j)=>{let z=.424+j*.00285,x=-.041-j*.00134+.018*sin(j*.21)+.007*sin(j*.57);return [x,field(x,z),z]})
const moraine=Array.from({length:150},(_,j)=>{let z=.38+rand()*.34,x=-.14-.18*rand()+.07*sin(z*14);return [x,field(x,z),z]})
const huts=['Birch End','The Sill','Kettle Beck','East Fold','The Quarry','Wind Gap','Blue Ice','The Saddle','High Hollin'],alt=[814,1060,1235,1502,1780,2025,2280,2570,2814]
const houseArt=`<svg viewBox="0 0 100 75" xmlns="http://www.w3.org/2000/svg"><g stroke="#412618" stroke-width="2" fill="#fff4da" stroke-linejoin="round"><path d="M8 38L29 13L91 34V62L54 72L8 64Z"/><path d="M54 72V37L91 31V62Z" fill="#b59272"/><path d="M4 41L28 10L70 5L98 32L53 42L28 17L8 43Z" fill="#e8391d"/><path d="M28 10L54 39M35 11L60 37M44 10L69 35M53 8L78 34M62 7L88 33M56 48L90 40M56 53L90 45M56 58L90 50M56 63L90 55" stroke-width="1"/><path d="M67 17V1H77V26Z"/><path d="M24 66V44H36V68ZM14 45H19V54H14ZM41 47H48V56H41ZM63 46L71 44V56L63 58ZM79 42L86 40V52L79 54Z" fill="#402819"/><path d="M27 33H33V38H27Z" fill="#c42e15"/></g></svg>`
el('homes').innerHTML=huts.map((name,i)=>`<button class="house" aria-label="Enter ${name}" onclick="enter(${i})">${houseArt}<span class="reserve">${name}<em>${alt[i].toLocaleString('en-US')} m</em></span></button>`).join('')
const houses=[...document.querySelectorAll('.house')]
function stroke(ctx,pts,color,width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();for(let p of pts)ctx.lineTo(...p);ctx.stroke()}
function disc(c,x,y,r,col){c.beginPath();c.arc(x,y,r,0,7);c.fillStyle=col;c.fill()}
function backdrop(){
 sky.clearRect(0,0,W,H)
 let x=W*(phone?.72:.745),y=H*(phone?.32:.235),r=min(W*.155,H*.146)
 sky.save();sky.globalAlpha=1-night;disc(sky,x,y,r,'#e94421')
 sky.beginPath();sky.strokeStyle='#fff4d980';sky.lineWidth=.65
 for(let j=-r;j<r;j+=2.4){let l=Math.sqrt(r*r-j*j);sky.moveTo(x-l,y+j);sky.lineTo(x+l,y+j)}
 sky.stroke()
 sky.restore()
 for(let j=0;j<3;j++){
 let pts=[]
 for(let i=0;i<W+2;i+=2){let u=i/H+j*36+A*.13
 pts.push([i,H*((phone?.57:.62)+j*.054-.126*n(u*6,11)-.049*n(u*16,43)-.029*n(u*41,9)-.012*n(u*108,19))])}
 sky.save();sky.globalAlpha=.38;stroke(sky,pts,'#567182',1)
 sky.beginPath();sky.strokeStyle='#537e94';sky.lineWidth=.65
 for(let i=0;i<pts.length;i+=2){let [x,y]=pts[i],l=12+n(x*.03,j)*90;sky.moveTo(x,y);sky.lineTo(x-l*.54,y+l)}
 sky.stroke()
 sky.restore()
 }
}
function weather(){
 let f=P*1100+opening*122
 if(P<2.8){
 for(let j=0;j<5;j++){
 let x=W*(phone?.16:.86)+j*19+15*sin(j+P),y=H*(phone?.28:.23)+sin(j*2)*14+j*9
 pen.beginPath();pen.moveTo(x-9,y-5);pen.quadraticCurveTo(x-2,y-5,x,y);pen.quadraticCurveTo(x+1,y-6,x+9,y-7);pen.quadraticCurveTo(x+1,y-3,x,y+2);pen.fillStyle='#452817';pen.fill()
 }
 }
 if(P>3.5){
 pen.save();pen.globalAlpha=.6*clamp(P-3.5)
 for(let i=0;i<190;i++){
 let x=(n(i,6)*W+f*(.5+n(i,34)))%W,y=(n(i,9)*H+f*.14)%H
 let snow=P>5.55
 stroke(pen,[[x,y],[x+(snow?3:13+n(i,44)*37),y+(snow?4:1)]],night>.45?'#fff6ce':snow?'#658ba1':'#45708d',snow?1.6:.7)
 }
 pen.restore()
 }
 if(night>.1){
 let x=W*(phone?.25:.45),y=H*(phone?.57:.63)
 pen.save();pen.globalAlpha=night;pen.translate(x,y);pen.scale(phone?.67:1,phone?.67:1)
 let g=pen.createRadialGradient(0,0,0,0,0,89);g.addColorStop(0,'#ff9623bb');g.addColorStop(1,'#ff502000');disc(pen,0,0,89,g)
 function cloth(p,c){stroke(pen,[...p,p[0]],'#311d17',2);pen.fillStyle=c;pen.fill()}
 cloth([[-56,20],[-8,-33],[32,-27],[60,23],[13,30]],'#e43a1b');cloth([[-56,20],[-8,-33],[13,30]],'#ff7440');cloth([[-38,22],[-9,-23],[0,26]],'#ffed9e')
 stroke(pen,[[-79,28],[-8,-33],[32,-27],[83,30]],'#ffe6bd')
 pen.restore()
 }
}
const info=gl.getExtension('WEBGL_debug_renderer_info')
const software=info&&/swiftshader|llvmpipe/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
let baseKey,moving=false,oldGuide,guideBox,oldPalette,skyAngle
function draw(){
 let t=clamp(P/1.2),i=min(7,floor(P)),q=P-i
 active=Math.round(P)
 A=mix([0,.25,1.15,2.1,2.7,3.88,5,6,3*PI][i],[0,.25,1.15,2.1,2.7,3.88,5,6,3*PI][i+1],q)+turn
 C=cos(A);T=sin(A)
 S=H*(phone?.265:.57)*(1+t*(phone?1.47:.67)-.32*clamp(P-7))
 let [x,h,z]=route[i*100].map((v,k)=>mix(v,route[(i+1)*100][k],smooth(q)))
 X=mix(W*(phone?.61:.636),W*(phone?.5:.63)-(x*C-z*T)*S,t)
 Y=mix(H*(phone?.605:.813),H*(.52-.21*clamp(P-7))-(.4*(x*T+z*C)-h*.9165)*S,t)
 night=smooth(clamp((P-6.25)/.78))
 let pal=(a,b)=>a.map((v,j)=>Math.round(mix(v,b[j],night))),paper=pal(P>3?[248,241+floor(clamp((P-3)/3)*7),220+floor(clamp((P-3)/3)*20)]:[248,241,220],[33,45,60]),ink=night>.58?[222,208,180]:[83,48,26],blue=night>.58?[171,221,248]:[30,87,125]
 for(let [name,value] of [['paper',paper],['ink',ink],['water',blue]])gl.uniform3fv(uniform(name),value.map(v=>v/255))
 if(oldPalette!==paper.join()){oldPalette=paper.join();for(let [name,value] of [['stock',paper],['umber',night>.58?[255,249,223]:[52,32,20]],['lake',night>.58?[199,232,255]:night>.15?[8,36,51]:blue],['red',night>.58?[255,190,153]:night>.15?[88,17,7]:[183,40,19]]])document.body.style.setProperty('--'+name,'rgb('+value+')')}
 let key=[W,H,P,turn,moving].join()
 if(key!==baseKey){
 baseKey=key
 if(skyAngle===null||abs(A-skyAngle)>.085||!moving||P>6.25&&P<7.05){backdrop();skyAngle=A}
 gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform4f(uniform('cam'),X/W*2-1,1-Y/H*2,2*S/W,2*S/H);gl.uniform4f(uniform('rot'),C,T,dpr,0);gl.drawElements(gl.TRIANGLES,moving&&software?sparse.length:idx.length,gl.UNSIGNED_INT,moving&&software?idx.length*4:0)
 }
 pen.clearRect(0,0,W,H)
 function visible(x,h,z){
 for(let l=.023;l<1.58&&h+l*.436<1.36;l+=.019)if(mesh[(Math.round((x+l*T+B)/D)+Math.round((z+l*C+B)/D)*(N+1))*3+1]>h+l*.436+.017)return false
 return true
 }
 pen.strokeStyle='rgb('+ink+')';pen.lineWidth=.9;pen.beginPath()
 for(let tr of trees){let [u,v]=project(...tr),l=tr[3]*S
 if(u<0||u>W||v<0||v>H+l||!visible(...tr))continue
 pen.moveTo(u,v);pen.lineTo(u,v-l)
 for(let j=1;j<=5;j++){let w=j*l*.034,y=v-l+j*l*.144;pen.moveTo(u-w,y+w);pen.lineTo(u,y);pen.lineTo(u+w,y+w)}
 }
 pen.stroke()
 for(let j=1;j<beck.length;j++){
 let b=beck[j];if(visible(...b))stroke(pen,[project(...beck[j-1]),project(...b)],'#26729b',1+j/55)
 }
 pen.strokeStyle='rgb('+ink+')'
 for(let b of moraine){if(!visible(...b))continue;let [x,y]=project(...b);stroke(pen,[[x,y],[x+1,y-2],[x+4,y-1],[x+5,y+1],[x,y]],'rgb('+ink+')',.8)}
 let line=route.map(p=>visible(...p)?project(...p):null)
 for(let width of [6,3]){
 pen.lineCap='round';pen.setLineDash(width===6?[]:[6,7]);pen.beginPath();let last=false
 for(let j=0;j<line.length*opening;j++){let p=line[j];if(p)pen[last?'lineTo':'moveTo'](p[0],p[1]);last=!!p}
 pen.lineWidth=width;pen.strokeStyle=width===6?'rgba('+paper+',.85)':'#e2371c';pen.stroke()
 }
 pen.setLineDash([])
 let anchor=clamp(Math.floor(100*P+31+opening*15),12,796)
 for(let j=0;j<45&&!line[anchor];j++)anchor--
 let party=[line[anchor-8],line[anchor-4],line[anchor]]
 if(party.every(Boolean)){
 stroke(pen,party,'#fff1ce',4);stroke(pen,party,'#472a16',1.5)
 for(let [x,y] of party){disc(pen,x,y,4.2,'#fff4df');disc(pen,x,y,3,'#372118')}
 }
 weather()
 let guideState=[active,P>.46,P<.52,P>7.7].join()
 if(oldGuide!==guideState){
 oldGuide=guideState
 el('title').hidden=P>.46;el('guide').firstChild.textContent= P<.52?'Valley station':huts[active]+' · '+alt[active]+' m'
 el('guide').lastChild.textContent=(P>7.7?'Summit · Scroll to descend':phone?'Swipe up to climb · Drag to turn':'Scroll to climb · Drag to turn')
 guideBox=el('guide').getBoundingClientRect()
 }
 let used=[];updateVoice()
 for(let j of huts.map((_,j)=>j).sort((a,b)=>abs(a-active)-abs(b-active))){
 let p=project(...route[j*100]),[u,v]=p,house=houses[j],on=j===active,w=(on?88:clamp(68-j*4,38,68))*(phone?.72:1)
 // Keep distant huts and their captions clear of the elevation and climbing instructions.
 const overGuide=u<guideBox.right+70&&v>guideBox.top-36
 house.hidden=(!on&&(overGuide||u<50||u>W-50||u>W-158&&v>H-155||u>W-190&&v<120||phone&&v>H*.69||!phone&&u<W*.39&&v<H*.33))||u<30||u>W-30||v<50||v>H-38||(!on&&!visible(...route[j*100]))||used.some(([a,b])=>abs(a-u)<100&&abs(b-v)<95)
 house.classList.toggle('active',on);if(house.hidden)continue
 used.push(p);house.style.width=w+'px';house.style.transform='translate('+(u-w/2)+'px,'+v+'px) translateY(-100%)';house.querySelector('em').hidden=!on
 }

}
let dirty=true,pending=0,start=0,previous=0
function wake(){if(!pending&&inside<0&&!document.hidden)pending=requestAnimationFrame(frame)}
function frame(now){pending=0;if(!start)start=now;
 if(inside<0){
 let p=clamp(scrollY/(el('map').offsetHeight-H))*8,k=reduced?1:1-Math.pow(.81,clamp((now-previous)/16.7,1,2));previous=now
 if(abs(p-P)>.0002||abs(goal-turn)>.0002||opening<1||dirty||moving){
 P=abs(P-p)<.001?p:mix(P,p,k);turn=abs(turn-goal)<.001?goal:mix(turn,goal,k);opening=reduced?1:clamp((now-start)/1260)
 moving=(abs(p-P)>.0002||abs(goal-turn)>.0002)
 draw();dirty=false;wake()
 }}
}
onresize=()=>{if(inside<0){resize();wake()}}
onscroll=wake;document.onvisibilitychange=wake;resize();wake()
const voice=el('voice'),stage=el('stage'),index=el('index'),input=$('#index input')
let personal=[]
try{personal=JSON.parse(localStorage.getItem('hollinBook')||'[]')}catch{}
function pages(i){return [...personal.filter(a=>a[0]===i).map(a=>a.slice(1)),...archive[i]]}
let currentEntry,shown=''
function updateVoice(){
 if(P>.46)stage.classList.add('returned')
 stage.classList.toggle('walk',P>.46)
 stage.classList.toggle('night',night>.45)
 el('compass').firstElementChild.style.transform='rotate('+(-A)+'rad)'
 let list=pages(active),row=list[0]
 if(selected&&selected[0]===active&&abs(P-active)<.44)row=selected[1];else if(list.length>5&&abs(P-active)<.07)row=list[0];else if(P<.5)row=list[floor(P*2*list.length)]
 else if(P>.46)row=list[min(list.length-1,floor((active===8?(P-7.5)*2:P-active+.5)*list.length))]
 if(shown===row.join(''))return
 shown=row.join('');currentEntry=row
 voice.textContent='“'+(row[2].length>95?row[2].slice(0,90)+'…':row[2])+'”'
 let credit=document.createElement('small');credit.textContent=row[0]+', '+row[1]+' · '+huts[active];voice.append(credit)
 voice.style.fontFamily=['Pen','Hand','Pen','Fell','Pen'][list.indexOf(row)%5]||'Pen'
}
voice.onclick=()=>enter(active,currentEntry)
let drag=null,velocity=0
stage.onpointerdown=e=>{if(e.target.closest('button,section'))return;drag=[e.clientX,goal];stage.setPointerCapture(e.pointerId);stage.style.cursor='grabbing'}
stage.onpointermove=e=>{if(!drag)return;let a=drag[1]-(e.clientX-drag[0])*4/W;velocity=clamp(a-goal,-.1,.1);goal=a;wake()}
stage.onlostpointercapture=()=>{drag=null;goal+=velocity*2;velocity=0;wake();stage.style.cursor='grab'}
function walk(i,row){
 selected=row?[i,row]:null;goal=turn=0;P=i;dirty=true;scrollTo({top:i/8*(el('map').offsetHeight-H),behavior:'instant'});draw()
}
el('compass').innerHTML=`<svg viewBox="-60 -60 120 120"><g stroke="currentColor" fill="var(--stock)"><circle r="40"/><circle r="36"/><circle r="32" stroke-dasharray="1 3"/>${Array.from({length:16},(_,i)=>`<g transform="rotate(${i*22.5})"><path d="M-5 0L0 -${i%4?i%2?19:29:45}L5 0"/><path fill="${i?'currentColor':'var(--red)'}" d="M0 0V-${i%4?i%2?19:29:45}L5 0Z"/></g>`).join('')}<circle r="5"/></g><text text-anchor="middle" y="-48" font-family="Fell" font-size="17" fill="currentColor">N</text></svg>`
el('compass').onclick=()=>{
 if(P<.01&&abs(turn)<.01){toast('At the station. The next train is a very good whistle away.');goal=2*PI;return wake()}
 selected=null;goal=0;dirty=true;wake();scrollTo({top:0,behavior:'instant'})
}
function lookup(){
 let results=el('results'),q=input.value.toLowerCase().trim();results.replaceChildren()
 huts.forEach((name,i)=>{
 let matches=pages(i).filter(row=>(name+' '+row.join(' ')).toLowerCase().includes(q))
 if(!matches.length)return
 let group=document.createElement('section'),heading=document.createElement('h3')
 heading.textContent=name;group.append(heading);results.append(group)
 matches.forEach(row=>{
 let b=document.createElement('button'),label=document.createElement('b')
 label.textContent=row[0]+', '+row[1];b.append(label,row[2]);group.append(b)
 b.onclick=()=>{
 closeIndex();selected=[i,row];goal=0
 walk(i,row)
 voice.focus({preventScroll:true})
}
 })
 })
 if(!results.children.length)results.textContent='No matches. Try “soup” or “Pike”.'
}
input.oninput=lookup
function closeIndex(update=true){
 if(update){
  history.replaceState({...history.state,readingY:index.scrollTop},'')
  history.pushState({returnY:scrollY},'',location.pathname+location.search)
 }
 document.title='The Hut Book of the Hollin'
 index.removeAttribute('data-scroller')
 index.hidden=true;searching=false;document.body.style.overflow='';for(let child of stage.children)child.inert=false;el('find').focus({preventScroll:true})}
function openIndex(update=true){
 if(update){
  history.replaceState({returnY:scrollY},'')
  history.pushState({returnY:scrollY},'','#books')
 }
 document.title='Book index | The Hut Book'
 index.setAttribute('data-scroller','')
 searching=true;index.hidden=false;index.scrollTop=0;lookup();for(let child of stage.children)child.inert=child!==index;document.body.style.overflow='hidden';input.focus({preventScroll:true})}
el('find').onclick=()=>openIndex()
el('done').onclick=()=>closeIndex()
onkeydown=e=>{
 if(e.key==='Escape'){if(searching)closeIndex();else if(inside>=0){if(!el('relic').hidden)$('#relic button').click();else if(!el('sign').hidden)el('cancel').click();else leave()};return}
 if(searching||inside>=0)return
 wake();if(e.key==='ArrowLeft')goal+=.25
 if(e.key==='ArrowRight')goal-=.25
}
const room=el('room'),map=el('map')
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const shelves=[
 ['Key','A brass key on a piece of green cord. The tag says “Second stone”. The stone itself has come indoors for the winter.'],
 ['Socks','A complete pair, still warm. One heel has a square of scarlet darning. Inside the other sock there is a single cardamom pod.'],
 ['Kettle','A repair in bicycle rubber, still holding. A nail inside the lid is scored with the right depth of water for four mugs.'],
 ['Wool','A twist of black fleece tied with a wedding band made from copper wire. Nell keeps it here to show visitors what to look for.'],
 ['Slate','Hold it sideways to the light. The rust-coloured fans are manganese dendrites. Even Ada got one wrong.'],
 ['Spoon','The last wooden spoon in Wind Gap. The string attached to it is exactly long enough to reach the big table.'],
 ['Stake','The notch in the wood is where the ice stood in August 1936. A second notch, three fingers lower, is dated September.'],
 ['Mug','There is a name on the bottom in blue enamel. It says “Whoever comes in next”.'],
 ['Flag','Elsie’s handkerchief lasted until the first gale. Each summer someone brings up a new square of red cotton.']
]
function shelfArt(i){
return [
'<path d="M24 30L62 68L77 53L71 47L63 55L35 24Z"/><circle cx="23" cy="20" r="15"/><circle cx="23" cy="20" r="9" fill="#d6bb97"/>',
'<path d="M22 4H49V44L70 54Q80 68 58 68L24 59Z" fill="#c93820"/><path d="M22 12H49M22 17H49M22 23H49M22 40Q42 44 36 61"/>',
'<path d="M17 37Q-6 -1 42 7Q84 12 63 44M19 46L2 25L1 38L16 61M14 62Q9 30 37 29Q69 27 70 61Q42 75 14 62Z"/><path d="M18 40H63M25 30Q42 10 55 30Z"/>',
'<ellipse cx="40" cy="44" rx="34" ry="23" fill="#a74732"/>'+repeat(9,j=>`<path d="M${7+j*4} 46Q36 16 ${49+j*2} 53" fill="none"/>`),
'<path d="M5 65L14 24L54 5L75 59L38 69Z" fill="#70869a"/><path d="M7 59L53 6M24 29L58 16M28 66L63 29M38 65L66 43"/>',
'<ellipse cx="19" cy="18" rx="11" ry="16" transform="rotate(-45 19 18)"/><path d="M24 31L64 69L73 62L32 24Z"/>',
'<path d="M8 63L59 4L73 13L22 69Z" fill="#b68355"/><path d="M42 22L55 35M36 30L48 40M26 42L39 52"/>',
'<path d="M57 28Q92 18 70 52L58 55M9 17H60L57 65H14Z"/><path d="M12 24H60M13 56H57" stroke="#206185" stroke-width="5"/>',
'<path d="M10 70V2H14V70Z"/><path d="M14 6Q27 18 44 9T78 13V49Q63 37 44 45T14 41Z" fill="#d8381a"/>'
][i]}
let savedY=0
function renderRoom(i,row){
 let [obj,description]=shelves[i]
 roomDetails(i)
 room.innerHTML=`<button class="exit" data-home onclick="leave()">Back to the map</button><div class="bay"><div class="scene">${cabin(i)}
 <button class="tool" id="inspect"><svg viewBox="0 0 80 74" fill="#fff0ce" stroke="#462318" stroke-width="3">${shelfArt(i)}</svg><span>${obj}</span></button>
 <button class="tool lamp" aria-label="Turn lamp on" aria-pressed="false"><svg viewBox="0 0 80 119" fill="#ce361d" stroke="#412318" stroke-width="3"><path fill="none" d="M9 71Q-3 -45 68 29L70 73"/><path d="M12 115L10 102L24 90L13 77L24 40L15 34L31 21H49L65 34L57 40L68 77L56 90L70 102L68 115Z"/><path d="M25 42H55L61 76Q40 104 19 76Z" fill="#ffefcc"/><path class="fire" d="M40 58Q18 85 40 84Q55 81 40 58Z" fill="#815539"/><path d="M23 43L57 86M56 43L22 86M13 103H67"/></svg><span>Lamp</span></button></div>
 <div id="relic" hidden class="rag">${description}<button>Put back</button></div></div>
 <article class="ledger cotton"><h2>${huts[i]}</h2><div class="place elevation">${alt[i].toLocaleString('en-US')} m · ${['Birch woods','West window','Beside the beck','Sheep country','Old slate workings','West wind','Glacier edge','Snow ridge','Summit'][i]}</div>
 <button class="write"><svg viewBox="0 0 115 30" fill="#cd331c" stroke="#3e2519" stroke-width="2"><path d="M2 24L26 9L109 2L111 16L26 23Z"/><path fill="#ffe7ad" d="M2 24L26 9L31 15L26 23Z"/><path d="M30 15L110 8M15 17L17 23L3 24Z"/></svg>Write in the book</button>
 <form id="sign" hidden novalidate><label>Your name<input name="author" required maxlength="48" autocomplete="name"></label><label>Your entry<textarea name="note" maxlength="1600" required></textarea></label><button>Sign book</button><button type="button" id="cancel">Put pencil down</button></form>
 <div id="pages"></div><button class="return" data-home onclick="leave()">Back to the map</button></article>`
 localAction(i)
 let rows=pages(i)
 if(row)rows.sort((a,b)=>Number(b.join()===row.join())-Number(a.join()===row.join()))
 for(let [author,year,lead,body] of rows){
 let entry=document.createElement('section');entry.className='entry';entry.innerHTML='<h3><span></span><time></time></h3><p></p>';entry.querySelector('span').textContent=author;entry.querySelector('time').textContent=year;entry.querySelector('p').textContent=lead+(body?' '+body:'');el('pages').append(entry)
 }
 el('inspect').onclick=()=>{el('relic').hidden=false;$('#relic button').focus({preventScroll:true})}
 $('#relic button').onclick=()=>{el('relic').hidden=true;el('inspect').focus({preventScroll:true})}
 $('.lamp').onclick=()=>{let on=$('.bay').classList.toggle('lit');if(on&&i===5)toast('A spoon’s shadow makes a fine sundial at midnight.');$('.lamp').setAttribute('aria-pressed',on);$('.lamp').setAttribute('aria-label',on?'Turn lamp off':'Turn lamp on')}
 let form=el('sign')
 $('.write').onclick=()=>{form.hidden=false;$('.write').hidden=true;form.author.focus();form.scrollIntoView({block:'center'})}
 el('cancel').onclick=()=>{form.hidden=true;$('.write').hidden=false;$('.write').focus()}
 form.onsubmit=e=>{
 e.preventDefault();let note=form.note.value.trim(),name=form.author.value.trim()
 if(!name||!note)return toast('Please add your name and a note.')
 let cut=note.length>86?note.lastIndexOf(' ',86):note.length;if(cut<1)cut=note.length
 let entry=[name,new Date().getFullYear(),note.slice(0,cut),note.slice(cut).trim()]
 personal.unshift([i,...entry]);selected=[i,entry]
 try{localStorage.setItem('hollinBook',JSON.stringify(personal));toast('Signed at '+huts[i]+'. Saved on this device.')}catch{toast('Signed for this visit. Storage is unavailable.')}
 renderRoom(i,entry);$('.entry').scrollIntoView({block:'center'})
 }
}
function toast(s){el('status').textContent=s;setTimeout(()=>el('status').textContent='',3400)}
const slug=i=>'#'+huts[i].toLowerCase().replaceAll(' ','-')
function enter(i,row,historyChange=true){
 if(inside>=0)return
 savedY=historyChange?scrollY:(history.state?.returnY??0)
 inside=i
 if(historyChange){
  history.replaceState({returnY:savedY},'')
  history.pushState({returnY:savedY,row},'',slug(i))
 }
 map.hidden=true
 room.hidden=false
 renderRoom(i,row)
 scrollTo(0,historyChange?0:(history.state?.readingY??0))
 document.title=huts[i]+' | The Hut Book'
 room.tabIndex=-1;room.focus({preventScroll:true})
}
function leave(update=true){
 if(inside<0)return
 let i=inside
 if(update){
  history.replaceState({...history.state,readingY:scrollY},'')
  history.pushState({returnY:savedY},'',location.pathname+location.search)
 }
 room.hidden=true;map.hidden=false
 room.replaceChildren();inside=-1
 document.title='The Hut Book of the Hollin'
 if(W!==innerWidth||H!==stage.clientHeight)resize()
 scrollTo(0,savedY)
 P=clamp(scrollY/(map.offsetHeight-H))*8
 draw()
 houses[i].focus({preventScroll:true});wake()
}
history.scrollRestoration='manual'
function readAddress(){let i=huts.findIndex((_,i)=>slug(i)===location.hash)
 if(searching)closeIndex(false)
 if(i<0){
  if(inside>=0)leave(false)
  if(history.state?.returnY!=null)scrollTo(0,history.state.returnY)
  if(location.hash==='#books'){openIndex(false);index.scrollTop=history.state?.readingY??0}
  return
 }
 if(inside<0){opening=1;walk(i);enter(i,history.state?.row,false)}else{inside=i;renderRoom(i,history.state?.row);document.title=huts[i]+' | The Hut Book';scrollTo(0,0)}
}
onpopstate=readAddress
if(location.hash||history.state?.returnY!=null)readAddress()
