'use client';

import type { PhaseMeta } from '@/lib/curriculum/types';
import type { ProgressState } from '@/lib/progress/schema';
import { selectPhaseProgress } from '@/lib/progress/selectors';

export function TemperChart({
  phases,
  progress,
}: {
  phases: readonly PhaseMeta[];
  progress: ProgressState;
}) {
  const barWidth = 18;
  const gap = 8;
  const height = 120;
  const width = phases.length * (barWidth + gap);

  return (
    <div className="surface-slab rounded-2xl p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-lg font-bold text-chalk">Per-Phase Temper Chart</h2>
        <span className="font-mono text-xs text-ash">heat = completion</span>
      </div>

      <div className="overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height + 24}`}
          className="w-full min-w-[420px] h-40"
          role="img"
          aria-label="Per-phase completion bar chart across 18 phases"
        >
          {phases.map((p, idx) => {
            const stats = selectPhaseProgress(progress, p);
            const ratio = stats.rankUnlocked ? 1 : stats.heat;
            const barH = Math.max(6, Math.round(ratio * height));
            const x = idx * (barWidth + gap);
            const y = height - barH;
            const fill = stats.rankUnlocked
              ? 'var(--color-verdigris)'
              : ratio > 0
              ? 'var(--color-ember)'
              : 'var(--color-seam)';

            return (
              <g key={p.id}>
                <rect
                  x={x}
                  y={0}
                  width={barWidth}
                  height={height}
                  rx={4}
                  fill="var(--color-plate)"
                />
                <rect
                  x={x}
                  y={y}
                  width={barWidth}
                  height={barH}
                  rx={4}
                  fill={fill}
                />
                <text
                  x={x + barWidth / 2}
                  y={height + 16}
                  textAnchor="middle"
                  fill="var(--color-ash)"
                  fontSize="10"
                  fontFamily="var(--font-jetbrains)"
                >
                  {p.id}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

