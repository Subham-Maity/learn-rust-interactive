import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAllPhases, getPhase } from '@/lib/curriculum/selectors';
import { loadReviewMdx } from '@/lib/content/loader';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import { mdxComponents } from '@/components/mdx/mdx-components';
import { Button } from '@/components/ui/button';
import { ReviewArena } from './_components/review-arena';

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPhases()
    .filter((p) => Boolean(p.reviewRound))
    .map((p) => ({ phase: String(p.id) }));
}

export default async function ReviewRoundPage({
  params,
}: {
  params: Promise<{ phase: string }>;
}) {
  const { phase } = await params;
  const phaseNum = Number(phase);
  const phaseMeta = getPhase(phaseNum);
  if (!phaseMeta || !phaseMeta.reviewRound) notFound();

  const loaded = loadReviewMdx(phaseNum);

  if (!loaded) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-16">
        <div className="surface-slab rounded-2xl p-8">
          <p className="font-mono text-xs text-temper">Review Round · +25 XP</p>
          <h1 className="mt-2 font-display text-3xl font-bold">{phaseMeta.reviewRound.label}</h1>
          <p className="mt-4 text-ash">Coming soon - this Review Round has not been authored yet.</p>
          <div className="mt-6">
            <Button asChild variant="outline" className="border-seam text-chalk hover:bg-plate">
              <Link href={`/learn/${phaseMeta.id}`}>Back to Phase {phaseMeta.id}</Link>
            </Button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <p className="font-mono text-xs text-temper">Review Round · +25 XP</p>
      <h1 className="mt-2 font-display text-3xl font-extrabold">{phaseMeta.reviewRound.label}</h1>
      <div className="mt-8">
        <MDXRemote
          source={loaded.content}
          components={mdxComponents}
          options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
        />
      </div>
      <ReviewArena reviewId={loaded.frontmatter.id} items={loaded.frontmatter.items} />
    </main>
  );
}
