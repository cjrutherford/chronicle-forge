import {
  assignSupport,
  jobs,
  progress,
  requires,
  study,
  type Job,
} from "./jobs";

export type School = { jobs: Job[]; jp: number; respec: number };

export function schoolIssue(s: School | undefined, starting: Job): string {
  if (s === undefined) return "";
  if (!s || typeof s !== "object") return "Invalid school.";
  if (!Object.hasOwn(jobs, starting)) return "Choose a valid starting job.";
  if (
    !Array.isArray(s.jobs) ||
    s.jobs.some((j) => typeof j !== "string" || !Object.hasOwn(jobs, j))
  )
    return "Choose valid school jobs.";
  const all = s.jobs;
  if (!all.includes(starting) || new Set(all).size !== all.length)
    return "School jobs must be unique and include the starting job.";
  for (const j of s.jobs)
    if (requires[j] && !all.includes(requires[j]!))
      return `Add ${requires[j]} before ${j}.`;
  if (!Number.isInteger(s.jp) || s.jp < 1 || s.jp > 5) return "JP must be 1–5.";
  if (!Number.isInteger(s.respec) || s.respec < 0 || s.respec > 9)
    return "Respec must be 0–9.";
  return "";
}

export function enroll(starting: Job) {
  const s = progress();
  const base = requires[starting];
  if (base) {
    s.mastered.push(base);
    s.advanced.push(starting);
  }
  s.trained = (base ?? starting) === "machinist";
  s.ranger = (base ?? starting) === "ranger";
  return s;
}
export type Student = ReturnType<typeof progress> & {
  job: Job;
  day: number;
  phase: string;
  salvage: number;
};
export function trainAtCamp(
  s: Student,
  school: School,
  action: "job" | "master" | "support" | "reset",
  job: Job,
): boolean {
  if (s.phase !== "story" || !school.jobs.includes(job)) return false;
  if (action === "reset") {
    const index = s.mastered.indexOf(job);
    if (
      index < 0 ||
      s.salvage < school.respec ||
      s.advanced.some((j) => requires[j] === job)
    )
      return false;
    s.mastered.splice(index, 1);
    s.points++;
    s.salvage -= school.respec;
    return true;
  }
  const t = {
    ...s,
    phase: "work",
    advanced: [...s.advanced],
    mastered: [...s.mastered],
  };
  if (action === "support") {
    if (
      !assignSupport(
        t,
        job === s.secondary ? undefined : (job as import("./jobs").Support),
      )
    )
      return false;
  } else if (action === "master" || action === "job") {
    study(t, job, action === "master");
    if (t.job === s.job && t.points === s.points) return false;
  } else return false;
  Object.assign(s, {
    job: t.job,
    day: t.day,
    points: t.points,
    advanced: t.advanced,
    mastered: t.mastered,
    trained: t.trained,
    ranger: t.ranger,
    secondary: t.secondary,
  });
  return true;
}
