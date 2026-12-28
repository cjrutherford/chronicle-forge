import { build } from "esbuild";
import assert from "node:assert/strict";
import game from "../games/inheritance-of-stars/campaign.json" with { type: "json" };
import { chapterPaths, tidePaths, archivePaths } from "./routes.mjs";
const bundle = await build({
  stdin: {
    contents:
      'export * from "./libs/engine/shared";export {awaitingDecision,currentLine,canHold} from "./libs/engine/squad";',
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: "esm",
});
const e = await import(
  "data:text/javascript;base64," +
    Buffer.from(bundle.outputFiles[0].contents).toString("base64")
);
let s = e.campaignBattle(game);
function act(type, tile) {
  try {
    s = e.sharedTurn(game, s, e.seat(s.b) - 1, type, tile);
  } catch (err) {
    throw Error(
      [
        err.message,
        s.index,
        type,
        tile,
        s.b.hero,
        s.b.turn,
        s.b.ap,
        s.b.note,
      ].join(" "),
    );
  }
}
for (let i = 0; i < 6; i++) {
  if (i) act("next");
  const path = [...chapterPaths, [tidePaths[0]], ...archivePaths][i][0];
  for (const step of path.split(" ")) {
    if (s.b.done) break;
    const type = {
      m: "move",
      w: "wait",
      i: "item",
      u: "use",
      s: "shoot",
      x: "skill",
    }[step[0]];
    act(
      type === "wait" && e.canHold(s.b, s.mission) ? "hold" : type,
      Number(step.slice(1)),
    );
    while (e.currentLine(s.b, s.mission)) act("line");
    if (e.awaitingDecision(s.b, s.mission)) act("choice", i === 0 ? 1 : 0);
    while (e.currentLine(s.b, s.mission)) act("line");
  }
  assert.equal(s.b.done, "won", s.mission.title);
  console.log("Shared campaign cleared", s.mission.title);
}
