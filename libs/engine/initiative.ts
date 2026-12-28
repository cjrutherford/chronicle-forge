import {
  allies,
  beacons,
  holdTarget,
  endRound,
  order,
  type Squad,
} from "./squad";
import type { Mission } from "../project";
import type { Kit } from "./index";

// Resolve a hypothetical all-wait round through the same pathfinding, guard,
// damage and reinforcement rules used when the player actually commits.
export function initiativePreview(b: Squad, m: Mission, k: Kit, actor = "Ren") {
  if (b.placing || b.done) return [];
  const rows: string[] = [];
  const next = endRound(structuredClone(b), m, k, (frame, role, action) => {
    const square = squareName(action.to, b.width);
    rows.push(
      (action.from === action.to ? "" : role + " → " + square + " · ") +
        frame.note,
    );
  });
  if (next.done === "lost") rows.push("The squad falls.");
  else if (next.done === "won") rows.push("Objective secured.");
  else if (next.family !== b.family) rows.push("The escort advances.");
  if (!next.done) {
    for (const entry of m.patrols ?? []) {
      if (entry.round !== next.turn) continue;
      const joined = next.extras.some((e) => e.patrol === entry.i);
      rows.push(
        entry.role +
          (joined ? " arrives at " : " intercepted at ") +
          squareName(entry.i, b.width),
      );
    }
  }
  for (const ally of allies(b)) {
    const hp = allies(next).find((u) => u.id === ally.id)?.hp ?? 0;
    if (hp < ally.hp)
      rows.push(
        squareName(ally.i, b.width) +
          " · " +
          ally.hp +
          " → " +
          hp +
          " HP" +
          (hp === 0 ? " · fallen" : ""),
      );
  }
  if (m.objective === "hold" && next.done !== "lost") {
    rows.push(
      beacons(next, m)
        .map(
          (site, i) =>
            "Beacon " +
            (i ? "B" : "A") +
            " · " +
            (site.contested ? "contested" : site.occupied ? "held" : "vacant"),
        )
        .join(" / "),
    );
    rows.push(
      "Hold progress · " +
        b.held +
        " → " +
        next.held +
        " / " +
        holdTarget(b, m),
    );
  }
  if (!next.done)
    for (const p of m.patrols ?? [])
      if (p.round > next.turn)
        rows.push(
          "Round " +
            p.round +
            " · " +
            p.role +
            " due at " +
            squareName(p.i, b.width),
        );
  if (!rows.length) rows.push("No enemies act this round.");
  return [order(b, actor).join(" → "), ...rows];
}

function squareName(i: number, width: number) {
  const column = i % width;
  return (
    (column >= 26 ? "A" : "") +
    String.fromCharCode(65 + (column % 26)) +
    String(1 + Math.floor(i / width))
  );
}
