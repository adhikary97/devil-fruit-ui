import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import charactersFixture from "../../../data/fixtures/characters.json";
import crewsFixture from "../../../data/fixtures/crews.json";
import fruitsFixture from "../../../data/fixtures/fruits.json";
import type {
  CachedCharacter,
  CharacterSummary,
  CrewSummary,
  FixtureCharacter,
  FixtureCrew,
  FixtureFruit,
  Fruit,
  FruitType,
} from "@/lib/types";

const fruitTypeOrder: FruitType[] = [
  "Paramecia",
  "Zoan",
  "Ancient Zoan",
  "Mythical Zoan",
  "Artificial Zoan",
  "Logia",
  "Unknown",
];

const crews = crewsFixture as FixtureCrew[];
const characters = charactersFixture as FixtureCharacter[];
const fruits = fruitsFixture as FixtureFruit[];
const cacheDirectory = join(process.cwd(), "data/cache");

export function getFixtureCrews(): CrewSummary[] {
  return crews.map(({ id, slug, name, romanName, status, isYonko }) => ({
    id,
    slug,
    name,
    romanName,
    status,
    isYonko,
  }));
}

export function getFixtureCharacters(): CharacterSummary[] {
  const crewById = new Map(getFixtureCrews().map((crew) => [crew.id, crew]));

  return characters.map((character) => ({
    id: character.id,
    slug: character.slug,
    name: character.name,
    job: character.job,
    bounty: character.bounty,
    bountyNumber: character.bountyNumber,
    status: character.status,
    crew: character.crewId ? crewById.get(character.crewId) : undefined,
  }));
}

export function getFixtureFruits(): Fruit[] {
  const characterById = new Map(
    getFixtureCharacters().map((character) => [character.id, character]),
  );

  return fruits.map(({ userId, ...fruit }) => {
    const user = userId ? characterById.get(userId) : undefined;
    return {
      ...fruit,
      users: fruit.users ?? (user ? [user.name] : []),
      user,
    };
  });
}

export function getFixtureStats() {
  const fixtureFruits = getFixtureFruits();
  return buildStats(fixtureFruits);
}

export function getCrews(): CrewSummary[] {
  return readCacheArray<CrewSummary>("crews.json") ?? getFixtureCrews();
}

export function getCharacters(): CachedCharacter[] {
  return readCacheArray<CachedCharacter>("characters.json") ?? getFixtureCharacters();
}

export function getFruits(): Fruit[] {
  return readCacheArray<Fruit>("fruits.json") ?? getFixtureFruits();
}

export function getStats() {
  return buildStats(getFruits());
}

function buildStats(fixtureFruits: Fruit[]) {
  const typeCounts = fruitTypeOrder.map((type) => ({
    type,
    count: fixtureFruits.filter((fruit) => fruit.normalizedType === type).length,
  }));

  return {
    totalFruits: fixtureFruits.length,
    knownUsers: fixtureFruits.filter((fruit) => fruit.user || fruit.users.length > 0).length,
    missingUsers: fixtureFruits.filter((fruit) => !fruit.user && fruit.users.length === 0).length,
    typeCounts,
  };
}

function readCacheArray<T>(filename: string): T[] | null {
  const path = join(cacheDirectory, filename);
  if (!existsSync(path)) {
    return null;
  }

  try {
    const parsed = JSON.parse(readFileSync(path, "utf8")) as unknown;
    return Array.isArray(parsed) ? (parsed as T[]) : null;
  } catch {
    return null;
  }
}
