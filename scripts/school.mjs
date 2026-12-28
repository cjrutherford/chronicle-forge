import { build } from "esbuild";
import assert from "node:assert/strict";
const { outputFiles } = await build({
  stdin: {
    contents:
      'export {schoolIssue,enroll,trainAtCamp} from "./libs/engine/school";',
    resolveDir: process.cwd(),
  },
  bundle: true,
  write: false,
  platform: "node",
  format: "esm",
});
const { schoolIssue, enroll, trainAtCamp } = await import(
  "data:text/javascript;base64," +
    Buffer.from(outputFiles[0].text).toString("base64")
);
const school = {
  jobs: ["scout", "machinist", "artificer", "ranger"],
  jp: 3,
  respec: 1,
};
assert.equal(schoolIssue(school, "scout"), "");
assert.notEqual(schoolIssue({ ...school, jobs: ["artificer"] }, "scout"), "");
assert.notEqual(schoolIssue({ ...school, jp: 0 }, "scout"), "");
const s = {
  ...enroll("scout"),
  job: "scout",
  day: 0,
  phase: "story",
  salvage: 1,
  points: 2,
};
assert.equal(s.job, "scout");
assert.equal(trainAtCamp(s, school, "job", "machinist"), true);
assert.equal(trainAtCamp(s, school, "master", "machinist"), true);
assert.equal(
  trainAtCamp({ ...s, phase: "battle" }, school, "job", "ranger"),
  false,
);
assert.equal(trainAtCamp(s, school, "support", "machinist"), false);
assert.equal(trainAtCamp(s, school, "support", "scout"), true);
assert.equal(s.secondary, "scout");
assert.equal(s.points, 1);
assert.equal(
  trainAtCamp(s, { ...school, respec: 2 }, "reset", "machinist"),
  false,
);
assert.equal(trainAtCamp(s, school, "reset", "machinist"), true);
assert.equal(s.salvage, 0);
assert.equal(s.points, 2);
assert.equal(trainAtCamp(s, school, "job", "artificer"), false);
assert.equal(trainAtCamp(s, school, "master", "machinist"), true);
assert.equal(trainAtCamp(s, school, "job", "artificer"), true);
assert.equal(
  trainAtCamp(s, { ...school, respec: 0 }, "reset", "machinist"),
  false,
);
assert.equal(enroll("warden").ranger, true);
assert.equal(enroll("machinist").trained, true);
assert.equal(schoolIssue(undefined, "scout"), "");
assert.notEqual(
  schoolIssue({ ...school, jobs: ["scout", "warden"] }, "scout"),
  "",
);
assert.equal(
  trainAtCamp({ ...s, points: 0 }, school, "master", "artificer"),
  false,
);
console.log("School prerequisites, mastery refunds, supports and locks passed");
