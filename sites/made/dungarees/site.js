const $=s=>document.querySelector(s), K='#24201d',B='#174fc7',R='#ed3526',Y='#ffbc08',G='#138348',P='#8643af',O='#ff8121',W='#fffcf1',pink='#ff796a'
const tile=document.createElement('canvas')
tile.width=tile.height=180
let tc=tile.getContext('2d')
for(let i=0;i<15000;i++){tc.fillStyle='rgba(103,63,2,'+Math.random()*.019+')';tc.fillRect(Math.random()*180,Math.random()*180,1.4,1)}
document.documentElement.style.setProperty('--paper','url('+tile.toDataURL()+')')
document.body.style.setProperty('--scene-texture','var(--paper)')
function art(el,id){
const [w,h]=({name:[975,221],cat:[342,302],flower:[245,305],bird:[260,191],grass:[120,54],curl:[160,100],mug:[240,220],fish:[300,180],pear:[190,240]})[id]||[210,210]
const z=id==='name'?2:2.5
el.width=w*z;el.height=h*z
const c=el.getContext('2d')
c.scale(z,z);c.lineCap=c.lineJoin='round'
function s(color,width,d){c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d))}
function f(color,d){c.fillStyle=color;c.fill(new Path2D(d))}
function oval(color,x,y,a,b=a,r=0){c.beginPath();c.ellipse(x,y,a,b,r,0,7);c.fillStyle=color;c.fill()}
function face(x,y){oval(K,x-20,y,4,8);oval(K,x+20,y-2,4,8);s(K,4,`M${x-18} ${y+17}q15 22 36 -3`)}
switch(id){
case 'name':
s(B,32,'M29 36 Q32 96 44 157 M24 33 C165 -10 167 154 43 158')
s(R,29,'M162 66 C166 120 150 164 189 155 Q219 149 223 80 L228 154')
s(Y,30,'M266 148 L264 63 L269 112 C287 37 334 50 331 103 L330 147')
s(G,29,'M444 88 C417 42 363 79 372 128 C379 166 435 154 443 97 M444 72 C442 138 468 227 384 192')
s(P,29,'M546 84 C523 38 468 76 482 131 Q504 184 549 109 M546 67 L559 149')
s(R,29,'M595 148 L590 66 L595 109 Q611 52 646 66')
s(B,28,'M675 112 Q767 111 735 76 C706 43 656 92 678 136 Q698 176 747 140')
s(G,28,'M779 111 C817 107 866 108 838 73 C805 35 751 108 787 142 Q813 164 848 137')
s(O,30,'M944 66 C892 42 856 99 913 107 C968 114 958 170 882 146')
break
case 'sun':
for(let i=0;i<14;i++){c.save();c.translate(105,105);c.rotate(i*.449);s(Y,8,'M0 70 l'+(i%3-1)*6+' '+(20+i%4*3));c.restore()}
oval(Y,105,106,60,59);s('#f7a708',3,'M59 77 Q25 151 111 164');face(104,96);oval(O,66,114,9,6);oval(O,143,111,9,6);break
case 'cat':
s(O,33,'M150 260 C37 302 -9 174 44 160 C86 150 45 222 101 226')
s('#cf4818',8,'M20 192l24 -4 M29 218l25 -13 M46 249l21 -20 M77 268l9 -26')
f(O,'M154 120 Q87 198 117 266 Q117 279 163 275 L270 272 Q289 185 239 128Z')
f(O,'M115 97 L118 12 L172 50 Q200 40 226 47 L283 9 L279 91 C321 193 80 194 115 97')
f(pink,'M130 69L131 34L157 56ZM244 54L271 29L266 69Z')
s('#c84415',9,'M176 51l9 25 M197 49l3 22 M219 51l-4 20 M125 190l26 6 M117 216l25 2 M268 186l-24 9 M273 212l-21 5')
oval(W,201,222,38,54);oval(K,166,97,6,9);oval(K,231,94,6,9)
f(K,'M188 109Q202 105 210 109L199 119Z')
s(K,4,'M199 116 Q194 140 178 124 M199 116 Q206 138 220 122 M143 112 L86 100 M143 122 L81 128 M145 131 L103 150 M255 109L309 89 M254 119L324 114 M253 128L307 143')
oval(O,159,272,31,14);oval(O,242,271,32,14)
s('#b93e14',4,'M143 279l3 -9 M155 282l2 -11 M244 282l-2 -10 M256 279l-3 -9 M161 225 Q164 255 155 258 M240 222 L248 258');break
case 'bird':
f(B,'M76 63 Q90 23 113 40 Q129 54 156 82 Q218 70 244 44 L231 80 L254 86 L194 113 Q147 180 80 149 Q40 133 46 96 Q44 66 76 63')
f(Y,'M47 91L9 108L48 115Z')
oval(W,77,91,12,13);oval(K,74,92,6)
f('#418be9','M105 108 Q130 71 171 15 Q190 8 180 48 Q210 24 197 62 Q220 56 191 92 Q149 133 105 108')
s(B,4,'M132 100l32 -40 M148 105l34 -32 M105 108Q145 135 193 93')
s(O,5,'M126 154l20 20 9 -9 M147 174l12 1 M149 148l20 14 7 -10 M170 162l11 0')
s(W,4,'M68 123l5 6 M82 121l5 9 M98 124l6 8');break
case 'flower':
s(G,10,'M111 105 Q110 213 140 284 M130 264 Q168 212 194 188')
f(G,'M122 248 Q36 247 14 170 Q96 166 122 248 M123 225 Q109 140 210 139 Q188 204 123 225 M137 282 Q166 224 237 235 Q206 286 137 282')
s('#7ca734',4,'M38 189L111 239 M140 203L187 157 M152 272L217 244')
for(let i=0;i<8;i++){let a=i*.785;oval(R,106+45*Math.cos(a),81+42*Math.sin(a),36,23,a)}
oval(Y,106,81,34,33);oval(K,95,77,3.4,6);oval(K,117,76,3.4,6);s(K,3,'M97 89q8 12 19 -1');break
case 'grass':s(G,6,'M17 44Q14 32 6 26 M36 42L32 12 M53 41Q55 21 70 6 M70 44Q80 28 91 26 M98 44l13 -7');break
case 'star':s(Y,15,'M85 76 L111 13 L130 78 L196 84 L142 126 L156 191 L100 147 L42 180 L64 117 L16 72 L85 76');break
case 'curl':s(P,8,'M9 86 C59 84 132 19 84 13 C44 10 55 103 149 36');break
case 'heart':f(R,'M105 187 Q-22 95 28 43 Q72 5 106 76 Q157 1 190 54 Q214 103 105 187');break
case 'mug':s(B,17,'M166 92 C253 46 246 178 160 165');f(B,'M18 68 Q88 40 180 65 L171 188 Q92 224 32 193Z');oval(W,99,68,80,16);oval('#995327',99,72,69,10);s(K,4,'M62 43Q41 28 62 8 M114 40Q136 25 118 6');oval(Y,101,145,39);face(101,137);break
case 'fish':f('#ef6184','M12 90Q101 -58 218 70L283 18L270 153L218 108Q88 239 12 90');oval(W,68,77,25);oval(K,62,79,11);s(R,6,'M100 42Q135 86 97 139 M139 60q30 20 0 48 M168 66q26 14 0 35 M18 98l29 3');break
case 'pear':f('#97b81a','M89 47 Q129 36 136 99 C146 137 217 205 116 228 C18 251 -15 174 41 118 Q58 50 89 47');s('#733916',9,'M94 55Q97 24 80 10');f(G,'M94 41Q126 -1 166 24Q131 55 94 41');face(90,153);oval(Y,45,162,10,17)
}
const pixels=c.getImageData(0,0,el.width,el.height),a=pixels.data,src=a.slice()
for(let y=0;y<el.height;y++)for(let x=0;x<el.width;x++){
let i=(y*el.width+x)*4,r=Math.random(),j=i+4*(Math.round((r-.5)*4+Math.sin(y*.29))+el.width*Math.round((Math.random()-.5)*4+Math.sin(x*.16)))
let grain=Math.random(),v=16*Math.sin(.32*x+.25*y+Math.sin(x*.07))+30*r-19
for(let k=0;k<3;k++)a[i+k]=src[j+k]+v
a[i+3]=src[j+3]*(grain<.105?grain*6:.86+.18*r)
}
c.putImageData(pixels,0,0)
}
function picture(id){const el=document.createElement('canvas');art(el,id);return el}
document.querySelectorAll('[data-art]').forEach(el=>art(el,el.dataset.art))
const placements=[
['sun',2.5,3,13,5,6,27],['bird',78,3,17,68,2,27],['cat',4,-5,24,2,-3,39],['flower',76,-5,19,68,-3,29],['grass',27,-6,6,41,-4,12],['grass',71,-4,5,86,-3,10],['star',27,9,4.2,39,8,7],['curl',6,47,9,20,23,14],['heart',69,-24,4.6,55,-16,8],['star',90,43,5,83,-28,8]]
for(const [id,...coords] of placements){let el=picture(id);$('.garden').append(el);const mq=matchMedia('(max-width:850px)');function place(){let [x,y,w]=coords.slice(mq.matches?3:0);el.style.cssText='left:'+x+'%;'+(y<0?'bottom:':'top:')+Math.abs(y)+'%;width:min('+w+'vw,'+(w*(mq.matches?7:17))+'px)'}place();mq.addEventListener('change',place)}
for(const [id,title,author,prompt] of [
['cat','Marmalade','Kit','Draw a pet from memory. Start with the tail.'],
['pear','A little bruised','Mo','Give a piece of fruit the expression you woke up with.'],
['bird','Late for tea','Jean','Draw something in a hurry. Leave its feet till last.'],
['fish','Big eye, tiny pond','Sol','Pick one part of a fish to make much too big.'],
['mug','Two sugars','Sam','Draw your cup without looking down. Give it a face.'],
['flower','Hello, petal','Rae','Draw a flower that looks pleased to see you.']
]){
const button=document.createElement('button')
button.className='k-link';button.dataset.object=''
button.append(picture(id),title+' by '+author)
button.onclick=()=>{const box=document.createElement('div');box.innerHTML='<h3 class="k-title">'+title+' by '+author+'</h3><p>'+prompt+'</p>';box.prepend(picture(id));notice(box,title)}
$('.wall').append(button)
}
const pad=$('#pad'),ctx=pad.getContext('2d'),squiggles=[
'M310 410 C116 176 593 120 497 360 S636 575 737 313',
'M260 282 Q406 606 521 268 T780 415',
'M402 204 C760 450 373 604 316 402 S634 267 681 483',
'M256 356 L380 216 L432 436 Q519 210 741 440',
'M239 436 Q352 120 492 393 Q654 616 677 238',
'M350 484 C668 687 810 158 473 201 Q259 223 423 364 Q547 438 539 317']
let state={index:0,lines:[]},colour=B,active=null,previous=[]
try{state=JSON.parse(localStorage.getItem('dungarees-v1'))||state}catch{}
function persist(){try{localStorage.setItem('dungarees-v1',JSON.stringify(state))}catch{$('#storage').textContent='Browser storage unavailable. Save your picture before leaving.'}}
for(const [name,value] of Object.entries({Blue:B,Red:R,Yellow:Y,Green:G,Purple:P,Black:K})){
const l=document.createElement('label');l.style.setProperty('--c',value)
l.innerHTML='<input type="radio" name="colour" aria-label="'+name+'">'
l.firstChild.checked=value===colour;l.onchange=()=>colour=value;$('#colours').append(l)
}
ctx.lineJoin=ctx.lineCap='round'
function segment(a,b,col){ctx.strokeStyle=col;ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()}
function render(){
ctx.fillStyle='#fffef9';ctx.fillRect(0,0,1000,740);ctx.strokeStyle=K;ctx.lineWidth=9;ctx.stroke(new Path2D(squiggles[state.index]))
for(const {points,col} of state.lines)points.forEach((p,i)=>segment(points[i-1]||p,p,col))
$('#undo').disabled=!state.lines.length&&!previous.length
}
function add(p){if(!active){active={points:[],col:colour};state.lines.push(active)}
segment(active.points.at(-1)||p,p,active.col);active.points.push(p);$('#undo').disabled=false}
function finish(){active=null;persist()}
pad.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;finish();pad.setPointerCapture(e.pointerId);pad.onpointermove(e)}
pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))add([Math.round(e.offsetX*1000/pad.clientWidth),Math.round(e.offsetY*740/pad.clientHeight)])}
pad.onlostpointercapture=finish
let x=500,y=370
pad.onkeydown=e=>{
const moves={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}
if(e.key===' '){e.preventDefault();if(!e.repeat)active?finish():add([x,y])}
else if(moves[e.key]){e.preventDefault();let [dx,dy]=moves[e.key];x=Math.max(0,Math.min(1000,x+dx*10));y=Math.max(0,Math.min(740,y+dy*10));if(active)add([x,y])}else return
const mark=$('.sheet i');mark.hidden=false;mark.style.left=x/10+'%';mark.style.top=y/7.4+'%';mark.style.background=active?colour:'transparent'
}
pad.onblur=()=>{$('.sheet i').hidden=true;finish()}
$('#undo').onclick=()=>{if(state.lines.length)state.lines.pop();else if(previous.length)state=previous.pop();render();persist()}
$('#next').onclick=()=>{previous.push(state);if(previous.length>12)previous.shift();state={index:(state.index+1)%squiggles.length,lines:[]};render();persist();news('A fresh line. Undo brings the last one back.')}
function download(url,file){const a=document.createElement('a');a.href=url;a.download=file;a.click()}
$('#save').onclick=()=>download(pad.toDataURL(),'my-dungarees-drawing.png')
render()
const now=new Date(),sat=new Date(now)
sat.setDate(now.getDate()+(6-now.getDay()|| (now.getHours()>=12?7:0)))
const date=[sat.getFullYear(),String(sat.getMonth()+1).padStart(2,'0'),String(sat.getDate()).padStart(2,'0')].join('')
$('#calendar').textContent='Add '+sat.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})+' to calendar'
$('#calendar').onclick=()=>{
const event=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Dungarees//Saturday//EN','BEGIN:VEVENT','UID:'+date+'@dungarees.club','DTSTAMP:'+now.toISOString().replace(/[-:]/g,'').slice(0,15)+'Z','DTSTART;TZID=Europe/London:'+date+'T100000','DTEND;TZID=Europe/London:'+date+'T120000','SUMMARY:Dungarees drawing club','LOCATION:The Garden Room\\, 14 Fern Lane\\, Bristol BS3 1AA','DESCRIPTION:£8 or £4 at the door. All materials provided.','END:VEVENT','END:VCALENDAR',''].join('\r\n')
download('data:text/calendar;charset=utf-8,'+encodeURIComponent(event),'dungarees.ics')
}
