const main=document.querySelector('main')
const sections={'':'Front page',ferry:'Ferry & weather',letters:'Letters',ads:'Small ads',archive:'Archive'}
const dates=n=>new Date(2026,11,n).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'})
const seal=`<svg class="seal" viewBox="0 0 140 140" aria-label="Evening edition" role="img">
<defs><path id="north" d="M19 71a51 51 0 0 1 102 0"/><path id="south" d="M10 69a60 60 0 0 0 120 0"/><filter id="wear"><feTurbulence baseFrequency=".34" numOctaves="3" result="noise"/><feDisplacementMap in="SourceGraphic" in2="noise" scale="2.1"/></filter></defs>
<g filter="url(#wear)" fill="currentColor"><g fill="none" stroke="currentColor"><circle cx="70" cy="70" r="67" stroke-width="3"/><circle cx="70" cy="70" r="63"/><circle cx="70" cy="70" r="43" stroke-width="2"/><circle cx="70" cy="47" r="7" stroke-width="4"/></g>
<text><textPath href="#north" startOffset="50%">EVENING</textPath></text><text><textPath href="#south" startOffset="50%">EDITION</textPath></text>
<path d="M68 54h4l2 8 14-1v6l-14-1 1 26q13-3 18-14l-6 1 11-11 3 17-5-4Q91 96 70 103 49 96 44 81l-5 4 3-17 11 11-6-1q5 11 18 14l1-26-14 1v-6l14 1Z"/>
<path id="star" d="m16 63 2 5 6 1-5 3 1 6-4-4-5 4 1-6-4-3 6-1Z"/><use href="#star" x="108"/></g></svg>`
const reports=`School choir takes to the water|The children sang from the car deck as the ferry nosed into the harbour.|A broken boiler put the school hall out of action. Captain Reid offered a dry stage on the moored Bracken Belle and the audience brought folding chairs.
A new roof for Market Hall|Slaters set the last blue stone in place just before the rain.|Stallholders spent six weeks trading under canvas. When the doors open on Saturday, the fishmonger will be back in the far corner by the pump.
Postbags come home by trawler|A fault on the mail boat left three bags of island post on the mainland.|The crew of the Linnet found room between their empty boxes. By four the post office had sorted every letter and put the parcels in the window.
Grey seal pups fill West Bay|Wardens counted eleven new arrivals on the shingle this morning.|The footpath above the bay stays open. From the old sheep gate walkers can watch the seals without crossing the beach.
First frost whitens the common|The pond froze at its edges overnight and the last dahlias bowed their heads.|On Quarry Road the grit lorry made two passes before the school bus came through. The driver left a fresh bin of salt at the bend.
A piano for the reading room|Six neighbours carried an upright piano through the library doors today.|It came from the old inn, where Elsie May played for dances for forty years. She has agreed to give the first recital next Sunday.
Pier divers recover the bell|A brass bell lost in the February storms is back on dry land.|Two divers found it half buried beneath a coil of chain. The date on its rim settled a long argument on the quay. It was cast in 1898.
Island bakers share the oven|A cracked flue sent Mill Lane’s morning loaves across town.|At the hotel kitchen, trays of rolls took turns with the breakfast bacon. All but a dozen loaves reached the shop before nine.
The long walk to East Ness|Volunteers have cleared the last stretch of the coastal path.|A fallen ash had blocked the stile since October. Its trunk now makes a seat with a clear view to the skerries.
Lantern parade fills Mill Lane|Paper fish and a great red whale floated above the crowd at dusk.|The whale took four people to carry. At the harbour steps the children held their lanterns low to double the procession in the water.
Winter boat goes back to work|The Bracken Belle sailed on time after ten days in the yard.|The new ramp came down quietly enough for the gulls to stay put. Engineers will be on board for the first week.
A record haul of beach glass|Children at South Strand sorted two buckets of sea glass by colour.|Among the green and amber was a single ruby shard. The school will set it at the heart of a mosaic for the new porch.
Rooks desert the church elms|The village woke to an unfamiliar quiet after a night of gales.|Birdwatchers traced the missing flock to the sheltered copse behind the creamery. The old nests remain intact.
Net loft opens for winter|The loft above the chandlery has become a shared workshop.|There are two benches for mending pots and a long table for cutting sailcloth. A key hangs behind the shop counter.
Orchard gives up its last apples|The last of the island russets went through the press at noon.|Three families took turns on the handle. The juice will be bottled at the farm and shared among the pickers.
A safe berth for the Linnet|The harbour crew has fitted a new mooring on the inner wall.|Skipper Rose Bell brought the boat alongside at high water. The spot leaves room for the ambulance launch at every tide.
Snow on the high road|A thin fall brought the afternoon bus to a halt at the saddle.|Passengers finished the climb on foot while two farmers cleared the road. The return service ran half an hour late.
Christmas trees come ashore|The last mainland trees arrived on the noon crossing.|A spruce too tall for the cabin made the trip strapped to the rail. It now stands outside the village hall.
The clock strikes true again|A worn pin kept the town clock seven minutes slow all autumn.|Watchmaker Fred Hall cut a replacement from a strip of brass. The first accurate chime drew applause from the bus queue below.
A warm room at the quay|The old ticket office opened today with a stove and twelve chairs.|Ferry staff will unlock the room before the first sailing. Passengers can leave a book on the shelf or take one for the crossing.
Solstice swimmers brave the sound|Twenty swimmers met at South Strand for the shortest dip of the year.|They were out of the water before the kettle boiled. The oldest swimmer, Jean Cross, has made the dip every year since 1982.
Market stays open by lamplight|Traders kept their stalls until six for mainland commuters.|A late ferry brought a final rush for smoked haddock. The last wreath went to the driver of the village bus.
A sack of wishes for the keeper|Children walked to North Point with letters for the lighthouse crew.|Each envelope held a drawing of the dark tower with its beam restored. The crew pinned them round the kitchen.
Carols carry across the harbour|Two choirs sang from opposite sides of the water at dusk.|The west quay took the first verse and the fish sheds answered. A single ship’s horn held the last note.
Christmas dinner for the watch|Hot plates reached every islander on harbour duty today.|Inn staff packed the dinners in wool-lined baskets. The last basket went by launch to the two men aboard the survey boat.
Boxing Day race ends in a tie|Two sisters crossed the line together after a muddy run round the headland.|The judges offered a second lap. Both runners took the joint prize of a fruit cake and cut it on the spot.
Last panes fitted at North Point|The lantern room is watertight again after a week of tricky glazing.|Each curved pane went up the stair in a padded sling. The crew can now start the final tests on the lens.
A trial turn for the great lens|Engineers spent the afternoon winding the clockwork at North Point.|The lens completed its first full turn in six weeks. Tonight the crew will check the bearings before the lamp is lit tomorrow.
The light returns to North Point|After six weeks in darkness, the island’s oldest lighthouse shines again over Bracken Sound.|At twenty past four, keeper Nell Shaw pulled the brass lever and sent a white beam across the sound. Down on the quay, a crowd in winter coats counted the seconds until it came round again.|“I’ve heard that gear turning in my sleep for thirty years,” Shaw said. “The quiet was the hardest part.”|A November gale broke three panes in the lantern room and drove salt water into the bearings. The crew stripped the mechanism by hand while a temporary beacon marked the reef.|The first vessel to pass under the restored light was the Bracken Belle. Her master sounded one long blast for the keepers on the gallery.`.split('\n').map(s=>s.split('|'))
const diary=`Village hall|Choir parents can collect the folding chairs from the side door until eight.
Harbour office|Applications for winter moorings close at noon on Friday. Bring your boat’s measurements.
Post office|The sorting room will stay open until seven for parcels too large for the van.
West Bay|The wardens have left a telescope at the lookout for anyone who wants a closer view of the pups.
Quarry Road|The evening bus will use the lower road until the ice clears.
Library|The piano tuner would like an hour of quiet tomorrow. The children’s group will meet upstairs.
Net loft|The recovered bell will be on view from ten tomorrow. Please bring any old pictures of the pier.
Mill Lane|The bakery is taking bread orders at the hotel until the mason has finished with the flue.
Walking club|Meet by the pump at nine tomorrow for the first circuit of the reopened path. Bring a packed lunch.
Lantern workshop|Please return bamboo poles to the school porch. The gardeners will use them for beans in spring.
West Quay|Bicycles now board by the new ramp. Wait at the painted sign until the last car has cleared the deck.
School Lane|The mosaic class needs a pair of tile nippers. Leave a name with the school secretary before Friday.
Churchyard|The tree surgeon will inspect the two old elms tomorrow. Use the entrance beside the rectory.
Chandlery|Bring a blunt knife to the loft at seven for a lesson in sharpening. Stones will be provided.
High Farm|Clean glass bottles with screw caps wanted for apple juice. Leave them in the crate beside the gate.
Harbour steps|The lower landing will be closed for an hour at low water while the crew fits new fenders.
Bus depot|Passengers who left shopping on the afternoon bus can collect it from the driver before eight.
Village square|The tree lights go on at six. Children may hang decorations on the lower branches.
Clock tower|The watchmaker will show the old mechanism to visitors tomorrow. Meet at the iron gate at eleven.
Ticket office|The waiting room needs books for young readers. The agent will take donations on the morning shift.
South Strand|A green towel and a pair of spectacles were left on the sand. Both are at the bathing hut.
Market Hall|Tomorrow’s fish auction starts at eight. The east door will be open from half past seven.
North Point|Visitors are asked to keep the upper track clear for a delivery of lamp oil in the morning.
Village church|The midnight service begins at half past eleven. The choir will sing from the west gallery.
The inn|A cold supper is laid out in the snug for crews coming off watch after nine.
Running club|The race marshals have hung wet coats to dry in the pavilion. Collect them before Sunday practice.
Coastal path|The diversion around the lighthouse ends at noon tomorrow when the last of the staging comes down.
Harbour wall|The best view of tomorrow’s lighting will be from the public steps. Keep the lifeboat slip clear.`.split('\n').map(row=>row.split('|'))
const letters=[
['A seat for the last ferry','Mairi Bell','West Quay','My father used to wait for the evening boat on the wooden bench by the ticket office. Since the bench went for repairs he has stayed home.','The new waiting room is warm, but you cannot see the boat turn the point from there. Could we have the bench back before the first long evenings of spring?'],
['Leave the seaweed be','Tom Venn','South Strand','Every winter someone suggests clearing the strand of kelp. Spend ten minutes there at low tide and watch the turnstones feeding.','By March the sea will have done the clearing for us. In the meantime there are plenty of dry stones above the tide line for a walk.'],
['Who made our bell?','Jo Reed','School Lane','The date on the recovered bell reminded me of a photograph in my mother’s album. It shows four men outside a foundry with the bell at their feet.','If anyone can put names to the other three men beside my grandfather, I will bring the photograph to the reading room on Saturday.'],
['Thanks from the loft','Peter Gray','Mill Lane','On Monday I left my torn sail in the net loft and went downstairs for thread. By the time I got back two strangers had set to work on it.','I never caught their names. There is a tin of ginger biscuits on the bench for them.']]
const stock=[['For sale','Clinker dinghy','Twelve feet, sound hull, two oars and a new cover. £340.','Ask for Will at the boatyard.'],['Wanted','Wool for a winter rug','Small ends of any colour, especially red. Happy to collect.','Leave word for Meg at the bakery.'],['Services','Clock repairs','Mantel and longcase clocks cleaned and set to time. House calls on Fridays.','Fred Hall, 8 Church Street.'],['Lost & found','Silver brooch found','In the shape of a curlew, picked up near the ferry steps.','Enquire at the ticket office.'],['For sale','Kitchen table','Pine, seats six, one ink stain. £45 or swap for a smaller one.','See Ruth at 4 East Row.'],['Wanted','A lift to choir','From High Farm on Thursday evenings. Can share petrol costs.','Ask for Ed at Market Hall.']]
const escapeText=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const stored=k=>{try{return JSON.parse(localStorage.getItem(k))||[]}catch{return []}}
let ads=stored('tidingsAds')
const button=(url,label)=>`<a class="k-button k-second" href="#${url}">${label}</a>`
const art='<canvas class="cut" aria-label="Woodcut of North Point lighthouse above the sound at sunset" role="img"></canvas>'
function mast(page,n){
return `<header><div class="mast"><a class="date" href="#archive"><b>Bracken Island</b><em>${dates(n)}</em></a><h1 class="k-title"><a href="#" data-home>The Tidings</a></h1>${seal}</div><nav class="k-menu" aria-label="Newspaper">${Object.entries(sections).map(([k,v])=>`<a href="#${k}" ${k===page?'aria-current="page"':''}>${v}</a>`).join('')}</nav></header>`}
function front(n){
let [title,deck]=reports[n-1]
return `<a class="lead" href="#report/${n}"><div><h2 class="k-title">${title}</h2><p class="k-lead">${deck}</p><span class="k-button k-second">Read full story</span></div>${art}</a>`+(n===29?`<section class="briefs">${[['ferry','Ferry & weather','Next sailing at 6:30 pm','The Bracken Belle is running on time. A clear evening with a light westerly breeze.'],['letters','Letters','“A seat for the last ferry”','Mairi Bell writes from West Quay about the missing bench.'],['ads','Small ads','Clinker dinghy for sale','Twelve feet, sound hull, two oars and a new cover. £340.']].map(([k,t,h,p])=>`<a href="#${k}"><h3 class="k-title">${t}</h3>${vignettes[k]}<b>${h}</b><p>${p}</p></a>`).join('')}</section>`:`<section class="daynote"><h3 class="k-title">${diary[n-1][0]}</h3><p>${diary[n-1][1]}</p></section><div class="k-row">${button('archive','Choose another paper')}${button('','Tonight’s front page')}</div>`)
}
function report(n){
let [title,deck,...copy]=reports[n-1]
return `<article class="reading"><h2 class="k-title">${title}</h2><p class="k-lead">${deck}</p><em>By Anna Croft, ${dates(n)}</em>${n===29?art:''}${copy.map(p=>'<p>'+p+'</p>').join('')}${button(n===29?'':'paper/'+n,'Back to the front page')}</article>`
}
function archive(){return `<section class="archive"><h2 class="k-title">December 2026</h2><p>Choose a date to open that evening’s paper.</p><div class="calendar">${'Mon Tue Wed Thu Fri Sat Sun'.split(' ').map(s=>'<b>'+s+'</b>').join('')}<span></span>${reports.map(([title],i)=>`<a class="k-button ${i===28?'k-second':''}" href="#paper/${i+1}" aria-label="${dates(i+1)}, ${title}">${i+1}</a>`).join('')}<span>30</span><span>31</span></div><p>The next edition comes out on 30 December at five.</p></section>`}
function correspondence(i){let [h,name,place,...text]=letters[i];return `<div class="split"><aside><h2 class="k-title">Letters</h2><nav class="k-menu stack">${letters.map(([title],j)=>`<a href="#letters/${j}" ${i===j?'aria-current="page"':''}>${title}</a>`).join('')}</nav></aside><article class="k-card letter"><h3 class="k-title">${h}</h3><p><em>Dear Editor,</em></p>${text.map(p=>'<p>'+p+'</p>').join('')}<b>${name}</b><br><em>${place}</em></article></div>`}
function choice(name,values){return `<div class="k-choice" role="radiogroup" aria-label="${name}"><div>${values.map((s,i)=>`<label><input type="radio" name="${name}" value="${s}" ${!i?'checked':''}>${s}</label>`).join('')}</div></div>`}
function ferry(){return `<div class="split crossing"><article><h2 class="k-title">Ferry times</h2><p>Bracken Belle takes 35 minutes across the sound. Boarding closes five minutes before departure.</p>${choice('Departure',['From Bracken','From Fairport'])}<div id="times"></div></article><aside class="k-card">${vignettes.ferry}<h3 class="k-title">Clear tonight, 7°C</h3><p>Westerly wind at 9 knots. Slight seas, with good visibility through the last crossing.</p><b>High water at 8:42 pm</b><p>Temperatures will fall to 4°C overnight. Expect showers around breakfast.</p></aside></div>`}
function times(){let back=document.querySelector('input:checked').value==='From Fairport';document.querySelector('#times').innerHTML=`<table><thead><tr><th>Departs</th><th>Arrives</th><th>Service</th></tr></thead><tbody>${(back?[['5:40 pm','6:15 pm'],['7:20 pm','7:55 pm'],['9:20 pm','9:55 pm']]:[['6:30 pm','7:05 pm'],['8:30 pm','9:05 pm']]).map(([a,b])=>`<tr><td>${a}</td><td>${b}</td><td>On time</td></tr>`).join('')}</tbody></table>`}
const listing=([type,h,p,contact],i)=>`<article class="k-card"><em>${escapeText(type)}</em><h3 class="k-title">${escapeText(h)}</h3><p>${escapeText(p)}</p><b>${escapeText(contact)}</b>${i<ads.length?`<button class="k-button" data-remove="${i}">Remove my ad</button>`:''}</article>`
function classifieds(){return `<div class="k-row"><h2 class="k-title">Small ads</h2>${button('place','Place an ad')}</div><section class="listings">${[...ads,...stock].map(listing).join('')}</section>`}
function desk(){return `<form class="split"><div class="k-stack"><h2 class="k-title">Place an ad</h2>${choice('Category',['For sale','Wanted','Services','Lost & found'])}${['Headline','Description','Contact'].map((s,i)=>`<label class="k-field">${s}${i===1?'<textarea rows="4" maxlength="300"':'<input maxlength="'+(i?90:48)+'"'} name="${s}" required>${i===1?'</textarea>':''}</label>`).join('')}</div><aside><div id="proof"></div><p>Your ad and draft are saved only in this browser. Other readers won’t see them.</p><button class="k-button k-second">Place in small ads</button></aside></form>`}
function setup(){
let form=main.querySelector('form'),fields=['Category','Headline','Description','Contact']
let draft=stored('tidingsDraft')
draft.forEach((v,i)=>form.elements[fields[i]].value=v)
function preview(){let data=fields.map(k=>form.elements[k].value.trim());main.querySelector('#proof').innerHTML=listing(data.map((v,i)=>v||fields[i]));try{localStorage.setItem('tidingsDraft',JSON.stringify(data))}catch{}return data}
preview();form.oninput=preview;form.onsubmit=e=>{e.preventDefault();let data=preview();if(data.includes(''))return notice('Please fill in each part of your ad.');try{localStorage.setItem('tidingsAds',JSON.stringify([data,...ads]));localStorage.removeItem('tidingsDraft')}catch{return notice('This browser could not save your ad. Check your storage settings.')}ads.unshift(data);go('ads');news('Ad placed in this browser.')}}
main.addEventListener('click',e=>{let el=e.target.closest('[data-remove]');if(!el)return;let next=ads.filter((_,i)=>i!==+el.dataset.remove);try{localStorage.setItem('tidingsAds',JSON.stringify(next))}catch{return notice('This browser could not remove the ad.')}ads=next;el.closest('article').remove();news('Ad removed.')})
const vignette=paths=>`<svg viewBox="0 0 140 85" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">${paths}</svg>`
const water='<path d="M4 69q12-5 24 0t24 0 24 0 24 0 31 0M18 75l34 1m9-2 42 1m-66 5h45m20-2 20-1"/>'
const vignettes={
ferry:vignette(`<path fill="currentColor" d="M10 50l55 4 65-10-14 20H25Z M49 32l-3-17h13l2 17Z"/><path d="M22 51V38h80l8 9M38 38V29h49v9M30 29h64M74 29V8m-5 7h12M73 10l15 5-14 2M25 46h78" /><path stroke-width="5" stroke-dasharray="5 3" d="M26 43h74M41 34h42"/><path stroke="var(--paper)" d="M18 55l45 4 59-10"/>${water}`),
letters:vignette(`<g transform="rotate(-12 65 45)"><path fill="var(--paper)" d="M21 22h93v54H21Z"/><path d="m21 22 48 38 45-38M21 76l36-26m57 26L80 51M26 71l27-21M24 29l44 35 42-34"/><path stroke-dasharray="1 3" stroke-width="6" d="M24 72h87"/></g><path fill="currentColor" d="M73 54Q95 5 135 2L121 23l-16 6 10-1-11 10-18 4Z"/><path stroke="var(--paper)" d="M77 49l49-40"/><path d="M66 61l14-15"/>`),
ads:vignette(`<path fill="currentColor" d="M10 42Q53 57 129 37L112 63Q48 72 24 60Z"/><path stroke="var(--paper)" d="M16 47q42 12 108-5M21 52q40 12 99-4M26 57q37 11 91-4"/><path d="M11 43q42-10 117-6M50 48l41-37 10-4-6 9-42 32M70 45l40-32 12-4-5 8-42 29M36 40l16 6m22-9 19 5"/>${water}`)}
let print
const go=routes(hash=>{
let [p,id]=hash.split('/'),n=['paper','report'].includes(p)&&reports[+id-1]?+id:29
let page=p==='place'?'ads':n!==29?'archive':Object.hasOwn(sections,p)?p:''
let content=p==='report'?report(n):p==='archive'?archive():p==='letters'?correspondence(letters[+id]?+id:0):p==='ferry'?ferry():p==='ads'?classifieds():p==='place'?desk():front(n)
main.innerHTML=mast(page,n)+'<div class="body">'+content+'</div><footer><a href="#" data-home>The Tidings</a><em>Bracken Island is fictional. All sailings and forecasts are invented.</em></footer>'
let cut=main.querySelector('canvas')
if(cut){if(!print){carve(cut);print=cut}else{cut.width=2000;cut.height=1200;cut.getContext('2d').drawImage(print,0,0)}}
if(p==='place')setup()
if(p==='ferry'){times();main.querySelector('.k-choice').onchange=times}
return {title:(p==='report'?reports[n-1][0]:n!==29?dates(n):sections[page])+' | The Tidings',focus:main.querySelector('h2')}
})
