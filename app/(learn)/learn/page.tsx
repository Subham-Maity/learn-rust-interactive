import { getAllPhases, getTotals } from '@/lib/curriculum/selectors';
import { createPageMetadata } from '@/lib/seo/metadata';
import { EmberField } from '@/components/brand/ember-field';
import { ForgingRail } from './_components/forging-rail';

export const metadata = createPageMetadata({
  title: 'Curriculum Map',
  description: '18 phases and 165 topics across taskctl and kvnode.',
  path: '/learn',
});

export default function CurriculumMapPage() {
  const phases = getAllPhases();
  const totals = getTotals();

  return (
    <main className="relative min-h-screen overflow-hidden">
      <EmberField className="absolute inset-0 h-full w-full opacity-70" />
      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 py-12">
        <header className="mb-10">
          <h1 className="font-display text-4xl sm:text-5xl font-extrabold [font-stretch:72%] tracking-tight text-chalk">
            Curriculum Map
          </h1>
          <p className="num mt-3 font-mono text-sm text-ash">
            {totals.phases} phases · {totals.topics} topics · {totals.liveTopics} live · {totals.maxXp.toLocaleString()} max XP
          </p>
        </header>

        <ForgingRail phases={phases} />
      </div>
    </main>
  );
}
