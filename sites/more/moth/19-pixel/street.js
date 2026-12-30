const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
let previous=''
window.street=(open,m)=>{
 const stamp=[open,Math.floor(m/60),innerWidth].join()
 if(stamp===previous)return
 previous=stamp
 const z=Math.max(2,Math.round(innerWidth/380)),W=Math.ceil(innerWidth/z),H=106
 canvas.width=W;canvas.height=H;canvas.style.width=W*z+'px';canvas.style.height=H*z+'px'
 let seed=12
 const rand=n=>Math.floor((seed=seed*16807%2147483647)/2147483647*n)
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.floor(W/2)+x,y,w,h)}
 const black='#151635',blue='#363668',gold='#ffb164',pink='#f57886',pale='#ffec99'
 const sky= m>=240&&m<1080?['#241d4a','#453067','#a35170']:['#191948','#373278','#844686']
 for(let y=0;y<3;y++)box(-W,30*y,W*2,42,sky[y])
 for(let n=0;n<85;n++)box(rand(W)-Math.floor(W/2),rand(49),1,1,pale)
 for(let x=-Math.ceil(W/2);x<W/2;x+=16){
  const y=30+rand(33)
  box(x,y,16,70,'#28265a');box(x+4,y-5,1,6,black)
  for(let i=0;i<3;i++)for(let j=y+4;j<90;j+=7)box(x+2+5*i,j,2,3,rand(4)?blue:'#ce718a')
 }
 box(-W,88,W*2,18,black)
 for(let i=0;i<120;i++)box(rand(W)-Math.floor(W/2),89+rand(17),rand(14)+1,1,[blue,'#252951','#583568'][rand(3)])
 const rose='#bc6886', stone='#5b355b'
 box(-69,21,138,69,black);box(-65,26,130,60,stone)
 for(let i=0;i<174;i++)box(rand(128)-64,26+rand(59),5,1,rand(3)?'#452b52':'#733956')
 for(let i=0;i<6;i++)box(-64-i,15+i*2,128+i*2,2,[black,rose,stone,black,'#83445e',black][i])
 for(let i=-60;i<=60;i+=8){
  box(i,9,1,7,black);box(i-1,8,3,2,black);box(i,7,1,1,gold)
  box(i+1,12,1,2,black);box(i+2,14,4,1,black);box(i+6,12,1,2,black)
  box(i,21,2,1,gold)
 }
 for(let y=0;y<=18;y++){
  box(-y-2,5+y,5+2*y,1,black)
  box(-y-2,5+y,2,1,rose);box(y+1,5+y,2,1,rose)
 }
 box(-15,22,31,11,black)
 for(const x of [-38,0,37]){
  const w=x===0?13:21
  for(let y=0;y<52;y++){
   const r=Math.round(w*Math.sin(Math.min(1,y/24)*Math.PI/2))
   box(x-r-3,y+30,2*r+7,1,black)
   box(x-r-2,y+30,1,1,rose);box(x+r+2,y+30,1,1,'#996082')
   if(y>4)box(x-r+2,y+30,2*r-3,1,x===0?'#622f48':open?'#853e58':'#3c396a')
  }
  for(const s of [-1,1]){
   for(let j=0;j<10;j++){
    box(x+s*(j+1),39+j,2,2,black)
    box(x+s*(j+1),57-j,2,2,black)
   }
   box(x+10*s,48,2,33,black)
   box(x+s*(w+4),34,2,51,black)
  }
  box(x-2,46,5,5,black);box(x-1,47,3,3,gold)
  box(x-w,56,2*w+1,2,black)
  box(x-w-2,81,2*w+5,2,rose)
 }
 box(-11,59,23,30,black);box(-9,60,18,28,'#75334d');box(-1,60,2,28,black)
 box(4,75,2,2,pale)
 for(const side of [-1,1]){
  for(let i=0;i<26;i++){
   let x=side*(61+rand(8)),y=26+rand(56)
   box(x,y,3,4,'#294252');box(x,y,2,1,'#4c8a81')
   if(i%3===0)box(x-2,y,3,2,pink)
  }
 }
 box(-16,88,32,2,'#e57b78');box(-19,90,38,2,'#754370')
 const brass=open?'#ffc57c':'#b38c9a'
 box(36,51,1,10,black);box(28,63,17,3,black)
 for(let i=0;i<4;i++){
  box(34-2*i,60+i,5+4*i,1,brass)
  box(35-2*i,60+i,3+4*i,1,'#583550')
 }
 box(29,64,15,1,brass);box(30,65,13,13,black)
 box(31,65,11,11,brass);box(32,65,9,10,open?gold:'#211c3e')
 box(33,77,7,1,brass)
 if(open){box(34,66,5,8,pale);box(35,68,3,5,'white');for(let i=0;i<7;i++)box(24+rand(11),90+i*2,rand(17)+4,1,i<4?gold:'#a35e76')}
 for(let i=0;i<7;i++){box(-47+i*3,69-rand(6),2,9,'#7fc59b');box(-47+i*3,67-rand(5),3,2,pink)}
 box(-49,74,23,5,'#de8269')
 for(let s of [-1,1])for(let j=0;j<135;j++){
 const x=s*(67+rand(Math.max(12,Math.floor(W/2)-64))),y=69+rand(22)-Math.floor((Math.abs(x)-67)/3)
 box(x,y,6,5,black);box(x,y,5,2,rand(2)?'#396575':'#398888')
 }
 for(let s of [-1,1])for(let j=0;j<9;j++){
 const l=Math.min(11,5+j);box(s===1?1:-l-1,17+j,l,1,j<2?pink:gold)
 if(j===5)box(6*s,21,3,3,black)
 }
 box(-1,19,3,11,pale);box(-3,16,1,3,pale);box(3,16,1,3,pale)
}
window.addEventListener('resize',()=>refresh())
