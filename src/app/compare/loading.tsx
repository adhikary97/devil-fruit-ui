import { RouteStatus } from "@/components/RouteStatus";

export default function CompareLoading() {
  return (
    <main className="mx-auto flex min-h-screen max-w-7xl px-5 py-6 md:px-8" id="main-content">
      <RouteStatus
        message="Loading fruit selector data, curated subjective scores, and comparison matrix rows."
        title="Loading Comparison Mode"
        variant="loading"
      />
    </main>
  );
}
