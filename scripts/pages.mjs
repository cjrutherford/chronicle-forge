import assert from "node:assert/strict";
import { cp, readFile, rm, stat, writeFile } from "node:fs/promises";
import { parseHTML } from "linkedom";
import { runInNewContext } from "node:vm";

const site = "dist/pages";
await rm(site, { recursive: true, force: true });
await cp("apps/pages", site, { recursive: true });
await cp("apps/player/art/party.webp", site + "/party.webp");
for (const file of ["Chronicle.zip", "campaign.json", "LICENSE.txt"])
  await cp("dist/release/" + file, site + "/" + file);

for (const app of ["forge", "player", "salt-road"]) {
  const path = site + "/" + app + "/index.html";
  await cp("dist/" + app + "/index.html", path);
  const page = await readFile(path, "utf8");
  assert(page.startsWith('<!doctype html><html lang="en"><head>'));
  // Only mark the hosted document. Standalone exports retain normal hosting behavior.
  await writeFile(
    path,
    page.replace(
      "<head>",
      '<head><meta name="chronicle-static" content="true">',
    ),
  );
}

const { document } = parseHTML(await readFile(site + "/index.html", "utf8"));
const base = new URL("https://example.org/chronicle-forge/");
for (const element of document.querySelectorAll("[href],[src]")) {
  const href = element.getAttribute("href") ?? element.getAttribute("src");
  const url = new URL(href, base);
  if (url.origin !== base.origin) continue;
  assert(url.pathname.startsWith(base.pathname), href);
  if (url.hash) assert(document.getElementById(url.hash.slice(1)), href);
  const file =
    url.pathname.slice(base.pathname.length) +
    (url.pathname.endsWith("/") ? "index.html" : "");
  assert((await stat(site + "/" + file)).isFile(), href);
}
for (const app of ["forge", "player"])
  assert(document.querySelector('.hero a[href="./' + app + '/"]'));
runInNewContext(await readFile(site + "/site.js", "utf8"), { document });
const tile = document.querySelector(".grid .water");
tile.click();
assert.equal(tile.className, "bridge");
document.querySelector('[data-paint="grass"]').click();
tile.click();
assert.equal(tile.className, "grass");
document.querySelector("#reset").click();
assert.equal(tile.className, "water");
console.log("Pages entry points, links and terrain sampler verified.");
