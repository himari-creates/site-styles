const editions=['09-broadsheet','06-blueprint','13-console','16-frutiger-aero','01-swatchbook','05-faceplate','19-pixel'];
const requested=Number(new URLSearchParams(location.search).get('edition')??editions.indexOf(document.currentScript.dataset.edition));
const edition=editions[requested]?requested:0;
const dir=editions[edition];
document.documentElement.dataset.template=dir.slice(3);
document.documentElement.className='look'+dir.slice(0,2);
document.write('<link rel="stylesheet" href="'+dir+'/style.css"><script src="'+dir+'/script.js"><\/script>');
