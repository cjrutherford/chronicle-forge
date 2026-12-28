import { neighbors, type Plot } from "../project";
export type Building = "Workshop" | "Bunkhouse";
type Yield = Plot["bonus"];
export type Site = Plot & {
  building: Building;
  ready: boolean;
  upgrading?: boolean;
  upgraded?: boolean;
};
export type Holdings = { building: string; district?: Site[] };
export const defaultPlots: Plot[] = [
  { tile: 26, bonus: "tonic" },
  { tile: 38, bonus: "salvage" },
];

export function districtTiles(sites: Site[], council = "") {
  const tiles: string[] = Array(64).fill("low");
  for (const i of [0, 1, 2, 8, 9, 10, 16, 17]) tiles[i] = "high";
  for (const i of [4, 12, 20, 28, 44, 52, 60]) tiles[i] = "water";
  if (council !== "homes") for (const i of [45, 46, 53, 54]) tiles[i] = "water";
  tiles[36] = "bridge";
  tiles[18] = "hall";
  if (council === "mill") tiles[19] = "shop";
  if (council === "homes") tiles[54] = "house";
  const active = sites.find(pending);
  for (const site of sites)
    tiles[site.tile] = site.ready
      ? site.building === "Workshop"
        ? "shop"
        : "house"
      : site === active
        ? "construction"
        : "supplies";
  return tiles;
}
export function plotIssue(plots: Plot[]) {
  if (!Array.isArray(plots) || plots.length !== 2)
    return "Choose two riverside plots.";
  const tiles = districtTiles([]);
  for (const p of plots) {
    if (
      !p ||
      !Number.isInteger(p.tile) ||
      tiles[p.tile] !== "low" ||
      [19, 34, 35].includes(p.tile)
    )
      return "Use open low ground away from the hall, council sites and guild members.";
    if (!["tonic", "salvage"].includes(p.bonus))
      return "Choose a production bonus for each plot.";
  }
  return plots[0].tile === plots[1].tile
    ? "Plots must occupy different tiles."
    : "";
}
export function description(b: Yield) {
  return b === "tonic" ? "+1 tonic per deployment" : "+1 salvage per delivery";
}
export function restoreDistrict(s: Holdings, plots: Plot[]) {
  if (
    !s.district?.length &&
    (s.building === "Workshop" || s.building === "Bunkhouse")
  )
    s.district = [{ ...plots[0], building: s.building, ready: true }];
}
export function built(s: Holdings, building: Building) {
  return (
    s.building === building ||
    !!s.district?.some((site) => site.ready && site.building === building)
  );
}
export function production(s: Holdings, bonus: Yield) {
  return (
    s.district?.reduce(
      (sum, site) =>
        sum +
        (site.ready && site.bonus === bonus ? (site.upgraded ? 2 : 1) : 0),
      0,
    ) ?? 0
  );
}
export function deliveryReward(s: Holdings) {
  return 2 + Number(built(s, "Workshop")) + production(s, "salvage");
}
export function queueBuild(
  s: { district: Site[]; salvage: number },
  plots: Plot[],
  tile: number,
  building: Building,
  reserve = 0,
) {
  const plot = plots.find((p) => p.tile === tile);
  if (
    !plot ||
    plotIssue(plots) ||
    s.salvage <= reserve ||
    s.district.some((site) => site.tile === tile || site.building === building)
  )
    return false;
  s.salvage--;
  s.district.push({ ...plot, building, ready: false });
  return true;
}
export function pending(site: Site) {
  return !site.ready || !!site.upgrading;
}
export const upgradeCost = 2;
export function queueUpgrade(
  s: { district: Site[]; salvage: number },
  tile: number,
  reserve = 0,
) {
  const site = s.district.find((s) => s.tile === tile);
  if (
    !site ||
    pending(site) ||
    site.upgraded ||
    s.salvage - reserve < upgradeCost
  )
    return false;
  s.salvage -= upgradeCost;
  site.upgrading = true;
  // Construction and renovations share one FIFO queue. Keep current benefits online.
  s.district = s.district.filter((other) => other !== site).concat(site);
  return true;
}
export function finishBuild(s: Holdings) {
  const next = s.district?.find(pending);
  if (next?.upgrading) {
    delete next.upgrading;
    next.upgraded = true;
  } else if (next) next.ready = true;
  return next;
}

// Connect the guild hall to its bridge and each entrance without walking through buildings.
export function streets(
  tiles: string[],
  plots: number[],
  extra: number[] = [],
) {
  const goals = new Set([
    36,
    ...plots,
    ...tiles.flatMap((t, i) => (["shop", "house"].includes(t) ? [i] : [])),
  ]);
  const paths = new Set([18]);
  for (const goal of goals) {
    const queue = [18],
      prev = new Map([[18, -1]]);
    for (const i of queue) {
      if (i === goal) break;
      for (const j of neighbors(i)) {
        if (prev.has(j) || tiles[j] === "water") continue;
        if (
          j !== goal &&
          (plots.includes(j) || !["bridge", "high", "low"].includes(tiles[j]))
        )
          continue;
        prev.set(j, i);
        queue.push(j);
      }
    }
    if (prev.has(goal))
      for (let i = goal; i >= 0; i = prev.get(i)!) paths.add(i);
  }
  for (const i of extra)
    if (tiles[i] === "low" && !plots.includes(i)) paths.add(i);
  return [...paths];
}
export function togglePath(
  tiles: string[],
  plots: number[],
  extra: number[],
  i: number,
) {
  if (extra.includes(i)) return extra.filter((j) => j !== i);
  if (
    tiles[i] !== "low" ||
    plots.includes(i) ||
    streets(tiles, plots).includes(i)
  )
    return extra;
  return [...extra, i];
}
