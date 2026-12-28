import {
  advanced,
  benefit,
  type Outfits,
  type Specialist,
} from "./disciplines";
import { arts, power, type Loadout } from "./arts";
import { keeps, type PracticeState } from "./apprentice";
import type { Member, Friend, Gear } from "./company";
import { production } from "./district";
import {
  start,
  operation,
  act,
  control,
  distances,
  type Kit,
  type Battle,
} from "./index";
import {
  deploymentSlots,
  neighbors,
  openedTiles,
  range,
  type Mission,
  type Patrol,
  type SceneTrigger,
} from "../project";
export { range };
export type Opponent = {
  patrol?: number;
  role: Patrol["role"];
  i: number;
  hp: number;
  facing: number;
  marked: boolean;
  post: number;
};
export const maxHP = {
  Rival: 4,
  Archer: 3,
  Sentry: 5,
  Pyromancer: 4,
  Mender: 4,
};
export function sameEnemy(a: Opponent, b: Opponent) {
  return a.role === b.role && a.patrol === b.patrol;
}
function arrive({ i, role }: Patrol): Opponent {
  return {
    i,
    post: i,
    patrol: i,
    role,
    hp: maxHP[role],
    marked: false,
    facing: -1,
  };
}
export function incoming(b: Battle, m: Mission) {
  return (m.patrols ?? []).filter((p) => p.round > b.turn);
}
function reinforcements(m: Mission): Opponent[] {
  return (["Archer", "Sentry"] as const).flatMap((role) => {
    const i = role === "Archer" ? m.archer : m.sentry;
    return i === undefined
      ? []
      : [{ role, i, post: i, hp: maxHP[role], marked: false, facing: -1 }];
  });
}
export function formation(b: Battle, m: Mission) {
  return deploymentSlots(m, b.hero);
}
export const companions = [
  {
    id: "orla",
    name: "Orla",
    role: "Lookout",
    range: 5,
    power: 1,
  },
  {
    id: "fen",
    name: "Fen",
    role: "Lancer",
    range: 2,
    power: 3,
  },
  {
    id: "tess",
    name: "Tess",
    role: "Apothecary",
    range: 3,
    power: 2,
  },
  {
    id: "bram",
    name: "Bram",
    role: "Sapper",
    range: 3,
    power: 2,
  },
];
export function muster(
  m: Mission,
  k: Kit,
  base = start(m, k),
  guest = false,
  lineup: Specialist[] = [],
) {
  function priority(id: string) {
    const i = lineup.indexOf(id as Specialist);
    return i < 0 ? lineup.length : i;
  }
  const choices = formation(base, m);
  // Keep a lane open toward the objective in the default formation.
  // Reserved tiles are still available for manual deployment.
  if ((m.partySize ?? 2) > 4) {
    const target =
      m.objective === "hold"
        ? m.tiles.indexOf("exit")
        : control(base) >= 0
          ? control(base)
          : m.enemy;
    const lane = new Set<number>();
    const cost = distances(base, target);
    let at = base.hero;
    while (Number.isFinite(cost[at]) && cost[at] > 0) {
      const step = neighbors(at, m.width, m.height)
        .filter((i) => cost[i] < cost[at])
        .sort((a, b) => cost[a] - cost[b])[0];
      if (step === undefined) break;
      lane.add(step);
      at = step;
    }
    choices.sort((a, b) => Number(lane.has(a)) - Number(lane.has(b)));
  }
  const slot = choices[0] ?? -1;
  const aid = (m.partySize ?? 2) >= 4 && !guest ? (choices[2] ?? -1) : -1;
  const wing = (m.partySize ?? 2) >= 3 ? (choices[1] ?? -1) : -1;
  return {
    ...base,
    ap: base.ap + Number(m.charter?.aid === "boots"),
    team: [...companions]
      .sort((a, b) => priority(a.id) - priority(b.id))
      .slice(0, Math.max(0, (m.partySize ?? 2) - 4))
      .flatMap((unit, index) => {
        const i = choices[index + (aid >= 0 ? 3 : 2)];
        return i === undefined ? [] : [{ ...unit, i, hp: 6, facing: 1 }];
      }),
    activeTeam: -1,
    placingTeam: -1,
    waveNotice: "",
    pins: [] as number[],
    events: [] as SceneTrigger[],
    goals: [] as Friend[],
    deployed: [] as string[],
    readLines: 0,
    extras: [
      ...reinforcements(m),
      ...(m.patrols ?? []).filter((p) => p.round === 1).map(arrive),
    ],
    placing: slot >= 0 && !base.done,
    guard: false,
    aid,
    aidHP: aid < 0 ? 0 : 6,
    aidFacing: 1,
    medic: false,
    placingAid: false,
    wing,
    wingHP: wing < 0 ? 0 : 6,
    wingFacing: 1,
    gunner: false,
    placingWing: false,
    other: slot,
    otherHP: slot < 0 ? 0 : 6,
    flasks:
      (aid >= 0 ? 4 : 2) +
      production(k, "tonic") +
      Number(m.charter?.aid === "tonic"),
    marked: false,
    braced: false,
    facing: 1,
    otherFacing: 1,
    rivalFacing: -1,
  };
}
export type Squad = ReturnType<typeof muster> & {
  watch?: number[];
  outfits?: Outfits;
  magic?: Loadout;
  burning?: number[];
  frozen?: number[];
  bank?: Record<string, number>;
  gear?: Gear;
  tools?: Gear;
  practice?: PracticeState;
};
// Keep the original rival fields compatible with campaign saves and escort rules.
export function opponents(b: Squad): Opponent[] {
  const list: Opponent[] =
    b.enemy < 0
      ? []
      : [
          {
            role: "Rival",
            i: b.enemy,
            post: b.enemy,
            hp: b.foe,
            facing: b.rivalFacing,
            marked: b.marked,
          },
        ];
  return list.concat(b.extras);
}
function update(b: Squad, e: Opponent) {
  if (e.role === "Rival" && e.patrol === undefined) {
    b.enemy = e.hp > 0 ? e.i : -1;
    b.foe = Math.max(e.hp, 0);
    b.rivalFacing = e.facing;
    b.marked = e.marked;
  } else
    b.extras = b.extras
      .map((x) => (sameEnemy(x, e) ? e : x))
      .filter((x) => x.hp > 0);
}
export function activeCompanion(b: Squad) {
  return b.team[b.activeTeam];
}
export function member(b: Squad): Member {
  return (
    (activeCompanion(b)?.id as Member | undefined) ??
    (b.guard ? "guard" : b.gunner ? "gunner" : b.medic ? "medic" : "leader")
  );
}
function worn(b: Squad) {
  return b.tools?.[member(b)] ?? b.gear?.[member(b)];
}
export function recovery(b: Squad) {
  if (worn(b) === "tess") return 6;
  return (
    3 +
    Number(worn(b) === "wrap" || keeps(b.practice ?? {}, member(b), "wrap")) +
    Number(!!b.gear && member(b) === "tess") +
    Number(benefit(b.outfits, member(b), "heal"))
  );
}
export function tonicRange(b: Squad) {
  return (
    (b.medic || activeCompanion(b)?.id === "tess" ? 3 : 1) +
    Number(worn(b) === "medic") * 2 +
    Number(benefit(b.outfits, member(b), "aid")) * 2
  );
}
export function allies(b: Squad) {
  return [
    {
      id: member(b),
      i: b.hero,
      hp: b.hp,
      facing: b.facing,
      active: true,
    },
    {
      id: b.guard ? "leader" : "guard",
      i: b.other,
      hp: b.otherHP,
      facing: b.otherFacing,
      active: false,
    },
    {
      id: b.gunner ? "leader" : "gunner",
      i: b.wing,
      hp: b.wingHP,
      facing: b.wingFacing,
      active: false,
    },
    {
      id: b.medic ? "leader" : "medic",
      i: b.aid,
      hp: b.aidHP,
      facing: b.aidFacing,
      active: false,
    },
    ...b.team.map((unit, index) => ({
      ...unit,
      id: b.activeTeam === index ? "leader" : unit.id,
      active: false,
    })),
  ].filter((a) => a.i >= 0);
}
export function reach(b: Squad, m: Mission) {
  const unit = activeCompanion(b);
  return (
    Number(worn(b) === "lens" || keeps(b.practice ?? {}, member(b), "lens")) +
    Number(benefit(b.outfits, member(b), "range")) +
    (unit?.range ?? baseReach(b, m))
  );
}
function baseReach(b: Squad, m: Mission) {
  return b.guard
    ? 1
    : b.gunner
      ? 4
      : b.medic
        ? 2
        : m.reach +
          Number(b.secondary === "scout") +
          (b.leaderJob === "ranger" || b.leaderJob === "warden" ? 2 : 0);
}
export function deployment(b: Squad, m: Mission) {
  const occupied = allies(b).filter(
    (a) =>
      a.id !==
      (b.team[b.placingTeam]?.id ??
        (b.placingAid ? "medic" : b.placingWing ? "gunner" : "guard")),
  );
  return formation(b, m).filter((i) => !occupied.some((a) => a.i === i));
}
export function place(b: Squad, m: Mission, i: number) {
  if (!b.placing || !deployment(b, m).includes(i)) return b;
  if (b.placingTeam >= 0)
    return {
      ...b,
      team: b.team.map((u, j) => (j === b.placingTeam ? { ...u, i } : u)),
    };
  return { ...b, [b.placingAid ? "aid" : b.placingWing ? "wing" : "other"]: i };
}
export function begin(b: Squad) {
  return { ...b, placing: false, deployed: allies(b).map((a) => a.id) };
}
// Each companion trades places with the active slot, keeping HP and facing together.
function swap(b: Squad, m: Mission, slot: "other" | "wing" | "aid") {
  const role =
    slot === "other" ? "guard" : slot === "wing" ? "gunner" : "medic";
  const hp = `${slot}HP` as const,
    facing = `${slot}Facing` as const;
  return {
    ...b,
    [role]: !b[role],
    hero: b[slot],
    hp: b[hp],
    facing: b[facing],
    [slot]: b.hero,
    [hp]: b.hp,
    [facing]: b.facing,
    ap: m.ap,
  };
}
function swapTeam(b: Squad, index: number, m: Mission) {
  const unit = b.team[index];
  return {
    ...b,
    activeTeam: b.activeTeam < 0 ? index : -1,
    hero: unit.i,
    hp: unit.hp,
    facing: unit.facing,
    ap: m.ap,
    team: b.team.map((u, j) =>
      j === index ? { ...u, i: b.hero, hp: b.hp, facing: b.facing } : u,
    ),
  };
}
// A missing bank denotes a save from the original fixed turn sequence.
// Slots before its current actor have already waited.
const lineup = [
  "leader",
  "guard",
  "gunner",
  "medic",
  ...companions.map((c) => c.id),
];
function bank(b: Squad) {
  return (
    b.bank ??
    Object.fromEntries(
      lineup.slice(0, lineup.indexOf(member(b))).map((id) => [id, 0]),
    )
  );
}
export function partyTurns(b: Squad, ap: number, name: string) {
  const units = allies(b),
    saved = bank(b);
  return [...lineup.slice(0, 4), ...b.team.map((c) => c.id)].flatMap(
    (id, index) => {
      const unit = units.find((u) => u.id === id && u.hp > 0);
      if (!unit) return [];
      return [
        {
          ...unit,
          name:
            [name, "Vale", "Nell", "Iri"][index] ??
            b.team.find((u) => u.id === id)!.name,
          ap: unit.active ? b.ap : (saved[id] ?? ap),
        },
      ];
    },
  );
}
function asLeader(b: Squad, m: Mission) {
  return b.activeTeam >= 0
    ? swapTeam(b, b.activeTeam, m)
    : b.guard
      ? swap(b, m, "other")
      : b.gunner
        ? swap(b, m, "wing")
        : b.medic
          ? swap(b, m, "aid")
          : { ...b };
}
export function switchTo(
  b: Squad,
  m: Mission,
  tile: number,
  finish = false,
): Squad {
  if (b.placing || b.done || awaitingDecision(b, m) || currentLine(b, m))
    return b;
  const target = partyTurns(b, m.ap, "Ren").find(
    (u) => u.i === tile && !u.active && u.ap > 0,
  );
  if (!target) return b;
  const lead = asLeader(b, m);
  const next =
    target.id === "leader"
      ? lead
      : target.id === "guard"
        ? swap(lead, m, "other")
        : target.id === "gunner"
          ? swap(lead, m, "wing")
          : target.id === "medic"
            ? swap(lead, m, "aid")
            : swapTeam(
                lead,
                lead.team.findIndex((u) => u.id === target.id),
                m,
              );
  return {
    ...next,
    ap: target.ap,
    bank: { ...bank(b), [member(b)]: finish ? 0 : b.ap },
    note: target.name + "’s turn",
  };
}
export function order(b: Squad, name: string) {
  const turns = partyTurns(b, 1, name),
    others = turns.filter((u) => !u.active);
  return [
    turns.find((u) => u.active)?.name ?? name,
    ...others.filter((u) => u.ap).map((u) => u.name),
    ...opponents(b).map((e) => e.role),
    ...(b.open && b.family >= 0 ? ["Escort"] : []),
    ...others.filter((u) => !u.ap).map((u) => u.name),
  ];
}
export type EnemyAction = {
  from: number;
  to: number;
  target?: number;
  blocked?: boolean;
  counter?: boolean;
};
export function awaitingDecision(b: Squad, m: Mission) {
  return (
    !!m.decision &&
    !b.done &&
    !b.placing &&
    b.decisionIndex === -1 &&
    (m.decision.when === "control" ? b.open : b.turn >= 2)
  );
}
// Record events in battle order. Reading or skipping dialogue never awards an item.
function trigger(b: Squad, m: Mission, when: SceneTrigger) {
  const scene = m.exchanges?.find((s) => s.when === when);
  if (!scene || b.done || b.events.includes(when)) return b;
  return {
    ...b,
    events: [...b.events, when],
    flasks: b.flasks + Number(!!scene.tonic),
  };
}
export function currentLine(b: Squad, m: Mission) {
  const when = b.events[Math.floor(b.readLines / 2)];
  const scene = m.exchanges?.find((s) => s.when === when);
  if (!scene) return;
  const reply = b.readLines % 2 === 1;
  return {
    speaker: reply ? scene.replyBy : scene.speaker,
    text: reply ? scene.reply : scene.line,
    reply,
    tonic: scene.tonic,
  };
}
export function advanceLine(b: Squad, skip = false) {
  return {
    ...b,
    readLines: Math.min(
      b.events.length * 2,
      skip ? b.readLines + 2 - (b.readLines % 2) : b.readLines + 1,
    ),
  };
}
export function decide(b: Squad, m: Mission, index: number) {
  const choice = m.decision?.choices[index];
  if (!choice || !awaitingDecision(b, m)) return b;
  const n = { ...b, decisionIndex: index, note: choice.echo };
  if (choice.effect === "tonics") n.flasks += 2;
  if (choice.effect === "haste") n.escortBonus = 2;
  if (choice.effect === "mark")
    for (const e of opponents(b)) update(n, { ...e, marked: true });
  return trigger(n, m, index === 0 ? "first" : "second");
}
export function beacons(b: Squad, m: Mission) {
  const friends = allies(b),
    enemies = opponents(b);
  return [
    b.tiles.indexOf("exit"),
    ...(m.secondBeacon === undefined ? [] : [m.secondBeacon]),
  ].map((i) => ({
    i,
    occupied: friends.some((a) => a.i === i),
    contested: enemies.some((e) => range(e.i, i, b.width) <= 1),
  }));
}
export function holdTarget(b: Squad, m: Mission) {
  return m.decision?.choices[b.decisionIndex]?.holdRounds ?? m.holdRounds ?? 3;
}
export function canHold(b: Squad, m: Mission) {
  return (
    !awaitingDecision(b, m) &&
    m.objective === "hold" &&
    (!m.requiresControl || b.open) &&
    !b.placing &&
    !b.done &&
    !opponents(b).length &&
    !incoming(b, m).length &&
    beacons(b, m).every((site) => site.occupied)
  );
}
// With the field clear, finish the remaining uncontested rounds using normal turn rules.
export function holdPosition(b: Squad, m: Mission, k: Kit) {
  if (!canHold(b, m)) return b;
  const count = b.events.length;
  for (
    let i = 0;
    i < 8 * holdTarget(b, m) &&
    b.events.length === count &&
    !b.done &&
    !awaitingDecision(b, m);
    i++
  )
    b = wait(b, m, k);
  return b;
}
export function endRound(
  b: Squad,
  m: Mission,
  k: Kit,
  onAction?: Parameters<typeof wait>[3],
) {
  if (b.done || b.placing || awaitingDecision(b, m)) return b;
  let next = b;
  for (let i = 0; i < 8 && next.turn === b.turn && !next.done; i++)
    next = wait(next, m, k, onAction);
  return next;
}
export function wait(
  b: Squad,
  m: Mission,
  k: Kit,
  onAction?: (
    frame: Squad,
    actor: Opponent["role"],
    action: EnemyAction,
  ) => void,
) {
  if (b.placing || b.done || awaitingDecision(b, m)) return b;
  if (currentLine(b, m)) return b;
  if (m.tactics && b.ap >= 2 && ["brush", "high"].includes(b.tiles[b.hero]))
    b = { ...b, watch: [...new Set([...(b.watch ?? []), b.hero])] };
  const ready = partyTurns(b, m.ap, "Ren").find((u) => !u.active && u.ap > 0);
  if (ready) return switchTo(b, m, ready.i, true);
  const lead = asLeader(b, m);
  delete lead.bank;
  let after = lead;
  const log: string[] = [];
  for (const enemy of opponents(lead)) {
    const action: EnemyAction = { from: enemy.i, to: enemy.i };
    // Earlier actions such as healing can change a later actor's health.
    let actor = opponents(after).find((e) => sameEnemy(e, enemy));
    if (!actor) continue;
    if (after.burning?.includes(actor.i)) {
      actor = { ...actor, hp: actor.hp - 1 };
      after = { ...after };
      update(after, actor);
    }
    if (actor.hp <= 0) after.note = actor.role + " fell to burn";
    else if (after.frozen?.includes(actor.i))
      after = { ...after, note: actor.role + " frozen · skips turn" };
    else after = enemyTurn(after, actor, action, m);
    onAction?.(after, enemy.role, action);
    log.push(after.note);
    if (after.hp <= 0) break;
  }
  if (after.hp <= 0) return { ...after, done: "lost" };
  // Advance escort and objectives once per round, after all allies.
  const round = act({ ...after, enemy: -1 }, m, k, -1);
  // Arrivals join after the patrol phase. Occupying the entry cuts them off.
  const entries = incoming(after, m).filter((p) => p.round === round.turn);
  const arrivals = entries.filter(
    (p) => !allies(after).some((a) => a.i === p.i),
  );
  const extras = [...after.extras, ...arrivals.map(arrive)];
  const waveNotice = entries.length
    ? arrivals.length +
      (arrivals.length === 1
        ? " reinforcement arrived · "
        : " reinforcements arrived · ") +
      (entries.length - arrivals.length) +
      " intercepted"
    : "";

  if (
    m.objective === "rout" &&
    (!m.requiresControl || after.open) &&
    !opponents(after).length &&
    !arrivals.length &&
    !incoming(round, m).length
  )
    round.done = "won";
  if (m.objective === "hold") {
    const sites = beacons(after, m);
    const occupied = sites.every((site) => site.occupied),
      contested = sites.some((site) => site.contested);
    round.held =
      (!m.requiresControl || after.open) && occupied && !contested
        ? after.held + 1
        : 0;
    if (round.held >= holdTarget(b, m)) round.done = "won";
    log.push(
      m.requiresControl && !after.open
        ? "Activate the control first"
        : contested
          ? "Beacon contested"
          : occupied
            ? "Beacon held"
            : "Beacon vacant",
    );
  }
  let result: Squad = {
    ...after,
    ...round,
    watch: [],
    pins: [],
    burning: [],
    frozen: [],
    extras: round.done ? after.extras : extras,
    waveNotice: round.done ? "" : waveNotice,
    // A crossing completed during the escort belongs to the round just played.
    turn: round.done ? after.turn : round.turn,
    enemy: after.enemy,
    braced: false,
    note: log.join(" · ") || round.note,
  };
  if (entries.length > arrivals.length)
    result = trigger(result, m, "intercept");
  else if (arrivals.length) result = trigger(result, m, "arrival");
  if (result.held === 1) result = trigger(result, m, "hold");
  return result;
}
export type Mode = "move" | "shoot" | "use" | "skill" | "item";
function specialty(b: Squad) {
  return member(b) === "leader" ? b.leaderJob : undefined;
}
function overload(b: Squad, k: Kit) {
  return baseOverload(b, k) + Number(benefit(b.outfits, member(b), "overload"));
}
function baseOverload(b: Squad, k: Kit) {
  if (activeCompanion(b)) return Number(activeCompanion(b).id === "bram");
  if (b.gunner) return 1;
  if (specialty(b) === "artificer") return 1;
  if (specialty(b) === "warden") return Number(b.mastery);
  if (b.medic || k.job !== "machinist") return 0;
  return b.mastery ? 2 : 1;
}
export function spell(b: Squad) {
  const id = member(b),
    kit = b.outfits?.[id];
  return id === "leader"
    ? b.magic?.art
    : kit?.art && kit.path !== undefined
      ? (kit.lesson ?? advanced[id][kit.path])
      : undefined;
}
export const skill = (b: Squad, k: Kit) =>
  spell(b) ??
  (specialty(b) === "vanguard"
    ? "Rally"
    : specialty(b) === "artificer"
      ? "Arc"
      : specialty(b) === "warden"
        ? "Pin"
        : b.guard
          ? "Brace"
          : b.gear && member(b) === "orla"
            ? "Flare"
            : b.gear && member(b) === "fen"
              ? "Skewer"
              : b.gear && member(b) === "bram"
                ? "Blast"
                : overload(b, k)
                  ? "Overload"
                  : "Mark");
