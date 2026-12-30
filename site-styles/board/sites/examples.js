// Interactions for the example sites.
window.kit.on('ready', () => {
  const site = Number(document.body.dataset.example);
  const $ = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const value = id => $('#' + id).value;
  const index = id => $('#' + id).selectedIndex;
  const answer = message => { $('#answer').textContent = message; };
  function watch(selector, update) {
    all(selector).forEach(node => node.addEventListener('input', update));
    update();
  }
  function choices(update) {
    const items = all('#choices button');
    items.forEach((button, i) => button.onclick = () => {
      items.forEach(item => item.setAttribute('aria-pressed', item === button));
      update(i, button.textContent);
    });
    update(0, items[0].textContent);
  }
  function journal() {
    const key = () => site === 12 ? 'folio:margin' : 'island:' + value('place') + ':' + value('light');
    const memo = $('#memo');
    function load() {
      try { memo.value = localStorage.getItem(key()) || ''; }
      catch { memo.value = ''; }
      answer(memo.value ? 'Saved on this device' : '');
    }
    function save(clear) {
      try {
        if (clear) localStorage.removeItem(key());
        else localStorage.setItem(key(), memo.value);
        if (clear) memo.value = '';
        answer(clear ? 'Cleared' : 'Saved on this device');
      } catch { answer('Storage unavailable. Copy your note before leaving.'); }
    }
    load();
    memo.oninput = () => answer('Unsaved changes');
    $('#save').onclick = () => save(false);
    $('#discard').onclick = () => save(true);
    return load;
  }

  switch (site) {
    case 1:
      watch('#size, #count, #two', () => {
        const area = [0.24948, 0.12474, 0.499554][index('size')] * Number(value('count')) * ($('#two').checked ? 2 : 1);
        const pots = Math.ceil(area);
        answer(pots + ' × 100 ml per shade for ' + area.toFixed(3) + ' m² of coverage.');
      });
      break;
    case 2:
      watch('#log, #bell, #fold', () => {
        const fold = $('#fold').checked;
        const event = value('bell');
        $('#command').textContent = '$ hark ' + (fold ? '--fold ' : '') + '--bell ' + event + ' ' + value('log');
        const line = '14:08:23  ' + value('log') + '  ' + event;
        answer(fold ? line + '  × 3' : [line,line,line].join('\n'));
      });
      $('#copy-command').onclick = () => kit.copy($('#command').textContent.slice(2), 'Command copied');
      break;
    case 3: {
      function weigh() {
        const count = all('#mix input:checked').length;
        $('.page progress').value = count;
        answer(count === 5 ? 'Ready to bake!' : count + ' of 5 ingredients ready');
      }
      choices(i => {
        all('#mix b').forEach((b,j) => b.textContent = [115,150,1,180,120][j]*(i+1) + (j===2?'':' g'));
        all('#mix input').forEach(input => input.checked = false);
        weigh();
      });
      watch('#mix input',weigh);
      break;
    }
    case 4:
      choices(i => {
        const frost = [16,24,40][i], fill = [32,56,78][i];
        kit.set('frost', frost);
        kit.set('clarity',fill / 100);
        answer(['Thin','Regular','Thick'][i] + ' · ' + frost + ' px frost · ' + fill + '% fill');
        $('#reason').textContent = ['A row of icons can sit close to the backdrop.', 'A menu needs more separation for short labels.', 'Long passages need a steady background behind the type.'][i];
      });
      break;
    case 5:
      watch('#source, #volume, #boost', () => {
        const pos = Number(value('volume'));
        $('#volume').style.setProperty('--fill', pos * 2.5 + '%');
        answer(value('source').toUpperCase() + '  /  ' + (2*pos-80) + ' dB  /  LOUDNESS ' + ($('#boost').checked ? 'IN' : 'OUT'));
      });
      break;
    case 6:
      for (const [control,layer] of [['dims','measurements'],['fit','fittings'],['base','pads']]) {
        $('#' + control).onchange = e => $('#' + layer).style.display = e.target.checked ? '' : 'none';
      }
      break;
    // Preprint and Broadsheet use the stock tab behaviour.
    case 8:
      watch('#term', () => {
        const term = all('.defs dt')[index('term')];
        answer(term.textContent + ' ' + term.nextElementSibling.textContent);
        $('#clause').href = index('term') === 3 ? '#fees' : '#services';
      });
      break;
    case 10:
      choices((i,label) => {
        const rows = all('#summary tbody tr');
        rows.forEach(row => row.hidden = i !== 0 && row.cells[3].textContent.trim() !== label);
        answer(rows.filter(r => !r.hidden).length + ' of ' + rows.length + ' records shown');
      });
      break;
    case 11:
      choices(i => all('#brief table tr').forEach(row => {
        [...row.cells].forEach((cell,j) => cell.hidden = j !== 0 && i !== 2 && j !== 2-i);
      }));
      break;
    case 12:
      journal();
      break;
    case 13:
      $('#request').onclick = () => {
        const records = [
          { vessel:'Morning Star', status:'at sea', eta_hours:14 },
          { vessel:'North Light', status:'docked', eta_hours:0 }
        ];
        const row = records[index('container')];
        $('#result-code').textContent = row ? '200 OK' : '404 Not Found';
        answer(JSON.stringify(row ? {container:value('container'),...row} : {error:'unknown_container'},null,2));
      };
      $('#request').click();
      break;
    case 14:
      watch('#access, #start', () => {
        const team = index('access');
        $('#solution').href = team ? '#invite' : index('start') ? '#first-calendar--connect-another-calendar' : '#first-calendar';
        $('#solution').textContent = team ? 'Invite a teammate' : index('start') ? 'Connect calendar' : 'Create calendar';
        answer((index('start') && team ? 'Connect first. ' : '') + ['Keep events private.', 'Editors can change events.', 'Viewers use no paid seats.'][team]);
      });
      break;
    case 15:
      watch('#welcome .todo input', () => {
        const count = all('#welcome .todo input:checked').length;
        $('#welcome progress').value = count;
        answer(count + ' of 4 tasks complete');
      });
      break;
    case 16: {
      const sync = () => $('#light').selectedIndex = kit.get('mode') === 'dark' ? 1 : 0;
      sync();
      const load = journal();
      $('#place').onchange = load;
      $('#light').onchange = () => kit.set('mode', index('light') ? 'dark' : 'light');
      kit.on('setting', ({id}) => { if (!id || id === 'mode') {sync(); load();} });
      break;
    }
  }
});
