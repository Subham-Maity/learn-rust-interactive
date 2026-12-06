'use client';

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { useEffect } from 'react';

export function XpOdometer({ value }: { value: number }) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => Math.round(v).toLocaleString());

  useEffect(() => {
    const controls = animate(
      mv,
      value,
      reduce ? { duration: 0 } : { duration: 0.9, ease: [0.16, 1, 0.3, 1] }
    );
    return () => controls.stop();
  }, [value, mv, reduce]);

  return (
    <motion.span className="num font-display font-bold" aria-live="polite">
      {text}
    </motion.span>
  );
}

