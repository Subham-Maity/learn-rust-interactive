import { PROGRESS_SCHEMA_VERSION, type ProgressFile, type ProgressState } from './schema';

export function canonicalJson(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(',')}]`;
  }
  const entries = Object.entries(value as Record<string, unknown>)
    .filter(([, v]) => v !== undefined)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return `{${entries.map(([k, v]) => `${JSON.stringify(k)}:${canonicalJson(v)}`).join(',')}}`;
}

export async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  if (typeof globalThis.crypto !== 'undefined' && globalThis.crypto.subtle) {
    const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  const { createHash } = await import('node:crypto');
  return createHash('sha256').update(bytes).digest('hex');
}

export async function buildProgressFile(
  state: ProgressState,
  exportedAt: number = Date.now()
): Promise<ProgressFile> {
  const checksum = await sha256Hex(canonicalJson(state));
  return {
    app: 'rust-mastery',
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    exportedAt,
    checksum,
    state,
  };
}

export function formatExportFilename(exportedAt: number = Date.now()): string {
  const date = new Date(exportedAt).toISOString().slice(0, 10);
  return `rust-mastery-progress-${date}.json`;
}

export async function exportProgress(
  state: ProgressState,
  onMarkExported?: (exportedAt: number) => void
): Promise<ProgressFile> {
  const exportedAt = Date.now();
  const payload = await buildProgressFile(state, exportedAt);
  const json = JSON.stringify(payload, null, 2);

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = formatExportFilename(exportedAt);
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  onMarkExported?.(exportedAt);
  return payload;
}