export function shielded(b: Squad, m: Mission, i: number) {
  return (
    m.objective === "rout" &&
    !!m.requiresControl &&
    !b.open &&
    i >= 0 &&
    i === b.enemy
  );
}
function secondary(b: Squad, i: number, m: Mission) {
  if (specialty(b) === "artificer")
    return opponents(b).filter(
      (e) =>
        !shielded(b, m, e.i) &&
        e.i !== i &&
        range(e.i, i, b.width) <= (b.mastery ? 2 : 1),
    );
  if (!b.gear) return [];
  const id = member(b);
  return opponents(b).filter((e) => {
    if (shielded(b, m, e.i) || range(i, e.i, b.width) !== 1) return false;
    if (id === "fen") {
      const step = (i - b.hero) / range(b.hero, i, b.width);
      return (
        (Math.abs(step) === 1 || Math.abs(step) === b.width) && e.i === i + step
      );
    }
    return id === "orla" || id === "bram";
  });
}
function goal(b: Squad, mode: Mode, i: number) {
  if (mode === "skill" && spell(b)) return false;
  const id = member(b),
    d = range(b.hero, i, b.width);
  switch (id) {
    case "guard":
      return (
        mode === "skill" &&
        allies(b).some((a) => !a.active && range(a.i, b.hero, b.width) === 1)
      );
    case "gunner":
      return mode === "skill" || mode === "use";
    case "medic":
      return mode === "item" && i !== b.hero;
    case "orla":
      return mode === "skill" && d >= 3;
    case "fen":
      return mode === "skill" && d === 2;
    case "tess":
      return mode === "item" && allies(b).some((a) => a.i === i && a.hp <= 3);
    case "bram":
      return mode === "skill";
    default:
      return false;
  }
}
export function shotInRange(b: Squad, m: Mission, i: number, from = b.hero) {
  return (
    range(from, i, b.width) <= reach(b, m) &&
    (m.shotShape !== "line" ||
      from % b.width === i % b.width ||
      Math.floor(from / b.width) === Math.floor(i / b.width))
  );
}
export function braceDescription(m: Mission, b?: Squad) {
  const amount = benefit(b?.outfits, "guard", "counter") ? 4 : 2;
  return m.braceTrigger === "self"
    ? "Brace · Protect self and counter adjacent foes for " + amount
    : m.braceTrigger === "block"
      ? "Brace · Shield self and adjacent allies without countering"
      : "Brace · Shield self and adjacent allies, counter adjacent foes for " +
        amount;
}
export function forecast(b: Squad, m: Mission, k: Kit, mode: Mode, i: number) {
  const cost = mode === "shoot" ? (m.shotCost ?? 2) : 2;
  const fail = (tip: string) => ({ valid: false, tip, cost });
  if (awaitingDecision(b, m)) return fail("Choose how to respond");
  if (b.placing || b.done) return fail("Deploy first");
  if (mode === "item") {
    if (!b.flasks) return fail("No tonics left");
    if (i < 0 || !allies(b).some((a) => a.i === i))
      return fail("Choose an ally");
    if (range(i, b.hero, b.width) > tonicRange(b))
      return fail("Move within " + tonicRange(b) + " tiles");
    const hp = allies(b).find((a) => a.i === i)!.hp;
    if (hp >= 6) return fail("Full health · Choose a wounded ally");
    return {
      cost,
      valid: b.ap >= cost,
      tip:
        b.ap < cost
          ? "Need 2 AP"
          : "Tonic · " + hp + " → " + Math.min(6, hp + recovery(b)) + " HP",
    };
  }
  if (mode === "skill" && b.guard && !spell(b)) {
    if (b.braced) return fail("Already braced");
    return {
      cost,
      valid: i === b.hero && b.ap >= 2,
      tip: b.ap < 2 ? "Need 2 AP" : braceDescription(m, b),
    };
  }
  if (mode === "shoot" || mode === "skill") {
    const target = opponents(b).find((e) => e.i === i);
    if (!target) return fail("Choose an enemy");
    if (shielded(b, m, target.i))
      return fail("Captain shielded · activate the brass control first");
    const limit = reach(b, m);
    if (range(b.hero, i, b.width) > limit)
      return fail("Move within " + limit + " of the " + target.role);
    if (mode === "shoot" && !shotInRange(b, m, i))
      return fail("Line up on the same row or column");
    if (b.ap < cost) return fail("Need " + cost + " AP");
    if (mode === "skill") {
      const art = spell(b);
      if (art) {
        const hit = power(
          art,
          member(b) === "leader" ? b.magic! : {},
          member(b) === "leader" ? b.mastery : !!b.outfits?.[member(b)]?.expert,
        );
        return {
          valid: true,
          cost,
          tip:
            art +
            " · " +
            arts[art][0] +
            " · " +
            target.hp +
            " → " +
            Math.max(0, target.hp - hit) +
            " HP · " +
            arts[art][2],
        };
      }
      if (target.marked) return fail(target.role + " already marked");
      return {
        cost,
        valid: true,
        tip:
          skill(b, k) +
          " · Mark" +
          (specialty(b) === "vanguard"
            ? " · Adjacent allies +" + (b.mastery ? 2 : 1) + " HP"
            : specialty(b) === "warden"
              ? " · No movement next phase"
              : "") +
          (overload(b, k)
            ? " and deal " + overload(b, k) + " damage"
            : " · Next hit +2") +
          (secondary(b, i, m).length
            ? " · " +
              secondary(b, i, m).length +
              (member(b) === "orla"
                ? " nearby marked"
                : member(b) === "fen"
                  ? " behind −2 HP"
                  : " nearby −1 HP")
            : ""),
      };
    }
    const hit = damage(b, m, target);
    return {
      cost,
      valid: true,
      tip:
        target.role +
        " · " +
        target.hp +
        " → " +
        Math.max(0, target.hp - hit.total) +
        " HP " +
        hit.reason +
        (target.hp > hit.total && m.shotStatus === "pin"
          ? " · Pinned for one phase"
          : target.hp > hit.total && m.shotStatus === "mark"
            ? " · Marked for next hit"
            : ""),
    };
  }
  if (mode === "use") {
    const op = operation(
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
    if (i < 0 || i !== control(b) || b.open)
      return fail("Choose the brass control");
    if (
      m.trigger === "flood" &&
      allies(b)
        .map((a) => a.i)
        .some((x) => m.changes.includes(x))
    )
      return fail("Move all allies off the flood zone");
    if (range(i, b.hero, b.width) > op.range)
      return fail("Move within " + op.range + " of the control");
    return {
      cost: op.cost,
      valid: b.ap >= op.cost,
      tip:
        b.ap < op.cost
          ? "Need " + op.cost + " AP"
          : op.text + " · " + op.cost + " AP",
    };
  }
  const d = walk(b)[i];
  if (i === b.hero)
    return fail(b.ap ? "Choose a blue tile to move" : "Choose Wait");
  const enemy = opponents(b).find((e) => e.i === i);
  if (enemy)
    return fail(enemy.role + " · " + enemy.hp + " HP · Select to attack");
  if (i === control(b)) return fail("Select control to interact");
  if (!Number.isFinite(d)) return fail("Blocked");
  return {
    cost: d,
    valid: d <= b.ap,
    tip:
      (d > b.ap ? "Too far · " : "Move · ") +
      d +
      " AP" +
      ({
        mud: " · Mud costs 2",
        brush:
          m.brushCover === false ? " · Exposed brush" : " · Cover vs shots −1",
        stairs: " · Easy climb",
        high: " · Height advantage",
      }[b.tiles[i]] ?? "") +
      (!b.open && m.trigger === "flood" && m.changes.includes(i)
        ? " · Flood zone"
        : ""),
  };
}
export function walk(b: Squad) {
  return distances(b, b.hero, [
    b.other,
    b.wing,
    b.aid,
    ...b.team.map((u) => u.i),
    ...opponents(b).map((e) => e.i),
    control(b),
  ]);
}
function heal(n: Squad, i: number, amount: number) {
  if (i === n.hero) n.hp = Math.min(6, n.hp + amount);
  else if (i === n.aid) n.aidHP = Math.min(6, n.aidHP + amount);
  else if (i === n.wing) n.wingHP = Math.min(6, n.wingHP + amount);
  else if (i === n.other) n.otherHP = Math.min(6, n.otherHP + amount);
  else
    n.team = n.team.map((u) =>
      u.i === i ? { ...u, hp: Math.min(6, u.hp + amount) } : u,
    );
}
export function resolve(
  b: Squad,
  m: Mission,
  k: Kit,
  mode: Mode,
  i: number,
): Squad {
  const a = forecast(b, m, k, mode, i);
  if (!a.valid) return b;
  const n = {
    ...b,
    ap: b.ap - a.cost,
    note: a.tip,
    facing: face(b.hero, i, b.width) || b.facing,
  };
  if (mode === "item") {
    n.flasks--;
    heal(n, i, recovery(b));
  } else if (mode === "skill" && b.guard && !spell(b)) n.braced = true;
  else if (mode === "skill" && spell(b)) {
    const art = spell(b)!;
    if (m.tactics && arts[art][0] === "fire")
      n.tiles = b.tiles.map((tile, index) =>
        tile === "brush" &&
        range(i, index, b.width) <= (art === "Wildfire" ? 1 : 0)
          ? "low"
          : tile,
      );
    for (const e of opponents(b)) {
      if (shielded(b, m, e.i)) continue;
      const d = range(e.i, i, b.width);
      if (
        d >
        (art === "Storm" ? 2 : art === "Spark" || art === "Wildfire" ? 1 : 0)
      )
        continue;
      const hit =
        d === 0
          ? power(
              art,
              member(b) === "leader" ? b.magic! : {},
              member(b) === "leader"
                ? b.mastery
                : !!b.outfits?.[member(b)]?.expert,
            )
          : art === "Storm"
            ? 2
            : art === "Spark"
              ? 1
              : 0;
      update(n, { ...e, hp: e.hp - hit, marked: art === "Surge" || e.marked });
      if (e.hp <= hit) continue;
      if (art === "Kiln" || art === "Wildfire")
        n.burning = [...new Set([...(n.burning ?? []), e.i])];
      if (art === "Glacier")
        n.frozen = [...new Set([...(n.frozen ?? []), e.i])];
      if (art === "Rime") n.pins = [...new Set([...n.pins, e.i])];
    }
  } else if (mode === "skill" || mode === "shoot") {
    const target = opponents(b).find((e) => e.i === i)!;
    const hit = mode === "shoot" ? damage(b, m, target).total : overload(b, k);
    update(n, {
      ...target,
      hp: target.hp - hit,
      marked: mode === "skill" || m.shotStatus === "mark",
      facing: mode === "shoot" ? face(i, b.hero, b.width) : target.facing,
    });
    if (
      ((mode === "skill" && specialty(b) === "warden") ||
        (mode === "shoot" && m.shotStatus === "pin")) &&
      target.hp > hit &&
      !b.pins.includes(i)
    )
      n.pins = [...b.pins, i];
    if (mode === "skill" && specialty(b) === "vanguard") {
      for (const a of allies(b))
        if (!a.active && range(b.hero, a.i, b.width) === 1)
          heal(n, a.i, b.mastery ? 2 : 1);
    }
    if (mode === "skill")
      for (const extra of secondary(b, i, m)) {
        const id = member(b);
        update(n, {
          ...extra,
          marked: id === "orla" || extra.marked,
          hp:
            extra.hp -
            (id === "fen"
              ? 2
              : id === "bram" || specialty(b) === "artificer"
                ? 1
                : 0),
        });
      }
  } else if (mode === "use") {
    n.open = true;
    n.tiles = openedTiles(m);
    for (const e of opponents(n))
      if (n.tiles[e.i] === "water") update(n, { ...e, hp: 0 });
  } else n.hero = i;
  const who = member(b);
  if (b.gear && who !== "leader" && !b.goals.includes(who) && goal(b, mode, i))
    n.goals = [...b.goals, who];
  if (
    m.objective === "rout" &&
    (!m.requiresControl || n.open) &&
    !opponents(n).length &&
    !incoming(n, m).length
  )
    n.done = "won";
  if (
    !m.objective &&
    n.family < 0 &&
    (!m.withdraw ||
      allies(n).some((a) => a.id === "leader" && n.tiles[a.i] === "exit"))
  )
    n.done = "won";
  return n;
}
function face(a: number, b: number, width = 8) {
  const x = (b % width) - (a % width),
    y = Math.floor(b / width) - Math.floor(a / width);
  return Math.abs(x) >= Math.abs(y) ? Math.sign(x) : 8 * Math.sign(y);
}
function damage(b: Squad, m: Mission, target: Opponent) {
  const high = b.tiles[b.hero] === "high" && b.tiles[target.i] !== "high";
  const rear = face(b.hero, target.i, b.width) === target.facing;
  const ranger =
    !activeCompanion(b) &&
    !b.guard &&
    !b.gunner &&
    !b.medic &&
    b.leaderJob === "ranger";
  const longshot = ranger && b.mastery && range(b.hero, target.i, b.width) >= 4;
  const relic =
    (worn(b) === "gunner" && high) ||
    (worn(b) === "fen" && range(b.hero, target.i, b.width) === 1) ||
    (worn(b) === "bram" && target.marked);
  const cover =
    m.brushCover !== false &&
    worn(b) !== "orla" &&
    !(member(b) === "leader" && b.secondary === "ranger") &&
    !b.guard &&
    !ranger &&
    b.tiles[target.i] === "brush";
  const support =
    (!!m.supportStrike || m.charter?.aid === "assist") &&
    allies(b).some(
      (a) => !a.active && a.hp > 0 && range(a.i, target.i, b.width) === 1,
    );
  const trained = benefit(
    b.outfits,
    member(b),
    range(b.hero, target.i, b.width) <= 2 ? "close" : "far",
  );
  const total =
    Number(trained) +
    Number(support) +
    (activeCompanion(b)?.power ??
      (b.guard ? 3 : b.gunner || b.medic ? 2 : m.attack)) +
    Number(relic) +
    Number(longshot) +
    Number(high) +
    Number(rear) +
    (target.marked ? 2 : 0) -
    Number(cover);
  return {
    total,
    reason: [
      trained && "Specialty or weapon +1",
      support && "Assist +1",
      relic && "Keepsake +1",
      longshot && "Longshot +1",
      cover && "Cover −1",
      high && "Height +1",
      rear && "Rear +1",
      target.marked && "Mark +2",
    ]
      .filter(Boolean)
      .join(" · "),
  };
}
// Evaluate reachable approaches, preferring a vulnerable target and high ground.
function enemyTurn(
  b: Squad,
  actor: Opponent,
  action: EnemyAction,
  m: Mission,
): Squad {
  const defended =
    m.objective === "hold" ? beacons(b, m).filter((site) => site.occupied) : [];
  const n = { ...b };
  const { role, post } = actor;
  if (role === "Mender") {
    const friend = opponents(b).find(
      (e) =>
        !sameEnemy(e, actor) &&
        range(actor.i, e.i, b.width) <= 4 &&
        e.hp < maxHP[e.role],
    );
    if (friend) {
      update(n, { ...friend, hp: Math.min(maxHP[friend.role], friend.hp + 2) });
      n.note = "Mender restores " + friend.role;
      return n;
    }
  }
  const enraged =
    !!m.captainHP && actor.i === b.enemy && b.foe <= m.captainHP / 2;
  const archer = role === "Archer" || role === "Pyromancer",
    sentry = role === "Sentry";
  const occupied = opponents(b)
    .filter((x) => !sameEnemy(x, actor))
    .map((x) => x.i);
  const move = distances(b, actor.i, [
    b.hero,
    b.other,
    b.wing,
    b.aid,
    ...b.team.map((u) => u.i),
    control(b),
    b.family,
    ...occupied,
    ...incoming(b, m).map((p) => p.i),
  ]);
  const options = allies(b)
    .map((a) => a.i)
    .filter((i) => i >= 0)
    .flatMap((target) => {
      const route = distances(b, target, [
        ...allies(b)
          .filter((a) => a.i !== target)
          .map((a) => a.i),
        control(b),
        ...occupied,
      ]);
      const hp = allies(b).find((a) => a.i === target)!.hp;
      return move.flatMap((cost, i) => {
        if (b.pins.includes(actor.i) && i !== actor.i) return [];
        if (
          cost > (archer ? 1 : enraged ? 3 : 2) ||
          (sentry && range(i, post, b.width) > 2)
        )
          return [];
        const d = range(i, target, b.width);
        const attack =
          role === "Pyromancer"
            ? d >= 2 && d <= 4
            : archer
              ? d >= 2 && d <= 3
              : d === 1;
        const positioning = archer
          ? -Math.abs(d - 3) * 6
          : sentry
            ? -range(i, post, b.width) * 5
            : -route[i] * 6;
        const preference =
          m.priority === "leader"
            ? Number(target === b.hero) * 25
            : m.priority === "wounded"
              ? (6 - hp) * 7
              : 0;
        const score =
          preference +
          (m.tactics ? (6 - hp) * 5 : 0) +
          (defended.some((site) => range(i, site.i, b.width) === 1)
            ? m.priority === "beacon"
              ? 180
              : m.priority === "wounded" || m.priority === "leader"
                ? 45
                : 125
            : 0) +
          (attack ? 100 : 0) +
          positioning -
          hp -
          cost +
          (b.tiles[i] === "high"
            ? 3
            : m.brushCover !== false && b.tiles[i] === "brush"
              ? 2
              : 0) +
          Number(target === b.hero);
        return [{ target, i, attack, score }];
      });
    })
    .sort((a, c) => c.score - a.score);
  const pick = options[0];
  if (!pick) return { ...n, note: role + " holds" };
  const e = { ...actor, i: pick.i, facing: face(pick.i, pick.target, b.width) };
  update(n, e);
  action.to = e.i;
  const lookout = b.watch?.find(
    (i) =>
      allies(b).some((a) => a.i === i && a.hp > 0) &&
      range(i, e.i, b.width) <= 3,
  );
  if (m.tactics && lookout !== undefined && !shielded(b, m, actor.i)) {
    n.watch = b.watch!.filter((i) => i !== lookout);
    e.hp -= 2;
    update(n, e);
    if (e.hp <= 0) return { ...n, note: role + " fell to overwatch" };
  }
  if (!pick.attack)
    return { ...n, note: role + (actor.i === e.i ? " holds" : " moves") };
  action.target = pick.target;
  if (
    b.braced &&
    b.other >= 0 &&
    (pick.target === b.other ||
      (m.braceTrigger !== "self" && range(pick.target, b.other, b.width) === 1))
  ) {
    action.blocked = true;
    action.target = b.other;
    if (
      !shielded(b, m, actor.i) &&
      m.braceTrigger !== "block" &&
      range(b.other, e.i, b.width) === 1
    ) {
      action.counter = true;
      const counter = benefit(b.outfits, "guard", "counter") ? 4 : 2;
      update(n, { ...e, hp: e.hp - counter });
      n.note = "Vale counters " + role + " · −" + counter + " HP";
    } else n.note = "Vale blocks " + role;
    return n;
  }
  const receiver = allies(b).find((a) => a.i === pick.target)!.id as Member;
  const sheltered =
    m.brushCover !== false && archer && b.tiles[pick.target] === "brush";
  const hit = Math.max(
    0,
    Number(enraged) -
      Number(benefit(b.outfits, receiver, archer ? "ranged" : "melee")) +
      (role === "Pyromancer"
        ? 2
        : archer
          ? 1
          : 2 - Number(b.gear?.[receiver] === "guard")) -
      Number(sheltered) +
      Number(b.tiles[e.i] === "high" && b.tiles[pick.target] !== "high"),
  );
  if (pick.target === b.hero) n.hp = Math.max(0, b.hp - hit);
  else if (pick.target === b.aid) {
    n.aidHP = Math.max(0, b.aidHP - hit);
    if (!n.aidHP) n.aid = -1;
  } else if (pick.target === b.wing) {
    n.wingHP = Math.max(0, b.wingHP - hit);
    if (!n.wingHP) n.wing = -1;
  } else if (pick.target !== b.other) {
    n.team = b.team.map((u) =>
      u.i === pick.target
        ? { ...u, hp: Math.max(0, u.hp - hit), i: u.hp <= hit ? -1 : u.i }
        : u,
    );
  } else {
    n.otherHP = Math.max(0, b.otherHP - hit);
    if (!n.otherHP) n.other = -1;
  }
  n.note =
    role +
    " hits " +
    (b.team.find((u) => u.i === pick.target)?.name ??
      (pick.target === b.hero
        ? "leader"
        : pick.target === b.aid
          ? "Iri"
          : pick.target === b.wing
            ? "Nell"
            : "Vale")) +
    " −" +
    hit +
    (sheltered ? " · Cover" : "");
  return n;
}
