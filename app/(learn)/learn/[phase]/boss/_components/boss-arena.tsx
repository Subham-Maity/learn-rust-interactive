'use client';

import { motion, useReducedMotion } from 'motion/react';
import { Check, Shield } from '@phosphor-icons/react';
import { HoldToConfirm } from '@/components/engine/hold-to-confirm';
import { RankStamp } from '@/components/engine/rank-stamp';
import { useProgressHydrated, useProgressStore } from '@/lib/progress/store';
import { isPhaseRankUnlocked } from '@/lib/progress/xp';
import type { PhaseMeta } from '@/lib/curriculum/types';

export interface BossStage {
  id: string;
  label: string;
}

export function BossArena({
  phase,
  stages,
  winCondition,
}: {
  phase: PhaseMeta;
  stages: readonly BossStage[];
  winCondition: string;
}) {
  const reduce = useReducedMotion();
  const hydrated = useProgressHydrated();
  const progress = useProgressStore((s) => s.progress);
  const tickBossStage = useProgressStore((s) => s.tickBossStage);
  const attestBossWin = useProgressStore((s) => s.attestBossWin);

  const bossProgress = progress.bosses[String(phase.id)];
  const stageIds = stages.map((s) => s.id);
  const allStagesTicked = stages.every((s) => Boolean(bossProgress?.stages[s.id]));
  const bossComplete = hydrated && Boolean(bossProgress?.completedAt);
  const rankUnlocked = hydrated && isPhaseRankUnlocked(progress, phase);

  return (
    <section aria-label="Boss Fight stages" className="mt-8 space-y-6">
      <div className="surface-slab rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Shield className="h-5 w-5 text-brass" weight="fill" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-chalk">Armor Plates</h2>
          </div>
          <RankStamp rank={phase.rank} unlocked={rankUnlocked} animateIn={bossComplete} />
        </div>

        <ol className="grid gap-3 sm:grid-cols-3">
          {stages.map((stage, idx) => {
            const cleared = hydrated && Boolean(bossProgress?.stages[stage.id]);
            return (
              <li key={stage.id}>
                <motion.button
                  type="button"
                  aria-pressed={cleared}
                  animate={cleared && !reduce ? { x: [0, -3, 3, 0] } : undefined}
                  transition={{ duration: 0.25 }}
                  onClick={() => tickBossStage(phase.id, stage.id, !cleared, stageIds)}
                  className={`w-full h-full text-left rounded-xl border p-4 transition-colors ${
                    cleared
                      ? 'border-verdigris/60 bg-verdigris/10 text-chalk'
                      : 'border-brass/40 bg-plate text-ash hover:border-brass hover:text-chalk'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="text-brass">Plate {idx + 1}</span>
                    {cleared ? <Check className="h-4 w-4 text-verdigris" weight="bold" aria-hidden="true" /> : null}
                  </div>
                  <p className="mt-2 text-sm font-medium text-chalk">{stage.label}</p>
                </motion.button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="surface-slab rounded-2xl p-6 space-y-4">
        <p className="font-mono text-xs text-brass">Win Condition</p>
        <p className="text-sm text-chalk leading-relaxed">{winCondition}</p>

        {allStagesTicked ? (
          <HoldToConfirm
            label="Hold to attest Boss Fight clear (+50 XP)"
            confirmedLabel="Boss Fight cleared (+50 XP)"
            confirmed={bossComplete}
            variant="verdigris"
            onConfirm={() => attestBossWin(phase.id, true, stageIds)}
          />
        ) : (
          <p className="font-mono text-xs text-ash">
            Clear all {stages.length} armor plates above to unlock the final attestation.
          </p>
        )}
      </div>
    </section>
  );
}

