import { built, deliveryReward, finishBuild, type Holdings } from "./district";
import { issue, neighbors, type Frontier, type Mission } from "../project";

export function regionIssue(f: Frontier) {
  if (
    [f.craftDays, f.seasonDays].some(
      (days) =>
        days !== undefined &&
        (!Number.isInteger(days) || days < 1 || days > 90),
    )
  )
    return "Use 1–90 days for seasons and production.";
  if (f.recipes !== undefined) {
    if (!f.recipes || typeof f.recipes !== "object" || Array.isArray(f.recipes))
      return "Invalid recipes.";
    for (const [id, r] of Object.entries(f.recipes)) {
      if (
        !["smith", "keeper"].includes(id) ||
        !r ||
        !Number.isInteger(r.days) ||
        r.days < 1 ||
        r.days > 90 ||
        !Number.isInteger(r.cost) ||
        r.cost < 0 ||
        r.cost > 9 ||
        !Number.isInteger(r.season) ||
        r.season < 0 ||
        r.season > 4
      )
        return "Choose 1–90 production days, 0–9 salvage and a valid season.";
    }
  }
  const sites = [f.home, f.outpost, f.branch];
  if (new Set(sites).size !== 3)
    return "Place each settlement on a separate tile.";
  const path = new Set([...sites, ...f.roads]);
  const reached = new Set([f.home]);
  for (const i of reached)
    for (const j of neighbors(i)) if (path.has(j)) reached.add(j);
  if (reached.size !== path.size)
    return "Join all road tiles and both sites to Riverward along tile edges.";
  if (!Number.isSafeInteger(f.seed) || f.seed < 1 || f.seed > 2147483647)
    return "Use a whole seed from 1 to 2147483647.";
  if (!f.variable.length) return "Mark at least one tunnel tile for variation.";
  if (f.contracts !== undefined) {
    if (!Array.isArray(f.contracts)) return "Invalid contract list";
    const ids = new Set<string>();
    for (const m of f.contracts) {
      if (!m.id || m.id === f.tunnel.id || ids.has(m.id))
        return "Give each contract a unique ID";
      ids.add(m.id);
      const c = m.charter;
      if (
        c !== undefined &&
        (!c ||
          !["Workshop", "Bunkhouse"].includes(c.building) ||
          !["boots", "tonic", "assist"].includes(c.aid) ||
          typeof c.crane !== "boolean" ||
          typeof c.homecoming !== "string" ||
          !c.homecoming.trim() ||
          !Number.isInteger(c.deliveries) ||
          c.deliveries < 0 ||
          c.deliveries > 99)
      )
        return (
          m.title + " · Check building, aid, delivery count and homecoming."
        );
      const problem = issue(m);
      if (problem) return m.title + " · " + problem;
    }
  }
  return issue(f.tunnel);
}

export function variableGround(m: Mission, i: number) {
  return (
    ["low", "high"].includes(m.tiles[i]) &&
    ![
      m.spawn,
      m.enemy,
      m.archer,
      m.sentry,
      m.family,
      m.landing,
      ...m.changes,
    ].includes(i)
  );
}

// Each contract has a repeatable layout. Reject terrain rolls that sever the route.
export function expedition(f: Frontier, completed: number): Mission {
  const m = structuredClone(f.tunnel);
  let seed = (f.seed + Math.imul(completed, 0x9e3779b9)) >>> 0;
  for (const i of [...f.variable].sort((a, b) => a - b)) {
    if (!variableGround(m, i)) continue;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const old = m.tiles[i];
    m.tiles[i] = ["wall", "high", "low", "low"][seed >>> 30];
    if (m.tiles[i] === "wall" && issue(m)) m.tiles[i] = old;
  }
  return m;
}

export const berths = [
  { tile: 20, label: "Upper bend" },
  { tile: 44, label: "Bridge" },
  { tile: 52, label: "Lower docks" },
];
export function initialRoute() {
  return {
    outpost: false,
    branch: false,
    deliveries: 0,
    completed: [] as string[],
    berth: 44,
    activeSeed: undefined as number | undefined,
    active: null as Mission | null,
  };
}
export type Route = ReturnType<typeof initialRoute>;

export function regionTiles(f: Frontier, r: Route) {
  const tiles: string[] = Array.from({ length: 64 }, (_, i) =>
    i % 8 === 4 ? "water" : i < 16 ? "high" : "low",
  );
  for (const i of f.roads) tiles[i] = r.deliveries ? "trade" : "road";
  tiles[f.home] = "hall";
  tiles[f.outpost] = r.outpost ? "shop" : "camp";
  tiles[f.branch] = r.branch ? "house" : "port";
  return tiles;
}

type Economy = Holdings & { route: Route; salvage: number; day: number };
export function establish(s: Economy, site: "outpost" | "branch") {
  if (s.route[site] || s.salvage < 1 || s.route.active) return;
  if (site === "branch" && !s.route.outpost) return;
  s.route[site] = true;
  s.salvage--;
  s.day++;
}

export function deliver(s: Economy) {
  if (!s.route.active) return;
  if (s.route.active.id && s.route.active.charter) {
    const completed = (s.route.completed ??= []);
    if (!completed.includes(s.route.active.id))
      completed.push(s.route.active.id);
  }
  delete s.route.activeSeed;
  s.route.active = null;
  s.route.deliveries++;
  s.day++;
  s.salvage += deliveryReward(s);
  finishBuild(s);
}

export const aidLabels = {
  boots: "+1 opening AP",
  tonic: "+1 shared tonic",
  assist: "Adjacent allies assist attacks",
};
export function locked(s: Holdings & { route: Route }, m: Mission) {
  const c = m.charter;
  if (!c) return "";
  if (!built(s, c.building)) return "Finish a " + c.building + " in Riverward";
  if (s.route.deliveries < c.deliveries)
    return (
      "Complete " + (c.deliveries - s.route.deliveries) + " more deliveries"
    );
  return "";
}
export function dispatch(
  s: Holdings & { route: Route },
  f: Frontier,
  index?: number,
) {
  const r = s.route;
  if (!r.branch || r.active) return false;
  const mission =
    index === undefined ? expedition(f, r.deliveries) : f.contracts?.[index];
  if (!mission || locked(s, mission)) return false;
  r.activeSeed = index === undefined ? f.seed : undefined;
  r.active = structuredClone(mission);
  return true;
}
export function completedQuays(f: Frontier | undefined, r: Route) {
  return (
    f?.contracts?.filter((m) => m.charter && r.completed?.includes(m.id!)) ?? []
  );
}
