import type { Mission, Project } from "../project";
import { seat } from "./seats";
import {
  awaitingDecision,
  begin,
  currentLine,
  muster,
  type Squad,
  forecast,
} from "./squad";
import { record, replay } from "./replay";
import type { Kit } from "./index";
export { readProject } from "../project/archive";
export type Shared = {
  index: number;
  mission: Mission;
  b: Squad;
  kit: Kit;
  choices: number[];
};
export function campaignBattle(
  p: Project,
  index = 0,
  choices: number[] = [],
): Shared {
  const mission = p.missions[index],
    kit: Kit = {
      job: index === 1 || index === 2 ? "ranger" : "scout",
      building: "",
      recruit: index > 0,
      mastered: index > 0 ? ["ranger"] : [],
      ...(index === 3 || (index === 5 && choices[4] === 1)
        ? { technique: "restart" }
        : {}),
    };
  const b = begin(muster(mission, kit));
  b.gear = {};
  if (index === 5 && choices[4] === 0) b.flasks += 2;
  return { index, mission, b, kit, choices };
}
export function sharedTurn(
  p: Project,
  s: Shared,
  player: number,
  type: string,
  tile: number,
) {
  const { mission: m, b, kit: k } = s;
  if (seat(b) - 1 !== player) throw Error("wrong_seat");
  if (b.done) {
    if (type === "retry" && b.done === "lost")
      return campaignBattle(p, s.index, s.choices);
    if (type === "next" && b.done === "won" && s.index + 1 < p.missions.length)
      return campaignBattle(p, s.index + 1, [...s.choices, b.decisionIndex]);
    throw Error("end_of_battle");
  }
  const r = record(b, m, k);
  if (currentLine(b, m)) {
    if (type !== "line") throw Error("dialogue");
    r.commands.push(["line"]);
  } else if (awaitingDecision(b, m)) {
    if (type !== "choice" || ![0, 1].includes(tile)) throw Error("decision");
    r.commands.push(["choice", tile]);
  } else if (type === "wait" || type === "hold") r.commands.push([type]);
  else if (
    type === "move" ||
    type === "shoot" ||
    type === "use" ||
    type === "skill" ||
    type === "item"
  ) {
    if (
      !Number.isInteger(tile) ||
      tile < 0 ||
      tile >= b.tiles.length ||
      !forecast(b, m, k, type, tile).valid
    )
      throw Error("illegal_tile");
    r.commands.push([type, tile]);
  } else throw Error("invalid_command");
  return { ...s, b: replay(r) };
}
export { seat };
