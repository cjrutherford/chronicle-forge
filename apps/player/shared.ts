import type { Shared } from "../../libs/engine/shared";
import {
  member,
  allies,
  opponents,
  currentLine,
  awaitingDecision,
  skill,
  forecast,
  canHold,
  walk,
  type Mode,
} from "../../libs/engine/squad";
import { members, type Member } from "../../libs/engine/company";
import { control } from "../../libs/engine";
export const modes: Mode[] = ["move", "shoot", "skill", "use", "item"];
const names = ["Move", "Attack", "Skill", "Operate", "Tonic"];
const marks: Record<string, string> = {
  high: "▲",
  brush: "♣",
  stairs: "≋",
  mud: "∴",
  wall: "▦",
  water: "≈",
  gate: "⚙",
  lift: "⚙",
  exit: "★",
  bridge: "=",
};
export function field(
  { mission: m, b, kit: k, index }: Shared,
  own: boolean,
  mode: Mode,
) {
  const esc = (s: string) =>
    s
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;");
  const button = (id: string, label: string, disabled = false) =>
    `<button data-river="field-${id}" ${!own || disabled ? "disabled" : ""}>${esc(label)}</button>`;
  const line = currentLine(b, m),
    friends = allies(b),
    foes = opponents(b),
    cost = walk(b);
  let tools = "";
  if (b.done)
    tools =
      b.done === "lost"
        ? button("retry", "Retry together")
        : index < 5
          ? button("next", "Continue to next chapter")
          : "Council reached";
  else if (line)
    tools = esc(line.speaker + " · " + line.text) + button("line", "Continue");
  else if (m.decision && awaitingDecision(b, m))
    tools =
      esc(m.decision.prompt) +
      m.decision.choices.map((c, i) => button("choice-" + i, c.label)).join("");
  const selecting = !tools && own;
  const cells = b.tiles
    .map((t, i) => {
      const ally = friends.find((a) => a.i === i),
        enemy = foes.find((e) => e.i === i),
        who = ally ? members[ally.id as Member].name : enemy?.role;
      const symbol = who
        ? who.slice(0, 2)
        : i === b.family
          ? "⚑"
          : i === m.secondBeacon
            ? "★"
            : (marks[t] ?? "");
      const info =
        selecting && (mode !== "move" || cost[i] <= b.ap)
          ? forecast(b, m, k, mode, i)
          : undefined;
      const label = esc(
        (who ? who + " · " + (ally?.hp ?? enemy?.hp) + " HP · " : "") +
          t +
          " " +
          i +
          " · " +
          (info?.tip ?? ""),
      );
      return `<button data-river="field-${mode}-${i}" title="${label}" aria-label="${label}" class="ground-${t} ${ally ? "friend" : enemy ? "rival" : ""} ${ally?.active ? "actor" : ""}" ${info?.valid ? "" : "disabled"}>${symbol}</button>`;
    })
    .join("");
  return `<div class="shared-field"><strong>Chapter ${index + 1} · ${esc(m.title)}</strong><p>${esc(m.hint ?? m.dialogue)}</p>
 <strong>${members[member(b)].name} · ${b.hp} HP · ${b.ap} AP</strong> · ${esc(b.note)}<p>
 ${tools || modes.map((v, i) => button("mode-" + v, (mode === v ? "✓ " : "") + (v === "skill" ? skill(b, k) : names[i]), v === "use" && control(b) < 0)).join("") + button("wait", "Wait") + (canHold(b, m) ? button("hold", "Hold to win") : "")}</p>
 <div class="shared-map" style="grid-template-columns:repeat(${b.width},minmax(22px,1fr))">${cells}</div>
 <p>Choose an action and a highlighted tile. Hover for cost and HP. Gold marks the active ally. ⚙ Control · ★ Objective · ⚑ Travelers. ${b.flasks} tonics left.</p></div>`;
}
