import { RouteStatus } from "@/components/RouteStatus";

export default function Loading() {
  return (
    <main className="mx-auto flex min-h-screen max-w-7xl px-5 py-6 md:px-8" id="main-content">
      <RouteStatus
        message="Preparing cache-backed fruit data, taxonomy summaries, and navigation."
        title="Loading Devil Fruit Explorer"
        variant="loading"
      />
    </main>
  );
}
