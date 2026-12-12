import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TOOLS_DIR = path.join(ROOT, '.tools');
const D2_DIR = path.join(TOOLS_DIR, 'd2');
const CARGO_HOME = path.join(TOOLS_DIR, 'cargo');
const RUSTUP_HOME = path.join(TOOLS_DIR, 'rustup');
const CARGO_BIN = path.join(CARGO_HOME, 'bin');

const D2_VERSION = '0.10.1';
const RUSTVIZ_VERSION = '2.1.1';

function getD2AssetInfo(): { filename: string; ext: 'zip' | 'tar.gz' } {
  const plat = process.platform;
  const arch = process.arch;

  const archMap: Record<string, string> = {
    x64: 'amd64',
    arm64: 'arm64',
  };
  const d2Arch = archMap[arch];
  if (!d2Arch) {
    throw new Error(`Unsupported CPU architecture: ${arch}`);
  }

  if (plat === 'win32') {
    return { filename: `d2-v${D2_VERSION}-windows-${d2Arch}.tar.gz`, ext: 'tar.gz' };
  }
  if (plat === 'darwin') {
    return { filename: `d2-v${D2_VERSION}-macos-${d2Arch}.tar.gz`, ext: 'tar.gz' };
  }
  if (plat === 'linux') {
    return { filename: `d2-v${D2_VERSION}-linux-${d2Arch}.tar.gz`, ext: 'tar.gz' };
  }
  throw new Error(`Unsupported OS platform: ${plat}`);
}

async function downloadFile(url: string, destPath: string): Promise<void> {
  const res = await fetch(url, { redirect: 'follow' });
  if (!res.ok) {
    throw new Error(`Failed to download ${url}: ${res.status} ${res.statusText}`);
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(destPath), { recursive: true });
  fs.writeFileSync(destPath, buf);
}

function findBinaryRecursive(dir: string, targetName: string): string | null {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const found = findBinaryRecursive(full, targetName);
      if (found) return found;
    } else if (entry.name === targetName) {
      return full;
    }
  }
  return null;
}

async function setupD2(): Promise<void> {
  const binName = process.platform === 'win32' ? 'd2.exe' : 'd2';
  const targetBin = path.join(D2_DIR, binName);
  if (fs.existsSync(targetBin)) {
    console.log(`D2 v${D2_VERSION} already installed at ${path.relative(ROOT, targetBin)}`);
    return;
  }

  const { filename, ext } = getD2AssetInfo();
  const url = `https://github.com/d2lang/d2/releases/download/v${D2_VERSION}/${filename}`;
  const archivePath = path.join(TOOLS_DIR, filename);
  const extractDir = path.join(TOOLS_DIR, 'd2-tmp');

  console.log(`Downloading D2 v${D2_VERSION} (${filename})...`);
  await downloadFile(url, archivePath);

  fs.rmSync(extractDir, { recursive: true, force: true });
  fs.mkdirSync(extractDir, { recursive: true });
  fs.mkdirSync(D2_DIR, { recursive: true });

  if (ext === 'zip') {
    execFileSync(
      'powershell',
      ['-NoProfile', '-Command', `Expand-Archive -Path '${archivePath}' -DestinationPath '${extractDir}' -Force`],
      { stdio: 'inherit' }
    );
  } else {
    execFileSync('tar', ['-xzf', archivePath, '-C', extractDir], { stdio: 'inherit' });
  }

  const found = findBinaryRecursive(extractDir, binName);
  if (!found) {
    throw new Error(`Could not find ${binName} inside extracted ${filename}`);
  }
  fs.copyFileSync(found, targetBin);
  if (process.platform !== 'win32') {
    fs.chmodSync(targetBin, 0o755);
  }

  fs.rmSync(extractDir, { recursive: true, force: true });
  fs.rmSync(archivePath, { force: true });
  console.log(`Installed D2 v${D2_VERSION} to ${path.relative(ROOT, targetBin)}`);
}

function getIsolatedEnv(): NodeJS.ProcessEnv {
  const pathSep = process.platform === 'win32' ? ';' : ':';
  return {
    ...process.env,
    CARGO_HOME,
    RUSTUP_HOME,
    PATH: `${CARGO_BIN}${pathSep}${process.env.PATH ?? ''}`,
  };
}

function runIsolated(cmd: string, args: string[], env: NodeJS.ProcessEnv): void {
  const res = spawnSync(cmd, args, { env, stdio: 'inherit', shell: process.platform === 'win32' });
  if (res.status !== 0) {
    throw new Error(`Command failed (${res.status ?? 'unknown'}): ${cmd} ${args.join(' ')}`);
  }
}

function setupRustViz(): void {
  fs.mkdirSync(CARGO_HOME, { recursive: true });
  fs.mkdirSync(RUSTUP_HOME, { recursive: true });

  const env = getIsolatedEnv();
  const rustvizBin = path.join(CARGO_BIN, process.platform === 'win32' ? 'rustviz.exe' : 'rustviz');

  if (fs.existsSync(rustvizBin)) {
    console.log(`RustViz ${RUSTVIZ_VERSION} already installed at ${path.relative(ROOT, rustvizBin)}`);
    return;
  }

  console.log('Installing stable Rust toolchain inside .tools/rustup...');
  runIsolated('rustup', ['toolchain', 'install', 'stable'], env);
  runIsolated('rustup', ['default', 'stable'], env);

  console.log(`Installing rustviz ${RUSTVIZ_VERSION} into .tools/cargo...`);
  runIsolated('cargo', ['install', 'rustviz', '--version', RUSTVIZ_VERSION, '--locked'], env);

  console.log('Initializing rustviz...');
  runIsolated(rustvizBin, ['init'], env);
}

function getDirSizeBytes(dir: string): number {
  if (!fs.existsSync(dir)) return 0;
  let total = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      total += getDirSizeBytes(full);
    } else {
      total += fs.statSync(full).size;
    }
  }
  return total;
}

async function main() {
  console.log(`Detected OS: ${process.platform}, arch: ${process.arch}`);
  fs.mkdirSync(TOOLS_DIR, { recursive: true });

  await setupD2();
  setupRustViz();

  const bytes = getDirSizeBytes(TOOLS_DIR);
  const mb = (bytes / (1024 * 1024)).toFixed(1);
  console.log(`\nSetup complete. .tools/ disk usage: ${mb} MB`);
}

main().catch((err) => {
  console.error('visuals:setup failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
