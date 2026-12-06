import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-anvil text-chalk flex items-center justify-center px-6 py-24">
      <div className="surface-slab rounded-2xl p-8 max-w-lg w-full">
        <div className="flex items-center gap-4 mb-6">
          <div className="h-14 w-24 rounded-lg border border-seam bg-plate flex items-center justify-center font-mono text-sm text-ash">
            404
          </div>
          <div className="flex-1 border-t-2 border-dashed border-seam" />
          <div className="h-14 w-24 rounded-lg border border-dashed border-seam/70 bg-anvil/40 flex items-center justify-center font-mono text-xs text-ash">
            missing
          </div>
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight">
          Cold ingot - this route does not exist
        </h1>
        <p className="mt-3 text-base text-ash leading-relaxed">
          The page you asked for is not part of the forge. Head back to the curriculum map to pick up your next topic.
        </p>
        <div className="mt-6">
          <Button asChild className="bg-ember text-anvil hover:bg-ember/90 font-semibold">
            <Link href="/learn">Back to curriculum map</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}

