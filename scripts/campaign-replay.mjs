// Exercise the actual player input handlers and persistence. Only Phaser's
// drawing surface and native dialog APIs are replaced in this headless run.
import { parseHTML } from "linkedom";
import { build } from "esbuild";
import { test } from "node:test";
import assert from "node:assert/strict";
import { archivePaths, chapterPaths, tidePaths } from "./routes.mjs";
import saltRoad from "../games/salt-road/campaign.json" with { type: "json" };
import flagship from "../games/inheritance-of-stars/campaign.json" with { type: "json" };
let project = flagship;
const bundle = await build({
  entryPoints: ["apps/player/main.ts"],
  platform: "browser",
  format: "iife",
  bundle: true,
  write: false,
  plugins: [
    {
      name: "headless",
      setup(b) {
        b.onResolve({ filter: /runtime\/board$/ }, () => ({
          path: "board",
          namespace: "mock",
        }));
        b.onLoad({ filter: /.*/, namespace: "mock" }, () => ({
          contents:
            "export function mountBoard(host,select){globalThis.tap=select;return Object.assign(()=>{},{locate(){},reveal(){}})}",
        }));
      },
    },
  ],
});
// Run one route through the animated handoff path with a deterministic clock.
let animated = false;
const timers = [];
const start = new Function("setTimeout", bundle.outputFiles[0].text);
function settle() {
  let limit = 200;
  while (timers.length) {
    assert.ok(--limit > 0);
    timers.shift()();
  }
}
function tap(i) {
  globalThis.tap(i);
  settle();
}
const db = new Map();
const storage = {
  getItem: (k) => db.get(k) ?? null,
  setItem: (k, v) => db.set(k, v),
};
const state = () =>
  JSON.parse(db.get("chronicle-v2:" + project.id + ":auto")).state;
