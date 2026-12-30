// Run inside Chrome. A mark selects the subject, never the verdict.
function locate(infer) {
  const css=e=>getComputedStyle(e).transformStyle==='preserve-3d'
  const area=e=>{
    const r=e.getBoundingClientRect()
    return e.checkVisibility({opacityProperty:true,visibilityProperty:true}) &&
      Math.max(0,Math.min(innerWidth,r.right)-Math.max(0,r.left))*Math.max(0,Math.min(innerHeight,r.bottom)-Math.max(0,r.top))
  }
  const largest=nodes=>[...nodes].filter(area).sort((a,b)=>area(b)-area(a))[0]
  const marked=largest(document.querySelectorAll('[data-solid]'))
  // Stacked canvases often put a static sky before a WebGL terrain.
  // Inspect the active program's orientation, excluding camera translation.
  let surface,rotation
  const canvases=marked?.matches('canvas')?[marked]:(marked||document).querySelectorAll('canvas')
  if(infer)for(const canvas of canvases){
    if(!area(canvas))continue
    const gl=canvas.getContext('webgl2')||canvas.getContext('webgl')
    if(!gl||!gl.isEnabled(gl.DEPTH_TEST))continue
    const program=gl.getParameter(gl.CURRENT_PROGRAM)
    if(!program)continue
    const read=[]
    for(let i=0;i<gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS);i++){
      const {name,type}=gl.getActiveUniform(program,i)
      const matrix=type===gl.FLOAT_MAT4||type===gl.FLOAT_MAT3
      if(matrix?!/model|view|world|rot/i.test(name):!/^u?_?(rot(ation)?|yaw|pitch|quaternion)$/i.test(name))continue
      const loc=gl.getUniformLocation(program,name)
      if(!loc)continue
      read.push(()=>{
        const v=gl.getUniform(program,loc)
        if(!matrix)return typeof v==='number'?[v]:Array.from(v)
        const n=type===gl.FLOAT_MAT4?4:3
        return [v[2],v[n+2],v[n*2],v[n*2+1],v[n*2+2]]
      })
    }
    if(read.length){surface=canvas;rotation=()=>read.flatMap(fn=>fn());break}
  }
  const node=marked || surface || largest([...document.querySelectorAll('*')].filter(css)) ||
    (infer && largest(document.querySelectorAll('canvas,svg')))
  if(!node)return null
  const canvas=node.matches('canvas')?node:node.querySelector('canvas')
  const kit=canvas && window.Solid?.model?.(canvas)
  const layers=[node,...node.querySelectorAll('*')].filter(e=>css(e)||(e.parentElement && css(e.parentElement)))
  const planes=layers.filter(e=>{
    const s=getComputedStyle(e)
    return /matrix3d/.test(s.transform)||/^[xy] /.test(s.rotate)||s.translate.split(' ').length===3
  })
  const initial=node.getBoundingClientRect()
  const rect=()=>{
    if(layers.length){
      const r=node.getBoundingClientRect()
      const w=Math.min(innerWidth,initial.width*1.6),h=Math.min(innerHeight,initial.height*1.6)
      return {x:Math.min(innerWidth-w,Math.max(0,(r.left+r.right-w)/2)),
        y:Math.min(innerHeight-h,Math.max(0,(r.top+r.bottom-h)/2)),w,h}
    }
    const r=node.getBoundingClientRect()
    // Keep the same local scale when scrolling crops the subject.
    return {x:r.left,y:r.top,w:r.width,h:r.height}
  }
  window.__depthView={
    kit,rect,
    pose(){
      if(rotation)return rotation()
      if(kit)return [[0,0,0],[1,0,0],[0,0,1]].map(p=>kit.project(p)?.[2]||0)
      return layers.flatMap(e=>{
        const s=getComputedStyle(e),m=new DOMMatrix(s.transform==='none'?'':s.transform)
        // Ignore planar translation, scale and rotation.
        return [m.m13,m.m23,m.m31,m.m32,m.m33,m.m43/100,
          /^[xy] /.test(s.rotate)?parseFloat(s.rotate.slice(2))/60:0]
      })
    }
  }
  const x=Math.max(0,initial.left),y=Math.max(0,initial.top)
  return {x,y,w:Math.min(innerWidth,initial.right)-x,h:Math.min(innerHeight,initial.bottom)-y,
    claimed:!!marked||!!kit,kit:!!kit,css:planes.length>0}
}

