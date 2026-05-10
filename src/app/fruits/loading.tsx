import { RouteStatus } from "@/components/RouteStatus";

export default function FruitsLoading() {
  return (
    <main className="mx-auto flex min-h-screen max-w-7xl px-5 py-6 md:px-8" id="main-content">
      <RouteStatus
        message="Loading searchable fruit cards and filter facets."
        title="Loading Fruit Grid"
        variant="loading"
      />
    </main>
  );
}
