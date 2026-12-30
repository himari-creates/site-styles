// Theatre flats, painted in the same three inks as the building.
const actions=['Water the fern','Stir the tea','Nudge the mug','Wind the music box','Free the Q key','Play the last note','Stop the washer','Open the tin','Lift the lid','Replay the finish','Answer the blackbird']
const invitations=[
'The fern on the left has missed a turn. Tip the watering can.',
'Jo has forgotten which tea has sugar. Stir the cup.',
'The cat has run out of books. Try moving that mug.',
'The ballerina has stopped facing the wall. Wind the music box.',
'Nina is stuck on “quiet”. Give the Q key a push.',
'There it is again. The wrong fourth note. Try the keys yourself.',
'The washer is heading for the hall. Catch the drum.',
'Both cats are pretending to be asleep. Open the tin.',
'The peas are making the lid dance. Lift it a little.',
'Grandad’s on the inside lane. Touch the screen to see the finish.',
'Edith whistles two notes. Tap the blackbird for the reply.'
]
const results=[
'Three drops land on the sill below. Bernard moves the pot an inch to the left.',
'Two clinks. Jo tastes the spoon. “Oh. Both of them.”',
'The mug lands in a slipper. The thump wakes both cats in Flat 8.',
'One more turn. In Flat 5, Nina starts typing in waltz time.',
'The bell rings a perfect D. The pianist in Flat 6 stops to listen.',
'That’s it. Four clean notes. The saucepan in Flat 9 joins in.',
'A slipper under the short foot does it. Next door, two ears prick up.',
'The tin is empty. Both cats sit down to think about this.',
'A cloud of steam, then four little taps back to Flat 6.',
'He wins by half a shoe. His granddaughter asks for another replay.',
'Three notes this time. Edith takes a breath and tries again.'
]
const changes=Array(11).fill(false)
function artwork(n,on){
 const many=(k,fn)=>Array.from({length:k},(_,i)=>fn(i)).join('')
 const box=(x,y,w,h,f='#24110b',r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`
 const dot=(x,y,r,f='#211009')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`
 const line=(d,w=2,f='#231009')=>`<path d="${d}" stroke="${f}" fill="none" stroke-width="${w}" stroke-linecap="round"/>`
 const group=(x,y,body,scale=1,cls='')=>`<g transform="translate(${x} ${y}) scale(${scale})"><g class="${cls}">${body}</g></g>`
 const leaf=(x,y,s)=>group(x,y,`<path d="M-30 0H30L22 46H-21Z" fill="#58250f"/>${box(-34,-5,68,10,'#9e4419',3)}${many(11,i=>`<g transform="rotate(${i*15-75})">${line('M0 0 Q8 -42 0 -75',3)}<path d="M0 -45Q-31 -73 0 -${89+13*Math.sin(i)}Q26 -64 0 -45" fill="${i%2?'#29170e':'#402412'}"/></g>`)}`,s,'breathe')
 const books=(x,y,k)=>many(k,i=>{let h=27+(i*17%28);return box(x+i*13,y-h,12,h,['#38160c','#973c14','#632811','#321711'][i%4],1)+box(x+i*13+1,y-h+6,10,2,'#d99844')})
 const shelf=(x,y,k)=>books(x,y,k)+box(x-9,y,k*13+15,7)+box(x-9,y,k*13+15,2,'#b36024')
 const windowPane=(x,y,s)=>group(x,y,`
 ${box(-10,-9,235,220)}${box(-4,-3,223,208,'#a55220')}${box(0,0,215,201,'url(#sun)')}
 ${dot(156,47,23,'#ffe192')}${many(13,i=>{let h=45+i*29%80;return box(i*16,201-h,19,h,'#612c18')+many(4,j=>box(i*16+4,209-h+j*12,5,6,j%2?'#a14b1b':'#ffbb52'))})}
 ${box(102,0,9,204)}${box(0,72,215,6)}${box(-20,207,255,11)}
 <path d="M-17 -15H46Q48 45 6 123L27 223H-17ZM232 -15H169Q170 68 208 122L181 223H232Z" fill="#562210"/>
 ${line('M20 -12 Q33 29 0 121 M192 -12 Q184 64 218 121',5,'#843411')}
 `,s)
 const pendant=(x,y,s)=>group(x,y,`${line('M0 -160V-21',4)}${dot(0,10,86,'url(#lamp)')}${dot(0,8,12,'#fff4ad')}<path d="M-48 9Q-38 -24 -8 -26V-35H8V-26Q38 -24 48 9Z"/>${box(-48,8,96,3,'#ffda77')}`,s,'swing')
 const mug=(x,y,s)=>group(x,y,`<path d="M-29 -39H29Q28 -1 14 0H-15Q-27 -5 -29 -39" fill="#f5b34e"/>${line('M25 -33 C55 -42 46 -8 20 -9',6,'#ed9a3a')}${box(-28,-33,56,4,'#ac451c')}<ellipse cy="-39" rx="29" ry="5" fill="#522210" stroke="#ffda80" stroke-width="3"/>`,s)
 const steam=group(0,0,line('M-9 0C-30 -25 12 -41 -6 -71M7 -7Q-4 -26 13 -44',4,'#ffe9a1'),1,'steam')
 const kitty=(x,y,s,eyes)=>group(x,y,`<path d="M-37 0Q-50 -27 -23 -68L-29 -111L-10 -97Q0 -100 13 -97L31 -111L26 -67Q46 -28 33 0Z"/>${line('M-22 -4C-95 6 -50 -50 -91 -38',11)}
 ${line('M-13 -71L-47 -76M-12 -66L-48 -63M14 -70L46 -77M15 -65L48 -62',1.8)}
 <g class="blink">${eyes?dot(-12,-78,6,'#ffd465')+dot(13,-78,6,'#ffd465')+dot(-12,-78,2)+dot(13,-78,2):line('M-19 -78Q-13 -73 -7 -78M6 -78Q12 -73 18 -78',2,'#ffcd69')}</g>`,s)
 const table=box(310,259,580,16,'#2c1209',3)+box(310,259,580,4,'#bd6325')+box(330,275,540,65,'#42190d')+many(3,i=>box(339+i*176,282,168,49,'#67290f',3)+dot(423+i*176,306,7,'#da913c'))
 const pipe=x=>box(x,0,13,340,'#351609')+box(x+3,0,3,340,'#ac5d21')+many(3,i=>box(x-3,40+108*i,19,10))
 let subject='',base=table
 switch(n){
 case 0:subject=leaf(496,225,on?1.15:.83)+leaf(720,223,.69)+group(625,150,`<path d="M-50 -12H43V60H-50L-100 -32L-88 -40L-50 1Z" fill="#994115"/>${line('M32 -9C117 -71 96 83 37 40',11,'#67260e')}${box(-50,-12,93,6,'#feb856')}`,1,on?'pour':'')+(on?group(528,130,many(5,i=>dot(i*3,i*16,3,'#ffdc81')),1,'rain'):'');break
 case 1:subject=mug(486,254,.9)+mug(618,255,1.9)+group(620,175,steam)+group(620,180,line('M0 0L16 -89',7,'#ffdb82')+dot(17,-90,9,'#ffda86'),1,on?'stir':'')+box(713,213,46,45,'#9f421c',7)+box(710,207,52,8);break
 case 2:base=box(315,242,319,21)+box(315,262,301,78,'#511f0e')+books(374,242,7);subject=kitty(539,242,1.37,true)+group(563,189,line('M0 0Q20 14 50 6',14),1,on?'paw':'breathe')+group(616,242,mug(0,0,.97),1,on?'fall':'')+line('M664 330H756',18,'#803116');break
 case 3:subject=group(600,240,`${box(-97,-32,194,48,'#60220d',9)}${box(-100,-39,200,10,'#f3aa43',3)}${box(-89,-18,178,22,'#a44a19')}${many(9,i=>dot(i*18-72,-7,4,'#ffbd56'))}${line('M98 -11H119V-30H134',5)}${dot(134,-30,8)}${group(0,-40,dot(0,-102,13)+dot(-9,-113,7)+'<path d="M-8 -91L-12 -62L-44 -42Q0 -29 44 -42L10 -62L7 -91Z"/>'+line('M-6 -83Q-52 -119 0 -133Q52 -119 7 -83M-6 -42L11 0M5 -42L-26 -19L-52 -34',6),1,on?'spin':'')}`);break
 case 4:subject=box(514,53,172,123,'#ffda89')+many(5,i=>box(534,74+11*i,120-i*11,3,'#944919'))+group(600,0,box(-136,139,272,23,'#2a160c',10)+box(-118,161,236,78,'#48200d',11)+box(-140,225,280,31,'#1a1009',5)+many(36,i=>dot(-100+i%12*18,177+Math.floor(i/12)*19,8,i===0&&!on?'#ffce56':'#d89948')+dot(-100+i%12*18,177+Math.floor(i/12)*19,5,i===0&&!on?'#e43b0a':'#351708'))+box(-62,233,124,9,'#d39343',4),1,on?'type':'');break
 case 5:base='';subject=box(245,126,710,214,'#26110a')+box(264,137,672,12,'#773414')+box(230,211,740,15,'#8f4218')+box(240,226,720,114,'#1a0d08')+many(30,i=>box(244+i*24,226,22,48,i==17&&on?'#ff9340':'#ffda86',2)+(i%7===2||i%7===6?'':box(260+i*24,226,13,31,'#25140c',2)))+box(230,283,740,5,'#ac571e')+group(599,177,'<path d="M-84 -93Q-38 -100 0 -85Q40 -100 84 -93V18Q42 10 0 25Q-40 10 -84 18Z" fill="#ffda8a"/>'+many(15,i=>box(-74,-73+Math.floor(i/5)*28+i%5*4,148,1,'#a55b26'))+many(18,i=>dot(-67+(i*29%134),-69+Math.floor(i/6)*28+(i%3)*3,3)+box(-65,-82+Math.floor(i/6)*28+(i%3)*3,1.5,14)))+many(2,i=>group(515+i*165,252,`<g transform="scale(${i?-1:1} 1)"><path d="M-76 112L-33 15Q-25 -10 0 -15L23 -29Q34 -30 28 -18L18 -7L41 -12Q54 -11 43 0L16 10L-5 36L-10 113Z" fill="#a84a1a"/>${line('M-78 124L-59 63L-11 78L-16 126',43)}${line('M-15 -2L12 -27M-25 4L0 -23M-29 6L-12 -18',9,'#b75a23')}</g>`,1,i?(on?'chord':'miss'):'chord'));break
 case 6:base='';subject=group(on?577:622,96,box(-98,0,196,224,'#cc792d',10)+box(-92,6,184,46,'#ffe09a',6)+dot(63,28,17)+box(-76,20,66,14)+dot(0,136,75)+dot(0,136,65,'#a25c27')+dot(0,136,60)+group(0,136,'<path d="M-50 -2Q-18 -41 0 -4T50 0A50 50 0 0 1 -50 -2" fill="#d78a35"/>'+dot(-12,-24,10,'#ffd077')+dot(8,-30,6,'#ffda7a'),1,on?'':'tumble'),1,on?'':'type')+line('M308 17Q600 78 899 17',3)+many(7,i=>box(355+72*i,28+Math.sin(i/2)*16,49,48,i%2?'#9c3e14':'#ffca69'));break
 case 7:subject=kitty(512,258,1.4,on||changes[2])+kitty(701,258,1.13,on||changes[6])+box(568,210,65,47,'#db7822',5)+dot(601,233,13,'#ffce67')+group(567,207,box(0,0,67,6,'#ffdf85'),1,on?'lid':'');break
 case 8:subject=box(453,234,294,24)+box(507,145,186,93,'#793312',20)+box(489,159,222,14,'#281109',6)+box(512,179,176,5,'#ef9331')+group(600,149,'<path d="M-103 0Q0 -59 103 0Z" fill="#421e0c"/>'+dot(0,-32,12),1,on?'lift':'type')+group(632,on?108:145,steam,on?1.3:.7);break
 case 9:subject=group(600,157,line('M-85 -145L0 -68L71 -145',4)+box(-148,-91,296,184,'#2c150d',17)+box(-138,-81,276,164,'#8d3e16',13)+box(-126,-69,206,142,'#211009',23)+box(-118,-62,191,126,'#ffd475',21)+many(5,i=>box(-108,6+i*11,171,1,'#ac611f'))+group(-61,-2,dot(3,-28,8)+line('M3 -19L-10 6L-38 26M-10 6L14 11L-1 32M0 -12L14 -6L29 -18M0 -12L-19 -17L-28 -7',6),1,on?'race':'breathe')+dot(108,-40,18)+dot(108,4,18)+many(6,i=>box(89,36+i*5,38,2)));break
 case 10:base=box(337,252,528,20)+box(340,277,524,63,'#5a260f');subject=windowPane(462,13,1.24)+group(586,180,'<path d="M-76 40Q-32 21 -28 8Q-23 -24 9 -25Q24 -60 47 -38L70 -32L46 -26Q37 29 -16 22Z"/>'+dot(35,-35,3,'#ffda87')+line('M0 19L-7 38M16 18L12 37',3)+group(-5,-6,'<path d="M16 0Q-20 -27 -63 8Q-16 23 16 0" fill="#542711"/>',1,on?'flap':'breathe'),1.45,'breathe');break
 }
 const city=(x,y,w,h)=>group(x,y,box(0,0,w,h,'url(#sun)')+dot(w*.76,h*.29,29,'#ffe197')+many(56,i=>dot((i*79)%w,(i*51)%(h*.47),i%2+.7,'#ffda82'))+many(Math.floor(w/32),i=>{let H=h*(.21+(i*47%35)/100);return box(i*32,h-H,33,H,'#713112')+box(i*32+4,h-H-9,9,10,'#713112')+many(7,j=>box(i*32+7,h-H+7+j*13,5,6,'#f59f3a')+box(i*32+18,h-H+7+j*13,6,6,j%2?'#9c481b':'#ffbf54'))}))
 const frame=(x,y,s)=>group(x,y,box(-8,-8,128,103)+box(-4,-4,120,95,'#c17c31')+box(0,0,112,87,'#663015')+box(6,6,100,75,'#edb660')+dot(79,28,13,'#ffedac')+'<path d="M6 74L31 36L51 59L62 45L106 76V81H6Z" fill="#99411a"/><path d="M6 65Q46 50 106 73V81H6Z" fill="#512413"/>',s)
 const armchair=(x,y,s)=>group(x,y,box(-89,-144,178,156,'#421b0d',38)+box(-76,-128,152,116,'#7f3216',29)+many(9,i=>dot(i%3*43-43,Math.floor(i/3)*30-98,4,'#441909'))+box(-97,-58,194,72,'#311409',20)+box(-113,-78,39,97,'#4b1c0b',16)+box(74,-78,39,97,'#4b1c0b',16),s)
 const listener=(x,y,flip,hair)=>group(x,y,`<g transform="scale(${flip} 1)"><path d="M-94 108L-75 -39Q-71 -65 -31 -78L-22 -100Q-61 -129 -37 -170Q-18 -194 15 -183Q34 -173 33 -148L45 -134L34 -130Q34 -106 20 -107L8 -108L3 -84Q25 -80 36 -39L57 108Z"/>${hair?dot(-42,-167,26)+dot(-24,-179,21):''}${line('M-18 -57Q5 -12 25 -8L61 -116',22)}${line('M60 -115L56 -143M61 -114L68 -147',9)}${line('M-19 -50L11 6L30 6',3,'#9f501d')}${line('M-12 -153Q-30 -156 -19 -136',3,'#bc6024')}</g>`,1,'breathe')
 const lantern=(x,y,s)=>group(x,y,line('M0 -180V-60',3)+dot(0,0,108,'url(#lamp)')+box(-49,-55,98,112,'#ea7522',45)+box(-35,-53,70,106,'#ffbb42',33)+many(12,i=>box(-43,-43+i*8,86,1,'#b14317'))+box(-18,-58,36,7)+box(-18,51,36,7)+line('M0 56V92',4,'#8c2511'),s,'swing')
 const tiles=box(0,0,1200,251,'#ab5923')+many(7,j=>many(30,i=>box(40*i,37*j,38,35,(i+j)%2?'#e9a34e':'#e09440',2)))+box(0,0,1200,259,'url(#shade)')
 const pans=(x,y)=>group(x,y,box(-18,0,300,7)+many(5,i=>group(i*54,0,line('M0 5V63',8)+dot(0,70+i%2*26,23+i%2*10)+dot(0,70+i%2*26,17+i%2*10,'#783515'))))
 let set='',front=''
 switch(n){
 case 0:
 set=city(46,0,1104,256)+many(12,i=>box(45+i*100,0,8,260))+box(0,65,1200,6)+box(0,244,1200,15)+many(3,i=>leaf(137+i*130,201,1.5+i*.35)+leaf(823+i*130,204,1.9-i*.24))
 front=leaf(70,335,2.2)+leaf(1085,331,2.7);break
 case 1:
 set=windowPane(92,27,.92)+frame(376,58,1.12)+frame(730,80,.8)+pendant(608,55,.87)+armchair(993,294,1.48)
 front=leaf(160,304,1.69)+box(792,199,71,60,'#311408',7)+box(800,188,55,14)+mug(360,254,.8)
 break
 case 2:
 set=many(5,i=>shelf(65,65+i*59,28)+shelf(771,65+i*59,28))+pendant(677,54,.9)+frame(493,42,.7)
 front=books(159,313,14)+books(816,306,11);break
 case 3:
 set=windowPane(79,23,.98)+many(4,i=>lantern(275+197*i,65+(i%2)*32,.63+i*.14))+armchair(1008,288,1.45)
 front=leaf(121,290,1.45)+leaf(373,307,1.82)+leaf(863,292,1.25);break
 case 4:
 set=windowPane(93,22,.93)+shelf(319,103,12)+shelf(317,175,11)+pendant(791,73,1)+box(933,0,267,340,'#532612')+pipe(902)+pipe(928)+listener(832,238,1,true)+listener(1028,238,-1,false)
 front=books(308,257,6)+mug(418,255,.87);break
 case 5:
 set=windowPane(919,23,.95)+box(0,0,236,340,'#532612')+pipe(232)+pipe(256)+listener(154,244,1,true)+listener(347,244,-1,false)+pendant(826,69,.99)
 front=leaf(1072,280,1.7);break
 case 6:
 set=tiles+windowPane(94,17,.92)+shelf(885,103,17)+shelf(874,188,18)+pipe(782)+pipe(817)+box(285,248,171,84,'#653012',19)+many(8,i=>box(298+18*i,255,9,73,'#b56126'))
 front=box(838,258,221,53,'#702911',13)+many(4,i=>box(847,245-i*21,162+i%2*36,20,i%2?'#cd6523':'#eaac56',9));break
 case 7:
 set=city(292,14,608,225)+many(5,i=>box(292+i*152,14,7,225))+box(290,90,609,7)+armchair(174,315,1.33)+armchair(1021,315,1.33)+pendant(963,64,1.24)
 front=leaf(297,300,1.45)+leaf(915,301,1.22);break
 case 8:
 set=tiles+pans(143,40)+windowPane(859,21,.99)+pendant(415,74,.71)+pipe(784)
 front=box(331,175,65,87,'#632410',8)+many(4,i=>line('M365 182L'+(313+35*i)+' 117',6)+dot(313+35*i,117,11))+box(751,171,70,88,'#9f4218',12)+box(744,163,84,13);break
 case 9:
 set=frame(156,44,1.3)+frame(335,58,.65)+windowPane(905,29,.89)+pendant(828,70,.98)
 front=armchair(207,318,1.48)+armchair(970,318,1.24)+dot(267,149,63)+dot(930,190,45)+dot(965,156,21)+'<path d="M166 340Q140 193 255 184Q356 180 393 340ZM828 340Q859 219 927 220Q1014 213 1032 340Z"/>';break
 case 10:
 set=city(0,0,1216,300)+line('M0 28Q209 140 478 74M729 79Q932 162 1200 24',3)+box(0,258,1200,12)+many(36,i=>box(i*34,270,5,70))
 front=leaf(263,297,2.12)+leaf(901,304,1.97)+leaf(1061,307,2.55)
 }
 return `<svg viewBox="${portrait.matches?'401 0 398 340':'0 0 1200 340'}" preserveAspectRatio="none" fill="#211009" aria-hidden="true">
 <defs>
 <radialGradient id="shade"><stop stop-color="#632705" stop-opacity="0"/><stop offset="1" stop-color="#381506" stop-opacity=".84"/></radialGradient><radialGradient id="wall" cy="58%"><stop stop-color="#ffce65"/><stop offset=".45" stop-color="${['#cc6d1c','#e09434','#b75b1d','#ca5414'][n%4]}"/><stop offset="1" stop-color="#41190d"/></radialGradient>
 <radialGradient id="lamp"><stop stop-color="#fff6b1" stop-opacity=".94"/><stop offset="1" stop-color="#ffc043" stop-opacity="0"/></radialGradient>
 <linearGradient id="sun" x2="0" y2="1"><stop stop-color="#813818"/><stop offset=".65" stop-color="#ffbf4d"/><stop offset="1" stop-color="#fff399"/></linearGradient>
 <pattern id="paper" width="32" height="48" patternUnits="userSpaceOnUse"><path d="M0 24Q16 17 16 0Q16 17 32 24Q16 31 16 48Q16 31 0 24Z" fill="none" stroke="#5a1b0c" opacity=".27"/><path d="M16 18l4 6-4 6-4-6Z" opacity=".15"/></pattern>
 </defs>
 ${box(0,0,1200,340,'url(#wall)')}${box(0,0,1200,340,'url(#paper)')}
 ${box(0,242,1200,98,'#53210f')}${box(0,239,1200,4,'#33180c')}${many(48,i=>box(25*i,245,3,95,'#35180b'))}
 ${set}${base}${subject}${front}
 ${many(23,i=>dot(410+(i*73)%383,50+i*71%175,i%3===0?1.6:.8,'#ffe3a2').replace('<circle','<circle class="dust" style="animation-delay:-'+i*.43+'s"'))}
 </svg>`
}
