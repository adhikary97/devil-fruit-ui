import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { buildNormalizedCache } from "../src/lib/data/pipeline";
import type {
  ApiCharacter,
  ApiCrew,
  ApiFruit,
  CacheSource,
  FixtureCharacter,
  FixtureCrew,
  FixtureFruit,
  FruitEnrichmentMap,
  NormalizedCache,
  TableFruitCatalog,
  TableFruitRecord,
} from "../src/lib/types";

const root = process.cwd();

async function main() {
  const enrichment = await readOptionalJson<FruitEnrichmentMap>(
    join(root, "data/enrichment/fruits.json"),
    {},
  );

  const apiInput = await readCatalogInput().catch(async (error: unknown) => {
    console.warn(`Table catalog unavailable; refreshing cache from fixtures. ${formatError(error)}`);
    return readFixtureInput();
  });

  const cache = buildNormalizedCache({
    ...apiInput,
    enrichment,
  });

  await writeCache(cache);
  console.log(
    `Wrote data/cache from ${cache.metadata.source}: ${cache.metadata.fruitCount} fruits, ${cache.metadata.characterCount} characters, ${cache.metadata.crewCount} crews.`,
  );
}

async function readCatalogInput(): Promise<{
  fruits: ApiFruit[];
  characters: ApiCharacter[];
  source: CacheSource;
}> {
  const [catalog, characters, crews] = await Promise.all([
    readJson<TableFruitCatalog>(join(root, "data/catalog/devil-fruits-table.json")),
    readJson<FixtureCharacter[]>(join(root, "data/fixtures/characters.json")),
    readJson<FixtureCrew[]>(join(root, "data/fixtures/crews.json")),
  ]);

  if (!Array.isArray(catalog.records) || catalog.records.length === 0) {
    throw new Error("data/catalog/devil-fruits-table.json has no records");
  }

  const importedFruits = catalog.records
    .map(tableFruitToApiFruit)
    .sort((left, right) => left.id - right.id);
  const fruitBySlug = new Map(
    importedFruits.map((fruit) => [slugifySourceId(fruit.roman_name || fruit.name), fruit]),
  );
  const crewById = new Map(crews.map((crew) => [crew.id, crew]));

  return {
    fruits: importedFruits,
    characters: characters.map((character) =>
      fixtureCharacterToApiCharacterBySlug(character, fruitBySlug, crewById),
    ),
    source: "catalog",
  };
}

function tableFruitToApiFruit(fruit: TableFruitRecord, index: number): ApiFruit {
  const sourceType = fruit.sourceType || fruit.type;
  const description = fruit.description || fruit.abilitySummary || "";

  return {
    id: index + 1,
    name: fruit.name,
    roman_name: fruit.id,
    localizedName: fruit.localizedName,
    type: sourceType,
    zoanSubtype: fruit.zoanSubtype ?? null,
    description,
    filename: fruit.imageUrl ?? "",
    technicalFile: "",
    imageSourceUrl: fruit.imageSourceUrl,
    imageCredit: fruit.imageCredit,
    imageLicenseNote: fruit.imageLicenseNote,
    users: fruit.users ?? [],
    awakeningStatus: fruit.awakeningStatus,
    canonStatus: fruit.canonStatus,
    firstAppearance: fruit.firstAppearance,
    previousUser: fruit.previousUser,
    sourcePower: fruit.sourcePower,
    sourceRarity: fruit.sourceRarity,
    sourceFruitId: fruit.sourceFruitId,
    sourceListUrl: fruit.sourceListUrl,
  };
}

async function readFixtureInput(): Promise<{
  fruits: ApiFruit[];
  characters: ApiCharacter[];
  source: CacheSource;
}> {
  const [fruits, characters, crews] = await Promise.all([
    readJson<FixtureFruit[]>(join(root, "data/fixtures/fruits.json")),
    readJson<FixtureCharacter[]>(join(root, "data/fixtures/characters.json")),
    readJson<FixtureCrew[]>(join(root, "data/fixtures/crews.json")),
  ]);

  const fruitById = new Map(fruits.map((fruit) => [fruit.id, fruit]));
  const crewById = new Map(crews.map((crew) => [crew.id, crew]));

  return {
    fruits: fruits.map(fixtureFruitToApiFruit),
    characters: characters.map((character) =>
      fixtureCharacterToApiCharacter(character, fruitById, crewById),
    ),
    source: "fixtures",
  };
}

