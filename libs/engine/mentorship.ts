import { rulesIssue } from "./generations";
import { built } from "./district";
import type { Mentorship } from "../project";
import type { Route } from "./frontier";
import type { Kit } from "./index";

export function initialLegacy() {
  return {
    third: null as null | {
      day: number;
      deliveries: number;
      years: number;
      inherit?: boolean;
    },
    path: null as "machinery" | "ferry" | null,
    started: 0,
    completed: 0,
    predecessor: null as {
      name: "Ren";
      job: Kit["job"];
      trained: boolean;
      day: number;
      deliveries: number;
    } | null,
  };
}
type Guild = Kit & {
  legacy: ReturnType<typeof initialLegacy>;
  route: Route;
  day: number;
  council: string;
  trained: boolean;
};

export function mentorshipIssue(plan: Mentorship) {
  const error = rulesIssue(plan.generations);
  if (error) return error;
  if (
    plan.nextYears !== undefined &&
    (!Number.isInteger(plan.nextYears) ||
      plan.nextYears < 1 ||
      plan.nextYears > 50)
  )
    return "Choose a generation span of 1–50 years.";
  if (!Number.isInteger(plan.days) || plan.days < 1 || plan.days > 365)
    return "Choose a duration of 1 to 365 days.";
  if (!plan.machinery.trim() || !plan.ferry.trim())
    return "Write both of Iri’s replies.";
  return "";
}

export function requirement(s: Guild, plan: Mentorship) {
  if (!s.route.outpost) return "Establish the survey outpost.";
  if (!s.recruit)
    return "Iri is a guest guide. Recruit her after the reservoir to offer a guild apprenticeship.";
  if (plan.mentor === "Ren" && !s.trained)
    return "Ren needs machinist training.";
  if (plan.mentor === "Guild smith" && !built(s, "Workshop"))
    return "The guild smith needs a workshop.";
  if (plan.prerequisite === "branch" && !s.route.branch)
    return "Open the ferry branch.";
  if (plan.prerequisite === "delivery" && !s.route.deliveries)
    return "Complete one shipment.";
  return "";
}

export function offer(s: Guild, plan: Mentorship) {
  if (
    s.legacy.path ||
    s.route.active ||
    requirement(s, plan) ||
    mentorshipIssue(plan)
  )
    return;
  s.legacy.path = s.council === plan.machineryWhen ? "machinery" : "ferry";
}
export function finishTraining(s: Guild, plan: Mentorship) {
  if (!s.legacy.path || s.legacy.completed || s.route.active) return;
  s.legacy.started = s.day;
  s.day += plan.days;
  s.legacy.completed = s.day;
}
export function appoint(s: Guild) {
  if (!s.legacy.completed || s.legacy.predecessor || s.route.active) return;
  s.legacy.predecessor = {
    name: "Ren",
    day: s.day,
    job: s.job,
    trained: s.trained,
    deliveries: s.route.deliveries,
  };
}
export function leader(s: Guild): Kit {
  if (!s.legacy.predecessor) return s;
  if (s.legacy.third)
    return {
      job: "ranger",
      building: s.building,
      district: s.district,
      recruit: true,
      technique:
        s.legacy.third.inherit === false
          ? undefined
          : s.legacy.path === "machinery"
            ? "restart"
            : "pilot",
    };
  const engineer = s.legacy.path === "machinery";
  return {
    job: engineer ? "machinist" : "scout",
    building: s.building,
    district: s.district,
    recruit: false,
    technique: engineer ? "restart" : "pilot",
  };
}

export function passLantern(
  s: Guild & { life: { contract: unknown } },
  plan: Mentorship,
  seasonDays = 7,
) {
  const first = s.legacy.predecessor;
  if (
    !first ||
    !plan.nextYears ||
    mentorshipIssue(plan) ||
    s.legacy.third ||
    s.route.active ||
    s.life.contract ||
    s.route.deliveries <= first.deliveries
  )
    return false;
  s.day += 4 * seasonDays * plan.nextYears;
  s.legacy.third = {
    day: s.day,
    deliveries: s.route.deliveries,
    years: plan.nextYears,
    ...(plan.generations?.inherit === false ? { inherit: false } : {}),
  };
  return true;
}
