import type { ReactNode } from 'react';

export function TsVsRust({
  ts,
  rust,
}: {
  ts: string;
  rust?: string;
}) {
  return (
    <div className="my-6 grid gap-3 sm:grid-cols-2">
      <div className="rounded-xl border border-seam bg-slab p-4">
        <p className="font-mono text-xs font-semibold text-ash">Old habit</p>
        <p className="mt-2 text-base leading-relaxed text-chalk">{ts}</p>
      </div>
      {rust ? (
        <div className="rounded-xl border border-ember/40 bg-slab p-4">
          <p className="font-mono text-xs font-semibold text-ember">Rust model</p>
          <p className="mt-2 text-base leading-relaxed text-chalk">{rust}</p>
        </div>
      ) : null}
    </div>
  );
}

export function Learn({ children }: { children: ReactNode }) {
  return (
    <section aria-labelledby="section-learn" className="my-8">
      <h2 id="section-learn" className="font-display text-xl font-bold tracking-tight text-chalk">
        Learn
      </h2>
      <div className="reading mt-3 text-chalk/95 space-y-3">{children}</div>
    </section>
  );
}

export function Why({ children }: { children: ReactNode }) {
  return (
    <section aria-labelledby="section-why" className="my-8">
      <h2 id="section-why" className="font-display text-xl font-bold tracking-tight text-chalk">
        Why it exists
      </h2>
      <div className="reading mt-3 text-ash space-y-3">{children}</div>
    </section>
  );
}

export function DropHabit({
  habit,
  ts,
  children,
}: {
  habit?: string;
  ts?: string;
  children: ReactNode;
}) {
  const oldHabit = habit ?? ts;
  return (
    <section aria-labelledby="section-drop-habit" className="my-8 surface-slab rounded-xl p-5">
      <h2 id="section-drop-habit" className="font-display text-base font-bold text-ember">
        Drop this habit
      </h2>
      {oldHabit ? (
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-seam bg-anvil/60 p-3.5">
            <p className="font-mono text-xs text-ash">Common instinct</p>
            <p className="mt-1.5 text-sm leading-relaxed text-ash">{oldHabit}</p>
          </div>
          <div className="rounded-lg border border-verdigris/30 bg-anvil/60 p-3.5">
            <p className="font-mono text-xs text-verdigris">Rust rule</p>
            <div className="mt-1.5 text-sm leading-relaxed text-chalk [&>p]:m-0">{children}</div>
          </div>
        </div>
      ) : (
        <div className="mt-2 text-base leading-relaxed text-chalk [&>p]:m-0">{children}</div>
      )}
    </section>
  );
}

