import { build } from "esbuild";
import { test } from "node:test";
import assert from "node:assert/strict";
import project from "../games/inheritance-of-stars/campaign.json" with { type: "json" };
const out = await build({
  stdin: {
    contents:
      'export {newHistory} from "./libs/engine/generations";export * from "./apps/player/saves";export * from "./libs/engine/squad";export * from "./libs/engine/company";export * from "./libs/engine/jobs";export * from "./libs/engine/residents";export * from "./libs/engine/frontier";export * from "./libs/engine/mentorship"',
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  format: "esm",
});
const {
  newHistory,
  saveBook,
  dispatch,
  muster,
  begin,
  guild,
  progress,
  initialLife,
  initialRoute,
  initialLegacy,
  awaitingDecision,
} = await import(
  "data:text/javascript;base64," +
    Buffer.from(out.outputFiles[0].contents).toString("base64")
);
function fixture() {
  const db = new Map(),
    storage = {
      getItem: (key) => db.get(key),
      setItem: (k, v) => db.set(k, v),
    };
  const book = saveBook(project, "old", () => storage);
  const state = {
    ...progress(),
    index: 0,
    tideFirst: false,
    job: "scout",
    day: 1,
    phase: "battle",
    route: initialRoute(),
    company: guild(),
    life: initialLife(),
    legacy: initialLegacy(),
    memories: [],
    paths: [],
    district: [],
  };
  state.battle = muster(project.missions[0], state);
  return { book, state, db, storage };
}
test("Deployment, named slot and field choice survive restart and a briefing edit", () => {
  const { book, state, storage } = fixture();
  book.write("deployment", state, "Ready");
  state.battle = { ...begin(state.battle), open: true };
  book.autosave(state);
  book.write("slot-1", state, "First rescue");
  const copy = structuredClone(project);
  copy.missions[0].briefing = "New text";
  const restored = saveBook(copy, "new", () => storage);
  assert.ok(restored.load("deployment").state.battle.placing);
  assert.ok(awaitingDecision(restored.resume().state.battle, copy.missions[0]));
  assert.equal(restored.load("slot-1").name, "First rescue");
  const transferred = fixture().book.unpack(book.pack(state, "Transfer"));
  assert.equal(transferred.state.battle.decisionIndex, -1);
});
test("Backup survives malformed primary and failed writes", () => {
  const { book, state, db, storage } = fixture();
  book.autosave(state);
  state.day = 2;
  book.autosave(state);
  const key = [...db.keys()].find((k) => k.endsWith(":auto"));
  db.set(key, "{");
  assert.equal(book.resume().state.day, 1);
  assert.equal(book.resume().recovered, true);
  book.autosave(state);
  storage.setItem = () => {
    throw Error("quota");
  };
  assert.throws(() => book.autosave({ ...state, day: 3 }));
  assert.equal(book.resume().state.day, 2);
});
test("Wrong projects, missing battle data and future versions leave all saves intact", () => {
  const { book, state, db } = fixture();
  book.autosave(state);
  const original = [...db];
  for (const mutate of [
    (s) => s.version++,
    (s) => (s.project = "wrong"),
    (s) => (s.mission = "missing"),
    (s) => (s.state.battle.tiles = []),
    (s) => (s.state.index = -1),
    (s) => (s.state.battle = null),
    (s) => (s.state.company.answers = { guard: 4 }),
    (s) => (s.state.battle.team = [{ name: "Unknown" }]),
    (s) => (s.state.route.active = { tiles: [] }),
  ]) {
    const copy = JSON.parse(book.pack(state, "Test"));
    mutate(copy);
    assert.throws(() => book.unpack(JSON.stringify(copy)));
    assert.deepEqual([...db], original);
  }
});
test("Tunnel in progress keeps its seed and terrain across a new survey", () => {
  const { book, state, storage } = fixture();
  state.route.outpost = state.route.branch = true;
  state.route.deliveries = 3;
  assert.ok(dispatch(state, project.frontier));
  state.battle = muster(state.route.active, state);
  book.autosave(state);
  const revised = structuredClone(project);
  revised.frontier.seed++;
  const restored = saveBook(revised, "old", () => storage).resume().state;
  assert.equal(restored.route.activeSeed, project.frontier.seed);
  assert.deepEqual(restored.route.active.tiles, state.route.active.tiles);
  assert.deepEqual(restored.battle.tiles, state.battle.tiles);
});

test("Ferry promise and injury survive transfer, invalid histories are rejected", () => {
  const { book, state } = fixture();
  const history = (state.history = newHistory());
  history.shardUsed = true;
  history.promise = "guard";
  history.guard.scar = true;
  history.events.push({ day: 1, text: "Vale returned." });
  const stored = book.pack(state, "River");
  assert.deepEqual(fixture().book.unpack(stored).state.history, history);
  for (const invalid of [
    { shared: -1 },
    { guard: null },
    { promise: "unknown" },
    { shardUsed: false },
    { events: [null] },
  ]) {
    state.history = { ...history, ...invalid };
    assert.throws(() => book.unpack(book.pack(state, "Invalid")));
  }
});
