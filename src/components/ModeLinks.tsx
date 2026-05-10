import Link from "next/link";

const modes = [
  {
    href: "/fruits",
    label: "Explorer",
    detail: "Browse and filter the fixture fruit catalog.",
  },
  {
    href: "/graph",
    label: "Fruit Galaxy",
    detail: "Inspect fruit, user, crew, and type relationships.",
  },
  {
    href: "/compare",
    label: "Compare",
    detail: "Prepare two-to-four fruit power comparisons.",
  },
];

export function ModeLinks() {
  return (
    <nav aria-label="Primary app modes" className="grid gap-3 md:grid-cols-3">
      {modes.map((mode) => (
        <Link
          className="rounded-lg border border-neutral-300 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-neutral-900 hover:shadow-md"
          href={mode.href}
          key={mode.href}
        >
          <span className="block text-sm font-semibold uppercase tracking-wide text-neutral-500">
            {mode.label}
          </span>
          <span className="mt-2 block text-sm text-neutral-700">
            {mode.detail}
          </span>
        </Link>
      ))}
    </nav>
  );
}
