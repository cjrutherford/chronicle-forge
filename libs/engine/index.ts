import type { Job } from "./jobs";
import {
  range,
  neighbors,
  openedTiles,
  distances,
  type Mission,
} from "../project";
import { built, type Holdings } from "./district";
export type Kit = Holdings & {
  job: Job;
  secondary?: import("./jobs").Support;
  mastered?: Job[];
  recruit: boolean;
  technique?: "restart" | "pilot";
};
export function start(m: Mission, k: Kit) {
  const hero = m.landing >= 0 && built(k, "Bunkhouse") ? m.landing : m.spawn;
  return {
    hero,
    leaderJob: k.job,
    ...(k.secondary ? { secondary: k.secondary } : {}),
    mastery: k.mastered?.includes(k.job) ?? false,
    width: m.width ?? 8,
    height: m.height ?? 8,
    tiles: m.tiles.slice(),
    turn: 1,
    hp: 6,
    enemy: m.enemy,
    foe: m.captainHP ?? (m.objective === "rout" && m.requiresControl ? 12 : 4),
    held: 0,
    decisionIndex: -1,
    escortBonus: 0,
    family: m.objective ? -1 : m.family,
    open: false,
    ap:
      m.ap +
      Number(k.job === "scout" && k.mastered?.includes("scout") === true),
    done: "",
    note: m.dialogue,
  };
}
export type Battle = ReturnType<typeof start>;
export { distances };
export function control(b: Battle) {
  return b.tiles.findIndex((t) => ["gate", "lift"].includes(t));
}
export function operation(m: Mission, k: Kit) {
  if (k.technique === "restart" && m.trigger !== "flood")
    return { text: "Remote restart", cost: 1, range: 4 };
  if (
    m.trigger === "lift" &&
    (k.job === "machinist" ||
      k.job === "artificer" ||
      k.secondary === "machinist")
  )
    return { text: "Remote restart", cost: 1, range: 4 };
  if (m.trigger === "lift" && built(k, "Workshop"))
    return { text: "Portable winch", cost: 2, range: 3 };
  if (m.trigger === "drain" && k.recruit)
    return { text: "Guide the sluice", cost: 1, range: 2 };
  return {
    text: { lift: "Crank lift", flood: "Open gate", drain: "Drain road" }[
      m.trigger
    ],
    cost: 3,
    range: 1,
  };
}
export function choice(b: Battle, m: Mission, k: Kit, i: number) {
  const op = operation(m, k);
  if (i < 0) return;
  if (i === b.enemy && m.objective === "rout" && m.requiresControl && !b.open)
    return {
      cost: 2,
      legal: false,
      text: "Shielded",
      hint: "Activate the control first",
    };
  if (i === b.enemy)
    return {
      cost: 2,
      legal: range(b.hero, i, b.width) <= m.reach,
      text: "Shoot",
      hint: "Move within " + m.reach + " tiles",
    };
  if (!b.open && i === control(b))
    return {
      ...op,
      legal:
        range(b.hero, i, b.width) <= op.range &&
        !(m.trigger === "flood" && m.changes.includes(b.hero)),
      hint: "Stand within " + op.range + " of the control on safe ground",
    };
  const cost = distances(b, b.hero, [b.enemy])[i];
  return {
    cost,
    legal: cost > 0 && isFinite(cost),
    text: "Move",
    hint: "Choose another tile",
  };
}
export function act(b: Battle, m: Mission, k: Kit, i: number): Battle {
  if (b.done) return b;
  const next = { ...b, tiles: b.tiles.slice() };
  if (i === -1) {
    next.turn++;
    next.ap = m.ap + Number(b.leaderJob === "scout" && b.mastery);
    const log = [];
    if (b.enemy >= 0) {
      const dist = distances(b, b.hero);
      if (range(b.hero, b.enemy, b.width) <= 1) {
        next.hp -= 2;
        log.push("Rival struck for 2.");
      } else {
        next.enemy = [b.enemy, ...neighbors(b.enemy, b.width, b.height)].sort(
          (x, y) => dist[x] - dist[y],
        )[0];
        log.push(
          next.enemy === b.enemy ? "Rival holds position." : "Rival advances.",
        );
      }
    }
    if (b.open && b.family >= 0) {
      const exit = b.tiles.indexOf("exit"),
        d = distances(b, exit);
      const speed =
        m.evacuate + (b.escortBonus ?? 0) + (k.technique === "pilot" ? 1 : 0);
      for (let step = 0; step < speed; step++)
        next.family = [
          next.family,
          ...neighbors(next.family, b.width, b.height),
        ].sort((x, y) => d[x] - d[y])[0];
      if (next.family === exit) {
        next.family = -1;
        log.push(
          m.withdraw
            ? "Crossing clear. Reach the gold exit."
            : "The travelers are safe.",
        );
      } else log.push("Travelers advance toward the exit.");
    }
    next.note = log.join(" ") || "A new turn begins.";
  } else {
    const a = choice(b, m, k, i);
    if (!a?.legal || a.cost > b.ap) return b;
    next.ap -= a.cost;
    if (i === b.enemy) {
      next.foe -= m.attack;
      if (next.foe <= 0) next.enemy = -1;
      next.note =
        next.enemy < 0
          ? "The rival retreats."
          : "Your shot deals " + m.attack + " damage.";
    } else if (!b.open && i === control(b)) {
      next.open = true;
      next.tiles = openedTiles(m);
      next.note = "Passage open. End turns to escort the travelers.";
    } else {
      next.hero = i;
      next.note = "Moved " + a.cost + " AP.";
    }
  }
  if (next.hp <= 0) next.done = "lost";
  else if (
    !m.objective &&
    next.family === -1 &&
    (!m.withdraw || next.tiles[next.hero] === "exit")
  )
    next.done = "won";
  return next;
}
