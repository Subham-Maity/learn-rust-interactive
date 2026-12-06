'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="min-h-screen bg-anvil text-chalk flex items-center justify-center px-6 py-24">
      <div className="rounded-2xl border border-oxide/50 bg-plate p-8 max-w-lg w-full">
        <p className="font-mono text-sm text-oxide font-medium">Runtime error</p>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight">
          Something broke on this page
        </h1>
        <p className="mt-3 text-base text-ash leading-relaxed">
          {error.message || 'An unexpected error interrupted rendering.'}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button
            onClick={reset}
            className="bg-ember text-anvil hover:bg-ember/90 font-semibold"
          >
            Try again
          </Button>
          <Button asChild variant="outline" className="border-seam text-chalk hover:bg-slab">
            <Link href="/learn">Curriculum map</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}

