import type { FruitType } from "@/lib/types";

const badgeClasses: Record<FruitType, string> = {
  Paramecia: "border-[#ffbd5a]/60 bg-[#ffbd5a]/12 text-[#ffd28a]",
  Zoan: "border-[#4fd489]/60 bg-[#4fd489]/12 text-[#83efb0]",
  "Ancient Zoan": "border-[#ff795c]/60 bg-[#ff795c]/12 text-[#ffab99]",
  "Mythical Zoan": "border-[#ca8dff]/60 bg-[#ca8dff]/12 text-[#dfbdff]",
  "Artificial Zoan": "border-lime-300/60 bg-lime-300/10 text-lime-100",
  Logia: "border-[#5fc7ff]/60 bg-[#5fc7ff]/12 text-[#9ddcff]",
  Unknown: "border-white/20 bg-white/10 text-neutral-200",
};

export function FruitTypeBadge({ type }: { type: FruitType }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-1 text-xs font-semibold ${badgeClasses[type]}`}
    >
      {type}
    </span>
  );
}
