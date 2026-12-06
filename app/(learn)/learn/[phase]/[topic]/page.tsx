import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import {
  getAdjacentTopics,
  getAllPhases,
  getLiveTopics,
  getPhase,
  getTopic,
} from '@/lib/curriculum/selectors';
import type { TopicId } from '@/lib/curriculum/types';
import { loadTopicMdx } from '@/lib/content/loader';
import { remarkGameCode } from '@/lib/content/remark-game-code';
import { mdxComponents } from '@/components/mdx/mdx-components';
import { TopicProvider } from '@/components/engine/topic-context';
import { TopicComplete } from '@/components/engine/topic-complete';
import { ReadingProgress } from './_components/reading-progress';
import { TopicRail } from './_components/topic-rail';
import { createPageMetadata, absoluteUrl } from '@/lib/seo/metadata';
import {
  combineSchemas,
  generateBreadcrumbSchema,
  generateLearningResourceSchema,
} from '@/lib/seo/schema-org';
import { JsonLd } from '@/components/brand/json-ld';
import { Button } from '@/components/ui/button';

export const dynamicParams = false;

export function generateStaticParams() {
  const params: { phase: string; topic: string }[] = [];
  for (const phase of getAllPhases()) {
    for (const topic of phase.topics) {
      params.push({ phase: String(phase.id), topic: topic.id });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ phase: string; topic: string }>;
}): Promise<Metadata> {
  const { phase, topic } = await params;
  const phaseNum = Number(phase);
  const topicMeta = getTopic(phaseNum, topic as TopicId);
  if (!topicMeta) return {};

  const loaded = loadTopicMdx(phaseNum, topicMeta.id);
  const isLive = Boolean(loaded && !loaded.isDraft);

  return createPageMetadata({
    title: `${topicMeta.id} ${topicMeta.title}`,
    description: loaded?.frontmatter.summary ?? `Phase ${phaseNum} topic ${topicMeta.id}: ${topicMeta.title}`,
    path: `/learn/${phaseNum}/${topicMeta.id}`,
    ogImage: `/learn/${phaseNum}/${topicMeta.id}/opengraph-image`,
    noIndex: !isLive,
  });
}

export default async function TopicPage({
  params,
}: {
  params: Promise<{ phase: string; topic: string }>;
}) {
  const { phase, topic } = await params;
  const phaseNum = Number(phase);
  const phaseMeta = getPhase(phaseNum);
  const topicMeta = getTopic(phaseNum, topic as TopicId);

  if (!phaseMeta || !topicMeta) {
    notFound();
  }

  const loaded = loadTopicMdx(phaseNum, topicMeta.id);
  const { prev, next } = getAdjacentTopics(phaseNum, topicMeta.id);

  if (!loaded) {
    const nextLive = getLiveTopics()[0];
    return (
      <main className="mx-auto max-w-3xl px-6 py-16">
        <div className="surface-slab rounded-2xl p-8">
          <p className="font-mono text-xs text-ash">
            Phase {phaseMeta.id} · Topic {topicMeta.id}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-chalk">
            {topicMeta.title}
          </h1>
          <p className="mt-4 text-base text-ash leading-relaxed">
            Coming soon - this chapter is planned in the curriculum but has not been authored yet.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {nextLive ? (
              <Button asChild className="bg-ember text-anvil hover:bg-ember/90 font-semibold">
                <Link href={`/learn/${nextLive.phase}/${nextLive.id}`}>
                  Jump to {nextLive.id} {nextLive.title}
                </Link>
              </Button>
            ) : null}
            <Button asChild variant="outline" className="border-seam text-chalk hover:bg-plate">
              <Link href={`/learn/${phaseMeta.id}`}>Back to Phase {phaseMeta.id}</Link>
            </Button>
          </div>
        </div>
      </main>
    );
  }

  const jsonLd = combineSchemas(
    generateLearningResourceSchema({
      title: `${topicMeta.id} ${topicMeta.title}`,
      description: loaded.frontmatter.summary,
      url: absoluteUrl(`/learn/${phaseNum}/${topicMeta.id}`),
      phase: phaseNum,
      updated: loaded.frontmatter.updated,
    }),
    generateBreadcrumbSchema([
      { name: 'Curriculum', url: absoluteUrl('/learn') },
      { name: `Phase ${phaseMeta.id}`, url: absoluteUrl(`/learn/${phaseMeta.id}`) },
      { name: topicMeta.title, url: absoluteUrl(`/learn/${phaseNum}/${topicMeta.id}`) },
    ])
  );

  return (
    <main className="lesson-blueprint min-h-screen px-4 sm:px-6 py-12">
      <ReadingProgress />
      <JsonLd data={jsonLd} />
      <div className="mx-auto flex max-w-7xl gap-8">
        <TopicRail phase={phaseMeta} currentTopicId={topicMeta.id} />
        <article className="min-w-0 flex-1 max-w-4xl">
        {loaded.isDraft ? (
          <div className="mb-6 rounded-xl border border-brass/50 bg-plate px-4 py-3 text-sm text-brass">
            Draft mode - this topic has <code className="font-mono">published: false</code> and is excluded from production builds.
          </div>
        ) : null}

        <header className="mb-10 max-w-[66ch]">
          <nav aria-label="Breadcrumb" className="font-mono text-xs text-ash flex items-center gap-2">
            <Link href="/learn" className="hover:text-chalk">Curriculum</Link>
            <span>/</span>
            <Link href={`/learn/${phaseMeta.id}`} className="hover:text-chalk">
              Phase {phaseMeta.id}
            </Link>
            <span>/</span>
            <span className="text-ember">{topicMeta.id}</span>
          </nav>
          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-chalk">
            {topicMeta.id} {topicMeta.title}
          </h1>
          <p className="mt-3 text-base text-ash leading-relaxed">{loaded.frontmatter.summary}</p>
        </header>

        <TopicProvider
          topicId={topicMeta.id}
          gameIds={loaded.gameIds}
          questionIds={loaded.questionIds}
        >
          <div className="space-y-2">
            <MDXRemote
              source={loaded.content}
              components={mdxComponents}
              options={{
                blockJS: false,
                mdxOptions: {
                  remarkPlugins: [remarkGfm, remarkGameCode as never],
                },
              }}
            />
          </div>

          <TopicComplete
            topicId={topicMeta.id}
            gameIds={loaded.gameIds}
            questionIds={loaded.questionIds}
            nextHref={next ? `/learn/${next.phase}/${next.id}` : `/learn/${phaseMeta.id}/boss`}
            nextLabel={
              next ? `Next: ${next.id} ${next.title}` : `Phase ${phaseMeta.id} Boss Fight`
            }
          />
        </TopicProvider>

        <footer className="mt-16 flex items-center justify-between border-t border-seam pt-6 text-sm">
          {prev ? (
            <Link href={`/learn/${prev.phase}/${prev.id}`} className="text-ash hover:text-chalk">
              ← {prev.id} {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/learn/${next.phase}/${next.id}`} className="text-temper hover:text-chalk font-medium">
              {next.id} {next.title} →
            </Link>
          ) : null}
        </footer>
      </article>
      </div>
    </main>
  );
}
