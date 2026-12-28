import { spell } from "../../libs/engine/squad";
import { control, operation, type Kit } from "../../libs/engine";
import {
  forecast,
  shielded,
  shotInRange,
  activeCompanion,
  tonicRange,
  allies,
  opponents,
  beacons,
  holdTarget,
  incoming,
  deployment,
  reach as attackReach,
  walk,
  range,
  type Squad,
  type Mode,
} from "../../libs/engine/squad";
import { neighbors, stepCost, type Mission } from "../../libs/project";
export function pathTo(b: Squad, i: number) {
  const cost = walk(b);
  if (!Number.isFinite(cost[i]) || i === b.enemy) return [];
  const path = [i];
  while (i !== b.hero) {
    const prev = neighbors(i, b.width, b.height).find(
      (j) => cost[j] + stepCost(b.tiles[j], b.tiles[i]) === cost[i],
    );
    if (prev === undefined) return [];
    path.unshift(prev);
    i = prev;
  }
  return path;
}

export function battlefield(
  b: Squad,
  m: Mission,
  k: Kit,
  mode: Mode,
  cursor: number,
) {
  const gate = control(b),
    exit = b.tiles.indexOf("exit"),
    op = operation(
      m,
      b.guard || b.gunner || b.medic || activeCompanion(b)
        ? {
            ...k,
            job: b.gunner ? "machinist" : "scout",
            technique: undefined,
            secondary: undefined,
          }
        : k,
    );
  const d = walk(b);
  const patients = mode === "item" ? allies(b) : [];
  const area = b.placing
    ? deployment(b, m)
    : b.tiles
        .map((_, i) => i)
        .filter((i) => {
          if (mode === "move") return d[i] > 0 && d[i] <= b.ap;
          if (mode === "item")
            return (
              patients.some((a) => a.i === i) &&
              range(i, b.hero, b.width) <= tonicRange(b)
            );
          if (shielded(b, m, i)) return false;
          if (mode === "shoot") return shotInRange(b, m, i);
          if (mode === "skill" && b.guard && !spell(b)) return i === b.hero;
          return (
            range(i, b.hero, b.width) <=
            (mode === "use" ? op.range : attackReach(b, m))
          );
        });
  const a = forecast(b, m, k, mode, cursor);
  const path = mode === "move" && a.valid ? pathTo(b, cursor) : [];

  const approach =
    mode === "shoot" &&
    !shielded(b, m, cursor) &&
    opponents(b).some((e) => e.i === cursor) &&
    !shotInRange(b, m, cursor)
      ? d.flatMap((cost, i) =>
          cost > 0 &&
          cost + (m.shotCost ?? 2) <= b.ap &&
          shotInRange(b, m, cursor, i)
            ? [i]
            : [],
        )
      : [];
  const sites = m.objective === "hold" ? beacons(b, m) : [];
  const remaining = opponents(b).length;
  const nextRound = Math.min(...incoming(b, m).map((p) => p.round));
  const objective = b.placing
    ? "Deploy squad"
    : (m.requiresControl || m.objective === "rout") && gate >= 0
      ? m.requiresControl && m.objective === "rout"
        ? "Break shield · " + op.text
        : op.text
      : m.objective === "rout"
        ? remaining
          ? m.requiresControl && b.enemy >= 0
            ? "Captain " + b.foe + " HP · " + remaining + " left"
            : "Defeat all · " + remaining + " left"
          : Number.isFinite(nextRound)
            ? "Patrol · R" + nextRound
            : "Field clear"
        : m.objective === "hold"
          ? sites.length > 1
            ? sites
                .map(
                  (site, j) =>
                    (j ? "B" : "A") +
                    (site.contested ? "!" : site.occupied ? "✓" : "○"),
                )
                .join(" ") +
              " · " +
              b.held +
              "/" +
              holdTarget(b, m)
            : (opponents(b).some((e) => range(e.i, exit, b.width) <= 1)
                ? "Contested"
                : "Hold beacon") +
              " · " +
              b.held +
              "/" +
              holdTarget(b, m)
          : !b.open
            ? op.text
            : b.family >= 0
              ? "Protect the travelers"
              : "Bring Ren to the exit";
  return {
    ...a,
    tip: b.placing
      ? b.wingHP > 0
        ? "Tap blue ground to place " +
          (b.team[b.placingTeam]?.name ??
            (b.placingAid ? "Iri" : b.placingWing ? "Nell" : "Vale"))
        : "Choose a blue tile for Vale, then start"
      : approach.length
        ? "Move to a blue tile to line up your attack"
        : a.tip,
    area: approach.length ? approach : area,
    approach,
    path,
    objective,
    op,
    gate,
    exit: m.objective === "rout" ? -1 : exit,
  };
}

// Find a legal approach to the wheel, reserving AP for the action when possible.
export function wheelLesson(b: Squad, m: Mission, k: Kit) {
  if (
    b.placing ||
    b.open ||
    m.id !== "reservoir" ||
    b.guard ||
    b.gunner ||
    b.medic ||
    activeCompanion(b)
  )
    return;
  const gate = control(b);
  if (gate < 0) return;
  const op = operation(m, k),
    cost = walk(b);
  const dest = neighbors(gate, b.width, b.height)
    .filter((i) => Number.isFinite(cost[i]))
    .sort((a, c) => cost[a] - cost[c])[0];
  if (dest === undefined) return;
  if (dest === b.hero)
    return {
      path: [],
      tip:
        b.ap >= op.cost
          ? "Choose " + op.text + " · " + op.cost + " AP. Then pick a signal."
          : "Wait to finish Ren’s turn. AP refills next round.",
    };
  const path = pathTo(b, dest).filter((i) => cost[i] <= b.ap);
  const end = path.at(-1);
  if (end === undefined || end === b.hero)
    return {
      path: [],
      tip: "Wait to finish the turn, or switch to a ready ally.",
    };
  return {
    path,
    tip:
      "Follow the dots toward the wheel · " +
      cost[end] +
      " AP. " +
      (end === dest && b.ap - cost[end] >= op.cost
        ? "Keep " + op.cost + " AP to drain."
        : "Switch keeps unused AP."),
  };
}
