import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import {
  BossFrontmatter,
  PhaseFrontmatter,
  ReviewFrontmatter,
  TopicFrontmatter,
  type BossFrontmatterData,
  type PhaseFrontmatterData,
  type ReviewFrontmatterData,
  type TopicFrontmatterData,
} from './schema';
import { getPhase } from '@/lib/curriculum/selectors';
import type { PhaseId, TopicId } from '@/lib/curriculum/types';

const PHASES_DIR = path.join(process.cwd(), 'content', 'phases');

export interface LoadedTopic {
  frontmatter: TopicFrontmatterData;
  content: string;
  filePath: string;
  isDraft: boolean;
  gameIds: string[];
  questionIds: string[];
}

export interface LoadedBoss {
  frontmatter: BossFrontmatterData;
  content: string;
  filePath: string;
  isDraft: boolean;
}

export interface LoadedReview {
  frontmatter: ReviewFrontmatterData;
  content: string;
  filePath: string;
  isDraft: boolean;
}

export interface LoadedPhaseIntro {
  frontmatter: PhaseFrontmatterData;
  content: string;
  filePath: string;
}

function getPhaseDir(phaseId: PhaseId): string | null {
  const phase = getPhase(phaseId);
  if (!phase) return null;
  const dir = path.join(PHASES_DIR, `${String(phase.id).padStart(2, '0')}-${phase.slug}`);
  return fs.existsSync(dir) ? dir : null;
}

export function extractIdsFromMdx(content: string): { gameIds: string[]; questionIds: string[] } {
  const gameIds: string[] = [];
  const questionIds: string[] = [];

  const gameRegex = /<(CompilerFight|PredictIt|BuildIt|RunnableCode|Forge2DGame)\b[^>]*\bid=["']([^"']+)["']/g;
  let match: RegExpExecArray | null;
  while ((match = gameRegex.exec(content)) !== null) {
    gameIds.push(match[2]);
  }

  const qRegex = /<Q\b[^>]*\bid=["']([^"']+)["']/g;
  while ((match = qRegex.exec(content)) !== null) {
    questionIds.push(match[1]);
  }

  return { gameIds, questionIds };
}

function isProd(): boolean {
  return process.env.NODE_ENV === 'production';
}

export function loadTopicMdx(phaseId: PhaseId, topicId: TopicId): LoadedTopic | null {
  const dir = getPhaseDir(phaseId);
  if (!dir) return null;

  const phase = getPhase(phaseId);
  const topic = phase?.topics.find((t) => t.id === topicId);
  if (!topic) return null;

  const filePath = path.join(dir, `${topic.id}-${topic.slug}.mdx`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, 'utf-8');
  const { data, content } = matter(raw);
  const parsed = TopicFrontmatter.safeParse(data);
  if (!parsed.success) return null;

  const isDraft = !parsed.data.published;
  if (isDraft && isProd()) return null;

  const { gameIds, questionIds } = extractIdsFromMdx(content);
  return {
    frontmatter: parsed.data,
    content,
    filePath,
    isDraft,
    gameIds,
    questionIds,
  };
}

export function loadBossMdx(phaseId: PhaseId): LoadedBoss | null {
  const dir = getPhaseDir(phaseId);
  if (!dir) return null;

  const filePath = path.join(dir, 'boss.mdx');
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, 'utf-8');
  const { data, content } = matter(raw);
  const parsed = BossFrontmatter.safeParse(data);
  if (!parsed.success) return null;

  const isDraft = !parsed.data.published;
  if (isDraft && isProd()) return null;

  return {
    frontmatter: parsed.data,
    content,
    filePath,
    isDraft,
  };
}

export function loadReviewMdx(phaseId: PhaseId): LoadedReview | null {
  const dir = getPhaseDir(phaseId);
  if (!dir) return null;

  const filePath = path.join(dir, 'review.mdx');
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, 'utf-8');
  const { data, content } = matter(raw);
  const parsed = ReviewFrontmatter.safeParse(data);
  if (!parsed.success) return null;

  const isDraft = !parsed.data.published;
  if (isDraft && isProd()) return null;

  return {
    frontmatter: parsed.data,
    content,
    filePath,
    isDraft,
  };
}

export function loadPhaseIntroMdx(phaseId: PhaseId): LoadedPhaseIntro | null {
  const dir = getPhaseDir(phaseId);
  if (!dir) return null;

  const filePath = path.join(dir, '_phase.mdx');
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, 'utf-8');
  const { data, content } = matter(raw);
  const parsed = PhaseFrontmatter.safeParse(data);
  if (!parsed.success) return null;

  return {
    frontmatter: parsed.data,
    content,
    filePath,
  };
}

