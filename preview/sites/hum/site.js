const $=s=>document.querySelector(s), main=$('main')
const pages=['Play','Lessons','My tunes','Timetable'], hashes=['','lessons','tunes','timetable']
const symbols={Record:'<circle cx="12" cy="12" r="8"/>',Play:'<g fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="6.5" cy="12" r="5"/><circle cx="17.5" cy="12" r="5"/><path d="M6.5 17h11"/></g><circle cx="6.5" cy="12" r="1.4"/><circle cx="17.5" cy="12" r="1.4"/>',Stop:'<rect x="4" y="4" width="16" height="16" rx="2"/>',Save:'<path fill-rule="evenodd" d="M2 2h16l4 4v16H2zm5 1v6h10V3zm-1 10v7h12v-7z"/>'}
const icon=t=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">'+symbols[t]+'</svg>'+t
const read=k=>JSON.parse(localStorage.getItem('hum-'+k)||'[]')
function write(k,v){try{localStorage.setItem('hum-'+k,JSON.stringify(v));return true}catch{notice('The browser could not save this. Check local storage space.');return false}}
const letters='AWSEDFTGYHUJKOLP;',names='C C♯ D D♯ E F F♯ G G♯ A A♯ B C C♯ D D♯ E'.split(' ')
const settings={Tone:38,Echo:17,Volume:66}
let ctx, recording=false, take=read('draft'), start, playing=false,timers=[],active=new Map(),page,lesson,answer=[]
function sound(c,n,s,when=c.currentTime,duration){
 const osc=c.createOscillator(),gain=c.createGain(),filter=c.createBiquadFilter(),delay=c.createDelay(),wet=c.createGain()
 osc.type='sawtooth';osc.frequency.value=261.626*2**(n/12)
 filter.frequency.value=480*2**(s.Tone/21);delay.delayTime.value=.24;wet.gain.value=s.Echo*.007
 osc.connect(filter).connect(gain).connect(c.destination);gain.connect(delay).connect(wet).connect(c.destination)
 gain.gain.setValueAtTime(0,when);gain.gain.linearRampToValueAtTime(s.Volume*.0018,when+.018);osc.start(when)
 const release=()=>{const end=duration?when+duration:Math.max(when+.06,c.currentTime);gain.gain.setTargetAtTime(0,end,.052);osc.stop(end+.33)}
 if(duration)release()
 return release
}
function audio(){ctx??=new AudioContext();ctx.resume()}
function wave(n=0){
 const line=$('#trace');if(!line)return
 let d=''
 for(let x=0;x<=300;x++){let a=x/300*Math.PI*(4.6+n*.22);d+=(x?'L':'M')+x+','+(50-31*Math.sin(a)-settings.Tone*.08*Math.sin(3*a))}
 line.setAttribute('d',d)
}
function key(n){return $('[data-n="'+n+'"]')}
function press(id,n){
 if(active.has(id)||!key(n)||playing)return
 audio();const stop=sound(ctx,n,settings),time=performance.now()
 key(n).classList.add('down');wave(n)
 let note
 if(recording){if(!take.length)start=time;note={n,t:(time-start)/1000,d:.2,s:{...settings}};take.push(note);meter()}
 active.set(id,{stop,n,time,note})
 if(lesson)check(n)
}
function lift(id){
 const a=active.get(id);if(!a)return
 a.stop();active.delete(id);if(a.note)a.note.d=Math.max(.08,(performance.now()-a.time)/1000)
 if(![...active.values()].some(v=>v.n===a.n))key(a.n)?.classList.remove('down')
 if(!active.size)wave()
}
function releaseAll(){for(const id of active.keys())lift(id)}
addEventListener('blur',releaseAll)
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.repeat||$('dialog')||e.target.matches('input:not([type=range]),textarea'))return
 const n=letters.indexOf(e.key.toUpperCase());if(n>=0)press(e.code,n)
})
addEventListener('keyup',e=>lift(e.code))
function instrument(){
 let white=0
 return '<section class="machine" aria-label="Synthesizer">'+ '<i class="screw"></i>'.repeat(4)+
 '<div class="panel"><div class="scope glass"><svg viewBox="0 0 300 100" preserveAspectRatio="none"><path id="trace" fill="none" stroke="#ffc34e" stroke-width="3.5"/></svg><output hidden></output></div><div class="dials">'+Object.keys(settings).map(k=>'<div class="dial"><div class="ring" data-name="'+k+'"><div class="knob"></div></div>'+k+'</div>').join('')+
 '</div><div class="transport">'+['Record','Play','Save'].map((t,i)=>'<button class="k-button" id="'+['rec','play','save'][i]+'">'+icon(t)+'</button>').join('')+'</div><div class="speaker"><div class="grill"></div><div class="bands"></div></div></div><div class="keys">'+names.map((name,n)=>{
 const black=name.includes('♯');if(!black)white++
 return '<button data-object class="k-button key '+(black?'black':'')+'" style="--x:'+white*10+'%" aria-label="'+name+(4+Math.floor(n/12))+' on '+letters[n]+'" data-n="'+n+'">'+letters[n]+'</button>'
 }).join('')+'</div></section>'
}
function setup(){
 document.querySelectorAll('.ring').forEach(el=>{
 const k=el.dataset.name
 adjust(el,k,v=>{settings[k]=v;el.firstChild.style.setProperty('--a',v*2.7-135+'deg');el.title=k+' '+v+'%';wave()},{value:settings[k],at:(x,y)=>Math.max(0,Math.min(1,.5+Math.atan2(x-.5,.5-y)*180/Math.PI/270))})
 })
 for(const b of document.querySelectorAll('.key')){
 b.onpointerdown=e=>{if(e.button)return;e.preventDefault();b.setPointerCapture(e.pointerId);press(e.pointerId,+b.dataset.n)}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>lift(e.pointerId)
 b.onclick=e=>{if(e.detail===0){press(b,+b.dataset.n);setTimeout(()=>lift(b),300)}}
 }
 $('#rec').onclick=()=>{
 if(recording)return finish()
 halt()
 if(take.length)return promptBox('Replace this take?','Save the current take first if you want to keep it.','Replace and record',begin)
 begin()
 }
 $('#play').onclick=()=>{if(recording)finish();if(playing)halt();else playback(take,$('#play'))}
 $('#save').onclick=()=>{if(recording)finish();halt();if(!take.length)return news('Press Record and play a tune first.')
 promptBox('Save your tune','Tunes stay in this browser on this device.','Save tune',name=>{
 if(write('tunes',[{name,notes:take},...read('tunes')])){take=[];write('draft',take);news('Saved to My tunes')}
 },'Tune name')}
}
function promptBox(title,text,action,fn,label){
 const form=document.createElement('form');form.className='k-stack'
 form.innerHTML='<h3 class="k-title">'+title+'</h3><div>'+text+'</div>'+(label?'<label class="k-field">'+label+'<input required maxlength="55" name="entry" autocomplete="off"></label>':'')+'<button class="k-button k-second">'+action+'</button>'
 const box=notice(form,title)
 form.onsubmit=e=>{e.preventDefault();let value=form.elements.entry?.value.trim();if(label&&!value)return news('Please enter a name.');box.close();fn(value)}
}
function meter(){let m=$('.scope output');m.hidden=!recording;m.textContent=take.length?'Recording':'Play a key'}
function begin(){take=[];recording=true;$('#rec').innerHTML=icon('Stop');meter()}
function finish(){releaseAll();recording=false;write('draft',take);$('#rec').innerHTML=icon('Record');meter();if(take.length)news('Take ready to play or save.')}
let reset
function halt(){timers.forEach(clearTimeout);timers=[];releaseAll();reset?.();reset=null;playing=false}
function lengthOf(notes){return Math.max(...notes.map(a=>a.t+a.d))}
function playback(notes,button,blind=false){
 if(!notes.length)return news('Press Record and play a tune first.')
 halt();audio();playing=true
 const old=button.innerHTML,click=button.onclick
 button.innerHTML=button.id==='play'?icon('Stop'):'Stop';button.onclick=halt
 reset=()=>{button.innerHTML=old;button.onclick=click}
 const later=(f,t)=>timers.push(setTimeout(f,t*1000))
 notes.forEach(({n,t,d,s},i)=>{
 later(()=>{const stop=sound(ctx,n,s||settings);active.set(i,{stop,n});if(!blind)key(n)?.classList.add('down');wave(n)},t)
 later(()=>lift(i),t+d)
 })
 later(halt,lengthOf(notes)+.12)
}
const lessons=[
 ['Two steps up','Start on A. Find the next two higher white keys.',[0,2,4]],
 ['Coming home','Start on G. Walk down to the note on A.',[7,5,4,2,0]],
 ['Skip a key','Listen for the gaps. Start on A and skip a white key each time.',[0,4,7,4,0]],
 ['A little tension','Start on D. Try the black key just below it.',[4,3,4,7]],
 ['High and low','Find two notes that sound alike a long way apart. Start on A.',[0,12,12,0]],
 ['Call and answer','Start on S. Hum the two halves before you play them.',[2,5,9,7,5,4,2]]
]
function lessonPage(){
 return '<div class="study"><div><h1 class="k-title">Lessons</h1><nav>'+lessons.map((l,i)=>'<a class="k-link" href="#lessons/'+(i+1)+'" '+(lesson===l?'aria-current="page"':'')+'>'+l[0]+(read('done').includes(i)?' ✓':'')+'</a>').join('')+'</nav></div><article class="k-card stock"><h3 class="k-title">'+lesson[0]+'</h3><p>'+lesson[1]+'</p><div class="k-row"><button id="hear" class="k-button k-second">Listen</button><strong id="feedback" role="status">Play it back by ear.</strong></div></article></div>'+instrument()
}
function check(n){
 let seq=lesson[2],f=$('#feedback')
 if(n!==seq[answer.length]){answer=[];f.textContent='Try again from the start.';return}
 answer.push(n);f.textContent=answer.map(i=>letters[i]).join('   ')
 if(answer.length===seq.length){
 let i=lessons.indexOf(lesson);write('done',[...new Set([...read('done'),i])]);answer=[]
 f.innerHTML='You got it! '+(i<5?'<a class="k-link" href="#lessons/'+(i+2)+'">Next lesson</a>':'Try a tune of your own.')
 }
}
async function download(t){
 const rate=44100,c=new OfflineAudioContext(1,Math.ceil((lengthOf(t.notes)+.7)*rate),rate)
 t.notes.forEach(a=>sound(c,a.n,a.s,a.t,a.d))
 const samples=(await c.startRendering()).getChannelData(0),buf=new ArrayBuffer(44+samples.length*2),view=new DataView(buf)
 function str(pos,s){[...s].forEach((v,i)=>view.setUint8(pos+i,v.charCodeAt(0)))}
 str(0,'RIFF');str(8,'WAVEfmt ');str(36,'data')
 ;[[4,buf.byteLength-8],[16,16],[24,rate],[28,rate*2],[40,buf.byteLength-44]].forEach(([i,v])=>view.setUint32(i,v,true))
 ;[[20,1],[22,1],[32,2],[34,16]].forEach(([i,v])=>view.setUint16(i,v,true))
 samples.forEach((s,i)=>view.setInt16(44+i*2,Math.max(-1,Math.min(1,s))*32767,true))
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([buf],{type:'audio/wav'}));link.download=t.name+'.wav';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
function intro(title,copy){return '<div class="intro"><h1 class="k-title">'+title+'</h1><p>'+copy+'</p></div>'}
function library(){
 let tunes=read('tunes')
 main.innerHTML=intro('My tunes','Saved in this browser. Download a WAV file to keep a copy.')+'<section class="k-stack library"></section>'
 if(!tunes.length)$('.library').innerHTML='<div class="empty"><div class="cassette rubber"><i class="roller"></i><i class="roller"></i></div><p>Press Record, play a few notes, then press Save.</p><a href="#" class="k-button k-second">Play the synth</a></div>'
 tunes.forEach((t,i)=>{
 const row=document.createElement('article');row.className='k-card k-row'
 row.innerHTML='<div class="cassette rubber"><i class="roller"></i><i class="roller"></i></div><h3 class="k-title"></h3><button class="k-button k-second">Play</button><button class="k-button">Download WAV</button><button class="k-link">Delete</button>'
 row.querySelector('h3').textContent=t.name
 const [p,d,x]=row.querySelectorAll('button');p.onclick=()=>playback(t.notes,p);d.onclick=()=>download(t).catch(()=>notice('Unable to render this recording. Try a shorter take.'));x.onclick=()=>promptBox('Delete tune?','This removes the saved recording from this browser.','Delete tune',()=>{halt();tunes.splice(i,1);write('tunes',tunes);library()})
 $('.library').append(row)
 })
}
function timetable(){
 main.innerHTML=intro('Timetable','One room, six synthesizers. Each hour costs £15 and includes an instrument.')+'<section class="schedule k-card"><p>These are sample classes. Booking requests stay in this browser and don’t reserve a seat with the school.</p></section>'
 const requests=read('requests')
 for(let d=1;d<=14;d++){
 const date=new Date();date.setDate(date.getDate()+d)
 const item=({2:['First sounds','6 pm'],4:['Bass by ear','7 pm'],6:['Find a melody','11 am']})[date.getDay()]
 if(!item)continue
 const day=date.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}),id=date.toDateString(),saved=requests.find(r=>r.id===id)
 const row=document.createElement('div');row.className='session'
 row.innerHTML='<strong>'+day+'</strong><span>'+item[1]+'</span><b>'+item[0]+'</b><button class="k-button '+(saved?'':'k-second')+'">'+(saved?'View request':'Book a place')+'</button>'
 row.lastChild.onclick=()=>{
 const subject=day+' at '+item[1]+' · £15'
 if(saved)promptBox(item[0],subject+'<p></p>','Remove request',()=>{write('requests',requests.filter(r=>r.id!==id));timetable()})
 else promptBox(item[0],subject+'<p>This saves a request on this device only. It won’t be sent to Hum.</p>','Save request',name=>{if(write('requests',[...requests,{id,name}])){timetable();news('Request saved on this device.')}},"Your name")
 if(saved)$('dialog[open] form p').textContent='Local request for '+saved.name
 }
 $('.schedule').append(row)
 }
}
routes(hash=>{
 if(recording)finish();halt();answer=[];lesson=null
 const [slug,index]=hash.split('/');page=Math.max(0,hashes.indexOf(slug))
 $('.k-menu').innerHTML=pages.map((p,i)=>'<a href="#'+hashes[i]+'" '+(i===page?'aria-current="page"':'')+'>'+p+'</a>').join('')
 if(!page)main.innerHTML=intro('Play it by ear.','Hum is a one-room school for learning the synthesizer.')+instrument()+'<p class="hint"><svg viewBox="0 0 36 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><rect x="1.5" y="2" width="33" height="20" rx="4"/><path d="M6 8h3m2 0h3m2 0h3m2 0h3m2 0h3M6 12h3m2 0h3m2 0h3m2 0h3m2 0h3M11 17h14"/></svg>Tap the keys or use your computer keyboard.</p>'
 if(page===1){
 lesson=lessons[index-1]||lessons[0];main.innerHTML=lessonPage()
 $('#hear').onclick=()=>{if(recording)finish();answer=[];$('#feedback').textContent='Play it back by ear.';playback(lesson[2].map((n,i)=>({n,t:i*.51,d:.34})),$('#hear'),true)}
 }
 if(page<2)setup()
 if(page===2)library()
 if(page===3)timetable()
 return {title:pages[page]+' | Hum',focus:$('h1')}
})
