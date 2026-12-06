'use client';

import { motion, useReducedMotion } from 'motion/react';
import { SealCheck } from '@phosphor-icons/react';

export function RankStamp({
  rank,
  unlocked,
  animateIn = false,
}: {
  rank: string;
  unlocked: boolean;
  animateIn?: boolean;
}) {
  const reduce = useReducedMotion();

  if (!unlocked) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-dashed border-seam px-2.5 py-1 font-mono text-xs text-ash">
        <span>Rank locked: {rank}</span>
      </span>
    );
  }

  return (
    <motion.span
      initial={animateIn && !reduce ? { scale: 1.25, opacity: 0 } : false}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      className="inline-flex items-center gap-1.5 rounded-md border border-brass/70 bg-brass/15 px-3 py-1 font-mono text-xs font-semibold text-brass"
    >
      <SealCheck className="h-4 w-4 text-brass" weight="fill" aria-hidden="true" />
      <span>{rank}</span>
    </motion.span>
  );
}