function fixtureFruitToApiFruit(fruit: FixtureFruit): ApiFruit {
  return {
    id: fruit.id,
    name: fruit.name,
    roman_name: fruit.romanName,
    type: fruit.rawType,
    description: fruit.description,
    filename: fruit.imageUrl ?? "",
    technicalFile: fruit.technicalImageUrl ?? "",
  };
}

function fixtureCharacterToApiCharacter(
  character: FixtureCharacter,
  fruitById: Map<number, FixtureFruit>,
  crewById: Map<number, FixtureCrew>,
): ApiCharacter {
  const crew = character.crewId ? crewById.get(character.crewId) : undefined;
  const fruit = character.fruitId ? fruitById.get(character.fruitId) : undefined;

  return {
    id: character.id,
    name: character.name,
    job: character.job ?? "",
    size: "",
    birthday: "",
    age: "",
    bounty: character.bounty ?? "",
    status: character.status ?? "",
    crew: crew ? fixtureCrewToApiCrew(crew) : null,
    fruit: fruit ? fixtureFruitToApiFruit(fruit) : null,
  };
}

function fixtureCharacterToApiCharacterBySlug(
  character: FixtureCharacter,
  fruitBySlug: Map<string, ApiFruit>,
  crewById: Map<number, FixtureCrew>,
): ApiCharacter {
  const crew = character.crewId ? crewById.get(character.crewId) : undefined;
  const fruit = character.fruitId ? fruitBySlug.get(legacyFixtureFruitSlug(character.fruitId)) : undefined;

  return {
    id: character.id,
    name: character.name,
    job: character.job ?? "",
    size: "",
    birthday: "",
    age: "",
    bounty: character.bounty ?? "",
    status: character.status ?? "",
    crew: crew ? fixtureCrewToApiCrew(crew) : null,
    fruit: fruit ?? null,
  };
}

function legacyFixtureFruitSlug(fruitId: number): string {
  const legacyFruitSlugs: Record<number, string> = {
    1: "op-op-fruit",
    2: "moku-moku-no-mi",
    3: "hito-hito-no-mi-model-nika",
    4: "inu-inu-no-mi-model-jackal",
    5: "time-time-fruit",
  };

  return legacyFruitSlugs[fruitId] ?? String(fruitId);
}

function fixtureCrewToApiCrew(crew: FixtureCrew): ApiCrew {
  return {
    id: crew.id,
    name: crew.name,
    description: crew.description ?? "",
    status: crew.status ?? "",
    number: crew.number ?? "",
    roman_name: crew.romanName ?? "",
    total_prime: crew.totalPrime ?? "",
    is_yonko: crew.isYonko ? "true" : "false",
  };
}

function slugifySourceId(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function writeCache(cache: NormalizedCache) {
  const cacheDir = join(root, "data/cache");
  await mkdir(cacheDir, { recursive: true });

  await Promise.all([
    writeJson(join(cacheDir, "fruits.json"), cache.fruits),
    writeJson(join(cacheDir, "characters.json"), cache.characters),
    writeJson(join(cacheDir, "crews.json"), cache.crews),
    writeJson(join(cacheDir, "graph.json"), cache.graph),
    writeJson(join(cacheDir, "metadata.json"), cache.metadata),
  ]);
}

async function readOptionalJson<T>(path: string, fallback: T): Promise<T> {
  try {
    return await readJson<T>(path);
  } catch (error) {
    if (isNodeError(error) && error.code === "ENOENT") {
      return fallback;
    }

    throw error;
  }
}

async function readJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(path, "utf8")) as T;
}

async function writeJson(path: string, value: unknown) {
  await writeFile(path, `${JSON.stringify(value, null, 2)}\n`, "utf8");
}

function formatError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function isNodeError(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}

main().catch((error: unknown) => {
  console.error(formatError(error));
  process.exitCode = 1;
});
