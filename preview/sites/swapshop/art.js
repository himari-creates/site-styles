// Layers of chipped bark, pores and fine grain, lit from the upper left.
function cork(){
 const c=document.createElement('canvas'),s=720
 c.width=c.height=s
 const g=c.getContext('2d')
 let seed=43
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 g.fillStyle='#c88b55';g.fillRect(0,0,s,s)
 for(let n=0;n<86000;n++){
  let x=rand()*s,y=rand()*s,r=rand()**3*4+.4
  g.fillStyle=rand()<.52?'rgba(255,217,163,'+rand()*.48+')':'rgba(77,32,9,'+rand()*.41+')'
  g.beginPath()
  for(let j=0;j<7;j++){let a=j*.9;g.lineTo(x+Math.sin(a)*r*(rand()+.4),y+Math.cos(a)*r*(rand()+.3))}
  g.closePath();g.fill()
 }
 const im=g.getImageData(0,0,s,s)
 for(let i=0;i<im.data.length;i+=4){let v=(rand()-.5)*47;for(let j=0;j<3;j++)im.data[i+j]+=v}
 g.putImageData(im,0,0)
 c.toBlob(blob=>document.body.style.setProperty('--bark','url('+URL.createObjectURL(blob)+')'),'image/jpeg',.94)
}
cork()
const art={
offer:`<g transform="rotate(-6 110 77)">
<path fill="#bf864e" d="M36 69 96 43 177 54 141 93Z"/>
<path fill="#faf5d8" d="M58 79 49 29Q48 24 55 23L88 20 102 77Z"/>
<path fill="#e96c4b" d="M57 82 46 34 82 27 94 81Z"/><path d="M53 34 65 81M59 43 77 39M61 49 78 45"/>
<path fill="#528aaa" d="M86 80 95 9 129 14 121 83Z"/><path fill="#fff7da" d="M95 9 101 6 135 12 129 16Z"/><path fill="#225571" d="M129 16 135 12 129 72 119 82Z"/><path d="M104 12 96 76M107 24 122 26M106 30 120 32" stroke="#faf2c6"/>
<path fill="#548449" d="M153 60Q151 24 136 23Q130 41 153 49Q148 12 172 10Q174 32 155 43Q170 23 191 30Q185 46 156 48L156 60Z"/>
<path fill="#cc5a36" d="M136 47H178L172 78H142Z"/><path fill="#ee9160" d="M133 45H181V53H133Z"/>
<path fill="#dfa45c" d="M36 69 121 83 177 58 174 112 119 142 36 122Z"/>
<path fill="#b87941" d="M121 83 177 58 174 112 119 142Z"/>
<path fill="#f4c37e" d="M36 69 121 83 101 103 14 85ZM121 83 177 58 198 73 146 101Z"/>
<path fill="#f4d9a0" d="M65 94 82 97 81 107 75 105 70 108 65 105Z" stroke-width="1.3"/>
<path d="m42 116 18 4m-17-8 8 2m79 17 36-20m-28 11 31-17m-20 6 19-11M27 82l19 3m114-4 19-9" stroke-width="1.5"/>
</g>`,
ask:`<g transform="rotate(-13 110 72)">
<path fill="#666664" d="M12 46H66V52H12L4 49Z"/><path d="m17 46 3 6m4-6 3 6m4-6 3 6m4-6 3 6" stroke-width="1.5"/>
<path fill="#353b3c" d="M48 40 70 34V65L48 58Z"/><path fill="#8c9699" d="M64 31H89V69H64Z"/>
<path fill="#303539" d="M108 60H152L140 116H107L115 89Q102 87 104 70Z"/>
<path fill="#eb5239" d="M85 26Q87 21 98 21H162Q180 21 182 39V58Q180 73 162 73H150L143 111 122 110 130 74H89Z"/>
<path fill="#3b4040" d="M165 22Q184 21 188 35V59Q184 74 163 73Z"/>
<path fill="#f47448" d="M97 106Q125 103 151 109L155 123H92Z"/><path fill="#363b3b" d="M92 120H156L159 139H94Q88 133 92 120Z"/>
<path fill="#ffdb8e" d="M99 127H127V133H99Z"/>
<path d="M70 36V62M77 36V62M92 28V62M98 29H134M132 80H141M131 87H140M130 94H139M143 33H157M143 40H157M143 47H157M173 30V64M179 35V58"/>
<path fill="#f9e8c2" d="M102 40H131V57H102Z"/><path d="M108 46H125M108 51H119" stroke-width="2"/>
<path d="M20 31 10 22M33 26 29 10M16 66 5 73"/>
</g>`,
garden:`<path d="M105 105 Q111 40 81 14M104 79Q120 37 153 21M106 65Q80 46 50 53M112 52Q108 24 123 10M133 35Q158 33 174 53" stroke="#384927" stroke-width="4"/>
<g fill="#558143"><path d="M95 32Q64 38 52 9Q85 8 95 32ZM115 29Q102 7 129 3Q132 21 115 29ZM140 29Q157 1 183 14Q169 32 140 29ZM119 51Q140 36 154 59Q129 62 119 51ZM82 55Q73 31 43 40Q51 58 82 55ZM94 63Q69 54 63 81Q87 84 94 63Z"/></g>
<path fill="#e65232" d="M54 54C30 42 22 78 47 82C74 89 81 53 54 54ZM172 50C152 39 141 77 168 81C193 84 199 48 172 50Z"/>
<path fill="#53823f" d="m53 51 12-3-8 7 6 6-12-4-9 5 5-8-7-4ZM173 48l12-2-7 6 6 6-11-4-11 5 5-8-8-5Z"/>
<path fill="#c86539" d="M67 92H153L142 136Q109 145 78 136Z"/><path fill="#f3975d" d="M60 81Q111 76 159 81L158 96Q109 101 62 96Z"/>
<path d="M72 98Q109 106 150 98M130 134l15-13m-21 14 22-20m-30 21 29-27M72 87h40M64 16l26 13m65-9-13 8" stroke-width="1.6"/><path stroke="#ffe1ad" d="M82 107l5 21M43 61l-4 6M163 59l-4 6"/>
`,
keys:`<g transform="rotate(14 110 70)">
<path fill="#e5a838" fill-rule="evenodd" d="M87 42a24 24 0 1 1-27 37L24 124H8V107L19 106 18 95 30 94 32 82 49 65Q46 39 87 42ZM78 53a7 7 0 1 0 .1 0Z"/>
<path d="M57 70 17 116M57 61Q57 47 71 47" stroke="#fff1a4" stroke-width="4"/>
<path fill="#ffce58" fill-rule="evenodd" d="M113 47a24 24 0 0 1 9 46L125 145 114 153 100 144 105 134 98 126 105 116 99 109 102 92A24 24 0 0 1 113 47ZM112 56a7 7 0 1 0 .1 0Z"/>
<path d="M116 97 118 142M97 70Q97 60 103 58" stroke="#fff3b7" stroke-width="4"/>
<path fill="#4887bb" fill-rule="evenodd" d="M129 42 153 34 207 78 179 113 125 68ZM141 47a6 6 0 1 0 .1 0Z"/>
<path stroke="#fff9dc" fill="#fff9dc" d="M151 68l22-3-3 23-15-12 12-13M168 87l9-12 9 8-9 11Z" stroke-width="2"/>
<path stroke="#282522" stroke-width="8" d="M78 58C49 8 146-22 142 52M111 62Q128 61 139 53"/><path stroke="#cdd1cc" stroke-width="4" d="M78 58C49 8 146-22 142 52M111 62Q128 61 139 53"/>
</g>`
}
function drawing(id){return `<svg class="drawing" viewBox="-8 -6 232 169" aria-hidden="true"><g stroke="#29251e" stroke-linecap="round" stroke-linejoin="round" stroke-width="3.3" fill="none" filter="url(#rough)">${art[id]}</g></svg>`}
