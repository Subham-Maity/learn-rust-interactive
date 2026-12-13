import fs from 'node:fs';
import path from 'node:path';
import { SceneDataSchema } from '@/lib/content/scene-schema';
import { ScenePlayer } from './scene-player';

export function Scene({
  src,
  title,
  height = 420,
}: {
  src: string;
  title?: string;
  height?: number;
}) {
  const rel = src.replace(/^\//, '');
  const fullPath = path.join(process.cwd(), 'public', rel);

  if (!fs.existsSync(fullPath)) {
    throw new Error(`Scene file not found: public/${rel}`);
  }

  if (src.toLowerCase().endsWith('.html')) {
    const fallbackTitle =
      title ?? path.basename(src, '.html').replace(/-/g, ' ');
    return (
      <figure className="my-6 overflow-hidden rounded-[14px] border border-[#2a323d] bg-[#151a21]">
        <iframe
          src={src}
          title={fallbackTitle}
          sandbox="allow-scripts"
          loading="lazy"
          height={height}
          className="block w-full border-0 bg-[#0f1318]"
        />
      </figure>
    );
  }

  const raw = fs.readFileSync(fullPath, 'utf-8');
  const parsed = SceneDataSchema.parse(JSON.parse(raw));

  return <ScenePlayer scene={parsed} />;
}
