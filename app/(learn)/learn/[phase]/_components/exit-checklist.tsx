'use client';

import { Check } from '@phosphor-icons/react';
import { useProgressHydrated, useProgressStore } from '@/lib/progress/store';
import { isPhaseRankUnlocked } from '@/lib/progress/xp';
import type { PhaseMeta } from '@/lib/curriculum/types';
import { RankStamp } from '@/components/engine/rank-stamp';

export function ExitChecklist({ phase }: { phase: PhaseMeta }) {
  const hydrated = useProgressHydrated();
  const progress = useProgressStore((s) => s.progress);
  const tickExitItem = useProgressStore((s) => s.tickExitItem);

  const checklist = progress.exitChecklists[String(phase.id)] ?? {};
  const rankUnlocked = hydrated && isPhaseRankUnlocked(progress, phase);

  return (
    <section aria-label="Phase exit checklist" className="mt-10 surface-slab rounded-2xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-chalk">
            Phase {phase.id} Exit Checklist
          </h2>
          <p className="text-xs text-ash">
            Complete all topics, clear the Boss Fight, and tick every exit item to unlock the rank.
          </p>
        </div>
        <RankStamp rank={phase.rank} unlocked={rankUnlocked} />
      </div>

      <ol className="space-y-2.5">
        {phase.exitChecklist.map((item, idx) => {
          const ticked = hydrated && Boolean(checklist[String(idx)]);
          return (
            <li key={item}>
              <button
                type="button"
                aria-pressed={ticked}
                onClick={() => tickExitItem(phase.id, idx, !ticked)}
                className={`w-full text-left flex items-start gap-3 rounded-xl border px-4 py-3 text-sm transition-colors ${
                  ticked
                    ? 'border-verdigris/50 bg-verdigris/10 text-chalk'
                    : 'border-seam bg-plate text-ash hover:text-chalk'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                    ticked ? 'border-verdigris bg-verdigris text-anvil' : 'border-seam'
                  }`}
                >
                  {ticked ? <Check className="h-3 w-3" weight="bold" aria-hidden="true" /> : null}
                </span>
                <span>{item}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

