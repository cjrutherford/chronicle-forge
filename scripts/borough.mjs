import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "esbuild";
const { outputFiles } = await build({
  stdin: {
    contents:
      'export * from "./libs/engine/borough";export * from "./apps/player/borough";',
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "esm",
});
const api = await import(
  "data:text/javascript;base64," +
    Buffer.from(outputFiles[0].contents).toString("base64")
);
test("borough actions persist, produce, advance relationships and render actionable escaped markup", () => {
  const state = { day: 0, salvage: 8, points: 2 };
  state.borough = api.newBorough();
  assert.equal(api.validBorough(state.borough), true);
  api.boroughAction(state, "borough-build-Workshop");
  api.boroughAction(state, "borough-job-Mara-Workshop");
  api.boroughAction(state, "borough-build-Wayhouse");
  api.boroughAction(state, "borough-route-Northbank");
  const before = state.salvage;
  api.advanceBorough(state);
  assert.equal(state.day, 1);
  assert.equal(state.salvage, before + 3);
  assert.equal(state.borough.workers[0].bond, 0);
  api.boroughAction(state, "borough-visit-Sella");
  assert.equal(state.borough.workers[2].request, "none");
  assert.equal(state.borough.workers[2].bond, 1);
  const html = api.boroughPanel(state);
  assert.match(html, /data-action="borough-job-Mara-Workshop"/);
  assert.match(html, /data-action="borough-visit-Brin"/);
  assert.equal(api.validBorough({ ...state.borough, routes: ["???"] }), false);
  assert.equal(api.validBorough(undefined), true);
});

test("Residents accept gifts, limit repeat visits and take jobs on their own", () => {
  const state = { day: 3, salvage: 4, points: 1, borough: api.newBorough() };
  for (const id of [
    "build-Workshop",
    "gift-Mara-salvage",
    "visit-Mara",
    "visit-Mara",
  ])
    api.boroughAction(state, "borough-" + id);
  assert.equal(state.salvage, 1);
  assert.equal(state.borough.workers[0].bond, 2);
  api.produceBorough(state);
  assert.equal(state.borough.workers[0].job, "Workshop");
  assert.equal(state.salvage, 2);
  assert.equal(state.day, 3);
  assert.equal(
    api.validBorough({ ...state.borough, branches: ["Keepers", "Keepers"] }),
    false,
  );
});
