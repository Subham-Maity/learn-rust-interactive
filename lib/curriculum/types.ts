export type ProjectTag = 'foundations' | 'taskctl' | 'kvnode';
export type TopicId = `${number}.${number}`; // "1.1"
export type PhaseId = number; // 1..18

export interface TopicMeta {
  id: TopicId;
  phase: PhaseId;
  order: number; // position within phase, 1-based
  slug: string; // "creating-and-exploring-a-cargo-project"
  title: string; // from the ### heading in plan.md
  xp: 10;
  status: 'planned' | 'live'; // live = published MDX exists
  checkpointCount: number; // expected number of checkpoint questions from plan.md
}

export interface BossMeta {
  title: string;
  xp: 50;
  status: 'planned' | 'live';
}

export interface ReviewRoundMeta {
  id: string;
  label: string;
  coversPhases: PhaseId[];
  xp: 25;
  status: 'planned' | 'live';
}

export interface PhaseMeta {
  id: PhaseId;
  slug: string; // "setup-and-compiler-habits"
  title: string;
  goal: string;
  endsWithYouCan: string[];
  rank: string; // "Cargo Recruit"
  rankTiers?: readonly ('core' | 'expert')[];
  project: ProjectTag; // phases 1-12 taskctl, 13-18 kvnode
  topics: TopicMeta[];
  boss: BossMeta;
  reviewRound?: ReviewRoundMeta;
  exitChecklist: string[];
  crates: string[]; // crates introduced in this phase, from the "Crates You Will Use" table
}

