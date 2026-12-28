import {
  advanceLine,
  decide,
  endRound,
  holdPosition,
  resolve,
  switchTo,
  wait,
  type Mode,
  type Squad,
} from "./squad";
import type { Kit } from "./index";
import type { Mission } from "../project";

type Command =
  | [Mode | "choice" | "switch", number]
  | ["wait" | "round" | "hold" | "line" | "skip"];
export type Recording = {
  version: 1;
  start: Squad;
  mission: Mission;
  kit: Kit;
  commands: Command[];
};
export function record(
  start: Squad,
  mission: Mission,
  { job, building, recruit, district, technique, mastered, secondary }: Kit,
): Recording {
  return structuredClone({
    version: 1,
    start,
    mission,
    kit: { job, building, recruit, district, technique, mastered, secondary },
    commands: [],
  });
}
export function replay(
  r: Recording,
  visit?: (b: Squad, action: string) => void,
) {
  if (r.version !== 1) throw Error("Unknown replay version");
  let b = structuredClone(r.start);
  const { mission: m, kit: k } = r;
  for (const command of r.commands) {
    const [action, value] = command;
    const before = b;
    switch (action) {
      case "switch":
        b = switchTo(b, m, value);
        break;
      case "choice":
        b = decide(b, m, value);
        break;
      case "line":
      case "skip":
        b = advanceLine(b, action === "skip");
        break;
      case "hold":
        b = holdPosition(b, m, k);
        break;
      case "round":
        b = endRound(b, m, k);
        break;
      case "wait":
        b = wait(b, m, k);
        break;
      case "move":
      case "use":
      case "shoot":
      case "skill":
      case "item":
        b = resolve(b, m, k, action, value);
        break;
      default:
        throw Error("Unknown battle command");
    }
    if (before === b) throw Error("Command unavailable: " + action);
    visit?.(b, command.join(" "));
  }
  return b;
}
