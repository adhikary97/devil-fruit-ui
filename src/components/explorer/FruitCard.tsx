import Image from "next/image";
import Link from "next/link";
import type { Fruit } from "@/lib/types";
import { formatBounty, formatTag } from "@/lib/explorer";
import { fruitDetailHref, isSpoilerSafePlaceholderSlug } from "@/lib/spoilers";
import { FruitTypeBadge } from "./FruitTypeBadge";

export function FruitCard({ fruit, featured = false }: { fruit: Fruit; featured?: boolean }) {
  const visibleTags = fruit.tags.slice(0, featured ? 4 : 3);
  const fruitImageUrl = resolveFruitImageUrl(fruit);
  const detailHref = fruitDetailHref(fruit);

  return (
    <article
      className="tech-panel group flex h-full flex-col justify-between overflow-hidden p-0 transition duration-200 hover:-translate-y-1 hover:border-sea/45"
      data-fruit-card={isSpoilerSafePlaceholderSlug(fruit.slug) ? `hidden-fruit-${fruit.id}` : fruit.slug}
    >
      <div>
        <div className="specimen-frame relative flex aspect-[4/3] items-center justify-center border-0 border-b border-white/10">
          {fruitImageUrl ? (
            <Image
              alt={`${fruit.name} fruit image`}
              className="h-full w-full object-contain p-5 drop-shadow-[0_0_22px_rgba(95,199,255,0.2)] transition duration-300 group-hover:scale-105"
              fill
              loading="lazy"
              sizes="(min-width: 1280px) 360px, (min-width: 640px) 45vw, 90vw"
              src={fruitImageUrl}
              unoptimized
            />
          ) : (
            <div
              aria-label={`No fruit image available for ${fruit.name}`}
              className="flex h-full w-full items-center justify-center px-4 text-center text-sm font-semibold text-muted"
              role="img"
            >
              Image unavailable
            </div>
          )}
        </div>

        <div className="flex items-start justify-between gap-3 p-4 pb-0">
          <div className="min-w-0">
            <h3 className="text-base font-bold leading-6 text-ink">
              {detailHref ? (
                <Link className="underline decoration-white/30 underline-offset-4 transition hover:text-sea" href={detailHref}>
                  {fruit.name}
                </Link>
              ) : (
                <span>{fruit.name}</span>
              )}
            </h3>
            <p className="mt-1 text-sm text-muted">
              {fruit.localizedName && fruit.localizedName !== fruit.name
                ? fruit.localizedName
                : fruit.romanName}
            </p>
          </div>
          <FruitTypeBadge type={fruit.normalizedType} />
        </div>

        <p className="mt-3 line-clamp-3 px-4 text-sm leading-6 text-neutral-300">
          {fruit.description}
        </p>

        {visibleTags.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-1.5 px-4">
            {visibleTags.map((tag) => (
              <span
                className="rounded-md border border-white/10 bg-white/[0.08] px-2 py-1 text-xs font-medium text-neutral-200"
                key={tag}
              >
                {formatTag(tag)}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <dl className="mx-4 mt-4 grid gap-2 border-t border-white/10 pt-3 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-muted">Known users</dt>
          <dd className="text-right font-medium text-neutral-100">
            {formatUsers(fruit)}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted">Crew</dt>
          <dd className="text-right font-medium text-neutral-100">
            {fruit.user?.crew?.name ?? "Unassigned"}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-muted">Power / rarity</dt>
          <dd className="text-right font-medium text-neutral-100">
            {formatPowerRarity(fruit)}
          </dd>
        </div>
      </dl>

      {detailHref ? (
        <Link
          className="tech-button m-4 mt-4 px-3 py-2 text-center text-sm font-semibold underline decoration-white/25 underline-offset-4"
          href={`/compare?fruits=${fruit.id}`}
        >
          Compare this fruit
        </Link>
      ) : (
        <span className="m-4 mt-4 rounded-md border border-white/10 bg-white/5 px-3 py-2 text-center text-sm font-semibold text-muted">
          Hidden from comparison shortcuts
        </span>
      )}
    </article>
  );
}

function formatUsers(fruit: Fruit): string {
  return fruit.users.length > 0
    ? fruit.users.slice(0, 2).join(", ")
    : fruit.user?.name ?? "No known current user";
}

function formatPowerRarity(fruit: Fruit): string {
  if (typeof fruit.sourcePower === "number" || typeof fruit.sourceRarity === "number") {
    return `P${fruit.sourcePower ?? "?"} / R${fruit.sourceRarity ?? "?"}`;
  }

  return formatBounty(fruit.user?.bountyNumber);
}

function resolveFruitImageUrl(fruit: Fruit): string | undefined {
  return [fruit.imageUrl, fruit.technicalImageUrl].find(
    (url): url is string => typeof url === "string" && url.trim().length > 0,
  )?.trim();
}
