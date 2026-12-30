import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import { browser } from '../site-styles/scripts/look.mjs';
import { root } from '../site-styles/scripts/pins.mjs';

const c = await browser();
try {
  await c.size(900, 700);
  const js = c.evaluate;
  // IntersectionObserver, ResizeObserver and the following paint can span
  // several frames. Wait on the state under test, never assume a frame rate.
  async function until(condition) {
    const end = Date.now() + 4000;
    while (!(await js(condition))) {
      assert(Date.now() < end, 'No frame satisfying ' + condition);
      await wait(25);
    }
  }
  for (const file of ['zdog.min.js', 'solid.js'])
    await js(readFileSync(join(root, 'kit', file), 'utf8') + '\n;true');
  await js(`
    document.body.innerHTML='<main style="position:relative;height:3000px"><canvas id="test" style="width:400px;height:400px"></canvas><button id="word">Read</button></main>'
    const canvas=document.querySelector('canvas'), label=document.querySelector('button')
    const point=[.75,0,.1], mesh=Solid.extrude([[-.9,-1],[.9,-1],[.9,1],[-.9,1]],.2)
    let frames=0,progress
    const book=Solid.mount(canvas,mesh,{scroll:true,onDraw:(view,t)=>{frames++;progress=t}})
    book.label(label,point)
    const at=()=>Math.abs(parseFloat(label.style.left)-book.project(point)[0])<.01
    const painted=()=>canvas.getContext("2d").getImageData(200,200,1,1).data[3]>0
    true`);
  await until('frames>0');
  assert(await js('!!window.Zdog&&painted()&&at()&&label.tabIndex===0&&frames>0'));
  await js('const first=label.style.left; book.turn(.65)');
  await until('first!==label.style.left');
  assert(await js('at()&&first!==label.style.left'));
  await js('const before=progress;scrollTo(0,120)');
  await until('progress>before');
  assert(await js('progress>before&&at()'));
  await js('scrollTo(0,950)');
  await wait(200);
  const asleep = await js('book.turn(.5);frames');
  await wait(110);
  assert.equal(await js('frames'), asleep);
  await js('scrollTo(0,0)');
  await until('frames>' + asleep);
  assert((await js('frames')) > asleep);
  let stamp = Date.now() / 1000;
  const mouse = (type, x) =>
    c.send('Input.dispatchMouseEvent', {
      type,
      x,
      timestamp: (stamp += 0.016),
      y: 120,
      button: 'left',
      buttons: type === 'mouseReleased' ? 0 : 1,
    });
  await mouse('mousePressed', 80);
  await mouse('mouseMoved', 145);
  await mouse('mouseReleased', 145);
  const released = await js('frames');
  await until('frames>' + released);
  const drifting = await js('label.style.left');
  await until('label.style.left!==' + JSON.stringify(drifting));
  assert.notEqual(await js('label.style.left'), drifting);
  await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await until('progress===0');
  const still = await js('scrollTo(0,60);frames');
  await wait(130);
  assert.equal(await js('frames'), still);
  assert(await js('progress===0&&painted()&&at()'));
  for (const geometry of [
    'Solid.lathe([[0,1],[.8,1],[1,0],[.45,-1]],24)',
    'Solid.terrain((x,z)=>.5-x*x-z*z,12)',
  ]) {
    const previous = await js('frames');
    await js('book.setMesh(' + geometry + ')');
    await until('frames>' + previous);
    assert(await js('canvas.getContext("2d").getImageData(0,0,400,400).data.some(x=>x)'));
  }
  await js(`book.destroy()
    const quad=z=>[[-1,-1,z],[1,-1,-z],[1,1,-z],[-1,1,z]]
    // Force a delayed first frame so the old fixed 160ms sample would
    // still see the previous terrain, independently of machine load.
    const raf=window.requestAnimationFrame
    window.requestAnimationFrame=fn=>raf(t=>setTimeout(()=>fn(t),210))
    let drawn=false
    const cross=Solid.mount(canvas,[quad(.5),quad(-.5)],{yaw:0,pitch:0,onDraw:()=>drawn=true,fill:i=>i?'blue':'red'})
    const pixel=x=>canvas.getContext('2d').getImageData(x,200,1,1).data`);
  await until('drawn');
  assert(await js('pixel(125)[0]===255&&pixel(275)[2]===255'));
  await js('window.requestAnimationFrame=raf;cross.destroy()');
  await js(`
    const base={id:'base',faces:mesh,fill:'red'}
    const cap={id:'cap',faces:Solid.place(mesh,[0,0,.5]),explode:[2,0,0],fill:'blue'}
    let picked,draws=0
    const assembly=Solid.mount(canvas,[base,cap],{pixel:2,yaw:0,pitch:0,scale:.15,hatch:6,
      onDraw:()=>draws++,onPick:part=>picked=part.id})
    assembly.label(label,[0,0,.5],cap)
  `);
  await until('draws>0');
  assert(await js("canvas.width===200&&assembly.pick(200,200)===cap&&assembly.pick(1,1)===undefined"));
  await c.send('Input.dispatchMouseEvent',{type:'mousePressed',x:205,y:205,button:'left',clickCount:1});
  await c.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:205,y:205,button:'left',clickCount:1});
  assert.equal(await js('picked'),'cap');
  await js('assembly.explode(1)');
  await until('parseFloat(label.style.left)>310');
  assert(await js('assembly.pick(200,200)===base&&assembly.pick(330,200)===cap'));
  await js('assembly.destroy()');
  assert(await js(`(() => {
    const {tube,ring,box,rods,join,mirror}=Solid
    const bent=tube([[0,0,0],[0,1,0],[1,1,0]],.04)
    const mesh=join(bent,mirror(bent),box(1,1,.5,.1),ring(1,.05))
    return mesh.flat(2).every(Number.isFinite) && mesh.length>300 &&
      rods([[[0,0,0],[1,0,1]],[[0,0,0],[1,1,0]]]).length===12
  })()`));
  await js(`const wires=Solid.mount(canvas,[
    {id:'across',faces:Solid.rods([[[-1,0,0],[1,0,0]]],.09),fill:'red'},
    {id:'up',faces:Solid.rods([[[0,-1,.3],[0,1,.3]]],.09),fill:'blue'}
  ],{yaw:0,pitch:0,stroke:'black',width:(i,l)=>1.2-l})`)
  await until('wires.pick(200,200)?.id==="up"')
  await js('wires.turn(Math.PI)')
  await until('wires.pick(200,200)?.id==="across"')
  await js('wires.destroy()')
  assert.deepEqual([...c.errors], []);
  console.log('PASS geometry, split faces, projection, labels, inertia, sleep and reduced motion');
} finally {
  await c.close();
}
