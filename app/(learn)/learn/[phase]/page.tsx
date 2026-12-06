import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { getAllPhases, getPhase } from '@/lib/curriculum/selectors';
import { createPageMetadata } from '@/lib/seo/metadata';
import { ExitChecklist } from './_components/exit-checklist';

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPhases().map((p) => ({ phase: String(p.id) }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ phase: string }>;
}): Promise<Metadata> {
  const { phase } = await params;
  const phaseMeta = getPhase(Number(phase));
  if (!phaseMeta) return {};
  const anyLive = phaseMeta.topics.some((t) => t.status === 'live');
  return createPageMetadata({
    title: `Phase ${phaseMeta.id}: ${phaseMeta.title}`,
    description: phaseMeta.goal,
    path: `/learn/${phaseMeta.id}`,
    noIndex: !anyLive,
  });
}

export default async function PhaseHubPage({
  params,
}: {
  params: Promise<{ phase: string }>;
}) {
  const { phase } = await params;
  const phaseMeta = getPhase(Number(phase));
  if (!phaseMeta) notFound();

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <div className="mb-8">
        <p className="font-mono text-xs text-ember">
          Phase {String(phaseMeta.id).padStart(2, '0')} · {phaseMeta.project} · Rank: {phaseMeta.rank}
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight">
          {phaseMeta.title}
        </h1>
        <p className="mt-3 text-base text-ash leading-relaxed">{phaseMeta.goal}</p>
      </div>

      <section className="mb-10 surface-slab rounded-2xl p-6">
        <h2 className="font-display text-lg font-semibold">At the end you can</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-ash">
          {phaseMeta.endsWithYouCan.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>

      <section aria-label="Topics">
        <h2 className="font-display text-lg font-semibold mb-4">Topics</h2>
        <ol className="space-y-3">
          {phaseMeta.topics.map((topic) => (
            <li key={topic.id}>
              <Link
                href={`/learn/${phaseMeta.id}/${topic.id}`}
                className="flex items-center justify-between rounded-xl border border-seam bg-slab px-5 py-4 hover:border-temper transition-colors"
              >
                <div>
                  <span className="font-mono text-xs text-ash mr-3">{topic.id}</span>
                  <span className="font-medium text-chalk">{topic.title}</span>
                </div>
                <span className="font-mono text-xs text-ash">
                  {topic.status === 'live' ? `+${topic.xp} XP` : 'Coming soon'}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-8 flex flex-wrap gap-4">
        <Link
          href={`/learn/${phaseMeta.id}/boss`}
          className="rounded-xl border border-brass/50 bg-slab px-5 py-4 text-sm font-medium text-chalk hover:border-brass transition-colors"
        >
          Boss Fight: {phaseMeta.boss.title} (+50 XP)
        </Link>
        {phaseMeta.reviewRound ? (
          <Link
            href={`/learn/${phaseMeta.id}/review`}
            className="rounded-xl border border-seam bg-slab px-5 py-4 text-sm font-medium text-chalk hover:border-temper transition-colors"
          >
            {phaseMeta.reviewRound.label} (+25 XP)
          </Link>
        ) : null}
      </div>

      <ExitChecklist phase={phaseMeta} />
    </main>
  );
}
