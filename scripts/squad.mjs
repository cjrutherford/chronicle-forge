import assert from "node:assert/strict";
import { test } from "node:test";
import { build } from "esbuild";
import campaign from "../games/inheritance-of-stars/campaign.json" with { type: "json" };
import game from "../games/inheritance-of-stars/classic.json" with { type: "json" };
const { outputFiles } = await build({
  stdin: {
    contents:
      'export * from "./libs/engine/company";export * from "./libs/engine/campaign";export * from "./libs/engine/jobs";export * from "./libs/engine/squad"; export * from "./libs/runtime/choreography";export * from "./libs/runtime/guild-art"; export * from "./libs/runtime/viewport";export * from "./libs/project/weir"; export {neighbors,resizeMission,issue} from "./libs/project";export {pathTo,wheelLesson} from "./apps/player/guidance"',
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "esm",
});
const {
  guild,
  chapter,
  nextChapter,
  riverKit,
  holdTarget,
  bond,
  rank,
  equip,
  homecoming,
  member,
  switchTo,
  partyTurns,
  skill,
  storyIssue,
  incoming,
  beacons,
  advanceLine,
  currentLine,
  decide,
  awaitingDecision,
  endRound,
  activeCompanion,
  tonicRange,
  study,
  progress,
  reach,
  neighbors,
  allies,
  deployment,
  resizeMission,
  issue,
  splitWeir,
  beaconWatch,
  canHold,
  holdPosition,
  Viewport,
  projection,
  pathTo,
  wheelLesson,
  walk,
  range,
  stage,
  kits,
  guildPoses,
  guildFrame,
  launch,
  timing,
  impact,
  opponents,
  wait,
  muster,
  place,
  begin,
  order,
  resolve,
  forecast,
  formation,
} = await import(
  "data:text/javascript;base64," +
    Buffer.from(outputFiles[0].contents).toString("base64")
);
const k = { job: "scout", building: "", recruit: false };
const m = { ...game.missions[0], archer: undefined };
test("Formation, occupancy, AP, defense and turn order", () => {
  const draft = muster(m, k);
  assert.equal(place(draft, m, m.spawn), draft);
  const b = begin(place(draft, m, 40));
  assert.equal(b.other, 40);
  assert.equal(resolve(b, m, k, "move", 40), b);
  const guard = wait({ ...b, ap: 0, enemy: 32 }, m, k);
  assert.equal(guard.ap, m.ap);
  assert.deepEqual(order(guard, "Ren"), ["Vale", "Rival", "Ren"]);
  const ready = resolve(guard, m, k, "skill", guard.hero);
  const events = [];
  const next = wait(ready, m, k, (_, role, action) =>
    events.push({ role, ...action }),
  );
  assert.equal(events.length, 1);
  assert.equal(events[0].role, "Rival");
  assert.equal(events[0].target, 40);
  assert.equal(events[0].blocked, true);
  assert.equal(events[0].counter, true);
  assert.equal(next.turn, 2);
  assert.equal(next.otherHP, 6);
  assert.equal(next.foe, 2);
  assert.equal(next.braced, false);
});
test("Mark, rear and elevation bonuses agree with the forecast, tonics restore HP", () => {
  const b = {
    ...begin(muster(m, k)),
    hero: 10,
    enemy: 11,
    rivalFacing: 1,
    foe: 10,
    hp: 3,
  };
  b.tiles[10] = "high";
  const marked = resolve(b, m, k, "skill", 11);
  assert.match(forecast(marked, m, k, "shoot", 11).tip, /10 → 4 HP/);
  const shot = resolve(marked, m, k, "shoot", 11);
  assert.equal(shot.foe, 4);
  assert.equal(shot.marked, false);
  const healed = resolve(b, m, k, "item", 10);
  assert.equal(healed.hp, 6);
  assert.equal(healed.flasks, 1);
  assert.equal(resolve(healed, m, k, "item", 10), healed);
});
for (const mission of game.missions)
  test(mission.title + " squad extraction", () => {
    let b = begin(place(muster(mission, k), mission, 40));
    function play(mode, i) {
      const next = resolve(b, mission, k, mode, i);
      assert.notEqual(
        next,
        b,
        mode + " " + i + " " + forecast(b, mission, k, mode, i).tip,
      );
      b = next;
    }
    function round() {
      const guard = wait(b, mission, k);
      assert.equal(guard.family, b.family);
      b = wait(guard, mission, k);
    }
    play("move", 35);
    play("shoot", b.enemy);
    round();
    play("shoot", b.enemy);
    if (mission.trigger === "lift") {
      play("item", 35);
      round();
      play("move", 37);
      play("shoot", 31);
      round();
      play("shoot", 29);
      play("shoot", 29);
      round();
      play("shoot", 13);
      play("shoot", 13);
      round();
    }
    play("use", mission.trigger === "lift" ? 45 : 34);
    round();
    play("move", 13);
    round();
    if (mission.trigger === "drain") play("item", 13);
    if (!b.done) play("move", 14);
    for (let j = 0; j < 5 && !b.done; j++) round();
    assert.equal(b.done, "won");
  });
test("Independent marks, damage and removal after the rival falls", () => {
  const map = { ...m, archer: 42, sentry: 43, changes: [36], enemy: 40 };
  const b = begin(muster(map, k));
  assert.equal(formation(b, map).includes(42), false);
  const marked = resolve(b, map, k, "skill", 42);
  const shot = resolve(marked, map, k, "shoot", 43);
  assert.deepEqual(
    opponents(shot).map((e) => [e.hp, e.marked]),
    [
      [4, false],
      [3, true],
      [3, false],
    ],
  );
  assert.equal(resolve(shot, map, k, "move", 42), shot);
  const solo = resolve(
    { ...shot, ap: 5, enemy: -1, foe: 0 },
    map,
    k,
    "shoot",
    42,
  );
  assert.deepEqual(order(solo, "Ren"), ["Ren", "Vale", "Sentry"]);
  assert.equal(opponents(b)[1].marked, false);
});
test("Enemy actions run in order without occupying the same tile", () => {
  const map = game.missions[2];
  const b = begin(muster(map, k)),
    actions = [];
  const next = wait(wait(b, map, k), map, k, (frame, role) => {
    actions.push(role);
    const tiles = [
      frame.hero,
      frame.other,
      ...opponents(frame).map((e) => e.i),
    ];
    assert.equal(new Set(tiles).size, tiles.length);
  });
  assert.deepEqual(actions, ["Rival", "Archer", "Sentry"]);
  assert.equal(next.turn, 2);
  assert.equal(next.extras[1].i, map.sentry);
});
test("Rival moves, attacks and falls to a counter before turn handoff", () => {
  const queue = [],
    frames = [];
  const art = {
    frame: { name: 0 },
    setTexture(key, frame) {
      frames.push([key, frame]);
      return this;
    },
    setOrigin() {
      return this;
    },
    setDisplaySize() {
      return this;
    },
  };
  const scene = {
    tweens: {
      addCounter(event) {
        queue.push(event);
      },
    },
  };
  const actor = stage(scene, art, "enemy", 60);
  actor.walk(timing.enemyMove, false);
  actor.attack(timing.enemyRelease);
  actor.react(timing.counter, true);
  queue.sort((a, b) => a.delay - b.delay);
  for (const event of queue) event.onComplete();
  assert.deepEqual(frames, [
    ["poses", 4],
    ["poses", 5],
    ["poses", 6],
    ["poses", 7],
    ["sized-party", 0],
    ["poses", 13],
    ["poses", 14],
  ]);
  assert.ok(queue.at(-1).delay < timing.turn);
  assert.ok(timing.enemyMove < timing.enemyRelease);
  assert.ok(timing.enemyRelease < impact(false, "Rival"));
  assert.ok(impact(false, "Archer") < timing.counter);
  assert.ok(timing.release < impact(true) && impact(true) < impact(false));
});

test("Map size preserves legacy positions, protects crops and prevents row wrap", () => {
  for (const original of [...game.missions, game.frontier.tunnel]) {
    const m = structuredClone(original);
    assert.equal(issue(m), "");
    assert.equal(muster(m, k).width, 8);
    assert.equal(resizeMission(m, 17, 12), "");
    assert.equal(issue(m), "");
    assert.equal(m.tiles.length, 204);
    assert.equal(
      m.spawn,
      Math.floor(original.spawn / 8) * 17 + (original.spawn % 8),
    );
    assert.equal(resizeMission(m, 8, 8), "");
    assert.deepEqual(m, { ...original, width: 8, height: 8 });
  }
  const map = splitWeir(),
    before = structuredClone(map);
  for (const [x, y] of [
    [7, 16],
    [33, 16],
    [16.2, 16],
    [20, 8],
    [8, 16],
  ]) {
    assert.ok(resizeMission(map, x, y));
    assert.deepEqual(map, before);
  }
  assert.ok(issue({ ...map, width: 21 }));
  assert.ok(issue({ ...map, changes: [320] }));
  assert.deepEqual(neighbors(19, 20, 16), [39, 18]);
  assert.equal(range(19, 20, 20), 20);
  assert.equal(resizeMission(map, 32, 32), "");
  const b = muster(map, k);
  assert.equal(walk(b).length, 1024);
  assert.equal(walk(b)[b.hero - 32], Infinity); // Vale occupies this tile
  assert.deepEqual(pathTo(b, b.hero + 32), [b.hero, b.hero + 32]);
});

test("Map camera fits rectangular corners and keeps manual pan until actor changes", () => {
  for (const [w, h] of [
    [360, 510],
    [1200, 480],
  ]) {
    for (const [cols, rows] of [
      [8, 32],
      [20, 16],
      [32, 8],
      [32, 32],
    ]) {
      const nav = new Viewport();
      const { center, cell, rise } = projection(w, h, cols, rows, true, 0);
      for (const i of [0, cols - 1, cols * (rows - 1), cols * rows - 1]) {
        const p = center(i);
        assert.ok(p.x >= cell / 2 && p.x <= w - cell / 2);
        assert.ok(p.y >= cell * 0.8 && p.y <= h - cell * 0.5);
        assert.ok(nav.update(cols, rows, true, i));
        nav.move(
          (p.x - w / 2) / cell,
          (p.y - h * 0.48) / cell,
          cols,
          rows,
          rise,
        );
        assert.ok(Math.abs(p.x - nav.x * cell - w / 2) < 0.001);
        assert.ok(Math.abs(p.y - nav.y * cell - h * 0.48) < 0.001);
        assert.equal(nav.update(cols, rows, true, i), false);
      }
      nav.zoom = 0;
      assert.equal(nav.update(cols, rows, true, 0), false);
    }
  }
});

test("Map battle crosses the Split Weir with AI, both allies and escort", () => {
  const map = splitWeir();
  assert.equal(issue(map), "");
  let b = begin(muster(map, k));
  assert.equal(walk(b)[98], Infinity);
  function play(mode, i) {
    const next = resolve(b, map, k, mode, i);
    assert.notEqual(next, b, mode + " " + i);
    b = next;
  }
  function round() {
    b = wait(wait(b, map, k), map, k);
  }
  play("move", 225);
  round();
  assert.equal(b.enemy, 205);
  play("shoot", 205);
  play("shoot", 205);
  play("move", 185);
  round();
  play("use", 165);
  assert.ok(map.changes.every((i) => b.tiles[i] === "bridge"));
  play("move", 167);
  round();
  play("move", 110);
  round();
  play("move", 111);
  play("shoot", 152);
  play("shoot", 152);
  round();
  play("move", 114);
  round();
  play("skill", 115);
  play("shoot", 115);
  play("shoot", 115);
  round();
  play("move", 98);
  round();
  assert.equal(b.done, "won");
  assert.equal(b.family, -1);
});

test("Party deployment, rotation, healing and enemy targeting include Nell", () => {
  const map = { ...splitWeir(), partySize: 3 };
  const draft = muster(map, k);
  assert.equal(issue(map), "");
  assert.equal(allies(draft).length, 3);
  const choose = { ...draft, placingWing: true };
  assert.equal(place(choose, map, draft.other), choose);
  const pos = deployment(choose, map).at(-1);
  const b = begin(place(choose, map, pos));
  assert.equal(walk(b)[pos], Infinity);
  const vale = wait(b, map, k),
    nell = wait(vale, map, k);
  assert.ok(vale.guard && nell.gunner);
  assert.equal(nell.hero, pos);
  assert.equal(nell.ap, map.ap);
  assert.deepEqual(order(nell, "Ren"), [
    "Nell",
    "Rival",
    "Archer",
    "Sentry",
    "Ren",
    "Vale",
  ]);
  const next = wait(nell, map, k);
  assert.equal(next.hero, b.hero);
  assert.equal(next.turn, 2);
  const hurt = { ...b, wingHP: 2, wing: b.hero + 1 };
  assert.equal(resolve(hurt, map, k, "item", hurt.wing).wingHP, 5);
  const target = {
    ...nell,
    hero: 100,
    wing: 201,
    other: 202,
    enemy: 101,
    hp: 2,
    extras: [],
  };
  const after = wait(target, map, k);
  assert.equal(after.wing, -1);
  assert.equal(after.done, "");
  assert.equal(wait(wait(after, map, k), map, k).turn, 3);
});

test("Terrain costs, guidance and cover apply to both sides", () => {
  const map = splitWeir(),
    b = begin(muster(map, k));
  b.tiles[b.hero + 1] = "mud";
  assert.equal(walk(b)[b.hero + 1], 2);
  b.tiles[b.hero] = "stairs";
  b.tiles[b.hero + 1] = "high";
  assert.equal(walk(b)[b.hero + 1], 1);
  assert.deepEqual(pathTo(b, b.hero + 1), [b.hero, b.hero + 1]);
  b.tiles[b.hero] = "low";
  assert.equal(walk(b)[b.hero + 1], 2);
  b.enemy = b.hero + 2;
  b.tiles[b.enemy] = "brush";
  assert.match(forecast(b, map, k, "shoot", b.enemy).tip, /Cover/);
  assert.equal(resolve(b, map, k, "shoot", b.enemy).foe, 3);
  const archer = { ...b.extras[0], i: b.enemy };
  b.enemy = -1;
  b.extras = [archer];
  b.other = -1;
  b.otherHP = 0;
  b.tiles[b.hero] = "brush";
  b.tiles[archer.i] = "low";
  b.tiles[b.hero + 1] = "low";
  const result = wait(b, map, k);
  assert.equal(result.hp, 6);
  assert.match(result.note, /Cover/);
});

test("Objectives require a clear beacon or the last enemy, independent of escort", () => {
  for (const rout of [false, true]) {
    const map = beaconWatch(rout);
    assert.equal(issue(map), "");
    let b = begin(muster(map, k));
    assert.equal(b.family, -1);
    const play = (mode, i) => {
      const next = resolve(b, map, k, mode, i);
      assert.notEqual(next, b);
      b = next;
    };
    const end = () => {
      b = wait(b, map, k);
    };
    play("move", 115);
    end();
    play("move", 100);
    end();
    play("move", 151);
    end();
    for (let j = 0; j < 3; j++) play("shoot", 84);
    end();
    play("move", 86);
    end();
    play("move", 119);
    play("shoot", 72);
    end();
    play("move", 101);
    end();
    play("shoot", 70);
    play("move", 87);
    end();
    assert.equal(canHold(b, map), false);
    play("shoot", 72);
    play("shoot", 72);
    if (!rout) {
      assert.equal(b.done, "");
      assert.equal(canHold(b, map), true);
      const result = holdPosition(b, map, k);
      end();
      assert.equal(b.held, 1);
      end();
      end();
      end();
      assert.equal(b.held, 2);
      const vacant = wait(
        wait(wait({ ...b, other: 85 }, map, k), map, k),
        map,
        k,
      );
      assert.equal(vacant.held, 0);
      const contested = wait(
        wait(wait({ ...b, enemy: 88, foe: 4, otherHP: 6 }, map, k), map, k),
        map,
        k,
      );
      assert.equal(contested.held, 0);
      end();
      end();
      end();
      assert.deepEqual(b, result);
    }
    assert.equal(b.done, "won");
  }
});

test("Guild training costs days once and only the equipped mastery applies", () => {
  const s = { ...k, ...progress(), day: 1, points: 2, phase: "battle" };
  study(s, "ranger");
  assert.equal(s.job, "scout");
  s.phase = "work";
  study(s, "ranger");
  assert.equal(s.day, 2);
  study(s, "ranger", true);
  study(s, "ranger", true);
  assert.equal(s.points, 1);
  const map = campaign.missions[0],
    b = begin(muster(map, s));
  assert.equal(reach(b, map), map.reach + 2);
  const rival = b.hero + 4;
  b.enemy = rival;
  b.tiles[rival] = "brush";
  assert.match(forecast(b, map, s, "shoot", rival).tip, /Longshot/);
  assert.equal(resolve(b, map, s, "shoot", rival).foe, 1);
  study(s, "machinist");
  study(s, "machinist", true);
  assert.equal(s.trained, true);
  assert.equal(s.day, 4);
  assert.equal(s.points, 0);
  const tech = begin(muster(map, s));
  tech.enemy = tech.hero + 2;
  assert.equal(resolve(tech, map, s, "skill", tech.enemy).foe, 2);
  study(s, "scout");
  study(s, "scout", true);
  assert.equal(muster(map, s).ap, map.ap);
  s.points++;
  study(s, "scout", true);
  assert.equal(muster(map, s).ap, map.ap + 1);
  study(s, "ranger");
  assert.equal(s.day, 4);
  assert.equal(muster(map, s).ap, map.ap);
});
test("Guild medic has an independent turn, ranged tonics and a protected deployment slot", () => {
  const map = { ...campaign.missions[1], partySize: 4 },
    draft = muster(map, k);
  assert.equal(allies(draft).length, 4);
  assert.equal(draft.flasks, 4);
  const choose = { ...draft, placingAid: true };
  assert.equal(place(choose, map, draft.wing), choose);
  let b = begin({ ...draft, hp: 2, aid: draft.hero + 3 });
  assert.equal(walk(b)[b.aid], Infinity);
  for (let i = 0; i < 3; i++) b = wait(b, map, k);
  assert.ok(b.medic);
  assert.equal(b.turn, 1);
  b = resolve(b, map, k, "item", draft.hero);
  assert.equal(b.aidHP, 5);
  assert.equal(b.flasks, 3);
  b = wait(b, map, k);
  assert.equal(b.turn, 2);
  assert.equal(b.hero, draft.hero);
  assert.equal(b.hp, 5);
});
import { chapterPaths, tidePaths } from "./routes.mjs";
for (const [index, paths] of chapterPaths.entries())
  for (const [guest, path] of paths.entries()) {
    test(
      "Chapter " +
        (index + 1) +
        (guest ? " with guest guide" : index ? " with Iri" : " rescue"),
      () => {
        const map = { ...campaign.missions[index] };

        assert.equal(issue(map), "");
        assert.ok(map.briefing && map.hint && map.aftermath);
        const kit =
          index && !guest
            ? { ...k, recruit: true, job: "ranger", mastered: ["ranger"] }
            : k;
        let b = begin(muster(map, kit, undefined, !!guest));
        for (const step of path.split(" ")) {
          const next =
            step === "w"
              ? wait(b, map, kit)
              : resolve(
                  b,
                  map,
                  kit,
                  { i: "item", u: "use", s: "shoot", m: "move" }[step[0]],
                  Number(step.slice(1)),
                );
          assert.notEqual(b, next, step);
          b = next;

          if (awaitingDecision(b, map)) b = decide(b, map, index ? 0 : 1);
        }
        assert.equal(b.done, "won");
      },
    );
  }
test("Company deployment keeps a lane open and preserves identity through eight turns", () => {
  for (const map of campaign.missions.slice(1))
    for (const guest of [true, false]) {
      const draft = muster(map, k, undefined, guest);
      const roster = allies(draft);
      assert.equal(
        new Set(roster.map((a) => a.i)).size,
        map.partySize - Number(guest),
      );
      assert.equal(
        roster.some((a) => a.id === "medic"),
        !guest,
      );
      assert.ok(walk(draft).some((cost) => cost > 0 && cost <= draft.ap));
      for (const u of draft.team) assert.equal(walk(draft)[u.i], Infinity);
      const chosen = { ...draft, placingTeam: draft.team.length - 1 };
      const spare = deployment(chosen, map).find(
        (i) => !roster.some((a) => a.i === i),
      );
      assert.equal(place(chosen, map, draft.other), chosen);
      assert.equal(place(chosen, map, spare).team.at(-1).i, spare);
      const initial = begin({ ...draft, hp: 4 });
      let b = initial;
      for (const a of roster) {
        assert.equal(allies(b)[0].id, a.id);
        assert.equal(allies(b).find((a) => a.id === "leader").hp, 4);
        const unit = activeCompanion(b);
        if (unit) assert.equal(reach(b, map), unit.range);
        if (a.id === "tess") assert.equal(tonicRange(b), 3);
        b = wait(b, map, k);
      }
      assert.equal(b.turn, 2);
      assert.deepEqual(endRound(initial, map, k), b);
    }
});
test("Decision stops the turn and applies exactly one consequence", () => {
  const [reservoir, road] = campaign.missions;
  const gate = { ...begin(muster(reservoir, k)), open: true };
  assert.ok(awaitingDecision(gate, reservoir));
  assert.equal(wait(gate, reservoir, k), gate);
  assert.equal(endRound(gate, reservoir, k), gate);
  assert.equal(resolve(gate, reservoir, k, "move", gate.hero + 1), gate);
  const lit = decide(gate, reservoir, 0);
  assert.equal(lit.escortBonus, 2);
  assert.equal(decide(lit, reservoir, 1), lit);
  assert.ok(opponents(decide(gate, reservoir, 1)).every((e) => e.marked));
  assert.ok(opponents(gate).every((e) => !e.marked));
  const start = begin(muster(road, k));
  assert.equal(decide(start, road, 0), start);
  const next = endRound(start, road, k);
  const supplies = decide(next, road, 0);
  assert.equal(supplies.flasks, next.flasks + 2);
  assert.equal(decide(supplies, road, 0), supplies);
  assert.ok(issue({ ...road, decision: reservoir.decision }));
});
test("Company casualties skip their turn and free their tile", () => {
  const map = campaign.missions[2];
  const b = begin(muster(map, k));
  const orla = b.team[0];
  b.team[0] = { ...orla, hp: 1 };
  b.enemy = neighbors(orla.i, map.width, map.height).find(
    (i) => !allies(b).some((a) => a.i === i),
  );
  b.extras = [];
  const next = endRound(b, map, k);
  assert.equal(next.team[0].i, -1);
  assert.ok(!order(next, "Ren").includes("Orla"));
  let turn = next;
  for (let i = 0; i < 4; i++) turn = wait(turn, map, k);
  assert.equal(activeCompanion(turn).id, "fen");
});
test("Patrol copies have independent damage, movement and marks", () => {
  const map = campaign.missions[2];
  let b = begin(muster(map, k));
  const archers = opponents(b).filter((e) => e.role === "Archer");
  assert.equal(archers.length, 2);
  const target = archers[1];
  b = { ...b, hero: target.i + 1 };
  const mark = resolve(b, map, k, "skill", target.i);
  assert.deepEqual(
    opponents(mark)
      .filter((e) => e.marked)
      .map((e) => e.i),
    [target.i],
  );
  const hit = resolve(mark, map, k, "shoot", target.i);
  assert.deepEqual(
    opponents(hit).filter((e) => e.role === "Archer"),
    [archers[0]],
  );
  const frames = [];
  endRound(b, map, k, (frame, role, action) => {
    frames.push(action.from);
    const units = [...opponents(frame), ...allies(frame)];
    assert.equal(new Set(units.map((u) => u.i)).size, units.length);
  });
  assert.deepEqual(
    frames,
    opponents(b).map((e) => e.i),
  );
});
test("Patrol schedule survives reload, delays a rout and permits interception", () => {
  const map = {
    ...campaign.missions[2],
    patrols: [{ i: 184, round: 3, role: "Rival" }],
  };
  const b = { ...begin(muster(map, k)), enemy: -1, extras: [] };
  const second = JSON.parse(JSON.stringify(endRound(b, map, k)));
  assert.equal(second.done, "");
  const third = endRound(second, map, k);
  assert.equal(third.turn, 3);
  assert.equal(third.done, "");
  assert.equal(opponents(third)[0].i, 184);
  assert.equal(incoming(third, map).length, 0);
  assert.equal(opponents(endRound(third, map, k)).length, 1);
  const blocked = endRound({ ...second, other: 184 }, map, k);
  assert.equal(blocked.done, "won");
  assert.equal(opponents(blocked).length, 0);
});
test("Twin beacons need two simultaneous holders and reset on either contest", () => {
  const map = { ...campaign.missions[1], decision: undefined, patrols: [] };
  const b = {
    ...begin(muster(map, k)),
    enemy: -1,
    extras: [],
    hero: map.tiles.indexOf("exit"),
  };
  assert.equal(endRound(b, map, k).held, 0);
  assert.equal(canHold(b, map), false);
  const held = endRound({ ...b, other: map.secondBeacon }, map, k);
  assert.equal(held.held, 1);
  assert.ok(canHold(held, map));
  assert.equal(endRound({ ...held, other: b.other }, map, k).held, 0);
  for (const { i } of beacons(held, map)) {
    const enemy = i + 1;
    assert.equal(endRound({ ...held, enemy }, map, k).held, 0);
  }
  assert.equal(holdPosition(held, map, k).done, "won");
});
test("Patrol and beacon authoring rejects conflicts and preserves resized positions", () => {
  const map = structuredClone(campaign.missions[1]);
  assert.ok(issue({ ...map, secondBeacon: map.patrols[0].i }));
  assert.ok(issue({ ...map, patrols: [{ i: 325, role: "Archer", round: 0 }] }));
  const before = structuredClone(map);
  assert.equal(resizeMission(map, 24, 18), "");
  assert.equal(map.secondBeacon, 353);
  assert.equal(issue(map), "");
  assert.equal(resizeMission(map, 22, 18), "");
  assert.deepEqual(map, before);
});
test("Dialogue follows the selected answer, survives reload and never consumes AP", () => {
  const map = campaign.missions[0];
  const start = { ...begin(muster(map, k)), open: true };
  const stones = decide(start, map, 0);
  const patrol = decide(start, map, 1);
  assert.equal(currentLine(stones, map).speaker, "Iri");
  assert.equal(currentLine(patrol, map).speaker, "Vale");
  const reply = JSON.parse(JSON.stringify(advanceLine(stones)));
  assert.equal(currentLine(reply, map).speaker, "Ren");
  assert.deepEqual(advanceLine(reply), advanceLine(stones, true));
  assert.equal(currentLine(advanceLine(reply), map), undefined);
  assert.equal(reply.ap, start.ap);
  assert.deepEqual(start.events, []);
});
test("Dialogue responds to patrol interception and awards a single tonic even when skipped", () => {
  const map = {
    ...campaign.missions[2],
    patrols: [
      { i: 184, role: "Archer", round: 2 },
      { i: 402, role: "Rival", round: 3 },
    ],
  };
  const b = begin(muster(map, k));
  const arrival = endRound(b, map, k);
  assert.deepEqual(arrival.events, ["arrival"]);
  const blocked = endRound({ ...b, other: 184 }, map, k);
  assert.deepEqual(blocked.events, ["intercept"]);
  assert.equal(blocked.flasks, b.flasks + 1);
  const again = endRound({ ...advanceLine(blocked, true), other: 402 }, map, k);
  assert.equal(again.flasks, blocked.flasks);
  assert.equal(currentLine(again, map), undefined);
});
test("Dialogue interrupts automatic holding once and validates the authored triggers", () => {
  const map = { ...campaign.missions[1], patrols: [] };
  const b = {
    ...begin(muster(map, k)),
    decisionIndex: 1,
    enemy: -1,
    extras: [],
    hero: map.tiles.indexOf("exit"),
    other: map.secondBeacon,
  };
  const first = holdPosition(b, map, k);
  assert.equal(first.held, 1);
  assert.equal(first.flasks, b.flasks + 1);
  assert.equal(currentLine(first, map).speaker, "Iri");
  assert.equal(holdPosition(advanceLine(first, true), map, k).done, "won");
  assert.ok(issue({ ...map, holdRounds: 1 }));
  assert.ok(issue({ ...map, exchanges: [...map.exchanges, map.exchanges[0]] }));
  assert.ok(issue({ ...map, exchanges: [{ ...map.exchanges[0], line: " " }] }));
});

const trainingGround = {
  ...campaign.missions[2],
  patrols: [],
  decision: undefined,
};
function practice(id, gear = {}) {
  let b = begin({ ...muster(trainingGround, k), gear });
  for (let j = 0; j < 8 && member(b) !== id; j++)
    b = wait(b, trainingGround, k);
  assert.equal(member(b), id);
  return {
    ...b,
    hero: 100,
    tiles: b.tiles.map(() => "low"),
    enemy: 102,
    extras: [
      { role: "Archer", i: 103, hp: 3, post: 103, marked: false, facing: 1 },
    ],
  };
}
test("Companion goals require successful actions and a victory before a permanent answer", () => {
  const b = { ...practice("guard"), other: 101 };
  const g = guild();
  assert.equal(rank(g, "guard"), 0);
  assert.equal(resolve(b, trainingGround, k, "skill", 101), b);
  const brace = resolve(b, trainingGround, k, "skill", 100);
  assert.deepEqual(brace.goals, ["guard"]);
  assert.equal(homecoming(g, { ...brace, done: "lost" }), g);
  assert.equal(equip(g, "guard", "guard"), g);
  const won = homecoming(g, { ...brace, done: "won" });
  assert.equal(rank(won, "guard"), 2);
  assert.equal(rank(won, "gunner"), 1);
  assert.equal(bond(won, "gunner", 0), won);
  const trusted = bond(won, "guard", 0);
  assert.equal(rank(trusted, "guard"), 3);
  assert.equal(bond(trusted, "guard", 1), trusted);
  const kit = equip(equip(trusted, "guard", "guard"), "leader", "guard");
  assert.deepEqual(JSON.parse(JSON.stringify(kit)).gear, { leader: "guard" });
  assert.equal(storyIssue(campaign.company), "");
  assert.ok(
    storyIssue({
      ...campaign.company,
      guard: { ...campaign.company.guard, replies: [] },
    }),
  );
});
test("Companion area abilities preview and resolve by position, independently of role", () => {
  for (const [id, title] of [
    ["orla", "Flare"],
    ["fen", "Skewer"],
    ["bram", "Blast"],
    ["gunner", "Overload"],
  ]) {
    const b = practice(id);
    assert.equal(skill(b, k), title);
    const i = id === "orla" ? 103 : 102;
    const preview = forecast(b, trainingGround, k, "skill", i);
    assert.ok(preview.valid);
    assert.match(preview.tip, new RegExp(title));
    const after = resolve(b, trainingGround, k, "skill", i);
    assert.deepEqual(after.goals, [id]);
    assert.equal(after.ap, b.ap - 2);
    assert.equal(after.marked, true);
    assert.equal(after.foe, id === "bram" || id === "gunner" ? 3 : 4);
    assert.equal(after.extras[0].hp, id === "fen" ? 1 : id === "bram" ? 2 : 3);
    assert.equal(after.extras[0].marked, id === "orla");
    assert.equal(b.extras[0].hp, 3);
  }
  const fen = practice("fen");
  fen.extras[0].i = 126;
  assert.equal(resolve(fen, trainingGround, k, "skill", 102).extras[0].hp, 3);
});
test("Companion equipment follows the wearer and forecasts healing and damage", () => {
  const map = trainingGround;
  const armed = practice("leader", { guard: "lens" });
  assert.equal(reach(armed, map), map.reach);
  assert.equal(reach(wait(armed, map, k), map), 2);
  for (const [id, item, hp] of [
    ["medic", "wrap", 5],
    ["tess", "wrap", 6],
    ["tess", undefined, 5],
    ["medic", "tess", 6],
  ]) {
    const b = { ...practice(id, { [id]: item }), other: 101, otherHP: 1 };
    assert.match(forecast(b, map, k, "item", 101).tip, new RegExp("→ " + hp));
    const treated = resolve(b, map, k, "item", 101);
    assert.equal(treated.otherHP, hp);
    assert.deepEqual(treated.goals, [id]);
  }
  assert.equal(tonicRange(practice("medic", { medic: "medic" })), 5);
  for (const item of ["bram", "fen", "gunner", "orla"]) {
    const b = practice("orla", { orla: item });
    b.enemy = 101;
    b.marked = item === "bram";
    if (item === "gunner") b.tiles[b.hero] = "high";
    if (item === "orla") b.tiles[b.enemy] = "brush";
    b.rivalFacing = -1;
    const plain = resolve({ ...b, gear: {} }, map, k, "shoot", 101);
    const hit = resolve(b, map, k, "shoot", 101);
    assert.equal(hit.foe, plain.foe - 1, item);
    assert.match(
      forecast(b, map, k, "shoot", 101).tip,
      new RegExp("→ " + hit.foe),
    );
  }
  const duel = {
    ...practice("leader", { leader: "guard" }),
    enemy: 101,
    extras: [],
  };
  assert.equal(endRound(duel, map, k).hp, 5);
  assert.equal(endRound({ ...duel, gear: {} }, map, k).hp, 4);
});

test("Advanced jobs require mastery and charge training days only once", () => {
  for (const [base, job, days] of [
    ["scout", "vanguard", 1],
    ["machinist", "artificer", 2],
    ["ranger", "warden", 1],
  ]) {
    const s = { ...progress(), ...k, day: 1, phase: "work", points: 2 };
    study(s, job);
    assert.equal(s.job, "scout");
    study(s, base);
    study(s, base, true);
    const day = s.day;
    study(s, job);
    assert.equal(s.day, day + days);
    assert.equal(s.job, job);
    study(s, job, true);
    const restored = JSON.parse(JSON.stringify(s));
    study(restored, "scout");
    study(restored, job);
    assert.equal(restored.job, job);
    assert.equal(restored.day, day + days);
    assert.deepEqual(restored.mastered, [base, job]);
    assert.equal(restored.points, 0);
  }
});
test("Advanced Rally heals adjacent allies and respects the health cap", () => {
  const b = {
    ...practice("leader"),
    leaderJob: "vanguard",
    other: 101,
    otherHP: 2,
    wing: 124,
    wingHP: 5,
    aid: 98,
    aidHP: 3,
  };
  for (const mastery of [false, true]) {
    const n = resolve(
      { ...b, mastery },
      trainingGround,
      { ...k, job: b.leaderJob },
      "skill",
      102,
    );
    assert.equal(n.otherHP, mastery ? 4 : 3);
    assert.equal(n.wingHP, 6);
    assert.equal(n.aidHP, 3);
    assert.equal(n.flasks, b.flasks);
    assert.ok(n.marked);
  }
});
test("Advanced Arc reaches a second ring only with Cascade", () => {
  const start = practice("leader");
  const b = {
    ...start,
    leaderJob: "artificer",
    extras: [
      ...start.extras,
      { ...start.extras[0], i: 104, patrol: 104, post: 104 },
    ],
  };
  for (const mastery of [false, true]) {
    const n = resolve(
      { ...b, mastery },
      trainingGround,
      { ...k, job: b.leaderJob },
      "skill",
      102,
    );
    assert.equal(n.foe, b.foe - 1);
    assert.deepEqual(
      n.extras.map((x) => x.hp),
      [2, mastery ? 2 : 3],
    );
    assert.ok(n.marked);
  }
});
test("Advanced Pin prevents movement for one phase but allows adjacent attacks", () => {
  const b = {
    ...practice("leader"),
    leaderJob: "warden",
    extras: [],
    mastery: true,
  };
  const kit = { ...k, job: b.leaderJob };
  const pin = resolve(b, trainingGround, kit, "skill", 102);
  assert.equal(pin.foe, b.foe - 1);
  assert.deepEqual(pin.pins, [102]);
  const next = endRound(pin, trainingGround, kit);
  assert.equal(next.enemy, 102);
  assert.deepEqual(next.pins, []);
  assert.equal(next.hp, 6);
  assert.ok(endRound(next, trainingGround, kit).enemy !== 102);
  const close = resolve(
    { ...b, enemy: 101 },
    trainingGround,
    kit,
    "skill",
    101,
  );
  assert.ok(endRound(close, trainingGround, kit).hp < 6);
});

test("Guild sprites retain their own equipment through attack and recovery", () => {
  const indices = new Set();
  assert.deepEqual(
    kits.map((k) => k.kind),
    [
      "orla",
      "fen",
      "tess",
      "bram",
      "engineer",
      "ranger",
      "vanguard",
      "artificer",
      "warden",
    ],
  );
  for (const { kind } of kits) {
    for (const pose of guildPoses) indices.add(guildFrame(kind, pose));
    const frames = [],
      queue = [];
    const image = {
      frame: { name: guildFrame(kind, "idle") },
      setTexture(key, i) {
        frames.push([key, i]);
        return this;
      },
      setOrigin() {
        return this;
      },
      setDisplaySize() {
        return this;
      },
    };
    const actor = stage(
      { tweens: { addCounter: (event) => queue.push(event) } },
      image,
      kind,
      64,
    );
    actor.attack(timing.release);
    queue.forEach((e) => e.onComplete());
    assert.deepEqual(
      frames,
      ["wind", "release", "idle"].map((p) => ["guild", guildFrame(kind, p)]),
    );
    assert.equal(queue[1].delay, timing.release);
  }
  assert.deepEqual(
    [...indices].sort((a, b) => a - b),
    Array.from({ length: 81 }, (_, i) => i),
  );
  assert.equal(guildFrame("machinist", "idle"), -1);
});
test("Guild projectiles land on the hit beat and only thrown items arc upward", () => {
  for (const { kind } of kits) {
    const points = [];
    let tween,
      removed = false;
    const bolt = new Proxy(
      {
        setPosition(x, y) {
          points.push([x, y]);
          return this;
        },
        destroy() {
          removed = true;
        },
      },
      { get: (o, key) => o[key] ?? (() => bolt) },
    );
    launch(
      {
        add: { graphics: () => bolt },
        tweens: { addCounter: (t) => (tween = t) },
      },
      kind,
      60,
      { x: 10, y: 80 },
      { x: 110, y: 77 },
    );
    assert.equal(tween.delay + tween.duration, timing.shot);
    for (const t of [0, 0.5, 1]) tween.onUpdate({ getValue: () => t });
    assert.deepEqual(points[0], [10, 56]);
    assert.deepEqual(points[2], [110, 56]);
    assert.equal(points[1][1] < 56, kind === "tess" || kind === "bram");
    tween.onComplete();
    assert.ok(removed);
  }
});

test("Tideglass requires power even when both lamps are occupied", () => {
  const m = structuredClone(campaign.missions[3]);
  assert.equal(issue(m), "");
  assert.match(
    issue({ ...m, tiles: m.tiles.map((t) => (t === "gate" ? "low" : t)) }),
    /gate/,
  );
  const isolated = m.tiles.slice();
  for (const i of neighbors(isolated.indexOf("gate"), 30, 24))
    isolated[i] = "wall";
  assert.match(issue({ ...m, tiles: isolated }), /control/);
  const quiet = { ...m, patrols: [], decision: undefined };
  let b = {
    ...begin(muster(quiet, k)),
    hero: m.tiles.indexOf("exit"),
    other: m.secondBeacon,
    enemy: -1,
    extras: [],
  };
  assert.equal(canHold(b, quiet), false);
  assert.equal(endRound(b, quiet, k).held, 0);
  assert.equal(endRound({ ...b, open: true }, quiet, k).held, 1);
});
test("Tideglass opens the fords, splits eight allies and wins under patrol pressure", () => {
  const m = structuredClone(campaign.missions[3]);
  let b = begin({ ...muster(m, k), gear: {} });
  assert.equal(allies(b).length, 8);
  for (const step of tidePaths[0].split(" ")) {
    const next =
      step === "w"
        ? wait(b, m, k)
        : resolve(
            b,
            m,
            k,
            { m: "move", s: "shoot", u: "use" }[step[0]],
            Number(step.slice(1)),
          );
    assert.notEqual(b, next, step);
    b = next;
    if (awaitingDecision(b, m)) {
      assert.ok(m.changes.every((i) => b.tiles[i] === "bridge"));
      assert.equal(decide(b, m, 1).flasks, b.flasks + 2);
      b = decide(b, m, 0);
    }
    if (currentLine(b, m)) b = advanceLine(b, true);
  }
  assert.equal(b.held, 2);
  assert.equal(b.done, "won");
  assert.equal(b.turn, 6);
});

test("River fork plays both missions in order and grants aid only on the return leg", () => {
  assert.deepEqual(nextChapter(campaign, 1), { index: 2, phase: "fork" });
  for (const tideFirst of [false, true]) {
    const first = chapter(campaign, 2, tideFirst);
    assert.equal(first.slot, tideFirst ? 3 : 2);
    assert.equal(first.aid, undefined);
    const state = JSON.parse(
      JSON.stringify({ ...nextChapter(campaign, 2), tideFirst }),
    );
    assert.equal(state.phase, "train");
    const last = chapter(campaign, state.index, state.tideFirst);
    assert.equal(last.slot, tideFirst ? 2 : 3);
    assert.equal(last.aid, tideFirst ? "tonics" : "starter");
    assert.deepEqual(nextChapter(campaign, state.index), {
      phase: "train",
      index: 4,
    });
    assert.equal(chapter(campaign, 4, tideFirst).mission.id, "salt-archive");
    assert.equal(chapter(campaign, 5, tideFirst).mission.id, "last-engine");
    assert.equal(nextChapter(campaign, 5).phase, "vote");
    if (!tideFirst) {
      const m = last.mission,
        gate = m.tiles.indexOf("gate");
      const b = { ...begin(muster(m, k)), hero: gate + 120 };
      assert.equal(resolve(b, m, k, "use", gate), b);
      const n = resolve(b, m, riverKit(k, last.aid), "use", gate);
      assert.equal(n.ap, b.ap - 1);
      assert.ok(awaitingDecision(n, m));
    }
  }
  assert.equal(nextChapter(game, 2).phase, "vote");
  assert.equal(
    nextChapter({ ...campaign, riverFork: false }, 1).phase,
    "train",
  );
  assert.equal(
    nextChapter({ ...campaign, campaign: false }, 0).phase,
    "finished",
  );
});
test("Tideglass skiff decision changes the hold target across reload and dialogue", () => {
  const m = structuredClone(campaign.missions[3]);
  m.patrols = [];
  const ready = {
    ...begin(muster(m, k)),
    open: true,
    hero: m.tiles.indexOf("exit"),
    other: m.secondBeacon,
    enemy: -1,
    extras: [],
  };
  const b = JSON.parse(JSON.stringify(decide(ready, m, 1)));
  assert.equal(currentLine(b, m).speaker, "Tess");
  assert.equal(holdTarget(b, m), 3);
  assert.equal(holdTarget(decide(ready, m, 0), m), 2);
  const one = endRound(advanceLine(b, true), m, k);
  const two = endRound(advanceLine(one, true), m, k);
  assert.equal(two.held, 2);
  assert.equal(two.done, "");
  assert.equal(endRound(two, m, k).done, "won");
  m.decision.choices[1].holdRounds = 10;
  assert.match(issue(m), /rounds/);
});

test("Reservoir guide reaches a legal wheel position and prompts an AP handoff", () => {
  const m = campaign.missions[0],
    start = begin(muster(m, k));
  const lesson = wheelLesson(start, m, k);
  assert.equal(lesson.path[0], start.hero);
  const at = resolve(start, m, k, "move", lesson.path.at(-1));
  assert.notEqual(at, start);
  assert.match(wheelLesson(at, m, k).tip, /Wait|Drain/);
  assert.equal(wheelLesson(wait(at, m, k), m, k), undefined);
  assert.equal(wheelLesson({ ...at, open: true }, m, k), undefined);
});
test("Switching clears a bottleneck and preserves each unit’s AP, HP and position", () => {
  const map = {
    ...m,
    tiles: Array.from({ length: 64 }, (_, i) =>
      [8, 9, 10, 11, 17, 18, 19].includes(i) ? "low" : "wall",
    ),
    spawn: 8,
    enemy: 19,
    objective: "rout",
    family: -1,
    ap: 5,
    partySize: 2,
  };
  const a = { ...begin(muster(map, k)), other: 9, otherHP: 4, hp: 5, ap: 3 };
  assert.equal(walk(a)[10], Infinity);
  const vale = switchTo(a, map, 9);
  assert.equal(vale.hp, 4);
  const moved = resolve(vale, map, k, "move", 17);
  assert.equal(moved.hero, 17);
  const ren = switchTo(JSON.parse(JSON.stringify(moved)), map, 8);
  assert.deepEqual([ren.hp, ren.ap, ren.other], [5, 3, 17]);
  const ahead = resolve(ren, map, k, "move", 10);
  assert.equal(ahead.ap, 1);
  const back = switchTo(ahead, map, 17);
  assert.equal(back.ap, 4);
  const finished = wait(back, map, k);
  assert.equal(finished.ap, 1);
  assert.equal(switchTo(finished, map, 17), finished);
  assert.equal(finished.turn, 1);
  const next = wait(finished, map, k);
  assert.equal(next.turn, 2);
  assert.equal(next.ap, 5);
  assert.equal(next.bank, undefined);
});
test("Eight allies can act in reverse order with one patrol phase", () => {
  const map = campaign.missions[2];
  let b = begin(muster(map, k));
  const units = partyTurns(b, map.ap, "Ren");
  assert.equal(units.length, 8);
  for (const unit of units.reverse()) {
    b = switchTo(b, map, unit.i);
    assert.equal(member(b), unit.id);
    assert.equal(b.turn, 1);
  }
  assert.equal(endRound(b, map, k).turn, 2);
});

test("Brace can protect adjacent allies, protect only the guard or block without countering", () => {
  const base = {
    ...begin(muster(m, k)),
    hero: 41,
    other: 40,
    enemy: 42,
    braced: true,
    tiles: Array(64).fill("low"),
  };
  const guard = (braceTrigger, enemy = 42) => {
    const events = [];
    wait(
      { ...base, enemy, bank: { guard: 0 } },
      { ...m, braceTrigger, priority: "leader" },
      k,
      (_, role, event) => events.push(event),
    );
    return events[0];
  };
  assert.equal(guard("nearby").blocked, true);
  assert.equal(guard("self").blocked, undefined);
  assert.equal(guard("block", 32).counter, undefined);
  assert.equal(guard("block", 32).blocked, true);
});
test("The Last Engine shields the captain from shots and splash until activation", () => {
  const m = campaign.missions[5];
  assert.equal(issue(m), "");
  const b = begin(muster(m, { ...k, job: "artificer" }));
  assert.equal(b.foe, 12);
  b.hero = b.enemy - 1;
  assert.match(forecast(b, m, k, "shoot", b.enemy).tip, /shielded/);
  assert.equal(resolve(b, m, k, "skill", b.enemy), b);
  b.extras[0].i = b.enemy + 1;
  const splash = resolve(b, m, k, "skill", b.enemy + 1);
  assert.notEqual(splash, b);
  assert.equal(splash.foe, 12);
  assert.ok(
    resolve({ ...b, open: true, decisionIndex: 0 }, m, k, "shoot", b.enemy)
      .foe < 12,
  );
});
test("The Salt Archive requires the leader at the exit even when another ally is active", () => {
  const m = campaign.missions[4];
  assert.equal(issue(m), "");
  const b = begin(muster(m, k));
  const exit = m.tiles.indexOf("exit");
  const near = {
    ...b,
    guard: true,
    hero: exit - 1,
    family: -1,
    open: true,
    decisionIndex: 0,
  };
  const arrived = resolve(near, m, k, "move", exit);
  assert.equal(arrived.hero, exit);
  assert.equal(arrived.done, "");
  assert.equal(
    resolve({ ...near, guard: false }, m, k, "move", exit).done,
    "won",
  );
});
test("Seven elemental arts resolve through the normal action and enemy phase", () => {
  const m = campaign.errands[0];
  const b = begin(muster(m, k));
  const hero = 128;
  function cast(art, other = false) {
    const ready = {
      ...b,
      hero,
      enemy: hero + 1,
      extras: other ? [{ ...b.extras[0], i: hero + 2 }] : [],
      magic: { art },
    };
    const result = resolve(ready, m, k, "skill", hero + 1);
    assert.equal(result.ap, b.ap - 2);
    assert.equal(ready.foe, 4);
    return result;
  }
  assert.equal(cast("Spark", true).extras[0].hp, b.extras[0].hp - 1);
  assert.equal(cast("Storm", true).extras[0].hp, b.extras[0].hp - 2);
  assert.equal(cast("Surge").marked, true);
  assert.deepEqual(cast("Rime").pins, [hero + 1]);
  assert.deepEqual(cast("Wildfire", true).burning, [hero + 1, hero + 2]);
  const frozen = endRound(cast("Glacier"), m, k);
  assert.equal(frozen.hp, 6);
  assert.deepEqual(frozen.frozen, []);
  assert.equal(endRound(frozen, m, k).hp, 4);
  const burned = endRound(cast("Kiln"), m, k);
  assert.equal(burned.enemy, -1);
  assert.equal(burned.hp, 6);
});
test("Mender chooses healing over offense and Pyromancer can hit from four tiles", () => {
  const m = campaign.errands[1];
  const b = begin(muster(m, k));
  const healer = b.extras.find((x) => x.role === "Mender");
  const result = endRound(
    { ...b, foe: 1, enemy: 35, extras: [{ ...healer, i: 36 }] },
    m,
    k,
  );
  assert.equal(result.foe, 3);
  const pyro = campaign.errands[0];
  const crew = begin(muster(pyro, k));
  const caster = crew.extras.find((x) => x.role === "Pyromancer");
  const after = endRound(
    { ...crew, enemy: -1, extras: [{ ...caster, i: crew.hero + 4 }] },
    pyro,
    k,
  );
  assert.ok(allies(after).some((a) => a.hp < 6));
});

test("Companion paths improve counters and range while weapon reach limits damage", () => {
  const b = begin(place(muster(m, k), m, 40));
  const guard = wait(
    { ...b, ap: 0, enemy: 32, outfits: { guard: { path: 1 } } },
    m,
    k,
  );
  const next = wait(resolve(guard, m, k, "skill", guard.hero), m, k);
  assert.equal(next.foe, 0);
  const map = campaign.errands[2],
    s = begin(muster(map, k, undefined, false, ["tess"]));
  const nell = switchTo(s, map, allies(s).find((a) => a.id === "gunner").i);
  assert.equal(
    reach({ ...nell, outfits: { gunner: { path: 0 } } }, map),
    reach(nell, map) + 1,
  );
  const near = { ...b, enemy: b.hero + 1, foe: 20 };
  const hit = (i) =>
    resolve(
      { ...near, outfits: { leader: { weapon: i } } },
      m,
      k,
      "shoot",
      near.enemy,
    ).foe;
  assert.equal(hit(0), hit(1) - 1);
});

test("Shieldbearer and brass vest reduce a melee hit only once", () => {
  const b = begin(place(muster(m, k), m, 40));
  const defend = (guard) =>
    endRound({ ...b, enemy: 32, outfits: { guard } }, m, k).otherHP;
  assert.equal(defend({ path: 0 }), defend({}) + 1);
  assert.equal(defend({ armor: 0 }), defend({ path: 0 }));
  assert.equal(defend({ path: 0, armor: 0 }), defend({ path: 0 }));
});

test("March tactics intercept once, ignite brush and enrage a wounded captain", () => {
  const map = {
    ...m,
    objective: "rout",
    captainHP: 16,
    tactics: true,
    priority: "leader",
  };
  const ready = {
    ...begin(muster(map, k)),
    hero: 41,
    other: 33,
    enemy: 42,
    tiles: Array(64).fill("low"),
    bank: { guard: 0 },
  };
  assert.equal(ready.foe, 16);
  const calm = wait(ready, map, k),
    rage = wait({ ...ready, foe: 8 }, map, k);
  assert.equal(rage.hp, calm.hp - 1);
  const watch = structuredClone(ready);
  watch.tiles[41] = "high";
  const hit = wait(watch, map, k);
  assert.equal(hit.foe, 14);
  assert.deepEqual(hit.watch, []);
  const fire = { ...ready, magic: { art: "Kiln" }, tiles: ready.tiles.slice() };
  fire.tiles[42] = "brush";
  const ashes = resolve(fire, map, k, "skill", 42);
  assert.equal(ashes.tiles[42], "low");
  assert.equal(fire.tiles[42], "brush");
});
test("Vale can prepare an art, master it independently and still restore Brace", () => {
  const map = { ...m, objective: "rout" },
    base = {
      ...begin(muster(map, k)),
      hero: 41,
      other: 33,
      enemy: 34,
      tiles: Array(64).fill("low"),
      foe: 12,
    };
  const guard = switchTo(base, map, 33);
  const mage = {
    ...guard,
    outfits: { guard: { path: 0, art: true, expert: true } },
  };
  assert.equal(skill(mage, k), "Glacier");
  assert.equal(forecast(mage, map, k, "skill", 34).valid, true);
  const icy = resolve(mage, map, k, "skill", 34);
  assert.equal(icy.foe, 10);
  assert.deepEqual(icy.frozen, [34]);
  assert.equal(icy.braced, false);
  assert.equal(resolve(guard, map, k, "skill", 33).braced, true);
});
