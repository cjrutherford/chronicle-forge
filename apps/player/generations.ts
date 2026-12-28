import {
  absent,
  callBack,
  catchUp,
  invite,
  missing,
  names,
  pair,
  reserves,
  resolveSearch,
  type Life,
  type Rules,
} from "../../libs/engine/generations";

const escape = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
function action(id: string, label: string, disabled = false) {
  return (
    '<button data-action="kin-' +
    id +
    '" ' +
    (disabled ? "disabled" : "") +
    ">" +
    label +
    "</button>"
  );
}

export function historyList(s: Life) {
  return s.history.events.length
    ? "<h3>Guild history</h3><ol>" +
        s.history.events
          .map((e) => "<li>Day " + e.day + " · " + escape(e.text) + "</li>")
          .join("") +
        "</ol>"
    : "";
}
export function household(s: Life, r: Rules) {
  const h = s.history;
  const last = h.events.at(-1);
  const lines = pair
    .map((id) => {
      const p = h[id],
        who = names[id];
      if (p.condition === "missing")
        return (
          "<p>" +
          who +
          " is missing. Searching brings them back with a lasting injury. Ending the search means death. Decide before the next expedition or succession.</p>" +
          action("rescue-" + id, "Send a rescue crew for " + who) +
          action("loss-" + id, "End the search for " + who)
        );
      if (p.condition === "lost")
        return (
          "<p>" +
          who +
          " died. " +
          reserves[id] +
          " holds the post.</p>" +
          (h.shardUsed
            ? ""
            : action(
                "call-" + id,
                "Invite " + who + " back · " + r.cost + " salvage",
                s.salvage < r.cost,
              ))
        );
      if (absent(s, id))
        return (
          "<p>" +
          who +
          " rests until day " +
          p.until +
          ". " +
          reserves[id] +
          " deploys with 4 HP.</p>"
        );
      return (
        "<p>" +
        who +
        (p.scar ? " · lasting injury · starts at 5 HP" : " · fit for duty") +
        "</p>"
      );
    })
    .join("");
  const days = Math.max(h.guard.until, h.gunner.until) - s.day;
  const bereaved = pair.some((id) => h[id].condition === "lost");
  const bond = bereaved
    ? h.household
      ? "The ferry office keeps a record of Vale and Nell’s home." +
        (h.fostered ? " Pip still tends the ferry book." : "")
      : "The room above the ferry stands empty."
    : h.household
      ? "Vale and Nell share a home above the ferry. Together they pack an extra tonic." +
        (h.fostered ? " Their foster child Pip keeps the ferry book." : "")
      : h.invited
        ? r.household
          ? h.shared < r.shared
            ? "Win with Vale and Nell both standing so they can get to know each other. Shared victories needed · " +
              (r.shared - h.shared)
            : "They’ll talk again when both are back on duty."
          : "They chose friendship and separate homes."
        : "The ferry office has a room to let. The choice is theirs.";
  return (
    '<section class="kindred"><h3>Vale & Nell · ' +
    h.shared +
    (h.shared === 1 ? " shared victory" : " shared victories") +
    "</h3><p>" +
    bond +
    "</p>" +
    (last ? '<p class="quote">' + escape(last.text) + "</p>" : "") +
    (!h.invited && !bereaved
      ? action(
          "invite",
          "Mention the room above the ferry",
          pair.some((id) => absent(s, id)),
        )
      : "") +
    (h.promise
      ? "<p>Open promise · " +
        names[h.promise] +
        " wants to escort a child home. Complete a tunnel escort with them standing.</p>"
      : "") +
    lines +
    (days > 0 && !missing(s)
      ? action("rest", "Rest " + days + " days until everyone recovers")
      : "") +
    (r.mode === "mortal"
      ? "<small>" +
        (h.shardUsed
          ? "Ascension shard spent."
          : "One shard · the departed may refuse. The cost is paid either way.") +
        "</small>"
      : "") +
    (h.events.length
      ? "<details><summary>Read the guild history</summary>" +
        historyList(s) +
        "</details>"
      : "") +
    "</section>"
  );
}

export function familyAction(
  s: Life,
  r: Rules,
  id: string,
  ask: (message: string) => boolean,
) {
  const [, action, who] = id.split("-");
  if (action === "invite") invite(s, r);
  if (action === "rest" && !missing(s)) {
    const until = Math.max(s.history.guard.until, s.history.gunner.until);
    if (
      until > s.day &&
      ask(
        "Advance to day " +
          until +
          "? Both watches will be staffed again. Seasonal fees may change.",
      )
    ) {
      s.day = until;
      catchUp(s, r);
    }
  }
  for (const key of pair) {
    if (who !== key) continue;
    const p = s.history[key],
      name = names[key];
    if (
      p.condition === "missing" &&
      (action === "rescue" || action === "loss")
    ) {
      const rescue = action === "rescue";
      if (
        ask(
          rescue
            ? "Rescue " +
                name +
                "? Recovery takes " +
                r.recovery +
                " days. They will start future battles at 5 HP."
            : "End the search? " +
                name +
                " will die. " +
                reserves[key] +
                " will take their place. A return is never guaranteed.",
        )
      )
        resolveSearch(s, r, key, rescue);
    }
    if (
      action === "call" &&
      p.condition === "lost" &&
      !s.history.shardUsed &&
      s.salvage >= r.cost &&
      ask(
        "Spend the only Ascension shard and " +
          r.cost +
          " salvage to call " +
          name +
          "? They may refuse. If they accept, they inherit a ferry promise, recover for " +
          r.recovery +
          " days and start future battles at 5 HP. Leadership stays unchanged.",
      )
    )
      callBack(s, r, key);
  }
}
