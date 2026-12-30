const wing=['                xxx','             xxxx x','          xxx  x xx','       xxxx   x  x ','     xxx    xxx xx ','   xxx    xxx  xx  ',' xxx  x  xx oo x   ','xx      xx  oo x   ',' xxxxxxxxxxxxxx    ',' x    xx       x   ','  x xx    xxx x    ','   x   xx   x x    ','    xxxxx  xxx     ','       x xxx       ','        xx  x      ','             x     ']
function drawTrail(){
 document.querySelectorAll('main canvas').forEach((cv,row)=>{
 const w=cv.clientWidth,h=cv.clientHeight
 cv.width=w;cv.height=h
 const c=cv.getContext('2d'),mint='#88ffbb'
 c.fillStyle=mint
 for(let x=0;x<w;x+=5){
  const y=h/2+Math.sin(10*x/w+row*3)*h*.23
  c.globalAlpha=.44
  if(row||Math.abs(w/2-x)>58)c.fillRect(x,Math.floor(y),2,2)
 }
 const group=row?[[.2,.48,2],[.58,.48,3],[.87,.5,1]]:[[.07,.52,1],[.25,.55,3],[.78,.52,2],[.94,.37,1]]
 for(const [x,y,k] of group){
 const scale=w<530?Math.max(1,k-1):k
 if(w<530&&(x<.1||x>.91))continue
 c.globalAlpha=1
 c.fillStyle=mint
 wing.forEach((s,j)=>[...s].forEach((p,i)=>{
 if(p===' ')return
 c.globalAlpha=p==='o'?.68:1
 for(const side of [1,-1])c.fillRect(Math.round(x*w)+i*side*scale,Math.round(y*h)+(j-8)*scale,scale,scale)
 }))
 }
 })
}
drawTrail();window.addEventListener('resize',drawTrail)
