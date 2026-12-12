import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const TOOLS_DIR = path.join(ROOT, '.tools');
const D2_BIN = path.join(TOOLS_DIR, 'd2', process.platform === 'win32' ? 'd2.exe' : 'd2');
const CARGO_HOME = path.join(TOOLS_DIR, 'cargo');
const RUSTUP_HOME = path.join(TOOLS_DIR, 'rustup');
const CARGO_BIN = path.join(CARGO_HOME, 'bin');
const RUSTVIZ_BIN = path.join(CARGO_BIN, process.platform === 'win32' ? 'rustviz.exe' : 'rustviz');

const SRC_ROOT = path.join(ROOT, 'content', 'visuals-src');
const OUT_ROOT = path.join(ROOT, 'public', 'visuals');

const D2_DARK_THEME = '200'; // Dark Mauve

function getIsolatedEnv(): NodeJS.ProcessEnv {
  const pathSep = process.platform === 'win32' ? ';' : ':';
  return {
    ...process.env,
    CARGO_HOME,
    RUSTUP_HOME,
    PATH: `${CARGO_BIN}${pathSep}${process.env.PATH ?? ''}`,
  };
}

function collectSources(dir: string, filterTopic?: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];

  for (const phaseEntry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!phaseEntry.isDirectory()) continue;
    const phasePath = path.join(dir, phaseEntry.name);

    for (const topicEntry of fs.readdirSync(phasePath, { withFileTypes: true })) {
      if (!topicEntry.isDirectory()) continue;
      if (filterTopic && topicEntry.name !== filterTopic) continue;

      const topicPath = path.join(phasePath, topicEntry.name);
      for (const fileEntry of fs.readdirSync(topicPath, { withFileTypes: true })) {
        if (!fileEntry.isFile()) continue;
        if (fileEntry.name.endsWith('.d2') || fileEntry.name.endsWith('.rs')) {
          results.push(path.join(topicPath, fileEntry.name));
        }
      }
    }
  }

  return results;
}

function renderD2(srcPath: string, outPath: string, env: NodeJS.ProcessEnv): void {
  if (!fs.existsSync(D2_BIN)) {
    throw new Error(`D2 binary not found at ${path.relative(ROOT, D2_BIN)}. Run "yarn visuals:setup" first.`);
  }
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const res = spawnSync(D2_BIN, [`--theme=${D2_DARK_THEME}`, srcPath, outPath], {
    env,
    stdio: 'inherit',
  });
  if (res.status !== 0) {
    throw new Error(`D2 render failed for ${path.relative(ROOT, srcPath)} (exit ${res.status ?? 'unknown'})`);
  }
}

function renderRustViz(srcPath: string, outPath: string, env: NodeJS.ProcessEnv): void {
  if (!fs.existsSync(RUSTVIZ_BIN)) {
    throw new Error(
      `RustViz binary not found at ${path.relative(ROOT, RUSTVIZ_BIN)}. Run "yarn visuals:setup" first.`
    );
  }
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  const res = spawnSync(RUSTVIZ_BIN, ['html', srcPath, '-o', outPath], {
    env,
    stdio: 'inherit',
  });
  if (res.status !== 0) {
    throw new Error(
      `RustViz render failed for ${path.relative(ROOT, srcPath)} (exit ${res.status ?? 'unknown'})`
    );
  }
}

function main() {
  if (!fs.existsSync(TOOLS_DIR)) {
    console.error('Missing .tools/ directory. Run "yarn visuals:setup" first.');
    process.exit(1);
  }

  const filterTopic = process.argv[2];
  const sources = collectSources(SRC_ROOT, filterTopic);

  if (sources.length === 0) {
    console.log(
      filterTopic
        ? `No .d2 or .rs visual sources found for topic "${filterTopic}".`
        : 'No .d2 or .rs visual sources found in content/visuals-src/.'
    );
    return;
  }

  const env = getIsolatedEnv();
  let rendered = 0;

  for (const srcPath of sources) {
    const rel = path.relative(SRC_ROOT, srcPath);
    const parsed = path.parse(rel);
    const isD2 = parsed.ext === '.d2';
    const outExt = isD2 ? '.svg' : '.html';
    const outPath = path.join(OUT_ROOT, parsed.dir, `${parsed.name}${outExt}`);

    if (isD2) {
      renderD2(srcPath, outPath, env);
    } else {
      renderRustViz(srcPath, outPath, env);
    }
    console.log(`Rendered: ${path.relative(ROOT, outPath)}`);
    rendered += 1;
  }

  console.log(`\nDone. Rendered ${rendered} visual(s).`);
}

main();

