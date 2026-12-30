import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,writeFileSync,copyFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {browser,depthCheck,pageURL} from '../site-styles/scripts/look.mjs'
import {root} from '../site-styles/scripts/pins.mjs'

const dir=mkdtempSync(join(tmpdir(),'depth-fixture-'))
const c=await browser()
try {
  await c.size(900,700)
  copyFileSync(join(root,'kit/solid.js'),join(dir,'solid.js'))
  async function check(html,script='',quick=false){
    writeFileSync(join(dir,'index.html'),`<!doctype html><style>
      body{margin:0;perspective:850px}#model{width:420px;height:320px;margin:80px auto}
      .box{transform-style:preserve-3d}.box i{position:absolute;inset:0;background:#a43;transform:translateZ(90px)}
      .box b{position:absolute;inset:0;background:navy;transform:rotateY(90deg) translateZ(210px)}
      </style>${html}<script src="solid.js"></script><script>${script}</script>`)
    await c.navigate(pageURL(dir))
    const result=await depthCheck(c,dir,quick)
    assert.deepEqual([...c.errors],[])
    return result
  }
  assert.match((await check('<p>Older site</p>')).note,/No verified solid/)
  assert.match((await check('<svg data-solid width="150" height="100"><circle r="50"/></svg>')).fault,/depth/)
  writeFileSync(join(dir,'ideas.md'),'Make the whole subject turn.')
  const flat='<svg id="model" data-solid><rect width="170" height="160"/><circle cx="220" cy="130" r="100"/></svg>'
  assert.match((await check(flat)).fault,/depth/)
  assert.match((await check(flat,'onpointermove=e=>{if(e.buttons)model.style.translate=e.clientX/3+"px"}')).fault,/depth/)
  assert.match((await check(flat,'onpointermove=e=>{if(e.buttons)model.lastChild.setAttribute("cx",e.clientX)}')).fault,/depth/)
  const claimed='const mesh={};function project(){};'
  assert.match((await check(flat,claimed+'onpointermove=e=>{if(e.buttons)model.lastChild.setAttribute("cx",e.clientX/2)}')).fault,/depth/)
  assert.match((await check(flat,claimed+'onpointermove=e=>{model.style.filter="brightness(.4)"}')).fault,/depth/)
  const canvas='<canvas id="model" style="display:block"></canvas>'
  const solid='const kit=Solid.mount(model,[{faces:Solid.box(2,1,.8,.1)},{faces:Solid.place(Solid.box(.5,.5,.5),[.5,0,.55]),explode:[0,1,0]}],'
  const hand=await check(canvas,solid+'{})',true)
  assert.match(hand.note,/drag/)
  assert(hand.jpg.length>1000)
  const css='<div class="box" id="model"><i></i><b></b></div>'
  const drag='onpointermove=e=>{if(e.buttons)model.style.transform="rotateY("+(e.clientX-390)+"deg)"}'
  assert.match((await check(css,drag)).note,/drag/)
  assert.match((await check(css,'onpointermove=e=>{if(e.buttons)model.style.transform="translateX("+e.clientX/4+"px)"}')).fault,/depth/)
  const hoverOnly=css+'<div style="height:950px"></div>'
  assert.match((await check(hoverOnly,drag.replace('if(e.buttons)',''))).fault,/depth/)
  const scroll=await check('<main style="height:2000px">'+canvas.replace('display:block','display:block;position:sticky;top:40px')+'</main>',
    solid+'{drag:false,scroll:document.querySelector("main"),turn:6})')
  assert.match(scroll.note,/scroll/)
  assert.match((await check('<p>Plain</p>')).fault,/No solid/)
  writeFileSync(join(dir,'ideas.md'),'No solid: It suits the style.')
  assert.match((await check('<p>Plain</p>')).fault,/Style alone/)
  writeFileSync(join(dir,'ideas.md'),'No solid: The user requires a static print proof.')
  assert.match((await check('<p>Plain</p>')).note,/static print proof/)
  assert.match((await check(flat)).fault,/depth/)
  await c.size(1440,900)
  await c.navigate(pageURL(join(root,'board/sites/24-contour')))
  assert.match((await depthCheck(c,dir)).note,/Turn in depth observed/)
  console.log('PASS physical drag, scroll, CSS depth, pan, false mark and exceptions')
} finally {
  await c.close()
  rmSync(dir,{recursive:true,force:true})
}
