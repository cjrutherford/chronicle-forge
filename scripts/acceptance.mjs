import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "esbuild";
import game from "../games/inheritance-of-stars/campaign.json" with { type: "json" };

const { outputFiles } = await build({
  stdin: {
    contents:
      'export * from "./libs/engine";export * from "./libs/project";export * from "./libs/engine/frontier";export * from "./libs/engine/mentorship"; export * from "./libs/engine/district"; export {muster,wait,begin} from "./libs/engine/squad"; export * from "./libs/engine/residents"',
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "esm",
});
const {
  start,
  muster,
  wait,
  begin,
  initialLife,
  price,
  buy,
  prepare,
  sign,
  earned,
  settleVisit,
  townStory,
  guildStory,
  defaultPlots,
  restoreDistrict,
  plotIssue,
  queueBuild,
  queueUpgrade,
  streets,
  togglePath,
  production,
  finishBuild,
  deliveryReward,
  districtTiles,
  built,
  act,
  issue,
  control,
  operation,
  regionIssue,
  regionTiles,
  initialRoute,
  establish,
  deliver,
  expedition,
  initialLegacy,
  offer,
  appoint,
  finishTraining,
  leader,
  mentorshipIssue,
} = await import(
  "data:text/javascript;base64," +
    Buffer.from(outputFiles[0].contents).toString("base64")
);
import classic from "../games/inheritance-of-stars/classic.json" with { type: "json" };
const [reservoir, road, foundry] = classic.missions;
const scout = { job: "scout", building: "", recruit: false };
const end = -1;
const approach = [35, end, "shoot", "shoot", end];
function replay(m, k, steps) {
  assert.equal(issue(m), "");
  let b = start(m, k);
  for (const i of steps) {
    const next = act(
      b,
      m,
      k,
      i === "shoot" ? b.enemy : i === "use" ? control(b) : i,
    );
    assert.notEqual(next, b, "Rejected " + i + " on turn " + b.turn);
    b = next;
  }
  return b;
}
test("Enclosed exits, flooded exits and inaccessible controls cannot be published", () => {
  const map = structuredClone(reservoir);
  for (const i of [6, 13, 15, 22]) map.tiles[i] = "wall";
  assert.match(issue(map), /route/);
  map.tiles[13] = "low";
  assert.equal(issue(map), "");
  map.changes.push(13);
  assert.match(issue(map), /route/);
  map.changes = reservoir.changes;
  for (const i of [40, 42, 49, 33]) map.tiles[i] = "wall";
  map.family = 30;
  assert.match(issue(map), /reachable/);
});
test("AP rejection, defeat and retry preserve the initial encounter", () => {
  const b = replay(reservoir, scout, [35]);
  const copy = structuredClone(b);
  assert.deepEqual(act(b, reservoir, scout, 34), copy);
  const loss = replay(reservoir, scout, Array(8).fill(end));
  assert.equal(loss.done, "lost");
  assert.equal(start(reservoir, scout).hp, 6);
});
test("Gate changes terrain, evacuation and withdrawal are distinct", () => {
  const opened = replay(reservoir, scout, [...approach, "use"]);
  assert.equal(opened.done, "");
  assert.equal(opened.tiles[42], "water");
  assert.equal(opened.tiles[43], "water");
  const b = replay(reservoir, scout, [...approach, "use", end, end, end, end]);
  assert.equal(b.family, -1);
  assert.equal(b.done, "");
});
test("A rival on adjacent high ground attacks without occupying the scout's tile", () => {
  const m = structuredClone(reservoir);
  m.enemy = 40;
  m.tiles[40] = "high";
  const b = replay(m, scout, [end]);
  assert.equal(b.enemy, 40);
  assert.equal(b.hp, 4);
});
const finish = [end, 13, end, 14, end, end];
for (const [label, m, k, steps] of [
  ["reservoir", reservoir, scout, [...approach, "use", ...finish]],
  ["guest guide", road, scout, [...approach, "use", ...finish]],
  [
    "recruit and bunkhouse",
    road,
    { ...scout, building: "Bunkhouse", recruit: true },
    ["shoot", "shoot", 27, end, "use", end, 14, end, end, end],
  ],
  ["manual lift", foundry, scout, [...approach, 37, "use", ...finish]],
  [
    "portable winch",
    foundry,
    { ...scout, building: "Workshop" },
    [...approach, "use", ...finish],
  ],
  [
    "machinist",
    foundry,
    { ...scout, job: "machinist" },
    ["use", ...approach, 13, end, 14, end],
  ],
])
  test(label + " reaches safe passage", () => {
    const b = replay(m, k, steps);
    assert.equal(b.done, "won");
    assert.equal(b.hero, 14);
    assert.equal(b.family, -1);
    assert.equal(act(b, m, k, end), b);
  });

const { frontier, mentorship } = game;
function guild(council = "mill", building = "Workshop") {
  return {
    ...scout,
    job: "machinist",
    trained: true,
    recruit: true,
    council,
    building,
    day: 7,
    salvage: 2,
    route: initialRoute(),
    legacy: initialLegacy(),
  };
}

test("Disconnected branches block publication until the route is repaired", () => {
  const f = structuredClone(frontier);
  f.branch = 46;
  assert.match(regionIssue(f), /road/);
  f.roads.push(38);
  assert.equal(regionIssue(f), "");
});
test("256 deterministic shipments preserve a route to both objectives", () => {
  for (let i = 0; i < 256; i++) {
    const m = expedition(frontier, i);
    assert.equal(issue(m), "");
    assert.deepEqual(expedition(frontier, i), m);
  }
  assert.notDeepEqual(
    expedition(frontier, 0).tiles,
    expedition(frontier, 1).tiles,
  );
});
for (const building of ["Workshop", "Bunkhouse"])
  test(building + " pays once per shipment and lights the route", () => {
    const s = guild("homes", building);
    establish(s, "branch");
    assert.equal(s.route.branch, false);
    for (const site of ["outpost", "branch"]) {
      establish(s, site);
      establish(s, site);
    }
    assert.deepEqual([s.day, s.salvage], [9, 0]);
    for (let i = 0; i < 2; i++) {
      s.route.active = expedition(frontier, i);
      const b = replay(s.route.active, s, [
        33,
        "use",
        end,
        end,
        end,
        "shoot",
        "shoot",
        end,
        28,
        end,
        13,
        end,
        6,
      ]);
      assert.equal(b.done, "won");
      deliver(s);
      deliver(s);
    }
    assert.deepEqual(
      [s.day, s.salvage, s.route.deliveries],
      [11, building === "Workshop" ? 6 : 4, 2],
    );
    assert.ok(
      frontier.roads.every(
        (i) => regionTiles(frontier, s.route)[i] === "trade",
      ),
    );
  });
test("A stranded rival waits for the channel to open", () => {
  const b = replay(expedition(frontier, 0), scout, [end]);
  assert.match(b.note, /holds position/);
});
test("Mentor, apprentice, duration and milestone requirements are enforced", () => {
  const s = guild();
  const plan = {
    ...mentorship,
    prerequisite: "delivery",
    mentor: "Guild smith",
  };
  assert.ok(mentorshipIssue({ ...plan, days: 0 }));
  establish(s, "outpost");
  offer(s, plan);
  assert.equal(s.legacy.path, null);
  establish(s, "branch");
  s.route.deliveries = 1;
  for (const patch of [{ recruit: false }, { building: "Bunkhouse" }]) {
    offer({ ...s, ...patch }, plan);
    assert.equal(s.legacy.path, null);
  }
  offer({ ...s, trained: false }, mentorship);
  assert.equal(s.legacy.path, null);
  offer(s, { ...plan, machineryWhen: "homes" });
  assert.equal(s.legacy.path, "ferry");
});
for (const council of ["mill", "homes"])
  test(
    council + " succession preserves the guild and changes the next contract",
    () => {
      const s = guild(council);
      establish(s, "outpost");
      offer(s, mentorship);
      appoint(s);
      assert.equal(s.legacy.predecessor, null);
      establish(s, "branch");
      finishTraining(s, mentorship);
      finishTraining(s, mentorship);
      assert.deepEqual(
        [s.legacy.started, s.legacy.completed, s.day],
        [9, 12, 12],
      );
      appoint(s);
      const restored = JSON.parse(JSON.stringify(s));
      assert.equal(restored.legacy.predecessor.name, "Ren");
      assert.equal(restored.route.branch, true);
      const kit = leader(restored),
        m = expedition(frontier, 0);
      if (council === "mill") {
        assert.equal(operation(m, kit).range, 4);
        assert.equal(replay(m, kit, ["use"]).ap, 4);
      } else {
        const b = replay(m, kit, [33, end, 34, "use", end]);
        // Starting at 48, the first stretch runs north along the west bank.
        const ordinary = replay(m, scout, [33, end, 34, "use", end]);
        assert.equal(ordinary.family, 32);
        assert.equal(b.family, 24);
      }
    },
  );

test("District rejects occupied, reserved and duplicate sites without spending salvage", () => {
  assert.deepEqual(game.plots, defaultPlots);
  assert.equal(plotIssue(game.plots), "");
  for (const tile of [-1, 64, 1.5, 4, 18, 19, 34, 35, 36, 38, 54])
    assert.ok(plotIssue([{ tile, bonus: "tonic" }, game.plots[1]]));
  const s = { ...guild("homes", ""), district: [] };
  assert.equal(queueBuild(s, game.plots, 26, "Workshop", 2), false);
  assert.equal(queueBuild(s, game.plots, 26, "Workshop", 1), true);
  assert.equal(queueBuild(s, game.plots, 26, "Bunkhouse"), false);
  assert.equal(queueBuild(s, game.plots, 38, "Workshop"), false);
  assert.equal(queueBuild(s, game.plots, 0, "Bunkhouse"), false);
  assert.equal(s.salvage, 1);
  assert.equal(districtTiles(s.district, "homes")[26], "construction");
  assert.equal(muster(road, s).flasks, 2);
  finishBuild(s);
  assert.equal(muster(road, s).flasks, 3);
  assert.equal(
    operation(foundry, { ...s, job: "scout" }).text,
    "Portable winch",
  );
});
test("District queue survives saves, pays only for open sites and passes to Iri", () => {
  const plots = [
    { tile: 27, bonus: "salvage" },
    { tile: 50, bonus: "tonic" },
  ];
  const s = { ...guild("homes", ""), district: [] };
  Object.assign(s.route, { outpost: true, branch: true, deliveries: 1 });
  assert.ok(queueBuild(s, plots, 27, "Workshop"));
  assert.ok(queueBuild(s, plots, 50, "Bunkhouse"));
  deliver(s);
  assert.equal(s.district.filter((site) => site.ready).length, 0);
  s.route.active = expedition(frontier, 1);
  deliver(s);
  deliver(s);
  assert.equal(s.salvage, 2);
  assert.equal(deliveryReward(s), 4);
  assert.equal(built(s, "Bunkhouse"), false);
  const loaded = JSON.parse(JSON.stringify(s));
  offer(loaded, { ...mentorship, mentor: "Guild smith" });
  finishTraining(loaded, mentorship);
  appoint(loaded);
  assert.ok(loaded.legacy.predecessor);
  assert.deepEqual(leader(loaded).district, s.district);
  loaded.route.active = expedition(frontier, 2);
  deliver(loaded);
  assert.equal(loaded.salvage, 6);
  assert.equal(muster(road, leader(loaded)).hero, road.landing);
  assert.equal(muster(road, leader(loaded)).flasks, 3);
  const tiles = districtTiles(loaded.district, "mill");
  assert.equal(tiles[27], "shop");
  assert.equal(tiles[50], "house");
});
test("District restores a legacy building only once", () => {
  for (const b of ["Workshop", "Bunkhouse"]) {
    const s = guild("homes", b);
    restoreDistrict(s, defaultPlots);
    restoreDistrict(s, defaultPlots);
    assert.deepEqual(s.district, [
      { ...defaultPlots[0], building: b, ready: true },
    ]);
    assert.equal(deliveryReward(s), b === "Workshop" ? 3 : 2);
  }
});

test("Riverward keeps a working site productive while ordered projects finish", () => {
  const s = { ...guild("homes", ""), district: [], salvage: 8 };
  assert.ok(queueBuild(s, defaultPlots, 26, "Bunkhouse"));
  assert.ok(queueBuild(s, defaultPlots, 38, "Workshop"));
  assert.equal(districtTiles(s.district)[26], "construction");
  assert.equal(districtTiles(s.district)[38], "supplies");
  assert.equal(queueUpgrade(s, 38), false);
  finishBuild(s);
  assert.equal(districtTiles(s.district)[38], "construction");
  assert.equal(queueUpgrade(s, 26, 5), false);
  assert.ok(queueUpgrade(s, 26));
  assert.equal(queueUpgrade(s, 26), false);
  assert.equal(s.salvage, 4);
  assert.equal(muster(road, s).flasks, 3);
  const loaded = JSON.parse(JSON.stringify(s));
  deliver(loaded);
  assert.equal(loaded.district[1].upgrading, true);
  loaded.route.active = expedition(frontier, 0);
  deliver(loaded);
  assert.equal(loaded.salvage, 6);
  assert.equal(deliveryReward(loaded), 4);
  assert.equal(production(loaded, "tonic"), 1);
  assert.ok(queueUpgrade(loaded, 38));
  loaded.route.active = expedition(frontier, 1);
  deliver(loaded);
  assert.equal(muster(road, loaded).flasks, 4);
  assert.equal(queueUpgrade(loaded, 26), false);
  assert.equal(loaded.salvage, 8);
  loaded.route.active = expedition(frontier, 2);
  deliver(loaded);
  assert.equal(loaded.salvage, 12);
  assert.equal(deliveryReward(loaded), 5);
});
test("Riverward connects both banks and keeps paving off water and reserved sites", () => {
  for (const council of ["", "homes", "mill"]) {
    const tiles = districtTiles([], council),
      plots = [26, 38],
      core = streets(tiles, plots);
    for (const i of [18, 26, 36, 38]) assert.ok(core.includes(i));
    assert.ok(core.every((i) => tiles[i] !== "water"));
    const extra = togglePath(tiles, plots, [], 63);
    assert.deepEqual(extra, [63]);
    assert.ok(streets(tiles, plots, extra).includes(63));
    for (const i of [18, 26, 36, 38, 44, 65])
      assert.equal(togglePath(tiles, plots, extra, i), extra);
    assert.deepEqual(togglePath(tiles, plots, extra, 63), []);
  }
});

test("Riverward shops protect route funds, discount local goods and retain supplies on defeat", () => {
  const s = { ...guild("homes", ""), life: initialLife() };
  assert.equal(price(s, "smith"), 2);
  assert.equal(buy(s, "smith", 1), false);
  s.building = "Workshop";
  assert.ok(buy(s, "smith", 1));
  assert.equal(buy(s, "keeper", 0), false);
  assert.equal(s.salvage, 1);
  const first = prepare(muster(foundry, s), s.life);
  assert.equal(first.ap, foundry.ap + 1);
  settleVisit(s, { ...first, done: "lost" });
  const retry = prepare(muster(foundry, s), s.life);
  assert.equal(retry.ap, first.ap);
  settleVisit(s, { ...retry, done: "won" });
  assert.equal(s.life.packed, null);
  s.building = "Bunkhouse";
  assert.ok(buy(s, "keeper", 0));
  assert.equal(prepare(muster(foundry, s), s.life).flasks, 3);
});
test("Riverward contracts pay once, survive retry and count the last escort round", () => {
  const s = { ...guild(), life: initialLife() };
  assert.equal(sign(s, "smith"), false);
  s.route.branch = true;
  assert.ok(sign(s, "keeper"));
  assert.equal(sign(s, "smith"), false);
  assert.ok(sign(s, "keeper"));
  assert.ok(sign(s, "smith"));
  const m = expedition(frontier, 0);
  s.route.active = m;
  assert.equal(sign(s, "smith"), false);
  const exit = m.tiles.indexOf("exit");
  const b = {
    ...begin(muster(m, s)),
    hero: exit,
    turn: 7,
    enemy: -1,
    extras: [],
    other: -1,
    otherHP: 0,
    open: true,
    family: exit,
  };
  const victory = wait(b, m, s);
  assert.equal(victory.done, "won");
  assert.equal(earned(s, victory), 2);
  assert.equal(earned(s, { ...victory, turn: 8 }), 0);
  settleVisit(s, { ...b, done: "lost" });
  const loaded = JSON.parse(JSON.stringify(s));
  assert.equal(loaded.life.contract, "smith");
  settleVisit(loaded, victory);
  settleVisit(loaded, victory);
  assert.equal(loaded.salvage, 4);
  assert.equal(loaded.life.records.smith, 1);
  assert.equal(loaded.life.contract, null);
  assert.match(guildStory(loaded, "smith"), /nails/);
});
test("Riverward residents acknowledge council, succession and missed or completed requests", () => {
  const s = { ...guild(), life: initialLife() };
  const mill = townStory(s, "keeper");
  s.council = "homes";
  assert.notEqual(townStory(s, "keeper"), mill);
  s.route.branch = true;
  s.legacy.completed = 8;
  appoint(s);
  assert.match(guildStory(s, "keeper"), /Iri/);
  for (const hp of [3, 4]) {
    sign(s, "keeper");
    const m = expedition(frontier, 0);
    s.route.active = m;
    const result = { ...muster(m, s), done: "won", hp: 4, otherHP: hp };
    const before = s.salvage;
    settleVisit(s, result);
    deliver(s);
    assert.equal(s.salvage - before, hp === 4 ? 5 : 3);
    assert.match(guildStory(s, "keeper"), hp === 4 ? /table/ : /rough/);
  }
});
