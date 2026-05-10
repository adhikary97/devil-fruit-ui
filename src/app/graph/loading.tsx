import { RouteStatus } from "@/components/RouteStatus";

export default function GraphLoading() {
  return (
    <main className="mx-auto flex min-h-screen max-w-[96rem] px-5 py-6 md:px-8" id="main-content">
      <RouteStatus
        message="Building Fruit Galaxy nodes and relationship edges from cache-backed fruit, user, crew, type, and ability data."
        title="Loading Fruit Galaxy"
        variant="loading"
      />
    </main>
  );
}
