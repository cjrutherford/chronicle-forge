export const consequences = {
  mark: "Mark every enemy",
  tonics: "Gain two shared tonics",
  haste: "Travelers move two extra tiles each round",
};
export interface Decision {
  when: "control" | "round";
  prompt: string;
  choices: {
    label: string;
    effect: keyof typeof consequences;
    echo: string;
    holdRounds?: number;
  }[];
}
export interface Patrol {
  i: number;
  role: "Rival" | "Archer" | "Sentry" | "Pyromancer" | "Mender";
  round: number;
}
export const sceneTriggers = {
  first: "After answer 1",
  second: "After answer 2",
  hold: "First successful hold",
  arrival: "First patrol gets through",
  intercept: "First patrol intercepted",
};
export type SceneTrigger = keyof typeof sceneTriggers;
export const cast = {
  Ren: "scout",
  Vale: "guard",
  Nell: "machinist",
  Iri: "iri",
  Orla: "orla",
  Fen: "fen",
  Tess: "tess",
  Bram: "bram",
};
export interface Exchange {
  when: SceneTrigger;
  speaker: keyof typeof cast;
  line: string;
  replyBy: keyof typeof cast;
  reply: string;
  tonic?: boolean;
}
export interface Charter {
  building: "Workshop" | "Bunkhouse";
  deliveries: number;
  aid: "boots" | "tonic" | "assist";
  crane: boolean;
  homecoming: string;
}
export interface Mission {
  tactics?: boolean;
  captainHP?: number;
  charter?: Charter;
  id?: string;
  exchanges?: Exchange[];
  patrols?: Patrol[];
  secondBeacon?: number;
  decision?: Decision;
  objective?: "rout" | "hold";
  holdRounds?: number;
  requiresControl?: boolean;
  partySize?: 2 | 3 | 4 | 5 | 6 | 7 | 8;
  briefing?: string;
  aftermath?: string;
  hint?: string;
  width?: number;
  height?: number;
  title: string;
  dialogue: string;
  crossingLine?: string;
  theme: number;
  tiles: string[];
  spawn: number;
  enemy: number;
  archer?: number;
  sentry?: number;
  family: number;
  trigger: "flood" | "drain" | "lift";
  changes: number[];
  landing: number;
  ap: number;
  reach: number;
  attack: number;
  shotCost?: number;
  shotShape?: "diamond" | "line";
  shotStatus?: "pin" | "mark" | "none";
  supportStrike?: boolean;
  braceTrigger?: "nearby" | "self" | "block";
  brushCover?: boolean;
  priority?: "balanced" | "leader" | "wounded" | "beacon";
  evacuate: number;
  withdraw: boolean;
}
export type Plot = { tile: number; bonus: "tonic" | "salvage" };
export type ResidentId = "smith" | "keeper";
export type ResidentBook = Record<
  ResidentId,
  { name: string; greeting: string }
>;
export interface Project {
  borough?: boolean;
  marches?: Mission[];
  errands?: Mission[];
  edition?: import("./release").Edition;
  fixedJob?: import("../engine/jobs").Job;
  story?: import("../engine/story").Story;
  id?: string;
  company?: import("../engine/company").Stories;
  guildJobs?: boolean;
  residents?: ResidentBook;
  plots?: Plot[];
  paths?: number[];
  mentorship?: Mentorship;
  frontier?: Frontier;
  version: 1;
  title: string;
  missions: Mission[];
  campaign: boolean;
  riverFork?: boolean;
}
export interface Mentorship {
  generations?: import("../engine/generations").Rules;
  nextYears?: number;
  machineryWhen: "mill" | "homes";
  mentor: "Ren" | "Guild smith";
  prerequisite: "outpost" | "branch" | "delivery";
  days: number;
  machinery: string;
  ferry: string;
}
export interface Frontier {
  recipes?: Partial<
    Record<ResidentId, { days: number; cost: number; season: number }>
  >;
  seasonDays?: number;
  craftDays?: number;
  home: number;
  outpost: number;
  branch: number;
  roads: number[];
  seed: number;
  variable: number[];
  tunnel: Mission;
  contracts?: Mission[];
}
export const terrain = [
  "low",
  "high",
  "stairs",
  "mud",
  "brush",
  "wall",
  "water",
  "bridge",
  "gate",
  "lift",
  "exit",
];
export const neighbors = (i: number, width = 8, height = 8) =>
  [
    i - width,
    i + width,
    ...(i % width ? [i - 1] : []),
    ...(i % width < width - 1 ? [i + 1] : []),
  ].filter((j) => j >= 0 && j < width * height);

