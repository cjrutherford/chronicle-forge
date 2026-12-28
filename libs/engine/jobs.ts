export const jobs = {
  scout: {
    name: "Scout",
    days: 0,
    style: "Mark a target for +2 damage on the next hit.",
    talent: "Quickstep · Ren gains 1 AP each round.",
  },
  machinist: {
    name: "Machinist",
    days: 2,
    style: "Overload marks and deals 1 damage. Restart lifts from four tiles.",
    talent: "Hot wire · Overload deals 2 damage.",
  },
  ranger: {
    name: "Ranger",
    days: 1,
    style: "Shoot and mark two tiles farther. Shots ignore brush.",
    talent: "Longshot · +1 damage from four or more tiles.",
  },
  vanguard: {
    name: "Vanguard",
    days: 1,
    style: "Rally marks a foe and restores 1 HP to each adjacent ally.",
    talent: "Second wind · Rally restores 2 HP instead.",
  },
  artificer: {
    name: "Artificer",
    days: 2,
    style:
      "Arc marks and deals 1 damage to a foe and shocks nearby enemies for 1. Remote lift access.",
    talent: "Cascade · Arc jumps up to two tiles from the target.",
  },
  warden: {
    name: "Warden",
    days: 1,
    style:
      "Pin marks a foe and stops movement for one enemy phase. Attacks remain possible. +2 range.",
    talent: "Barbed shot · Pin also deals 1 damage.",
  },
};
export type Job = keyof typeof jobs;
export const requires: Partial<Record<Job, Job>> = {
  vanguard: "scout",
  artificer: "machinist",
  warden: "ranger",
};
export function progress() {
  return {
    ...({} as { secondary?: Support }),
    points: 0,
    advanced: [] as Job[],
    trained: false,
    ranger: false,
    mastered: [] as Job[],
  };
}
type Student = ReturnType<typeof progress> & {
  job: Job;
  day: number;
  phase: string;
};
export function learned(s: Student, j: Job) {
  if (requires[j]) return s.advanced.includes(j);
  return j === "scout" || (j === "machinist" ? s.trained : s.ranger);
}
export function study(s: Student, j: Job, master = false) {
  if (
    !["work", "train", "finished", "region"].includes(s.phase) ||
    !Object.hasOwn(jobs, j)
  )
    return;
  const base = requires[j];
  if (base && !s.mastered.includes(base)) return;
  if (master) {
    if (s.job !== j || s.points < 1 || s.mastered.includes(j)) return;
    s.points--;
    s.mastered.push(j);
    return;
  }
  if (!learned(s, j)) {
    s.day += jobs[j].days;
    if (base) s.advanced.push(j);
    if (j === "ranger") s.ranger = true;
    if (j === "machinist") s.trained = true;
  }
  if (s.secondary === j) delete s.secondary;
  s.job = j;
}

export const supportJobs = {
  scout: "Trailcraft · +1 range on basic attacks and marks",
  machinist: "Field tools · Restart lifts from four tiles for 1 AP",
  ranger: "Clear shot · Ignore brush when attacking",
};
export type Support = keyof typeof supportJobs;
export function assignSupport(
  s: Student & { secondary?: Support },
  job?: Support,
) {
  if (!["work", "train", "finished", "region"].includes(s.phase)) return false;
  if (
    job &&
    (!Object.hasOwn(supportJobs, job) || !learned(s, job) || job === s.job)
  )
    return false;
  if (job) s.secondary = job;
  else delete s.secondary;
  return true;
}
