import Link from 'next/link';
import { createPageMetadata } from '@/lib/seo/metadata';

export const metadata = createPageMetadata({
  title: 'Learner Guide',
  description: 'Study loop, XP rules, Stuck Protocol, crates table, and local save file guide.',
  path: '/guide',
});

const CRATES_TABLE = [
  ['tokio', 'Phase 15', 'tokio = { version = "1", features = ["full"] }', 'Async runtime, tasks, timers, channels, TCP sockets'],
  ['tokio-stream', 'Phase 15', 'tokio-stream = "0.1"', 'Turn Tokio receivers and intervals into async Streams'],
  ['serde', 'Phase 16', 'serde = { version = "1", features = ["derive"] }', 'Convert structs and enums to structured data'],
  ['serde_json', 'Phase 16', 'serde_json = "1"', 'JSON reader and writer built on serde'],
  ['bytes', 'Phase 16', 'bytes = "1"', 'Reference-counted byte buffers for network framing'],
  ['tracing', 'Phase 16', 'tracing = "0.1"', 'Structured event and span logging'],
  ['tracing-subscriber', 'Phase 16', 'tracing-subscriber = { version = "0.3", features = ["env-filter"] }', 'Terminal formatter and RUST_LOG filter'],
  ['clap', 'Phase 16', 'clap = { version = "4", features = ["derive"] }', 'Declarative CLI flag and subcommand parser'],
  ['criterion', 'Phase 16', 'criterion = "0.5"', 'Statistical micro-benchmark runner'],
  ['syn', 'Phase 17', 'syn = { version = "2", features = ["full"] }', 'Rust syntax tree parser for procedural macros'],
  ['quote', 'Phase 17', 'quote = "1"', 'Code generator producing token streams'],
] as const;

export default function GuidePage() {
  return (
    <main className="mx-auto max-w-4xl px-4 sm:px-6 py-12 space-y-12">
      <header>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-chalk">
          Learner Guide
        </h1>
        <p className="reading mt-3 text-ash">
          Everything you need to know about how Rust Mastery works, how XP is calculated, and how your progress is saved.
        </p>
      </header>

      <section className="surface-slab rounded-2xl p-6 space-y-3">
        <h2 className="font-display text-xl font-bold text-chalk">The Study Loop</h2>
        <p className="font-mono text-sm text-ember">predict → code → break → fix → explain</p>
        <p className="text-base text-ash leading-relaxed">
          Work top to bottom, one topic per session. Predict before running, trigger the compiler error deliberately, fix it without workarounds, and explain the rule in your own words at the Checkpoint.
        </p>
      </section>

      <section className="surface-slab rounded-2xl p-6 space-y-3">
        <h2 className="font-display text-xl font-bold text-chalk">XP & Rank Rules</h2>
        <ul className="list-disc space-y-2 pl-5 text-base text-ash">
          <li><strong className="text-chalk">+10 XP</strong> per completed micro-topic (all games done + all checkpoint answers at least 15 characters).</li>
          <li><strong className="text-chalk">+50 XP</strong> per Boss Fight (all armor plates cleared + win condition attested).</li>
          <li><strong className="text-chalk">+25 XP</strong> per Review Round.</li>
          <li><strong className="text-chalk">Phase Rank</strong> unlocks when every topic, the Boss Fight, and the Exit Checklist in that phase are complete.</li>
          <li>XP only goes up. Nothing ever decays.</li>
        </ul>
      </section>

      <section id="stuck-protocol" className="surface-slab rounded-2xl p-6 space-y-3">
        <h2 className="font-display text-xl font-bold text-chalk">Stuck Protocol & Reset Rule</h2>
        <ol className="list-decimal space-y-2 pl-5 text-base text-ash">
          <li>Read the full compiler error from top to bottom, noting the error code and exact line first.</li>
          <li>Minimize the failing code to the smallest snippet that still produces the error.</li>
          <li>State your prediction of what will fix the error before making edits.</li>
          <li>Work on your own hypotheses for 15 minutes before asking a mentor.</li>
          <li>When asking for help, provide the minimal snippet, the exact error text, and your prediction.</li>
        </ol>
        <p className="pt-2 text-sm text-brass">
          <strong>Reset Rule:</strong> Whenever a Predict It guess is wrong, write one sentence explaining why the actual result differed before moving on.
        </p>
      </section>

      <section className="surface-slab rounded-2xl p-6 space-y-4">
        <h2 className="font-display text-xl font-bold text-chalk">Crates You Will Use</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-seam font-mono text-xs text-ash">
                <th className="py-2 pr-4">Crate</th>
                <th className="py-2 pr-4">First Phase</th>
                <th className="py-2 pr-4">Cargo.toml</th>
                <th className="py-2">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-seam/60">
              {CRATES_TABLE.map(([crate, phase, toml, purpose]) => (
                <tr key={crate}>
                  <td className="py-2.5 pr-4 font-mono text-ember">{crate}</td>
                  <td className="py-2.5 pr-4 font-mono text-xs text-ash">{phase}</td>
                  <td className="py-2.5 pr-4 font-mono text-xs text-chalk">{toml}</td>
                  <td className="py-2.5 text-ash">{purpose}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="surface-slab rounded-2xl p-6 space-y-3">
        <h2 className="font-display text-xl font-bold text-chalk">How Saving Works</h2>
        <p className="text-base text-ash leading-relaxed">
          There is no login and no backend database. Your progress is stored in this browser&apos;s <code className="font-mono text-chalk">localStorage</code>. To back it up or move to another device, export a JSON file on the{' '}
          <Link href="/progress" className="text-temper underline underline-offset-4 hover:text-chalk">
            Progress page
          </Link>.
        </p>
      </section>
    </main>
  );
}

