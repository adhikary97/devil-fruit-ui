"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { FruitTypeBadge } from "@/components/explorer/FruitTypeBadge";
import { formatBounty } from "@/lib/explorer";
import {
  buildRelationshipSummary,
  formatClassificationLabel,
  type SimilarFruitRecommendation,
} from "@/lib/fruit-detail";
import { fruitDetailHref } from "@/lib/spoilers";
import type { CharacterSummary, Fruit } from "@/lib/types";

type UserPortrait = {
  imageUrl: string;
  sourceUrl: string;
};

const userPortraits: Record<string, UserPortrait> = {
  chaka: {
    imageUrl: "https://static.wikia.nocookie.net/onepiece/images/7/73/Chaka_Anime_Infobox.png/revision/latest?cb=20240922030609",
    sourceUrl: "https://onepiece.fandom.com/wiki/Chaka",
  },
  "jewelry-bonney": {
    imageUrl: "https://static.wikia.nocookie.net/onepiece/images/6/62/Jewelry_Bonney_Anime_Post_Timeskip_Infobox.png/revision/latest?cb=20230123001318",
    sourceUrl: "https://onepiece.fandom.com/wiki/Jewelry_Bonney",
  },
  "monkey-d-luffy": {
    imageUrl: "https://static.wikia.nocookie.net/onepiece/images/6/6d/Monkey_D._Luffy_Anime_Post_Timeskip_Infobox.png/revision/latest?cb=20240306200817",
    sourceUrl: "https://onepiece.fandom.com/wiki/Monkey_D._Luffy",
  },
  smoker: {
    imageUrl: "https://static.wikia.nocookie.net/onepiece/images/c/c4/Smoker_Anime_Post_Timeskip_Infobox.png/revision/latest?cb=20221101011905",
    sourceUrl: "https://onepiece.fandom.com/wiki/Smoker",
  },
  "trafalgar-d-water-law": {
    imageUrl: "https://static.wikia.nocookie.net/onepiece/images/4/4d/Trafalgar_D._Water_Law_Anime_Post_Timeskip_Infobox.png/revision/latest?cb=20230124163510",
    sourceUrl: "https://onepiece.fandom.com/wiki/Trafalgar_D._Water_Law",
  },
};

const userWikiPageAliases: Record<string, string> = {
  "basil-hawkinse": "Basil Hawkins",
  "charlotte-newshi": "Charlotte Newshi",
  drophy: "Drophy",
  gem: "Gem",
  mikita: "Mikita",
  zala: "Zala",
};

const portraitCache = new Map<string, UserPortrait | null>();

export function FruitDetail({
  fruit,
  similarFruits,
}: {
  fruit: Fruit;
  similarFruits: SimilarFruitRecommendation[];
}) {
  const relationship = buildRelationshipSummary(fruit);

  return (
    <main className="min-h-screen" id="main-content">
      <header className="route-header">
        <div className="mx-auto max-w-[1500px] px-4 py-5 md:px-6">
          <Link className="text-sm font-semibold text-sea underline underline-offset-4" href="/fruits">
            Back to fruit grid
          </Link>
          <p className="tech-eyebrow mt-5">Specimen Record</p>
          <h1 className="mt-2 text-4xl font-black leading-none text-ink md:text-6xl">{fruit.name}</h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-muted">
            Classification, known user context, reveal metadata, and adjacent powers.
          </p>
        </div>
      </header>

      <div className="atlas-shell max-w-[1500px]">
        <div className="grid gap-5">
          <FruitDetailHeader fruit={fruit} />

          <section className="grid gap-5 lg:grid-cols-[1fr_22rem]">
            <AbilityBreakdown fruit={fruit} />
            <div className="grid content-start gap-5">
              <FruitUserCard knownUsers={fruit.users} user={fruit.user} />
              <RelationshipSummaryPanel summary={relationship} />
            </div>
          </section>

          <SimilarFruits recommendations={similarFruits} />
        </div>
      </div>
    </main>
  );
}

