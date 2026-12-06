import type { ProgressState } from './schema';
import { computeLevel, computeTotalXp, isPhaseRankUnlocked } from './xp';
import { getAllPhases, getNextUnfinished } from '@/lib/curriculum/selectors';
import type { PhaseMeta, TopicMeta } from '@/lib/curriculum/types';

export function selectTotalXp(state: ProgressState): number {
  return computeTotalXp(state, getAllPhases());
}

export function selectLevel(state: ProgressState): number {
  return computeLevel(selectTotalXp(state));
}

export function selectCompletedTopicIds(state: ProgressState): Set<string> {
  const set = new Set<string>();
  for (const [id, topic] of Object.entries(state.topics)) {
    if (typeof topic.completedAt === 'number') {
      set.add(id);
    }
  }
  return set;
}

export function selectNextTopic(state: ProgressState): TopicMeta | undefined {
  return getNextUnfinished(selectCompletedTopicIds(state));
}

export function selectCurrentPhase(state: ProgressState): PhaseMeta {
  const phases = getAllPhases();
  const next = selectNextTopic(state);
  if (next) {
    const found = phases.find((p) => p.id === next.phase);
    if (found) return found;
  }
  return phases[0];
}

export function selectPhaseProgress(
  state: ProgressState,
  phase: PhaseMeta
): {
  done: number;
  total: number;
  heat: number;
  bossDone: boolean;
  rankUnlocked: boolean;
} {
  const total = phase.topics.length;
  const done = phase.topics.filter((t) => Boolean(state.topics[t.id]?.completedAt)).length;
  const rankUnlocked = isPhaseRankUnlocked(state, phase);
  const bossDone = Boolean(state.bosses[String(phase.id)]?.completedAt);
  const heat = total === 0 ? 0 : done / total;
  return { done, total, heat, bossDone, rankUnlocked };
}

export function selectUnlockedRanks(state: ProgressState): string[] {
  return getAllPhases()
    .filter((p) => isPhaseRankUnlocked(state, p))
    .map((p) => p.rank);
}

