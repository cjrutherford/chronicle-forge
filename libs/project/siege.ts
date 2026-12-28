import { blank, resizeMission, type Mission } from "./index";

// An optional prototype: hold the two signal beacons while reserve waves arrive.
export function lastSignal(): Mission {
  const m = blank();
  resizeMission(m, 16, 12);
  const at = (x: number, y: number) => y * 16 + x;
  const rows = [
    "....^^..........",
    "...s^^..........",
    "....^^..b.......",
    "........b.......",
    "..##....b..##...",
    "................",
    "................",
    "...b......b.....",
    "...b......b.....",
    "..##......##....",
    "................",
    "................",
  ];
  const tiles: string[] = rows.flatMap((row) =>
    Array.from(row, (c) =>
      c === "^"
        ? "high"
        : c === "s"
          ? "stairs"
          : c === "#"
            ? "wall"
            : c === "b"
              ? "brush"
              : "low",
    ),
  );
  tiles[at(4, 3)] = "exit";
  tiles[at(11, 8)] = "low";
  return {
    ...m,
    id: "last-signal",
    title: "The Last Signal",
    dialogue:
      "Vale · “Those are our people in the fog. If either lamp goes dark, the ferries will steer straight into the rocks.”",
    briefing:
      "Split the squad. A beacon goes dark when vacant or contested. Three reserve waves enter from the east; the ridge and brush give your shooters time to answer.",
    aftermath:
      "At dawn, the twin signals still burn. The reserve horns fall silent beyond the ridge.",
    hint: "Leave a defender on each beacon and clear the approaching reserves.",
    theme: 2,
    tiles,
    spawn: at(2, 10),
    family: -1,
    enemy: at(13, 2),
    archer: at(13, 5),
    sentry: at(13, 9),
    secondBeacon: at(11, 8),
    patrols: [
      { i: at(15, 3), role: "Rival", round: 2 },
      { i: at(15, 6), role: "Archer", round: 4 },
      { i: at(15, 10), role: "Sentry", round: 5 },
    ],
    objective: "hold",
    partySize: 8,
    supportStrike: true,
    holdRounds: 4,
    ap: 8,
    evacuate: 2,
    landing: -1,
    trigger: "flood",
    changes: [],
    requiresControl: false,
  };
}
