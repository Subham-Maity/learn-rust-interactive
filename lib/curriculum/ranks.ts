import { getAllPhases } from './selectors';
import type { PhaseId, ProjectTag } from './types';

export interface RankInfo {
  phase: PhaseId;
  rank: string;
  project: ProjectTag;
  tiers?: readonly ('core' | 'expert')[];
}

export function getAllRanks(): RankInfo[] {
  return getAllPhases().map((p) => ({
    phase: p.id,
    rank: p.rank,
    project: p.project,
    ...(p.rankTiers ? { tiers: p.rankTiers } : {}),
  }));
}

export function getRankForPhase(phaseId: PhaseId): string | undefined {
  return getAllPhases().find((p) => p.id === phaseId)?.rank;
}

