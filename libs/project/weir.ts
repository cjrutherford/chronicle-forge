import { blank, resizeMission, type Mission } from "./index";

// A raised north road and a broken south ford flank the sluice island.
export function splitWeir(): Mission {
  const m = blank();
  resizeMission(m, 20, 16);
  const at = (x: number, y: number) => y * 20 + x;
  const rows = [
    "....^^^..~~~...^^^^.",
    "...s^^^..~~~..s^^^^.",
    "....^^...~~~...^^s..",
    ".........~~~........",
    "...##....~~~..##..E.",
    "......^..~~~........",
    "..^..s^..~~~...^^s..",
    "..^...^..~~~...^^^..",
    ".....G...~~~....^...",
    "...##....~~~.##.....",
    ".........~~~........",
    ".^^..^^..~=~....##..",
    ".^s..^s..~~~........",
    ".........~~~.s^^....",
    "....##...~~~..^^....",
    ".........~~~........",
  ];
  const key: Record<string, string> = {
    ".": "low",
    "^": "high",
    s: "stairs",
    "#": "wall",
    "~": "water",
    "=": "bridge",
    G: "gate",
    E: "exit",
  };
  return {
    ...m,
    title: "The Split Weir",
    theme: 1,
    dialogue:
      "The sluice feeds both fords. Open it west of the river, then escort the travelers to the northeast beacon.",
    crossingLine:
      "The stones are showing! Take the north ford or circle around the watch.",
    tiles: rows.flatMap((row) => Array.from(row, (c) => key[c])),
    spawn: at(2, 13),
    family: at(3, 12),
    enemy: at(6, 9),
    archer: at(13, 6),
    sentry: at(16, 5),
    trigger: "drain",
    changes: [at(9, 5), at(10, 5), at(11, 5), at(9, 11), at(11, 11)],
    ap: 6,
    evacuate: 4,
  };
}

// Broken causeways lead to an exposed signal tower on the central ridge.
export function beaconWatch(rout = false): Mission {
  const m = blank();
  resizeMission(m, 16, 12);
  const rows = [
    "....^^^...~~....",
    "...s^^....~~.^^.",
    "...##..bb....^s.",
    ".bb....mm..##...",
    "...~.s^^^s...b..",
    "..~~..^E^.m..b..",
    "..~~.s^^^smm....",
    "...b..mm..##..~~",
    "...b.##......~~~",
    ".......bb..s^^..",
    "..s^^......^^^..",
    "...^^..~~.......",
  ];
  const palette: Record<string, string> = {
    ".": "low",
    "^": "high",
    "~": "water",
    s: "stairs",
    "#": "wall",
    b: "brush",
    m: "mud",
    E: rout ? "high" : "exit",
  };
  return {
    ...m,
    title: rout ? "Break the Watch" : "Beacon Watch",
    theme: 0,
    dialogue: "Nell · I can cover the ridge from the brush.",
    tiles: rows.flatMap((row) => Array.from(row, (c) => palette[c])),
    spawn: 146,
    enemy: 74,
    archer: 57,
    sentry: 86,
    ap: 6,
    partySize: 3,
    objective: rout ? "rout" : "hold",
    holdRounds: 3,
  };
}
