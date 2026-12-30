# Let the parts take you there

Load `solid.js`. Put a canvas and its part buttons in a positioned parent. Size the canvas in CSS. Give each destination a real button, 52px tall with 18px words. Mark the cap button `data-part="cap"`. Keep the labelled `data-home` object outside the turning model. Coordinates run right, down, towards you.

```js
const canvas = document.querySelector('canvas'), button = document.querySelector('[data-part=cap]')
const shell = {id:'shell', faces:Solid.extrude([[-1,-1],[1,-1],[1,1],[-1,1]],.3)}
const cap = {id:'cap', explode:[0,-1,0],
  faces:Solid.place(Solid.lathe([[0,-.2],[.45,-.2],[.45,.2],[0,.2]]),[0,0,.4],[Math.PI/2])}
const open = part => { if (part === cap) location.hash = part.id }
const model = Solid.mount(canvas,[shell,cap],{
  scale:.37, paper:'#fff4d6',stroke:'#282120',hatch:6,onPick:open
})
model.label(button,[0,0,.6],cap)
button.onclick = () => open(cap)
model.explode(.8)
```

Wire up a drag on the part itself to separate it. Map the pull to a fraction from zero to one. Skip the slider. Change pages instantly. With `routes.js`, call `go(part.id, button)` for the matching part instead of assigning the hash. Each explode vector gives full travel, or supply a function of that fraction. Labels follow. Picking honours hidden faces. Use convex faces and modest segment counts. Dragging reuses the depth tree. Rebuild only when parts move.

For pixels replace paper and hatch with `pixel:3` and give parts a fill. For a sticky canvas, pass its tall parent as `scroll`. For a travelling canvas use `scroll:true`. Set `still` to a scroll fraction for reduced motion. Call `model.destroy()` on removal.

## At the bench

```js
const bent = Solid.tube([[0,0,0],[0,1,0],[.3,1.3,0],[1,1.3,0]],.05)
const tyre = Solid.ring(1,.1) // radius, thickness radius, around Y
const wires = Solid.rods([[[0,0,0],[1,0,0]],[[0,0,0],[0,0,1]]],.012)
const grip = Solid.box(.8,.3,.2,.1) // width, height, depth, corner
const twin = Solid.mirror(bent) // across X
const frame = {faces:Solid.join(bent,twin,wires),stroke:'#422',width:(i,light)=>1.4-light}
```

Sample tight bends with extra points. Keep wires cheap with four sides. Set a part’s stroke to false for painted metal. For the apart view give each part an explode vector.

From the skill directory run `node scripts/look.mjs DIR --solid` to see the drag or scroll in four frames. The kit also shows half and full separation when parts have explode vectors. On custom models use `data-solid` and optionally expose `window.solidExplode = fraction => model.explode(fraction)` for the apart views.