export function FruitDetailHeader({ fruit }: { fruit: Fruit }) {
  const imageUrl = resolveFruitImageUrl(fruit);

  return (
    <section className="grid gap-5 lg:grid-cols-[22rem_1fr] lg:items-stretch">
      <div className="specimen-frame relative flex aspect-[4/3] items-center justify-center overflow-hidden lg:aspect-auto">
        {imageUrl ? (
          <Image
            alt={`${fruit.name} fruit image`}
            className="h-full w-full object-contain p-6 drop-shadow-[0_0_28px_rgba(95,199,255,0.24)]"
            fill
            priority
            sizes="(min-width: 1024px) 320px, 90vw"
            src={imageUrl}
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

      <div className="tech-panel flex flex-col justify-between gap-6 p-6">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <FruitTypeBadge type={fruit.normalizedType} />
            <span className="rounded-md border border-white/10 bg-white/[0.08] px-2 py-1 text-xs font-semibold text-neutral-200">
              Canon status: {formatClassificationLabel(fruit.canonStatus)}
            </span>
          </div>
          <p className="mt-4 text-4xl font-bold text-ink md:text-5xl">{fruit.name}</p>
          <p className="mt-2 text-lg text-muted">{fruit.localizedName ?? fruit.romanName}</p>
          <p className="mt-4 max-w-3xl text-base leading-7 text-neutral-300">
            {fruit.description}
          </p>
          <Link
            className="tech-button mt-5 inline-flex px-4 py-2 text-sm font-semibold"
            href={`/compare?fruits=${fruit.id}`}
          >
            Compare this fruit
          </Link>
        </div>

        <dl className="grid gap-3 border-t border-white/10 pt-4 sm:grid-cols-3">
          <HeaderFact label="Known users" value={formatFruitUsers(fruit)} />
          <HeaderFact label="Crew" value={fruit.user?.crew?.name ?? "Unassigned"} />
          <HeaderFact label="Power / rarity" value={formatPowerRarity(fruit)} />
        </dl>
      </div>
    </section>
  );
}

export function AbilityBreakdown({ fruit }: { fruit: Fruit }) {
  return (
    <section aria-labelledby="ability-summary" className="tech-panel p-5">
      <p className="tech-eyebrow">
        Ability Summary
      </p>
      <h2 id="ability-summary" className="mt-2 text-2xl font-bold text-ink">
        Power classification
      </h2>
      <p className="mt-3 text-sm leading-6 text-neutral-300">{fruit.description}</p>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <ListPanel title="Strengths" values={fruit.strengths} emptyLabel="No strengths enriched yet" />
        <ListPanel title="Weaknesses" values={fruit.weaknesses} emptyLabel="No weaknesses enriched yet" />
      </div>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <TokenPanel title="Ability classes" values={fruit.abilityClasses} />
        <TokenPanel title="Combat roles" values={fruit.combatRoles} />
      </div>

      <dl className="mt-5 grid gap-3 border-t border-white/10 pt-4 md:grid-cols-3">
        <HeaderFact label="Awakening status" value={formatClassificationLabel(fruit.awakeningStatus)} />
        <HeaderFact label="Canon status" value={formatClassificationLabel(fruit.canonStatus)} />
        <HeaderFact label="Spoiler level" value={formatClassificationLabel(fruit.spoiler.revealLevel)} />
        <HeaderFact label="First known arc" value={fruit.spoiler.firstKnownArc ?? "Unknown"} />
        <HeaderFact
          label="First chapter"
          value={fruit.spoiler.firstKnownChapter?.toString() ?? "Unknown"}
        />
        <HeaderFact
          label="First episode"
          value={fruit.spoiler.firstKnownEpisode?.toString() ?? "Unknown"}
        />
      </dl>
    </section>
  );
}

export function FruitUserCard({
  knownUsers = [],
  user,
}: {
  knownUsers?: string[];
  user?: CharacterSummary;
}) {
  const knownUserNames = knownUsers.map((name) => name.trim()).filter(Boolean);
  const sourceUserName = knownUserNames[0];
  const portrait = user
    ? userPortraits[user.slug]
    : sourceUserName
      ? userPortraits[slugifyUserName(sourceUserName)]
      : undefined;

  if (!user && knownUserNames.length === 0) {
    return (
      <section aria-labelledby="known-user" className="tech-panel p-5">
        <p className="tech-eyebrow">Known User</p>
        <h2 id="known-user" className="mt-2 text-2xl font-bold text-ink">
          No known current user
        </h2>
        <p className="mt-3 text-sm leading-6 text-neutral-300">
          The cache has no joined character for this fruit yet.
        </p>
      </section>
    );
  }

  if (!user) {
    return (
      <section aria-labelledby="known-user" className="tech-panel overflow-hidden p-0">
        <UserPortraitImage portrait={portrait} userName={sourceUserName} />

        <div className="p-5">
          <p className="tech-eyebrow">Known User</p>
          <h2 id="known-user" className="mt-2 text-2xl font-bold text-ink">
            {knownUserNames.join(", ")}
          </h2>
          <p className="mt-3 text-sm leading-6 text-neutral-300">
            This fruit has a known user in the source data, but the character profile has not been joined
            into the local cache yet.
          </p>
          <dl className="mt-4 grid gap-3 text-sm">
            <HeaderFact label="Profile status" value="Source-only user record" />
            <HeaderFact label="Crew" value="Pending character join" />
          </dl>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby="known-user" className="tech-panel overflow-hidden p-0">
      <UserPortraitImage portrait={portrait} userName={user.name} />

      <div className="p-5">
        <p className="tech-eyebrow">Known User</p>
        <h2 id="known-user" className="mt-2 text-2xl font-bold text-ink">
          {user.name}
        </h2>
        <dl className="mt-4 grid gap-3 text-sm">
          <HeaderFact label="Crew" value={user.crew?.name ?? "Unassigned"} />
          <HeaderFact label="Job / role" value={user.job ?? "Unknown"} />
          <HeaderFact label="Bounty" value={formatBounty(user.bountyNumber)} />
          <HeaderFact label="Status" value={user.status ?? "Unknown"} />
        </dl>
        <p className="mt-4 rounded-md border border-white/10 bg-white/[0.06] px-3 py-2 text-sm font-medium text-neutral-300">
          Character profile target: {`/characters/${user.slug}`}
        </p>
      </div>
    </section>
  );
}

function UserPortraitImage({
  portrait,
  userName,
}: {
  portrait?: UserPortrait;
  userName?: string;
}) {
  const [resolvedPortrait, setResolvedPortrait] = useState<UserPortrait | null>(portrait ?? null);

  useEffect(() => {
    let cancelled = false;

    if (portrait) {
      setResolvedPortrait(portrait);
      return;
    }

    if (!userName) {
      setResolvedPortrait(null);
      return;
    }

    const userKey = slugifyUserName(userName);
    const cachedPortrait = portraitCache.get(userKey);
    if (cachedPortrait !== undefined) {
      setResolvedPortrait(cachedPortrait);
      return;
    }

    setResolvedPortrait(null);

    void resolveWikiPortrait(userName)
      .then((wikiPortrait) => {
        portraitCache.set(userKey, wikiPortrait);
        if (!cancelled) {
          setResolvedPortrait(wikiPortrait);
        }
      })
      .catch(() => {
        portraitCache.set(userKey, null);
        if (!cancelled) {
          setResolvedPortrait(null);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [portrait, userName]);

  if (!userName) {
    return null;
  }

  if (!resolvedPortrait) {
    return (
      <div
        aria-label={`${userName} portrait loading from One Piece Wiki`}
        className="specimen-frame flex aspect-[4/5] items-center justify-center border-0 border-b border-white/10 px-6 text-center text-sm font-semibold text-muted"
        role="img"
      >
        Loading One Piece Wiki portrait
      </div>
    );
  }

  return (
    <div className="specimen-frame relative aspect-[4/5] border-0 border-b border-white/10">
      <Image
        alt={`${userName} portrait from One Piece Wiki`}
        className="object-cover object-top transition duration-300 hover:scale-[1.02]"
        fill
        loading="lazy"
        referrerPolicy="no-referrer"
        sizes="(min-width: 1024px) 22rem, 90vw"
        src={resolvedPortrait.imageUrl}
        unoptimized
      />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4">
        <a
          className="text-xs font-bold uppercase tracking-wide text-sea underline decoration-sea/40 underline-offset-4"
          href={resolvedPortrait.sourceUrl}
          rel="noreferrer"
          target="_blank"
        >
          One Piece Wiki portrait
        </a>
      </div>
    </div>
  );
}

export function RelationshipSummaryPanel({
  summary,
}: {
  summary: ReturnType<typeof buildRelationshipSummary>;
}) {
  return (
    <section
      aria-labelledby="relationship-summary"
      className="tech-panel p-5"
    >
      <p className="tech-eyebrow">
        Relationship Summary
      </p>
      <h2 id="relationship-summary" className="mt-2 text-2xl font-bold text-ink">
        Graph-ready links
      </h2>
      <dl className="mt-4 grid gap-3 text-sm">
        <HeaderFact label="Type node" value={summary.type} />
        <HeaderFact label="User node" value={summary.user} />
        <HeaderFact label="Crew node" value={summary.crew} />
        <HeaderFact label="Similar fruit links" value={summary.similarCount.toString()} />
      </dl>
      {summary.abilityClasses.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {summary.abilityClasses.map((abilityClass) => (
            <span
              className="rounded-md border border-white/10 bg-white/[0.08] px-2 py-1 text-xs font-semibold text-neutral-200"
              key={abilityClass}
            >
              {abilityClass}
            </span>
          ))}
        </div>
      ) : null}
    </section>
  );
}

export function SimilarFruits({
  recommendations,
}: {
  recommendations: SimilarFruitRecommendation[];
}) {
  return (
    <section aria-labelledby="similar-fruits" className="tech-panel p-5">
      <p className="tech-eyebrow">
        Similar Fruits
      </p>
      <h2 id="similar-fruits" className="mt-2 text-2xl font-bold text-ink">
        Recommendations
      </h2>
      {recommendations.length > 0 ? (
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {recommendations.map(({ fruit, score, reasons }) => (
            <article className="rounded-lg border border-white/10 bg-white/[0.045] p-4 transition hover:border-sea/40 hover:bg-sea/[0.06]" key={fruit.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold text-ink">
                    <SimilarFruitName fruit={fruit} />
                  </h3>
                  <p className="mt-1 text-sm text-muted">{fruit.localizedName ?? fruit.romanName}</p>
                </div>
                <span className="rounded-md border border-sea/20 bg-sea/10 px-2 py-1 text-xs font-semibold text-neutral-200">
                  Score {score}
                </span>
              </div>
              <ul className="mt-3 grid gap-2 text-sm leading-6 text-neutral-300">
                {reasons.map((reason) => (
                  <li key={reason}>{reason}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-sm leading-6 text-neutral-300">
          No similar fruit recommendations are available in the current cache.
        </p>
      )}
    </section>
  );
}

function SimilarFruitName({ fruit }: { fruit: Fruit }) {
  const href = fruitDetailHref(fruit);

  if (!href) {
    return <span>{fruit.name}</span>;
  }

  return (
    <Link className="underline decoration-white/30 underline-offset-4 hover:text-sea" href={href}>
      {fruit.name}
    </Link>
  );
}

function HeaderFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</dt>
      <dd className="mt-1 font-semibold text-ink">{value}</dd>
    </div>
  );
}

function ListPanel({
  title,
  values,
  emptyLabel,
}: {
  title: string;
  values: string[];
  emptyLabel: string;
}) {
  return (
    <div>
      <h3 className="font-semibold text-ink">{title}</h3>
      {values.length > 0 ? (
        <ul className="mt-2 grid gap-2 text-sm leading-6 text-neutral-300">
          {values.map((value) => (
            <li key={value}>{value}</li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-muted">{emptyLabel}</p>
      )}
    </div>
  );
}

function TokenPanel({ title, values }: { title: string; values: string[] }) {
  return (
    <div>
      <h3 className="font-semibold text-ink">{title}</h3>
      {values.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-2">
          {values.map((value) => (
            <span
              className="rounded-md border border-white/10 bg-white/[0.08] px-2 py-1 text-xs font-semibold text-neutral-200"
              key={value}
            >
              {formatClassificationLabel(value)}
            </span>
          ))}
        </div>
      ) : (
        <p className="mt-2 text-sm text-muted">No classification enriched yet</p>
      )}
    </div>
  );
}

function resolveFruitImageUrl(fruit: Fruit): string | undefined {
  return [fruit.imageUrl, fruit.technicalImageUrl].find(
    (url): url is string => typeof url === "string" && url.trim().length > 0,
  )?.trim();
}

async function resolveWikiPortrait(userName: string): Promise<UserPortrait | null> {
  const pageTitle = wikiPageTitleForUser(userName);
  const directPortrait = await fetchWikiPagePortrait(pageTitle);
  if (directPortrait) {
    return directPortrait;
  }

  const searchTitle = await searchWikiPageTitle(userName);
  return searchTitle ? fetchWikiPagePortrait(searchTitle) : null;
}

async function fetchWikiPagePortrait(pageTitle: string): Promise<UserPortrait | null> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    origin: "*",
    redirects: "1",
    prop: "pageimages",
    piprop: "thumbnail|original",
    pithumbsize: "900",
    titles: pageTitle,
  });
  const response = await fetch(`https://onepiece.fandom.com/api.php?${params.toString()}`);
  if (!response.ok) {
    return null;
  }

  const data = await response.json() as WikiPageImageResponse;
  const page = Object.values(data.query?.pages ?? {})[0];
  const source = page?.original?.source ?? page?.thumbnail?.source;
  if (!page || "missing" in page || !source) {
    return null;
  }

  return {
    imageUrl: source,
    sourceUrl: `https://onepiece.fandom.com/wiki/${encodeURIComponent(page.title.replaceAll(" ", "_"))}`,
  };
}

async function searchWikiPageTitle(userName: string): Promise<string | null> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    list: "search",
    origin: "*",
    srlimit: "1",
    srsearch: userName,
  });
  const response = await fetch(`https://onepiece.fandom.com/api.php?${params.toString()}`);
  if (!response.ok) {
    return null;
  }

  const data = await response.json() as WikiSearchResponse;
  return data.query?.search?.[0]?.title ?? null;
}

function wikiPageTitleForUser(name: string): string {
  const trimmedName = name.trim();
  return userWikiPageAliases[slugifyUserName(trimmedName)] ?? trimmedName;
}

function slugifyUserName(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function formatFruitUsers(fruit: Fruit): string {
  return fruit.users.length > 0
    ? fruit.users.join(", ")
    : fruit.user?.name ?? "No known current user";
}

function formatPowerRarity(fruit: Fruit): string {
  if (typeof fruit.sourcePower === "number" || typeof fruit.sourceRarity === "number") {
    return `Power ${fruit.sourcePower ?? "?"} / Rarity ${fruit.sourceRarity ?? "?"}`;
  }

  return fruit.rawType || "Unknown";
}

type WikiPageImageResponse = {
  query?: {
    pages?: Record<string, {
      missing?: "";
      title: string;
      thumbnail?: { source?: string };
      original?: { source?: string };
    }>;
  };
};

type WikiSearchResponse = {
  query?: {
    search?: Array<{ title: string }>;
  };
};
