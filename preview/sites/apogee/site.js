const globe = document.querySelector('canvas'), ctx = globe.getContext('2d');
const track = document.querySelector('.track');
const time = adjust(track, 'Flight time', ()=>{}, {max:6000, value:870});
time.id='time';
const play = document.querySelector('#play');
const crafts = [
  { name:'Finch', altitude:870, tilt:36, note:'Finch flies over the tropics. Its path never crosses the poles.' },
  { name:'Kestrel', altitude:1460, tilt:90, note:'Kestrel passes over both poles on every orbit.' },
  { name:'Swift', altitude:415, tilt:8, note:'Swift stays close to the equator. Its lower orbit takes the least time.' }
];
const { sin, cos, PI } = Math, rad = PI/180;
let craft, period, longitude = 20, running = false, start, seconds;
const earth = document.createElement('canvas');
earth.width = globe.width;
earth.height = globe.height;
const map = earth.getContext('2d');
for (const c of [ctx,map]) {
  c.scale(2,2);
  c.translate(360,300);
}

// Simplified coastlines in longitude and latitude. Sample them once into a dot matrix.
const coast = new Path2D();
for (const polygon of [
  [[-17,14],[-15,26],[-6,36],[11,37],[12,33],[23,32],[32,31],[36,21],[43,11],[51,12],[47,4],[42,-1],[39,-12],[34,-19],[35,-24],[28,-33],[18,-35],[12,-22],[12,-8],[8,4],[-5,5],[-13,8]],
  [[-9,36],[-10,44],[-1,44],[-5,49],[9,55],[18,54],[27,60],[19,65],[13,58],[5,58],[10,64],[28,72],[45,69],[36,63],[62,69],[77,73],[101,78],[122,71],[147,72],[173,65],[159,60],[159,51],[141,54],[132,43],[128,34],[119,38],[122,29],[113,22],[106,21],[109,10],[101,14],[103,2],[94,18],[88,22],[77,7],[68,24],[57,26],[51,30],[56,23],[60,22],[51,15],[43,12],[34,29],[36,36],[28,36],[30,42],[39,44],[34,47],[29,45],[23,38],[18,44],[13,45],[17,38],[11,41],[6,44],[0,41],[-3,36]],
  [[-8,50],[0,51],[-3,58],[-6,59],[-5,55]], [[-11,51],[-6,52],[-6,55],[-10,54]],
  [[44,-14],[50,-12],[49,-18],[45,-26],[43,-23]], [[-25,66],[-13,67],[-16,63],[-23,63]],
  [[-50,84],[-22,82],[-19,72],[-44,60],[-52,64],[-60,75],[-73,79]],
  [[-167,65],[-155,72],[-121,70],[-100,73],[-80,71],[-94,60],[-83,54],[-77,62],[-57,54],[-65,46],[-75,40],[-81,32],[-80,25],[-86,30],[-96,28],[-96,18],[-87,21],[-83,11],[-77,8],[-84,8],[-92,14],[-104,19],[-114,31],[-124,42],[-125,50],[-144,60],[-158,57]],
  [[-81,8],[-72,12],[-57,6],[-50,0],[-35,-7],[-40,-19],[-54,-28],[-58,-38],[-67,-48],[-66,-55],[-74,-51],[-71,-19],[-80,-6]],
  [[112,-23],[120,-16],[130,-14],[138,-17],[144,-10],[154,-27],[148,-38],[139,-34],[132,-31],[114,-35]],
  [[96,5],[106,-6],[110,-8],[117,-9],[105,-5]],[[109,1],[118,7],[117,-4],[109,-3]],[[130,32],[141,41],[145,44],[140,35]]
]) {
  coast.moveTo(...polygon[0]);
  for (const vertex of polygon.slice(1)) coast.lineTo(...vertex);
  coast.closePath();
}
const land = [];
for (let y=-84;y<85;y+=1.32) for (let x=-180;x<180;x+=1.32/cos(y*rad)) {
  if (map.isPointInPath(coast,720+2*x,600+2*y)) land.push([x,y]);
}
function project(lon, lat, r=208) {
  const lambda=(lon-longitude)*rad, phi=lat*rad, pitch=16*rad;
  const z=cos(phi)*cos(lambda);
  return [r*cos(phi)*sin(lambda), r*(z*sin(pitch)-sin(phi)*cos(pitch)), z*cos(pitch)+sin(phi)*sin(pitch)];
}
function line(c, points, color, visible=()=>true) {
  c.beginPath();
  let drawing=false;
  for (const [x,y,z] of points) {
    if (!visible(x,y,z)) { drawing=false; continue; }
    if (drawing) c.lineTo(x,y);
    else c.moveTo(x,y);
    drawing=true;
  }
  c.strokeStyle=color;
  c.stroke();
}
function circle(c, x,y,r, color) {
  c.beginPath();
  c.arc(x,y,r,0,2*PI);
  c.strokeStyle=color;
  c.stroke();
}
function orbit(angle) {
  const lat=Math.asin(sin(angle)*sin(craft.tilt*rad))/rad;
  const lon=Math.atan2(sin(angle)*cos(craft.tilt*rad),cos(angle))/rad + 42;
  // Exaggerate the altitude to separate the path from the surface.
  return [...project(lon,lat,250+craft.altitude*.037),lat];
}
const angles = Array.from({length:361},(_,i)=>i);
function paintEarth() {
  map.clearRect(-360,-300,720,600);
  for (let i=1;i<=760;i++) {
    map.fillStyle=i%4 ? '#328457' : '#8cffb8';
    map.fillRect(357*sin(i*381.23),296*cos(i*12.79),i%3+.5,1.5);
  }
  for (let i=0;i<4;i++) {
    const x=i%2?332:-332, y=i<2?-245:245;
    line(map,[[x*.91,y],[x,y],[x,y*.88]],'#41975c');
  }
  map.shadowColor='#48ff82';
  map.shadowBlur=35;
  circle(map,0,0,209,'#87ffab');
  map.shadowBlur=0;
  const shade=map.createRadialGradient(-85,-95,0,0,0,209);
  shade.addColorStop(0,'#10472a');
  shade.addColorStop(.8,'#042814');
  shade.addColorStop(1,'#0d562c');
  map.fillStyle=shade;
  map.fill();
  for(let i=-180;i<180;i+=15) {
    const front=(x,y,z)=>z>=0;
    line(map,angles.map(a=>project(i,a/2-90)),'#2a714a',front);
    if(Math.abs(i)<90) line(map,angles.map(a=>project(a,i)),i?'#2a714a':'#7affaa',front);
  }
  for (const point of land) {
    const [x,y,z]=project(...point);
    if (z<0) continue;
    map.fillStyle=x+y<80?'#89ffae':'#47bc79';
    map.fillRect(x-1.5,y-1.5,3.1,3.1);
  }
  const track=angles.map(a=>orbit(a*rad));
  map.setLineDash([4,6]);
  map.lineWidth=1.6;
  line(map,track,'#76c38c',(x,y,z)=>z<0 && x*x+y*y>208**2);
  map.setLineDash([]);
  map.lineWidth=2.5;
  line(map,track,'#eaffb1',(x,y,z)=>z>=0);
  map.lineWidth=1;
  globe.setAttribute('aria-valuenow',Math.round(longitude));
}
function update() {
  const t=Number(time.value);
  const [x,y,z,lat]=orbit(t/period*PI*2);
  const behind=z<0 && x*x+y*y<208**2;
  ctx.clearRect(-360,-300,720,600);
  ctx.drawImage(earth,-360,-300,720,600);
  ctx.save();
  ctx.lineWidth=2;
  if (behind) ctx.setLineDash([3,3]);
  ctx.shadowColor='#beff68';
  ctx.shadowBlur=12;
  circle(ctx,x,y,14,'#fffed0');
  if (!behind) { ctx.fillStyle='#fffed0'; ctx.fillRect(x-5,y-5,10,10); }
  const sign=x>0?-1:1, dy=y<0?1:-1;
  line(ctx,[[x+12*sign,y+12*dy],[x+40*sign,y+40*dy],[x+52*sign,y+40*dy]],'#fffed0');
  ctx.shadowBlur=0;
  ctx.font='32px Pixel';
  const label=craft.name+(behind?' (far side)':'');
  const width=ctx.measureText(label).width + 20;
  const left=x+52*sign-(sign<0?width:0);
  ctx.fillStyle='#c6ffcb';
  ctx.fillRect(left,y+40*dy-17,width,34);
  ctx.fillStyle='#02100b';
  ctx.fillText(label,left+10,y+40*dy+10);
  ctx.restore();
  document.querySelector('#latitude').textContent=Math.abs(lat).toFixed(1)+'° '+(lat<0?'S':'N');
  document.querySelector('output').textContent=Math.floor(t/60)+'m '+t%60+'s';
  track.style.setProperty('--level',t/period*100+'%');
  time.setAttribute('aria-valuetext',document.querySelector('output').textContent);
}
function stop() {
  running=false;
  play.textContent='Play orbit';
  cancelAnimationFrame(frame);
}
let frame;
function animate(now) {
  time.value=Math.floor(seconds+(now-start)*.18)%period;
  update();
  frame=requestAnimationFrame(animate);
}
play.onclick=()=>{
  if (running) return stop();
  play.textContent='Pause orbit';
  running=true;
  start=performance.now();
  seconds=Number(time.value);
  frame=requestAnimationFrame(animate);
};
function selectCraft() {
  stop();
  craft=crafts[document.querySelector('input:checked').value];
  period=Math.round(2*PI*Math.sqrt((6371+craft.altitude)**3/398600));
  time.max=period;
  time.value=Math.round(period*.094);
  document.querySelector('#altitude').textContent=craft.altitude+' km';
  document.querySelector('#tilt').textContent=craft.tilt+'°';
  document.querySelector('#period').textContent=Math.round(period/60)+' min';
  document.querySelector('#note').textContent=craft.note;
  paintEarth();
  update();
}
function rotate(degrees) {
  longitude=((degrees+180)%360+360)%360-180;
  paintEarth();
  update();
}
let drag;
globe.onpointerdown=e=>{ globe.setPointerCapture(e.pointerId); drag=[e.clientX,longitude]; };
globe.onpointermove=e=>{ if (drag) rotate(drag[1]-(e.clientX-drag[0])*240/globe.clientWidth); };
globe.onlostpointercapture=()=>drag=null;
globe.onkeydown=e=>{
  if (!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Home','End'].includes(e.key)) return;
  e.preventDefault();
  if (e.key==='Home'||e.key==='End') rotate(e.key==='Home'?-180:179.99);
  else rotate(longitude+(['ArrowLeft','ArrowDown'].includes(e.key)?-10:10));
};
document.querySelector('fieldset').onchange=selectCraft;
time.oninput=()=>{stop();update();};
document.querySelector('#reset').onclick=()=>{
  longitude=20;
  document.querySelector('input[value="0"]').checked=true;
  selectCraft();
};
selectCraft();
document.fonts.ready.then(update);
