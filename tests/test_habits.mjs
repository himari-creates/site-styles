import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { browser, solidEvidence, geometry, footprint } from '../site-styles/scripts/look.mjs';
import { habits } from '../site-styles/scripts/habits.mjs';

const c = await browser();
try {
  await c.size(1200, 850);
  const check = async (html, expected) => {
    const hits = await c.evaluate(
      `(()=>{ document.body.innerHTML=${JSON.stringify(html)};return (${habits})() })()`,
    );
    if (expected) assert.match(hits.join('\n'), expected, html + ' ' + hits);
    else assert.deepEqual(hits, [], html);
  };
  await check('<small style="letter-spacing:.1em;text-transform:uppercase">At the bench</small>', /small spaced capitals/);
  await check('<span style="letter-spacing:2px">WEST END</span>', /small spaced capitals/);
  await check('<p><sup>01</sup> Begin</p>', /zero-padded number/);
  await check('<style>p:before{content:"03"}</style><p>Start here</p>', /zero-padded number/);
  await check('<time>01:03</time><span>£01.50</span><p>Catalogue No. 01</p><div class="scale"><b>01</b><small style="letter-spacing:2px">RPM</small></div><h1 style="letter-spacing:.2em">NORTH</h1>');
  const markSvg = (paths, size=140, angle=0) => '<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 110 110" style="transform:rotate('+angle+'deg)"><g stroke="black" fill="none">'+paths+'</g></svg>';
  const stroke = d => '<path d="'+d+'"/>';
  const annotation = 'M101 4 Q81 36 6 30 M14 24 L4 30 L16 36';
  for (const [i,shape] of [
    stroke(annotation),
    stroke('M10 54H92 M73 39L92 54L73 69Z'),
    stroke('M10 54C30 30 68 47 92 54')+stroke('M73 39L92 54L73 69'),
    stroke('M10 54H92')+stroke('M73 39L92 54')+stroke('M92 54L73 69'),
    stroke('M10 54H92M10 56L91 55M73 39L92 54L73 69M72 40L91 55L72 70'),
    '<line x1="10" y1="54" x2="74" y2="54"/><polygon points="73,39 92,54 73,69"/>',
    stroke('M73 39L92 54L73 69Z'),
    '<polyline points="73,39 92,54 73,69"/>',
  ].entries()) await check('<div>Turn by hand'+markSvg(shape,i%2?18:340,37*i)+'</div>', /drawn arrow/);
  const image = 'data:image/svg+xml,'+encodeURIComponent(markSvg(stroke(annotation))).replaceAll('(', '%28').replaceAll(')', '%29');
  await check('<img src="'+image+'" width="200" height="200">',/drawn arrow/);
  await check('<div style="background:black;width:200px;height:110px;mask:url('+image+')"></div>',/drawn arrow/);
  const png = await c.evaluate(`(()=>{
    const c=document.createElement('canvas'), g=c.getContext('2d');
    c.width=c.height=100;g.lineWidth=4;
    g.stroke(new Path2D('M8 50H90M68 33L90 50L68 67'));return c.toDataURL()
  })()`);
  await check('<img width="100" height="100" src="'+png+'">',/drawn arrow/);
  await check('<i style="display:block;width:100px;height:100px;background:black;mask:url('+png+')"></i>',/drawn arrow/);
  await check('<p hidden>↑</p>');
  await check(markSvg(stroke('M50 10v25L65 75H8')));
  await check(markSvg(stroke('M10 31Q50 1 90 31')));
  await check(markSvg(stroke('M5 40Q25 14 50 41Q72 13 100 40')));
  await check(markSvg(stroke('M10 80L30 45H21L40 10L59 45H51L70 80Z')+stroke('M40 80V98')));
  await check(markSvg(stroke('M5 40L25 20L45 40')+stroke('M50 40L70 20L90 40')));
  const drawing = d => '<button><svg width="24" height="24"><path d="' + d + '"/></svg></button>';
  await check(drawing('M3 9h4l5-5v16l-5-5H3ZM15 8q4 4 0 8M18 4q8 8 0 16'));
  await check(drawing('M7 22V7h7v15M5 22h12M4 7h13l4 4M10 7V3h7l4 2'));
  await check(drawing('M2 10l10-7 10 7M5 9v12h14V9m-9 12v-8h5v8'));
  await check(drawing('M2 10l10-7 10 7M12 3V21'), /drawn arrow/);
  await check(drawing('M2 10l10-7 10 7M3 21H21'));
  for (const glyph of ['→', '⟶', '⌄', '›', '^', '↗', '▾', '➜', '❯', '⇢', '▼'])
    await check('<p>Take it ' + glyph + '</p>', /arrow character/);
  await check('<style>span:after{content:"‹"}</style><span>ink</span>', /arrow character in ::after/);
  await check('<button><svg width="20" height="20"><path d="M4 2 L13 10 L4 18"/></svg></button>', /drawn arrow/);
  await check(
    '<button>Open</button><svg width="20" height="20"><path d="M2 10H17 M10 3L17 10L10 17"/></svg>',
    /drawn arrow/,
  );
  await check(
    '<button><svg width="20" height="20"><circle cx="10" cy="10" r="10"/><path d="M4 2L13 10L4 18"/></svg></button>',
    /drawn arrow/,
  );
  await check(
    '<style>button:before{content:"";display:block;width:8px;height:8px;border:solid;border-width:0 2px 2px 0;transform:rotate(-45deg)}</style><button>Open</button>',
    /drawn arrow/,
  );
  await check(
    '<style>button:after{content:"";display:block;width:0;border:6px solid transparent;border-top-color:red}</style><button>Open</button>',
    /drawn arrow/,
  );
  await check('<button style="width:30px;height:30px;mask:url(chevron.svg)">Go</button>', /drawn arrow/);
  await check('<div>Page <span>3</span> / <span>12</span></div>', /fraction pager/);
  await check('<i>● ○ ○</i>', /dot pager/);
  await check(
    '<style>i{display:inline-block;background:tan;width:10px;height:10px;border-radius:50%}</style><i></i><i></i><i></i>',
    /dot pager/,
  );
  const ink = '<span data-lettering style="letter-spacing:2px">WEST END</span>';
  const caps = /small spaced capitals/;
  await check(ink, caps);
  await check('<button>' + ink + '</button>', caps);
  await check('<section data-lettering><h2 style="font-size:16px;letter-spacing:2px">WEST END</h2></section>', caps);
  const stamp = 'style="letter-spacing:2px;display:inline-block;rotate:-5deg;border:2px solid;mix-blend-mode:multiply"';
  await check('<span data-lettering ' + stamp + '>RECEIVED</span>');
  await check('<span ' + stamp + '>RECEIVED</span>', caps);
  await check('<button><span data-lettering ' + stamp + '>RECEIVED</span></button>', caps);
  await check('<span data-lettering ' + stamp + '>02</span>', /zero-padded/);
  const toggle = '<button role="switch" aria-checked="true">' + ink;
  await check(toggle + '</button>', caps);
  await check(toggle + '<i style="display:block;background:tan"><b>1</b></i></button>');
  const readout = '<div style="background:black;box-shadow:inset 0 0 3px white">';
  await check(readout + ink + '<b>54</b></div>');
  await check(readout + ink + '<b>News</b></div>', caps);
  const sign = '<div style="rotate:4deg;background:tan;box-shadow:inset 0 0 4px black"><h2>Hall</h2>';
  await check(sign + ink.replace('letter-spacing', 'border-top:2px solid;letter-spacing') + '</div>');
  await check(sign + ink + '</div>', caps);
  const edition = '<div style="border-block:2px solid">' + ink.replace('WEST END','VOL. 4');
  await check(edition + '<time datetime="1932-01-01">Jan 1</time></div>');
  await check(edition + '</div>', caps);

  const dots = '<style>i{width:10px;height:10px;background:red;display:inline-block;border-radius:50%}</style>';
  await check(dots + '<div><i></i>Free <i></i>Booked</div>');
  await check(dots + '<div><i></i><i></i></div>', /dot pager/);
  const scatter = '<i style="position:absolute;left:12px;top:24px"></i>' +
    '<i style="position:absolute;right:12px;top:24px"></i>';
  await check(dots + '<button>Deck' + scatter + '</button>');
  await check(dots + scatter.replaceAll('<i ', '<i onclick="void 0" '), /dot pager/);
  await check(dots + scatter.replaceAll('<i ', '<i onclick="void 0" ') +
    '<i style="position:absolute;left:80px;top:130px"></i>');
  await check(dots + '<div aria-label="Slides">' + scatter + '</div>', /dot pager/);
  await check(dots + '<div><i aria-current="page"></i><i></i><i style="margin-top:40px"></i></div>', /dot pager/);
  const face = '<button><svg width="36" height="36" viewBox="0 0 100 100">' +
    '<path d="M0 98Q50 -80 100 98Z"/><ellipse cx="40" cy="50" rx="3" ry="5"/>';
  await check(face + '<path d="M45 60h10l-5 6Z"/></svg></button>');
  await check(face + '<path d="M20 5L85 50L20 95"/></svg></button>', /drawn arrow/);
  const textured = '<button><svg width="36" height="36" style="mask-image:url(data:image/png;base64,AA==)">';
  await check(textured + '<circle r="3"/>'.repeat(5) + '</svg></button>');
  await check(textured + '<circle r="3"/>'.repeat(5) + '<path d="M4 3L22 18L4 33"/></svg></button>', /drawn arrow/);
  // Layout is nobody's business here. A symbol in the middle of its button is.
  await check('<header style="display:flex"><svg width="30" height="30"></svg><b>Lily</b><button style="margin-left:auto">Find</button><button>Write</button></header>');
  await check('<button style="border-radius:40px;width:160px;height:40px">Take it</button><button style="border-radius:40px;width:160px;height:40px">Leave it</button>');
  const tile = (pad) => '<button style="box-sizing:border-box;width:60px;height:60px;padding:' + pad + ';border:0;background:tan;display:block;text-align:left"><svg style="display:block" width="24" height="24"><circle cx="12" cy="12" r="9"/></svg></button>';
  await check(tile('18px'));
  await check(tile('18px 0 0 6px'), /off centre/);
  const object = (path) => '<button><svg width="40" height="40" viewBox="0 0 80 80"><circle cx="20" cy="20" r="14"/><path d="' + path + '"/></svg></button>';
  await check(object('M24 30L62 68L77 53L71 47L63 55L35 24Z'));
  await check(object('M10 10L20 0L60 40L20 80L10 70L40 40Z'), /drawn arrow/);
  await check('<select><option>Choose</option></select>', /native select caret/);
  await check('<p hidden>↑</p><svg width="200" height="200"><path d="M4 2L13 10L4 18"/></svg>', /drawn arrow/);
  await check('<button><svg width="120" height="120"><path d="M10 50L50 0L90 50"/></svg></button>', /drawn arrow/);
  await check('<button><svg width="22" height="22"><path d="M2 2L20 20M2 20L20 2"/></svg></button>');
  await check('<p style="opacity:0">↗</p><input type="text">');
  await check('<button data-close style="font:18px Arial;width:44px;height:44px">×</button>', /close-glyph only/);
  const kit = readFileSync(new URL('../site-styles/kit/kit.css',import.meta.url),'utf8');
  await check('<style>'+kit+'</style><article style="background:tan"><button data-close aria-label="Close">×</button></article>');
  assert(await c.evaluate("document.querySelector('[data-close]').offsetHeight===44"));
  const plaque = 'style="background:tan;padding:12px;width:fit-content;box-shadow:0 5px black"';
  await check('<h2 ' + plaque + '>Leave a reply</h2>', /inactive heading/);
  await check('<h2 ' + plaque + '><button>Reply</button></h2>');
  await check('<h2>Leave a reply</h2>');
  await check('<canvas></canvas>');
  assert.equal(await solidEvidence(c), false);
  await check(
    '<div style="transform-style:preserve-3d"><b style="display:block;transform:translateZ(16px)">Fold</b></div>',
  );
  assert.equal(await solidEvidence(c), true);
  const coverage = () => c.evaluate('('+footprint+')(true)');
  assert((await coverage())>0);
  await check('<canvas data-solid width="1200" height="850" style="position:absolute;inset:0"></canvas>');
  await c.evaluate("document.querySelector('canvas').getContext('2d').fillRect(0,0,600,425)");
  assert.equal(await coverage(), .25);
  await c.evaluate("document.querySelector('canvas').style.top='860px'");
  assert.equal(await coverage(),0);
  for (const code of [
    'Solid.mount(canvas, mesh)',
    'new Zdog.Illustration({element:svg})',
    'function project(x,y,z){return [x/z,y/z]}',
    'gl.drawElements()',
  ])
    assert(geometry(code), code);
  assert(!geometry('let depth=Math.sin(t);pen.lineTo(depth,10)'));
  console.log('PASS navigation, marks, pills, native controls and picture exceptions');
} finally {
  await c.close();
}
