"use client";

import { RouteStatus } from "@/components/RouteStatus";

export default function GraphError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-[96rem] flex-col items-center justify-center gap-4 px-5 py-6 md:px-8" id="main-content">
      <RouteStatus
        actionHref="/fruits"
        actionLabel="Open fruit grid"
        message="Fruit Galaxy could not render the relationship graph from the current cache."
        title="Fruit Galaxy unavailable"
        variant="error"
      />
      <button
        className="h-10 rounded-md border border-neutral-300 bg-white px-4 text-sm font-semibold text-ink transition hover:border-ink"
        onClick={reset}
        type="button"
      >
        Retry graph
      </button>
    </main>
  );
}
