import { fetchText, smokeRoutes, withStartedApp } from "./smoke-server.mjs";

await withStartedApp(async (baseUrl) => {
  for (const route of smokeRoutes) {
    const { response, text } = await fetchText(baseUrl, route.path);
    assertStatus(route.path, response.status, route.statuses ?? [route.status]);

    for (const expected of route.includes ?? []) {
      assertIncludes(route.path, text, expected);
    }

    if (route.includesAny) {
      assertIncludesAny(route.path, text, route.includesAny);
    }

    for (const unexpected of route.excludes ?? []) {
      assertExcludes(route.path, text, unexpected);
    }
  }
});

console.log(`E2E smoke checks passed for ${smokeRoutes.length} built routes.`);

function assertStatus(path, actual, expectedStatuses) {
  if (!expectedStatuses.includes(actual)) {
    throw new Error(`${path} returned ${actual}; expected one of ${expectedStatuses.join(", ")}.`);
  }
}

function assertIncludes(path, text, expected) {
  if (!text.includes(expected)) {
    throw new Error(`${path} did not include expected text: ${expected}`);
  }
}

function assertIncludesAny(path, text, expectedOptions) {
  if (!expectedOptions.some((expected) => text.includes(expected))) {
    throw new Error(`${path} did not include any expected text: ${expectedOptions.join(", ")}`);
  }
}

function assertExcludes(path, text, unexpected) {
  if (text.includes(unexpected)) {
    throw new Error(`${path} included unexpected text: ${unexpected}`);
  }
}
