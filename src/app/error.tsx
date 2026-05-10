"use client";

import { RouteStatus } from "@/components/RouteStatus";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center gap-4 px-5 py-6 md:px-8" id="main-content">
      <RouteStatus
        actionHref="/"
        actionLabel="Return to dashboard"
        message="The app could not render this view from the local cache. Try again, or return to the dashboard while the cache is checked."
        title="Explorer view unavailable"
        variant="error"
      />
      <button
        className="h-10 rounded-md border border-neutral-300 bg-white px-4 text-sm font-semibold text-ink transition hover:border-ink"
        onClick={reset}
        type="button"
      >
        Retry view
      </button>
    </main>
  );
}
