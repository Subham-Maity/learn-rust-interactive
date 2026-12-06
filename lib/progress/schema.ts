import { z } from 'zod';

export const PROGRESS_SCHEMA_VERSION = 1 as const;

export const GameRecord = z.object({
  done: z.boolean(),
  attempts: z.number().int().min(0),
  completedAt: z.number().int().optional(),
});
export type GameRecord = z.infer<typeof GameRecord>;

export const PredictRecord = GameRecord.extend({
  prediction: z.string().max(2000).optional(),
  lockedAt: z.number().int().optional(),
  resetNote: z.string().max(500).optional(),
});
export type PredictRecord = z.infer<typeof PredictRecord>;

export const CheckpointAnswer = z.object({
  answer: z.string().max(2000),
  committedAt: z.number().int(),
});
export type CheckpointAnswer = z.infer<typeof CheckpointAnswer>;

export const TopicProgress = z.object({
  games: z.record(z.string(), z.union([GameRecord, PredictRecord])),
  checkpoint: z.record(z.string(), CheckpointAnswer),
  completedAt: z.number().int().optional(),
});
export type TopicProgress = z.infer<typeof TopicProgress>;

export const BossProgress = z.object({
  stages: z.record(z.string(), z.boolean()),
  winConditionMet: z.boolean(),
  completedAt: z.number().int().optional(),
});
export type BossProgress = z.infer<typeof BossProgress>;

export const ReviewProgress = z.object({
  items: z.record(z.string(), z.boolean()),
  completedAt: z.number().int().optional(),
});
export type ReviewProgress = z.infer<typeof ReviewProgress>;

export const ExitChecklistProgress = z.record(z.string(), z.boolean());
export type ExitChecklistProgress = z.infer<typeof ExitChecklistProgress>;

export const ProgressState = z.object({
  schemaVersion: z.literal(PROGRESS_SCHEMA_VERSION),
  createdAt: z.number().int(),
  updatedAt: z.number().int(),
  topics: z.record(z.string(), TopicProgress),
  bosses: z.record(z.string(), BossProgress),
  reviews: z.record(z.string(), ReviewProgress),
  exitChecklists: z.record(z.string(), ExitChecklistProgress),
  drafts: z.record(z.string(), z.string().max(20000)),
  settings: z.object({
    motion: z.enum(['system', 'reduced', 'full']).default('system'),
  }),
  meta: z.object({
    lastExportedAt: z.number().int().optional(),
    lastImportedAt: z.number().int().optional(),
  }),
});
export type ProgressState = z.infer<typeof ProgressState>;

export const ProgressFile = z.object({
  app: z.literal('rust-mastery'),
  schemaVersion: z.number().int(),
  exportedAt: z.number().int(),
  checksum: z.string(),
  state: z.unknown(),
});
export type ProgressFile = z.infer<typeof ProgressFile>;

export function createEmptyProgressState(now: number = Date.now()): ProgressState {
  return {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    createdAt: now,
    updatedAt: now,
    topics: {},
    bosses: {},
    reviews: {},
    exitChecklists: {},
    drafts: {},
    settings: { motion: 'system' },
    meta: {},
  };
}

