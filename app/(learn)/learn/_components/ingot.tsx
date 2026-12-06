'use client';

import Link from 'next/link';
import { motion, useSpring, useReducedMotion } from 'motion/react';
import { useEffect } from 'react';
import { RankStamp } from '@/components/engine/rank-stamp';
import type { PhaseMeta } from '@/lib/curriculum/types';

interface IngotProps {
  phase: PhaseMeta;
  done: number;
  cleared: boolean;
  isCurrent: boolean;
}

export function Ingot({ phase, done, cleared, isCurrent }: IngotProps) {
  const reduce = useReducedMotion();
  const total = phase.topics.length;
  const target = total === 0 ? 0 : done / total;
  const heat = useSpring(0, reduce ? { duration: 0 } : { stiffness: 90, damping: 22 });

  useEffect(() => {
    heat.set(cleared ? 0 : target);
  }, [heat, target, cleared]);

  const hasLive = phase.topics.some((t) => t.status === 'live');

  return (
    <motion.article
      style={{ '--heat': heat } as React.CSSProperties}
      className={`heat-edge heat-glow group relative rounded-2xl border p-6 transition-colors ${
        cleared
          ? 'quenched bg-slab'
          : hasLive
          ? 'bg-slab'
          : 'border-dashed bg-anvil/60'
      } ${isCurrent ? 'ring-1 ring-ember/40' : ''}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-5">
          <p className="num font-display text-5xl sm:text-6xl font-extrabold [font-stretch:68%] heat-text leading-none">
            {String(phase.id).padStart(2, '0')}
          </p>
          <div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-ash">
              <span className="rounded border border-seam bg-plate px-2 py-0.5 text-chalk">
                {phase.project}
              </span>
              <span className="num">
                {done} / {total} topics
              </span>
              {!hasLive ? <span>· Coming soon</span> : null}
            </div>
            <h2 className="mt-2 font-display text-xl font-bold text-chalk">
              <Link href={`/learn/${phase.id}`} className="hover:text-ember transition-colors">
                {phase.title}
              </Link>
            </h2>
            <p className="mt-1 text-sm text-ash">{phase.goal}</p>
          </div>
        </div>

        <RankStamp rank={phase.rank} unlocked={cleared} />
      </div>

      {isCurrent && phase.endsWithYouCan.length > 0 ? (
        <ul className="mt-4 border-t border-seam pt-4 list-disc space-y-1 pl-5 text-xs text-ash">
          {phase.endsWithYouCan.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
    </motion.article>
  );
}

