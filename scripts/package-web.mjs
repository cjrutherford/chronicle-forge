import assert from "node:assert/strict";
import { readFile, copyFile, mkdir, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
const cwd = "dist/release";
await mkdir(cwd, { recursive: true });
for (const [src, name] of [
  ["dist/player/index.html", "Inheritance-of-Stars.html"],
  ["dist/forge/index.html", "Chronicle-Forge.html"],
  ["games/inheritance-of-stars/campaign.json", "campaign.json"],
  ["dist/salt-road/index.html", "The-Salt-Road.html"],
  ["games/salt-road/campaign.json", "salt-road.json"],
  ["LICENSE", "LICENSE.txt"],
  ["docs/provenance.md", "Provenance.md"],
  ["CONTRIBUTING.md", "Contributing.md"],
  ["docs/quickstart.md", "Start-here.md"],
  ["docs/multiplayer.md", "Multiplayer.md"],
])
  await copyFile(src, cwd + "/" + name);
for (const [game, data] of [
  ["Inheritance-of-Stars.html", "campaign.json"],
  ["The-Salt-Road.html", "salt-road.json"],
]) {
  const page = await readFile(cwd + "/" + game, "utf8");
  assert.ok(
    page.includes("Chronicle Forge contributors") &&
      page.includes("Third-party notices"),
  );
  assert.ok(!page.includes("#art-"));
  const embedded = page.split('id="data">')[1].split("</script>")[0];
  assert.deepEqual(
    JSON.parse(embedded),
    JSON.parse(await readFile(cwd + "/" + data, "utf8")),
  );
  assert.doesNotMatch(
    page.split("<body>")[0],
    /<(?:script|link)\b[^>]+(?:src|href)=["']https?:/i,
  );
}
const serverFiles = [
  "river-engine.mjs",
  "river-server.mjs",
  "serve.mjs",
  "river-backup.mjs",
];
await copyFile("dist/river-engine.mjs", cwd + "/river-engine.mjs");
await copyFile("scripts/river-backup.mjs", cwd + "/river-backup.mjs");
await writeFile(
  cwd + "/river-server.mjs",
  (await readFile("scripts/river-server.mjs", "utf8"))
    .replace("../dist/river-engine.mjs", "./river-engine.mjs")
    .replace("../games/inheritance-of-stars/campaign.json", "./campaign.json"),
);
await writeFile(
  cwd + "/serve.mjs",
  (await readFile("scripts/serve.mjs", "utf8")).replace(
    '"dist/" + app + "/index.html"',
    'new URL(({player:"Inheritance-of-Stars.html",forge:"Chronicle-Forge.html","salt-road":"The-Salt-Road.html"})[app],import.meta.url)',
  ),
);
const files = [
  ...serverFiles,
  "LICENSE.txt",
  "Provenance.md",
  "Third-party.txt",
  "Contributing.md",
  "Inheritance-of-Stars.html",
  "Chronicle-Forge.html",
  "campaign.json",
  "Start-here.md",
  "Multiplayer.md",
  "The-Salt-Road.html",
  "salt-road.json",
];
execFileSync("zip", ["-q", "-FS", "Chronicle.zip", ...files], { cwd });
execFileSync("unzip", ["-t", "Chronicle.zip"], { cwd });
console.log("Verified archive at dist/release/Chronicle.zip");
