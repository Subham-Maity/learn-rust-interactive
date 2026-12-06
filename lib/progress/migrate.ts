import { PROGRESS_SCHEMA_VERSION, ProgressState } from './schema';

export function migrateProgressState(
  rawState: unknown,
  fromVersion: number
): { ok: true; state: ProgressState } | { ok: false; error: string } {
  if (fromVersion > PROGRESS_SCHEMA_VERSION) {
    return {
      ok: false,
      error: `Save file uses newer schema version v${fromVersion} (this app supports up to v${PROGRESS_SCHEMA_VERSION}).`,
    };
  }

  if (fromVersion < 1) {
    return {
      ok: false,
      error: `Unsupported schema version v${fromVersion}.`,
    };
  }

  const parsed = ProgressState.safeParse(rawState);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return {
      ok: false,
      error: `Invalid progress state: ${first ? `${first.path.join('.')}: ${first.message}` : 'unknown format'}`,
    };
  }

  return { ok: true, state: parsed.data };
}

