import { z } from 'zod';

export const TopicFrontmatter = z.object({
  id: z.string().regex(/^\d+\.\d+$/),
  phase: z.number().int().min(0),
  order: z.number().int().min(1),
  title: z.string().min(3),
  summary: z.string().min(20).max(200),
  published: z.boolean().default(false),
  rustVersion: z.string().optional(),
  updated: z.string().date().optional(),
});

export type TopicFrontmatterData = z.infer<typeof TopicFrontmatter>;

export const PhaseFrontmatter = z.object({
  phase: z.number().int().min(0).max(18),
  title: z.string().min(3),
  published: z.boolean().default(false),
});

export type PhaseFrontmatterData = z.infer<typeof PhaseFrontmatter>;

export const BossFrontmatter = z.object({
  phase: z.number().int().min(0).max(18),
  title: z.string().min(3),
  summary: z.string().min(20).max(200),
  published: z.boolean().default(false),
  stages: z.array(z.object({ id: z.string().regex(/^[a-z0-9-]+$/), label: z.string().min(3) })).min(1),
  winCondition: z.string().min(10),
});

export type BossFrontmatterData = z.infer<typeof BossFrontmatter>;

export const ReviewFrontmatter = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  phase: z.number().int().min(0).max(18),
  title: z.string().min(3),
  summary: z.string().min(20).max(200),
  published: z.boolean().default(false),
  items: z.array(z.object({ id: z.string().regex(/^[a-z0-9-]+$/), label: z.string().min(3) })).min(1),
});

export type ReviewFrontmatterData = z.infer<typeof ReviewFrontmatter>;

