'use client';

import { useAnimate, useInView, useReducedMotion } from 'motion/react';
import { useCallback, useEffect } from 'react';
import { ArrowCounterClockwise } from '@phosphor-icons/react';

export function MoveDemo() {
  const [scope, animate] = useAnimate();
  const inView = useInView(scope, { amount: 0.6, once: true });
  const reduce = useReducedMotion();
  const final = reduce ? 1 : 0;

  const playSequence = useCallback(async () => {
    if (reduce) return;
    await animate([
      ['[data-key]', { x: 0, y: 0, scale: 1 }, { duration: 0, at: 0 }],
      ['[data-owner-a]', { opacity: 1 }, { duration: 0, at: 0 }],
      ['[data-strike]', { scaleX: 0 }, { duration: 0, at: 0 }],
      ['[data-err]', { scaleX: 0 }, { duration: 0, at: 0 }],
      ['[data-chip]', { opacity: 0, y: 8, scale: 0.96 }, { duration: 0, at: 0 }],
      ['[data-key]', { x: 88, y: 36, scale: 1.04 }, { duration: 0.7, ease: [0.16, 1, 0.3, 1], at: 0.45 }],
      ['[data-owner-a]', { opacity: 0.35 }, { duration: 0.25, at: 0.95 }],
      ['[data-strike]', { scaleX: 1 }, { duration: 0.25, at: 0.95 }],
      ['[data-err]', { scaleX: 1 }, { duration: 0.35, ease: 'easeOut', at: 1.55 }],
      ['[data-chip]', { opacity: 1, y: 0, scale: 1 }, { type: 'spring', stiffness: 320, damping: 24, at: 1.85 }],
    ]);
  }, [animate, reduce]);

  useEffect(() => {
    if (!reduce && inView) {
      void playSequence();
    }
  }, [inView, reduce, playSequence]);

  return (
    <figure
      ref={scope}
      aria-label="Rust catches a use after move before the program runs"
      className="surface-plate rounded-2xl p-6 font-mono text-[15px] leading-[1.9]"
    >
      <div className="mb-3 flex items-center justify-between border-b border-seam pb-2.5 text-xs text-ash">
        <span>ownership_move.rs</span>
        {!reduce ? (
          <button
            type="button"
            onClick={() => void playSequence()}
            className="inline-flex items-center gap-1 rounded border border-seam bg-slab px-2 py-1 text-xs text-ash hover:text-chalk transition-colors"
          >
            <ArrowCounterClockwise className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Replay</span>
          </button>
        ) : null}
      </div>

      <pre className="relative overflow-visible whitespace-pre-wrap">
        <span>
          let{' '}
          <span data-owner-a className="relative inline-block">
            a
            <i
              data-strike
              style={{ transform: `scaleX(${final})` }}
              className="absolute left-0 top-1/2 h-px w-full origin-left bg-oxide"
            />
          </span>{' '}
          ={' '}
          <span data-key className="inline-block rounded bg-ember/20 px-1.5 text-ember">
            String::from(&quot;key&quot;)
          </span>
          ;{'\n'}
        </span>
        <span>
          let b = a;{'\n'}
        </span>
        <span className="relative inline-block">
          println!(&quot;{'{}'}&quot;, a);
          <i
            data-err
            style={{ transform: `scaleX(${final})` }}
            className="absolute -bottom-0.5 left-0 h-[2px] w-full origin-left bg-oxide"
          />
        </span>
      </pre>

      <figcaption
        data-chip
        style={{
          opacity: final,
          transform: final ? 'none' : 'translateY(8px) scale(0.96)',
        }}
        className="mt-4 inline-flex rounded-md border border-oxide/50 bg-oxide/10 px-3 py-1.5 text-sm text-oxide"
      >
        error[E0382]: borrow of moved value: `a`
      </figcaption>
    </figure>
  );
}
