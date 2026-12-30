import { accessSync, constants, existsSync, realpathSync, rmSync, statSync } from 'node:fs';
import { join, posix, win32 } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';

export function isMain(url) {
  return !!process.argv[1] && existsSync(process.argv[1]) && realpathSync(process.argv[1]) === fileURLToPath(url);
}

export function localPath(input) {
  return /^file:/i.test(input) ? fileURLToPath(input) : input;
}

export function stateRoot(env = process.env, platform = process.platform) {
  return env.XDG_STATE_HOME || (platform === 'win32' && env.LOCALAPPDATA) || join(homedir(), '.local', 'state');
}

export function removeTree(dir) {
  rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 120 });
}

function executable(file) {
  try {
    accessSync(file, constants.X_OK);
    return statSync(file).isFile();
  } catch {
    return false;
  }
}

function searchDirs(env, windows) {
  const path = windows ? win32 : posix;
  return (env.PATH || env.Path || '').split(path.delimiter)
    .map((dir) => dir.replace(/^"(.*)"$/, '$1'))
    .filter((dir) => path.isAbsolute(dir));
}

export function chromePath(env = process.env, platform = process.platform, available = executable) {
  const windows = platform === 'win32';
  const paths = [env.CHROME_PATH?.replace(/^"(.*)"$/, '$1')];
  const dirs = searchDirs(env, windows);
  if (windows) {
    const roots = [env.ProgramW6432, env.ProgramFiles || 'C:\\Program Files',
      env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', env.LOCALAPPDATA].filter(Boolean);
    for (const [app, exe] of [['Google/Chrome', 'chrome.exe'], ['Microsoft/Edge', 'msedge.exe']]) {
      for (const root of roots) paths.push(win32.join(root, app, 'Application', exe));
      for (const dir of dirs) paths.push(win32.join(dir, exe));
    }
  } else {
    if (platform === 'darwin')
      for (const app of ['Google Chrome', 'Chromium', 'Microsoft Edge'])
        paths.push('/Applications/' + app + '.app/Contents/MacOS/' + app);
    for (const name of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser',
      'chrome', 'microsoft-edge', 'microsoft-edge-stable'])
      for (const dir of [...dirs, '/usr/bin', '/snap/bin']) paths.push(posix.join(dir, name));
  }
  return paths.find((file) => file && available(file));
}

// Never hand paths, model settings or user input to cmd.exe. npm installs its
// JS launcher beside the shim (global) or one directory above .bin (local).
export function codexCommand(env = process.env, platform = process.platform, available = executable) {
  const windows = platform === 'win32';
  const path = windows ? win32 : posix;
  for (const dir of searchDirs(env, windows)) {
    const exe = path.join(dir, windows ? 'codex.exe' : 'codex');
    if (available(exe)) return [exe];
    if (!windows || !available(path.join(dir, 'codex.cmd'))) continue;
    for (const parent of ['node_modules', '..']) {
      const scope = path.join(dir, parent, '@openai');
      const pkg = path.join(scope, 'codex');
      // Prefer the native binary so a timeout also stops the actual review.
      const arch = process.arch === 'arm64' ? 'aarch64' : 'x86_64';
      const vendor = path.join('vendor', arch + '-pc-windows-msvc', 'codex', 'codex.exe');
      const optional = 'codex-win32-' + process.arch;
      for (const base of [path.join(pkg, 'node_modules', '@openai', optional), path.join(scope, optional), pkg]) {
        const binary = path.join(base, vendor);
        if (available(binary)) return [binary];
      }
      const entry = path.join(pkg, 'bin', 'codex.js');
      if (available(entry)) return [process.execPath, entry];
    }
  }
  throw Error('Codex CLI was not found on PATH. Install Codex or add its executable to PATH.');
}
