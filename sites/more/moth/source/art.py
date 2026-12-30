import math,random
random.seed(12)
def path(d,c='none',s='none',w=1):return f'<path d="{d}" fill="{c}" stroke="{s}" stroke-width="{w}" stroke-linejoin="round"/>'
def circ(x,y,r,c):return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{c}"/>'
def g(tr,s):return f'<g transform="{tr}">{s}</g>'
def svg(v,s):return f'<svg viewBox="{v}" aria-hidden="true">{s}</svg>'
gold='#efc088';pink='#e5a4bb';ink='#16152d'
colors=['#a4dfc2','#fbad71','#dfbc89','#ba98df','#fc7765','#fff5df','#a8baff','#ef9c69','#c8bf7a','#beb1d1','#ead7ac']
def moth(i,c=None):
 c=c or colors[i%11]
 t=ink if c!='currentColor' else '#e6e6e1'
 wing=path('M0 4Q50 -1 57 33Q58 46 40 46L47 64Q17 53 6 22Z',c,t,2)+path('M3 5Q35 -37 95 -47Q104 -45 92 -17L85 2Q80 16 58 16Q30 15 3 5',c,t,2)
 wing+=path('M10 4Q55 -17 92 -42M21 1L79 8M30 -15Q43 -13 46 12M13 10Q30 31 42 40M45 -28Q60 -26 65 13M76 -41Q88 -32 77 9','none',t,1.8)
 wing+=path('M9 5Q33 13 56 16Q40 24 34 39Z',t)+circ(63,-13,11,t)+circ(63,-13,7,c)+circ(64,-14,4,t)+circ(43,30,6,t)+circ(43,30,3,c)
 wing+=''.join(circ(78+j*2,-2-j*6,2,t) for j in range(5))
 wing+=path('M3 -5Q8 -32 27 -36Q14 -25 3 -5',c,c,1)
 return wing+g('scale(-1 1)',wing)+path('M0 -13Q15 0 0 37Q-15 0 0 -13',c,t,2)+circ(0,-8,5,c)
def lamp():
 return '''<defs><radialGradient id="light"><stop stop-color="#ffd879" stop-opacity=".8"/><stop offset="1" stop-color="#ffab45" stop-opacity="0"/></radialGradient></defs><circle class="shine" cx="0" cy="122" r="98" fill="url(#light)"/><g fill="none" stroke="currentColor" stroke-width="3"><path d="M0 0V51M-22 64Q0 30 22 64M-13 56H13M-42 85L-29 162H29L42 85M-42 85H42M-18 89L-13 162M18 89L13 162M-40 168H40"/><path d="M-50 88L-20 62H20L50 88Z" fill="currentColor"/><path d="M-29 162L-9 179H9L29 162Z" fill="currentColor"/></g><path class="wick" d="M-38 91H38L26 159H-26Z"/><path d="M-18 90L-13 160M18 90L13 160" fill="none" stroke="currentColor" stroke-width="3"/>'''
def twig():
 b=''
 for k in range(4):
  x=65+k*70;y=891-k*45
  s=path('M0 0Q-125 -140 -42 -275Q8 -370 -28 -449','none','#ac89aa',2)
  for j in range(14):
   u=j/14;v=1-u
   px=-250*v*u-42*u*u;py=-280*v*u-275*u*u
   leaf=path('M0 0Q29 -49 67 -43Q58 -6 0 0','#303958','#9f87ae',1)+path('M1 -2L61 -40','none','#a48faa',1)
   s+=g(f'translate({px} {py}) scale({(-1)**j*.78} .78) rotate({j*7-53})',leaf)
  for l in range(4):
   flower=''.join(g(f'rotate({r*72})',path('M0 0Q-32 -31 -5 -54Q30 -46 0 0','#7c496c','#e3a5b7',1.7)+path('M0 0L-4 -47','none',pink)) for r in range(5))+circ(0,0,7,gold)
   s+=g(f'translate({-28-l*12} {-449+l*53}) rotate({23*l}) scale({1-l*.19})',flower)
  b+=g(f'translate({x} {y}) rotate({k*11-32}) scale({1.5-k*.29})',s)
 return b
def garden():
 branch=twig()
 deco=branch+g('translate(1440 0) scale(-1 1)',branch)
 for j in range(170):
  x=random.randrange(1440);y=random.randrange(800)
  if 340<x<1100 and 138<y<710:continue
  deco+=g(f'translate({x} {y}) scale({random.random()**4+.14})',path('M0 -12Q1 0 8 0Q0 1 0 12Q-1 0 -8 0Q0 -1 0 -12',gold))
 for x,y,k,r,s in [(277,207,1,-23,1.13),(1140,301,0,24,1),(1280,133,3,35,.43),(384,594,3,-30,.5),(1070,645,1,26,.45),(162,369,0,-29,.38)]:
  deco+=g(f'translate({x} {y}) rotate({r}) scale({s})',moth(k))
 return svg('0 0 1440 800',deco)
def engraving(k):
 stuff=''
 for i in range(70):
  x=random.randrange(1200);y=random.randrange(114)
  stuff+=path(f'M{x} {y}h{random.randrange(12,82)}','none','#99958a',.6)
 for i in range(8):
  if k==0 and i in (3,4):continue
  stuff+=g(f'translate({72+151*i} {54+random.randrange(-8,8)}) rotate({random.randrange(-20,20)}) scale({random.uniform(.43,.76)})',moth(i,'currentColor'))
 if not k:stuff+=g('translate(600 -12) scale(.67)',lamp())
 return svg('0 0 1200 116',stuff)
