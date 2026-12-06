import { CURRICULUM_MANIFEST } from './manifest.generated';
import type { PhaseId, PhaseMeta, TopicId, TopicMeta } from './types';

export function getAllPhases(): readonly PhaseMeta[] {
  return CURRICULUM_MANIFEST;
}

export function getPhase(phaseId: PhaseId): PhaseMeta | undefined {
  return CURRICULUM_MANIFEST.find((p) => p.id === phaseId);
}

export function getTopic(phaseId: PhaseId, topicId: TopicId): TopicMeta | undefined {
  return getPhase(phaseId)?.topics.find((t) => t.id === topicId);
}

export function getTopicById(topicId: TopicId): TopicMeta | undefined {
  for (const phase of CURRICULUM_MANIFEST) {
    const found = phase.topics.find((t) => t.id === topicId);
    if (found) return found;
  }
  return undefined;
}

export function getAllTopics(): TopicMeta[] {
  return CURRICULUM_MANIFEST.flatMap((p) => p.topics);
}

export function getLiveTopics(): TopicMeta[] {
  return getAllTopics().filter((t) => t.status === 'live');
}

export function getAdjacentTopics(
  phaseId: PhaseId,
  topicId: TopicId
): { prev: TopicMeta | null; next: TopicMeta | null } {
  const all = getAllTopics();
  const idx = all.findIndex((t) => t.phase === phaseId && t.id === topicId);
  if (idx === -1) return { prev: null, next: null };
  return {
    prev: idx > 0 ? all[idx - 1] : null,
    next: idx < all.length - 1 ? all[idx + 1] : null,
  };
}

export function getTotals(): {
  phases: number;
  topics: number;
  liveTopics: number;
  bosses: number;
  reviews: number;
  maxXp: number;
} {
  let topics = 0;
  let liveTopics = 0;
  let bosses = 0;
  let reviews = 0;
  let maxXp = 0;

  for (const phase of CURRICULUM_MANIFEST) {
    topics += phase.topics.length;
    liveTopics += phase.topics.filter((t) => t.status === 'live').length;
    bosses += 1;
    maxXp += phase.topics.reduce((sum, t) => sum + t.xp, 0);
    maxXp += phase.boss.xp;
    if (phase.reviewRound) {
      reviews += 1;
      maxXp += phase.reviewRound.xp;
    }
  }

  return {
    phases: CURRICULUM_MANIFEST.length,
    topics,
    liveTopics,
    bosses,
    reviews,
    maxXp,
  };
}

export function getNextUnfinished(completedTopicIds: ReadonlySet<string>): TopicMeta | undefined {
  const all = getAllTopics();
  const liveFirst = all.find((t) => t.status === 'live' && !completedTopicIds.has(t.id));
  if (liveFirst) return liveFirst;
  return all.find((t) => !completedTopicIds.has(t.id)) ?? all[0];
}

