import type { Frontier, Mission } from "../project";
import { built, type Holdings } from "./district";
import { goods, type initialLife } from "./residents";
export const seasons = [
  { name: "Floodrise", reason: "Ferry crews need steady lamps.", kind: "hold" },
  {
    name: "High sun",
    reason: "Clear raiders from the salt road.",
    kind: "rout",
  },
  {
    name: "Harvest",
    reason: "Bring grain through the old tunnels.",
    kind: "escort",
  },
  {
    name: "Frost",
    reason: "The landing is the last safe crossing.",
    kind: "hold",
  },
];
export function season(day: number, f: Frontier) {
  const length = f.seasonDays ?? 7;
  const n = Math.floor((day - 1) / length);
  return {
    ...seasons[n % 4],
    year: 1 + Math.floor(n / 4),
    until: (n + 1) * length,
  };
}
export function seasonalFee(day: number, f: Frontier, m: Mission) {
  return f.seasonDays && season(day, f).kind === (m.objective ?? "escort")
    ? 1
    : 0;
}
export type Work = { item: keyof typeof goods; due: number };
type Town = Holdings & {
  day: number;
  work: Work | null;
  life: ReturnType<typeof initialLife>;
  salvage: number;
};
export function commission(t: Town, item: Work["item"], duration: number) {
  if (t.work || t.life.packed || !built(t, goods[item].building)) return false;
  t.work = { item, due: t.day + duration };
  return true;
}
export function collect(t: Town) {
  if (!t.work || t.work.due > t.day || t.life.packed) return false;
  t.life.packed = t.work.item;
  t.work = null;
  return true;
}

export function recipe(f: Frontier, id: Work["item"], day: number) {
  const item = f.recipes?.[id];
  const seasonNow =
    !!item?.season &&
    !!f.seasonDays &&
    seasons[item.season - 1]?.name === season(day, f).name;
  const days = Math.max(
    1,
    (item?.days ?? f.craftDays ?? 1) - Number(seasonNow),
  );
  return { days, cost: item?.cost ?? 0, seasonNow };
}
export function placeOrder(
  t: Town,
  id: Work["item"],
  f: Frontier,
  reserve: number,
) {
  const { days, cost } = recipe(f, id, t.day);
  if (!f.craftDays || t.salvage - cost < reserve || !commission(t, id, days))
    return false;
  t.salvage -= cost;
  return true;
}