// Compare edge structure in model coordinates. Search for a common pan
// before accepting local changes. This also discounts recolouring on hover.
async function compare(frames, sheet) {
  const W=128,H=96
  const tile=document.createElement('canvas'),pen=tile.getContext('2d',{willReadFrequently:true})
  tile.width=W;tile.height=H
  const board=document.createElement('canvas'),ink=board.getContext('2d')
  board.width=1500;board.height=800
  ink.fillStyle='#162426';ink.fillRect(0,0,1500,800)
  for(const [i,f] of frames.entries()){
    const img=new Image()
    img.src='data:image/jpeg;base64,'+f.image
    await img.decode()
    const {x,y,w,h}=f.rect
    if(w<4||h<4){f.edges=[];continue}
    pen.clearRect(0,0,W,H)
    pen.drawImage(img,x,y,w,h,0,0,W,H)
    const a=pen.getImageData(0,0,W,H).data
    const edges=f.edges=[]
    for(let j=1;j<H-1;j++)for(let k=1;k<W-1;k++){
      const p=j*W+k
      let diff=0
      for(let l=p*4;l<p*4+3;l++)diff+=Math.abs(a[l-4]-a[l+4])+Math.abs(a[l-W*4]-a[l+W*4])
      if(diff>90)edges.push(p)
    }
    if(sheet){
      const scale=Math.min(490/w,360/h),cx=i%3*500+250,cy=Math.floor(i/3)*400+183
      ink.drawImage(img,x,y,w,h,cx-w*scale/2,cy-h*scale/2,w*scale,h*scale)
      ink.fillStyle='#fff3d2';ink.font='18px system-ui';ink.textAlign='center'
      ink.fillText(f.label,cx,cy+204)
    }
  }
  function different(a,b){
    if(a.edges.length<12||b.edges.length<12)return false
    // When a camera or CSS plane demonstrably turns, even a symmetric
    // silhouette can reveal new faces. Compare the internal linework too.
    if(a.pose.length){
      const mask=new Set(b.edges)
      return a.edges.filter(p=>!mask.has(p)).length>a.edges.length*.08
    }
    const near=new Uint8Array(W*H)
    for(const p of b.edges) for(let i=-1;i<=1;i++)near.fill(1,p+i*W-1,p+i*W+2)
    // Ignore stationary artwork when testing whether a single moving
    // component accounts for the entire change.
    const moved=a.edges.filter(p=>!near[p])
    if(moved.length<Math.max(10,a.edges.length*.095))return false
    // Reject a translated view even if one side has been clipped.
    for(let dx=0;dx<=W*.48;dx++)for(const x of dx?[dx,-dx]:[0]){
      let n=0,miss=0
      for(const p of moved){
        const col=p%W+x
        if(col<1||col>=W-1)continue
        n++;if(!near[p+x])miss++
      }
      if(n>=moved.length*.55 && miss<n*.095)return false
    }
    return true
  }
  const changes=frames.slice(1,4).filter(f=>{
    const a=frames[0]
    if(a.pose.length && !a.pose.some((v,i)=>Math.abs(v-f.pose[i])>.015))return false
    if(!a.pose.length && (f.rect.y<0 || f.rect.y+f.rect.h>innerHeight) &&
       Math.abs(f.rect.y-a.rect.y)>4)return false
    return a.pose.length ? different(a,f)||different(f,a) : different(a,f)&&different(f,a)
  })
  return {changed:changes.length>=2, jpg:sheet?board.toDataURL('image/jpeg',.91).split(',')[1]:null}
}

