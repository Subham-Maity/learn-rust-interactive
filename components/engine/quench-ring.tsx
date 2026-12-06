'use client';

import { motion, useReducedMotion } from 'motion/react';

export function QuenchRing({ play }: { play: boolean }) {
  const reduce = useReducedMotion();
  if (!play || reduce) return null;

  return (
    <motion.span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit] border-2 border-verdigris"
      initial={{ opacity: 0.9, scale: 1 }}
      animate={{ opacity: 0, scale: 1.35 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
    />
  );
}

