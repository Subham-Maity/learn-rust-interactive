import { z } from 'zod';

export const SCENE_VIEWBOX = {
  minX: 0,
  minY: 40,
  width: 600,
  height: 265,
} as const;

export const MAX_SCENE_CAPTION_LEN = 110;
export const MIN_SCENE_STEPS = 3;
export const MAX_SCENE_STEPS = 6;

export const SceneActorType = z.enum([
  'guard',
  'machine',
  'chip',
  'code',
  'box',
  'sweeper',
  'brace',
  'note',
]);
export type SceneActorType = z.infer<typeof SceneActorType>;

export const SceneActorColor = z.enum([
  'ink',
  'orange',
  'teal',
  'red',
  'yellow',
  'grey',
]);
export type SceneActorColor = z.infer<typeof SceneActorColor>;

export const SceneActorSchema = z.object({
  id: z.string().min(1),
  type: SceneActorType,
  x: z.number(),
  y: z.number().optional(),
  label: z.string().min(1),
  color: SceneActorColor.optional(),
  hidden: z.boolean().optional(),
});
export type SceneActor = z.infer<typeof SceneActorSchema>;

export const SceneActorOverrideSchema = z.object({
  x: z.number().optional(),
  y: z.number().optional(),
  show: z.union([z.literal(0), z.literal(1), z.boolean()]).optional(),
  mood: z.enum(['ok', 'sad']).optional(),
  form: z.enum(['code', 'binary']).optional(),
  pose: z.enum(['go', 'stop']).optional(),
  busy: z.union([z.literal(0), z.literal(1), z.boolean()]).optional(),
  state: z.enum(['full', 'freed']).optional(),
});
export type SceneActorOverride = z.infer<typeof SceneActorOverrideSchema>;

export const SceneStepSchema = z
  .object({
    caption: z
      .string()
      .min(1, 'Step caption cannot be empty')
      .max(MAX_SCENE_CAPTION_LEN, `Step caption must be <= ${MAX_SCENE_CAPTION_LEN} chars`),
  })
  .catchall(SceneActorOverrideSchema);
export type SceneStep = z.infer<typeof SceneStepSchema>;

export const SceneDataSchema = z.object({
  ariaLabel: z.string().min(1).optional(),
  actors: z.array(SceneActorSchema).min(1),
  steps: z
    .array(SceneStepSchema)
    .min(MIN_SCENE_STEPS, `Scene must have at least ${MIN_SCENE_STEPS} steps`)
    .max(MAX_SCENE_STEPS, `Scene must have at most ${MAX_SCENE_STEPS} steps`),
});
export type SceneData = z.infer<typeof SceneDataSchema>;

export function findOutOfBoundsActors(scene: SceneData): string[] {
  const errors: string[] = [];
  const minX = SCENE_VIEWBOX.minX;
  const maxX = SCENE_VIEWBOX.minX + SCENE_VIEWBOX.width;
  const minY = SCENE_VIEWBOX.minY;
  const maxY = SCENE_VIEWBOX.minY + SCENE_VIEWBOX.height;

  const actorMap = new Map(scene.actors.map((a) => [a.id, a]));

  for (const actor of scene.actors) {
    const ay = actor.y ?? 260;
    if (actor.x < minX || actor.x > maxX || ay < minY || ay > maxY) {
      errors.push(`Actor "${actor.id}" initial position (${actor.x}, ${ay}) is outside viewBox`);
    }
  }

  scene.steps.forEach((step, idx) => {
    for (const [key, val] of Object.entries(step)) {
      if (key === 'caption') continue;
      if (!val || typeof val !== 'object') {
        errors.push(`Step ${idx + 1} has invalid override for "${key}"`);
        continue;
      }
      const actor = actorMap.get(key);
      if (!actor) {
        errors.push(`Step ${idx + 1} references unknown actor "${key}"`);
        continue;
      }
      const ov = val as SceneActorOverride;
      const x = ov.x ?? actor.x;
      const y = ov.y ?? actor.y ?? 260;
      if (x < minX || x > maxX || y < minY || y > maxY) {
        errors.push(`Step ${idx + 1} places "${key}" at (${x}, ${y}) outside viewBox`);
      }
    }
  });

  return errors;
}

