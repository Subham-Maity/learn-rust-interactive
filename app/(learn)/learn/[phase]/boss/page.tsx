import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getAllPhases, getPhase } from '@/lib/curriculum/selectors';
import { loadBossMdx } from '@/lib/content/loader';
import { MDXRemote } from 'next-mdx-remote/rsc';
import remarkGfm from 'remark-gfm';
import { mdxComponents } from '@/components/mdx/mdx-components';
import { Button } from '@/components/ui/button';
import { BossArena } from './_components/boss-arena';

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPhases().map((p) => ({ phase: String(p.id) }));
}

export default async function BossFightPage({
  params,
}: {
  params: Promise<{ phase: string }>;
}) {
  const { phase } = await params;
  const phaseNum = Number(phase);
  const phaseMeta = getPhase(phaseNum);
  if (!phaseMeta) notFound();

  const loaded = loadBossMdx(phaseNum);

  if (!loaded) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-16">
        <div className="surface-slab rounded-2xl p-8">
          <p className="font-mono text-xs text-brass">Phase {phaseMeta.id} Boss Fight · +50 XP</p>
          <h1 className="mt-2 font-display text-3xl font-bold">{phaseMeta.boss.title}</h1>
          <p className="mt-4 text-ash">Coming soon - this Boss Fight has not been authored yet.</p>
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
      <p className="font-mono text-xs text-brass">Phase {phaseMeta.id} Boss Fight · +50 XP</p>
      <h1 className="mt-2 font-display text-3xl font-extrabold">{phaseMeta.boss.title}</h1>
      <div className="mt-8">
        <MDXRemote
          source={loaded.content}
          components={mdxComponents}
          options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
        />
      </div>
      <BossArena
        phase={phaseMeta}
        stages={loaded.frontmatter.stages}
        winCondition={loaded.frontmatter.winCondition}
      />
    </main>
  );
}
