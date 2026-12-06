'use client';

import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  createEmptyProgressState,
  PROGRESS_SCHEMA_VERSION,
  ProgressState,
  type PredictRecord,
  type TopicProgress,
} from './schema';
import {
  PROGRESS_STORAGE_KEY,
  progressStorage,
  subscribeStorageStatus,
  getStorageStatus,
  type StorageStatus,
} from './storage';
import {
  isBossComplete,
  isPhaseRankUnlocked,
  isReviewComplete,
  isTopicComplete,
  type TopicRequirements,
} from './xp';
import { getPhase } from '@/lib/curriculum/selectors';

export type ProgressEventType =
  | 'topic-complete'
  | 'boss-complete'
  | 'phase-cleared'
  | 'rank-unlocked';

export interface ProgressEvent {
  type: ProgressEventType;
  id: string;
  nonce: number;
}

export interface ProgressStoreState {
  progress: ProgressState;
  lastEvent: ProgressEvent | null;
  storageStatus: StorageStatus;

  commitCheckpointAnswer: (
    topicId: string,
    questionId: string,
    answer: string,
    req: TopicRequirements
  ) => void;
  markGameDone: (topicId: string, gameId: string, req: TopicRequirements) => void;
  lockPrediction: (topicId: string, gameId: string, prediction: string) => void;
  commitResetNote: (topicId: string, gameId: string, resetNote: string) => void;
  recordAttempt: (topicId: string, gameId: string) => void;
  saveDraft: (gameId: string, code: string) => void;
  tickBossStage: (
    phaseId: number,
    stageId: string,
    ticked: boolean,
    requiredStageIds: readonly string[]
  ) => void;
  attestBossWin: (
    phaseId: number,
    met: boolean,
    requiredStageIds: readonly string[]
  ) => void;
  tickReviewItem: (
    reviewId: string,
    itemId: string,
    ticked: boolean,
    requiredItemIds: readonly string[]
  ) => void;
  tickExitItem: (phaseId: number, itemIndex: number, ticked: boolean) => void;
  setMotionSetting: (motion: 'system' | 'reduced' | 'full') => void;
  markExported: (exportedAt?: number) => void;
  resetAll: () => void;
  replaceState: (next: ProgressState) => void;
  mergeState: (incoming: ProgressState) => void;
  clearLastEvent: () => void;
  setStorageStatusValue: (status: StorageStatus) => void;
}

let eventCounter = 0;
function nextEvent(type: ProgressEventType, id: string): ProgressEvent {
  eventCounter += 1;
  return { type, id, nonce: eventCounter };
}

function emptyTopic(): TopicProgress {
  return { games: {}, checkpoint: {} };
}

function checkRankUnlockEvent(
  prev: ProgressState,
  next: ProgressState,
  phaseId: number
): ProgressEvent | null {
  const phase = getPhase(phaseId);
  if (!phase) return null;
  const wasUnlocked = isPhaseRankUnlocked(prev, phase);
  const isNowUnlocked = isPhaseRankUnlocked(next, phase);
  if (!wasUnlocked && isNowUnlocked) {
    return nextEvent('rank-unlocked', String(phaseId));
  }
  return null;
}

