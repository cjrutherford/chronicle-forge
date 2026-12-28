import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "esbuild";
import campaign from "../games/inheritance-of-stars/campaign.json" with { type: "json" };

const { outputFiles } = await build({
  stdin: {
    contents: 'export * from "./libs/engine/squad"',
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "esm",
});
const {
  muster,
  begin,
  resolve,
  wait,
  allies,
  opponents,
  walk,
  range,
  awaitingDecision,
  decide,
  currentLine,
  advanceLine,
} = await import(
  "data:text/javascript;base64," +
    Buffer.from(outputFiles[0].contents).toString("base64")
);

test("Tideglass guest guide takes the skiff and wins through real squad commands", () => {
  const m = structuredClone(campaign.missions[3]);
  const k = { job: "scout", building: "", recruit: false };
  let b = begin({ ...muster(m, k, undefined, true), gear: {} });
  const gate = m.tiles.indexOf("gate");
  assert.equal(allies(b).length, m.partySize - 1);
  assert.equal(b.done, "");
  function settle() {
    if (awaitingDecision(b, m)) b = decide(b, m, 1);
    while (currentLine(b, m)) b = advanceLine(b, true);
  }

  function play(mode, i, optional = false) {
    const next = mode === "w" ? wait(b, m, k) : resolve(b, m, k, mode, i);
    if (optional && next === b) return false;
    assert.notEqual(next, b, `${mode} ${i ?? ""}`);
    b = next;
    settle();
    return true;
  }
  for (let turn = 0; turn < 130 && !b.done; turn++) {
    const member =
      b.activeTeam < 0 ? "leader" : allies(b).find((a) => a.i === b.hero)?.id;
    const goal =
      !b.open && member === "leader"
        ? gate
        : ["leader", "guard", "orla", "medic"].includes(member)
          ? 218
          : 231;
    for (let action = 0; action < 6 && b.ap && !b.done; action++) {
      if (!b.open && play("use", gate, true)) continue;
      const enemies = opponents(b).sort(
        (x, y) => range(b.hero, x.i, 30) - range(b.hero, y.i, 30),
      );
      if (enemies.some((e) => play("shoot", e.i, true))) continue;
      const score = (i) =>
        range(i, goal, 30) +
        (b.open && enemies.length && range(i, goal, 30) < 5
          ? Math.min(...enemies.map((e) => range(e.i, i, 30))) * 0.3
          : 0);
      const options = walk(b)
        .map((cost, i) => ({ cost, i }))
        .filter((x) => x.cost <= b.ap)
        .sort((x, y) => score(x.i) - score(y.i) || x.cost - y.cost);
      if (
        !options.length ||
        score(options[0].i) >= score(b.hero) ||
        !play("move", options[0].i, true)
      )
        break;
    }
    if (!b.done) play("w");
  }
  assert.equal(b.decisionIndex, 1, "skiff choice was recorded");
  assert.equal(b.done, "won");
});
