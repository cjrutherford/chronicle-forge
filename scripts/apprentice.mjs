import { build } from "esbuild";
import assert from "node:assert/strict";

const { outputFiles } = await build({
  stdin: {
    contents:
      'export {initialPractice,practice,keeps} from "./libs/engine/apprentice"; export * from "./libs/engine/roster";export {reach,recovery} from "./libs/engine/squad";',
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "esm",
});
const {
  initialPractice,
  practice,
  keeps,
  initialRoster,
  swapRecruit,
  validRoster,
  outfit,
  recordPractice,
  reach,
  recovery,
} = await import(
  "data:text/javascript;base64," +
    Buffer.from(outputFiles[0].contents).toString("base64")
);

let state = initialPractice();
state = practice(state, ["bench", "mastery"], {
  bench: "lens",
  mastery: "wrap",
});
assert.equal(keeps(state, "bench", "lens"), false);
assert.equal(keeps(state, "mastery", "wrap"), false);
state = practice(state, ["mastery"], { mastery: "wrap" });
assert.equal(keeps(state, "bench", "lens"), false);
assert.equal(keeps(state, "mastery", "wrap"), true);
assert.equal(
  keeps(practice(state, ["bench"], { bench: "lens" }), "bench", "lens"),
  true,
);
console.log("apprentice practice passed");
const story = {
  names: ["One", "Two", "Three"],
  profiles: [
    { equipment: "lens" },
    {},
    { reserve: true, ability: "lens", equipment: "wrap" },
  ],
};
const roster = initialRoster(story),
  counts = {};
assert.ok(!swapRecruit(story, roster, 2, 0));
assert.ok(swapRecruit(story, roster, 2, 1));
assert.ok(validRoster(story, roster));
assert.ok(!validRoster(story, [roster[0], roster[1], roster[1]]));
recordPractice(roster, counts, ["leader", "guard"]);
swapRecruit(story, roster, 2, 1);
recordPractice(roster, counts, ["leader", "guard"]);
assert.equal(counts[2].wrap, 1);
swapRecruit(story, roster, 2, 1);
recordPractice(roster, counts, ["guard"]);
delete roster[0].tool;
delete roster[1].tool;
const { gear, practice: skills } = outfit(story, roster, counts);
const b = { activeTeam: -1, tools: gear, practice: skills, team: [] };
assert.equal(reach(b, { reach: 3 }), 4);
assert.equal(recovery({ ...b, guard: true }), 4);
assert.equal(reach({ ...b, guard: true }, { reach: 3 }), 2);
console.log(
  "Recruit progression stays with the person across swaps and unequipping",
);