function load(hash = "") {
  const { window, document } = parseHTML(
    '<html><body><main></main><script type="application/json" id="data"></script></body></html>',
  );
  document.querySelector("#data").textContent = JSON.stringify(project);
  const create = document.createElement.bind(document);
  document.createElement = (name, ...rest) => {
    const el = create(name, ...rest);
    if (name === "dialog") {
      el.showModal = () => el.setAttribute("open", "");
      el.close = () => el.remove();
    }
    return el;
  };
  Object.assign(globalThis, {
    window,
    document,
    localStorage: storage,
    location: { hash },
    confirm: () => true,
    matchMedia: () => ({ matches: !animated }),
  });
  start((fn) => timers.push(fn));
  document.querySelector("dialog.save-book button")?.click();
}
const button = (id) => document.querySelector('[data-action="' + id + '"]');
function click(...ids) {
  for (const id of ids) {
    const el = button(id);
    assert.ok(
      el && !el.disabled,
      "Unavailable " +
        id +
        " · " +
        document.querySelector("main").innerText.slice(-160),
    );
    el.click();
    settle();
  }
}
function run(map, guest, route) {
  const path =
    route ??
    (map === 3
      ? tidePaths[Number(guest)]
      : chapterPaths[map][map && guest ? 1 : 0]);
  if (button("brief")) click("brief");
  click("begin");
  if (project === flagship && map === 0 && !guest) {
    const start = state().battle;
    tap(start.other);
    load();
    assert.equal(state().battle.guard, true);
    tap(start.hero);
    assert.equal(state().battle.ap, start.ap);
  }
  let auto = false;
  for (const step of path.split(" ")) {
    if (state().battle.done) break;
    if (process.env.TRACE)
      console.log(
        map,
        step,
        state().battle.hero,
        state().battle.ap,
        state().battle.turn,
        auto,
      );
    const tile = Number(step.slice(1));
    if (step === "w") {
      if (!auto) click(button("hold") ? "hold" : "end");
      auto = false;
    } else {
      const before = state().battle;
      if (step[0] === "i") click("item", "act");
      else {
        tap(tile);
        if (step[0] === "x") click("technique");
        else if (step[0] !== "m") tap(tile);
      }
      auto =
        step[0] !== "m" &&
        (state().battle.ap === 0 || state().battle.hero !== before.hero);
    }
    if (button("choice-0")) {
      load();
      click(
        "choice-" +
          ((map === 0 && !guest) || map >= 8 || (map >= 3 && guest) ? 1 : 0),
      );
    }
    while (button("skip-scene")) click("skip-scene");
  }
  assert.equal(state().battle.done, "won", "Mission " + map);
  click("record");
  const log = document.querySelector("dialog.save-book");
  assert.ok(
    log.textContent.includes("Download replay"),
    log.textContent.slice(-120),
  );
  log.close();
  click("next");
  load();
}
for (const guest of [false, true])
  for (const reverse of [false, true]) {
    test(
      (guest ? "Guest" : "Iri") +
        " · " +
        (reverse ? "Tideglass" : "Foundry") +
        " first through the council",
      () => {
        db.clear();
        animated = guest && reverse;
        load();
        if (!guest && reverse) {
          click("brief", "party");
          document.querySelector('[data-member="leader"]').click();
          document.querySelector('[data-gear="wrap"]').click();
          document.querySelector("[data-close]").click();
          assert.equal(state().company.gear.leader, "wrap");
        }
        run(0, guest);
        click(guest ? "guest" : "hire", "skip");
        if (!guest) {
          click("job-ranger", "master", "support-scout");
          load();
          assert.equal(state().secondary, "scout");
          click("support-scout");
          assert.equal(state().secondary, undefined);
        }
        click("gather");
        run(1, guest);
        if (!guest && reverse) {
          assert.equal(state().practice.leader.wrap, 2);
        }
        click(reverse ? "tide-first" : "foundry-first");
        for (const map of reverse ? [3, 2] : [2, 3]) {
          if (!guest && map === 3) click("job-scout");
          if (!guest && map === 2 && reverse) click("job-ranger");
          click("deploy");
          load();
          if (!guest && reverse && map === 3)
            assert.equal(state().battle.practice.leader.wrap, 2);
          run(map, guest);
        }
        for (const map of [4, 5]) {
          assert.equal(state().phase, "train");
          if (state().job !== "scout") click("job-scout");
          click("deploy");
          load();
          if (map === 5) assert.equal(state().battle.foe, 12);
          run(map, guest, archivePaths[map - 4][Number(guest)]);
        }
        assert.equal(state().phase, "vote");
        assert.equal(state().memories.filter(Boolean).length, 6);
        click(reverse ? "mill" : "homes");
        load();
        assert.equal(state().phase, "epilogue");
        assert.ok(document.querySelector(".epilogue"));
        const letters = document.querySelector(".letters").textContent;
        assert.match(
          letters,
          guest
            ? /night watch at the infirmary/
            : /heard me through the speaking tubes/,
        );
        assert.match(letters, guest ? /found Anet’s name/ : /Her name is Anet/);
        assert.match(letters, guest ? /skiff came back/ : /watch mirrors/);
        assert.match(letters, reverse ? /second loaf/ : /Seventeen families/);
        assert.match(letters, guest ? /best guide/ : /signed the work order/);
        click("region");
        assert.equal(state().phase, "region");
        if (!guest && reverse) {
          click(
            "return",
            "job-machinist",
            "region",
            "outpost",
            "branch",
            "kin-invite",
            "offer",
            "studyIri",
            "appoint",
            "dispatch-1",
          );
          assert.equal(state().battle.aid, -1);
          run(4, false, "m9 s10 w m22 s8 w s10 m10 w m23 s8 w s11 s11 s11");
          const retired = state().day;
          const { district, route, council } = state();
          click("lantern");
          load();
          assert.equal(state().day, retired + 12 * 4 * 7);
          assert.equal(state().legacy.third.deliveries, 1);
          assert.deepEqual(state().district, district);
          assert.deepEqual(state().route, route);
          assert.equal(state().council, council);
          assert.equal(state().history.invited, true);
          assert.equal(state().history.household, false);
          const entries = state()
            .history.events.map((e) => e.text)
            .join(" ");
          for (const line of ["Give us time", "Ren retired", "Kestrel took"])
            assert.ok(entries.includes(line), entries);
          click("dispatch-1");
          assert.equal(state().battle.leaderJob, "ranger");
          assert.ok(state().battle.aid >= 0);
        } else
          click("outpost", "branch", reverse ? "dispatch-1" : "dispatch-0");
        load();
        assert.equal(
          state().route.active.id,
          project.frontier.contracts[Number(reverse)].id,
        );
        assert.ok(button("brief"));
        if (!guest && !reverse) {
          run(4, false, "m62 w m48 w m63 w m76 w w w w w w w w w");
          click("return", "district", "Workshop", "close-district", "region");
          assert.ok(button("dispatch-2").disabled);
          click("dispatch-1");
          run(
            4,
            false,
            "m9 s10 w m24 w s10 m23 w m22 w s8 s8 s8 w s8 s10 s10 w s10",
          );
          click("dispatch-2");
          load();
          assert.equal(state().battle.flasks, 6);
          run(
            4,
            false,
            "m138 w m156 w m174 w m105 w m119 w m122 w m101 w m138 w m100 w m84 s66 w s66 m134 w m85 w w m118 w s79 s79 s79 w m44 w s79 s79 s79 w m45 w w w w s43 s26 s26 w s139 s139 s139 w s26 s9 m47 w s137 s137",
          );
          click("return", "district", "berth-52", "close-district");
          load();
          assert.equal(state().route.berth, 52);
          assert.deepEqual(state().route.completed, ["riverward-glass-quay"]);
          assert.match(
            document.querySelector("aside").textContent,
            /storm crane/,
          );
        }
        animated = false;
      },
    );
  }
