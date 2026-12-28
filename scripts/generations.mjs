import { build } from "esbuild";
import assert from "node:assert/strict";
import { test } from "node:test";
import game from "../games/inheritance-of-stars/campaign.json" with { type: "json" };
const bundle = await build({
  stdin: {
    contents:
      'export * from "./libs/engine/generations";export {muster,begin} from "./libs/engine/squad";export {familyAction} from "./apps/player/generations";export {passLantern,leader} from "./libs/engine/mentorship"',
    resolveDir: process.cwd(),
  },
  write: false,
  format: "esm",
  bundle: true,
});
const e = await import(
  "data:text/javascript;base64," +
    Buffer.from(bundle.outputFiles[0].contents).toString("base64")
);
const route = game.frontier.contracts[1],
  r = e.defaults,
  mortal = { ...r, mode: "mortal" };
const guild = () => ({ day: 5, salvage: 5, history: e.newHistory() });
const crew = () =>
  e.begin(e.muster(route, { job: "scout", building: "", recruit: true }));
const won = { ...crew(), done: "won" },
  down = { ...won, other: -1, otherHP: 0 };
test("Each companion has a say, shared victories and a home carry forward", () => {
  for (const household of [false, true]) {
    const s = guild(),
      rules = { ...r, household };
    e.invite(s, rules);
    e.afterVictory(s, rules, won, route);
    assert.equal(s.history.household, false);
    e.afterVictory(s, rules, won, route);
    e.longWinter(s, rules);
    assert.equal(s.history.fostered, household);
    const b = crew();
    e.staff(s, b);
    assert.equal(b.flasks, won.flasks + Number(household));
  }
});
test("Defeat and safe mode cause no injuries, reserves cover recovery without gaining trust", () => {
  const s = guild();
  e.afterVictory(s, r, { ...down, done: "lost" }, route);
  e.afterVictory(s, { ...r, mode: "safe" }, down, route);
  assert.equal(e.absent(s, "guard"), false);
  e.afterVictory(s, r, down, route);
  const b = crew();
  e.staff(s, b);
  assert.equal(b.otherHP, 4);
  e.afterVictory(s, r, won, route);
  assert.equal(s.history.shared, 0);
  s.day += 1 + r.recovery;
  e.catchUp(s, r);
  assert.equal(s.history.guard.condition, "well");
});
test("Free rescue, refusal, consent, irreversible costs, open and closed promises", () => {
  const s = guild();
  e.afterVictory(s, mortal, down, route);
  assert.ok(e.missing(s));
  const rescue = structuredClone(s);
  e.familyAction(s, mortal, "kin-loss-guard", () => false);
  assert.deepEqual(s, rescue);
  e.resolveSearch(rescue, mortal, "guard", true);
  assert.ok(rescue.history.guard.scar);
  assert.equal(rescue.salvage, 5);
  e.resolveSearch(s, mortal, "guard", false);
  assert.equal(e.callBack(s, { ...mortal, cost: 6 }, "guard"), false);
  const no = structuredClone(s);
  e.callBack(no, { ...mortal, willing: "neither" }, "guard");
  assert.equal(no.history.guard.condition, "lost");
  assert.equal(no.salvage, 1);
  assert.equal(e.callBack(no, mortal, "guard"), false);
  assert.ok(e.callBack(s, mortal, "guard"));
  s.day += r.recovery;
  e.catchUp(s, r);
  const b = crew();
  e.staff(s, b);
  assert.equal(b.otherHP, 5);
  e.afterVictory(s, mortal, won, route);
  assert.equal(s.history.promise, "guard");
  const again = structuredClone(s);
  e.afterVictory(again, mortal, down, route);
  e.resolveSearch(again, mortal, "guard", false);
  assert.equal(again.history.promise, null);
  e.afterVictory(s, mortal, won, game.frontier.tunnel);
  assert.equal(s.history.promise, null);
});
test("A project can decline technique inheritance", () => {
  for (const inherit of [false, true]) {
    const s = {
      day: 10,
      route: { deliveries: 2 },
      life: {},
      legacy: { path: "ferry", predecessor: { deliveries: 1 } },
    };
    assert.ok(
      e.passLantern(s, { ...game.mentorship, generations: { ...r, inherit } }),
    );
    assert.equal(e.leader(s).technique, inherit ? "pilot" : undefined);
  }
  assert.ok(e.rulesIssue({ ...r, cost: 0 }));
});
