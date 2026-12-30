import assert from 'node:assert/strict';
import { existsSync, mkdirSync, writeFileSync, mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { delimiter, dirname, join } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { codexCommand } from '../site-styles/scripts/platform.mjs';
import { root, pins } from '../site-styles/scripts/pins.mjs';
const base = mkdtempSync(join(tmpdir(), 'review & 李 '));
process.env.XDG_STATE_HOME = base;
const { reviewLine } = await import('../site-styles/scripts/look.mjs');
const { deal, workspace } = await import('../site-styles/scripts/start.mjs');
const windows = process.platform === 'win32';
const cli = windows ? join(base, 'node_modules/@openai/codex/bin/codex.js') : join(base, 'codex');
const preload = join(base, 'no-links.cjs');
const marker = join(base, 'login-path');
const shim = 'D:\\Tools Here\\codex.cmd';
const launcher = 'D:\\Tools Here\\node_modules\\@openai\\codex\\bin\\codex.js';
const env = { Path: 'C:\\empty;"D:\\Tools Here"' };
assert.deepEqual(codexCommand(env, 'win32', f => [shim, launcher].includes(f)), [process.execPath, launcher]);
assert.deepEqual(codexCommand(env, 'win32', f => f.endsWith('codex.exe')), ['C:\\empty\\codex.exe']);
const native = (file) => file === shim || file.endsWith('\\vendor\\' +
  (process.arch === 'arm64' ? 'aarch64' : 'x86_64') + '-pc-windows-msvc\\codex\\codex.exe');
const [binary] = codexCommand(env, 'win32', f => native(f) || f === launcher);
assert(binary.endsWith('codex.exe'));
assert.throws(() => codexCommand(env, 'win32', f => f === shim), /PATH/);
const run = (...dirs) =>
  spawnSync(process.execPath, ['--require', preload, join(root, 'scripts/review.mjs'), ...dirs], {
    encoding: 'utf8', timeout: 30000, killSignal: 'SIGKILL',
    env: { ...process.env, PATH: base + delimiter + dirname(process.execPath), CODEX_HOME: base, OPENAI_API_KEY: 'unused' },
  });
try {
  mkdirSync(dirname(cli), { recursive: true });
  if (windows) writeFileSync(join(base, 'codex.cmd'), 'exit /b 1');
  writeFileSync(preload, `require('node:fs').symlinkSync=()=>{throw Object.assign(Error(),{code:'EPERM'})};
    require('node:module').syncBuiltinESMExports();`);
  const dirs = ['a', 'b'].map((d) => join(base, d));
  writeFileSync(join(base, 'auth.json'), '{"auth_mode":"chatgpt"}');
  const expected = [];
  for (const dir of dirs) {
    mkdirSync(dir);
    writeFileSync(join(dir,'ideas.md'),'No solid: Static proof requested.');
    assert.match(run(dir).stderr, /look.mjs first/);
    const { covers } = deal(dir, pins[0]);
    const shots = join(workspace(dir), 'shots');
    mkdirSync(shots);
    writeFileSync(join(shots, 'faults.json'), JSON.stringify(['390 door underline on Words']));
    writeFileSync(
      join(shots, 'files.json'),
      JSON.stringify([join(shots, 'middle-1.jpg'), join(shots, 'door-views-1.jpg')]),
    );
    expected.push(...covers.map((c) => c + '.jpg'), 'door-views-1.jpg', pins[0].id + '.jpg');
  }
  writeFileSync(
    cli,
    `#!/usr/bin/env node
 const fs=require('node:fs'),a=process.argv,s=fs.readFileSync(0,'utf8'),assert=require('node:assert/strict');
 const auth=require('path').join(process.env.CODEX_HOME,'auth.json');
 assert(!fs.lstatSync(auth).isSymbolicLink());
 if(process.platform!=='win32')assert.equal(fs.statSync(auth).mode&0o777,0o600);
 fs.writeFileSync(${JSON.stringify(marker)},auth);
 assert(!process.env.OPENAI_API_KEY);
 if(s.startsWith('What kind of template')){
   assert(s.includes('Which style is this?') && s.includes('picture beside a prose column'));
   assert.deepEqual(a.filter(f=>f.endsWith('.jpg')).map(f=>require('node:path').basename(f)),['middle-1.jpg','middle-1.jpg']);
   fs.writeFileSync(a[a.indexOf('-o')+1],'Same old grid');process.exit(0)
 }
 assert(s.includes('Never excuse flatness') && s.includes('Static proof requested.') && s.includes('picture couldn’t'));
 assert(s.includes('off-centre symbol') && s.includes('modelled 3D solid') && s.includes('without losing the idea'));
 assert(s.includes('Same old grid')&&s.includes('FIRST change structural'));
 assert(s.includes('character, creature or main object') && s.includes('hand-drawn pointer'));
 assert(s.includes('two minor props')&&s.includes('Would you come back tomorrow?')&&s.includes('the list, the long read, the writing'));
 assert(s.includes(${JSON.stringify(
   readFileSync(join(root, 'styles', pins[0].id, 'pin.md'), 'utf8')
     .split('## Objects that can hold content')[1]
     .trim()
     .split('\n')[0],
 )}));
 assert(a.includes('gpt-6.3-astra')&&a.includes('model_reasoning_effort="medium"'));
 assert(s.includes('Compare the versions')&&s.includes('which look alike'));
 assert.deepEqual(a.flatMap((v,i)=>v==='--image'?[require('node:path').basename(a[i+1])]:[]),${JSON.stringify(expected)});
 fs.writeFileSync(a[a.indexOf('-o')+1],'Versions resemble each other.\\nnot yet\\nnot yet');`,
    { mode: 0o700 },
  );
  const stub = readFileSync(cli, 'utf8');
  const attempts = join(base, 'attempts');
  writeFileSync(
    cli,
    `#!/usr/bin/env node
require('fs').appendFileSync(${JSON.stringify(attempts)},'x');process.exit(1)`,
  );
  const login = join(base, 'auth.json');
  writeFileSync(login, 'PRIVATE-BAD-JSON');
  const missing = run(...dirs);
  assert.match(missing.stderr, /^The review checks did not run.*sign-in/);
  assert.doesNotMatch(missing.stdout + missing.stderr, /PRIVATE/);
  writeFileSync(login, '{"auth_mode":"chatgpt"}');
  const denied = readFileSync(preload, 'utf8');
  writeFileSync(preload, denied + `
    require('node:child_process').spawnSync=(exe, args, options)=>{
      if(options.timeout!==180000 || options.killSignal!=='SIGKILL') throw Error('unbounded');
      require('node:fs').writeFileSync(${JSON.stringify(marker)},options.env.CODEX_HOME);
      return {error:{code:'ETIMEDOUT'}};
    };
    require('node:module').syncBuiltinESMExports();`);
  const timeout = run(...dirs);
  assert.match(timeout.stderr, /^The review checks did not run.*timed out/);
  assert(!existsSync(readFileSync(marker, 'utf8')));
  writeFileSync(preload, denied);
  const failed = run(...dirs);
  assert.equal(failed.status, 1);
  assert.match(failed.stderr.trim(), /^The review checks did not run.*exit 1.*Both attempts failed/);
  assert.equal(readFileSync(attempts, 'utf8'), 'xx');
  writeFileSync(
    cli,
    stub.replace(
      'assert(!process',
      `
    if (fs.readFileSync(${JSON.stringify(attempts)},'utf8')==='xx'){
      fs.appendFileSync(${JSON.stringify(attempts)},'x');process.exit(1)
    }
    assert(!process`,
    ),
  );
  for (let i = 1; i <= 2; i++) {
    const result = run(pathToFileURL(dirs[0]).href, dirs[1]);
    assert.equal(result.status, 0, result.stderr);
    assert(!existsSync(readFileSync(marker, 'utf8')));
    if (i === 1) assert(!result.stdout.includes('Last repairs'));
    else {
      assert.match(result.stdout, /Run look once more/);
      assert.match(result.stdout.trim(), /Not ready: 2 faults above must be gone\.$/);
    }
    for (const d of dirs) assert.match(readFileSync(join(workspace(d), 'review-' + i + '.md'), 'utf8'), /not yet/);
  }
  assert.equal(
    reviewLine(workspace(dirs[0]), 'rebuilt the shelf'),
    'The last review said “not yet”, and after that I rebuilt the shelf.',
  );
  assert.match(reviewLine(workspace(dirs[0])), /not yet.+no later repairs reported/);
  assert.equal(readFileSync(attempts, 'utf8'), 'xxx');
  assert.match(run(dirs[0]).stderr, /Two looks/);
  deal(dirs[0], pins[0], true);
  assert.match(run(dirs[0]).stderr, /look.mjs first/);
  assert.throws(() => readFileSync(join(workspace(dirs[0]), 'review-1.md')), /ENOENT/);
  const many = join(workspace(dirs[0]), 'shots');
  mkdirSync(many);
  const image = join(many, 'a'.repeat(140) + '.jpg');
  writeFileSync(image, 'stand-in');
  writeFileSync(join(many, 'files.json'), JSON.stringify(Array(180).fill(image)));
  writeFileSync(cli, `#!/usr/bin/env node
const fs=require('fs'),args=process.argv,paths=args.filter(f=>f.endsWith('.jpg'));
if(paths.length<182||paths.some(f=>!fs.existsSync(f))||args.join(' ').length>24000)process.exit(1);
fs.writeFileSync(args[args.indexOf('-o')+1],'Looks good.\\r\\npin it\\r\\n');`);
  const long = run(dirs[0]);
  assert.equal(long.status, 0, long.stderr);
  console.log('PASS offline review contract, same covers, sibling comparison and two-round limit');
} finally {
  rmSync(base, { recursive: true, force: true });
}