test("Defeat reload and retry restore deployment without granting rewards", () => {
  db.clear();
  load();
  click("brief", "begin");
  for (let i = 0; i < 48 && !state().battle.done; i++) click("end");
  assert.equal(state().battle.done, "lost");
  load();
  click("retry");
  const restored = state();
  assert.equal(restored.battle.placing, true);
  assert.equal(restored.battle.turn, 1);
  assert.equal(restored.battle.hp, 6);
  assert.equal(restored.points, 0);
  assert.equal(restored.salvage, 0);
  assert.equal(restored.day, 1);
});

test("Authored campaign runs both endings, including a gated detour across reload", async () => {
  const out = await build({
    stdin: {
      contents:
        'export * from "./libs/project/archive";export * from "./libs/project/editor"',
      resolveDir: process.cwd(),
    },
    bundle: true,
    write: false,
    format: "esm",
  });
  const { newStory, appendScene, writeProject, readProject } = await import(
    "data:text/javascript;base64," +
      Buffer.from(out.outputFiles[0].contents).toString("base64")
  );
  const p = newStory();
  p.title = "The Salt Road";
  p.missions[0].enemy = 50;
  appendScene(p, 0, true);
  appendScene(p, 1, true);
  appendScene(p, 1, true);
  const [one, two, three, four] = p.missions.map((m) => p.story.nodes[m.id]);
  one.links[0].flag = "key";
  one.links.push({ target: p.missions[1].id, label: "Leave key" });
  two.links[1].requires = "key";
  two.links[1].optional = true;
  two.scene = "The keeper opens the gate.";
  three.ending = "Home at last.";
  four.ending = "Vault unlocked.";
  four.reward = 4;
  project = readProject(writeProject(p));
  for (const key of [true, false]) {
    db.clear();
    load();
    for (let i = 0; i < 3; i++) {
      assert.doesNotMatch(
        document.querySelector("main").textContent,
        /Riverward/,
      );
      click("brief");
      if (button("begin")) click("begin");
      assert.match(document.querySelector("main").textContent, /Ash/);
      for (let n = 0; n < 4 && !state().battle.done; n++) tap(50);
      assert.equal(state().battle.done, "won");
      click("next");
      load();
      if (i === 0) click(key ? "path-0" : "path-1");
      if (i === 1) {
        assert.equal(!!button("path-1"), key);
        click(key ? "path-1" : "path-0");
      }
    }
    assert.equal(state().phase, "finale");
    assert.equal(state().salvage, key ? 6 : 3);
    assert.ok(
      document
        .querySelector("aside")
        .textContent.includes(key ? four.ending : three.ending),
    );
  }
  const saved = [...db];
  load("#preview-node-" + p.missions[1].id);
  click("brief");
  if (button("begin")) click("begin");
  for (let i = 0; i < 4 && !button("next"); i++) tap(50);
  click("next");
  const panel = document.querySelector("aside").textContent;
  assert.ok(panel.includes(two.scene));
  assert.ok(panel.includes("Optional · +4 salvage"));
  assert.ok(panel.includes("Encounter 1 → Encounter 1 copy"));
  assert.ok(panel.includes("2 salvage collected"));
  assert.deepEqual([...db], saved);
  project = flagship;
});

