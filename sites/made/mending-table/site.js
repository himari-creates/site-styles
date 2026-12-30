// Pencil studies in local coordinates. Lift the graphite under each new part.
const studies = {};
function illustrate(canvas,id){
 const [W,H,draw]=studies[id];
 Pencil.draw(canvas,(s,w,h)=>{
 const k=Math.min(w/W,h/H), X=x=>(w-W*k)/2+x*k,Y=y=>h-H*k+y*k;
 const points=a=>a.map(([x,y])=>[X(x),Y(y)]);
 const pen=(b=1.5,ink='hb')=>({w:b*Math.pow(k,.52),ink,amp:.68*k,over:1.5*k});
 function line(x,y,u,v,b,i){s.line(X(x),Y(y),X(u),Y(v),pen(b,i))}
 function curve(a,b,i){s.curve(points(a),pen(b,i))}
 function hatch(a,g=3,angle=-.95,b=1,i='hb'){s.hatch(points(a),angle,Math.max(1,g*k),{...pen(b,i),jitter:k})}
 function shape(a,g=0,b=1.5,r=false,angle=-.95){
 let p=points(a),q=r?Pencil.spline(p,true):p;s.lift(q);
 if(g)s.hatch(q,angle,Math.max(1,g*k),{...pen(1.2),jitter:k});
 if(r)s.curve(p,{...pen(b),closed:true});else s.poly(p,pen(b))
 }
 function oval(x,y,u,v,g=0,b=1.5,t=0){
 const a=Array.from({length:32},(_,j)=>{let z=j*Math.PI/16,A=u*Math.cos(z),B=v*Math.sin(z);return [x+A*Math.cos(t)-B*Math.sin(t),y+A*Math.sin(t)+B*Math.cos(t)]});
 shape(a,g,b,true)}
 function bar(x,y,u,v,d,g=3){let z=Math.atan2(v-y,u-x),a=Math.sin(z)*d/2,c=Math.cos(z)*d/2;shape([[x+a,y-c],[u+a,v-c],[u-a,v+c],[x-a,y+c]],g,1.35)}
 function shadow(x,y,u,v){for(let j=0;j<3;j++){let a=Array.from({length:26},(_,n)=>[x+Math.cos(n*.242)*u*(1-j*.18)+s.j(6),y+Math.sin(n*.242)*v*(1-j*.25)+s.j(2)]);hatch(a,2.5,j===1?-.32:.12,1+j*.22,j?'hb':'faint')}}
 draw({line,curve,hatch,shape,oval,bar,shadow});
 },850,17)
}
studies.lamps=[320,410,({line:L,curve:C,hatch:H,shape:P,oval:E,bar:B,shadow:S})=>{
 S(146,381,128,17);
 for(let j=0;j<2;j++)C([[119,368+j*4],[52,351+j*4],[14,364+j*4],[27,382+j*4],[78,388+j*4],[169,372+j*4],[229,367+j*4],[259,380+j*4]],2)
 B(253,379,273,385,14,2);B(273,382,285,386,3);B(271,389,283,393,3);
 E(131,371,81,18,1.6);P([[50,370],[56,356],[79,346],[128,341],[189,349],[211,364],[207,373],[169,381],[96,381]],3,1.7,true);
 E(131,357,72,15,5);H([[140,345],[190,348],[209,365],[195,376],[132,380],[159,366]],2,.6);
 B(122,354,122,319,25,2);E(122,353,16,5,3);
 C([[129,326],[64,243],[38,174],[54,136],[131,73],[176,53]],2)
 for(let n of [0,22]){B(112+n,324,32+n,166,10,3);B(32+n,166,155+n,53,10,3)}
 B(46,165,125,324,4,2);B(63,159,166,66,4,2);
 for(let [x,y,u,v] of [[74,215,111,275],[76,141,123,99]]){
 B(x,y,u,v,10,2);for(let j=0;j<19;j++)E(x+(u-x)*j/19,y+(v-y)*j/19,6,2,0,1, y<v?-.48:.85)}
 B(33,167,55,166,18,2);B(113,322,136,322,16,2);B(155,54,192,79,22,2);
 for(let [x,y] of [[32,166],[55,166],[113,322],[135,322],[155,54]]){E(x,y,10,10,3);E(x,y,5,5);L(x-3,y+2,x+3,y-2,2)}
 B(166,31,184,56,12,2);P([[162,55],[190,34],[218,72],[184,96]],2.5);
 P([[180,84],[210,56],[238,54],[293,70],[307,69],[291,108],[220,167],[185,178],[185,164],[177,115]],3.2,2,true);
 H([[178,89],[197,80],[202,122],[215,154],[186,175],[179,132]],2,.84,1.45);
 C([[184,159],[200,130],[263,79],[294,69]],1.7);C([[202,65],[225,62],[263,68]],3,'faint');
 E(248,126,83,26,5,2,-.72);E(248,126,77,22,7,1.2,-.72);
 H([[191,172],[206,139],[256,104],[285,89],[238,138]],2,.68);
 E(254,133,23,20,7);C([[238,144],[249,151],[263,150]],1);
 for(let i=0;i<5;i++)L(188+i*5,84-i*4,194+i*5,91-i*4,2.4,'dark')
}];
studies.toasters=[300,235,({line:L,curve:C,hatch:H,shape:P,oval:E,bar:B,shadow:S})=>{
 S(153,210,134,16);for(let x of [47,181,238])B(x,x===181?201:182,x,x===181?217:199,24,1.5)
 P([[22,175],[27,77],[45,48],[102,27],[239,43],[260,71],[266,173],[251,188],[191,210],[44,193]],2.4,2,true)
 P([[21,159],[25,76],[45,45],[178,57],[202,84],[205,185],[188,196],[42,181]],6,1.7,true)
 H([[25,79],[38,57],[54,56],[43,149],[54,180],[24,171]],2.3,.92)
 H([[152,57],[186,62],[202,86],[204,186],[182,195],[159,190],[176,156]],2.6)
 H([[201,84],[258,64],[266,172],[206,196]],3,.72)
 P([[34,59],[51,42],[97,26],[238,40],[249,50],[189,75]],5,1.4,true)
 for(let j of [0,1]){let x=53+j*25,y=53-j*11;P([[x,y],[x+16,y-7],[x+143,y+7],[x+125,y+15]],1.25,1.4);L(x,y+4,x+125,y+19,1.2)}
 C([[22,163],[35,174],[185,189],[206,185],[264,163]],2);C([[41,80],[49,69],[165,82]],1,'faint');
 for(let i=0;i<3;i++)L(58+i*9,132,93+i*9,86,2,'faint');
 B(234,80,235,136,7,1.4);B(234,94,268,100,7);P([[255,95],[278,90],[285,98],[282,105],[256,110]],2,1.6,true);
 E(236,157,17,20,3);E(243,157,14,17,5);L(243,156,249,143,3,'dark');
 for(let i=0;i<8;i++)L(84+i*8,155+i*.85,84+i*8,163+i*.85,2);
}];
studies.radios=[320,340,({line:L,curve:C,hatch:H,shape:P,oval:E,bar:B,shadow:S})=>{
 S(164,313,145,17);B(73,151,269,17,4,4);B(73,151,176,80,7,3);E(269,17,4,4,2);
 P([[64,160],[66,98],[76,90],[239,79],[248,87],[249,141],[237,142],[236,91],[80,102],[79,161]],2.3,1.8);
 B(87,96,224,86,14,2);for(let x of [98,109,121])B(x,146,x,133,8,3);B(223,136,223,120,26,2)
 P([[26,155],[63,137],[266,123],[294,138],[297,287],[273,304],[67,322],[26,301]],2.6,2);
 H([[27,156],[67,173],[68,321],[26,300]],2,.65);
 P([[56,173],[68,161],[280,140],[294,149],[295,282],[282,299],[73,318],[56,308]],4,2,true);
 P([[66,173],[285,151],[286,286],[68,306]],6);
 P([[76,181],[276,161],[276,193],[76,211]],2);P([[81,184],[271,166],[271,188],[81,205]],0,1)
 for(let j=0;j<46;j++){let x=84+j*4;L(x,186-j*.37,x,186-j*.37+(j%5?4:10),1.2)}
 L(84,199,267,183,1);L(151,179,151,201,3);
 P([[77,218],[205,207],[205,286],[77,297]],2.6,1.5,false,.93);
 H([[78,218],[205,207],[205,286],[78,297]],3,-1,1.4);
 for(let j=0;j<12;j++)L(78,223+j*6,205,212+j*6,1.25)
 for(let y of [221,262]){E(248,y,22,20,2);E(254,y,18,18,4);E(254,y,14,14);L(254,y,261,y-12,3)}
}];
studies.chairs=[275,415,({line:L,curve:C,hatch:H,shape:P,oval:E,bar:B,shadow:S})=>{
 S(142,372,122,22);S(142,325,90,12);
 for(let [x,y,u,v] of [[120,189,110,324],[238,213,248,355],[44,222,32,373],[164,244,172,401]]){
 P([[x-11,y],[x+11,y],[u+6,v],[u-6,v]],3.4);B(x+7,y,u+4,v,4,2);E(u,v,6,2,3,1)}
 B(39,306,113,267,9);B(169,332,244,289,10);B(39,321,168,349,9);
 for(let i=0;i<2;i++){let x=120+i*118,y=195+i*20;B(x,y,x+10,y-176,17,3);B(x+6,y,x+16,y-176,5,2);E(x+10,y-176,9,5,3)}
 for(let j=0;j<5;j++){let x=142+j*18,y=194+j*3;B(x,y,x+8,y-135,8,4);C([[x-4,y-97],[x+4,y-80],[x-1,y-57]],1)}
 P([[121,24],[164,23],[217,32],[256,43],[254,84],[215,71],[162,62],[120,64]],4,1.7);
 C([[124,32],[167,30],[204,35],[252,49]],1);C([[121,57],[162,54],[220,64],[254,76]],2);
 C([[140,39],[186,41],[211,53],[175,46],[143,45]],1,'faint');
 P([[30,208],[112,175],[248,196],[249,220],[162,263],[31,237]],2.4,2)
 P([[29,209],[105,171],[138,174],[248,193],[245,205],[164,245],[137,244],[32,222]],4.8,1.8,true);
 H([[163,245],[250,201],[249,220],[162,264]],2,.65);
 for(let j=0;j<4;j++)C([[46+j*27,213+j*5],[77+j*27,201+j*5],[116+j*27,183+j*5]],1,'faint');
 for(let x of [49,146])E(x,232+(x-49)*.19,3,3,2,1)
}];
studies.zips=[210,245,({line:L,curve:C,hatch:H,shape:P,oval:E,bar:B,shadow:S})=>{
 S(107,220,90,13);
 for(let sign of [-1,1]){
 let path=(i,off)=>[126-i*1.65+sign*(off+Math.max(0,12-i)**2*.36),27+i*5];
 let a=Array.from({length:39},(_,i)=>path(i,5)),b=a.map((_,i)=>path(i,31));
 P([...a,...b.reverse()],3,1.1,false,sign*.85);C(a,2);
 for(let i=0;i<38;i++){
 let [x,y]=path(i,5),[u,v]=path(i+1,5);B(x,y,x-sign*6,y+1,3,0);
 if(i%2===0)L(...path(i,23),...path(i+1,23),1.5,'dark')
 }}
 P([[94,70],[132,79],[120,109],[93,103]],2,2,true);E(112,87,7,10,3);
 P([[106,83],[118,88],[107,142],[83,135]],3,1.7,true);P([[105,103],[110,105],[102,131],[91,128]],0,1.2);
 B(54,212,73,218,9,2)
}];
studies.book=[88,80,({line:L,shape:P,bar:B,oval:E})=>{
 P([[14,16],[65,6],[76,61],[25,74]],3,1.5);P([[12,12],[63,3],[72,56],[23,68]],0);
 for(let i=0;i<6;i++)E(15+i*1.7,18+i*8,6,2,0,1,-.4);
 for(let i=0;i<4;i++)L(28+i*1.4,28+i*6,57+i*1.4,22+i*6,1.3)
}];
studies.wood=[1400,120,({line:L,curve:C,hatch:H})=>{
 for(let y of [15,22,80,86])for(let x=0;x<1400;x+=230)L(x,y,x+237,y,1.5,'hb');
 H([[0,81],[1400,81],[1400,90],[0,90]],3,-.7,1.2);
 for(let j=0;j<69;j++){let x=(j*171)%1400,y=27+j*19%49;C([[x,y],[x+44,y-2],[x+72,y+1],[x+133,y]],.95,'faint')}
 for(let x of [78,396,1000,1334])for(let i of [1,2,3])C([[x-27*i,54],[x-6,54-i*4],[x+12,54],[x-8,54+i*3],[x-27*i,54]],1,'faint')
}];
const guides={
 lamps:['Lamps','Does the light flicker when you move the switch? We check the bulb, holder, switch and cable to find where the connection fails.','Bring the bulb and any separate adapter. Leave the lamp unplugged if the cable is damaged.','A green reading lamp','A loose contact inside the rocker switch made the light flicker. A replacement switch gave it a steady light.'],
 toasters:['Toasters','We check for crumbs around the lever, then look at the latch, spring and heating elements. A broken element may need a part we can’t get.','Empty the crumb tray and bring the toaster cold, with the tray back in place.','A stubborn lever','The lever sprang straight back up. We cleared a packed layer of crumbs from the catch and tested both slots.'],
 zips:['Zips','If the teeth split behind the pull, we check how the slider fits. We can often fit a new slider or stop. Missing teeth usually mean replacing the whole zip.','Bring the clean garment or bag and any pieces that came off.','A school backpack','The bag kept opening behind the slider. We matched a spare to the teeth and stitched a stop across the end.'],
 radios:['Radios','We check the battery contacts, aerial and speaker, then listen for changes as we turn the volume knob. We can look at portable radios. Leave valve sets at home.','Bring the power adapter or fresh batteries, and tell us when the sound cuts out.','A crackling kitchen radio','The sound disappeared whenever the volume changed. Cleaning the control cleared the crackle.'],
 chairs:['Chairs','We look for loose joints, missing screws and splits in the wood. We can tighten fittings and glue loose joints. A cracked supporting leg may need a carpenter.','Bring any loose screws or pieces of wood. Make sure you can carry the chair into the library.','A wobbly dining chair','An old glue joint had opened at the side rail. We cleaned and reglued it, then left it clamped overnight.']
};
const main=document.querySelector('main'),keys=Object.keys(guides),nameOf=id=>guides[id][0],art=id=>'<canvas class="k-draw" aria-hidden="true" data-art="'+id+'"></canvas>';
const link=id=>'<a data-object class="study '+id+'" href="#'+id+'">'+art(id)+'<span>'+nameOf(id)+'</span></a>';
const bring=(id='')=>'<a class="k-button bring" href="#bring'+(id?'/'+id:'')+'">Bring an item</a>';
const home='<a class="k-home" href="#">Back to The Mending Table</a>';
function sunday(){
 let now=new Date(),d=new Date(now.getFullYear(),now.getMonth(),1);
 function first(){d.setDate(1+(7-d.getDay())%7)}
 first();if(now.getDate()>d.getDate()){d.setMonth(d.getMonth()+1,1);first()}
 return d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})
}
const demo=location.protocol==='file:' || location.pathname.includes('/sites/made/');
function intake(id){
 return '<form class="k-stack" novalidate><p>For '+sunday()+' at the library. This helps us prepare tools and parts.</p><fieldset class="k-choice"><legend>What are you bringing?</legend><div>'+[...keys,'other'].map((key,i)=>'<label><input type="radio" name="item" value="'+key+'" '+(key===id?'checked':'')+'>'+['Lamp','Toaster','Zip','Radio','Chair','Other'][i]+'</label>').join('')+'</div></fieldset><label class="k-field">Your first name<input name="name" autocomplete="given-name" maxlength="60" required></label><label class="k-field">What’s gone wrong?<textarea name="fault" rows="3" maxlength="1200" required placeholder="Tell us about the item and what happens when you use it."></textarea></label><button class="k-button">Send to the café</button></form>'
}
async function send(e){
 e.preventDefault();let form=e.target,button=form.querySelector('button'),data=Object.fromEntries(new FormData(form));
 if(demo){
   if(!data.item || !data.fault.trim())return notice('Choose an item and describe the problem.');
   return notice('Repair note for '+sunday()+' — '+data.item+'. '+data.fault.trim()+' This is a preview. Nothing was sent.');
 }
 if(!data.item||!data.name.trim()||!data.fault.trim())return notice('Choose an item and fill in your first name and the problem.');
 button.disabled=true;
 try{
 let r=await fetch('/api/items',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,date:sunday()})});
 if(r.status!==201)throw Error();
 if(form.isConnected){form.replaceWith(Object.assign(document.createElement('p'),{textContent:'Thanks, '+data.name.trim()+'. We’ve received your note for '+sunday()+'. Bring your item to the library and give us your first name.'}));news('Item sent to the café.')}
 }catch{notice('Your note hasn’t been sent. Please try again when the café server is available.');button.disabled=false}
}
document.fonts.load('900 100px "Londrina Solid"').then(()=>routes(hash=>{
 let [page,id]=hash.split('/'),guide=keys.includes(page)&&guides[page],title='The Mending Table',content='';
 if(guide){
 title=guide[0];content='<section class="detail"><div>'+art(page)+'</div><div class="k-stack"><h2 class="k-title">How we can help</h2><p>'+guide[1]+'</p><h2 class="k-title">What to bring</h2><p>'+guide[2]+'</p>'+bring(page)+'</div></section>'
 }else if(page==='past'){
 title='Past repairs';content='<p class="k-lead">Examples of repairs at the table. Pick a drawing to see how we can help with yours.</p><section class="log">'+keys.map(k=>'<article>'+link(k)+'<div><h2 class="k-title">'+guides[k][3]+'</h2><p>'+guides[k][4]+'</p></div></article>').join('')+'</section>'
 }else if(page==='bring'){
 title='Bring an item';content=intake(id)
 }
 main.className=content?'inside '+(guide?'guide':page):'desk';
 main.innerHTML=content?home+'<h1 class="k-title" data-size="96" data-still>'+title+'</h1>'+content:
 '<header><div><h1 class="k-title" data-still>The Mending Table</h1><p>A repair café at the library on the first Sunday of every month.</p></div><nav><a data-object class="book" href="#past">'+art('book')+'Past repairs</a>'+bring()+'</nav></header><section class="bench"><div class="instruction"><h2 class="k-title">What can we fix?</h2><p>Pick an item to see how we can help.</p></div>'+keys.map(link).join('')+art('wood')+'</section>';
 const heading=main.querySelector("h1"),ctx=document.createElement("canvas").getContext("2d");ctx.font='900 100px "Londrina Solid"';heading.dataset.size=Math.min(content?96:160,(heading.clientWidth-24)*100/ctx.measureText(title).width);
 heading.style.minHeight=(Number(heading.dataset.size)*.98)+"px";
 if(page==="past") main.insertAdjacentHTML("beforeend",home);
 main.querySelectorAll('[data-art]').forEach(c=>illustrate(c,c.dataset.art));
 const form=main.querySelector('form');
 if(form && demo){
   form.querySelector('p').textContent='Try writing a repair note. This demo keeps it on this page.';
   form.elements.name.closest('label').remove();
   form.querySelector('button').textContent='Preview note';
 }
 form?.addEventListener('submit',send);
 return {title:content?title+' | The Mending Table':title,focus:main.querySelector('h1')}
}));
