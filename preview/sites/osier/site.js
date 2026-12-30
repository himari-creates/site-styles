const $=s=>document.querySelector(s)
const stroke=(p,t,a,k,q=p,s=t+.12,l=1)=>({p,t,a,k,q,s,l})
Paint.scenes.lane=({r,n,asp})=>{
 const edge=v=>.07+(v-.65)*.72+.05*Math.sin(v*30)
 return {
 base(u,v,x){
 const f=n(x*4,7*v),a=r()-.5,h=.59+.055*n(x*4,4)
 if(v<h-.11*n(12*x,3))return stroke(f>.58?2:0,f>.58?.96:.72+.32*v,a*.48,1.15,0,.93,1.35)
 if(v<h)return stroke(1,.34+f*.42,a*2,1,0,.62)
 if(v>.65&&Math.abs(u-.49-.06*Math.sin(v*19))<edge(v))return stroke(f>.69?2:0,.45+f*.4,a*.16,1,r()<.22?1:0,.66,1.55)
 return stroke(f>.46?2:1,.24+f*.68,v>.78?1.5+a*1.6:a*.45,1,1,.62)
 },
 extras(put){
 function dab(x,y,...args){put(x,y,stroke(...args))}
 function branch(x,y,X,Y,w){
 for(let j=0;j<240;j++){let t=j/240;dab(x+(X-x)*t+w*(r()-.5),y+(Y-y)*t,1,.04+r()*.15,Math.atan2(Y-y,X-x),.62,2,.24)}
 }
 function tree(x,y,d,willow){
 branch(x,y,x-d*.07,y-d*.77,d*.11)
 for(let i=-2;i<3;i++)branch(x,y-d*.25,x+i*d*.17,y-d*(.6+r()*.22),d*.046)
 for(let i=0;i<38;i++){
 let t=r()*6.28,R=Math.sqrt(r()),X=x+Math.cos(t)*R*d*.47,Y=y-d*(.75+Math.sin(t)*R*.37)
 let tone=.2+.32*(y-Y)/d+.21*r()-.22*(X-x)/d
 for(let j=0;j<65;j++){
 let a=r()*6.28,b=Math.sqrt(r())*d*.17
 dab(X+b*Math.cos(a),Y+b*Math.sin(a),1,tone-.17*Math.sin(a),r()*2-1,.36+d*.62,r()<.48?2:1,tone+.09)
 }
 }
 if(willow){
 for(let i=0;i<200;i++){
 let X=x+(r()-.5)*d*1.22,Y=y-d*(.81+r()*.37),len=d*(.25+.56*r()),light=r()
 for(let j=0;j<45;j++){
 let t=r()
 dab(X+d*.05*Math.sin(t*3+X*8)+r()*.015,Y+t*len,light>.73?2:1,.21+light*.45+t*.13,1.53+.27*Math.cos(t*3+X*8),.43,1,.42,1.6)
 }
 }
 }else for(let i=0;i<Math.round(190*d);i++){
 let a=r()*6.28,b=Math.sqrt(r()),X=x+Math.cos(a)*b*d*.49,Y=y-d*(.74+Math.sin(a)*b*.35)
 for(let j=0;j<6;j++)dab(X+r()*.013,Y+r()*.014,3,j===5?.69:.38,r()*3,.24+d*.32,3,.54,.62)
 }
 }
 for(let i=0;i<5;i++)tree(asp*(.28-i*.066),.665+i*.042,.125+i*i*.031,false)
 tree(asp*.95,.805,.74,true)
 for(let i=0;i<1600;i++){
 let x=r(),y=.72+r()*.27
 if(Math.abs(x-.49-.06*Math.sin(y*19))<edge(y)+.02)continue
 dab(x*asp,y,1,r()*.56+.14,1.3+r()*.95,.55,2,.63)
 if(r()<.20)for(let j=0;j<6;j++)dab(x*asp+r()*.02,y-.025+r()*.018,i%3?3:2,i%3?.53:.95,r()*3,.31,2,.77,.75)
 }
 }
 }
}
for(const [i,key] of ['apple','pear','plum'].entries()){
 Paint.scenes[key]=({r,asp})=>({base:()=>stroke(1,0,0,0),extras(put){
 const d=(x,y,...args)=>put(asp/2+x,y,stroke(...args))
 for(let j=0;j<500;j++)d((r()-.4)*.76,.855+r()*.041,0,.65+r()*.3,0,.42)
 for(let j=0;j<180;j++){let t=r();d(.07*t,.34-.23*t,2,.13,-1.25,.25,1,.16)}
 for(let j=0;j<750;j++){let t=r(),w=(r()-.5)*Math.sin(t*3.14);d(.045-.36*t,.21-.08*t+.16*w,1,.45-w*.44,-.35,.32,2,.56)}
 for(let j=0;j<3900;j++){
 let a=r()*6.28,b=Math.sqrt(r()),x=Math.cos(a)*b,y=Math.sin(a)*b,
 k=i===1?.255+.091*y:i===2?.28:.341,
 t=.51-.22*x-.14*y-.15*b+.14*r(),p=[3,2,0][i]
 d(x*k,.565+y*.302+(i===0?.055*Math.cos(5*x)*Math.pow(y,4)*-1:0),p,t,1.48-x*.67,.4,i===1?1:p,t+.08)
 }
 for(let j=0;j<70;j++)d(-.15+r()*.064,.4+r()*.09,2,.88,-1.15,.23)
 }})
}
function choices(name,title,items,selected=0){
 return '<fieldset class="k-choice" aria-label="'+title+'">'+(name==='week'||name==='field'?'':'<legend>'+title+'</legend>')+'<div>'+items.map((v,i)=>'<label><input type="radio" name="'+name+'" value="'+i+'" '+(i==selected?'checked':'')+'>'+v+'</label>').join('')+'</div></fieldset>'
}
const crops=[
 ['Discovery apples','£2.50 per kg','Look for a pink blush in the first two rows.','Last few fruit by the gate.','Picking finished for the season.'],
 ['Conference pears','£3 per kg','Still growing. Leave these on the tree.','Pick firm pears in the lower field.','Plenty on the trees by the shed.'],
 ['Victoria plums','£4 per kg','A few ripe clusters along the sunny wall.','Ready across the whole south field.','Last pick along the south wall.']
]
$('#weeks').innerHTML=choices('week','Picking week',['23–29 Aug','30 Aug–5 Sep','6–12 Sep'],1)
function harvest(i){
 $('#fruit').innerHTML=crops.map(([name,price,...notes],j)=>`<article><div class="k-painting" data-scene="${['apple','pear','plum'][j]}" data-seed="${8+j}"></div><h3 class="k-title">${name}</h3><p>${notes[i]}</p><b>${(i==0&&j==1)||(i==2&&j==0)?'Closed for picking':price}</b></article>`).join('')
}
harvest(1)
$('#weeks').onchange=e=>harvest(+e.target.value)
const fields=[
 ['Orchard gate','garden','Take the grass track between the apple rows. After a quarter mile, go through the wooden gate on your right.'],
 ['Long meadow','meadow','Follow the hedge for half a mile to the stile. Cross into the riverside field and turn left.'],
 ['River bend','water','Keep the water on your right for half a mile. Look for yellow irises where the bank dips, then take the path inland.'],
 ['Willow beds','willow','Walk between the pollarded willows to the weaving shed. The gravel lane brings you back to the gate in three quarters of a mile.']
]
$('#fields').innerHTML=choices('field','Choose a field',fields.map(f=>f[0]))
function walk(i){
 $('#view').dataset.scene=fields[i][1]
 $('#view').dataset.seed=5+i
 $('#directions').textContent=fields[i][2]
}
walk(0)
$('#fields').onchange=e=>walk(+e.target.value)
const plans={
 day:{title:'Basket',options:['Berry basket','Shopping basket'],extra:['Beginner, 10 am to 1 pm, £35. Weave a round base and finish with a twisted handle.','Some experience, 10 am to 4 pm, £65. Fit a sturdy handle and weave a double border. Bring lunch.'],dates:['28 Aug','4 Sep','11 Sep'],action:'Save my workshop day'},
 season:{title:'Tree variety',options:['Discovery','Conference','Victoria'],extra:['Apple tree by the gate. Pick in late August.','Pear tree in the lower field. Pick in September.','Plum tree by the south wall. Pick in early September.'],action:'Reserve this tree'}
}
function form(id){
 const f=$('#'+id),p=plans[id],key='osier-'+id
 let saved=JSON.parse(localStorage.getItem(key)||'null')
 const tip='<p class="fine">Saved only in this browser. No booking or payment is sent to the orchard.</p>'
 if(saved){
 f.innerHTML='<h3 class="k-title">Saved for 2027</h3><p></p><p>'+p.extra[saved.kind]+'</p>'+tip+'<button type="button" class="k-button k-second">Remove reservation</button>'
 f.querySelector('p').textContent=saved.name+' · '+p.options[saved.kind]+(p.dates?', Saturday '+p.dates[saved.date]:' · £45')
 f.querySelector('button').onclick=()=>{localStorage.removeItem(key);form(id);news('Reservation removed')}
 return
 }
 f.innerHTML=choices(id,'Choose your '+p.title.toLowerCase(),p.options)+'<p aria-live="polite">'+p.extra[0]+'</p>'+(p.dates?choices('date','Saturdays in 2027',p.dates):'<b>2027 harvest season</b>')+'<label class="k-field">Your name<input required maxlength="65" name="visitor" autocomplete="name" pattern=".*\\S.*"></label>'+tip+'<button class="k-button">'+p.action+'</button>'
 f.onchange=()=>{let k=f.elements[id].value;f.querySelector('p').textContent=p.extra[k];if(id==='season')$('#treeArt').dataset.seed=3+Number(k)}
 f.onsubmit=e=>{
 e.preventDefault()
 localStorage.setItem(key,JSON.stringify({name:f.elements.visitor.value.trim(),kind:f.elements[id].value,date:f.elements.date?.value}))
 form(id);news('Reservation saved in this browser')
 }
}
form('day');form('season')
// Small still lifes should appear together when the harvest week changes.
const stillLife=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries)if(isIntersecting){
  Paint.repaint(target,'now')
  stillLife.unobserve(target)
 }
},{rootMargin:'100px'})
function revealFruit(){document.querySelectorAll('#fruit .k-painting').forEach(el=>stillLife.observe(el))}
new MutationObserver(revealFruit).observe($('#fruit'),{childList:true})
revealFruit()
