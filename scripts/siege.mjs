import { writeFileSync } from "node:fs";
import assert from "node:assert/strict";
import { build } from "esbuild";

const { outputFiles } = await build({
  stdin: {
    contents:
      'export * from "./libs/engine/squad"; export * from "./libs/engine/replay"; export { issue } from "./libs/project"; export { lastSignal } from "./libs/project/siege";',
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "esm",
});
const engine = await import(
  "data:text/javascript;base64," +
    Buffer.from(outputFiles[0].contents).toString("base64")
);
const { lastSignal } = engine;
const m = lastSignal();
assert.equal(engine.issue(m), "");
for (const job of ["scout", "ranger"]) {
  const k = { job, building: "", recruit: true };
  let b = engine.begin(engine.muster(m, k));
  const recording = engine.record(b, m, k);
  const waves = new Set();
  for (let turn = 0; turn < 100 && !b.done; turn++) {
    for (let action = 0; action < m.ap && b.ap && !b.done; action++) {
      const enemies = engine
        .opponents(b)
        .sort(
          (a, c) =>
            a.hp - c.hp ||
            engine.range(b.hero, a.i, m.width) -
              engine.range(b.hero, c.i, m.width),
        );
      const target = enemies.find(
        (e) => engine.resolve(b, m, k, "shoot", e.i) !== b,
      );
      if (target) {
        recording.commands.push(["shoot", target.i]);
        b = engine.resolve(b, m, k, "shoot", target.i);
        continue;
      }
      const goal =
        b.activeTeam < 0
          ? b.hero === m.spawn
            ? m.tiles.indexOf("exit")
            : m.secondBeacon
          : b.hero === m.spawn
            ? m.secondBeacon
            : m.tiles.indexOf("exit");
      const score = (i) =>
        Math.min(
          ...enemies.map((e) => engine.range(i, e.i, m.width)),
          engine.range(i, goal, m.width),
        );
      const tile = engine
        .walk(b)
        .map((cost, i) => ({ cost, i }))
        .filter((x) => x.cost <= b.ap)
        .sort((x, y) => score(x.i) - score(y.i) || x.cost - y.cost)[0];
      if (!tile || score(tile.i) >= score(b.hero)) break;
      const next = engine.resolve(b, m, k, "move", tile.i);
      if (next === b) break;
      recording.commands.push(["move", tile.i]);
      b = next;
    }
    if (!b.done) {
      recording.commands.push(["wait"]);
      b = engine.wait(b, m, k);
      for (const enemy of b.extras)
        if (enemy.patrol !== undefined) waves.add(enemy.patrol);
    }
  }
  assert.equal(b.done, "won", `${job} did not win`);
  assert.deepEqual(engine.replay(recording), b);
  assert.deepEqual(waves, new Set(m.patrols.map((p) => p.i)));
  if (process.env.SIEGE_OUTPUT)
    writeFileSync(
      process.env.SIEGE_OUTPUT + "/siege-" + job + ".json",
      JSON.stringify(recording),
    );
  console.log(`${job}: won turn ${b.turn}`);
}
const kit = { job: "scout", building: "", recruit: false };
const field = {
  ...m,
  partySize: 2,
  shotCost: 3,
  shotShape: "line",
  shotStatus: "pin",
  attack: 1,
};
const start = {
  ...engine.begin(engine.muster(field, kit)),
  hero: 81,
  other: 84,
  enemy: 83,
  rivalFacing: -1,
};
const hit = engine.forecast(start, field, kit, "shoot", 83);
assert.ok(hit.valid);
assert.match(hit.tip, /Assist/);
assert.match(hit.tip, /Pinned/);
const pinned = engine.resolve(start, field, kit, "shoot", 83);
assert.equal(pinned.ap, start.ap - 3);
assert.deepEqual(pinned.pins, [83]);
assert.equal(pinned.foe, 2);
assert.equal(
  engine.forecast({ ...start, hero: 97 }, field, kit, "shoot", 83).valid,
  false,
);
assert.equal(
  engine.forecast({ ...start, ap: 2 }, field, kit, "shoot", 83).valid,
  false,
);
assert.match(engine.issue({ ...field, shotCost: 9 }), /cost/);
assert.ok(
  engine.resolve(start, { ...field, shotStatus: "mark" }, kit, "shoot", 83)
    .marked,
);

const covered = { ...start, tiles: [...start.tiles] };
covered.tiles[83] = "brush";
assert.match(engine.forecast(covered, field, kit, "shoot", 83).tip, /Cover/);
assert.equal(engine.resolve(covered, field, kit, "shoot", 83).foe, 3);
assert.equal(
  engine.resolve(covered, { ...field, brushCover: false }, kit, "shoot", 83)
    .foe,
  2,
);
assert.match(
  engine.issue({ ...field, braceTrigger: "invalid" }),
  /combat rules/,
);
assert.match(engine.issue({ ...field, brushCover: 1 }), /combat rules/);
