import { checkEdition } from "./release";
import { mentorshipIssue } from "../engine/mentorship";
import { jobs } from "../engine/jobs";
import { Project, issue } from "./index";
import { storyIssue } from "../engine/company";
import { storyGraphIssue } from "../engine/story";
import { regionIssue } from "../engine/frontier";

export const ARCHIVE_VERSION = 2;
const forbidden = new Set(["__proto__", "prototype", "constructor"]);
function checkKeys(value: unknown): void {
  if (Array.isArray(value)) return value.forEach(checkKeys);
  if (value && typeof value === "object") {
    for (const [k, v] of Object.entries(value)) {
      if (forbidden.has(k)) throw new Error(`Unsafe archive key: ${k}`);
      checkKeys(v);
    }
  }
}
function validate(p: Project): void {
  if (
    !p ||
    typeof p !== "object" ||
    p.version !== 1 ||
    typeof p.title !== "string" ||
    !p.title.trim() ||
    typeof p.campaign !== "boolean" ||
    !Array.isArray(p.missions)
  )
    throw new Error("Invalid project structure");
  checkEdition(p.edition);
  if (
    p.fixedJob !== undefined &&
    (typeof p.fixedJob !== "string" || !Object.hasOwn(jobs, p.fixedJob))
  )
    throw Error("Unknown starting job");
  const ids = new Set<string>();
  const add = (id: unknown) => {
    if (id !== undefined) {
      if (typeof id !== "string" || !id.trim() || ids.has(id))
        throw new Error("Invalid or duplicate project ID");
      ids.add(id);
    }
  };
  add(p.id);
  if (p.missions.length === 0)
    throw new Error("Campaign needs at least one mission");
  if (
    p.errands &&
    (!Array.isArray(p.errands) ||
      p.errands.length > 9 ||
      p.story ||
      !p.campaign ||
      p.errands.some((m) => !m?.id))
  )
    throw Error("Invalid guild requests");
  if (p.borough !== undefined && typeof p.borough !== "boolean")
    throw Error("Invalid borough setting");
  if (
    p.marches &&
    (!p.campaign ||
      p.story ||
      !Array.isArray(p.marches) ||
      p.marches.length !== 4 ||
      p.marches.some((m) => !m?.id))
  )
    throw Error("Supply four council march maps.");
  for (const m of [...p.missions, ...(p.errands ?? []), ...(p.marches ?? [])]) {
    if (!m || typeof m !== "object") throw new Error("Invalid mission");
    if (
      [m.title, m.dialogue, m.briefing, m.hint, m.crossingLine].some(
        (v) => v !== undefined && typeof v !== "string",
      )
    )
      throw Error("Mission text must be a string");
    add(m.id);
    const problem = issue(m);
    if (problem) throw new Error(problem);
  }
  if (p.mentorship) {
    const problem = mentorshipIssue(p.mentorship);
    if (problem) throw Error(problem);
  }
  if (p.frontier) {
    add(p.frontier.tunnel?.id);
    for (const contract of p.frontier.contracts ?? []) add(contract.id);
    const problem = regionIssue(p.frontier);
    if (problem) throw new Error(problem);
  }
  if (p.story !== undefined) {
    if (!p.campaign || !p.id || p.riverFork || p.frontier)
      throw Error(
        "Story routes need a campaign ID and cannot use guild routes.",
      );
    const problem = storyGraphIssue(p.missions, p.story, p.fixedJob);
    if (problem) throw new Error(problem);
  }
  const story = storyIssue(p.company);
  if (story) throw new Error(story);
  // Text fields are rendered as markup in the player; reject active markup at import.
  const serialized = JSON.stringify(p);
  if (
    /<\/?(?:script|iframe|object|embed|svg|math)\b|\bon\w+\s*=|javascript\s*:/i.test(
      serialized,
    )
  )
    throw new Error("Unsafe markup in project data");
}
export function readProject(text: string): Project {
  const raw = JSON.parse(text);
  checkKeys(raw);
  const p = raw?.project ?? raw;
  if (
    raw?.archiveVersion !== undefined &&
    raw.archiveVersion !== 1 &&
    raw.archiveVersion !== ARCHIVE_VERSION
  )
    throw new Error("Unknown archive version");
  if (raw?.archiveVersion === undefined && raw?.project)
    throw new Error("Missing archive version");
  validate(p);
  return p as Project;
}
export function writeProject(p: Project): string {
  checkKeys(p);
  validate(p);
  return (
    JSON.stringify({ archiveVersion: ARCHIVE_VERSION, project: p }, null, 2) +
    "\n"
  );
}
