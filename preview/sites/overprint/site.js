const form = document.querySelector('form');
const paper = document.querySelector('canvas');
const c = paper.getContext('2d');
const inks = {Red:'#ff3723',Blue:'#2255ff',Lime:'#ade500'};
const key = 'overprint.v1';
const plate = document.querySelector('.plate');
const offset = adjust(plate, 'Plate offset', ()=>{}, {min:-100,max:100,value:38});
offset.name='shift';
offset.defaultValue='38';

function drawPlate(pattern, shift) {
  c.save();
  c.translate(300+shift*1.45,450-shift*.55);
  if (pattern==='Rings') {
    c.lineWidth=17;
    for(let r=19;r<650;r+=32) {
      c.beginPath();
      c.arc(0,0,r,0,Math.PI*2);
      c.stroke();
    }
  } else if (pattern==='Waves') {
    c.rotate(-.32);
    c.lineWidth=16;
    for (let i=-18;i<=18;i++) {
      c.beginPath();
      c.moveTo(-650,i*33);
      c.bezierCurveTo(-60,i*33-580,60,i*33+580,650,i*33-110);
      c.stroke();
    }
  } else {
    c.rotate(.29);
    for (let r=700;r>0;r-=48) {
      c.lineWidth=22;
      c.strokeRect(-r,-r,r*2,r*2);
      c.rotate(.052);
    }
  }
  c.restore();
}

function render() {
  const {headline,pattern,ink,shift}=Object.fromEntries(new FormData(form));
  plate.style.setProperty('--level', (Number(shift)+100)/2+'%');
  plate.style.setProperty('--tint', inks[ink]);
  const title=headline.trim().toUpperCase() || ' ';
  const black='#10100f', tint=inks[ink];
  paper.setAttribute('aria-label',title+' poster with '+pattern.toLowerCase()+' in black and '+ink.toLowerCase());
  c.setTransform(3,0,0,3,0,0);
  c.fillStyle='#fffdf3';
  c.fillRect(0,0,600,800);
  c.fillStyle=black;
  c.font='900 150px Archivo';
  c.letterSpacing='-7px';
  const metrics=c.measureText(title);
  c.save();
  c.translate(21,182);
  c.scale(558/Math.max(1,metrics.actualBoundingBoxLeft+metrics.actualBoundingBoxRight),148/Math.max(1,metrics.actualBoundingBoxAscent+metrics.actualBoundingBoxDescent));
  c.fillText(title,metrics.actualBoundingBoxLeft,-metrics.actualBoundingBoxDescent);
  c.restore();
  c.letterSpacing='0px';
  c.save();
  c.beginPath();
  c.rect(23,204,554,508);
  c.clip();
  c.strokeStyle=tint;
  drawPlate(pattern,Number(shift));
  c.strokeStyle=black;
  drawPlate(pattern,0);
  c.restore();
  c.fillStyle=tint;
  c.beginPath();
  c.arc(48,754,25,0,Math.PI*2);
  c.fill();
  c.fillStyle=black;
  c.beginPath();
  c.arc(83,754,25,0,Math.PI*2);
  c.fill();
  c.font='900 21px Archivo';
  c.fillText(pattern.toUpperCase()+' / '+ink.toUpperCase(),126,762);
  for(let i=0;i<10;i++) for(let j=0;j<3;j++) {
    if((i+j)%2===0) c.fillRect(417+i*16,730+j*16,16,16);
  }
}
function update() {
  render();
  try { localStorage.setItem(key,JSON.stringify(Object.fromEntries(new FormData(form)))); }
  catch { form.querySelector('p').textContent='Settings last until you leave this page.'; }
}
try {
  const saved=JSON.parse(localStorage.getItem(key)||'{}');
  for(const field of ['headline','pattern','ink','shift']) {
    if (typeof saved[field]==='string') form.elements[field].value=saved[field].slice(0,24);
  }
} catch { /* Storage is optional in local file mode. */ }
form.oninput=update;
form.onreset=()=>requestAnimationFrame(update);
form.onsubmit=async event=>{
  event.preventDefault();
  await document.fonts.ready;
  render();
  // Keep the download in the click handler, including in local file mode.
  const link=document.createElement('a');
  link.href=paper.toDataURL('image/png');
  if (link.href==='data:,') return notice('The browser could not save this print.');
  link.download='overprint.png';
  link.click();
  news('PNG ready at 1800 × 2400 pixels.');
};
document.fonts.load('900 150px Archivo').then(render);
