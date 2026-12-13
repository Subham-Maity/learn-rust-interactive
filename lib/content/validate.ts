import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { TopicFrontmatter, BossFrontmatter, PhaseFrontmatter } from './schema';
import { SceneDataSchema, findOutOfBoundsActors } from './scene-schema';
import { extractIdsFromMdx } from './loader';
import { getAllPhases } from '@/lib/curriculum/selectors';

export interface IdsLock {
  topics: Record<string, { gameIds: string[]; questionIds: string[] }>;
}

export interface ValidationIssue {
  file: string;
  rule: string;
  message: string;
}

const KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function validateContentTree(options: {
  phasesDir: string;
  lockPath: string;
  writeLock?: boolean;
}): { ok: boolean; issues: ValidationIssue[]; lock: IdsLock } {
  const issues: ValidationIssue[] = [];
  const manifestPhases = getAllPhases();
  const phaseById = new Map(manifestPhases.map((p) => [p.id, p]));

  let lock: IdsLock = { topics: {} };
  if (fs.existsSync(options.lockPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(options.lockPath, 'utf-8')) as IdsLock;
      if (parsed && typeof parsed.topics === 'object') {
        lock = parsed;
      }
    } catch {
      issues.push({
        file: options.lockPath,
        rule: 'lock-parse',
        message: 'content/.ids.lock.json is not valid JSON',
      });
    }
  }

  const seenTopicIds = new Set<string>();

  if (!fs.existsSync(options.phasesDir)) {
    return { ok: issues.length === 0, issues, lock };
  }

  const phaseDirs = fs.readdirSync(options.phasesDir, { withFileTypes: true }).filter((d) => d.isDirectory());

  for (const dirEntry of phaseDirs) {
    const dirPath = path.join(options.phasesDir, dirEntry.name);
    const files = fs.readdirSync(dirPath).filter((f) => f.endsWith('.mdx'));

    for (const file of files) {
      const fullPath = path.join(dirPath, file);
      const relPath = path.relative(process.cwd(), fullPath);
      const raw = fs.readFileSync(fullPath, 'utf-8');
      const { data, content } = matter(raw);

      if (file === '_phase.mdx') {
        const parsed = PhaseFrontmatter.safeParse(data);
        if (!parsed.success) {
          issues.push({
            file: relPath,
            rule: 'frontmatter-invalid',
            message: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
          });
        }
        continue;
      }

      if (file === 'boss.mdx') {
        const parsed = BossFrontmatter.safeParse(data);
        if (!parsed.success) {
          issues.push({
            file: relPath,
            rule: 'frontmatter-invalid',
            message: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
          });
        }
        continue;
      }

      if (file === 'review.mdx') {
        continue;
      }

      const parsed = TopicFrontmatter.safeParse(data);
      if (!parsed.success) {
        issues.push({
          file: relPath,
          rule: 'frontmatter-invalid',
          message: parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; '),
        });
        continue;
      }

      const fm = parsed.data;
      const expectedId = `${fm.phase}.${fm.order}`;
      if (fm.id !== expectedId) {
        issues.push({
          file: relPath,
          rule: 'id-mismatch',
          message: `Frontmatter id "${fm.id}" does not match phase.order "${expectedId}"`,
        });
      }

      if (seenTopicIds.has(fm.id)) {
        issues.push({
          file: relPath,
          rule: 'duplicate-topic-id',
          message: `Duplicate topic id "${fm.id}"`,
        });
      }
      seenTopicIds.add(fm.id);

      const phaseMeta = phaseById.get(fm.phase);
      const topicMeta = phaseMeta?.topics.find((t) => t.id === fm.id);
      if (!topicMeta) {
        issues.push({
          file: relPath,
          rule: 'unknown-topic',
          message: `Topic id "${fm.id}" not found in plan.md manifest`,
        });
        continue;
      }

      if (fm.title !== topicMeta.title) {
        issues.push({
          file: relPath,
          rule: 'title-mismatch',
          message: `Title "${fm.title}" differs from plan.md "${topicMeta.title}"`,
        });
      }

      for (const tag of ['<Learn', '<Why', '<DropHabit', '<Checkpoint']) {
        if (!content.includes(tag)) {
          issues.push({
            file: relPath,
            rule: 'missing-section',
            message: `Missing required component ${tag}>`,
          });
        }
      }

      const sceneRegex = /<Scene\b([^>]*)>/g;
      let sMatch: RegExpExecArray | null;
      let jsonSceneCount = 0;
      while ((sMatch = sceneRegex.exec(content)) !== null) {
        const attrs = sMatch[1] ?? '';
        const srcMatch = /\bsrc=["']([^"']+)["']/.exec(attrs);
        if (!srcMatch || !srcMatch[1].trim()) {
          issues.push({
            file: relPath,
            rule: 'scene-missing-src',
            message: '<Scene> must include a src attribute',
          });
          continue;
        }
        const publicFile = path.join(process.cwd(), 'public', srcMatch[1].replace(/^\//, ''));
        if (!fs.existsSync(publicFile)) {
          issues.push({
            file: relPath,
            rule: 'scene-missing-file',
            message: `<Scene> src "${srcMatch[1]}" does not exist in public/`,
          });
          continue;
        }
        if (srcMatch[1].toLowerCase().endsWith('.html')) {
          continue;
        }
        jsonSceneCount += 1;
        try {
          const parsedJson: unknown = JSON.parse(fs.readFileSync(publicFile, 'utf-8'));
          const parsedScene = SceneDataSchema.safeParse(parsedJson);
          if (!parsedScene.success) {
            issues.push({
              file: relPath,
              rule: 'scene-invalid-schema',
              message: `${srcMatch[1]}: ${parsedScene.error.issues
                .map((i) => `${i.path.join('.')}: ${i.message}`)
                .join('; ')}`,
            });
            continue;
          }
          const boundsErrors = findOutOfBoundsActors(parsedScene.data);
          for (const errMsg of boundsErrors) {
            issues.push({
              file: relPath,
              rule: 'scene-out-of-bounds',
              message: `${srcMatch[1]}: ${errMsg}`,
            });
          }
        } catch (err) {
          issues.push({
            file: relPath,
            rule: 'scene-invalid-json',
            message: `${srcMatch[1]}: ${err instanceof Error ? err.message : 'Invalid JSON'}`,
          });
        }
      }
      if (jsonSceneCount > 2) {
        issues.push({
          file: relPath,
          rule: 'scene-max-count',
          message: `Topic has ${jsonSceneCount} <Scene> JSON blocks; maximum 2 allowed per topic`,
        });
      }

      const { gameIds, questionIds } = extractIdsFromMdx(content);
      if (gameIds.length < 1) {
        issues.push({
          file: relPath,
          rule: 'missing-game',
          message: 'Topic must contain at least one game (<CompilerFight>, <PredictIt>, <BuildIt>, <RunnableCode>, or <Forge2DGame>)',
        });
      }

      if (questionIds.length !== topicMeta.checkpointCount) {
        issues.push({
          file: relPath,
          rule: 'checkpoint-count-mismatch',
          message: `Expected ${topicMeta.checkpointCount} <Q> checkpoint questions per plan.md, found ${questionIds.length}`,
        });
      }

      const seenLocalIds = new Set<string>();
      for (const id of [...gameIds, ...questionIds]) {
        if (!KEBAB_CASE.test(id)) {
          issues.push({
            file: relPath,
            rule: 'non-kebab-id',
            message: `Id "${id}" must be kebab-case (a-z, 0-9, hyphens)`,
          });
        }
        if (seenLocalIds.has(id)) {
          issues.push({
            file: relPath,
            rule: 'duplicate-local-id',
            message: `Duplicate game/question id "${id}" inside topic ${fm.id}`,
          });
        }
        seenLocalIds.add(id);
      }

      const locked = lock.topics[fm.id];
      if (locked) {
        for (const gid of locked.gameIds) {
          if (!gameIds.includes(gid)) {
            issues.push({
              file: relPath,
              rule: 'id-lock-violation',
              message: `Locked game id "${gid}" was removed or renamed`,
            });
          }
        }
        for (const qid of locked.questionIds) {
          if (!questionIds.includes(qid)) {
            issues.push({
              file: relPath,
              rule: 'id-lock-violation',
              message: `Locked question id "${qid}" was removed or renamed`,
            });
          }
        }
      }

      if (fm.published) {
        const mergedGames = Array.from(new Set([...(locked?.gameIds ?? []), ...gameIds]));
        const mergedQuestions = Array.from(new Set([...(locked?.questionIds ?? []), ...questionIds]));
        lock.topics[fm.id] = { gameIds: mergedGames, questionIds: mergedQuestions };
      }
    }
  }

  if (options.writeLock && issues.length === 0) {
    fs.mkdirSync(path.dirname(options.lockPath), { recursive: true });
    fs.writeFileSync(options.lockPath, JSON.stringify(lock, null, 2) + '\n', 'utf-8');
  }

  return { ok: issues.length === 0, issues, lock };
}

