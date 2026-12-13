'use client';

import { useEffect, useId, useRef, useState } from 'react';
import type { SceneActorOverride, SceneData } from '@/lib/content/scene-schema';
import { ActorSprite } from './scene-actors';

const COLOR_VAR: Record<string, string> = {
  ink: 'var(--scene-ink)',
  orange: 'var(--scene-orange)',
  teal: 'var(--scene-teal)',
  red: 'var(--scene-red)',
  yellow: 'var(--scene-yellow)',
  grey: 'var(--scene-grey)',
  muted: 'var(--scene-muted)',
};

export function ScenePlayer({ scene }: { scene: SceneData }) {
  const uid = useId().replace(/:/g, '');
  const filterId = `scene-wob-${uid}`;

  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [walkingIds, setWalkingIds] = useState<Record<string, boolean>>({});

  const figureRef = useRef<HTMLElement | null>(null);
  const turbulenceRef = useRef<SVGFETurbulenceElement | null>(null);
  const walkTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  const step = scene.steps[stepIndex];
  const viewBox = scene.viewBox ?? '0 40 600 265';
  const showBaseline = !scene.viewBox;

  // Pause off-screen animations
  useEffect(() => {
    const el = figureRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Redraw hand-drawn wobble every 200ms when visible & reduced motion is not preferred
  useEffect(() => {
    if (typeof window === 'undefined' || !isVisible) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let k = 0;
    const id = setInterval(() => {
      if (turbulenceRef.current) {
        turbulenceRef.current.setAttribute('seed', String(1 + (k++ % 3)));
      }
    }, 200);
    return () => clearInterval(id);
  }, [isVisible]);

  // Auto-advance every 5000ms when Play is active
  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => {
      setStepIndex((curr) => {
        if (curr >= scene.steps.length - 1) {
          setIsPlaying(false);
          return curr;
        }
        return curr + 1;
      });
    }, 5000);
    return () => clearInterval(id);
  }, [isPlaying, scene.steps.length]);

  useEffect(() => {
    const timers = walkTimersRef.current;
    return () => {
      Object.values(timers).forEach(clearTimeout);
    };
  }, []);

  function goToStep(nextIndex: number) {
    const currStep = scene.steps[stepIndex];
    const targetStep = scene.steps[nextIndex];
    if (!targetStep || !currStep) return;

    const newlyWalking: string[] = [];
    for (const a of scene.actors) {
      const prevOv = (currStep[a.id] as SceneActorOverride | undefined) ?? {};
      const nextOv = (targetStep[a.id] as SceneActorOverride | undefined) ?? {};
      const prevX = prevOv.x ?? a.x;
      const nextX = nextOv.x ?? a.x;
      if (prevX !== nextX) {
        newlyWalking.push(a.id);
      }
    }

    if (newlyWalking.length > 0) {
      setWalkingIds((prev) => {
        const next = { ...prev };
        for (const id of newlyWalking) next[id] = true;
        return next;
      });
      for (const id of newlyWalking) {
        if (walkTimersRef.current[id]) clearTimeout(walkTimersRef.current[id]);
        walkTimersRef.current[id] = setTimeout(() => {
          setWalkingIds((prev) => ({ ...prev, [id]: false }));
        }, 1400);
      }
    }

    setStepIndex(nextIndex);
  }

  function handleBack() {
    setIsPlaying(false);
    if (stepIndex > 0) goToStep(stepIndex - 1);
  }

  function handleNext() {
    setIsPlaying(false);
    if (stepIndex < scene.steps.length - 1) goToStep(stepIndex + 1);
  }

  function handlePlayToggle() {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    const nextIdx = stepIndex >= scene.steps.length - 1 ? 0 : stepIndex + 1;
    goToStep(nextIdx);
    setIsPlaying(true);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLElement>) {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handleBack();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNext();
    }
  }

  return (
    <figure
      ref={figureRef}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className={`scene-figure my-6 max-w-[680px] overflow-hidden rounded-[14px] border border-[#2a323d] bg-[#151a21] text-[#e8e2d6] focus-visible:outline-2 focus-visible:outline-[#ff8a4c]${
        isVisible ? '' : ' scene-paused'
      }`}
    >
      {scene.title ? (
        <div className="border-b border-[#2a323d] px-4 py-2.5 text-[15px] font-semibold text-[#e8e2d6]">
          {scene.title}
        </div>
      ) : null}

      <svg
        viewBox={viewBox}
        role="img"
        aria-label={scene.ariaLabel ?? scene.title ?? step.caption}
        className="scene-svg block h-auto w-full"
      >
        <defs>
          <filter
            id={filterId}
            filterUnits="userSpaceOnUse"
            x={-300}
            y={-300}
            width={1200}
            height={900}
          >
            <feTurbulence
              ref={turbulenceRef}
              type="fractalNoise"
              baseFrequency="0.035"
              numOctaves={2}
              seed={1}
              result="n"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="n"
              scale={4}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>

        {showBaseline ? (
          <path className="scene-ink" filter={`url(#${filterId})`} d="M12 262H588" opacity={0.35} />
        ) : null}

        <g>
          {scene.actors.map((actor) => {
            const ov = (step[actor.id] as SceneActorOverride | undefined) ?? {};
            const x = ov.x ?? actor.x;
            const y = ov.y ?? actor.y ?? 260;
            const show =
              ov.show !== undefined
                ? Boolean(ov.show)
                : actor.type === 'note' || actor.hidden
                  ? false
                  : true;
            const state = ov.state ?? 'full';
            const mood = ov.mood ?? 'ok';
            const form = ov.form ?? 'code';
            const pose = ov.pose ?? 'go';
            const busy = Boolean(ov.busy);
            const walking = Boolean(walkingIds[actor.id]);
            const colorKey = ov.color ?? actor.color ?? 'ink';
            const fx = ov.fx;

            return (
              <g
                key={actor.id}
                className={`scene-actor${busy ? ' scene-busy' : ''}${
                  walking ? ' scene-walking' : ''
                }${fx ? ` scene-fx-${fx}` : ''}`}
                data-mood={mood}
                data-form={form}
                data-pose={pose}
                data-state={state}
                style={{
                  color: COLOR_VAR[colorKey] ?? 'var(--scene-ink)',
                  transform: `translate(${x}px, ${y}px)`,
                  opacity: show ? 1 : 0,
                  transition: show
                    ? undefined
                    : 'transform 1.4s ease-in-out, opacity 0.4s 1.1s',
                }}
              >
                <ActorSprite actor={actor} filterId={filterId} labelOverride={ov.label} />
              </g>
            );
          })}
        </g>
      </svg>

      {step.code ? (
        <div className="border-t border-[#2a323d] bg-[#0f1318] px-4 py-2 font-mono text-[13px] text-[#3ecfae] overflow-x-auto">
          <code>{step.code}</code>
        </div>
      ) : null}

      <figcaption
        aria-live="polite"
        className="min-h-[4.6em] border-t border-[#2a323d] px-4 py-3 text-[17px] leading-relaxed text-[#e8e2d6]"
      >
        {step.caption}
      </figcaption>

      <nav
        aria-label="Scene playback controls"
        className="flex flex-wrap items-center gap-2 px-4 pb-3.5"
      >
        <button
          type="button"
          onClick={handleBack}
          disabled={stepIndex === 0}
          className="min-h-[44px] rounded-lg border border-[#2a323d] bg-transparent px-4 text-[16px] text-[#e8e2d6] hover:border-[#ff8a4c]/60 disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-[#ff8a4c]"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleNext}
          disabled={stepIndex === scene.steps.length - 1}
          className="min-h-[44px] rounded-lg border border-[#2a323d] bg-transparent px-4 text-[16px] text-[#e8e2d6] hover:border-[#ff8a4c]/60 disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-[#ff8a4c]"
        >
          Next
        </button>
        <button
          type="button"
          onClick={handlePlayToggle}
          className="min-h-[44px] rounded-lg border border-[#2a323d] bg-transparent px-4 text-[16px] text-[#e8e2d6] hover:border-[#ff8a4c]/60 focus-visible:outline-2 focus-visible:outline-[#ff8a4c]"
        >
          {isPlaying ? 'Pause' : 'Play'}
        </button>

        <div className="flex items-center gap-1.5 ml-2" aria-label="Step dots">
          {scene.steps.map((_, idx) => (
            <button
              key={idx}
              type="button"
              aria-label={`Go to step ${idx + 1}`}
              onClick={() => {
                setIsPlaying(false);
                goToStep(idx);
              }}
              className={`h-2.5 w-2.5 rounded-full transition-colors ${
                idx === stepIndex ? 'bg-[#ff8a4c]' : 'bg-[#2a323d] hover:bg-[#8d97a5]'
              }`}
            />
          ))}
        </div>

        <output className="ml-auto text-[15px] opacity-70">
          {stepIndex + 1} of {scene.steps.length}
        </output>
      </nav>
    </figure>
  );
}
