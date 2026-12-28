import type { Job } from "./jobs";
export const schools = {
  scout: ["Spark", "Rime"],
  machinist: ["Kiln", "Surge"],
  ranger: ["Rime", "Wildfire"],
  vanguard: ["Kiln", "Glacier"],
  artificer: ["Wildfire", "Storm"],
  warden: ["Glacier", "Surge"],
} as const;
export const arts = {
  Spark: ["storm", 2, "Chain 1 damage to nearby foes"],
  Rime: ["ice", 2, "Pin through the next enemy phase"],
  Kiln: ["fire", 3, "Burn for 1 before the next enemy action"],
  Surge: ["storm", 3, "Mark for +2 on the next hit"],
  Wildfire: ["fire", 2, "Burn the target and adjacent foes for 1"],
  Glacier: ["ice", 1, "Freeze through the next enemy phase"],
  Storm: ["storm", 2, "Chain 2 damage within two tiles"],
} as const;
export type Art = keyof typeof arts;
export const relics = ["Ember Ring", "Frost Lens"] as const;
export type Loadout = { art?: Art; relic?: number; tempered?: boolean };
export function power(a: Art, l: Loadout, mastery: boolean) {
  const [element, damage] = arts[a];
  const boost =
    (l.relic === 0 && element === "fire") ||
    (l.relic === 1 && element === "ice");
  return damage + Number(mastery) + (boost ? (l.tempered ? 2 : 1) : 0);
}
export function newStudies() {
  return {
    prepared: {} as Partial<Record<Job, Art>>,
    cleared: [] as number[],
    tempered: [] as number[],
    relic: -1,
    errand: -1,
    returnHome: false,
  };
}
export type Studies = ReturnType<typeof newStudies>;
export function validStudies(s: Studies) {
  return (
    !!s &&
    (s.returnHome === undefined || typeof s.returnHome === "boolean") &&
    !!s.prepared &&
    typeof s.prepared === "object" &&
    !Array.isArray(s.prepared) &&
    Object.entries(s.prepared).every(
      ([j, a]) =>
        Object.hasOwn(schools, j) &&
        (schools[j as Job] as readonly string[]).includes(a),
    ) &&
    [s.tempered, s.cleared].every(
      (v) =>
        Array.isArray(v) &&
        new Set(v).size === v.length &&
        v.every((i) => [0, 1, 2, 3, 4, 5, 6, 7, 8].includes(i)),
    ) &&
    s.tempered.every((i) => i < 2 && s.cleared.includes(i)) &&
    (s.relic === -1 || (s.relic < 2 && s.cleared.includes(s.relic))) &&
    [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8].includes(s.errand) &&
    !s.cleared.includes(s.errand)
  );
}
