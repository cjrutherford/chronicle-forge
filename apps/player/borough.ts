import {
  newBorough,
  type BoroughBuilding,
  type BoroughState,
} from "../../libs/engine/borough";

const buildings: BoroughBuilding[] = [
  "Workshop",
  "Archive",
  "Garden",
  "Wayhouse",
  "Market",
];
const costs: Record<BoroughBuilding, number> = {
  Hall: 0,
  Workshop: 2,
  Archive: 2,
  Garden: 1,
  Wayhouse: 2,
  Market: 3,
};
const blurbs: Record<BoroughBuilding, string> = {
  Hall: "A warm room where neighbors settle plans and share news.",
  Workshop: "A practical shop that turns a resident’s workday into salvage.",
  Archive:
    "A quiet record room. A working archivist adds an extra point when the guild has points to build on.",
  Garden:
    "Kitchen beds and a small orchard. A gardener brings home a point after victories.",
  Wayhouse:
    "A safe stop for travelers. Each open route supplies salvage after victories.",
  Market:
    "A covered market that improves the return from every working trade route.",
};
const esc = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const button = (id: string, label: string, disabled = false) =>
  `<button data-action="borough-${id}"${disabled ? " disabled" : ""}>${label}</button>`;
const init = (s: BoroughState) => (s.borough ??= newBorough());

export function boroughPanel(state: BoroughState): string {
  const b = init(state),
    names = ["Wayfarers", "Artisans", "Keepers", "Menders"],
    routes = ["Northbank", "Saltmere", "Old Quay"];
  const residents = b.workers
    .map((w) => {
      const ask =
        w.request === "none"
          ? "No request right now."
          : w.request === "visit"
            ? "Would like you to stop by and hear how things are going."
            : `Needs ${w.request === "tonic" ? "a brewing lesson" : w.request} for a personal project.`;
      return `<article class="kindred"><h3>${esc(w.id)} · Bond ${w.bond}/5</h3><p>${esc(ask)}${w.visited ? ` · Visited ${w.visited} time${w.visited === 1 ? "" : "s"}` : ""}</p><p>Assigned: ${w.job ? esc(w.job) : "Unassigned"}</p>${button("visit-" + w.id, w.lastVisit === state.day ? "Visited today" : "Visit", w.lastVisit === state.day)}${w.request === "salvage" ? button("gift-" + w.id + "-salvage", "Give 1 salvage", state.salvage < 1 || w.bond >= 5) : ""}${w.request === "tonic" ? button("gift-" + w.id + "-tonic", "Teach tonic brewing · 1 JP", state.points < 1 || w.bond >= 5) : ""}${b.buildings
        .filter((x) => x !== "Hall")
        .map((x) =>
          button(
            `job-${w.id}-${x}`,
            w.job === x ? `Unassign from ${x}` : `Assign to ${x}`,
            !!w.job && w.job !== x,
          ),
        )
        .join("")}</article>`;
    })
    .join("");
  return `<section class="kindred"><header><strong>Riverward · Borough</strong></header><h2>The riverside ward</h2><p>Day ${state.day} · ${state.salvage} salvage · ${state.points} JP. Production arrives after victories. At bond 2, idle residents seek their preferred work. Build with salvage, place residents in useful work, and spend time on the people who make this place home.</p><h3>Buildings</h3><ul>${b.buildings.map((x) => `<li><strong>${esc(x)}</strong> · ${esc(blurbs[x])}</li>`).join("")}</ul>${buildings
    .filter((x) => !b.buildings.includes(x))
    .map((x) =>
      button(
        "build-" + x,
        `Build ${x} · ${costs[x]} salvage`,
        state.salvage < costs[x],
      ),
    )
    .join(
      "",
    )}<h3>Residents</h3>${residents}<h3>Guild branches</h3><p>Artisans supply salvage. Keepers teach 1 JP. Menders teach 1 JP with a bond of 3. Wayfarers boost active trade.</p>${names.map((x) => (b.branches.includes(x) ? `<p>✓ ${x} branch open</p>` : button("branch-" + x, `Open ${x} · 2 salvage`, state.salvage < 2))).join("")}<h3>Trade routes</h3><p>Open routes bring salvage after victories. The Market improves their yield.</p>${routes.map((x) => (b.routes.includes(x) ? `<p>✓ ${x} · active</p>` : button("route-" + x, `Establish ${x} · 3 salvage`, state.salvage < 3 || !b.buildings.includes("Wayhouse")))).join("")}<p>${b.buildings.includes("Wayhouse") ? "" : "Build a Wayhouse to establish trade routes."}</p></section>`;
}

export function boroughAction(state: BoroughState, id: string): void {
  const b = init(state),
    [verb, ...parts] = id.replace(/^borough-/, "").split("-"),
    arg = parts.join("-");
  if (verb === "build" && buildings.includes(arg as BoroughBuilding)) {
    const building = arg as BoroughBuilding,
      cost = costs[building];
    if (!b.buildings.includes(building) && state.salvage >= cost) {
      state.salvage -= cost;
      b.buildings.push(building);
    }
  } else if (
    verb === "branch" &&
    ["Wayfarers", "Artisans", "Keepers", "Menders"].includes(arg)
  ) {
    if (!b.branches.includes(arg) && state.salvage >= 2) {
      state.salvage -= 2;
      b.branches.push(arg);
    }
  } else if (
    verb === "route" &&
    ["Northbank", "Saltmere", "Old Quay"].includes(arg)
  ) {
    if (
      b.buildings.includes("Wayhouse") &&
      !b.routes.includes(arg) &&
      state.salvage >= 3
    ) {
      state.salvage -= 3;
      b.routes.push(arg);
    }
  } else {
    const [action, name] = [verb, parts[0]],
      w = b.workers.find((x) => x.id === name);
    if (!w) return;
    if (action === "job") {
      const job = parts.slice(1).join("-") as BoroughBuilding;
      if (w.job === job) delete w.job;
      else if (!w.job && b.buildings.includes(job)) w.job = job;
      return;
    }
    if (action === "visit" && w.lastVisit !== state.day) {
      w.lastVisit = state.day;
      w.visited++;
      w.bond = Math.min(5, w.bond + 1);
      b.visits++;
      if (w.request === "visit") w.request = "none";
    }
    if (
      action === "gift" &&
      parts[1] === "salvage" &&
      w.request === "salvage" &&
      state.salvage > 0 &&
      w.bond < 5
    ) {
      state.salvage--;
      w.bond++;
      w.request = "none";
    }
    if (
      action === "gift" &&
      parts[1] === "tonic" &&
      w.request === "tonic" &&
      state.points > 0 &&
      w.bond < 5
    ) {
      state.points--;
      w.bond++;
      w.request = "none";
    }
  }
}
