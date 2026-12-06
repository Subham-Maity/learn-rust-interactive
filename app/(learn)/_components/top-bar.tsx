'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CheckCircle, GithubLogo, InstagramLogo, Timer, UserCircle, Warning } from '@phosphor-icons/react';
import { ForgeMark } from '@/components/brand/forge-mark';
import { StuckDrawer, useStuckTimerStore } from '@/components/engine/stuck-drawer';
import { XpOdometer } from '@/components/engine/xp-odometer';
import { site } from '@/lib/site';
import { useProgressHydrated, useProgressStore } from '@/lib/progress/store';
import {
  selectCompletedTopicIds,
  selectCurrentPhase,
  selectPhaseProgress,
  selectTotalXp,
} from '@/lib/progress/selectors';
import { getPhase, getTotals } from '@/lib/curriculum/selectors';

export function TopBar() {
  const pathname = usePathname();
  const hydrated = useProgressHydrated();
  const progress = useProgressStore((s) => s.progress);
  const storageStatus = useProgressStore((s) => s.storageStatus);

  const secondsLeft = useStuckTimerStore((s) => s.secondsLeft);
  const running = useStuckTimerStore((s) => s.running);
  const setStuckOpen = useStuckTimerStore((s) => s.setOpen);

  const totals = getTotals();
  const xp = hydrated ? selectTotalXp(progress) : 0;
  const completedCount = hydrated ? selectCompletedTopicIds(progress).size : 0;
  const overallPct = totals.topics > 0 ? Math.min(100, Math.round((completedCount / totals.topics) * 100)) : 0;

  // Chapter-wise progress: use URL phase when inside /learn/[phase], otherwise current focus phase
  const routeMatch = pathname?.match(/^\/learn\/(\d+)/);
  const routePhase = routeMatch ? getPhase(Number(routeMatch[1])) : undefined;
  const activePhase = routePhase ?? (hydrated ? selectCurrentPhase(progress) : getPhase(0));
  const chapterStats =
    activePhase && hydrated
      ? selectPhaseProgress(progress, activePhase)
      : { done: 0, total: activePhase?.topics.length ?? 0 };
  const chapterPct =
    chapterStats.total > 0 ? Math.min(100, Math.round((chapterStats.done / chapterStats.total) * 100)) : 0;

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-seam bg-anvil/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-5">
            <Link
              href="/"
              className="flex items-center gap-2 text-chalk hover:text-ember transition-colors shrink-0"
            >
              <ForgeMark className="h-6 w-6 text-chalk" />
              <span className="font-display text-base font-bold tracking-tight hidden sm:inline">
                {site.name}
              </span>
            </Link>

            <nav aria-label="Main navigation" className="hidden md:flex items-center gap-4 text-sm text-ash">
              <Link href="/learn" className="hover:text-chalk transition-colors">
                Curriculum
              </Link>
              <Link href="/playground" className="hover:text-chalk transition-colors">
                Playground
              </Link>
              <Link href="/progress" className="hover:text-chalk transition-colors">
                Progress
              </Link>
              <Link href="/guide" className="hover:text-chalk transition-colors">
                Guide
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 text-sm">
            {/* Chapter-wise progress bar */}
            {activePhase ? (
              <Link
                href={`/learn/${activePhase.id}`}
                title={`Phase ${String(activePhase.id).padStart(2, '0')}: ${activePhase.title}`}
                className="hidden lg:flex items-center gap-2 rounded-md border border-seam bg-slab px-2.5 py-1 hover:border-temper transition-colors"
              >
                <span className="num font-mono text-[11px] text-ash">
                  P{String(activePhase.id).padStart(2, '0')} {chapterStats.done}/{chapterStats.total}
                </span>
                <span
                  aria-hidden="true"
                  className="h-1.5 w-16 overflow-hidden rounded-full bg-plate"
                >
                  <span
                    className="block h-full rounded-full transition-[width] duration-300"
                    style={{
                      width: `${chapterPct}%`,
                      background:
                        'linear-gradient(90deg, var(--color-ember), var(--color-brass), var(--color-verdigris))',
                    }}
                  />
                </span>
              </Link>
            ) : null}

            {/* Live 15-min hypothesis timer in navbar */}
            <button
              type="button"
              onClick={() => setStuckOpen(true)}
              aria-label={`Hypothesis timer ${mins}:${secs}`}
              className={`num inline-flex items-center gap-1.5 rounded-md border px-2 py-1 font-mono text-xs transition-colors ${
                running
                  ? 'border-ember/60 bg-ember/15 text-ember'
                  : 'border-seam bg-slab text-ash hover:text-chalk hover:border-temper'
              }`}
            >
              <Timer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {mins}:{secs}
              </span>
            </button>

            <Link
              href="/progress"
              className="hidden xl:inline-flex items-center gap-1.5 text-xs text-ash hover:text-chalk transition-colors"
            >
              <CheckCircle className="h-4 w-4 text-verdigris" weight="fill" aria-hidden="true" />
              <span>Saved</span>
            </Link>

            <span className="num rounded-md border border-seam bg-slab px-2.5 py-1 font-mono text-xs font-semibold text-ember">
              {hydrated ? <XpOdometer value={xp} /> : '0'} XP
            </span>

            <div className="hidden sm:flex items-center gap-1 border-l border-seam pl-2.5">
              <a
                href={site.repoUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub repository"
                title="GitHub Repository"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ash hover:bg-slab hover:text-chalk transition-colors"
              >
                <GithubLogo className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={site.authorGithubUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Author GitHub profile"
                title="Author GitHub (@Subham-Maity)"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ash hover:bg-slab hover:text-chalk transition-colors"
              >
                <UserCircle className="h-4 w-4" aria-hidden="true" />
              </a>
              <a
                href={site.instagramUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="Author Instagram"
                title="Instagram (@subham_xam)"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md text-ash hover:bg-slab hover:text-chalk transition-colors"
              >
                <InstagramLogo className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <StuckDrawer />
          </div>
        </div>

        {/* Overall course gradient progress bar directly on navbar */}
        <div
          role="progressbar"
          aria-label="Overall course completion"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={overallPct}
          className="h-[3px] w-full bg-seam/50"
        >
          <div
            className="h-full transition-[width] duration-300"
            style={{
              width: `${overallPct}%`,
              background:
                'linear-gradient(90deg, var(--color-oxide), var(--color-ember), var(--color-brass), var(--color-verdigris))',
            }}
          />
        </div>
      </header>

      {hydrated && storageStatus !== 'ok' ? (
        <div
          role="alert"
          className="border-b border-oxide/40 bg-oxide/10 px-4 py-2 text-center text-xs text-chalk"
        >
          <span className="inline-flex items-center gap-2">
            <Warning className="h-4 w-4 text-oxide" aria-hidden="true" />
            <span>
              Browser storage is {storageStatus === 'blocked' ? 'blocked (private mode)' : 'full'}.
              Progress stays in memory for this tab -{' '}
              <Link href="/progress" className="underline text-ember font-semibold">
                export JSON
              </Link>{' '}
              to keep a copy.
            </span>
          </span>
        </div>
      ) : null}
    </>
  );
}
