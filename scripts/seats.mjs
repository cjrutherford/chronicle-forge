import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "esbuild";
import campaign from "../games/inheritance-of-stars/campaign.json" with { type: "json" };
import game from "../games/inheritance-of-stars/classic.json" with { type: "json" };
const { outputFiles } = await build({
  stdin: {
    contents:
      'export * from "./libs/engine/company";export * from "./libs/engine/squad";export * from "./libs/engine/seats";export * from "./libs/engine/campaign";',
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "esm",
});
const { muster, begin, wait, member, seat, handoff } = await import(
  "data:text/javascript;base64," +
    Buffer.from(outputFiles[0].contents).toString("base64")
);
const m = { ...game.missions[0], archer: undefined },
  k = { job: "scout", building: "", recruit: false };
test("seats track real battle actor advances and return null on battle end", () => {
  let b = begin(muster(m, k));
  assert.equal(member(b), "leader");
  assert.equal(seat(b), 1);
  const next = wait({ ...b, ap: 0, enemy: -1 }, m, k);
  assert.equal(member(next), "guard");
  assert.equal(seat(next), 2);
  assert.equal(handoff(b, next), 2);
  const dead = { ...next, done: "won" };
  assert.equal(handoff(next, dead), null);
  const squad = begin(muster(campaign.missions[0], k));
  const advanced = wait(
    { ...squad, other: -1, otherHP: 0 },
    campaign.missions[0],
    k,
  );
  assert.equal(member(advanced), "gunner");
  assert.equal(handoff(squad, advanced), null);
});
