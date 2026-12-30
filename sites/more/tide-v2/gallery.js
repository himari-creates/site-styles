const styles = document.querySelectorAll('nav a')
document.querySelector('button').onclick = () => styles[Math.floor(Math.random()*styles.length)].click()
const ctx = document.querySelector('canvas').getContext('2d')
const glow = ctx.createRadialGradient(300,370,85,300,370,450)
glow.addColorStop(0,'#074324')
glow.addColorStop(1,'#010904')
ctx.fillStyle=glow
ctx.fillRect(0,0,600,960)
ctx.fillStyle='#5aff98'
ctx.font='16px monospace'
for(let i=1;i<450;i++){
 const x=(i*137.18)%600,y=(i*i*83.23)%960
 ctx.globalAlpha=.15+(i%11)/14
 if(Math.hypot(x-300,y-365)>224)ctx.fillText(['0','1','+','.','.'][i%5],x,y)
}
ctx.globalAlpha=1
ctx.translate(300,365)
ctx.rotate(.32)
ctx.shadowColor='#09ff55'
ctx.shadowBlur=7
ctx.strokeStyle='#57ff90'
ctx.lineWidth=2.2
const pi=Math.PI
function line(points){
 ctx.beginPath()
 for(const [x,y] of points)ctx.lineTo(x,y)
 ctx.stroke()
}
function grid(lat,lon){
 let x=Math.cos(lat)*Math.sin(lon),z=Math.cos(lat)*Math.cos(lon),y=Math.sin(lat)
 if(z*.96-y*.28>=0)return [211*x,211*(y*.96+z*.28)]
}
for(let i=-12;i<12;i++){
 const l=i*pi/12
 const range=Array.from({length:401},(_,j)=>(j-200)*pi/200)
 line(range.map(t=>grid(t/2,l)).filter(Boolean))
 if(Math.abs(i)<9){for(const side of [-1,1])line(range.slice(200).map(t=>grid(l*.67,t*side)).filter(Boolean))}
}
ctx.beginPath()
ctx.arc(0,0,211,0,2*pi)
ctx.stroke()
function keepPlace(){styles.forEach(a=>a.hash=location.hash)}
addEventListener('hashchange',keepPlace)
keepPlace()
