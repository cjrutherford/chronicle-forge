import { arts, type Art } from "./arts";
import type { Member } from "./company";
export const paths = {
  guard: [
    ["Shieldbearer", "melee"],
    ["Riposte master", "counter"],
  ],
  gunner: [
    ["Sharpshooter", "range"],
    ["Coilwright", "overload"],
  ],
  medic: [
    ["Surgeon", "heal"],
    ["Rescue pilot", "aid"],
  ],
  orla: [
    ["Spotter", "range"],
    ["Wind archer", "far"],
  ],
  fen: [
    ["Pikeman", "close"],
    ["Harrier", "range"],
  ],
  tess: [
    ["Herbalist", "aid"],
    ["Field surgeon", "heal"],
  ],
  bram: [
    ["Siege hand", "far"],
    ["Demolitionist", "overload"],
  ],
} as const;
export const perks = {
  melee: "−1 incoming melee damage",
  counter: "Brace counters for 4 damage",
  range: "+1 attack and skill range",
  overload: "+1 damage to the primary skill target",
  heal: "+1 HP restored per tonic",
  aid: "+2 tonic range",
  close: "+1 attack damage at 1–2 tiles",
  far: "+1 attack damage at 3+ tiles",
  ranged: "−1 incoming ranged damage",
} as const;
export const supply = {
  weapon: [
    ["Hook blade", "close"],
    ["Longbow", "far"],
  ],
  armor: [
    ["Brass vest", "melee"],
    ["Reed cloak", "ranged"],
  ],
} as const;
export const talents = [
  "melee",
  "ranged",
  "far",
  "close",
  "heal",
  "aid",
  "range",
] as const;
export type Talent = (typeof talents)[number];
export const capstones = {
  guard: ["ranged", "close"],
  gunner: ["far", "range"],
  medic: ["ranged", "heal"],
  orla: ["far", "range"],
  fen: ["melee", "close"],
  tess: ["heal", "aid"],
  bram: ["close", "ranged"],
} as const;
export type Outfit = {
  veteran?: Talent;
  dye?: number;
  lesson?: Art;
  expert?: boolean;
  art?: boolean;
} & Partial<Record<"weapon" | "armor" | "path", 0 | 1>>;
export type Outfits = Partial<Record<Member, Outfit>>;
export const volunteers = ["orla", "fen", "tess", "bram"] as const;
export type Specialist = (typeof volunteers)[number];
export function benefit(
  sets: Outfits | undefined,
  id: Member,
  key: keyof typeof perks,
) {
  const kit = sets?.[id];
  if (!kit) return false;
  return (
    kit.veteran === key ||
    (id !== "leader" &&
      kit.path !== undefined &&
      paths[id][kit.path][1] === key) ||
    (kit.weapon !== undefined && supply.weapon[kit.weapon][1] === key) ||
    (kit.armor !== undefined && supply.armor[kit.armor][1] === key)
  );
}
export function dress(
  sets: Outfits,
  id: Member,
  slot: "path" | "weapon" | "armor",
  n: 0 | 1,
) {
  const next = structuredClone(sets);
  const remove = sets[id]?.[slot] === n;
  if (slot !== "path")
    for (const kit of Object.values(next))
      if (kit[slot] === n) delete kit[slot];
  const kit = (next[id] ??= {});
  if (slot === "path") {
    delete kit.art;
    delete kit.veteran;
    delete kit.expert;
    delete kit.lesson;
  }
  if (remove) delete kit[slot];
  else kit[slot] = n;
  return next;
}
export function validOutfits(sets: Outfits | undefined) {
  if (sets === undefined) return true;
  if (!sets || typeof sets !== "object" || Array.isArray(sets)) return false;
  const used = new Set<string>();
  for (const [id, kit] of Object.entries(sets)) {
    if (
      (id !== "leader" && !Object.hasOwn(paths, id)) ||
      !kit ||
      typeof kit !== "object" ||
      Array.isArray(kit)
    )
      return false;
    for (const [slot, n] of Object.entries(kit)) {
      if (
        slot === "dye" &&
        Number.isInteger(n) &&
        Number(n) >= 0 &&
        Number(n) < colors.length
      )
        continue;
      if (
        slot === "veteran" &&
        id !== "leader" &&
        kit.path !== undefined &&
        talents.includes(n as Talent)
      )
        continue;
      if (
        slot === "lesson" &&
        kit.art &&
        typeof n === "string" &&
        Object.hasOwn(arts, n)
      )
        continue;
      if (
        slot === "expert" &&
        n === true &&
        kit.path !== undefined &&
        id !== "leader"
      )
        continue;
      if (
        slot === "art" &&
        n === true &&
        kit.path !== undefined &&
        id !== "leader"
      )
        continue;
      if (n !== 0 && n !== 1) return false;
      if (slot === "path") {
        if (id === "leader") return false;
        continue;
      }
      if ((slot !== "armor" && slot !== "weapon") || used.has(slot + n))
        return false;
      used.add(slot + n);
    }
  }
  return true;
}

// Each branch earns its own field experience. Keep training when switching jobs.
export const advanced = {
  guard: ["Glacier", "Surge"],
  gunner: ["Spark", "Storm"],
  medic: ["Rime", "Surge"],
  orla: ["Rime", "Storm"],
  fen: ["Kiln", "Surge"],
  tess: ["Spark", "Glacier"],
  bram: ["Wildfire", "Kiln"],
} as const;
export type Training = Partial<
  Record<Exclude<Member, "leader">, [number, number]>
>;
export function trained(
  progress: Training | undefined,
  id: Member,
  kit: Outfit,
) {
  return (
    id !== "leader" &&
    kit.path !== undefined &&
    (progress?.[id]?.[kit.path] ?? 0) >= 1
  );
}
export function validTraining(t: Training | undefined) {
  return (
    t === undefined ||
    (!!t &&
      typeof t === "object" &&
      !Array.isArray(t) &&
      Object.entries(t).every(
        ([id, v]) =>
          Object.hasOwn(paths, id) &&
          Array.isArray(v) &&
          v.length === 2 &&
          v.every((n) => Number.isInteger(n) && n >= 0 && n <= 2),
      ))
  );
}
export const colors = ["River blue", "Sunset", "Jade"] as const;
export const livery = [0x94cbff, 0xffab88, 0x8fffd2];
