import fs from 'node:fs';
import path from 'node:path';
import { SceneDataSchema } from '@/lib/content/scene-schema';
import { ScenePlayer } from './scene-player';

export function Scene({ src }: { src: string }) {
  const rel = src.replace(/^\//, '');
  const fullPath = path.join(process.cwd(), 'public', rel);

  if (!fs.existsSync(fullPath)) {
    throw new Error(`Scene JSON not found: public/${rel}`);
  }

  const raw = fs.readFileSync(fullPath, 'utf-8');
  const parsed = SceneDataSchema.parse(JSON.parse(raw));

  return <ScenePlayer scene={parsed} />;
}

