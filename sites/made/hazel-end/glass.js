const range=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const path=(d,c='none',w=3)=>`<path d="${d}" fill="${c}" stroke-width="${w}"/>`
const ball=(x,y,r,c,w=3)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke-width="${w}"/>`
const group=(x,y,s,a,body)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${body}</g>`
const greens=['#196549','#449130','#9fb937','#257c58','#698e25']
function leaf(x,y,s,a,i=0){
return group(x,y,s,a,path('M0 0Q21 -54 92 -18Q52 31 0 0Z',greens[i%5])+path('M0 0Q21 -54 92 -18Q46 -22 0 0Z',greens[(i+2)%5],2.5)+path('M23 -10L31 -25M42 -15L60 -3','none',2))}
const colors=[['#ef3022','#a40927','#ff7131'],['#ffbd20','#d97510','#ffe45c'],['#a6c632','#54882e','#e2ed69'],['#c72142','#730f2c','#fe5944'],['#dd6922','#ab4026','#ffc344'],['#b19836','#807126','#edcf66']]
function apple(x,y,s,a,i,hasLeaf=true,wide=1){
let [c,d,h]=colors[i]
return group(x,y,s,a,`<g transform="scale(${wide} 1)">`+
path('M0 -42C-39 -64 -68 -38 -62 2C-57 43 -34 69 -8 58Q0 54 10 59C35 68 61 33 64 -5C67 -44 33 -60 0 -42Z',c,4)+
path('M15 -48C57 -40 46 42 0 56Q6 57 10 59C35 68 61 33 64 -5Q65 -58 15 -48Z',d,2.8)+
path('M-59 16Q-60 -28 -18 -48C-47 -55 -72 -29 -59 16Z',h,2.4)+
path('M-44 -1Q-42 -23 -26 -25Q-22 -14 -44 -1Z','#fff5ae',1.6)+
path('M-19 -37Q0 -25 18 -38M0 -32Q-1 -57 -17 -72L-8 -77Q6 -58 4 -34Z','#85421a',3)+
(hasLeaf?leaf(-5,-59,.67,-12,0):'')+'</g>')}
function grass(x,y,s,a){
return group(x,y,s,a,path('M0 0Q-35 -12 -44 -58Q-12 -44 0 0','#648d26')+path('M0 0Q-20 -52 7 -91Q21 -50 0 0','#b4be29')+path('M0 0Q1 -47 45 -61Q32 -17 0 0','#257944'))}
function flower(x,y,s){
return group(x,y,s,0,range(5,i=>group(0,0,1,i*72,path('M0 0C-40 -36 38 -42 0 0','#fff3cf',2.5)))+ball(0,0,7,'#ffaf15'))}
function sky(i){
return range(24,j=>{
const pt=k=>[180+650*Math.cos(k*Math.PI/12),151+650*Math.sin(k*Math.PI/12)]
return path('M180 151L'+pt(j)+'L'+pt(j+1)+'Z',(i===1?['#f8a516','#ffe376','#f98520','#ffce32']:i?['#46a2cc','#91d9db','#3684b3','#70c6de']:['#1976ad','#57bcda','#315e9a','#90d6d6'])[j%4],2.6)
})}
function hills(){
return path('M0 267Q92 186 197 243Q296 177 360 212V410H0Z','#42877a')+
path('M360 226Q263 199 135 298H360Z','#99ae2b')+
path('M0 226Q103 213 360 347V418H0Z','#d6bf31')+
path('M0 270Q195 291 360 378V432H0Z','#7c9e24')+
path('M360 268Q216 261 0 402H360Z','#4f922e')+
path('M360 313Q205 311 46 416H360Z','#18684b')}
function branch(){
return path('M-10 170Q120 62 221 103L365 45L369 77L229 121Q130 89 0 205Z','#864322',5)+
leaf(160,95,1.42,202,1)+leaf(158,98,1.2,-68,3)+leaf(185,104,1.55,41,0)+leaf(280,96,1.37,101,2)+leaf(139,107,1.36,152,3)+
leaf(76,176,1.7,118,1)+leaf(271,189,1.28,-21,0)+leaf(268,230,1.4,49,1)+
apple(239,211,1.16,12,1,false)+apple(119,220,1.43,-14,0,false)+
leaf(10,340,1.26,-12,2)+leaf(104,381,1.35,204,3)+leaf(239,360,1.5,-6,2)+apple(209,320,1.26,8,3)+flower(73,336,.8)+flower(300,304,.68)}
function year(){
return ball(180,151,84,'#f68a16',4)+ball(180,151,69,'#ffcd20')+ball(180,151,54,'#fff28a')+hills()+
path('M166 277Q299 280 218 314T256 390H115Q42 352 173 321T166 277Z','#f4cc55')+
path('M177 320Q54 367 193 394','none',2)+
range(2,i=>group(i?283:70,i?303:316,i?.78:1,0,
path('M-23 10Q9 -21 -8 -68L-51 -110L-12 -86L-21 -138L4 -85L51 -124L15 -70Q-5 -18 26 10Z','#89411e',4)+
range(9,j=>ball(56*Math.sin(j*.7),-118+43*Math.cos(j*.7),35,greens[(j+1)%5]))+ball(0,-121,43,'#729323')+
path('M0 -45L-7 -109L-36 -140L-3 -115L13 -157L5 -97L49 -127L9 -85L7 -49Z','#6e361c')+
range(12,j=>ball(66*Math.cos(j*2.4)*Math.sqrt((j+1)/12),-122+58*Math.sin(j*2.4)*Math.sqrt((j+1)/12),8,j%3?'#eb3921':'#ffad22',2))))+
grass(54,392,1.2,8)+grass(312,400,1.4,-8)+flower(79,362,.63)+flower(264,367,.54)}
function basket(){
return hills()+path('M73 262C64 22 298 22 287 262L272 260C276 55 83 56 88 260Z','#c97a21',5)+
""+
apple(119,220,.72,-17,2)+apple(187,187,.76,9,0)+apple(246,218,.73,19,1)+apple(161,241,.68,-8,1)+apple(217,246,.67,17,3)+
path('M51 251Q175 278 309 251L278 356Q180 387 82 356Z','#b45f1c',5)+
range(5,i=>range(9,j=>{
let y=255+i*19,x=55+i*5.7+j*(250-i*11.4)/9,w=(250-i*11.4)/9,b=1-11.4/(250-i*11.4),v=k=>16-16*((k-180)/125)**2
return path(`M${x} ${y+v(x)}l${w} ${v(x+w)-v(x)}l${(180-x-w)*(1-b)} 19l${-w*b} ${v(x)-v(x+w)}Z`,['#d08021','#ffbd3d','#98501e','#e9a837'][(i*2+j)%4],2.4)}))+
path('M50 240Q180 270 310 240Q322 250 310 261Q180 290 50 261Q38 250 50 240Z','#ffb933',4)+
grass(36,371,1.17,18)+grass(323,381,1.28,-10)+apple(281,353,.56,22,0)+flower(62,356,.66)}
function arch(k){return `M${k} ${486-k}V180A${180-k} ${180-k} 0 0 1 ${360-k} 180V${486-k}Z`}
function windowArt(i){
let jewel=['#aa112d','#216d4a','#195c96'][i]
return `<svg aria-hidden="true" viewBox="0 0 360 486" stroke="#201c22" stroke-linejoin="round" stroke-linecap="round">
<defs><clipPath id="arch${i}"><path d="${arch(20)}"/></clipPath>
<pattern id="water${i}" width="260" height="260" patternUnits="userSpaceOnUse"><image width="260" height="260" href="textures/cathedral.webp"/></pattern>
<pattern id="grain${i}" width="325" height="325" patternUnits="userSpaceOnUse"><image width="325" height="325" href="textures/antique.webp"/></pattern></defs>`+
path(arch(3),'#4e4640',5)+path(arch(8),'#ffc54c')+path(arch(13),jewel)+
range(18,j=>group(180,180,1,j*10-90,path('M0 -167L0 -152')))+
range(6,j=>path(`M13 ${180+j*48}h15M332 ${180+j*48}h15`))+
path(arch(25),'#ffe590')+
`<g clip-path="url(#arch${i})">`+sky(i)+[branch,year,basket][i]()+
path('M0 369Q180 345 360 369V457Q180 434 0 457Z','#fff2cc',5)+
path('M0 377Q180 353 360 377M0 449Q180 426 360 449','none',2)+
'</g>'+path(arch(21),'none',3)+path(arch(27),'none',4)+
range(3,j=>group(180,180,1,j*90-90,ball(0,-160,13,'#ffca47')+ball(0,-160,8,jewel,2)))+
range(2,j=>ball(j?340:20,466,13,'#ffc646')+ball(j?340:20,466,8,jewel,2))+
range(8,j=>path(`M${45+35*j} 466l12 -7l12 7l-12 7Z`,jewel,2))+
`<path d="${arch(3)}" fill="url(#water${i})" style="mix-blend-mode:overlay;opacity:.73"/><path d="${arch(3)}" fill="url(#grain${i})" style="mix-blend-mode:hard-light;opacity:.54"/></svg>`
}
