import type { Fruit } from "@/lib/types";

const hiddenFruitSlugPrefix = "spoiler-hidden-fruit";

export function fruitDetailHref(fruit: Fruit): string | null {
  return isSpoilerSafePlaceholderSlug(fruit.slug) ? null : `/fruits/${fruit.slug}`;
}

export function isSpoilerSafePlaceholderSlug(slug: string): boolean {
  return slug.startsWith(`${hiddenFruitSlugPrefix}-`);
}

export function fruitIdFromSafeSpoilerSlug(slug: string): number | null {
  if (!isSpoilerSafePlaceholderSlug(slug)) {
    return null;
  }

  const id = Number(slug.slice(`${hiddenFruitSlugPrefix}-`.length));
  return Number.isSafeInteger(id) ? id : null;
}
