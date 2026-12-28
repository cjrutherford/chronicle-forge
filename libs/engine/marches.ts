import type { Project } from "../project";
export type Marches = {
  active: number;
  route: number;
  decisions: number[];
  scout: number;
};
export const newMarches = (): Marches => ({
  active: -1,
  route: -1,
  decisions: [],
  scout: -1,
});
export function openMarches(s: Marches) {
  return s.decisions.length === 0
    ? [0, 1]
    : s.decisions.length < 3
      ? [s.decisions.length + 1]
      : [];
}
export function validMarches(s: Marches | undefined, p: Project) {
  if (s === undefined) return true;
  return (
    !!s &&
    Array.isArray(s.decisions) &&
    s.decisions.length <= 3 &&
    s.decisions.every((i) => i === 0 || i === 1) &&
    [-1, 0, 1].includes(s.scout) &&
    (s.decisions.length ? [0, 1].includes(s.route) : s.route === -1) &&
    (s.active === -1 || openMarches(s).includes(s.active)) &&
    (!!p.marches || (!s.decisions.length && s.active === -1))
  );
}
export function marchMission(p: Project, s: Marches) {
  const m = p.marches![s.active];
  return {
    ...m,
    tactics: m.tactics ?? true,
    briefing: [
      m.briefing,
      s.route === 0
        ? "Assembly runners carry an extra tonic."
        : s.route === 1
          ? "The Choir lends Ren an extra opening AP."
          : "Victory commits your guild to this faction.",
      m.tactics === false
        ? ""
        : "Wait on brush or a height with 2 AP to intercept an enemy within three tiles. Fire clears brush. Foes focus wounded allies.",
      m.captainHP
        ? "At half health the captain gains +1 movement and damage."
        : "",
    ]
      .filter(Boolean)
      .join(" "),
  };
}
export function finishMarch(s: Marches, decision: number): Marches {
  if (!openMarches(s).includes(s.active)) return s;
  return {
    route: s.route === -1 ? s.active : s.route,
    active: -1,
    scout: -1,
    decisions: [...s.decisions, decision === 1 ? 1 : 0],
  };
}
