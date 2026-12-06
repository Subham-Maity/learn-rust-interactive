import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import type { PhaseMeta, ProjectTag, ReviewRoundMeta, TopicId, TopicMeta } from '../lib/curriculum/types';

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, 'content', 'plan.md');
const PHASES_DIR = path.join(ROOT, 'content', 'phases');
const OUT_PATH = path.join(ROOT, 'lib', 'curriculum', 'manifest.generated.ts');

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[`'"]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function isMdxPublished(filePath: string): boolean {
  if (!fs.existsSync(filePath)) return false;
  const raw = fs.readFileSync(filePath, 'utf-8');
  const { data } = matter(raw);
  return data.published === true;
}

function parseCratesByPhase(lines: string[]): Map<number, string[]> {
  const map = new Map<number, string[]>();
  let inCrates = false;
  for (const line of lines) {
    if (line.startsWith('## Crates You Will Use')) {
      inCrates = true;
      continue;
    }
    if (inCrates && line.startsWith('## ')) {
      break;
    }
    if (inCrates && line.startsWith('|')) {
      const m = line.match(/^\|\s*`([^`]+)`\s*\|\s*Phase\s+(\d+)\s*\|/);
      if (m) {
        const crate = m[1].trim();
        const phase = Number(m[2]);
        const list = map.get(phase) ?? [];
        list.push(crate);
        map.set(phase, list);
      }
    }
  }
  return map;
}

