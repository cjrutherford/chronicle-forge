import { build } from "esbuild";
import assert from "node:assert/strict";
import game from "../games/inheritance-of-stars/classic.json" with { type: "json" };
const { outputFiles } = await build({
  stdin: {
    contents:
      'export {initiativePreview} from "./libs/engine/initiative"; export {muster,begin,endRound} from "./libs/engine/squad";',
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "esm",
});
const { initiativePreview, muster, begin, endRound } = await import(
  "data:text/javascript;base64," +
    Buffer.from(outputFiles[0].contents).toString("base64")
);
const mission = game.missions[0];
const kit = { job: "scout", building: "", recruit: false };
const battle = begin(muster(mission, kit));
const before = JSON.stringify(battle);
const notes = [];
endRound(battle, mission, kit, (frame) => notes.push(frame.note));
const predictions = initiativePreview(battle, mission, kit);
assert.ok(notes.length);
notes.forEach((note, i) => assert.ok(predictions[i + 1].endsWith(note)));
assert.equal(JSON.stringify(battle), before);
const hold = {
  ...mission,
  objective: "hold",
  holdRounds: 3,
  patrols: [{ i: 63, role: "Archer", round: 2 }],
};
const waiting = begin(muster(hold, kit));
const view = initiativePreview(waiting, hold, kit);
assert.ok(view.includes("Archer arrives at H8"));
assert.ok(view.includes("Hold progress · 0 → 0 / 3"));