test("The Salt Road · fixed and trained parties across reload", async () => {
  const paths = [
    "m88 w m39 w m37 w m65 w m52 s40 w s40 m29 w m15 w m30 w s16 s16 m40 w m19 s31 w m29 s31",
    "m89 w m74 w m76 w m88 w m90 s48 w m73 w s60 s60 w m47 s48 w s48 m79 w m78 w m80 w m77 w w m46 s45 m33 w s37 s37 w s65 s65 w w w",
    "m82 w m98 w m117 w m115 w m65 w m84 w m68 s69 w m85 w s69 m103 w m52 w m36 w m35 w m38 w m55 w s39 s39 m87 w m72 w m71 w m70 w m57 w m56 w s88 s88 m88 w s73 s73 w s73",
  ];
  project = saltRoad;
  for (const branch of [0, 1]) {
    db.clear();
    load();
    run(0, false, paths[0]);
    assert.equal(button("job-ranger"), null);
    if (!branch) {
      const name = "chronicle-v2:" + project.id + ":auto";
      const old = JSON.parse(db.get(name));
      delete old.state.roster;
      db.set(name, JSON.stringify(old));
      load();
      assert.equal(state().phase, "story");
    }
    click(branch ? "duty-2" : "duty-1");
    load();
    assert.equal(state().campWorker, branch ? 2 : 1);
    click("path-" + branch);
    if (!branch) assert.equal(state().battle.flasks, 5);
    run(branch + 1, false, paths[branch + 1]);
    assert.equal(state().phase, "finale");
    assert.equal(state().salvage, 2 + branch);
    const end = project.story.nodes[project.missions[branch + 1].id].ending;
    assert.ok(document.querySelector("aside").textContent.includes(end));
  }
  const schoolModule = await build({
    entryPoints: ["libs/project/salt-school.ts"],
    bundle: true,
    format: "esm",
    write: false,
  });
  const { saltSchool } = await import(
    "data:text/javascript;base64," +
      Buffer.from(schoolModule.outputFiles[0].text).toString("base64")
  );
  project = saltSchool(saltRoad);
  db.clear();
  load();
  run(0, false, paths[0]);
  assert.equal(button("job-artificer"), null);
  click("master", "refund");
  assert.equal(state().salvage, 0);
  assert.equal(state().points, 2);
  click(
    "job-machinist",
    "master",
    "job-artificer",
    "support-scout",
    "sign-6-4",
    "sign-7-5",
    "duty-2",
  );
  load();
  assert.equal(state().job, "artificer");
  assert.equal(state().roster[4].person, 6);
  click("path-1");
  assert.equal(state().battle.secondary, "scout");
  assert.equal(state().battle.practice.orla.lens, 2);
  assert.equal(state().battle.practice.fen.wrap, 2);
  run(2, false, paths[2]);
  assert.equal(state().phase, "finale");
  assert.equal(state().practice[0].wrap, 2);
  assert.equal(state().salvage, 2);
  project = flagship;
});
test("Shared device locks the next actor across reload until the partner accepts", () => {
  project = flagship;
  db.clear();
  load();
  click("coop", "brief", "begin", "end");
  assert.equal(state().passing, true);
  load();
  const before = state().battle;
  tap(before.hero - 1);
  assert.deepEqual(state().battle, before);
  assert.match(document.querySelector("aside").textContent, /Player 2/);
  click("ready", "end");
  assert.match(document.querySelector("aside").textContent, /Player 1/);
  click("ready", "help", "coop");
  assert.equal(state().coop, false);
});

