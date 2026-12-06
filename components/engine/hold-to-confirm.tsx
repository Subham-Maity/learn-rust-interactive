'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check } from '@phosphor-icons/react';

interface HoldToConfirmProps {
  label: string;
  confirmedLabel?: string;
  confirmed?: boolean;
  variant?: 'ember' | 'oxide' | 'verdigris';
  durationMs?: number;
  onConfirm: () => void;
}

export function HoldToConfirm({
  label,
  confirmedLabel = 'Confirmed',
  confirmed = false,
  variant = 'ember',
  durationMs = 1200,
  onConfirm,
}: HoldToConfirmProps) {
  const reduce = useReducedMotion();
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(confirmed ? 1 : 0);
  const timerRef = useRef<number | null>(null);
  const startRef = useRef<number>(0);
  const firedRef = useRef(false);

  const ringColor =
    variant === 'oxide'
      ? 'stroke-oxide'
      : variant === 'verdigris'
      ? 'stroke-verdigris'
      : 'stroke-ember';

  const borderClass = confirmed
    ? 'border-verdigris/60 bg-verdigris/10 text-verdigris'
    : variant === 'oxide'
    ? 'border-oxide/50 bg-plate text-chalk hover:border-oxide'
    : 'border-seam bg-plate text-chalk hover:border-ember';

  const stopHold = useCallback(() => {
    if (timerRef.current !== null) {
      cancelAnimationFrame(timerRef.current);
      timerRef.current = null;
    }
    setHolding(false);
    if (!firedRef.current && !confirmed) {
      setProgress(0);
    }
  }, [confirmed]);

  const startHold = useCallback(() => {
    if (confirmed || firedRef.current) return;
    if (reduce) {
      firedRef.current = true;
      setProgress(1);
      onConfirm();
      return;
    }

    setHolding(true);
    startRef.current = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startRef.current;
      const ratio = Math.min(1, elapsed / durationMs);
      setProgress(ratio);
      if (ratio >= 1) {
        firedRef.current = true;
        setHolding(false);
        timerRef.current = null;
        onConfirm();
        return;
      }
      timerRef.current = requestAnimationFrame(tick);
    };

    timerRef.current = requestAnimationFrame(tick);
  }, [confirmed, durationMs, onConfirm, reduce]);

  useEffect(() => {
    firedRef.current = confirmed;
  }, [confirmed]);

  const effectiveProgress = confirmed ? 1 : progress;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        cancelAnimationFrame(timerRef.current);
      }
    };
  }, []);

  const radius = 10;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        disabled={confirmed}
        aria-pressed={confirmed}
        onPointerDown={startHold}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
        onKeyDown={(e) => {
          if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
            e.preventDefault();
            startHold();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault();
            stopHold();
          }
        }}
        className={`group relative inline-flex min-h-[44px] items-center gap-2.5 rounded-lg border px-4 py-2 text-sm font-medium transition-colors select-none ${borderClass}`}
      >
        <svg className="h-6 w-6 -rotate-90 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <circle
            cx="12"
            cy="12"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.2"
            strokeWidth="2.5"
          />
          {confirmed ? (
            <circle
              cx="12"
              cy="12"
              r={radius}
              fill="none"
              className="stroke-verdigris"
              strokeWidth="2.5"
            />
          ) : (
            <motion.circle
              cx="12"
              cy="12"
              r={radius}
              fill="none"
              className={ringColor}
              strokeWidth="2.5"
              strokeDasharray={circumference}
              strokeDashoffset={circumference * (1 - effectiveProgress)}
              strokeLinecap="round"
            />
          )}
        </svg>

        {confirmed ? (
          <span className="inline-flex items-center gap-1.5">
            <Check className="h-4 w-4 text-verdigris" weight="bold" aria-hidden="true" />
            <span>{confirmedLabel}</span>
          </span>
        ) : (
          <span>{holding ? 'Keep holding…' : label}</span>
        )}
      </button>

      {!confirmed ? (
        <button
          type="button"
          onClick={() => {
            if (!firedRef.current) {
              firedRef.current = true;
              setProgress(1);
              onConfirm();
            }
          }}
          className="sr-only focus:not-sr-only focus:inline-flex focus:min-h-[44px] focus:items-center rounded-lg border border-temper bg-plate px-3 py-2 text-xs font-medium text-chalk"
        >
          Confirm {label}
        </button>
      ) : null}
    </div>
  );
}

