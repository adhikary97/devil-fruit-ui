"use client";

import { RouteStatus } from "@/components/RouteStatus";

export default function CompareError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center gap-4 px-5 py-6 md:px-8" id="main-content">
      <RouteStatus
        actionHref="/fruits"
        actionLabel="Choose fruits"
        message="The comparison view could not resolve the requested fruit selection."
        title="Comparison unavailable"
        variant="error"
      />
      <button
        className="h-10 rounded-md border border-neutral-300 bg-white px-4 text-sm font-semibold text-ink transition hover:border-ink"
        onClick={reset}
        type="button"
      >
        Retry comparison
      </button>
    </main>
  );
}
