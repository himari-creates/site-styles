// Small opaque meshes. Coordinates run right, down, towards the viewer.
window.Solid = (() => {
  const { sin, cos, hypot, PI } = Math
  const sub = (a,b) => a.map((v,i) => v-b[i])
  const dot = (a,b) => a.reduce((s,v,i) => s+v*b[i],0)
  const cross = ([a,b,c],[d,e,f]) => [b*f-c*e,c*d-a*f,a*e-b*d]
  const normal = p => {
    const n = cross(sub(p[1],p[0]),sub(p[2],p[0]))
    return n.map(v=>v/(hypot(...n)||1))
  }
  const series = (n,fn) => Array.from({length:n},(_,i)=>fn(i))
  function extrude(outline, depth=1) {
    const [a,b] = [-depth/2,depth/2].map(z=>outline.map(([x,y])=>[x,y,z]))
    return [a,b,...a.map((p,i)=>{
      const j=(i+1)%a.length
      return [p,a[j],b[j],b[i]]
    })]
  }
  function lathe(profile, steps=24) {
    const rings=profile.map(([r,y])=>series(steps,i=>{
      const t=i*2*PI/steps
      return [r*cos(t),y,r*sin(t)]
    }))
    return rings.slice(1).flatMap((ring,k)=>ring.map((p,i)=>{
      const j=(i+1)%steps, last=rings[k]
      return [p,ring[j],last[j],last[i]].filter((v,n,a)=>hypot(...sub(v,a[(n+1)%4]))>1e-8)
    })).filter(f=>f.length>=3)
  }
  const models=new WeakMap()
  const unit=v=>v.map(x=>x/(hypot(...v)||1))
  // Transport a cross section down the spine. Bisect bends for a shared seam.
  function tube(path,r=.04,n=8){
    const points=path.filter((p,i)=>!i||hypot(...sub(p,path[i-1]))>1e-7)
    if(points.length<2)return []
    const dirs=points.slice(1).map((p,i)=>unit(sub(p,points[i])))
    let u
    const rings=points.map((p,i)=>{
      const a=dirs[i-1]||dirs[0], b=dirs[i]||a
      const t=unit(a.map((v,j)=>v+b[j]))
      if(!u||Math.abs(dot(t,u))>.999)u=Math.abs(t[0])<.9?[1,0,0]:[0,1,0]
      const v=unit(cross(t,u))
      u=cross(v,t)
      return series(n,k=>p.map((x,j)=>x+r*(cos(2*PI*k/n)*u[j]+sin(2*PI*k/n)*v[j])))
    })
    const faces=[rings[0],rings.at(-1)]
    rings.slice(1).forEach((b,i)=>b.forEach((p,j)=>{
      const a=rings[i],k=(j+1)%n
      if(points.length===2)faces.push([a[j],a[k],b[k],p])
      else faces.push([a[j],a[k],p],[p,a[k],b[k]])
    }))
    return faces
  }
  const rods=(pairs,r=.01,n=4)=>pairs.flatMap(pair=>tube(pair,r,n))
  const ring=(radius,r=.06,n=32,sides=8)=>lathe(series(sides+1,i=>
    [radius+r*cos(2*PI*i/sides),r*sin(2*PI*i/sides)]),n)
  const box=(w,h,d,r=0)=>extrude(series(4,i=>{
    const a=i*PI/2
    return series(r?5:1,j=>{
      const t=a+j*PI/8
      return [Math.sign(cos(a+.1))*(w/2-r)+r*cos(t),Math.sign(sin(a+.1))*(h/2-r)+r*sin(t)]
    })
  }).flat(),d)
  const mirror=(faces,axis=0)=>faces.map(f=>f.map(p=>p.map((x,i)=>axis===i?-x:x)).reverse())
  const join=(...meshes)=>meshes.flat()
  function terrain(fn,n=16) {
    const grid=series(n+1,i=>series(n+1,j=>{
      const x=i*2/n-1,z=j*2/n-1
      return [x,-fn(x,z),z]
    }))
    return grid.slice(1).flatMap((row,i)=>row.slice(1).flatMap((d,j)=>{
      const a=grid[i][j], b=row[j], c=grid[i][j+1]
      return [[a,b,d],[d,c,a]]
    }))
  }

  // Partition once by face planes. Split straddlers, marking invented
  // edges so the hidden-line pen never traces a cut through a face.
  function partition(faces) {
    if(!faces.length) return
    const plane=faces.splice(faces.length>>1,1)[0], origin=plane.p[0]
    const distance=p=>dot(plane.n,sub(p,origin))
    const sides=[[],[]], flat=[plane]
    for(const f of faces) {
      const d=f.p.map(distance).map(v=>Math.abs(v)<1e-7?0:v)
      const pos=d.some(v=>v>0), neg=d.some(v=>v<0)
      if(!pos&&!neg) flat.push(f)
      else if(!pos||!neg) sides[+pos].push(f)
      else for(const sign of [-1,1]) {
        const p=[], ink=[]
        f.p.forEach((a,i)=>{
          const j=(i+1)%d.length
          if(sign*d[i]>=0) {
            p.push(a)
            ink.push(f.ink[i] && (d[i]!==0 || sign*d[j]>=0))
          }
          if(d[i]*d[j]<0) {
            p.push(a.map((v,k)=>v+(f.p[j][k]-v)*d[i]/(d[i]-d[j])))
            ink.push(sign*d[j]>0 && f.ink[i])
          }
        })
        sides[+(sign>0)].push({...f,p,ink})
      }
    }
    const branches=sides.map(partition)
    return (eye,paint)=>{
      const near=+(distance(eye)>0)
      branches[1-near]?.(eye,paint)
      flat.forEach(paint)
      branches[near]?.(eye,paint)
    }
  }
  function camera({yaw=0,pitch=0,distance=6,scale=1,x=0,y=0}={}) {
    const a=cos(yaw), b=sin(yaw), c=cos(pitch), d=sin(pitch)
    const eye=[-b*c*distance,d*distance,a*c*distance]
    function rotate([u,v,w]) {
      const z=w*a-u*b
      return [u*a+w*b,v*c-z*d,v*d+z*c]
    }
    function project(point) {
      const [u,v,z]=rotate(point), k=scale*distance/(distance-z)
      return [x+u*k,y+v*k,z]
    }
    return {eye,rotate,project}
  }
  // Rigid local placement, angles in radians around X, Y, then Z.
  function place(faces,at=[0,0,0],[a=0,b=0,c=0]=[]) {
    const rot=camera({pitch:a,yaw:0}).rotate
    return faces.map(face=>face.map(point=>{
      const [x,y,z]=rot(point), u=x*cos(b)+z*sin(b)
      return [u*cos(c)-y*sin(c)+at[0],u*sin(c)+y*cos(c)+at[1],z*cos(b)-x*sin(b)+at[2]]
    }))
  }
  function mount(canvas, mesh, options={}) {
    const ctx=canvas.getContext('2d'), labels=new Map()
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    const events=new AbortController()
    const on=(node,type,fn)=>node.addEventListener(type,fn,{signal:events.signal})
    let visible=false, frame=0, last=0, speed=0, drag, tree, view
    let yaw=options.yaw??-.45, pitch=options.pitch??.35, time=0
    const awake=()=>visible&&!document.hidden&&!events.signal.aborted
    function request() {
      if(awake()&&!frame) frame=requestAnimationFrame(draw)
    }
    let parts, hits=[], spread=0, press, dirty=false
    canvas.dataset.solid=''
    if(options.pixel) canvas.style.imageRendering='pixelated'
    function setMesh(faces) {
      parts=Array.isArray(faces[0])?[{faces}]:faces
      spread=0
      dirty=true
      request()
    }
    function offset(part) {
      const v=part.explode
      return typeof v==='function'?v(spread):(v||[0,0,0]).map(d=>d*spread)
    }
    function rebuild(){
      // Split only when geometry moves. Dragging reuses the same tree.
      tree=partition(parts.flatMap(part=>{
        const delta=offset(part)
        return part.faces.map((face,i)=>{
          const p=face.map(q=>q.map((v,k)=>v+delta[k]))
          return {p,i,part,n:normal(p),ink:p.map(()=>true)}
        })
      }))
      dirty=false
    }
    function explode(t){
      const next=Math.max(0,Math.min(1,t))
      if(next===spread)return
      spread=next
      dirty=true
      request()
    }
    // Reverse paint order makes occluded faces unpickable.
    function pick(x,y) {
      for(let i=hits.length-1;i>=0;i--){
        const [part,path]=hits[i]
        if(ctx.isPointInPath(path,x*ctx.getTransform().a,y*ctx.getTransform().d)) return part
      }
    }
    const patterns=new Map()
    function shading(step){
      if(!patterns.has(step)){
        const tile=document.createElement('canvas')
        tile.width=tile.height=step
        const pen=tile.getContext('2d')
        pen.strokeStyle=options.stroke||'#162935'
        pen.moveTo(-1,step+1);pen.lineTo(step+1,-1);pen.stroke()
        patterns.set(step,ctx.createPattern(tile,'repeat'))
      }
      return patterns.get(step)
    }
    function draw(now) {
      frame=0
      if(!awake())return
      const rect=canvas.getBoundingClientRect(), w=canvas.clientWidth,h=canvas.clientHeight
      if(!w||!h)return
      if(dirty)rebuild()
      const dt=Math.min(48,now-last)
      last=now
      if(reduced.matches) speed=0
      if(!drag&&Math.abs(speed)>.0001){
        yaw+=dt*speed
        speed*=Math.exp(-dt/245)
        request()
      }
      if(options.scroll&&!reduced.matches) {
        const r=(options.scroll===true?canvas:options.scroll).getBoundingClientRect()
        time=Math.max(0,Math.min(1,(innerHeight-r.top)/(innerHeight+r.height)))
      } else time=options.still??0
      const dpr=options.pixel?1/options.pixel:Math.min(devicePixelRatio,2)
      if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
        canvas.width=Math.round(w*dpr)
        canvas.height=Math.round(h*dpr)
      }
      ctx.setTransform(dpr,0,0,dpr,0,0)
      ctx.clearRect(0,0,w,h)
      view=camera({x:w/2,y:h/2,scale:Math.min(w,h)*(options.scale??.34),
        distance:options.distance,yaw:yaw+time*(options.turn??PI),pitch})
      const {eye,rotate,project}=view
      hits=[]
      tree?.(eye,({p,i,n,ink,part})=>{
        const pts=p.map(project)
        const sign=dot(n,sub(eye,p[0]))<0?-1:1
        const light=Math.max(0,sign*dot(rotate(n),[-.48,-.72,.5]))
        const fill=part.fill??options.fill
        const color=typeof fill==='function'?fill(i,light,time,part):fill
        const path=new Path2D()
        pts.forEach(([x,y],k)=>k?path.lineTo(x,y):path.moveTo(x,y))
        path.closePath()
        hits.push([part,path])
        ctx.fillStyle=color||options.paper||'#ec643b'
        ctx.fill(path)
        if(options.hatch && part.hatch!==false && light<.84){
          ctx.fillStyle=shading(Math.max(3,Math.round(options.hatch*(.5+light))))
          ctx.fill(path)
        } else if(!options.paper && typeof fill!=='function'){
          ctx.fillStyle='rgba(0,0,0,'+(.36*(1-light))+')'
          ctx.fill(path)
        }
        if((options.stroke||options.paper||part.stroke) && part.stroke!==false) {
          ctx.strokeStyle=part.stroke||options.stroke||'#162935'
          const pen=part.width??options.width??1
          ctx.lineWidth=typeof pen==='function'?pen(i,light,part):pen
          ctx.lineJoin='round'
          ctx.beginPath()
          pts.forEach(([x,y],k)=>{
            if(!ink[k])return
            ctx.moveTo(x,y)
            const [a,b]=pts[(k+1)%pts.length]
            ctx.lineTo(a,b)
          })
          ctx.stroke()
        }
      })
      for(const [el,{point,part}] of labels){
        const anchor=typeof point==='function'?point(time):point
        const [x,y]=project(part?anchor.map((v,k)=>v+offset(part)[k]):anchor)
        const parent=el.offsetParent||document.documentElement, base=parent.getBoundingClientRect()
        el.style.left=rect.left-base.left-parent.clientLeft+canvas.clientLeft+x+'px'
        el.style.top=rect.top-base.top-parent.clientTop+canvas.clientTop+y+'px'
      }
      options.onDraw?.(view,time)
    }
    function reset(){
      speed=0
      if(!awake()){cancelAnimationFrame(frame);frame=0;drag=null}
      else request()
    }
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;reset()})
    const resize=new ResizeObserver(request)
    on(document,'visibilitychange',reset)
    on(reduced,'change',reset)
    on(window,'resize',request)
    if(options.scroll)on(window,'scroll',()=>{if(!reduced.matches)request()})
    if(options.onPick){
      on(canvas,'pointerdown',e=>{if(e.isPrimary)press=e})
      on(canvas,'pointermove',e=>{if(press&&hypot(e.clientX-press.clientX,e.clientY-press.clientY)>6)press=null})
      on(canvas,'pointercancel',()=>press=null)
      on(canvas,'click',e=>{
        if(!press)return
        press=null
        const part=pick(e.offsetX,e.offsetY)
        if(part)options.onPick(part)
      })
    }
    if(options.drag!==false){
      canvas.tabIndex=0
      canvas.style.touchAction='pan-y pinch-zoom'
      on(canvas,'pointerdown',e=>{
        if(!e.isPrimary)return
        canvas.setPointerCapture(e.pointerId)
        speed=0
        drag=e
      })
      on(canvas,'pointermove',e=>{
        if(e.pointerId!==drag?.pointerId)return
        const dx=(e.clientX-drag.clientX)*.012
        speed=Math.max(-.012,Math.min(.012,dx/Math.max(8,e.timeStamp-drag.timeStamp)))
        yaw+=dx
        drag=e
        request()
      })
      on(canvas,'lostpointercapture',e=>{
        if(!drag||e.timeStamp-drag.timeStamp>80)speed=0
        drag=null
        request()
      })
      on(canvas,'keydown',e=>{
        if(!['ArrowLeft','ArrowRight'].includes(e.key))return
        e.preventDefault()
        speed=0
        yaw+=e.key==='ArrowLeft'?-.22:.22
        request()
      })
    }
    setMesh(mesh)
    io.observe(canvas)
    resize.observe(canvas)
    const model={setMesh,explode,pick,project:p=>view?.project(p), turn(angle){yaw+=angle;request()},
      label(el,point,part){
        labels.set(el,{point,part})
        el.tabIndex=0
        Object.assign(el.style,{position:'absolute',translate:'-50% -50%'})
        request()
        return ()=>labels.delete(el)
      },
      destroy(){models.delete(canvas);events.abort();io.disconnect();resize.disconnect();reset();labels.clear()}}
    models.set(canvas,model)
    return model
  }
  return {camera,mount,place,lathe,extrude,terrain,tube,rods,ring,box,mirror,join,model:canvas=>models.get(canvas)}
})()
