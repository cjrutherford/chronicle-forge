import type { Project } from "../../libs/project";
import { openMarches, type Marches } from "../../libs/engine/marches";
export function marchesPanel(
  p: Project,
  s: Marches,
  escape: (t: string) => string,
) {
  const maps = p.marches!;
  const done = s.decisions
    .map((d, i) => {
      const m = maps[i ? i + 1 : s.route];
      return (
        "<p>✓ " +
        escape(m.title) +
        " · " +
        escape(m.decision?.choices[d]?.echo ?? m.aftermath ?? "") +
        "</p>"
      );
    })
    .join("");
  const buttons = openMarches(s)
    .map(
      (i) =>
        `<button data-action="march-${i}">${i === 0 ? "Canal Assembly · " : i === 1 ? "Glass Choir · " : ""}${escape(maps[i].title)}</button>`,
    )
    .join("");
  const epilogue =
    s.decisions[2] === 0
      ? "The register goes on public display. Every shift now begins with a reading of the names that used to be numbers."
      : "The tower becomes a night school. Its first class takes the captain’s door off its hinges and builds a table.";
  return `<section class="kindred"><small>After the council · ${s.decisions.length}/3</small><h2>The Bell Marches</h2>
 <p>${s.route < 0 ? "Two delegations seek the guild. Win one opening battle to choose your allies." : s.route === 0 ? "The Canal Assembly sends a tonic for each crossing." : "The Glass Choir gives Ren +1 opening AP."}</p>
 ${done}${buttons ? "<p>Scout one road before setting out. The first report costs a day.</p>" + ["East locks · extra tonic", "West ridge · +1 opening AP"].map((n, i) => '<button data-action="scout-' + i + '" ' + (s.scout >= 0 ? "disabled" : "") + ">" + (s.scout === i ? "✓ " : "") + n + "</button>").join("") + buttons : "<h3>The first free shift</h3><p>" + epilogue + "</p>"}</section>`;
}
