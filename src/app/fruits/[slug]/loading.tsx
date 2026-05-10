import { RouteStatus } from "@/components/RouteStatus";

export default function FruitDetailLoading() {
  return (
    <main className="mx-auto flex min-h-screen max-w-7xl px-5 py-6 md:px-8" id="main-content">
      <RouteStatus
        message="Loading fruit classification, known user data, source fields, and similar fruits."
        title="Loading fruit detail"
        variant="loading"
      />
    </main>
  );
}
