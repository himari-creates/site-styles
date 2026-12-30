// Sight lines, book positions, and shelf anchors for each interior.
const rooms=[
 // width of exposed room, book inset from top, lean, shelf centre and height
 [49,2,-1.1,496,633],
 [54,9,1.65,598,576],
 [43,14,1.1,519,195],
 [48,0,-.55,608,626],
 [55,6,-1.45,177,467],
 [45,4,1.95,581,372],
 [51,12,-.8,549,781],
 [50,5,.85,197,467],
 [56,17,-1.8,591,653]
]
const wood='url(#grain)',shade='url(#hatch)',red='#ba3722',sea='#264e66',cream='#fff3d6'
function box(x,y,w,h,f=wood,r=0){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`}
function cut(d,f='none',sw=3){return `<path d="${d}" fill="${f}" stroke-width="${sw}"/>`}
function place(x,y,art,s=1,a=0){return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${art}</g>`}
function oval(x,y,r,h,f){return `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${f}"/>`}
function pane(i,x,y,w,h,r=0,bars=true){
 const dark=i>=7,ice=i===6
 let ridges=repeat(3,k=>{
  let points=repeat(125,j=>`${j*5},${(ice?70:120)+k*76+89*n(j/30,i+k)+48*n(j/7,i+k)+16*n(j/2,i+k)} `)
  return `<polygon points="0,453 ${points} 620,453" fill="${ice&&k%2?'#a0c0cd':cream}"/>`+repeat(16,j=>`<polyline fill="none" stroke-width=".85" transform="translate(0 ${4+j*5})" points="${points}"/>`)
 })
 const firs=repeat(26,j=>place(j*25,420,cut('M0 0V-150','none',4)+repeat(14,k=>cut(`M-${k*2} ${k*9-128}l${k*2} -13l${k*2} 13`,'none',1.5)),.5+n(j,i)))
 return place(x,y,box(-23,-23,w+46,h+46,wood,r+17)+box(-10,-10,w+20,h+20,shade,r+6)+
 `<clipPath id="pane"><rect width="${w}" height="${h}" rx="${r}"/></clipPath><g clip-path="url(#pane)" stroke="#234961"><g transform="scale(${w/600} ${h/400})">`+
 box(0,0,600,400,dark?'#19344a':'#e4e9dd')+
 (dark?repeat(110,j=>oval(n(2,j)*610,n(3,j)*250,2,2,cream)):repeat(35,j=>cut('M0 '+j*8+'h600','none',.45)))+
 oval(i===8?164:410,97,Math.min(52,78*h/w),Math.min(52,52*w/(1.5*h)),dark?cream:'#da4623')+ridges+(i<4?firs:'')+'</g>'+
 (bars?cut(`M0 ${h*.48}H${w}M${w/2} 0V${h}`,'none',14):'')+
 (ice?frost(w,h):'')+'</g>'+box(-36,h+15,w+72,24))
}
function frost(w,h){
 return `<mask id="wiped">${box(0,0,w,h,'white')}<g id="wipes" fill="black" stroke="black"/></mask>
 <g id="frost" mask="url(#wiped)" stroke="#f8fcfc"><rect width="${w}" height="${h}" fill="#a6cbdc" opacity=".69"/>${repeat(115,j=>place(n(1,j)*w,n(2,j)*h,repeat(6,k=>place(0,0,cut('M0 0V-43M-10 -37L0 -26L10 -37M-6 -23L0 -17L6 -23','none',1.5),1,k*60)),.2+n(3,j)*1.3,j*34))}</g>`
}
function station(){
 const clock=oval(0,0,139,139,red)+oval(0,0,128,128,wood)+oval(0,0,119,119,cream)+repeat(60,j=>place(0,0,cut('M0 -112v'+(j%5?8:22),'none',j%5?1.6:6),1,j*6))+cut('M-54 -40L0 0L41 -86','none',8)+oval(0,0,10,10,red)
 let coat=cut('M-28 0L-110 39L-161 292L-108 306L-64 147L-94 384Q-22 410 83 386L64 145L119 284L159 268L106 41L25 0Z',sea)+cut('M-30 0L-48 65L-18 76L-38 90L4 168L48 63L21 0ZM-76 245L-18 256L-27 316L-82 309ZM19 252L72 241L82 300L26 313Z','#588098')+repeat(5,j=>oval(2,185+j*42,5,5,cream))
 return pane(0,30,121,319,371,0,false)+place(560,267,clock)+box(-32,487,390,40)+place(177,512,coat,.96,-5)+cut('M74 504Q167 473 242 525L215 766L167 756L173 538L97 576Z',red)+repeat(5,j=>cut(`M169 ${702+j*10}l48 9`,cream,2))+place(543,812,box(-160,-46,358,89,'#9f5733',17)+box(-108,-46,29,89,shade)+box(95,-46,29,89,shade)+cut('M-41 -47V-70H45V-47','none',10)+place(-41,-19,box(0,0,72,38,cream),1,-13))
}
function bunks(){
 const bunk=k=>place(-47,307+k*383,box(0,-60,548,73,cream,27)+cut('M67 -55Q15 -155 198 -115Q255 -111 260 -61Z',cream)+cut('M206 -55Q231 -91 293 -86L544 -86V78H209Z',k?sea:red)+repeat(12,j=>cut('M'+(219+j*28)+' -73v145','none',1.4))+repeat(4,j=>`<path d="M211 ${28+j*10}H544" stroke="#fae4b6" stroke-width="5"/>`)+box(0,47,572,44)+box(0,90,562,17,shade))
 return box(-50,63,571,755,shade)+pane(1,530,104,284,299,0,false)+bunk(0)+bunk(1)+box(42,53,37,782)+box(457,56,43,774)+place(293,876,repeat(7,j=>box(6,-65-j*90,145,21))+box(0,-671,24,692)+box(145,-671,24,692),1,11)+place(591,821,oval(0,0,91,26,shade)+box(-83,-91,166,90,red,18)+oval(0,-90,83,22,cream)+oval(0,-97,45,11,red))
}
function fire(){
 return cut('M-135 0Q-173 -66 -90 -136Q-96 -74 -47 -67Q-60 -122 10 -220Q4 -147 48 -111L69 -66L102 -160Q167 -86 135 0Z','#dd391d')+cut('M-76 0L-49 -67L-20 -27L16 -119L55 -23L88 -58L69 0Z','#ffcf69')
}
function hearth(){
 const copper=cut('M-122 -40L-210 -129L-244 -129L-146 37Q-124 95 35 84Q151 81 156 28L122 -64Q39 -104 -122 -40Z','#c9542d')+oval(4,-64,120,24,'#df8951')+oval(4,-73,89,21,wood)+oval(4,-108,20,16,red)+cut('M-113 -30Q-121 -264 9 -251Q150 -237 125 -33','none',13)+repeat(12,j=>cut(`M${70+j*5} -37q37 78 4 101`,'none',1.6))+cut('M-85 -23Q-109 14 -77 47','none',10)
 return cut('M-50 767V418Q334 55 786 404V776Z','#483427',9)+cut('M-35 777V424Q334 55 772 413V776Z',shade)+repeat(18,j=>place(368,491,box(-35,-395,71,135,'#d7b689')+box(-35,-287,71,27,shade)+cut('M-26 -380h47M-28 -372h42M-21 -309h52','none',1),1,j*9-78))+box(-30,744,919,77)+box(-30,812,903,22,shade)+place(393,737,fire(),1.1)+repeat(9,j=>oval(407,266+j*17,7,16,wood))+place(395,535,copper,1.04)+repeat(3,j=>place(236+j*135,736,box(-68,-16,146,32,wood,12),1,j*19-17))
}
function fold(){
 const curls=repeat(21,j=>place(0,0,oval(0,-121,34,35,cream),1,j*360/21))
 const eye=oval(0,0,17,13,cream)+oval(1,0,10,10,'#301f19')+oval(4,-5,3,3,cream)
 let sheep=oval(0,148,181,184,cream)+curls+oval(0,0,125,129,cream)+cut('M-67 -66Q-201 -161 -196 -86Q-167 -30 -80 -36M68 -66Q202 -161 196 -86Q167 -30 80 -36','#4d392e')+cut('M-86 -58Q-85 -124 10 -114Q120 -104 74 5L51 113Q0 181 -53 104Z','#624338')+repeat(9,j=>oval(-85+j*21,-94+sin(j*4)*10,23,23,cream))+place(-47,-26,eye)+place(44,-26,eye)+oval(-21,81,9,6,'#241a14')+oval(21,81,9,6,'#241a14')+cut('M0 89V108M-22 106Q0 116 22 106','none',4)+place(165,-64,box(-15,0,33,47,'#e5ae4c',7),1,18)
 return pane(3,7,95,452,665,0,false)+place(242,394,sheep,1,-9)+box(-30,555,492,300)+box(-37,544,509,40)+cut('M-24 795L436 577L436 625L0 845Z',wood)+box(400,619,87,26,shade)+oval(463,633,24,24,red)
}
function quarry(){
 const crystal=(x,y,k,a)=>place(x,y,cut('M0 0L-38 -126L-13 -203L33 -159L51 -19Z','#aac6cf')+cut('M0 0L-5 -141L-13 -203L33 -159L51 -19Z',cream)+cut('M-38 -126L-5 -141L33 -159L21 -11Z',shade),k,a)
 const rock=cut('M-170 0L-108 -122L52 -154L167 -83L147 40L-53 63Z','#a47059')+cut('M-170 0L-57 -55L167 -83L147 40L-53 63Z',shade)+repeat(22,j=>cut(`M-164 ${j*2}L-53 ${j*2-46}L156 ${j*2-73}`,'none',1))
 return pane(4,376,64,332,361,155,false)+cut('M-130 766L56 520L692 513L1030 765Z',wood)+box(-230,754,1340,67)+box(67,821,74,145)+box(632,821,63,159)+place(225,665,rock,1.07)+repeat(7,j=>crystal(548+sin(j)*35,678,.64+.5*n(j,9),j*17-49))+place(599,692,rock,.48)+place(226,756,box(0,-14,315,24,'#a04c2c',8)+cut('M0 -75H46V-24L25 88L0 59Z',sea),.9,-13)+place(88,622,oval(0,0,51,51,'#fff8dcba')+oval(0,0,43,43,'none')+box(-11,51,22,114,red),1,-37)
}
function iron(){
 return pane(5,462,69,336,140,0,false)+box(167,-100,127,536,'#554437')+box(223,-41,61,490,shade)+repeat(3,j=>box(156,j*176+10,149,27,'#a98563'))+
 box(65,717,54,134,sea)+box(405,717,54,134,sea)+box(29,410,453,366,'#425062',20)+box(16,403,481,37,wood)+box(12,758,490,36,wood)+box(63,463,377,229,'#cd9d65',50)+box(81,481,341,194,'#34231e',32)+
 '<g class="blaze">'+place(255,668,fire(),.83)+'</g>'+repeat(7,j=>box(124+j*42,486,9,181,'#503628'))+repeat(14,j=>oval(85+j*26,725,6,6,cream))+place(338,336,box(-65,-16,132,79,red,23)+oval(0,-16,69,14,cream)+oval(0,-39,16,11,sea)+box(61,-13,85,12,wood))+
 repeat(12,j=>place(559+j%3*82+(j%2)*11,816-floor(j/3)*74,oval(0,0,46,45,wood)+oval(0,0,33,32,'none')+oval(0,0,24,22,'none')+cut('M4 6L-11 -27L2 -42')))
}
function glacier(){
 const axe=place(15,956,box(0,-488,32,510,wood)+cut('M-112 -458L-62 -511H142L156 -478L92 -487L16 -467Z',sea)+repeat(10,j=>box(0,-90+j*9,32,8,red)),1,24)
 return pane(6,40,90,717,523,0,false)+box(-170,650,1180,37)+axe+place(249,866,box(-80,-70,175,108,red,28)+box(-61,-88,119,40,cream,12)+box(-81,-43,178,15,shade)+box(-15,-54,30,33,wood),.94,7)
}
function supper(){
 const mug=(x,y,k,c)=>place(x,y,oval(46,2,52,46,c)+oval(54,2,28,26,wood)+box(-64,-57,123,128,c,23)+oval(-3,-54,64,21,cream)+oval(-3,-51,52,13,'#67422d')+cut('M-63 33Q-7 59 59 34')+repeat(2,j=>cut(`M${j*33-21} -85q-19 -18 -1 -46t-6 -54`,'none',2)),k)
 return pane(7,297,53,609,392,159,false)+cut('M-95 807L44 766L137 963H18Z',wood)+oval(422,735,512,195,shade)+oval(422,696,526,199,wood)+cut('M139 524L268 501L655 879L455 896Z',red)+repeat(12,j=>cut(`M${146+j*10} ${525-j*2}l${323+5*j} 365`,'none',1.2))+mug(576,573,.69,red)+mug(203,662,1,cream)+mug(525,769,1.25,'#568299')+place(242,151,cut('M0 -174V-50','none',8)+cut('M-133 61L-35 -52H35L133 61Z',red)+oval(0,61,133,23,cream)+oval(0,72,26,27,'#ffdd87'))
}
function observatory(){
 const scope=repeat(3,j=>place(0,0,box(-13,0,26,407,wood)+box(-14,196,28,84,shade)+box(-20,383,40,23,sea),1,j*27-27))+oval(0,0,43,43,red)+box(-13,-123,26,132,wood)+place(0,-125,box(-282,-16,105,32,shade)+box(-221,-30,193,60,'#b79867')+box(-115,-51,392,102,sea)+box(-80,-47,355,26,'#5a8192')+repeat(4,j=>box(-111+j*126,-55,21,110,wood))+box(238,-70,66,140,red)+oval(302,0,18,70,'#bad6db')+oval(301,0,10,54,sea)+box(-292,-25,32,50,red),1,-27)
 return pane(8,-42,7,902,556,210,false)+place(314,515,scope)+place(49,745,box(-50,0,165,130,red,12)+box(-50,32,165,23,wood)+box(10,22,37,47,shade))+
 `<g class="eyepiece">${oval(330,352,276,276,wood)}${oval(330,352,262,262,'#132e46')}${repeat(154,j=>place(330,352,oval(0,Math.sqrt(n(8,j))*242,1+j%3,1+j%3,cream),1,j*97))}${oval(338,348,152,152,cream)}${repeat(24,j=>place(338,348,oval(0,Math.sqrt(n(8,j))*125,5+j%15,5+j%15,shade),1,j*104))}</g>`
}
function cabin(i){
 const [,,,x,y]=rooms[i],stone=[2,3,4].includes(i),top=i>5
 const art=[station,bunks,hearth,fold,quarry,iron,glacier,supper,observatory][i]()
 return `<svg class="cabin" viewBox="0 0 800 950" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" fill="#f4e4bc" stroke="#422818" stroke-width="2.5" stroke-linejoin="round" aria-hidden="true">
 <defs><pattern id="grain" patternUnits="userSpaceOnUse" width="278" height="68"><path fill="${top?'#b69678':'#daba8d'}" d="M0 0H278V68H0Z"/><path stroke-width=".85" fill="none" d="M0 4H278M0 63H278M0 57H278M0 15Q62 24 92 15T278 15M0 41Q66 26 90 35T278 41M0 45Q95 39 155 45T278 45M0 11H95M104 10H278"/><ellipse cx="112" cy="23" rx="22" ry="6" fill="none"/><ellipse cx="112" cy="23" rx="10" ry="3" fill="#7d5232"/></pattern>
 <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M-1 1L1 -1M0 6L6 0M5 7L7 5" stroke-width="1.3"/></pattern>
 <pattern id="brick" width="213" height="124" patternUnits="userSpaceOnUse"><rect width="213" height="124" fill="#e5cfac"/><path d="M0 62H213M127 0V62M35 62V124"/><path fill="url(#hatch)" d="M0 46H213V62H0ZM0 111H213V124H0Z"/><path d="M14 8H100M53 68H164M4 95H27M162 40H191" stroke-width="1"/></pattern></defs>
 ${box(-3000,-970,6800,2950,stone?'url(#brick)':wood)}
 ${box(-3000,-60,6800,119,shade)}${box(-3000,-14,6800,55)}
 ${box(-3000,770,6800,1170,'#e3c69e')}${repeat(85,j=>cut(`M${j*67-2400} 770l${(j-42)*58} 688`))}${cut('M-3000 812h6800M-3000 887h6800M-3000 1011h6800')}
 ${art}
 ${box(x-147,y,294,22)}${cut(`M${x-113} ${y+22}v58l58 -58ZM${x+113} ${y+22}v58l-58 -58Z`,shade)}
 </svg>`
}
function roomDetails(i){
 el('status').textContent=''
 let [width,inset,angle,x,y]=rooms[i]
 room.className='hut'+i+(i%2?' mirror':'')
 room.style.cssText=`--width:${width}%;--inset:${inset}vh;--lean:${angle}deg;--shelf:${100*y/950}%;--axis:${x/8}%`
}
function localAction(i){
 const ledger=$('.ledger')
 const fit=new ResizeObserver(([entry])=>{
  const limit=Math.atan(.037*innerWidth/entry.target.offsetHeight)*180/Math.PI
  const lean=rooms[i][2]
  ledger.style.setProperty('--lean',Math.sign(lean)*Math.min(Math.abs(lean),limit)+'deg')
 })
 fit.observe(ledger)
 if(![5,6,8].includes(i))return
 const scene=$('.scene'),b=document.createElement('button')
 b.className='local'
 const label=i===5?'Feed the stove':i===6?'Wipe the frost':'Look through'
 b.innerHTML='<span>'+label+'</span>'
 scene.append(b)
 if(i===5)b.onclick=()=>{
  scene.classList.remove('fed');void scene.offsetWidth;scene.classList.add('fed')
  toast('A dry log. The soup is moving again.')
 }
 if(i===8)b.onclick=()=>{
  const on=scene.classList.toggle('looking');b.firstChild.textContent=on?'Step away':label;b.setAttribute('aria-pressed',on)
 }
 if(i===6){
  let last,dragged=false
  function wipe(e){
   let p=new DOMPoint(e.clientX,e.clientY).matrixTransform(el('wipes').getScreenCTM().inverse())
   if(last&&Math.hypot(p.x-last.x,p.y-last.y)<5)return
   if(last)dragged=true
   let mark=document.createElementNS('http://www.w3.org/2000/svg','path')
   mark.setAttribute('d',`M${last?.x??p.x} ${last?.y??p.y}L${p.x} ${p.y}`)
   mark.setAttribute('stroke-linecap','round');mark.setAttribute('stroke-width','124')
   el('wipes').append(mark);last=p
  }
  b.onpointerdown=e=>{last=null;dragged=false;b.setPointerCapture(e.pointerId);wipe(e)}
  b.onpointermove=e=>{if(b.hasPointerCapture(e.pointerId))wipe(e)}
  b.onclick=e=>{
   if(dragged&&e.detail)return
   el('wipes').replaceChildren()
   b.firstChild.textContent=scene.classList.toggle('clear')?'Let it frost':label
  }
 }
}
