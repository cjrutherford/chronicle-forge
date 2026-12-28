/** Persistent home district: all content is plain JSON so it can live in a save. */
export type BoroughBuilding =
  "Workshop" | "Archive" | "Garden" | "Wayhouse" | "Market" | "Hall";
export type BoroughWorker = "Mara" | "Tovin" | "Sella" | "Brin";
export type BoroughResident = {
  id: BoroughWorker;
  bond: number;
  request: "none" | "tonic" | "salvage" | "visit";
  visited: number;
  lastVisit?: number;
  job?: BoroughBuilding;
};
export type Borough = {
  buildings: BoroughBuilding[];
  workers: BoroughResident[];
  branches: string[];
  routes: string[];
  decisions: number;
  visits: number;
};
export type BoroughState = {
  borough?: Borough;
  day: number;
  salvage: number;
  points: number;
};

const residents: BoroughResident[] = [
  { id: "Mara", bond: 0, request: "salvage", visited: 0 },
  { id: "Tovin", bond: 0, request: "tonic", visited: 0 },
  { id: "Sella", bond: 0, request: "visit", visited: 0 },
  { id: "Brin", bond: 0, request: "salvage", visited: 0 },
];
export function newBorough(): Borough {
  return {
    buildings: ["Hall"],
    workers: residents.map((r) => ({ ...r })),
    branches: ["Wayfarers"],
    routes: [],
    decisions: 0,
    visits: 0,
  };
}
const isObj = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);
const buildingSet = new Set<BoroughBuilding>([
  "Workshop",
  "Archive",
  "Garden",
  "Wayhouse",
  "Market",
  "Hall",
]);
const branchSet = new Set(["Wayfarers", "Artisans", "Keepers", "Menders"]);
const routeSet = new Set(["Northbank", "Saltmere", "Old Quay"]);
export function validBorough(value: unknown): value is Borough | undefined {
  if (value === undefined) return true;
  if (
    !isObj(value) ||
    !Array.isArray(value.buildings) ||
    !Array.isArray(value.workers) ||
    !Array.isArray(value.branches) ||
    !Array.isArray(value.routes)
  )
    return false;
  if (
    !value.buildings.length ||
    value.buildings.some((b) => !buildingSet.has(b as BoroughBuilding)) ||
    new Set(value.buildings).size !== value.buildings.length
  )
    return false;
  if (
    new Set(value.workers.map((w) => w?.id)).size !== 4 ||
    new Set(value.branches).size !== value.branches.length ||
    new Set(value.routes).size !== value.routes.length
  )
    return false;
  if (
    value.branches.some((b) => typeof b !== "string" || !branchSet.has(b)) ||
    value.routes.some((r) => typeof r !== "string" || !routeSet.has(r))
  )
    return false;
  if (
    !Number.isInteger(value.decisions) ||
    (value.decisions as number) < 0 ||
    !Number.isInteger(value.visits) ||
    (value.visits as number) < 0
  )
    return false;
  const ids = new Set(["Mara", "Tovin", "Sella", "Brin"]);
  return (
    value.workers.length === 4 &&
    value.workers.every(
      (w) =>
        isObj(w) &&
        typeof w.id === "string" &&
        ids.has(w.id) &&
        (w.lastVisit === undefined || Number.isSafeInteger(w.lastVisit)) &&
        Number.isInteger(w.bond) &&
        (w.bond as number) >= 0 &&
        (w.bond as number) <= 5 &&
        Number.isInteger(w.visited) &&
        (w.visited as number) >= 0 &&
        typeof w.request === "string" &&
        ["none", "tonic", "salvage", "visit"].includes(w.request) &&
        (w.job === undefined || buildingSet.has(w.job as BoroughBuilding)),
    )
  );
}
export function advanceBorough(state: BoroughState): void {
  if (!state.borough) return;
  state.day++;
  produceBorough(state);
}
export function produceBorough(state: BoroughState) {
  if (!state.borough) return;
  const b = state.borough;
  b.decisions++;
  for (const [index, w] of b.workers.entries()) {
    if (w.request === "none" && (b.decisions + index) % 2 === 0)
      w.request = (["salvage", "tonic", "visit"] as const)[
        (b.decisions + index) % 3
      ];
    if (!w.job && w.bond >= 2) {
      const preference = (["Workshop", "Archive", "Garden", "Market"] as const)[
        index
      ];
      if (b.buildings.includes(preference)) w.job = preference;
    }
    if (w.job === "Wayhouse" && b.routes.length) state.points++;
    if (!w.job) continue;
    if (w.job === "Workshop") state.salvage += 1;
    if (w.job === "Garden") state.points += 1;
    if (w.job === "Market" && b.routes.length) state.salvage += 1;
    if (w.job === "Archive" && state.points > 0) state.points += 1;
  }
  if (b.routes.length) state.salvage += Math.min(2, b.routes.length);
  if (b.branches.includes("Wayfarers") && b.routes.length) state.salvage++;
  if (b.branches.includes("Artisans")) state.salvage++;
  if (b.branches.includes("Keepers")) state.points++;
  if (b.branches.includes("Menders") && b.workers.some((w) => w.bond >= 3))
    state.points++;
}
