import Link from "next/link";

export default function FruitNotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-5 py-10 md:px-8" id="main-content">
      <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">
        Fruit Detail
      </p>
      <h1 className="mt-3 text-4xl font-bold text-ink">Fruit not found</h1>
      <p className="mt-4 text-base leading-7 text-neutral-700">
        This slug is not available in the current cache or fixture data.
      </p>
      <Link
        className="mt-6 inline-flex h-10 w-fit items-center rounded-md border border-neutral-300 bg-white px-4 text-sm font-semibold text-ink transition hover:border-ink"
        href="/fruits"
      >
        Back to fruit grid
      </Link>
    </main>
  );
}
