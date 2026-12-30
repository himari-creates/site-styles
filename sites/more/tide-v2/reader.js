const poems = [
 ['Low tide',
  'The sea has left its pockets\nturned inside out on the sand.\nA key, a shell, a silver fish\nno longer than my hand.',
  'I put the fish back first.\nThe key I carry home.\nAll evening, door by door,\nI try it on the foam.'],
 ['Night train',
  'Each kitchen by the railway\nis lit for half a second.\nIn one, a woman lifts a cup\nand holds it to the glass.',
  'For miles I keep her company,\nmy face against the pane.\nWe drink from opposite sides\nof the same small square of rain.'],
 ['Orchard',
  'My father twists an apple\nuntil the branch lets go.\nHe shows me where the August sun\nhas left a little gold.',
  'Years later, at the market,\nI turn one in my palm.\nMy wrist remembers everything\nhe never wrote down.'],
 ['Blue hour',
  'A ladder leans against the sky\nbehind the empty pool.\nThe swallows take their final dip\nwhere water used to be.',
  'I sit upon the diving board\nuntil the lights come on.\nA hundred windows fill the deep\nwith squares of lemon tea.'],
 ['First snow',
  'All night the town is busy\nerasing its own name.\nBy morning even the river\nis a crease in a white sheet.',
  'Then out across the garden\nin small uneven type,\na blackbird writes a sentence\nand flies off with the end.'],
 ['Porch light',
  'A moth is at the screen again,\nsewing the dark to the light.\nI leave the needle to its work\nand take my book inside.',
  'By dawn the thread is broken.\nA sliver of the day\nhas slipped beneath the kitchen door\nand found me where I lay.']
]
const select = document.querySelector('select')
const home = document.querySelector('.home')
const key = s => s.toLowerCase().replace(' ','-')
poems.forEach(([title],n)=>select.add(new Option(title,n)))
let current=0
function show(n){
 current=(n+poems.length)%poems.length
 const [title,first,last]=poems[current]
 document.title=title+' · '+document.body.dataset.style
 document.querySelector('h1').textContent=title
 document.querySelector('.first').textContent=first
 document.querySelector('.last').textContent=last
 select.value=current
 home.href='../index.html#'+key(title)
 document.documentElement.style.setProperty('--tone',current*33+'deg')
 window.scrollTo(0,0)
}
function turn(n){
 show(n)
 history.replaceState(null,'','#'+key(poems[current][0]))
}
select.onchange=()=>turn(+select.value)
document.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>turn(current+Number(b.dataset.step)))
addEventListener('keydown',e=>{
 if(e.target===select||e.metaKey||e.altKey||e.ctrlKey)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault()
  turn(current+(e.key==='ArrowRight'?1:-1))
 }
})
function fromLink(){show(Math.max(0,poems.findIndex(([title])=>key(title)===location.hash.slice(1))))}
addEventListener('hashchange',fromLink)
fromLink()
