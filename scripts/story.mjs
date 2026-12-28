import { build } from "esbuild";
import { test } from "node:test";
import assert from "node:assert/strict";
const out = await build({
  entryPoints: ["libs/engine/story.ts"],
  bundle: true,
  write: false,
  format: "esm",
});
const { storyGraphIssue, choices, previewRoute } = await import(
  "data:text/javascript;base64," +
    Buffer.from(out.outputFiles[0].contents).toString("base64")
);
const good = {
  names: ["A", "B"],
  nodes: {
    one: {
      reward: 1,
      links: [
        { target: "two", label: "Go", flag: "key" },
        { target: "two", label: "Walk" },
      ],
    },
    two: { reward: 0, ending: "Done", links: [] },
  },
};
test("valid graph and conditional choices", () => {
  assert.equal(storyGraphIssue([{ id: "one" }, { id: "two" }], good), "");
  const conditional = structuredClone(good);
  conditional.nodes.one.links[0].requires = "key";
  assert.match(
    storyGraphIssue([{ id: "one" }, { id: "two" }], conditional),
    /grants key/,
  );
  assert.equal(choices(conditional, "one", []).length, 1);
  assert.equal(choices(conditional, "one", ["key"]).length, 2);
});
test("rejects malformed and structurally invalid graphs", () => {
  for (const mutate of [
    (s) => (s.names = ["A"]),
    (s) => (s.nodes.one.reward = 10),
    (s) => (s.nodes.two.ending = undefined),
    (s) => (s.nodes.two.links = [{ target: "one", label: "Back" }]),
    (s) => (s.nodes.extra = { reward: 0, ending: "X", links: [] }),
  ]) {
    const copy = structuredClone(good);
    mutate(copy);
    assert.notEqual(storyGraphIssue([{ id: "one" }, { id: "two" }], copy), "");
  }
});
test("flags from mutually exclusive branches cannot combine", () => {
  const s = structuredClone(good);
  s.nodes.one.links = [
    { target: "left", label: "Left", flag: "red" },
    { target: "right", label: "Right", flag: "blue" },
  ];
  s.nodes.left = { reward: 0, links: [{ target: "merge", label: "Meet" }] };
  s.nodes.right = structuredClone(s.nodes.left);
  s.nodes.merge = {
    reward: 0,
    links: [
      { target: "two", label: "Leave" },
      { target: "gate", label: "Try", requires: "red" },
    ],
  };
  s.nodes.gate = {
    reward: 0,
    links: [
      { target: "two", label: "Go" },
      { target: "two", label: "Unlock", requires: "blue" },
    ],
  };
  const missions = Object.keys(s.nodes).map((id) => ({ id }));
  assert.match(storyGraphIssue(missions, s), /No route to gate grants blue/);
  s.nodes.merge.links[1].flag = "blue";
  assert.equal(storyGraphIssue(missions, s), "");
});
test("preview route credits completed missions only", () => {
  assert.deepEqual(previewRoute(good, "one", "two"), {
    journey: ["one"],
    flags: ["key"],
    salvage: 1,
  });
});
test("an optional contract must be skippable", () => {
  const s = structuredClone(good);
  for (const link of s.nodes.one.links) link.optional = true;
  assert.match(
    storyGraphIssue([{ id: "one" }, { id: "two" }], s),
    /unconditional/,
  );
});
