import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { remarkGameCode } from '@/lib/content/remark-game-code';
import { validateContentTree } from '@/lib/content/validate';

describe('remarkGameCode', () => {
  it('extracts fenced rust code with \\n, \\", {}, and ${ untouched into code attribute', () => {
    const rawRust = 'fn main() {\n    let s = "hello \\"world\\"";\n    println!("${val} {}", s);\n}';
    const tree = {
      type: 'root',
      children: [
        {
          type: 'mdxJsxFlowElement',
          name: 'CompilerFight',
          attributes: [{ type: 'mdxJsxAttribute' as const, name: 'id', value: 'fight-1' }],
          children: [
            {
              type: 'code',
              lang: 'rust',
              value: rawRust,
            },
          ],
        },
      ],
    };

    remarkGameCode()(tree);
    const el = tree.children[0];
    expect(el.children).toHaveLength(0);
    const codeAttr = el.attributes?.find((a) => a.name === 'code');
    expect(codeAttr?.value).toBe(rawRust);
  });
});

describe('validateContentTree', () => {
  function setupTempDir() {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rm-val-'));
    const phasesDir = path.join(tmp, 'phases', '01-setup-and-compiler-habits');
    fs.mkdirSync(phasesDir, { recursive: true });
    const lockPath = path.join(tmp, '.ids.lock.json');
    fs.writeFileSync(lockPath, JSON.stringify({ topics: {} }), 'utf-8');
    return { tmp, phasesDir, lockPath };
  }

  const validMdx = `---
id: "1.1"
phase: 1
order: 1
title: "Creating and Exploring a Cargo Project"
summary: "Create your first binary crate with cargo new and explore Cargo.toml."
published: true
---

<Learn>
- Point one
</Learn>

<Why>
Because Cargo unifies builds.
</Why>

<DropHabit ts="Expecting package.json">
Cargo.toml is the single manifest.
</DropHabit>

<CompilerFight id="compiler-fight-a" expectedError="E0425" goal="Print hi" rule="Keep println">
\`\`\`rust
fn main() { println!("hi"); }
\`\`\`
</CompilerFight>

<Checkpoint>
<Q id="q-one">What does cargo new create?</Q>
<Q id="q-two">Why ignore target?</Q>
<Q id="q-three">What is the entry point?</Q>
</Checkpoint>
`;

  it('passes on a valid topic and writes lock when writeLock is true', () => {
    const { tmp, phasesDir, lockPath } = setupTempDir();
    fs.writeFileSync(path.join(phasesDir, '1.1-creating-and-exploring-a-cargo-project.mdx'), validMdx, 'utf-8');

    const res = validateContentTree({ phasesDir: path.join(tmp, 'phases'), lockPath, writeLock: true });
    expect(res.ok).toBe(true);
    expect(res.lock.topics['1.1']).toEqual({
      gameIds: ['compiler-fight-a'],
      questionIds: ['q-one', 'q-two', 'q-three'],
    });
    fs.rmSync(tmp, { recursive: true, force: true });
  });

  it('fails when a locked id is renamed or removed', () => {
    const { tmp, phasesDir, lockPath } = setupTempDir();
    fs.writeFileSync(
      lockPath,
      JSON.stringify({
        topics: { '1.1': { gameIds: ['compiler-fight-a'], questionIds: ['q-one', 'q-two', 'q-three'] } },
      }),
      'utf-8'
    );
    const broken = validMdx.replace('compiler-fight-a', 'compiler-fight-renamed');
    fs.writeFileSync(path.join(phasesDir, '1.1-creating-and-exploring-a-cargo-project.mdx'), broken, 'utf-8');

    const res = validateContentTree({ phasesDir: path.join(tmp, 'phases'), lockPath });
    expect(res.ok).toBe(false);
    expect(res.issues.some((i) => i.rule === 'id-lock-violation')).toBe(true);
    fs.rmSync(tmp, { recursive: true, force: true });
  });

  it('fails on missing <Why>, wrong checkpoint count, and non-kebab id', () => {
    const { tmp, phasesDir, lockPath } = setupTempDir();
    const broken = validMdx
      .replace(/<Why>[\s\S]*?<\/Why>/, '')
      .replace('<Q id="q-three">What is the entry point?</Q>', '')
      .replace('compiler-fight-a', 'CompilerFightA');
    fs.writeFileSync(path.join(phasesDir, '1.1-creating-and-exploring-a-cargo-project.mdx'), broken, 'utf-8');

    const res = validateContentTree({ phasesDir: path.join(tmp, 'phases'), lockPath });
    expect(res.ok).toBe(false);
    const rules = new Set(res.issues.map((i) => i.rule));
    expect(rules.has('missing-section')).toBe(true);
    expect(rules.has('checkpoint-count-mismatch')).toBe(true);
    expect(rules.has('non-kebab-id')).toBe(true);
    fs.rmSync(tmp, { recursive: true, force: true });
  });
});
