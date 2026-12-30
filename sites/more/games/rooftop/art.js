// Sky, horizon, clouds, sun, distant towers, middle distance, foreground, shadow, light, trim, signal.
const routes=[
 ['Gazette','ef8470 ffd590 ffe5b7 fff1bd df826d b55855 573952 282439 ffca76 f48655 c73b36'],
 ['Survey','10377d 3285bf 519ace d8fafc 3375ad 1c598f 103669 081d41 92dffe 58b6e0 ff745c'],
 ['Terminal','191733 905ab4 58488d f9b7fa 654884 403c76 252348 100f27 6ceae8 9d7ded fc5297'],
 ['Lagoon','169ede b9ffff ffffff fffeca 76c9de 3da4bd 18658c 153f65 e0ffff 67ddb6 ff5955'],
 ['Sorbet','f5b7d7 fff2c1 fff6ee ffffe9 efb3bc bb8eaf 706394 382f5a fff3ac ffbb98 ef5373'],
 ['Stereo','483540 f49a46 af6654 ffdd86 975448 693c39 402c30 1c191f ffba49 d5793c ff603b'],
 ['Sky Post','c65ca1 ffa36b ffb28f fff49a dc6877 90517f 432c69 1a173f ffda75 8571bd ff5352']
].map(([name,colors])=>[name,colors.split(' ').map(c=>'#'+c)]);
const [city,pal]=routes[edition]||routes[0];
const [sky,horizon,cloud,sun,far,mid,front,ink,light,trim,red]=pal;
const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
let c=ctx,W=540;
const floorY=155;
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(Math.floor(x),Math.floor(y),w,h)}
function disk(x,y,r,col){
 for(let i=-r;i<=r;i++){let dx=Math.round(Math.sqrt(r*r-i*i));box(x-dx,y+i,dx*2+1,1,col)}
}
let seed=197;
function rand(n){seed=(seed*16807)%2147483647;return Math.floor(seed/2147483647*n)}
function tile(width,draw){
 const img=document.createElement('canvas');img.width=width;img.height=192;
 c=img.getContext('2d');draw();c=ctx;return img;
}
function repeat(img,scroll){
 let offset=Math.floor(scroll)%img.width;
 for(let x=-offset;x<W;x+=img.width)c.drawImage(img,x,0);
}
const clouds=tile(680,()=>{
 for(let j=0;j<13;j++){
  let x=rand(620),y=12+rand(71);
  for(let k=0;k<6;k++){let h=1+rand(4);box(x+k*8,y-h,16,h,cloud)}
  box(x+16,y-7,21,7,cloud);box(x+23,y-10,12,5,cloud);
  box(x-11,y-2,75,2,cloud);box(x+27,y+3,21,1,cloud)
 }
});
function skyline(layer,color){
 return tile(810,()=>{
 let x=0;
 while(x<810){
  let w=layer===0?10+rand(16):25+rand(27);
  let y=layer===0?65+rand(50):layer===1?85+rand(48):119+rand(32);
  if(layer===0&&rand(7)===1){
   y=50+rand(20);box(x+4,y-8,w-8,10,color);box(x+w/2,y-27,1,24,color);box(x+w/2-2,y-13,5,10,color)
  }
  box(x,y,w,160-y,color);box(x+3,y-4,rand(w-4),5,color);
  if(layer>0){
   box(x,y,w,1,trim);box(x+w-6,y+1,6,160-y,front);
   if(rand(3)===0){
    box(x+6,y-15,1,16,color);box(x+2,y-13,11,1,color);box(x+1,y-10,12,1,color);
   }
   for(let i=4;i<w-7;i+=6)for(let j=y+5;j<150;j+=8){
    c.globalAlpha=layer===1?.58:.81;box(x+i,j,3,4,rand(3)?layer===1?front:ink:light);c.globalAlpha=1;
   }
  }
  x+=w+rand(4);
 }
 });
}
const farLayer=skyline(0,far),middle=skyline(1,mid),near=skyline(2,front);
function tower(x,y){
 for(let i of [0,17])box(x+i,y,3,47,front);
 for(let i=0;i<18;i++){box(x+i,y+20+i,2,2,front);box(x+18-i,y+20+i,2,2,front)}
 box(x-1,y,22,20,front);box(x,y,3,18,mid);
 for(let i=0;i<7;i++)box(x-4+i*2,y-i,28-i*4,1,front);
 box(x-2,y+15,24,2,ink);box(x-2,y+4,24,1,ink);
 box(x+9,y-10,1,6,front)
}
const roof=tile(216,()=>{
 box(0,155,216,37,ink);box(0,155,216,3,light);box(0,158,216,3,trim);
 for(let j=0;j<3;j++)for(let x=-10;x<216;x+=24){
  let u=x+(j%2)*12;box(u,167+j*9,23,8,front);
  if(rand(3))box(u+3,169+j*9,4+rand(12),1,mid)
 }
 for(let i=0;i<216;i+=36){box(i,155,1,6,front);box(i,162,33,1,mid)}
 for(let i=0;i<216;i+=72){
  box(i+7,171,39,21,ink);box(i+5,170,43,3,ink);box(i+5,170,43,1,mid);
  for(let k=0;k<4;k++){
   box(i+10+k*9,175,7,14,k===2?mid:trim);box(i+10+k*9,175,7,5,k===2?front:light)
  }
  box(i+8,180,37,2,ink);box(i+54,162,3,32,ink)
 }
});
function backdrop(scroll,t){
 const grad=c.createLinearGradient(0,0,0,114);grad.addColorStop(0,sky);grad.addColorStop(1,horizon);
 box(0,0,W,192,grad);
 if(edition===2||edition===5)for(let i=0;i<55;i++)box(i*137%W,i*i%75,1,1,light);
 if(edition===1){c.globalAlpha=.18;for(let i=0;i<W;i+=12)box(i,0,1,155,light);for(let i=0;i<150;i+=12)box(0,i,W,1,light);c.globalAlpha=1}
 const sx=Math.floor(W*.73);
 c.globalAlpha=.19;disk(sx,51,35,sun);c.globalAlpha=1;disk(sx,51,28,sun);
 if(edition===2||edition===5)for(let i=0;i<6;i++)box(sx-28,48+i*5,56,1+Math.floor(i/2),sky);
 c.globalAlpha=.71;repeat(clouds,scroll*.04+t*2);c.globalAlpha=1;
 repeat(farLayer,scroll*.10);repeat(middle,scroll*.24);
 for(let x=39-(scroll*.43%282);x<W;x+=282)tower(Math.floor(x),90);
 repeat(near,scroll*.43);
 for(let i=0;i<4;i++){
  let x=W-((t*8+i*13+scroll*.07+W*.64)%W),y=26+Math.sin(i*4)*5;
  box(x,y,2,1,front);let v=Math.sin(t*5+i)>.1?-1:1;box(x-2,y+v,2,1,front);box(x+2,y+v,2,1,front)
 }
 repeat(roof,scroll);
}
const body=[
'             ######   ',
'          # #gggggg#  ',
'         #r#gggggggg# ',
'         ##gggggg#gg# ',
'        ##ggggggg#gg##',
'       #r#ggggggggggg#',
'        ##gggggwwwww# ',
'       #r#ggggg###    ',
'        #rrrrrrr#     ',
' #     #gggbbbgw#     ',
' #g#  #ggggbybwg##    ',
' #gg##gggggbbbwgg#    ',
'  #gggggggggwww##     ',
'   ##ggggggwww#       ',
'     #########        '];
const colors={'#':'#201c32',g:'#57d394',w:'#fff4c9',r:'#ff4737',b:'#a94d26',y:'#ffbf47'};
function courier(x,y,t,low,air){
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(2,2);
 if(low)c.scale(1.16,.53);
 let step=air?1:Math.floor(t*10)%4;
 c.translate(0,step%2?-17:-18);
 box(3,8,7,2,colors['#']);box(1,7+step%2,8,2,colors.r);
 for(let j=0;j<body.length;j++)for(let i=0;i<body[j].length;i++){
  const col=colors[body[j][i]];if(col)box(i,j,1,1,col)
 }
 for(let i=0;i<2;i++){
  let x=7+i*5+[-1,0,1,0][(step+i*2)%4],h=(step+i*2)%4<2?3:2;
  box(x,14,3,h,colors['#']);box(x+1,14,1,h-1,colors.g);box(x,14+h-1,4,1,colors['#'])
 }
 c.restore()
}
function obstacle(o,t){
 const x=Math.round(o.x);
 if(o.fly){
  let y=104;
  for(let a of [0,25]){
   box(x+a,y,3,9,ink);box(x+a-5,y,13,2,ink);box(x+a-4,y-2,Math.floor(t*32)%2?9:3,1,light)
  }
  box(x-1,y+6,30,7,ink);box(x+4,y+4,20,12,ink);box(x+6,y+6,16,7,'#eb4d42');
  box(x+8,y+7,8,2,'#fff4cf');box(x+11,y+14,6,4,ink);
  box(x+13,y+15,3,2,light)
 }else{
  box(x,133,22,22,ink);box(x+2,135,18,17,front);
  box(x-2,130,26,6,ink);box(x,131,22,2,light);
  for(let j=0;j<3;j++)box(x+4,137+j*3,14,1,trim);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++)box(x+2+i*5+j,151-j,3,1,'#ffba39')
 }
}
function letter(x,y){
 x=Math.round(x);y=Math.round(y);
 box(x-10,y-7,20,15,ink);box(x-8,y-5,16,11,'#fff9d6');
 for(let i=0;i<8;i++){box(x-8+i,y-5+i*.7,2,2,'#c14336');box(x+7-i,y-5+i*.7,2,2,'#c14336')}
 box(x-1,y,3,3,'#ef3a29');box(x+12,y-10,1,5,sun);box(x+10,y-8,5,1,sun)
}

