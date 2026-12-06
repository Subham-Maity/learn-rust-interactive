'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { EmberField } from '@/components/brand/ember-field';
import { ForgeMark } from '@/components/brand/forge-mark';
import { MoveDemo } from './_components/move-demo';
import { getAllPhases, getTotals } from '@/lib/curriculum/selectors';
import { selectNextTopic } from '@/lib/progress/selectors';
import { useProgressHydrated, useProgressStore } from '@/lib/progress/store';
import { site } from '@/lib/site';

export default function LandingPage() {
  const hydrated = useProgressHydrated();
  const progress = useProgressStore((s) => s.progress);
  const phases = getAllPhases();
  const totals = getTotals();

  const nextTopic = hydrated ? selectNextTopic(progress) : undefined;
  const hasAnyProgress =
    hydrated && Object.keys(progress.topics).length > 0;

  const primaryHref = hasAnyProgress && nextTopic
    ? `/learn/${nextTopic.phase}/${nextTopic.id}`
    : '/learn/0/0.1';
  const primaryLabel = hasAnyProgress && nextTopic
    ? `Resume ${nextTopic.id} ${nextTopic.title}`
    : 'Start Phase 00 (Beginner Setup)';

  return (
    <div className="min-h-screen bg-anvil text-chalk">
      <header className="border-b border-seam bg-anvil/95">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5 font-display font-bold">
            <ForgeMark className="h-6 w-6 text-chalk" />
            <span>{site.name}</span>
          </Link>
          <nav className="flex items-center gap-5 text-sm text-ash">
            <Link href="/learn" className="hover:text-chalk">Curriculum</Link>
            <Link href="/playground" className="hover:text-chalk">Playground</Link>
            <Link href="/guide" className="hover:text-chalk">Guide</Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-seam py-24 sm:py-32">
          <EmberField className="absolute inset-0 h-full w-full" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <h1 className="font-display text-5xl sm:text-6xl font-extrabold [font-stretch:72%] leading-[0.98] tracking-tight text-chalk">
                Learn Rust by fighting the compiler.
              </h1>
              <p className="reading mt-6 text-ash">
                A free, open-source Rust course built for developers from any programming background. No login, no database - your progress saves in this browser with JSON export and import.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Button asChild size="lg" className="bg-ember text-anvil hover:bg-ember/90 font-bold min-h-[48px] px-6">
                  <Link href={primaryHref}>{primaryLabel}</Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="border-seam text-chalk hover:bg-slab min-h-[48px]">
                  <Link href="/learn">Open curriculum map</Link>
                </Button>
              </div>
            </div>

            <MoveDemo />
          </div>
        </section>

        {/* Forging Line Preview */}
        <section className="border-b border-seam py-20 sm:py-28">
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
              <div>
                <h2 className="font-display text-3xl font-bold tracking-tight">
                  Phase 00 + 18 phases, two real projects
                </h2>
                <p className="mt-2 text-base text-ash">
                  Start at Phase 00 (history, binaries &amp; local setup), then build <code className="font-mono text-chalk">taskctl</code> across Phases 1–12 and <code className="font-mono text-chalk">kvnode</code> across Phases 13–18. {totals.topics} topics total.
                </p>
              </div>
              <Link href="/learn" className="font-mono text-sm text-temper hover:text-chalk underline underline-offset-4">
                Open curriculum map
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {phases.map((p) => {
                const live = p.topics.some((t) => t.status === 'live');
                return (
                  <Link
                    key={p.id}
                    href={`/learn/${p.id}`}
                    className={`rounded-xl border p-4 transition-colors ${
                      live
                        ? 'border-ember/50 bg-slab hover:border-ember'
                        : 'border-dashed border-seam bg-anvil/50 hover:border-ash/50'
                    }`}
                  >
                    <span className="num font-display text-2xl font-extrabold [font-stretch:68%] text-ash">
                      {String(p.id).padStart(2, '0')}
                    </span>
                    <p className="mt-1.5 text-sm font-semibold text-chalk line-clamp-2">
                      {p.title}
                    </p>
                    <p className="mt-2 font-mono text-xs text-ash">
                      {p.topics.length} topics
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* How a topic works + Save file */}
        <section className="py-20 sm:py-24">
          <div className="mx-auto max-w-6xl space-y-8 px-6">
            <div className="surface-slab rounded-2xl p-6 sm:p-8">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-2xl font-bold">How every topic works</h2>
                <p className="font-mono text-xs text-ash">
                  predict → code → break → fix → explain
                </p>
              </div>
              <ol className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {[
                  ['Predict', 'Lock your guess before running.'],
                  ['Code', 'Edit real Rust in the browser or terminal.'],
                  ['Break', 'Trigger the exact compiler error code.'],
                  ['Fix', 'Satisfy every rule without hacks.'],
                  ['Explain', 'Commit checkpoint answers for +10 XP.'],
                ].map(([verb, desc], idx) => (
                  <li key={verb} className="rounded-xl border border-seam bg-plate p-4 flex flex-col justify-between">
                    <div>
                      <span className="num font-mono text-xs text-ember">0{idx + 1}</span>
                      <p className="mt-1.5 font-display text-base font-bold text-chalk">{verb}</p>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-ash">{desc}</p>
                  </li>
                ))}
              </ol>
            </div>

            <div className="surface-slab rounded-2xl p-6 sm:p-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="max-w-2xl">
                <h2 className="font-display text-2xl font-bold">Your progress is yours</h2>
                <p className="mt-2 text-base text-ash leading-relaxed">
                  No accounts or tracking cookies. Every completed game, checkpoint answer, and rank lives in your browser&apos;s local storage. Export a single JSON file anytime to back up or move devices.
                </p>
              </div>
              <div className="shrink-0">
                <Button asChild size="lg" variant="outline" className="border-seam text-chalk hover:bg-plate min-h-[44px]">
                  <Link href="/progress">Manage save file</Link>
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