export async function probe(c,infer,quick=false){
  const js=(fn,...args)=>c.evaluate('('+fn+')('+args.map(x=>JSON.stringify(x)).join(',')+')')
  const target=await js(locate,infer)
  if(!target)return {missing:true}
  const pause=()=>c.evaluate('new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok(true))))')
  const shot=async label=>{
    await pause()
    const state=await c.evaluate('({rect:__depthView.rect(),pose:__depthView.pose()})')
    return {...state,label,image:(await c.send('Page.captureScreenshot',{format:'jpeg',quality:90})).data}
  }
  const mouse=(type,x,buttons,y=target.y+target.h*.5)=>c.send('Input.dispatchMouseEvent',{type,x,y,
    button:buttons||type==='mouseReleased'?'left':'none',buttons,clickCount:type==='mouseMoved'?0:1})
  const x=target.x+target.w*.43,step=Math.min(64,target.w*.17)
  const settle=async()=>{
    await pause()
    await c.evaluate(`Promise.race([
      Promise.allSettled(document.getAnimations().filter(a=>a instanceof CSSTransition).map(a=>a.finished)),
      new Promise(ok=>setTimeout(ok,750))
    ]).then(()=>true)`)
  }
  await mouse('mouseMoved',x,0)
  await settle()
  // A hover tilt has the same endpoint without holding the button.
  const hover=[]
  if(!target.kit){
    for(let i=1;i<=12;i++){
      await mouse('mouseMoved',x+step*i/4,0)
      if(i%4===0){
        await settle()
        hover.push(await shot('Hover'))
      }
    }
    await mouse('mouseMoved',x,0)
    await settle()
  }
  let frames=[await shot('At rest')]
  await mouse('mousePressed',x,1)
  try{
    for(let i=1;i<=12;i++){
      await mouse('mouseMoved',x+step*i/4,1)
      if(i%4===0)frames.push(await shot('Drag '+Math.round(step*i/4)+' px'))
    }
  }finally{await mouse('mouseReleased',x+step*3,0)}
  let result=await js(compare,frames,false)
  if(result.changed&&hover.length){
    const control=await js(compare,[frames[0],...hover],false)
    if(control.changed)result.changed=false
  }
  let mode='drag'
  if(!result.changed){
    const travel=await c.evaluate(`(()=>{
      let e=document.querySelector('[data-scroller]')||document.scrollingElement
      window.__depthScroll=t=>e.scrollTo({top:t,behavior:'instant'})
      return Math.min(innerHeight*4,e.scrollHeight-e.clientHeight)
    })()`)
    if(travel>5){
      await mouse('mouseMoved',0,0,0)
      await settle()
      const scroll=[await shot('Before scroll')]
      for(const fraction of [.16,.36,.62]){
        await c.evaluate('__depthScroll('+Math.round(travel*fraction)+')')
        scroll.push(await shot('Scroll '+Math.round(travel*fraction)+' px'))
      }
      const test=await js(compare,scroll,false)
      if(test.changed){frames=scroll;result=test;mode='scroll'}
      await c.evaluate('__depthScroll(0)')
    }
  }
  if(quick && (target.claimed || result.changed)){
    if(target.kit){
      await c.evaluate('__depthView.kit.explode(.5)')
      frames.push(await shot('Half apart'))
      await c.evaluate('__depthView.kit.explode(1)')
      frames.push(await shot('Apart'))
    }
    else if(await c.evaluate('typeof window.solidExplode==="function"')){
      for(const amount of [.5,1]){
        await c.evaluate('window.solidExplode('+amount+');true')
        frames.push(await shot(amount===1?'Apart':'Half apart'))
      }
    }
    result.jpg=(await js(compare,frames,true)).jpg
  }
  return {claimed:target.claimed,css:target.css,ok:!!(result.changed&&(infer||target.kit||target.css)),mode,jpg:result.jpg}
}