export const range = (a: number, b: number, width = 8) =>
  Math.abs((a % width) - (b % width)) +
  Math.abs(Math.floor(a / width) - Math.floor(b / width));

function validSize(width: number, height: number) {
  return [width, height].every((n) => Number.isInteger(n) && n >= 8 && n <= 32);
}

export function resizeMission(m: Mission, width: number, height: number) {
  if (!validSize(width, height)) return "Choose whole dimensions from 8 to 32.";
  const old = m.width ?? 8;
  const remap = (i: number) =>
    i < 0
      ? i
      : i % old >= width || Math.floor(i / old) >= height
        ? -1
        : Math.floor(i / old) * width + (i % old);
  const markers = [
    "spawn",
    "enemy",
    "family",
    "landing",
    "archer",
    "sentry",
  ] as const;
  if (
    [
      ...markers.map((k) => m[k] ?? -1),
      ...m.changes,
      m.secondBeacon ?? -1,
      ...(m.patrols ?? []).map((p) => p.i),
    ].some((i) => i >= 0 && remap(i) < 0) ||
    m.tiles.some((t, i) => t !== "low" && remap(i) < 0)
  )
    return "Move or clear terrain, units and effects outside the new bounds first.";
  const tiles = Array<string>(width * height).fill("low");
  m.tiles.forEach((t, i) => {
    const j = remap(i);
    if (j >= 0) tiles[j] = t;
  });
  for (const key of markers) {
    const i = m[key];
    if (i !== undefined) m[key] = remap(i);
  }
  if (m.secondBeacon !== undefined) m.secondBeacon = remap(m.secondBeacon);
  for (const patrol of m.patrols ?? []) patrol.i = remap(patrol.i);
  Object.assign(m, { width, height, tiles, changes: m.changes.map(remap) });
  return "";
}

export function blank(): Mission {
  return {
    title: "New crossing",
    dialogue: "Bring everyone home.",
    theme: 0,
    tiles: Array(64).fill("low"),
    spawn: -1,
    enemy: -1,
    family: -1,
    trigger: "flood",
    changes: [],
    landing: -1,
    ap: 5,
    reach: 3,
    attack: 2,
    evacuate: 2,
    withdraw: true,
  };
}
export function openedTiles(m: Mission) {
  const tiles = m.tiles.slice();
  const gate = tiles.findIndex((t) => t === "gate" || t === "lift");
  if (gate >= 0) tiles[gate] = "open";
  for (const i of m.changes)
    tiles[i] = m.trigger === "flood" ? "water" : "bridge";
  return tiles;
}

export const passable = (tile: string) => tile !== "wall" && tile !== "water";

export function stepCost(from: string, to: string) {
  return to === "mud" || (to === "high" && from !== "high" && from !== "stairs")
    ? 2
    : 1;
}
export function distances(
  b: Pick<Mission, "tiles" | "width" | "height">,
  start: number,
  blocked: number[] = [],
) {
  const d = Array<number>(b.tiles.length).fill(Infinity),
    queue = [start];
  d[start] = 0;
  for (const i of queue)
    for (const j of neighbors(i, b.width, b.height)) {
      if (blocked.includes(j) || !passable(b.tiles[j])) continue;
      const cost = d[i] + stepCost(b.tiles[i], b.tiles[j]);
      if (cost < d[j]) {
        d[j] = cost;
        queue.push(j);
      }
    }
  return d;
}
export function deploymentSlots(m: Mission, hero: number) {
  const d = distances(m, hero, [
    m.enemy,
    m.objective ? -1 : m.family,
    m.tiles.findIndex((t) => t === "gate" || t === "lift"),
    m.archer ?? -1,
    m.sentry ?? -1,
    ...(m.patrols ?? []).filter((p) => p.round === 1).map((p) => p.i),
  ]);
  return d
    .map((_, i) => i)
    .filter(
      (i) =>
        d[i] > 0 &&
        d[i] <= ((m.partySize ?? 2) > 4 ? 4 : 3) &&
        m.tiles[i] !== "exit" &&
        i !== m.secondBeacon &&
        !m.patrols?.some((p) => p.i === i) &&
        !(m.trigger === "flood" && m.changes.includes(i)),
    )
    .sort((a, c) => d[a] - d[c]);
}
function connected(m: Mission, tiles: string[], from: number) {
  const found = new Set([from]);
  for (const tile of found) {
    for (const next of neighbors(tile, m.width, m.height))
      if (passable(tiles[next])) found.add(next);
  }
  return found;
}

