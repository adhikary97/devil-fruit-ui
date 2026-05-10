"use client";

import { useRouter } from "next/navigation";

export function RandomFruitAction({
  fruits,
}: {
  fruits: Array<{ name: string; slug: string }>;
}) {
  const router = useRouter();

  return (
    <button
      className="inline-flex h-10 items-center justify-center rounded-md bg-ink px-4 text-sm font-semibold text-white transition hover:bg-neutral-700"
      onClick={() => {
        const fruit = fruits[Math.floor(Math.random() * fruits.length)];
        if (fruit) {
          router.push(`/fruits?query=${encodeURIComponent(fruit.name)}`);
        }
      }}
      type="button"
    >
      Random fruit
    </button>
  );
}