// Sky Post's delivery dirigible. The gondola hangs above the playable lane.
function skyPost(top,scroll,t){
 const y=Math.floor(-Math.max(0,top)*.48+Math.sin(t*1.55)*3)
 const x=Math.floor((W*(top>255?.50:.26)+90-scroll*.055-t*3)%(W+180)+(W+180))%(W+180)-90
 if(top<18)return
 c.save()
 c.translate(x,y)
 if(top>255&&W>300)c.scale(2,2)
 const cream='#fff4cf',gold='#ffc15e',crimson='#dd384b',navy='#291e4d'
 // Ribbed silk envelope, stepped highlights and paired tail fins
 for(let side of [-1,1])for(let j=0;j<17;j++){
  const w=29-j
  box(-58,j*side,w,1,navy)
  if(j<16)box(-56,j*side,w-5,1,j>11?cream:crimson)
 }
 for(let j=-18;j<=18;j++){
  const r=Math.round(46*Math.sqrt(1-(j/18)**2))
  box(-r-1,j,r*2+2,1,navy)
  if(j===-18||j===18)continue
  const a=Math.round(44*Math.sqrt(1-(j/18)**2))
  box(-a,j,2*a,1,j<-10?cream:j<6?'#ff785d':j<12?crimson:'#903354')
  for(const sign of [-1,1]){
   const u=Math.floor(a*.51)
   box(sign*u-3,j,6,1,j<-7?cream:j<6?gold:'#df7748')
  }
 }
 box(-17,-11,27,2,cream);box(12,-10,5,2,cream)
 box(-13,-6,26,16,navy);box(-11,-4,22,12,cream)
 for(let i=0;i<11;i++){
  box(i-11,Math.floor(i*.62)-4,2,2,crimson)
  box(9-i,Math.floor(i*.62)-4,2,2,crimson)
 }
 for(let s of [-1,1]){
  box(s*12,16,2,8,navy);box(s*7,18,1,6,navy)
 }
 box(-16,23,34,6,navy);box(-12,29,26,3,navy)
 box(-14,24,30,1,gold);box(-10,29,21,1,crimson)
 for(let i=-10;i<13;i+=6)box(i,26,3,2,'#9ce9ef')
 box(-20,25,5,2,navy);box(-21,22+Math.floor(t*12)%3,2,7,cream)
 c.restore()
 if(top>210){
  for(let i=0;i<12;i++){
   const sx=(i*93+19)%W,sy=-top+Math.floor((i*59+40)%top)
   box(sx,sy-3,1,7,cream);box(sx-2,sy,5,1,cream)
  }
 }
}