export const useProgressStore = create<ProgressStoreState>()(
  persist(
    (set, get) => ({
      progress: createEmptyProgressState(),
      lastEvent: null,
      storageStatus: getStorageStatus(),

      commitCheckpointAnswer(topicId, questionId, answer, req) {
        const now = Date.now();
        const prev = get().progress;
        const existingTopic = prev.topics[topicId] ?? emptyTopic();
        const wasDone = Boolean(existingTopic.completedAt);

        const updatedTopic: TopicProgress = {
          ...existingTopic,
          checkpoint: {
            ...existingTopic.checkpoint,
            [questionId]: { answer, committedAt: now },
          },
        };

        const completeNow = wasDone || isTopicComplete(updatedTopic, req);
        if (completeNow && !updatedTopic.completedAt) {
          updatedTopic.completedAt = now;
        }

        const next: ProgressState = {
          ...prev,
          updatedAt: now,
          topics: { ...prev.topics, [topicId]: updatedTopic },
        };

        const phaseNum = Number(topicId.split('.')[0]);
        const rankEv = checkRankUnlockEvent(prev, next, phaseNum);
        const ev = rankEv ?? (!wasDone && completeNow ? nextEvent('topic-complete', topicId) : get().lastEvent);

        set({ progress: next, lastEvent: ev });
      },

      markGameDone(topicId, gameId, req) {
        const now = Date.now();
        const prev = get().progress;
        const existingTopic = prev.topics[topicId] ?? emptyTopic();
        const wasDone = Boolean(existingTopic.completedAt);
        const existingGame = existingTopic.games[gameId] ?? { done: false, attempts: 0 };

        const updatedTopic: TopicProgress = {
          ...existingTopic,
          games: {
            ...existingTopic.games,
            [gameId]: {
              ...existingGame,
              done: true,
              completedAt: existingGame.completedAt ?? now,
            },
          },
        };

        const completeNow = wasDone || isTopicComplete(updatedTopic, req);
        if (completeNow && !updatedTopic.completedAt) {
          updatedTopic.completedAt = now;
        }

        const next: ProgressState = {
          ...prev,
          updatedAt: now,
          topics: { ...prev.topics, [topicId]: updatedTopic },
        };

        const phaseNum = Number(topicId.split('.')[0]);
        const rankEv = checkRankUnlockEvent(prev, next, phaseNum);
        const ev = rankEv ?? (!wasDone && completeNow ? nextEvent('topic-complete', topicId) : get().lastEvent);

        set({ progress: next, lastEvent: ev });
      },

      lockPrediction(topicId, gameId, prediction) {
        const now = Date.now();
        const prev = get().progress;
        const existingTopic = prev.topics[topicId] ?? emptyTopic();
        const existingGame = (existingTopic.games[gameId] ?? {
          done: false,
          attempts: 0,
        }) as PredictRecord;

        // Immutable once locked
        if (existingGame.lockedAt) return;

        const updatedTopic: TopicProgress = {
          ...existingTopic,
          games: {
            ...existingTopic.games,
            [gameId]: {
              ...existingGame,
              prediction,
              lockedAt: now,
            },
          },
        };

        set({
          progress: {
            ...prev,
            updatedAt: now,
            topics: { ...prev.topics, [topicId]: updatedTopic },
          },
        });
      },

      commitResetNote(topicId, gameId, resetNote) {
        const now = Date.now();
        const prev = get().progress;
        const existingTopic = prev.topics[topicId] ?? emptyTopic();
        const existingGame = (existingTopic.games[gameId] ?? {
          done: false,
          attempts: 0,
        }) as PredictRecord;

        const updatedTopic: TopicProgress = {
          ...existingTopic,
          games: {
            ...existingTopic.games,
            [gameId]: {
              ...existingGame,
              resetNote,
            },
          },
        };

        set({
          progress: {
            ...prev,
            updatedAt: now,
            topics: { ...prev.topics, [topicId]: updatedTopic },
          },
        });
      },

      recordAttempt(topicId, gameId) {
        const now = Date.now();
        const prev = get().progress;
        const existingTopic = prev.topics[topicId] ?? emptyTopic();
        const existingGame = existingTopic.games[gameId] ?? { done: false, attempts: 0 };

        const updatedTopic: TopicProgress = {
          ...existingTopic,
          games: {
            ...existingTopic.games,
            [gameId]: {
              ...existingGame,
              attempts: existingGame.attempts + 1,
            },
          },
        };

        set({
          progress: {
            ...prev,
            updatedAt: now,
            topics: { ...prev.topics, [topicId]: updatedTopic },
          },
        });
      },

      saveDraft(gameId, code) {
        const now = Date.now();
        const prev = get().progress;
        if (prev.drafts[gameId] === code) return;

        set({
          progress: {
            ...prev,
            updatedAt: now,
            drafts: { ...prev.drafts, [gameId]: code },
          },
        });
      },

      tickBossStage(phaseId, stageId, ticked, requiredStageIds) {
        const now = Date.now();
        const prev = get().progress;
        const key = String(phaseId);
        const existing = prev.bosses[key] ?? { stages: {}, winConditionMet: false };
        const wasDone = Boolean(existing.completedAt);

        const updatedBoss = {
          ...existing,
          stages: { ...existing.stages, [stageId]: ticked },
        };

        const completeNow = wasDone || isBossComplete(updatedBoss, requiredStageIds);
        if (completeNow && !updatedBoss.completedAt) {
          updatedBoss.completedAt = now;
        }

        const next: ProgressState = {
          ...prev,
          updatedAt: now,
          bosses: { ...prev.bosses, [key]: updatedBoss },
        };

        const rankEv = checkRankUnlockEvent(prev, next, phaseId);
        const ev = rankEv ?? (!wasDone && completeNow ? nextEvent('boss-complete', key) : get().lastEvent);

        set({ progress: next, lastEvent: ev });
      },

      attestBossWin(phaseId, met, requiredStageIds) {
        const now = Date.now();
        const prev = get().progress;
        const key = String(phaseId);
        const existing = prev.bosses[key] ?? { stages: {}, winConditionMet: false };
        const wasDone = Boolean(existing.completedAt);

        const updatedBoss = {
          ...existing,
          winConditionMet: met,
        };

        const completeNow = wasDone || isBossComplete(updatedBoss, requiredStageIds);
        if (completeNow && !updatedBoss.completedAt) {
          updatedBoss.completedAt = now;
        }

        const next: ProgressState = {
          ...prev,
          updatedAt: now,
          bosses: { ...prev.bosses, [key]: updatedBoss },
        };

        const rankEv = checkRankUnlockEvent(prev, next, phaseId);
        const ev = rankEv ?? (!wasDone && completeNow ? nextEvent('boss-complete', key) : get().lastEvent);

        set({ progress: next, lastEvent: ev });
      },

      tickReviewItem(reviewId, itemId, ticked, requiredItemIds) {
        const now = Date.now();
        const prev = get().progress;
        const existing = prev.reviews[reviewId] ?? { items: {} };
        const wasDone = Boolean(existing.completedAt);

        const updatedReview = {
          ...existing,
          items: { ...existing.items, [itemId]: ticked },
        };

        const completeNow = wasDone || isReviewComplete(updatedReview, requiredItemIds);
        if (completeNow && !updatedReview.completedAt) {
          updatedReview.completedAt = now;
        }

        set({
          progress: {
            ...prev,
            updatedAt: now,
            reviews: { ...prev.reviews, [reviewId]: updatedReview },
          },
        });
      },

      tickExitItem(phaseId, itemIndex, ticked) {
        const now = Date.now();
        const prev = get().progress;
        const key = String(phaseId);
        const existing = prev.exitChecklists[key] ?? {};

        const next: ProgressState = {
          ...prev,
          updatedAt: now,
          exitChecklists: {
            ...prev.exitChecklists,
            [key]: { ...existing, [String(itemIndex)]: ticked },
          },
        };

        const rankEv = checkRankUnlockEvent(prev, next, phaseId);
        set({
          progress: next,
          lastEvent: rankEv ?? get().lastEvent,
        });
      },

      setMotionSetting(motion) {
        const prev = get().progress;
        set({
          progress: {
            ...prev,
            updatedAt: Date.now(),
            settings: { ...prev.settings, motion },
          },
        });
      },

      markExported(exportedAt = Date.now()) {
        const prev = get().progress;
        set({
          progress: {
            ...prev,
            meta: { ...prev.meta, lastExportedAt: exportedAt },
          },
        });
      },

      resetAll() {
        set({
          progress: createEmptyProgressState(),
          lastEvent: null,
        });
      },

      replaceState(next) {
        set({
          progress: {
            ...next,
            updatedAt: Date.now(),
            meta: { ...next.meta, lastImportedAt: Date.now() },
          },
          lastEvent: null,
        });
      },

      mergeState(incoming) {
        const now = Date.now();
        const current = get().progress;

        // Merge topics: union of completions; newer timestamp wins for answers
        const mergedTopics: Record<string, TopicProgress> = { ...current.topics };
        for (const [tid, incTopic] of Object.entries(incoming.topics)) {
          const curTopic = mergedTopics[tid];
          if (!curTopic) {
            mergedTopics[tid] = incTopic;
            continue;
          }

          const games = { ...curTopic.games };
          for (const [gid, incGame] of Object.entries(incTopic.games)) {
            const curGame = games[gid];
            if (!curGame) {
              games[gid] = incGame;
            } else {
              games[gid] = {
                ...curGame,
                ...incGame,
                done: curGame.done || incGame.done,
                attempts: Math.max(curGame.attempts, incGame.attempts),
                completedAt:
                  curGame.completedAt && incGame.completedAt
                    ? Math.min(curGame.completedAt, incGame.completedAt)
                    : curGame.completedAt ?? incGame.completedAt,
              };
            }
          }

          const checkpoint = { ...curTopic.checkpoint };
          for (const [qid, incAns] of Object.entries(incTopic.checkpoint)) {
            const curAns = checkpoint[qid];
            if (!curAns || incAns.committedAt > curAns.committedAt) {
              checkpoint[qid] = incAns;
            }
          }

          mergedTopics[tid] = {
            games,
            checkpoint,
            completedAt:
              curTopic.completedAt && incTopic.completedAt
                ? Math.min(curTopic.completedAt, incTopic.completedAt)
                : curTopic.completedAt ?? incTopic.completedAt,
          };
        }

        // Merge bosses
        const mergedBosses = { ...current.bosses };
        for (const [pid, incBoss] of Object.entries(incoming.bosses)) {
          const curBoss = mergedBosses[pid];
          if (!curBoss) {
            mergedBosses[pid] = incBoss;
          } else {
            const stages: Record<string, boolean> = { ...curBoss.stages };
            for (const [sid, val] of Object.entries(incBoss.stages)) {
              stages[sid] = Boolean(stages[sid] || val);
            }
            mergedBosses[pid] = {
              stages,
              winConditionMet: curBoss.winConditionMet || incBoss.winConditionMet,
              completedAt:
                curBoss.completedAt && incBoss.completedAt
                  ? Math.min(curBoss.completedAt, incBoss.completedAt)
                  : curBoss.completedAt ?? incBoss.completedAt,
            };
          }
        }

        // Merge reviews
        const mergedReviews = { ...current.reviews };
        for (const [rid, incRev] of Object.entries(incoming.reviews)) {
          const curRev = mergedReviews[rid];
          if (!curRev) {
            mergedReviews[rid] = incRev;
          } else {
            const items: Record<string, boolean> = { ...curRev.items };
            for (const [iid, val] of Object.entries(incRev.items)) {
              items[iid] = Boolean(items[iid] || val);
            }
            mergedReviews[rid] = {
              items,
              completedAt:
                curRev.completedAt && incRev.completedAt
                  ? Math.min(curRev.completedAt, incRev.completedAt)
                  : curRev.completedAt ?? incRev.completedAt,
            };
          }
        }

        // Merge exit checklists
        const mergedExit = { ...current.exitChecklists };
        for (const [pid, incList] of Object.entries(incoming.exitChecklists)) {
          const curList = mergedExit[pid] ?? {};
          const nextList: Record<string, boolean> = { ...curList };
          for (const [idx, val] of Object.entries(incList)) {
            nextList[idx] = Boolean(nextList[idx] || val);
          }
          mergedExit[pid] = nextList;
        }

        set({
          progress: {
            schemaVersion: PROGRESS_SCHEMA_VERSION,
            createdAt: Math.min(current.createdAt, incoming.createdAt),
            updatedAt: now,
            topics: mergedTopics,
            bosses: mergedBosses,
            reviews: mergedReviews,
            exitChecklists: mergedExit,
            drafts: { ...incoming.drafts, ...current.drafts },
            settings: current.settings,
            meta: { ...current.meta, lastImportedAt: now },
          },
          lastEvent: null,
        });
      },

      clearLastEvent() {
        set({ lastEvent: null });
      },

      setStorageStatusValue(status) {
        set({ storageStatus: status });
      },
    }),
    {
      name: PROGRESS_STORAGE_KEY,
      storage: createJSONStorage(() => progressStorage),
      version: PROGRESS_SCHEMA_VERSION,
      skipHydration: true,
      partialize: (state) => ({ progress: state.progress }),
      migrate(persisted) {
        if (!persisted || typeof persisted !== 'object') {
          return { progress: createEmptyProgressState() };
        }
        const record = persisted as { progress?: unknown };
        const parsed = ProgressState.safeParse(record.progress);
        return {
          progress: parsed.success ? parsed.data : createEmptyProgressState(),
        };
      },
    }
  )
);

export function useProgressHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const unsubStorage = subscribeStorageStatus((status) => {
      useProgressStore.getState().setStorageStatusValue(status);
    });

    const onStorage = (e: StorageEvent) => {
      if (e.key === PROGRESS_STORAGE_KEY) {
        void useProgressStore.persist.rehydrate();
      }
    };
    window.addEventListener('storage', onStorage);

    Promise.resolve(useProgressStore.persist.rehydrate()).finally(() => {
      setHydrated(true);
    });

    return () => {
      unsubStorage();
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return hydrated;
}

