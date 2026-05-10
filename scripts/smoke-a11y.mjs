import { accessibilityRoutes, fetchText, withStartedApp } from "./smoke-server.mjs";

await withStartedApp(async (baseUrl) => {
  for (const path of accessibilityRoutes) {
    const { response, text } = await fetchText(baseUrl, path);
    assert(response.ok, `${path} returned ${response.status}.`);
    assert(!hasServerError(text), `${path} rendered a server/client error marker.`);
    assert(text.includes('<html lang="en"'), `${path} is missing html lang="en".`);
    assert(text.includes('href="#main-content"'), `${path} is missing the skip link target.`);
    assert(/<main\b[^>]*id="main-content"/.test(text), `${path} is missing main#main-content.`);
    assert(/<h1\b/i.test(text), `${path} is missing an h1.`);
    assert(hasAccessibleInteractiveControls(text), `${path} has an unlabeled form or button control.`);
  }
});

console.log(`Accessibility smoke checks passed for ${accessibilityRoutes.length} built routes.`);

function hasServerError(text) {
  return text.includes("Internal Server Error") || text.includes("Application error") || text.includes("URIError");
}

function hasAccessibleInteractiveControls(text) {
  const controls = [...text.matchAll(/<(button|input|select|textarea)\b[^>]*>/gi)];

  return controls.every((match) => {
    const tag = match[0];
    if (/\b(type|aria-hidden)="hidden"/i.test(tag)) {
      return true;
    }

    return (
      /\baria-label=/.test(tag) ||
      /\baria-labelledby=/.test(tag) ||
      /\bid=/.test(tag) ||
      /<button\b/i.test(tag) ||
      hasWrappingLabel(text, match.index ?? 0)
    );
  });
}

function hasWrappingLabel(text, controlIndex) {
  const before = text.slice(Math.max(0, controlIndex - 500), controlIndex);
  const lastOpenLabel = before.lastIndexOf("<label");
  const lastCloseLabel = before.lastIndexOf("</label>");

  return lastOpenLabel > lastCloseLabel;
}

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}