test("Old local progress migrates without changing the original, including a new profile import", async () => {
  project = flagship;
  db.clear();
  load();
  click("brief", "begin", "end");
  const previous = state();
  const legacy = structuredClone(project);
  delete legacy.id;
  delete legacy.errands;
  delete legacy.marches;
  delete legacy.borough;
  delete legacy.residents;
  delete legacy.company;
  delete legacy.mentorship.nextYears;
  delete legacy.mentorship.generations;
  delete legacy.frontier.contracts;
  delete legacy.frontier.seasonDays;
  delete legacy.frontier.craftDays;
  delete legacy.frontier.recipes;
  if (legacy.frontier.tunnel.theme === 3) legacy.frontier.tunnel.theme = 2;
  delete legacy.frontier.tunnel.crossingLine;
  if (legacy.plots?.[0].tile === 26 && legacy.plots?.[1].tile === 38)
    delete legacy.plots;
  for (const m of legacy.missions)
    for (const k of [
      "id",
      "crossingLine",
      "hint",
      "briefing",
      "exchanges",
      "aftermath",
    ])
      delete m[k];
  const key =
    "chronicle-v1-" +
    Array.from(JSON.stringify(legacy)).reduce(
      (n, c) => Math.imul(n ^ c.charCodeAt(0), 16777619),
      0,
    );
  delete previous.recording;
  const raw = JSON.stringify(previous);
  db.clear();
  db.set(key, raw);
  load();
  assert.equal(db.get(key), raw);
  assert.equal(state().battle.guard, true);
  click("saves");
  let url;
  window.HTMLAnchorElement.prototype.click = function () {
    url = this.href;
  };
  [...document.querySelectorAll("dialog button")]
    .find((b) => b.textContent === "Export current game")
    .click();
  const exported = await (await fetch(url)).text();
  db.clear();
  load();
  assert.equal(state().battle.placing, true);
  click("saves");
  const file = document.querySelector('dialog input[type="file"]');
  Object.defineProperty(file, "files", {
    value: [{ size: exported.length, text: async () => exported }],
  });
  await file.onchange();
  assert.equal(state().battle.guard, true);
  assert.equal(state().battle.placing, false);
});

test("Guild requests preserve the story slot, awards and prepared spells through reload", () => {
  project = flagship;
  db.clear();
  animated = false;
  load();
  const key = "chronicle-v2:" + project.id + ":auto",
    saved = JSON.parse(db.get(key));
  Object.assign(saved.state, {
    phase: "train",
    index: 4,
    points: 4,
    salvage: 5,
    recruit: true,
    briefed: false,
  });
  saved.mission = project.missions[4].id;
  db.set(key, JSON.stringify(saved));
  load();
  click("art-0");
  const paths = [
    "m115 w m133 w m132 w m186 w m41 w m114 w m119 x120 w m118 w m117 s120 w m154 w m64 w m101 w x120 x82 x82 w m137 s155 s155 w m84 w m103 w s85 s85 s85",
    "m120 w m136 w m151 w m152 w m167 s117 s117 w m168 w x119 m72 w m87 s71 w m70 w m88 s71 w m86 w m89 w m37 w m38 w s36 s36 m72 w m92 w m90 w m93 w m87 w m44 w m91 w s77 s77 s77",
  ];
  for (let i = 0; i < 2; i++) {
    click("errand-" + i);
    load();
    assert.equal(state().battle.magic.art, "Spark");
    assert.equal(state().studies.errand, i);
    run(6 + i, false, paths[i]);
    assert.equal(state().index, 4);
    assert.equal(state().phase, "train");
    assert.equal(state().studies.relic, i);
    assert.ok(!button("errand-" + i));
  }
  click("master", "art-1", "temper-1", "deploy");
  load();
  assert.equal(state().salvage, 5);
  assert.deepEqual(state().battle.magic, {
    art: "Rime",
    relic: 1,
    tempered: true,
  });
  assert.equal(state().battle.width, 28);
});

