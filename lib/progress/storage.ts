import type { StateStorage } from 'zustand/middleware';

export const PROGRESS_STORAGE_KEY = 'rust-mastery:progress:v1';
export const PROGRESS_BACKUP_KEY = 'rust-mastery:progress:backup';
const MAX_DRAFTS_BYTES = 100_000;

export type StorageStatus = 'ok' | 'blocked' | 'quota';

let currentStorageStatus: StorageStatus = 'ok';
const statusListeners = new Set<(status: StorageStatus) => void>();

function setStorageStatus(status: StorageStatus) {
  if (currentStorageStatus !== status) {
    currentStorageStatus = status;
    for (const listener of statusListeners) {
      listener(status);
    }
  }
}

export function getStorageStatus(): StorageStatus {
  return currentStorageStatus;
}

export function subscribeStorageStatus(listener: (status: StorageStatus) => void): () => void {
  statusListeners.add(listener);
  return () => {
    statusListeners.delete(listener);
  };
}

function isQuotaError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  return (
    err.name === 'QuotaExceededError' ||
    err.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    err.message.toLowerCase().includes('quota')
  );
}

export function trimDraftsPayload(rawJson: string): string {
  try {
    const parsed = JSON.parse(rawJson) as { state?: { drafts?: Record<string, string> } };
    const drafts = parsed?.state?.drafts;
    if (!drafts || typeof drafts !== 'object') return rawJson;

    const entries = Object.entries(drafts);
    let totalBytes = entries.reduce((sum, [, v]) => sum + v.length, 0);
    if (totalBytes <= MAX_DRAFTS_BYTES) return rawJson;

    // Drop oldest keys first (insertion order)
    for (const [key, val] of entries) {
      if (totalBytes <= MAX_DRAFTS_BYTES) break;
      delete drafts[key];
      totalBytes -= val.length;
    }
    return JSON.stringify(parsed);
  } catch {
    return rawJson;
  }
}

export interface SyncStateStorage extends StateStorage {
  getItem(name: string): string | null;
  setItem(name: string, value: string): void;
  removeItem(name: string): void;
}

export const progressStorage: SyncStateStorage = {
  getItem(name: string): string | null {
    if (typeof window === 'undefined') return null;
    try {
      const value = window.localStorage.getItem(name);
      setStorageStatus('ok');
      return value;
    } catch {
      setStorageStatus('blocked');
      return null;
    }
  },

  setItem(name: string, value: string): void {
    if (typeof window === 'undefined') return;
    const trimmed = trimDraftsPayload(value);
    try {
      window.localStorage.setItem(name, trimmed);
      setStorageStatus('ok');
    } catch (err) {
      if (isQuotaError(err)) {
        // Attempt aggressive draft eviction once
        try {
          const parsed = JSON.parse(trimmed) as { state?: { drafts?: Record<string, string> } };
          if (parsed?.state?.drafts) {
            parsed.state.drafts = {};
            window.localStorage.setItem(name, JSON.stringify(parsed));
            setStorageStatus('quota');
            return;
          }
        } catch {
          // fall through
        }
        setStorageStatus('quota');
      } else {
        setStorageStatus('blocked');
      }
    }
  },

  removeItem(name: string): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(name);
      setStorageStatus('ok');
    } catch {
      setStorageStatus('blocked');
    }
  },
};

export function readBackupRaw(): string | null {
  return progressStorage.getItem(PROGRESS_BACKUP_KEY);
}

export function writeBackupRaw(raw: string): void {
  progressStorage.setItem(PROGRESS_BACKUP_KEY, raw);
}

export function clearBackupRaw(): void {
  progressStorage.removeItem(PROGRESS_BACKUP_KEY);
}
