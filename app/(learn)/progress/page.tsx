'use client';

import { getAllPhases, getTotals } from '@/lib/curriculum/selectors';
import { selectCurrentPhase, selectLevel, selectTotalXp, selectUnlockedRanks } from '@/lib/progress/selectors';
import { useProgressHydrated, useProgressStore } from '@/lib/progress/store';
import { XpOdometer } from '@/components/engine/xp-odometer';
import { TemperChart } from './_components/temper-chart';
import { ExportCard } from './_components/export-card';
import { ImportPanel } from './_components/import-panel';
import { ResetControl } from './_components/reset-control';

export default function ProgressPage() {
  const hydrated = useProgressHydrated();
  const progress = useProgressStore((s) => s.progress);
  const phases = getAllPhases();
  const totals = getTotals();

  const xp = hydrated ? selectTotalXp(progress) : 0;
  const level = hydrated ? selectLevel(progress) : 1;
  const currentPhase = hydrated ? selectCurrentPhase(progress) : phases[0];
  const unlockedRanks = hydrated ? selectUnlockedRanks(progress) : [];

  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-6 py-12 space-y-8">
      <header>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-chalk">
          Progress & Save File
        </h1>
        <p className="mt-2 text-sm text-ash">
          Progress is honor-system and stored in this browser. Export a JSON file to back up or move devices.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="surface-slab rounded-2xl p-6 flex flex-col justify-between space-y-6">
          <div>
            <p className="font-mono text-xs text-ash">Total Experience</p>
            <p className="mt-1 text-5xl font-extrabold text-ember">
              {hydrated ? <XpOdometer value={xp} /> : '0'}{' '}
              <span className="font-mono text-lg text-ash">/ {totals.maxXp.toLocaleString()} XP</span>
            </p>
            <p className="num mt-2 font-mono text-xs text-ash">
              Level {level} · Current focus: Phase {currentPhase.id} ({currentPhase.title})
            </p>
          </div>

          <div className="border-t border-seam pt-4">
            <p className="font-mono text-xs text-ash mb-2">Unlocked Ranks ({unlockedRanks.length})</p>
            {unlockedRanks.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {unlockedRanks.map((r) => (
                  <span
                    key={r}
                    className="rounded-md border border-brass/60 bg-brass/15 px-2.5 py-1 font-mono text-xs font-semibold text-brass"
                  >
                    {r}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-ash">No ranks stamped yet - complete Phase 1 to earn Cargo Recruit.</p>
            )}
          </div>
        </div>

        <TemperChart phases={phases} progress={progress} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <ExportCard />
        <ImportPanel />
      </div>

      <ResetControl />
    </main>
  );
}