test("Companion missions preserve priority, transfers, replies and the main story", () => {
  project = flagship;
  db.clear();
  animated = false;
  load();
  const key = "chronicle-v2:" + project.id + ":auto",
    saved = JSON.parse(db.get(key));
  Object.assign(saved.state, {
    phase: "train",
    index: 2,
    points: 2,
    salvage: 3,
    recruit: false,
    briefed: false,
  });
  saved.state.company.known = ["guard", "gunner"];
  saved.mission = project.missions[2].id;
  db.set(key, JSON.stringify(saved));
  load();
  click("invite-iri", "first-tess", "party");
  const pick = (sel) => document.querySelector(sel).click();
  pick('[data-member="guard"]');
  pick('[data-slot="path"][data-choice="0"]');
  pick('[data-slot="weapon"][data-choice="0"]');
  pick('[data-slot="armor"][data-choice="1"]');
  pick("[data-close]");
  const paths = [
    "m50 w m36 w m49 w m51 w m22 w s92 s64 s64 w m65 w m88 w m92 w m66 w i50 m78 w m119 w m133 w m148 s147 w m105 w m134 s147 w m146 s147",
    "m72 s88 w m87 w m56 s88 w m90 w m71 w m106 w m134 s135 w m101 w m118 w m116 w m202 w m197 w m181 w m165 w m196 w m199 s198 w s198",
  ];
  for (let i = 0; i < 2; i++) {
    click("errand-" + (2 + i));
    load();
    assert.equal(state().battle.team[0].id, "tess");
    assert.deepEqual(state().battle.outfits.guard, {
      path: 0,
      weapon: 0,
      armor: 1,
    });
    run(8 + i, false, paths[i]);
    assert.equal(state().index, 2);
    assert.equal(state().studies.relic, -1);
    assert.ok(!button("errand-" + (2 + i)));
  }
  click("party");
  pick('[data-member="guard"]');
  pick('[data-reply="1"]');
  pick('[data-slot="path"][data-choice="1"]');
  pick('[data-member="gunner"]');
  pick('[data-reply="0"]');
  pick('[data-slot="weapon"][data-choice="0"]');
  pick("[data-close]");
  load();
  const g = state().company;
  assert.deepEqual(g.answers, { guard: 1, gunner: 0 });
  assert.deepEqual(g.outfits.guard, { path: 1, armor: 1 });
  assert.equal(g.outfits.gunner.weapon, 0);
  assert.equal(state().recruit, true);
});

test("Five personal contracts deploy their featured member and restore the campaign", () => {
  project = flagship;
  db.clear();
  animated = false;
  load();
  const key = "chronicle-v2:" + project.id + ":auto",
    saved = JSON.parse(db.get(key));
  Object.assign(saved.state, {
    phase: "train",
    index: 2,
    points: 2,
    salvage: 3,
    recruit: true,
    briefed: false,
  });
  saved.mission = project.missions[2].id;
  db.set(key, JSON.stringify(saved));
  load();
  const paths = [
    "m99 w m112 s98 w m100 w m113 w s98 s98 m115 w s57 s57 m86 w m85 w s44 s44 m87 w m101 w s75 s75 s75 w w w m73 w m92 w m91 w m90 w m104 w w m80 w",
    "m86 w m85 w m100 w m88 w m103 w s89 s89 m58 w m31 w m61 w m64 w m79 w m62 w m22 w s65 m49 w s51 i64 m65 w s23",
    "m70 w m84 w m72 w m87 w m43 w m44 s45 w m29 w s30 s30 m59 w m63 w w m48 s21 w m47 w m62 s49 w s49",
    "m87 w m86 w m100 s88 w m99 w m114 w s88 s75 s75 w m31 w m46 w m30 w m45 w m33 w s32 s32 m32 w i46 m50 w m21 w m49 s51 w m65 w m37 w s51 s51",
    "m116 w m115 w m130 w m131 w m145 w m47 w m61 w m75 w m62 w m89 w s33 s33 m49 w m37 w m50 w m65 s51 w m64 w s52 i49 m63 w s38 s38 m38 w s66 s66",
  ];
  click("sign-bram", "party");
  const pick = (s) => document.querySelector(s).click();
  pick("[data-member=bram]");
  pick('[data-slot=path][data-choice="0"]');
  pick('[data-dye="1"]');
  pick("[data-close]");
  for (const [i, path] of paths.entries()) {
    click("errand-" + (4 + i));
    load();
    if (i)
      assert.equal(
        state().battle.team[0].id,
        ["", "orla", "fen", "tess", "bram"][i],
      );
    run(10 + i, false, path);
    assert.equal(state().index, 2);
    assert.equal(state().phase, "train");
    assert.ok(
      state().company.completed.includes(
        ["medic", "orla", "fen", "tess", "bram"][i],
      ),
    );
  }
  click("party");
  pick("[data-member=bram]");
  pick("[data-art]");
  pick("[data-close]");
  load();
  assert.deepEqual(state().company.outfits.bram, {
    path: 0,
    dye: 1,
    art: true,
  });
  assert.deepEqual(state().company.training.bram, [1, 0]);
  assert.deepEqual(state().company.signed, ["bram"]);
});

