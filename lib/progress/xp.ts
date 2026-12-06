import type {
  BossProgress,
  ExitChecklistProgress,
  ProgressState,
  ReviewProgress,
  TopicProgress,
} from './schema';
import type { PhaseMeta } from '@/lib/curriculum/types';

export const XP = { topic: 10, boss: 50, review: 25 } as const;
export const MIN_CHECKPOINT_CHARS = 15;

export interface TopicRequirements {
  gameIds: readonly string[];
  questionIds: readonly string[];
}

export function isTopicComplete(
  topic: TopicProgress | undefined,
  req: TopicRequirements | undefined
): boolean {
  if (!topic || !req) return false;
  if (req.gameIds.length === 0) return false;

  for (const gid of req.gameIds) {
    const rec = topic.games[gid];
    if (!rec || !rec.done) return false;
  }

  for (const qid of req.questionIds) {
    const ans = topic.checkpoint[qid];
    if (!ans || ans.answer.trim().length < MIN_CHECKPOINT_CHARS) return false;
  }

  return true;
}

export function isBossComplete(
  boss: BossProgress | undefined,
  requiredStageIds: readonly string[]
): boolean {
  if (!boss || !boss.winConditionMet) return false;
  if (requiredStageIds.length === 0) return true;
  return requiredStageIds.every((id) => boss.stages[id] === true);
}

export function isReviewComplete(
  review: ReviewProgress | undefined,
  requiredItemIds: readonly string[]
): boolean {
  if (!review) return false;
  if (requiredItemIds.length === 0) return false;
  return requiredItemIds.every((id) => review.items[id] === true);
}

export function isExitChecklistComplete(
  checklist: ExitChecklistProgress | undefined,
  expectedCount: number
): boolean {
  if (!checklist || expectedCount === 0) return false;
  let ticked = 0;
  for (let i = 0; i < expectedCount; i++) {
    if (checklist[String(i)] === true) ticked += 1;
  }
  return ticked === expectedCount;
}

export function isPhaseRankUnlocked(
  state: ProgressState,
  phase: PhaseMeta
): boolean {
  const allTopicsDone = phase.topics.every((t) =>
    Boolean(state.topics[t.id]?.completedAt)
  );
  if (!allTopicsDone) return false;

  const bossDone = Boolean(state.bosses[String(phase.id)]?.completedAt);
  if (!bossDone) return false;

  const checklistDone = isExitChecklistComplete(
    state.exitChecklists[String(phase.id)],
    phase.exitChecklist.length
  );
  return checklistDone;
}

export function computeTotalXp(
  state: ProgressState,
  phases: readonly PhaseMeta[]
): number {
  const validTopicIds = new Set<string>();
  const validBossPhaseIds = new Set<string>();
  const validReviewIds = new Set<string>();

  for (const p of phases) {
    for (const t of p.topics) validTopicIds.add(t.id);
    validBossPhaseIds.add(String(p.id));
    if (p.reviewRound) validReviewIds.add(p.reviewRound.id);
  }

  let total = 0;

  for (const [id, topic] of Object.entries(state.topics)) {
    if (validTopicIds.has(id) && typeof topic.completedAt === 'number') {
      total += XP.topic;
    }
  }

  for (const [phaseId, boss] of Object.entries(state.bosses)) {
    if (validBossPhaseIds.has(phaseId) && typeof boss.completedAt === 'number') {
      total += XP.boss;
    }
  }

  for (const [reviewId, review] of Object.entries(state.reviews)) {
    if (validReviewIds.has(reviewId) && typeof review.completedAt === 'number') {
      total += XP.review;
    }
  }

  return total;
}

export function computeLevel(xp: number): number {
  return Math.floor(xp / 100) + 1;
}

