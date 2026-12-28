// Member IDs follow the tactical slots, never their current place in turn order.
export const members = {
  leader: { name: "Ren", talent: "Uses the currently equipped job.", task: "" },
  guard: {
    name: "Vale",
    talent: "Brace protects adjacent allies and counters melee hits.",
    task: "Brace beside another guild member.",
  },
  gunner: {
    name: "Nell",
    talent:
      "Overload marks a target and deals 1 damage. Operate lifts at range.",
    task: "Use Overload or operate a control.",
  },
  medic: {
    name: "Iri",
    talent: "Field medicine reaches allies three tiles away.",
    task: "Give a tonic to another member.",
  },
  orla: {
    name: "Orla",
    talent: "Flare marks the target and all adjacent enemies.",
    task: "Fire a Flare from at least three tiles away.",
  },
  fen: {
    name: "Fen",
    talent:
      "Skewer marks a foe and deals 2 damage to the enemy directly behind it in a straight line.",
    task: "Use Skewer from two tiles away.",
  },
  tess: {
    name: "Tess",
    talent: "Distill restores 4 HP per tonic at up to three tiles.",
    task: "Use a tonic on someone with 3 HP or less.",
  },
  bram: {
    name: "Bram",
    talent:
      "Blast marks a foe and deals 1 damage to it and neighboring enemies.",
    task: "Set off a Blast.",
  },
};
export type Member = keyof typeof members;
export type Friend = Exclude<Member, "leader">;
export const friends = Object.keys(members).filter(
  (id) => id !== "leader",
) as Friend[];
import { arts, type Art } from "./arts";
import { talents, paths, type Talent } from "./disciplines";
export interface PersonalStory {
  capstones?: [Talent, Talent];
  origin?: string;
  lessons?: [Art, Art];
  title: string;
  request: string;
  question: string;
  replies: { answer: string; response: string }[];
}
export type Stories = Record<Friend, PersonalStory>;
export function storyIssue(stories?: Stories) {
  if (!stories) return "";
  for (const id of friends) {
    const s = stories[id];
    if (
      !s?.title.trim() ||
      (s.capstones !== undefined &&
        (!Array.isArray(s.capstones) ||
          s.capstones.length !== 2 ||
          s.capstones.some(
            (t, i) => !talents.includes(t) || t === paths[id][i][1],
          ))) ||
      (s.origin !== undefined && typeof s.origin !== "string") ||
      (s.lessons !== undefined &&
        (!Array.isArray(s.lessons) ||
          s.lessons.length !== 2 ||
          s.lessons.some(
            (a) => typeof a !== "string" || !Object.hasOwn(arts, a),
          ))) ||
      !s.request.trim() ||
      !s.question.trim() ||
      s.replies.length !== 2 ||
      s.replies.some((r) => !r.answer.trim() || !r.response.trim())
    )
      return (
        "Finish both responses and the personal story for " +
        members[id].name +
        "."
      );
  }
  return "";
}
export const items = {
  lens: { name: "Survey lens", effect: "+1 attack and skill range" },
  wrap: { name: "Linen wrap", effect: "+1 HP from each tonic you give" },
  guard: {
    name: "Vale’s buckler",
    effect: "Reduce incoming melee damage by 1",
  },
  gunner: { name: "Nell’s coil", effect: "+1 damage on elevated attacks" },
  medic: { name: "Iri’s satchel", effect: "+2 tonic range" },
  orla: { name: "Orla’s fletching", effect: "Ignore brush cover" },
  fen: {
    name: "Fen’s spearhead",
    effect: "+1 damage against adjacent enemies",
  },
  tess: { name: "Tess’s cordial", effect: "Restore up to 6 HP per tonic" },
  bram: { name: "Bram’s fuse", effect: "+1 damage against marked targets" },
};
export type Item = keyof typeof items;
export type Gear = Partial<Record<Member, Item>>;
export function guild() {
  return {
    gear: {} as Gear,
    training: {} as import("./disciplines").Training,
    outfits: {} as import("./disciplines").Outfits,
    signed: [] as import("./disciplines").Specialist[],
    lineup: [] as import("./disciplines").Specialist[],
    known: [] as Friend[],
    completed: [] as Friend[],
    answers: {} as Partial<Record<Friend, number>>,
  };
}
export type GuildBook = ReturnType<typeof guild>;
export function rank(g: GuildBook, id: Friend) {
  return g.answers[id] !== undefined
    ? 3
    : g.completed.includes(id)
      ? 2
      : g.known.includes(id)
        ? 1
        : 0;
}
export function bond(g: GuildBook, id: Friend, index: number) {
  if (rank(g, id) !== 2 || ![0, 1].includes(index)) return g;
  return { ...g, answers: { ...g.answers, [id]: index } };
}
export function available(g: GuildBook, key: Item) {
  return key === "lens" || key === "wrap" || g.answers[key] !== undefined;
}
export function equip(g: GuildBook, id: Member, item: Item | undefined) {
  if (item && !available(g, item)) return g;
  const gear = { ...g.gear };
  for (const key of Object.keys(gear) as Member[])
    if (gear[key] === item) delete gear[key];
  if (item) gear[id] = item;
  else delete gear[id];
  return { ...g, gear };
}
export function homecoming(
  g: GuildBook,
  b: {
    done: string;
    deployed: string[];
    goals: Friend[];
    outfits?: import("./disciplines").Outfits;
  },
) {
  if (b.done !== "won") return g;
  const training = structuredClone(g.training ?? {});
  for (const id of friends) {
    const branch = b.outfits?.[id]?.path;
    if (branch === undefined || !b.deployed.includes(id)) continue;
    const record = (training[id] ??= [0, 0]);
    record[branch] = Math.min(2, record[branch] + 1);
  }
  return {
    ...g,
    training,
    known: friends.filter(
      (id) => g.known.includes(id) || b.deployed.includes(id),
    ),
    completed: friends.filter(
      (id) => g.completed.includes(id) || b.goals.includes(id),
    ),
  };
}
