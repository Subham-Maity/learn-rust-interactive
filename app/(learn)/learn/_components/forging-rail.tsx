'use client';

import { useState } from 'react';
import type { PhaseMeta, ProjectTag } from '@/lib/curriculum/types';
import { useProgressHydrated, useProgressStore } from '@/lib/progress/store';
import { selectCurrentPhase, selectPhaseProgress } from '@/lib/progress/selectors';
import { Ingot } from './ingot';

export function ForgingRail({ phases }: { phases: readonly PhaseMeta[] }) {
  const hydrated = useProgressHydrated();
  const progress = useProgressStore((s) => s.progress);
  const [filter, setFilter] = useState<'all' | ProjectTag>('all');

  const currentPhase = hydrated ? selectCurrentPhase(progress) : phases[0];
  const filtered = filter === 'all' ? phases : phases.filter((p) => p.project === filter);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter by project">
        {(['all', 'foundations', 'taskctl', 'kvnode'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={filter === tab}
            onClick={() => setFilter(tab)}
            className={`rounded-lg border px-3.5 py-1.5 font-mono text-xs font-medium transition-colors ${
              filter === tab
                ? 'border-ember bg-ember/15 text-ember'
                : 'border-seam bg-slab text-ash hover:text-chalk'
            }`}
          >
            {tab === 'all' ? 'All phases (00–18)' : tab === 'foundations' ? '00 foundations' : tab}
          </button>
        ))}
      </div>

      <ol className="relative space-y-4 border-l-2 border-seam pl-5 sm:pl-7">
        {filtered.map((phase) => {
          const stats = hydrated
            ? selectPhaseProgress(progress, phase)
            : { done: 0, total: phase.topics.length, heat: 0, bossDone: false, rankUnlocked: false };

          return (
            <li key={phase.id} className="relative">
              <span
                aria-hidden="true"
                className={`absolute -left-[27px] sm:-left-[35px] top-7 h-3 w-3 rounded-full border-2 ${
                  stats.rankUnlocked
                    ? 'border-verdigris bg-verdigris'
                    : stats.done > 0
                    ? 'border-ember bg-ember'
                    : 'border-seam bg-anvil'
                }`}
              />
              <Ingot
                phase={phase}
                done={stats.done}
                cleared={stats.rankUnlocked}
                isCurrent={phase.id === currentPhase.id}
              />
            </li>
          );
        })}
      </ol>
    </div>
  );
}