test("Bell Marches accept both factions, restore the council and defeat the captain", () => {
  project = flagship;
  db.clear();
  animated = false;
  load();
  const key = "chronicle-v2:" + project.id + ":auto",
    saved = JSON.parse(db.get(key));
  Object.assign(saved.state, {
    phase: "finished",
    index: project.missions.length - 1,
    council: "mill",
    salvage: 8,
    recruit: true,
    briefed: false,
  });
  saved.mission = project.missions.at(-1).id;
  const paths = [
    "m374 w m373 w m372 w m401 w m318 w m371 w m346 w m400 w m352 w m379 w m378 w m408 w m151 w m377 w m179 w m407 w m355 s356 s356 w m464 w m546 w m518 w s154 s154 s154 m152 w m517 w m157 w m575 w m217 w m547 w s574 s574 w m524 w m130 w m523 w m161 s162 w m553 w s162 m357 w m552 w m551 w m555 s554 w m245 w m525 s554",
    "m374 w m373 w m372 w m402 w m318 w m371 w m347 w m370 w m381 w m380 w m379 w m409 w m151 w m378 w m180 w m377 w s383 m436 w m518 w m546 w m547 w s152 s152 m154 w m490 w m214 w m545 w m575 w m573 w s574 s574 w m553 w m161 w m496 w m217 s189 m273 w m521 w m582 w m580 w m552 w s554",
    "m374 w m373 w m372 w m402 w m318 w m371 w m347 w m370 w m381 w m380 w m379 w m409 w m180 w m378 w m208 w m377 w s383 s383 m351 w m547 w m519 s574 w m491 w s152 s152 s152 w m518 w s152 m211 w m517 w m300 w m545 s573 m548 w m551 w m550 w m186 w m578 w m185 w m577 w s301 s301 m245 w m580 w s554 s554 s554 m552 w m354 w s189 s189 s189",
    "m374 w m373 w m372 w m402 w m318 w m371 w m347 w m370 w m381 w m380 w m379 w m409 w m266 w m378 w m294 w m377 w s383 s383 s383 m382 w m355 s383 w s383 s383 s383 m380 w m411 s383 s383 m412 w s154 s154 s154 w m490 w m462 w m489 w m300 s301 w m329 s301 m273 w m491 w m526 w m299 w s546 s546 m518 w m440 w m437 w m190 w m217 s189 m274 w m550 w s554 s554 s554 w m414 w m549 w m553 w m498 w m330 w m441 w s554",
  ];
  for (const route of [1, 0]) {
    db.set(key, JSON.stringify(saved));
    load();
    for (const i of route ? [1] : [0, 2, 3]) {
      click("march-" + i);
      load();
      assert.equal(state().battle.width, 28);
      if (i === 3) assert.equal(state().battle.foe, 24);
      run(15 + i, false, paths[i]);
      assert.equal(state().phase, "finished");
      assert.equal(state().marches.route, route);
      assert.ok(!button("march-" + (1 - route)));
    }
  }
  assert.equal(state().marches.decisions.length, 3);
  assert.ok(!button("march-3"));
});

test("Mastered companions choose veteran perks or advanced arts before battle", () => {
  project = flagship;
  db.clear();
  animated = false;
  load();
  const key = "chronicle-v2:" + project.id + ":auto",
    saved = JSON.parse(db.get(key));
  Object.assign(saved.state, {
    phase: "train",
    index: 2,
    recruit: true,
    briefed: false,
  });
  const g = saved.state.company;
  g.known = ["guard"];
  g.training = { guard: [2, 0] };
  g.outfits = { guard: { path: 0, art: true } };
  saved.mission = project.missions[2].id;
  db.set(key, JSON.stringify(saved));
  load();
  click("party");
  const pick = (s) => document.querySelector(s).click();
  pick('[data-mastery="veteran"]');
  pick("[data-close]");
  click("errand-2");
  load();
  assert.equal(state().battle.outfits.guard.veteran, "ranged");
  assert.equal(state().battle.outfits.guard.expert, undefined);
  click("brief", "party");
  pick('[data-mastery="art"]');
  pick("[data-close]");
  load();
  assert.equal(state().battle.outfits.guard.expert, true);
  assert.equal(state().battle.outfits.guard.veteran, undefined);
});
