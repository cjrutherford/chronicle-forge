import { allies, type Squad } from "./squad";
import type { Mission } from "../project";

export const pair = ["guard", "gunner"] as const;
export type Kin = (typeof pair)[number];
export const names = { guard: "Vale", gunner: "Nell" };
export const reserves = { guard: "Briar", gunner: "Finch" };
export type Rules = {
  mode: "safe" | "injury" | "mortal";
  recovery: number;
  shared: number;
  household: boolean;
  inherit: boolean;
  cost: number;
  willing: "guard" | "gunner" | "both" | "neither";
};
export const defaults: Rules = {
  mode: "injury",
  recovery: 2,
  shared: 2,
  household: true,
  inherit: true,
  cost: 4,
  willing: "guard",
};
export function rulesIssue(r?: Rules) {
  if (r === undefined) return "";
  if (
    !r ||
    !["safe", "injury", "mortal"].includes(r.mode) ||
    !["guard", "gunner", "both", "neither"].includes(r.willing) ||
    typeof r.household !== "boolean" ||
    typeof r.inherit !== "boolean" ||
    [r.cost, r.shared, r.recovery].some(
      (n) => !Number.isInteger(n) || n < 1 || n > 30,
    )
  )
    return "Choose valid household and mortality rules. Use whole costs, victories and days from 1 to 30.";
  return "";
}
type Person = {
  condition: "well" | "missing" | "lost" | "recovering";
  until: number;
  scar: boolean;
};
const person = (): Person => ({ condition: "well", until: 0, scar: false });
export function newHistory() {
  return {
    guard: person(),
    gunner: person(),
    shared: 0,
    invited: false,
    household: false,
    fostered: false,
    shardUsed: false,
    promise: null as Kin | null,
    events: [] as { day: number; text: string }[],
  };
}
export type History = ReturnType<typeof newHistory>;
export type Life = { history: History; day: number; salvage: number };
export function note(s: Life, text: string) {
  s.history.events.push({ day: s.day, text });
}
export function absent(s: Life, id: Kin) {
  const p = s.history[id];
  return p.condition === "lost" || p.condition === "missing" || p.until > s.day;
}
export function missing(s: Life) {
  return pair.some((id) => s.history[id].condition === "missing");
}
export function invite(s: Life, r: Rules) {
  const h = s.history;
  if (h.household || h.invited || pair.some((id) => absent(s, id))) return;
  h.invited = true;
  if (!r.household)
    note(
      s,
      "Nell · I want Vale beside me on the road. At home I need a door of my own. We’re staying friends.",
    );
  else if (h.shared < r.shared)
    note(
      s,
      "Vale · Share a house? We’ve barely learned to stand watch together. Give us time.",
    );
  consider(s, r);
}
function consider(s: Life, r: Rules) {
  const h = s.history;
  if (
    h.invited &&
    r.household &&
    !h.household &&
    h.shared >= r.shared &&
    !pair.some((id) => absent(s, id))
  ) {
    h.household = true;
    note(
      s,
      "Vale and Nell chose the room above the ferry office. They pack one extra tonic when they deploy together.",
    );
  }
}
export function recovery(s: Life, r: Rules, id: Kin, scar = false) {
  const p = s.history[id];
  p.condition = "recovering";
  p.until = s.day + r.recovery;
  p.scar ||= scar;
  note(
    s,
    names[id] +
      " rests until day " +
      p.until +
      ". " +
      reserves[id] +
      " covers the watch." +
      (scar ? " A lasting injury reduces starting health to 5 HP." : ""),
  );
}
export function catchUp(s: Life, r: Rules) {
  for (const id of pair) {
    const p = s.history[id];
    if (p.condition === "recovering" && p.until <= s.day) {
      p.condition = "well";
      note(s, names[id] + " returned to duty.");
    }
  }
  consider(s, r);
}
export function resolveSearch(s: Life, r: Rules, id: Kin, rescue: boolean) {
  if (s.history[id].condition !== "missing") return false;
  if (rescue) recovery(s, r, id, true);
  else {
    s.history[id].condition = "lost";
    if (s.history.promise === id) {
      s.history.promise = null;
      note(s, names[id] + " died before the ferry promise could be fulfilled.");
    }
    note(
      s,
      "The search ended. " +
        names[id] +
        " died at the crossing. " +
        reserves[id] +
        " holds their post.",
    );
  }
  return true;
}
export function callBack(s: Life, r: Rules, id: Kin) {
  const h = s.history;
  if (h.shardUsed || h[id].condition !== "lost" || s.salvage < r.cost)
    return false;
  s.salvage -= r.cost;
  h.shardUsed = true;
  if (r.willing === id || r.willing === "both") {
    h.promise = id;
    note(
      s,
      names[id] +
        " accepted the shard’s call. A stranger’s memory came too. “I promised a child a ferry home.”",
    );
    recovery(s, r, id, true);
  } else
    note(
      s,
      names[id] +
        " declined the call. “Let me go back to the river.” The shard went dark.",
    );
  return true;
}
export function longWinter(s: Life, r: Rules) {
  catchUp(s, r);
  const h = s.history;
  if (h.household && !h.fostered && !pair.some((id) => absent(s, id))) {
    h.fostered = true;
    note(
      s,
      "Vale and Nell fostered Pip, a glassworker’s child. Pip keeps the ferry book and writes every passenger’s name twice.",
    );
  }
}
export function available(s: Life, b: Squad, id: Kin) {
  return b.deployed.includes(id) && !absent(s, id);
}
export function fallen(s: Life, b: Squad) {
  return pair.filter(
    (id) =>
      available(s, b, id) && !allies(b).some((a) => a.id === id && a.hp > 0),
  );
}
export function afterVictory(s: Life, r: Rules, b: Squad, m: Mission) {
  if (b.done !== "won") return;
  const h = s.history,
    down = fallen(s, b);
  if (
    h.promise &&
    !m.objective &&
    available(s, b, h.promise) &&
    !down.includes(h.promise)
  ) {
    note(
      s,
      names[h.promise] +
        " walked the child down the gangway. The borrowed promise is fulfilled.",
    );
    h.promise = null;
  }
  if (!down.length && pair.every((id) => available(s, b, id))) h.shared++;
  for (const id of down) {
    if (r.mode === "mortal") {
      h[id].condition = "missing";
      note(
        s,
        names[id] +
          " went missing on " +
          m.title +
          ". The crew waits for a search decision.",
      );
    } else if (r.mode === "injury") recovery({ ...s, day: s.day + 1 }, r, id);
  }
  consider(s, r);
}
export function staff(s: Life, b: Squad) {
  if (b.other >= 0)
    b.otherHP = absent(s, "guard") ? 4 : s.history.guard.scar ? 5 : b.otherHP;
  if (b.wing >= 0)
    b.wingHP = absent(s, "gunner") ? 4 : s.history.gunner.scar ? 5 : b.wingHP;
  if (
    b.other >= 0 &&
    b.wing >= 0 &&
    s.history.household &&
    pair.every((id) => !absent(s, id))
  )
    b.flasks++;
}
export function validHistory(h: History) {
  return (
    !!h &&
    Number.isSafeInteger(h.shared) &&
    h.shared >= 0 &&
    [h.invited, h.household, h.fostered, h.shardUsed].every(
      (v) => typeof v === "boolean",
    ) &&
    (!h.household || h.invited) &&
    (!h.fostered || h.household) &&
    (h.promise === null || (h.shardUsed && pair.includes(h.promise))) &&
    pair.every(
      (id) =>
        h[id] &&
        ["well", "missing", "lost", "recovering"].includes(h[id].condition) &&
        Number.isSafeInteger(h[id].until) &&
        h[id].until >= 0 &&
        typeof h[id].scar === "boolean",
    ) &&
    Array.isArray(h.events) &&
    h.events.every(
      (e) =>
        e &&
        Number.isSafeInteger(e.day) &&
        e.day > 0 &&
        typeof e.text === "string",
    )
  );
}
