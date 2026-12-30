const $=s=>document.querySelector(s);
const puzzles=`PRESS A crowd, a machine, or a corps of reporters.
OLIVE A small fruit with a branch of peace.
BRICK A small part of a city wall.
TRAIN It might have a conductor or trail behind a gown.
CLOUD It can hold rain or your files.
PRINT A detective might dust for one.
FLAME A candle wears one like a crown.
ROBIN A red-breasted visitor.
CHAIR A meeting might have one at the head.
NIGHT The hours that hide the sun.
MAPLE A tree with a sweet spring harvest.
STORM Its eye can be surprisingly calm.
CLOCK Two hands, yet it cannot clap.
RIVER It runs between banks.
GRAPE A fruit often found in a bunch.
SHEET It can cover a bed or carry a headline.
SPOON A soup companion.
STONE Throw one to make ripples.
BRUSH A painter’s tool.
PEARL A treasure in a shell.
BREAD It rises before breakfast.
FIELD A farmer and a scientist both work in one.
LIGHT It travels faster than sound.
CROWN A royal headpiece.
DREAM A story told in sleep.
PLANT A factory or a fern.
SHELL A home carried by a snail.
FRAME A border around a portrait.
WATCH A timekeeper on your wrist.
TOWER A tall landmark on the skyline.
LATCH A small fastening on a gate.
CHESS A battle on sixty-four squares.
FLUTE A woodwind often made of silver.
APPLE A fruit with a core.
VOICE A singer’s instrument.
STAMP A little picture that pays for a journey.
BLOOM What a flower does in spring.
BLANK An empty space to fill.
WHEEL It turns on an axle.
COAST Where land meets the sea.
COVER The outside of a book.
TRACK A path or a song on a record.
HORSE A rider’s companion.
MOUSE A tiny visitor with a long tail.
POINT A pencil has one when sharpened.
SHADE A cool refuge on a sunny day.
SUGAR A sweet addition to coffee.
LEMON A yellow citrus fruit.
SCALE A fish has many, a kitchen may have one.
SOUND It travels in waves to your ears.
WATER It makes up most of the ocean.
HEART A suit with a pulse.
PAPER A sheet made from pulp.
HOUSE A place to live or a chamber of government.
CABLE A wire that can carry news.
STAGE Where actors take a bow.
BOARD A plank or a panel of directors.
CRANE A bird or a machine for lifting.
TIGER A striped hunter.
SCOPE The extent of an investigation.
SPACE The gap between words.
DRAFT An early version of a story.
NOVEL A long work of fiction.
FLASH A burst of light from a camera.
QUILL A writing tool made from a feather.`.split('\n');
const date=new Date(), day=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000;
const theme=document.documentElement.dataset.template;
const storeKey='missingInk-'+theme;
const index=(day+{'blueprint':13,'console':31,'frutiger-aero':47,'swatchbook':6,'faceplate':56}[theme])%puzzles.length;
$('time').textContent=date.toLocaleDateString('en-US',{month:'short',day:'numeric'});
$('#issue').textContent=day-20000;
let records={};
try{records=JSON.parse(localStorage[storeKey]||'{}')}catch{}
const fresh=i=>({i,rows:[],hint:false});
const daily=records[day]??=fresh(index);
let game=daily, draft='', answer, clue;
const modal=$('dialog'), ranks=['','miss','near','hit'];
function save(){try{localStorage[storeKey]=JSON.stringify(records)}catch{}}
function grade(word,target){
 const pool=[...target], grades=[1,1,1,1,1];
 [...word].forEach((c,i)=>{if(c===pool[i]){grades[i]=3;pool[i]=null}});
 [...word].forEach((c,i)=>{const j=pool.indexOf(c);if(grades[i]===1&&j>=0){grades[i]=2;pool[j]=null}});
 return grades;
}
function show(html){
 $('#details').innerHTML=html;
 modal.showModal();
}
$('#close').onclick=()=>modal.close();
function statistics(){
 const games=Object.values(records).filter(g=>g.done);
 let streak=0,k=daily.done?day:day-1;
 while(records[k--]?.won)streak++;
 const won=games.filter(g=>g.won);
 $('#summary').innerHTML=[['Played',games.length],['Solved',won.length],['Streak',streak]].map(([name,value])=>'<div><strong>'+value+'</strong>'+name+'</div>').join('');
 $('#chart').innerHTML=[1,2,3,4,5].map(n=>{
 const count=won.filter(g=>g.rows.length===n).length;
 return '<div>'+n+'<span style="width:'+Math.max(9,80*count/(won.length||1))+'%">'+count+'</span></div>';
 }).join('');
}
for(const row of ['QWERTYUIOP','ASDFGHJKL','!ZXCVBNM<']){
 const line=document.createElement('div');
 for(const c of row){
  const b=document.createElement('button');
  const key=c==='!'?'Enter':c==='<'?'Backspace':c;
  b.textContent=c==='!'?'ENTER':c==='<'?'⌫':c;
  b.ariaLabel=key;b.dataset.key=key;
  b.onclick=()=>{b.blur();type(key)};
  line.append(b);
 }
 $('#keys').append(line);
}
function practice(){
 let i;
 do{i=Math.floor(Math.random()*puzzles.length)}while(i===index||i===game.i);
 switchTo(fresh(i));
}
function switchTo(next){
 modal.close();game=next;draft='';
 const entry=puzzles[game.i];answer=entry.slice(0,5);clue=entry.slice(6);
 $('#mode').textContent=game===daily?'Daily Puzzle':'Practice Puzzle';
 $('#practice').textContent=game===daily?'Play practice →':'← Daily puzzle';
 render();
}
$('#practice').onclick=()=>game===daily?practice():switchTo(daily);
function hint(){game.hint=true;save();render()}
$('#reveal').onclick=hint;
function result(){
 show('<h2>'+(game.won?'Puzzle solved!':'Out of guesses')+'</h2><p>'+(game.won?'You found <b>'+answer+'</b> in '+game.rows.length+' of 5 guesses.':'The missing word was <b>'+answer+'</b>.')+'</p><button class="boxed" id="more">New practice puzzle</button>');
 $('#more').onclick=practice;
}
function render(){
 const best={};let html='';
 for(let i=0;i<5;i++){
  const word=game.rows[i], grades=word&&grade(word,answer);
  for(let j=0;j<5;j++){
   const current=!game.done&&i===game.rows.length;
   const letter=word?.[j]||(current?draft[j]:'')||'';
   if(word)best[letter]=Math.max(best[letter]||0,grades[j]);
   const style=word?ranks[grades[j]]:current?(j===draft.length?'cursor':'current'):'';
   html+='<b class="'+style+'" aria-label="'+letter+' '+style+'">'+letter+'</b>';
  }
 }
 $('#board').innerHTML=html;
 document.querySelectorAll('[data-key]').forEach(b=>b.className=b.dataset.key.length>1?'wide':ranks[best[b.dataset.key]||0]);
 $('#notice').innerHTML=game.done?'<button>View result</button>':'';
 if(game.done)$('#notice button').onclick=result;
 $('#clue').textContent=game.hint?clue:'';
 $('#reveal').hidden=game.hint;
 statistics();
 if($('#log')){
  $('#count').textContent=game.rows.length+' / 5';
  $('#log').textContent='> puzzle.start()\n  length: 5\n  attempts: 5\n\n'+game.rows.map(w=>'> '+w+'\n  '+grade(w,answer).map(n=>['','–','?','✓'][n]).join('  ')).join('\n\n')+'\n'+(game.done?'Session ended.':'> '+draft+'_');
 }
}
function type(key){
 if(game.done)return;
 if(key==='Enter'){
  const error=draft.length<5?'Enter five letters':!dictionary.has(draft)&&draft!==answer?'Word not in dictionary':game.rows.includes(draft)?'Already printed':'';
  if(error){$('#notice').textContent=error;return}
  game.rows.push(draft);game.won=draft===answer;draft='';
  game.done=game.won||game.rows.length===5;save();
  if(game.done)result();
 }else if(key==='Backspace')draft=draft.slice(0,-1);
 else if(draft.length<5)draft+=key.toUpperCase();
 render();
}
document.addEventListener('keydown',e=>{
 if($('.game').closest('article').hidden||modal.open||e.metaKey||e.ctrlKey||e.altKey||document.querySelector('[data-settings-open],[data-search-open],[data-nav-open]')||e.defaultPrevented)return;
 if(e.key==='Enter'&&!draft&&e.target.closest('button,a')&&e.target.matches(':focus-visible'))return;
 if(/^[a-z]$/i.test(e.key)||['Enter','Backspace'].includes(e.key)){e.preventDefault();type(e.key)}
});
switchTo(daily);

// Refresh the edition even after the browser has slept overnight.
function checkEdition(){
 if(new Date().toDateString()!==date.toDateString())location.reload();
}
setInterval(checkEdition,15000);
window.addEventListener('focus',checkEdition);
