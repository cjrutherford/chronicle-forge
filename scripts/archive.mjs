import { build } from "esbuild";
import { test } from "node:test";
import assert from "node:assert/strict";
import project from "../games/inheritance-of-stars/campaign.json" with { type: "json" };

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
const { readProject, writeProject, newStory, appendScene } = await import(
  "data:text/javascript;base64," +
    Buffer.from(out.outputFiles[0].contents).toString("base64")
);

test("campaign archive roundtrip preserves project data", () => {
  assert.deepEqual(readProject(writeProject(project)), project);
});

test("editor story and appended scene roundtrip", () => {
  const story = newStory();
  appendScene(story, 0);
  assert.deepEqual(readProject(writeProject(story)), story);
});

test("rejects malformed archives, IDs, story graphs and active markup", () => {
  const cases = [
    (p) => {
      p.campaign = true;
      p.missions = [];
    },
    (p) => {
      p.missions[0].id = p.id;
    },
    (p) => {
      p.story = {
        names: ["A", "B"],
        nodes: {
          [p.missions[0].id]: { reward: -1, ending: "Done", links: [] },
        },
      };
    },
    (p) => {
      p.missions[0].briefing = "<script>alert(1)</script>";
    },
  ];
  for (const mutate of cases) {
    const copy = structuredClone(project);
    mutate(copy);
    assert.throws(() => writeProject(copy));
  }
  assert.throws(() => readProject("{"));
  assert.throws(() =>
    readProject(JSON.stringify({ archiveVersion: 3, project })),
  );
});

test("story archives retain a save identity and valid campaign text", () => {
  for (const change of [
    (p) => delete p.id,
    (p) => (p.title = " "),
    (p) => (p.campaign = false),
    (p) => (p.riverFork = true),
    (p) => (p.missions[0].dialogue = 42),
  ]) {
    const p = newStory();
    change(p);
    assert.throws(() => readProject(JSON.stringify(p)));
  }
});
test("Raw and version 1 projects upgrade without changing identity, edition survives export", () => {
  for (const raw of [project, { archiveVersion: 1, project }]) {
    const copy = readProject(JSON.stringify(raw));
    const upgraded = JSON.parse(writeProject(copy));
    assert.equal(upgraded.archiveVersion, 2);
    assert.deepEqual(upgraded.project, project);
    copy.edition = { language: "fr", lines: { "Deploy squad": "Déployer" } };
    assert.deepEqual(readProject(writeProject(copy)), copy);
    for (const edition of [
      { language: "fr", lines: { Wait: 9 } },
      { language: "bad locale", lines: {} },
      { emblem: "https://invalid.example/image.png" },
      { credit: "x".repeat(241) },
    ]) {
      assert.throws(() => readProject(JSON.stringify({ ...copy, edition })));
    }
  }
});
