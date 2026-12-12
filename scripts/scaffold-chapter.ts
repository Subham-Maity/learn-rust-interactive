import fs from 'node:fs';
import path from 'node:path';
import { getPhase } from '../lib/curriculum/selectors';

const ROOT = process.cwd();
const PLAN_PATH = path.join(ROOT, 'content', 'plan.md');
const PHASES_DIR = path.join(ROOT, 'content', 'phases');

function writeIfAllowed(filePath: string, content: string, force: boolean): boolean {
  if (fs.existsSync(filePath) && !force) {
    console.log(`  skip (exists): ${path.relative(ROOT, filePath)}`);
    return false;
  }
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf-8');
  console.log(`  wrote: ${path.relative(ROOT, filePath)}`);
  return true;
}

interface ParsedTopicBody {
  learn: string[];
  why: string;
  dropHabit: string;
  games: {
    kind: 'CompilerFight' | 'PredictIt' | 'BuildIt';
    description: string;
    code?: string;
    expectedError?: string;
    goal?: string;
    rule?: string;
    winCondition?: string;
    forbid?: string[];
  }[];
  checkpoints: string[];
}

function parseTopicSection(lines: string[]): ParsedTopicBody {
  const result: ParsedTopicBody = {
    learn: [],
    why: '',
    dropHabit: '',
    games: [],
    checkpoints: [],
  };

  let section: 'learn' | 'why' | 'drop' | 'games' | 'checkpoint' | null = null;
  let currentGame: ParsedTopicBody['games'][number] | null = null;
  let inCode = false;
  let codeLines: string[] = [];

  for (const line of lines) {
    if (inCode) {
      if (line.trim().startsWith('```')) {
        inCode = false;
        if (currentGame) currentGame.code = codeLines.join('\n');
        codeLines = [];
      } else {
        codeLines.push(line.replace(/^\s{4}/, ''));
      }
      continue;
    }

    if (line.trim().startsWith('```rust') || line.trim().startsWith('```toml') || line.trim().startsWith('```bash')) {
      inCode = true;
      codeLines = [];
      continue;
    }

    if (/^-\s+\*\*Learn:\*\*/.test(line)) {
      section = 'learn';
      continue;
    }
    if (/^-\s+\*\*Why it exists:\*\*/.test(line)) {
      section = 'why';
      result.why = line.replace(/^-\s+\*\*Why it exists:\*\*\s*/, '').trim();
      continue;
    }
    if (/^-\s+\*\*Drop this habit:\*\*/.test(line)) {
      section = 'drop';
      result.dropHabit = line.replace(/^-\s+\*\*Drop this habit:\*\*\s*/, '').trim();
      continue;
    }
    if (/^-\s+\*\*Games:\*\*/.test(line)) {
      section = 'games';
      continue;
    }
    if (/^-\s+\*\*Checkpoint:\*\*/.test(line)) {
      if (currentGame) {
        result.games.push(currentGame);
        currentGame = null;
      }
      section = 'checkpoint';
      continue;
    }

    if (section === 'learn' && /^\s{2,}-\s+/.test(line)) {
      result.learn.push(line.replace(/^\s+-\s+/, '').trim());
    } else if (section === 'checkpoint' && /^\s{2,}-\s+/.test(line)) {
      result.checkpoints.push(line.replace(/^\s+-\s+/, '').trim());
    } else if (section === 'games' && /^\s{2,}-\s+\[\s\]\s+/.test(line)) {
      if (currentGame) result.games.push(currentGame);
      const desc = line.replace(/^\s+-\s+\[\s\]\s+/, '').trim();
      const kind: 'CompilerFight' | 'PredictIt' | 'BuildIt' = desc.startsWith('Compiler Fight')
        ? 'CompilerFight'
        : desc.startsWith('Predict It')
        ? 'PredictIt'
        : 'BuildIt';

      const errMatch = desc.match(/Expected error[s]?:\s*`([^`]+)`/i);
      const goalMatch = desc.match(/Goal:\s*([^.]+(?:\.[^R]|$))/i);
      const ruleMatch = desc.match(/Rule:\s*(.+)$/i);
      const winMatch = desc.match(/Win condition:\s*(.+)$/i);
      const forbid: string[] = [];
      if (/zero\s+`\.clone\(\)`/i.test(desc)) forbid.push('.clone()');

      currentGame = {
        kind,
        description: desc,
        expectedError: errMatch?.[1],
        goal: goalMatch?.[1]?.trim(),
        rule: ruleMatch?.[1]?.trim(),
        winCondition: winMatch?.[1]?.trim(),
        ...(forbid.length > 0 ? { forbid } : {}),
      };
    }
  }

  if (currentGame) result.games.push(currentGame);
  return result;
}

function main() {
  const args = process.argv.slice(2);
  const force = args.includes('--force');
  const phaseArg = args.find((a) => /^\d+$/.test(a));
  if (!phaseArg) {
    console.error('Usage: tsx scripts/scaffold-chapter.ts <phase-number> [--force]');
    process.exit(1);
  }

  const phaseNum = Number(phaseArg);
  const phase = getPhase(phaseNum);
  if (!phase) {
    console.error(`Phase ${phaseNum} not found in manifest.`);
    process.exit(1);
  }

  const planLines = fs.readFileSync(PLAN_PATH, 'utf-8').split(/\r?\n/);
  const dir = path.join(PHASES_DIR, `${String(phase.id).padStart(2, '0')}-${phase.slug}`);
  const todos: string[] = [];

  console.log(`Scaffolding Phase ${phase.id}: ${phase.title}`);

  writeIfAllowed(
    path.join(dir, '_phase.mdx'),
    `---\nphase: ${phase.id}\ntitle: ${JSON.stringify(phase.title)}\npublished: false\n---\n\n${phase.goal}\n`,
    force
  );

  for (const topic of phase.topics) {
    const startRe = new RegExp(`^###\\s+${topic.id.replace('.', '\\.')}\\s+`);
    const startIdx = planLines.findIndex((l) => startRe.test(l));
    let endIdx = planLines.length;
    for (let i = startIdx + 1; i < planLines.length; i++) {
      if (/^#{2,4}\s+/.test(planLines[i])) {
        endIdx = i;
        break;
      }
    }

    const parsed = startIdx !== -1 ? parseTopicSection(planLines.slice(startIdx + 1, endIdx)) : null;

    const learnBlock = parsed?.learn.length
      ? parsed.learn.map((b) => `- ${b}`).join('\n')
      : '- TODO(author): add Learn bullets';
    const whyBlock = parsed?.why || 'TODO(author): explain why this concept exists.';
    const dropBlock = parsed?.dropHabit || 'TODO(author): add TypeScript/JS contrast.';

    const gameBlocks: string[] = [];
    let fightCount = 0;
    let predCount = 0;
    let buildCount = 0;

    for (const g of parsed?.games ?? []) {
      if (g.kind === 'CompilerFight') {
        fightCount += 1;
        const gid = `compiler-fight-${String.fromCharCode(96 + fightCount)}`;
        const expErr = g.expectedError ?? 'TODO(author)';
        const goal = g.goal ?? 'TODO(author)';
        const rule = g.rule ?? 'TODO(author)';
        if (expErr === 'TODO(author)' || goal === 'TODO(author)' || rule === 'TODO(author)') {
          todos.push(`${topic.id} (${gid}): missing parsed CompilerFight field`);
        }
        const forbidAttr = g.forbid ? ` forbid={${JSON.stringify(g.forbid)}}` : '';
        gameBlocks.push(
          `<CompilerFight\n  id="${gid}"\n  expectedError=${JSON.stringify(expErr)}\n  goal=${JSON.stringify(goal)}\n  rule=${JSON.stringify(rule)}${forbidAttr}\n>\n\`\`\`rust\n${g.code ?? 'fn main() {\n    // TODO(author)\n}'}\n\`\`\`\n</CompilerFight>`
        );
      } else if (g.kind === 'PredictIt') {
        predCount += 1;
        const gid = `predict-it-${String.fromCharCode(96 + predCount)}`;
        gameBlocks.push(
          `<PredictIt\n  id="${gid}"\n  expectNote=${JSON.stringify(g.description)}\n>\n\`\`\`rust\n${g.code ?? 'fn main() {\n    // TODO(author)\n}'}\n\`\`\`\n</PredictIt>`
        );
      } else {
        buildCount += 1;
        const gid = `build-it-${String.fromCharCode(96 + buildCount)}`;
        const win = g.winCondition ?? 'TODO(author)';
        if (win === 'TODO(author)') todos.push(`${topic.id} (${gid}): missing winCondition`);
        gameBlocks.push(
          `<BuildIt\n  id="${gid}"\n  runner="local"\n  commands={[\n    { cmd: "cargo run --quiet", expect: ${JSON.stringify(win)} }\n  ]}\n  winCondition=${JSON.stringify(win)}\n/>`
        );
      }
    }

    if (gameBlocks.length === 0) {
      todos.push(`${topic.id}: no games parsed`);
      gameBlocks.push(
        `<BuildIt id="build-it-a" runner="local" commands={[{ cmd: "cargo check", expect: "exits 0" }]} winCondition="TODO(author)" />`
      );
    }

    const qList =
      parsed?.checkpoints.length
        ? parsed.checkpoints
        : Array.from({ length: topic.checkpointCount }, (_, i) => `TODO(author): Question ${i + 1}`);

    const qBlock = qList.map((q, idx) => `<Q id="q-${idx + 1}">${q}</Q>`).join('\n');

    const summary = `${topic.title} - ${whyBlock}`.slice(0, 190);
    const safeSummary = summary.length >= 20 ? summary : `${topic.title} - Rust Mastery Phase ${phase.id} lesson.`;

    const mdx = `---
id: "${topic.id}"
phase: ${phase.id}
order: ${topic.order}
title: ${JSON.stringify(topic.title)}
summary: ${JSON.stringify(safeSummary)}
published: false
---

<Learn>
${learnBlock}
{/* Optional visual slot (see section 6 of plan.md):
<Visual src="/visuals/${String(phase.id).padStart(2, '0')}-${phase.slug}/${topic.id}-${topic.slug}/diagram.svg" alt="..." caption="..." />
*/}
</Learn>

<Why>
${whyBlock}
</Why>

<DropHabit>
${dropBlock}
</DropHabit>

${gameBlocks.join('\n\n')}

<Checkpoint>
${qBlock}
</Checkpoint>
`;

    writeIfAllowed(path.join(dir, `${topic.id}-${topic.slug}.mdx`), mdx, force);
  }

  writeIfAllowed(
    path.join(dir, 'boss.mdx'),
    `---
phase: ${phase.id}
title: ${JSON.stringify(phase.boss.title)}
summary: ${JSON.stringify(`Phase ${phase.id} Boss Fight: ${phase.boss.title}`.slice(0, 190))}
published: false
stages:
  - id: "stage-1"
    label: "TODO(author): Stage 1"
  - id: "stage-2"
    label: "TODO(author): Stage 2"
  - id: "stage-3"
    label: "TODO(author): Stage 3"
winCondition: "TODO(author): add Boss Fight win condition from plan.md"
---

TODO(author): add Boss Fight rules and context from \`content/plan.md\`.
`,
    force
  );

  if (todos.length > 0) {
    console.log('\nUnparsed / TODO(author) items:');
    for (const t of todos) console.log(`  - ${t}`);
  }
}

main();

