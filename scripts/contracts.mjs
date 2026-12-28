import { writeFileSync } from "node:fs";
import campaign from "../games/inheritance-of-stars/campaign.json" with { type: "json" };
import assert from "node:assert/strict";
import { build } from "esbuild";

const { outputFiles } = await build({
  stdin: {
    contents:
      'export * from "./libs/engine/squad"; export { issue } from "./libs/project";export * from "./libs/engine/calendar";export * from "./libs/engine/frontier";export * from "./libs/engine/residents";export * from "./libs/engine/district";',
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
for (const m of campaign.frontier.contracts) {
  assert.equal(engine.issue(m), "", m.title);
  const steps = [];
  const k = { job: "scout", building: "", recruit: true };
  let b = engine.begin(engine.muster(m, k));
  for (let turn = 0; turn < 100 && !b.done; turn++) {
    for (let action = 0; action < m.ap && b.ap && !b.done; action++) {
      const enemies = engine.opponents(b).sort((a, c) => a.hp - c.hp);
      const target = enemies.find(
        (e) => engine.resolve(b, m, k, "shoot", e.i) !== b,
      );
      if (target) {
        steps.push(["shoot", target.i]);
        b = engine.resolve(b, m, k, "shoot", target.i);
        continue;
      }
      const goal =
        m.objective === "hold" ? m.tiles.indexOf("exit") : enemies[0]?.i;
      if (m.objective === "hold" && engine.range(b.hero, goal, m.width) <= 1)
        break;
      const score = (i) => (goal < 0 ? 0 : engine.range(i, goal, m.width));
      const tile = engine
        .walk(b)
        .map((cost, i) => ({ cost, i }))
        .filter((x) => x.cost <= b.ap)
        .sort((x, y) => score(x.i) - score(y.i) || x.cost - y.cost)[0];
      if (!tile || score(tile.i) >= score(b.hero)) break;
      steps.push(["move", tile.i]);
      b = engine.resolve(b, m, k, "move", tile.i);
    }
    if (!b.done) {
      steps.push(["wait"]);
      b = engine.wait(b, m, k);
    }
  }
  assert.equal(b.done, "won", `${m.title} did not win`);
  if (process.env.CONTRACT_STEPS)
    writeFileSync(
      process.env.CONTRACT_STEPS + "/" + m.id + ".json",
      JSON.stringify(steps),
    );
  console.log(`${m.title}: won turn ${b.turn}`);
}
const f = campaign.frontier;
assert.equal(engine.season(7, f).name, "Floodrise");
assert.equal(engine.season(8, f).name, "High sun");
assert.equal(engine.season(29, f).year, 2);
assert.equal(engine.seasonalFee(8, f, f.contracts[1]), 1);
assert.equal(engine.seasonalFee(8, f, f.contracts[0]), 0);
const t = { day: 7, life: { packed: null }, building: "Workshop", work: null };
assert.equal(engine.commission(t, "keeper", 2), false);
assert.ok(engine.commission(t, "smith", 2));
assert.equal(engine.commission(t, "smith", 2), false);
assert.equal(engine.collect(t), false);
t.day = 9;
assert.ok(engine.collect(t));
assert.equal(t.life.packed, "smith");
assert.equal(engine.collect(t), false);

const quay = f.contracts.find((m) => m.charter);
const port = {
  job: "scout",
  building: "",
  district: [],
  route: engine.initialRoute(),
  salvage: 4,
  day: 9,
  life: engine.initialLife(),
  work: null,
};
assert.equal(engine.regionIssue(f), "");
assert.equal(engine.dispatch(port, f, 2), false);
engine.establish(port, "outpost");
engine.establish(port, "branch");
assert.ok(engine.queueBuild(port, campaign.plots, 26, "Workshop"));
assert.equal(engine.dispatch(port, f, 2), false);
engine.sign(port, "smith");
assert.ok(engine.dispatch(port, f, 1));
engine.settleVisit(port, { done: "won", turn: 8 });
assert.deepEqual(port.life.last, { id: "smith", paid: false });
engine.deliver(port);
assert.equal(port.salvage, 3);
assert.equal(port.life.contract, null);
assert.equal(port.district[0].ready, true);
assert.equal(engine.placeOrder(port, "smith", f, 3), false);
assert.ok(engine.placeOrder(port, "smith", f, 0));
assert.equal(port.salvage, 2);
assert.equal(port.work.due, port.day + 1);
assert.equal(engine.recipe(f, "smith", 1).days, 2);
assert.ok(engine.dispatch(port, f, 2));
assert.equal(engine.muster(quay, port).flasks, 6);
engine.deliver(port);
assert.ok(engine.collect(port));
assert.equal(engine.completedQuays(f, port.route).length, 1);
assert.ok(engine.dispatch(port, f, 2));
engine.deliver(port);
assert.deepEqual(port.route.completed, [quay.id]);
assert.ok(engine.dispatch(port, f));
const invalid = structuredClone(f);
invalid.contracts[2].charter.deliveries = -1;
assert.match(engine.regionIssue(invalid), /building/);
invalid.recipes.smith.cost = -2;
assert.match(engine.regionIssue(invalid), /production/);
console.log(
  "Workshop, missed errand, seasonal recipe and quay homecoming passed",
);