export function parsePlan(markdown: string): PhaseMeta[] {
  const lines = markdown.split(/\r?\n/);
  const cratesByPhase = parseCratesByPhase(lines);
  const phases: PhaseMeta[] = [];

  let currentPhase: PhaseMeta | null = null;
  let inEndsWithYouCan = false;
  let inExitChecklist = false;
  let currentTopic: TopicMeta | null = null;
  let inCheckpoint = false;

  const flushTopic = () => {
    if (currentTopic && currentPhase) {
      currentPhase.topics.push(currentTopic);
      currentTopic = null;
    }
    inCheckpoint = false;
  };

  const flushPhase = () => {
    flushTopic();
    if (currentPhase) {
      phases.push(currentPhase);
      currentPhase = null;
    }
    inEndsWithYouCan = false;
    inExitChecklist = false;
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // ## Phase N: Title
    const phaseMatch = line.match(/^##\s+Phase\s+(\d+):\s+(.+)$/);
    if (phaseMatch) {
      flushPhase();
      const id = Number(phaseMatch[1]);
      const rawTitle = phaseMatch[2].trim();
      const title = rawTitle.replace(/\s+-\s+.*$/, '').trim();
      const slug = slugify(title);
      const project: ProjectTag = id <= 12 ? 'taskctl' : 'kvnode';

      currentPhase = {
        id,
        slug,
        title,
        goal: '',
        endsWithYouCan: [],
        rank: '',
        project,
        topics: [],
        boss: { title: '', xp: 50, status: 'planned' },
        exitChecklist: [],
        crates: cratesByPhase.get(id) ?? [],
      };
      continue;
    }

    if (!currentPhase) continue;

    if (line.startsWith('**Goal:**')) {
      currentPhase.goal = line.replace('**Goal:**', '').trim();
      inEndsWithYouCan = false;
      continue;
    }

    if (line.startsWith('**At the end you can:**')) {
      inEndsWithYouCan = true;
      continue;
    }

    if (line.startsWith('**Rank unlocked:**')) {
      inEndsWithYouCan = false;
      const rawRank = line.replace('**Rank unlocked:**', '').trim();
      if (currentPhase.id === 18) {
        currentPhase.rank = 'Distributed Rustacean';
        currentPhase.rankTiers = ['core', 'expert'];
      } else {
        currentPhase.rank = rawRank;
      }
      continue;
    }

    if (inEndsWithYouCan) {
      if (line.startsWith('- ')) {
        currentPhase.endsWithYouCan.push(line.slice(2).trim());
        continue;
      } else if (line.trim() === '') {
        inEndsWithYouCan = false;
      }
    }

    // ### N.M Title (XP: 10)
    const topicMatch = line.match(/^###\s+(\d+)\.(\d+)\s+(.+?)\s+\(XP:\s*10\)\s*$/);
    if (topicMatch) {
      flushTopic();
      inExitChecklist = false;
      const phaseNum = Number(topicMatch[1]);
      const order = Number(topicMatch[2]);
      if (phaseNum !== currentPhase.id) {
        throw new Error(`Topic ${phaseNum}.${order} found inside Phase ${currentPhase.id}`);
      }
      const title = topicMatch[3].trim();
      const id = `${phaseNum}.${order}` as TopicId;
      const slug = slugify(title);
      const phaseDir = `${String(phaseNum).padStart(2, '0')}-${currentPhase.slug}`;
      const mdxPath = path.join(PHASES_DIR, phaseDir, `${id}-${slug}.mdx`);

      currentTopic = {
        id,
        phase: phaseNum,
        order,
        slug,
        title,
        xp: 10,
        status: isMdxPublished(mdxPath) ? 'live' : 'planned',
        checkpointCount: 0,
      };
      continue;
    }

    if (currentTopic) {
      if (/^-\s+\*\*Checkpoint:\*\*/.test(line)) {
        inCheckpoint = true;
        continue;
      }
      if (inCheckpoint) {
        if (/^\s{2,}-\s+/.test(line)) {
          currentTopic.checkpointCount += 1;
          continue;
        }
        if (line.trim() !== '' && !/^\s{2,}/.test(line)) {
          inCheckpoint = false;
        }
      }
    }

    // ### Phase N Boss Fight: Title
    const bossMatch = line.match(/^###\s+Phase\s+(\d+)\s+Boss Fight(?:\s*\([^)]+\))?:\s+(.+)$/);
    if (bossMatch) {
      flushTopic();
      inExitChecklist = false;
      const phaseNum = Number(bossMatch[1]);
      if (phaseNum !== currentPhase.id) {
        throw new Error(`Boss Fight for Phase ${phaseNum} found inside Phase ${currentPhase.id}`);
      }
      const phaseDir = `${String(phaseNum).padStart(2, '0')}-${currentPhase.slug}`;
      const bossPath = path.join(PHASES_DIR, phaseDir, 'boss.mdx');
      currentPhase.boss = {
        title: bossMatch[2].trim(),
        xp: 50,
        status: isMdxPublished(bossPath) ? 'live' : 'planned',
      };
      continue;
    }

    // ### Phase N Exit Checklist
    const exitMatch = line.match(/^###\s+Phase\s+(\d+)\s+Exit Checklist\s*$/);
    if (exitMatch) {
      flushTopic();
      inExitChecklist = true;
      continue;
    }

    if (inExitChecklist) {
      const checkMatch = line.match(/^-\s+\[\s\]\s+(.+)$/);
      if (checkMatch) {
        currentPhase.exitChecklist.push(checkMatch[1].trim());
        continue;
      }
    }

    // #### Review Round N (Phases X-Y Mixed Drill, +25 XP)
    const reviewMatch = line.match(/^####\s+Review Round\s+(\d+)\s+\(Phases\s+(\d+)-(\d+)[^)]*\)\s*$/);
    if (reviewMatch) {
      inExitChecklist = false;
      const roundNum = Number(reviewMatch[1]);
      const startPhase = Number(reviewMatch[2]);
      const endPhase = Number(reviewMatch[3]);
      const coversPhases: number[] = [];
      for (let p = startPhase; p <= endPhase; p++) coversPhases.push(p);

      const phaseDir = `${String(currentPhase.id).padStart(2, '0')}-${currentPhase.slug}`;
      const reviewPath = path.join(PHASES_DIR, phaseDir, 'review.mdx');
      const reviewRound: ReviewRoundMeta = {
        id: `review-${roundNum}`,
        label: `Review Round ${roundNum} (Phases ${startPhase}–${endPhase})`,
        coversPhases,
        xp: 25,
        status: isMdxPublished(reviewPath) ? 'live' : 'planned',
      };
      currentPhase.reviewRound = reviewRound;
      continue;
    }

    // #### Final Review Round (Full-Stack Rust Mastery Drill, +25 XP)
    const finalReviewMatch = line.match(/^####\s+Final Review Round\s+\(([^)]+)\)\s*$/);
    if (finalReviewMatch) {
      inExitChecklist = false;
      const phaseDir = `${String(currentPhase.id).padStart(2, '0')}-${currentPhase.slug}`;
      const reviewPath = path.join(PHASES_DIR, phaseDir, 'review.mdx');
      currentPhase.reviewRound = {
        id: 'review-final',
        label: 'Final Review Round (Full-Stack Rust Mastery Drill)',
        coversPhases: Array.from({ length: 18 }, (_, idx) => idx + 1),
        xp: 25,
        status: isMdxPublished(reviewPath) ? 'live' : 'planned',
      };
      continue;
    }
  }

  flushPhase();

  // Validate against expected phase count
  if (phases.length !== 18) {
    throw new Error(`Expected 18 phases in plan.md, parsed ${phases.length}`);
  }
  for (const p of phases) {
    if (!p.title || !p.rank || !p.boss.title || p.topics.length === 0) {
      throw new Error(`Incomplete phase ${p.id}: title=${p.title}, rank=${p.rank}, topics=${p.topics.length}`);
    }
  }

  return phases;
}

function buildPhaseZero(): PhaseMeta {
  const slug = 'rust-foundations-and-setup';
  const dir = path.join(PHASES_DIR, `00-${slug}`);
  const t1Slug = 'why-rust-history-binary-and-principles';
  const t2Slug = 'installing-rust-and-ide-setup';

  return {
    id: 0,
    slug,
    title: 'Rust Foundations & Local Setup',
    goal: 'Understand why Rust was created, how it compiles to native binaries without a garbage collector, and install rustup + your IDE on Windows, macOS, or Linux.',
    endsWithYouCan: [
      'Explain why Rust eliminates C/C++ memory bugs at compile time without a garbage collector',
      'Install rustup, rustc, and cargo on Windows, macOS, or Linux',
      'Run Rust code from the CLI, VS Code (rust-analyzer), JetBrains RustRover, or the browser playground',
    ],
    rank: 'Forge Initiate',
    project: 'foundations',
    topics: [
      {
        id: '0.1',
        phase: 0,
        order: 1,
        slug: t1Slug,
        title: 'Why Rust Exists: History, Native Binaries, and C++ Comparison',
        xp: 10,
        status: isMdxPublished(path.join(dir, `0.1-${t1Slug}.mdx`)) ? 'live' : 'planned',
        checkpointCount: 3,
      },
      {
        id: '0.2',
        phase: 0,
        order: 2,
        slug: t2Slug,
        title: 'Installing Rust & IDE Setup (Windows, macOS, Linux)',
        xp: 10,
        status: isMdxPublished(path.join(dir, `0.2-${t2Slug}.mdx`)) ? 'live' : 'planned',
        checkpointCount: 3,
      },
      {
        id: '0.3',
        phase: 0,
        order: 3,
        slug: 'first-binary-rustc-vs-cargo',
        title: 'Your First Binary: rustc, .exe/.pdb, and Cargo',
        xp: 10,
        status: isMdxPublished(path.join(dir, '0.3-first-binary-rustc-vs-cargo.mdx')) ? 'live' : 'planned',
        checkpointCount: 3,
      },
    ],
    boss: {
      title: 'Local Toolchain & First Native Binary',
      xp: 50,
      status: isMdxPublished(path.join(dir, 'boss.mdx')) ? 'live' : 'planned',
    },
    exitChecklist: [
      'I can explain how Rust compiles to native machine code with zero garbage collector',
      'I have rustup, rustc, and cargo installed and verified in my terminal',
      'I have configured VS Code (with rust-analyzer) or my preferred IDE to run Rust',
    ],
    crates: [],
  };
}

function main() {
  const markdown = fs.readFileSync(PLAN_PATH, 'utf-8');
  const phases = [buildPhaseZero(), ...parsePlan(markdown)];

  const output = `// AUTO-GENERATED BY scripts/sync-curriculum.ts - DO NOT EDIT BY HAND.
import type { PhaseMeta } from './types';

export const CURRICULUM_MANIFEST: readonly PhaseMeta[] = ${JSON.stringify(phases, null, 2)} as const;
`;

  const existing = fs.existsSync(OUT_PATH) ? fs.readFileSync(OUT_PATH, 'utf-8') : '';
  if (existing !== output) {
    fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
    fs.writeFileSync(OUT_PATH, output, 'utf-8');
    console.log(`Updated ${path.relative(ROOT, OUT_PATH)} (${phases.length} phases, ${phases.reduce((s, p) => s + p.topics.length, 0)} topics)`);
  } else {
    console.log(`Manifest up to date (${phases.length} phases, ${phases.reduce((s, p) => s + p.topics.length, 0)} topics)`);
  }
}

main();

