import { describe, it, expect, beforeEach } from 'vitest';
import { createEmptyProgressState, PROGRESS_SCHEMA_VERSION } from '@/lib/progress/schema';
import { computeTotalXp, isPhaseRankUnlocked, isTopicComplete, XP } from '@/lib/progress/xp';
import { buildProgressFile } from '@/lib/progress/export';
import { previewImportText } from '@/lib/progress/import';
import { useProgressStore } from '@/lib/progress/store';
import { getPhase } from '@/lib/curriculum/selectors';

describe('progress engine (M3)', () => {
  beforeEach(() => {
    useProgressStore.getState().resetAll();
  });

  it('derives XP across topic, boss, and review rules and ignores orphans', () => {
    const state = createEmptyProgressState(1000);
    state.topics['1.1'] = { games: {}, checkpoint: {}, completedAt: 1001 };
    state.topics['99.99'] = { games: {}, checkpoint: {}, completedAt: 1002 }; // orphan
    state.bosses['1'] = { stages: {}, winConditionMet: true, completedAt: 1003 };
    state.bosses['99'] = { stages: {}, winConditionMet: true, completedAt: 1004 }; // orphan
    state.reviews['review-1'] = { items: {}, completedAt: 1005 };
    state.reviews['review-999'] = { items: {}, completedAt: 1006 }; // orphan

    const phase1 = getPhase(1)!;
    const phase3 = getPhase(3)!; // has review-1
    expect(computeTotalXp(state, [phase1, phase3])).toBe(XP.topic + XP.boss + XP.review);
  });

  it('completes topic only when all games are done and all checkpoint answers >= 15 chars', () => {
    const req = { gameIds: ['g1', 'g2'], questionIds: ['q1', 'q2'] };
    const store = useProgressStore.getState();

    store.markGameDone('1.1', 'g1', req);
    store.markGameDone('1.1', 'g2', req);
    store.commitCheckpointAnswer('1.1', 'q1', 'This is a valid answer over 15 chars.', req);
    store.commitCheckpointAnswer('1.1', 'q2', 'Too short', req);

    expect(isTopicComplete(useProgressStore.getState().progress.topics['1.1'], req)).toBe(false);
    expect(useProgressStore.getState().progress.topics['1.1']?.completedAt).toBeUndefined();
    expect(useProgressStore.getState().lastEvent).toBeNull();

    store.commitCheckpointAnswer('1.1', 'q2', 'Now this second answer is long enough.', req);
    expect(useProgressStore.getState().progress.topics['1.1']?.completedAt).toBeTypeOf('number');
    expect(useProgressStore.getState().lastEvent?.type).toBe('topic-complete');
  });

  it('unlocks phase rank only when all topics, boss, and exit checklist are complete', () => {
    const phase1 = getPhase(1)!;
    const state = createEmptyProgressState(1000);
    for (const t of phase1.topics) {
      state.topics[t.id] = { games: {}, checkpoint: {}, completedAt: 1001 };
    }
    state.bosses['1'] = { stages: {}, winConditionMet: true, completedAt: 1002 };
    expect(isPhaseRankUnlocked(state, phase1)).toBe(false);

    state.exitChecklists['1'] = {};
    phase1.exitChecklist.forEach((_, idx) => {
      state.exitChecklists['1'][String(idx)] = true;
    });
    expect(isPhaseRankUnlocked(state, phase1)).toBe(true);
  });

  it('round-trips export and import byte-identically and warns on corrupted checksum', async () => {
    const state = createEmptyProgressState(1000);
    state.topics['1.1'] = {
      games: { g1: { done: true, attempts: 2, completedAt: 1005 } },
      checkpoint: { q1: { answer: 'Rust uses Cargo.toml and src/main.rs.', committedAt: 1006 } },
      completedAt: 1006,
    };

    const file = await buildProgressFile(state, 2000);
    const json = JSON.stringify(file);
    const preview = await previewImportText(json, createEmptyProgressState(1000));

    expect(preview.valid).toBe(true);
    expect(preview.warnings).toHaveLength(0);
    expect(preview.parsedState).toEqual(state);

    // Corrupt checksum
    const tampered = JSON.stringify({ ...file, checksum: 'deadbeef' });
    const tamperedPreview = await previewImportText(tampered, createEmptyProgressState(1000));
    expect(tamperedPreview.valid).toBe(true);
    expect(tamperedPreview.warnings.length).toBeGreaterThan(0);
  });

  it('rejects unknown future schema version with a clear error', async () => {
    const state = createEmptyProgressState(1000);
    const file = await buildProgressFile(state, 2000);
    const future = JSON.stringify({ ...file, schemaVersion: PROGRESS_SCHEMA_VERSION + 5 });

    const preview = await previewImportText(future, createEmptyProgressState(1000));
    expect(preview.valid).toBe(false);
    expect(preview.errors[0]).toContain('newer schema version');
  });

  it('merges completions as union and resolves answer conflicts by newer timestamp', () => {
    const store = useProgressStore.getState();
    const req = { gameIds: ['g1'], questionIds: ['q1'] };
    store.markGameDone('1.1', 'g1', req);
    store.commitCheckpointAnswer('1.1', 'q1', 'Older local answer that is long enough', req);

    const localTopic = useProgressStore.getState().progress.topics['1.1'];
    const olderTs = localTopic.checkpoint['q1'].committedAt - 10_000;
    localTopic.checkpoint['q1'].committedAt = olderTs;

    const incoming = createEmptyProgressState(1000);
    incoming.topics['1.1'] = {
      games: { g1: { done: true, attempts: 1, completedAt: 1200 } },
      checkpoint: { q1: { answer: 'Newer imported answer that wins', committedAt: olderTs + 5000 } },
      completedAt: 1200,
    };
    incoming.topics['1.2'] = {
      games: { g1: { done: true, attempts: 1, completedAt: 1300 } },
      checkpoint: {},
      completedAt: 1300,
    };

    store.mergeState(incoming);
    const merged = useProgressStore.getState().progress;
    expect(merged.topics['1.1'].checkpoint['q1'].answer).toBe('Newer imported answer that wins');
    expect(merged.topics['1.2'].completedAt).toBe(1300);
  });

  it('keeps working in memory when localStorage is blocked and never fires events on hydration', async () => {
    const original = window.localStorage;
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('SecurityError: blocked');
      },
    });

    await useProgressStore.persist.rehydrate();
    expect(useProgressStore.getState().lastEvent).toBeNull();

    const req = { gameIds: ['g1'], questionIds: [] };
    useProgressStore.getState().markGameDone('1.1', 'g1', req);
    expect(useProgressStore.getState().progress.topics['1.1'].games['g1'].done).toBe(true);

    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: original,
    });
  });
});

