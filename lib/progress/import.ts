import { ProgressFile, type ProgressState } from './schema';
import { canonicalJson, sha256Hex } from './export';
import { migrateProgressState } from './migrate';
import { computeTotalXp, isPhaseRankUnlocked } from './xp';
import { getAllPhases } from '@/lib/curriculum/selectors';
import { clearBackupRaw, readBackupRaw, writeBackupRaw } from './storage';

const MAX_IMPORT_BYTES = 2 * 1024 * 1024;

export interface ProgressSummary {
  xp: number;
  completedTopics: number;
  unlockedRanks: number;
}

export interface ImportPreviewResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  before: ProgressSummary;
  afterReplace?: ProgressSummary;
  orphans: string[];
  parsedState?: ProgressState;
}

function summarize(state: ProgressState): ProgressSummary {
  const phases = getAllPhases();
  return {
    xp: computeTotalXp(state, phases),
    completedTopics: Object.values(state.topics).filter((t) => typeof t.completedAt === 'number').length,
    unlockedRanks: phases.filter((p) => isPhaseRankUnlocked(state, p)).length,
  };
}

export function findOrphans(state: ProgressState): string[] {
  const phases = getAllPhases();
  const validTopics = new Set(phases.flatMap((p) => p.topics.map((t) => t.id)));
  const validBosses = new Set(phases.map((p) => String(p.id)));
  const validReviews = new Set(phases.map((p) => p.reviewRound?.id).filter(Boolean));

  const orphans: string[] = [];
  for (const tid of Object.keys(state.topics)) {
    if (!validTopics.has(tid as `${number}.${number}`)) orphans.push(`topic:${tid}`);
  }
  for (const pid of Object.keys(state.bosses)) {
    if (!validBosses.has(pid)) orphans.push(`boss:${pid}`);
  }
  for (const rid of Object.keys(state.reviews)) {
    if (!validReviews.has(rid)) orphans.push(`review:${rid}`);
  }
  return orphans;
}

export async function previewImportText(
  rawText: string,
  currentState: ProgressState,
  byteLength: number = new TextEncoder().encode(rawText).byteLength
): Promise<ImportPreviewResult> {
  const before = summarize(currentState);

  if (byteLength > MAX_IMPORT_BYTES) {
    return {
      valid: false,
      errors: [`File exceeds 2 MB limit (${(byteLength / 1024 / 1024).toFixed(2)} MB).`],
      warnings: [],
      before,
      orphans: [],
    };
  }

  let json: unknown;
  try {
    json = JSON.parse(rawText);
  } catch {
    return {
      valid: false,
      errors: ['File is not valid JSON.'],
      warnings: [],
      before,
      orphans: [],
    };
  }

  const fileParsed = ProgressFile.safeParse(json);
  if (!fileParsed.success) {
    return {
      valid: false,
      errors: ['File does not match the Rust Mastery save format (expected app="rust-mastery").'],
      warnings: [],
      before,
      orphans: [],
    };
  }

  const warnings: string[] = [];
  const expectedChecksum = await sha256Hex(canonicalJson(fileParsed.data.state));
  if (fileParsed.data.checksum !== expectedChecksum) {
    warnings.push('Checksum mismatch: this file may have been edited manually.');
  }

  const migrated = migrateProgressState(fileParsed.data.state, fileParsed.data.schemaVersion);
  if (!migrated.ok) {
    return {
      valid: false,
      errors: [migrated.error],
      warnings,
      before,
      orphans: [],
    };
  }

  const orphans = findOrphans(migrated.state);
  return {
    valid: true,
    errors: [],
    warnings,
    before,
    afterReplace: summarize(migrated.state),
    orphans,
    parsedState: migrated.state,
  };
}

export async function previewImportFile(
  file: File,
  currentState: ProgressState
): Promise<ImportPreviewResult> {
  if (file.size > MAX_IMPORT_BYTES) {
    return {
      valid: false,
      errors: [`File exceeds 2 MB limit (${(file.size / 1024 / 1024).toFixed(2)} MB).`],
      warnings: [],
      before: summarize(currentState),
      orphans: [],
    };
  }
  const text = await file.text();
  return previewImportText(text, currentState, file.size);
}

export function backupBeforeImport(currentState: ProgressState): void {
  writeBackupRaw(JSON.stringify(currentState));
}

export function restoreImportBackup(): ProgressState | null {
  const raw = readBackupRaw();
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as ProgressState;
    clearBackupRaw();
    return parsed;
  } catch {
    return null;
  }
}

