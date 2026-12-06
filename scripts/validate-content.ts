import path from 'node:path';
import { validateContentTree } from '../lib/content/validate';

const writeLock = process.argv.includes('--write-lock');
const phasesDir = path.join(process.cwd(), 'content', 'phases');
const lockPath = path.join(process.cwd(), 'content', '.ids.lock.json');

const result = validateContentTree({ phasesDir, lockPath, writeLock });

if (!result.ok) {
  console.error(`Content validation failed with ${result.issues.length} issue(s):`);
  for (const issue of result.issues) {
    console.error(`  [${issue.rule}] ${issue.file}: ${issue.message}`);
  }
  process.exit(1);
}

console.log(`Content validation passed (${Object.keys(result.lock.topics).length} locked published topic(s)).`);

