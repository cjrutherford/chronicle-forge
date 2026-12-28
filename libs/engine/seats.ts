import type { Member } from "./company";
import { member, type Squad } from "./squad";

/** Stable shared-device seat for the actor currently selected by the battle. */
export function seat(b: Squad): 1 | 2 {
  const actor: Member = member(b);
  if (actor === "leader" || actor === "gunner") return 1;
  return ["guard", "medic", "orla", "fen", "tess", "bram"].indexOf(actor) %
    2 ===
    0
    ? 2
    : 1;
}

/** Return the seat to hand off to when an action advances or ends a battle. */
export function handoff(before: Squad, after: Squad): 1 | 2 | null {
  if (after.done) return null;
  const a = seat(before),
    b = seat(after);
  return a === b ? null : b;
}