export function issue(m: Mission) {
  const { width = 8, height = 8 } = m;
  if (!validSize(width, height) || m.tiles.length !== width * height)
    return "Match the terrain to a map between 8 and 32 tiles per side.";
  if (m.tiles.some((t) => !terrain.includes(t)))
    return "Choose a valid terrain brush.";
  if (
    !Number.isInteger(m.landing) ||
    m.landing < -1 ||
    m.changes.some((i) => !Number.isInteger(i) || i < 0 || i >= m.tiles.length)
  )
    return "Keep landings and effects inside the map.";
  if (
    ![m.reach, m.attack, m.evacuate].every(
      (n) => Number.isInteger(n) && n >= 1 && n <= 6,
    )
  )
    return "Choose values from 1 through 6 for actions and escort speed.";
  if (
    m.shotCost !== undefined &&
    (!Number.isInteger(m.shotCost) || m.shotCost < 1 || m.shotCost > m.ap)
  )
    return "Shot cost must fit within a turn.";
  if (
    !["diamond", "line"].includes(m.shotShape ?? "diamond") ||
    !["none", "mark", "pin"].includes(m.shotStatus ?? "none") ||
    !["balanced", "wounded", "leader", "beacon"].includes(
      m.priority ?? "balanced",
    ) ||
    !["nearby", "self", "block"].includes(m.braceTrigger ?? "nearby") ||
    (m.brushCover !== undefined && typeof m.brushCover !== "boolean") ||
    (m.tactics !== undefined && typeof m.tactics !== "boolean") ||
    (m.captainHP !== undefined &&
      (!Number.isInteger(m.captainHP) ||
        m.captainHP < 4 ||
        m.captainHP > 40 ||
        m.objective !== "rout")) ||
    (m.supportStrike !== undefined && typeof m.supportStrike !== "boolean")
  )
    return "Choose valid combat rules.";
  if (!m.title.trim()) return "Give this encounter a name.";
  if (m.partySize !== undefined && ![2, 3, 4, 5, 6, 7, 8].includes(m.partySize))
    return "Choose two through eight allies.";
  if (m.objective !== undefined && !["rout", "hold"].includes(m.objective))
    return "Choose a valid objective.";
  if (
    m.objective === "hold" &&
    (!Number.isInteger(m.holdRounds ?? 3) ||
      (m.holdRounds ?? 3) < 1 ||
      (m.holdRounds ?? 3) > 9)
  )
    return "Hold the beacon for 1–9 rounds.";
  if (
    m.objective !== "rout" &&
    m.tiles.filter((t) => t === "exit").length !== 1
  )
    return m.objective === "hold"
      ? "Place one exit tile as the beacon."
      : "Place one exit.";
  const controls = m.tiles.filter((t) => t === "gate" || t === "lift").length;
  if (m.requiresControl && (!m.objective || !controls))
    return "Place a gate or lift for the powered objective.";
  if (m.decision) {
    if (m.decision.when === "control" && !controls)
      return "Place a control or trigger the choice in round two.";
    if (
      !m.decision.prompt.trim() ||
      m.decision.choices.length !== 2 ||
      m.decision.choices.some(
        (c) =>
          !c.label.trim() ||
          !c.echo.trim() ||
          !Object.hasOwn(consequences, c.effect),
      )
    )
      return "Write the prompt, both choices and their consequences.";
    if (
      m.decision.choices.some(
        (c) =>
          c.holdRounds !== undefined &&
          (m.objective !== "hold" ||
            !Number.isInteger(c.holdRounds) ||
            c.holdRounds < 1 ||
            c.holdRounds > 9),
      )
    )
      return "Choose 1–9 rounds per answer on hold missions only.";
    if (m.objective && m.decision.choices.some((c) => c.effect === "haste"))
      return "Use traveler speed only on escort missions.";
  }
  if (controls > 1 || (!m.objective && !controls))
    return "Place one gate or lift.";
  const patrols = m.patrols ?? [];
  if (patrols.length && !m.objective)
    return "Use patrols with a hold or rout objective.";
  if (
    patrols.some(
      (p) =>
        !Number.isInteger(p.round) ||
        p.round < 1 ||
        p.round > 9 ||
        !["Rival", "Archer", "Sentry", "Pyromancer", "Mender"].includes(p.role),
    )
  )
    return "Choose a patrol role and arrival round from 1 to 9.";
  if (m.secondBeacon !== undefined && m.objective !== "hold")
    return "Use a second beacon only in a hold mission.";
  const scenes = m.exchanges ?? [];
  if (new Set(scenes.map((s) => s.when)).size !== scenes.length)
    return "Choose a different trigger for each exchange.";
  for (const s of scenes) {
    if (
      !Object.hasOwn(sceneTriggers, s.when) ||
      !Object.hasOwn(cast, s.speaker) ||
      !Object.hasOwn(cast, s.replyBy) ||
      !s.line.trim() ||
      !s.reply.trim()
    )
      return "Choose both speakers and write both lines of the exchange.";
    if ((s.when === "first" || s.when === "second") && !m.decision)
      return "Add a decision for answer exchanges.";
    if (
      s.when === "hold" &&
      (m.objective !== "hold" || (m.holdRounds ?? 3) < 2)
    )
      return "A hold exchange needs at least two consecutive rounds.";
    if (
      (s.when === "arrival" || s.when === "intercept") &&
      !patrols.some((p) => p.round > 1)
    )
      return "Add a later patrol for a reinforcement exchange.";
  }
  const people = [
    ...patrols.map((p) => p.i),
    ...(m.secondBeacon === undefined ? [] : [m.secondBeacon]),
    m.spawn,
    m.enemy,
    ...[m.archer, m.sentry].filter((i): i is number => i !== undefined),
    ...(m.objective ? [] : [m.family]),
    ...(m.landing >= 0 ? [m.landing] : []),
  ];
  if (
    new Set(people).size !== people.length ||
    people.some(
      (i) =>
        !["high", "low", "stairs", "bridge", "mud", "brush"].includes(
          m.tiles[i],
        ),
    )
  )
    return "Place every unit on a separate clear tile. Keep any alternate landing clear.";
  if (
    controls > 0 !== m.changes.length > 0 ||
    m.changes.some(
      (i) =>
        people.includes(i) || ["gate", "exit", "lift"].includes(m.tiles[i]),
    )
  )
    return "Mark effect tiles away from units, controls and exits.";
  if (m.ap < 3 || m.ap > 9 || !Number.isInteger(m.ap))
    return "Choose 3–9 action points.";
  if (
    (m.partySize ?? 2) >= 3 &&
    [m.spawn, m.landing].some(
      (i) => i >= 0 && deploymentSlots(m, i).length < (m.partySize ?? 2) - 1,
    )
  )
    return "Leave one reachable tile for each companion near each start.";
  const after = controls ? openedTiles(m) : m.tiles;
  if (m.objective) {
    const targets =
      m.objective === "hold"
        ? [
            m.tiles.indexOf("exit"),
            ...(m.secondBeacon === undefined ? [] : [m.secondBeacon]),
          ]
        : [m.enemy, m.archer, m.sentry].filter(
            (i): i is number => i !== undefined,
          );
    for (const start of [m.spawn, m.landing]) {
      if (start < 0) continue;
      const before = connected(m, m.tiles, start);
      const gate = m.tiles.findIndex((t) => t === "gate" || t === "lift");
      if (
        m.requiresControl &&
        !neighbors(gate, width, height).some((i) => before.has(i))
      )
        return "Connect each start to the required control.";
      const reachable = new Set(before);
      if (controls)
        for (const i of neighbors(gate, width, height)) {
          if (before.has(i) && passable(after[i]))
            for (const j of connected(m, after, i)) reachable.add(j);
        }
      if (
        [...targets, ...patrols.map((p) => p.i)].some((i) => !reachable.has(i))
      )
        return "Connect each start to the objective.";
    }
    return "";
  }
  const escape = connected(m, after, m.tiles.indexOf("exit"));
  if (!escape.has(m.family))
    return "Give the traveler a route to the exit after the control activates.";
  const control = m.tiles.findIndex((t) => t === "gate" || t === "lift");
  const safe = neighbors(control, m.width, m.height).filter(
    (i) => passable(after[i]) && (!m.withdraw || escape.has(i)),
  );
  for (const start of [m.spawn, m.landing]) {
    if (start < 0) continue;
    const before = connected(m, m.tiles, start);
    if (!safe.some((i) => before.has(i)))
      return (
        "Provide a reachable, safe position beside the control from " +
        (start === m.spawn ? "the scout's start." : "the alternate landing.")
      );
  }
  return "";
}
