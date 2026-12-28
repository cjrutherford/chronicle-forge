import { field } from "./shared";
import type { Shared } from "../../libs/engine/shared";
import type { Mode } from "../../libs/engine/squad";
type Piece = { x: number; y: number; seat: number; hp: number; id: string };
type Room = {
  ok: true;
  seat: number;
  revision: number;
  room: string;
  token?: string;
  invitation?: string;
  state: {
    closeBy?: number;
    campaign?: Shared;
    history: {
      seat: number;
      action: string;
      revision: number;
      tile: number | null;
    }[];
    mode: "campaign" | "coop" | "duel";
    matchId: number;
    round: number;
    turn: number;
    pieces: Piece[];
    status: string;
    winner: string | number | null;
    invitationsOpen: boolean;
    resetOfferBy: number | null;
    world: {
      sites: number[];
      balances: number[];
      alliance: { status: string; offeredBy: number | null };
      tradeOffer: null | { from: number; amount: number; accepted?: boolean };
    };
  };
};
type Ticket = {
  room: string;
  seat: number;
  token: string;
  invitation?: string;
};
const storageKey = "chronicle-river-1";
const esc = (s: string) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const btn = (id: string, label: string, off = false) =>
  `<button data-river="${id}" ${off ? "disabled" : ""}>${label}</button>`;
const distance = (a: Piece, x: number, y: number) =>
  Math.abs(x - a.x) + Math.abs(y - a.y);
const guilds = ["Copper", "Azure", "The Warden"];
export function openRiver() {
  const panel = document.createElement("dialog");
  panel.className = "river";
  panel.setAttribute("aria-label", "River leagues");
  document.body.append(panel);
  panel.showModal();
  let tickets: Ticket[] = [];
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (Array.isArray(stored))
      tickets = stored.filter(
        (t) =>
          t &&
          typeof t.token === "string" &&
          typeof t.room === "string" &&
          [0, 1].includes(t.seat),
      );
  } catch {}
  let mode: Mode = "move";
  let current: Ticket | undefined,
    room: Room | undefined,
    selection: Piece | undefined,
    busy = false,
    error = "",
    notice = "";
  function paint() {
    const scroll = panel.scrollTop;
    const board = panel.querySelector(".shared-map"),
      x = board?.scrollLeft ?? 0,
      y = board?.scrollTop ?? 0;
    panel.innerHTML =
      `<header><strong>✦ River leagues</strong>${room ? btn("lobby", "All rooms") : ""}${btn("close", "Close")}</header><p role="alert">${esc(error || notice)}</p>` +
      (room
        ? table(room)
        : `
 <h2>Meet at the ferry</h2><p>Play six campaign battles in order with a shared company, or start a short skirmish. The campaign uses preset squads and jobs. Take turns together or come back later. Your campaign stays separate.</p>
 <div>${btn("campaign", "Shared campaign")}${btn("coop", "Team up against the Warden")}${btn("duel", "Challenge a rival guild")}</div>
 <form><label>Invitation <input name="code" maxlength="80" required autocomplete="off"></label><button>Join room</button></form>
 <h3>Saved seats on this browser</h3>
 <label>Restore a private seat file <input type="file" accept="application/json" data-seat-file></label>
 
 ${tickets.map((t, i) => btn("resume-" + i, esc(t.room) + " · " + guilds[t.seat]) + btn("export-" + i, "Save private seat file")).join("") || "Your seat will appear here."}
 <p>Use separate browser profiles on a shared computer. Anyone with this profile or a private seat file can play that seat and access its shared Forge draft. Keep the file private.</p>`);
    panel.scrollTop = scroll;
    const updated = panel.querySelector(".shared-map");
    if (updated) {
      updated.scrollLeft = x;
      updated.scrollTop = y;
    }
  }
  function table({ state: s, seat, room }: Room) {
    const own = s.turn === seat && s.status === "active";
    const w = s.world,
      a = w.alliance,
      o = w.tradeOffer,
      host = seat === 0;
    const title =
      s.mode === "campaign"
        ? "Shared campaign"
        : s.mode === "coop"
          ? "Warden hunt"
          : "Crossing duel";
    const label =
      s.status === "won"
        ? s.winner === "coop"
          ? "Joint victory"
          : guilds[Number(s.winner)] + " wins"
        : s.status === "closed"
          ? "Room closed"
          : own
            ? "Your move"
            : guilds[s.turn] + " to play";
    if (s.status === "waiting")
      return `<h2>${title}</h2><p>${s.invitationsOpen ? "Share only this invitation with the other player on the same server." : "Invitations closed."}</p>
 ${s.invitationsOpen ? `<input readonly aria-label="Invitation code" value="${esc(current?.invitation ?? "")}">${btn("close_invitation", "Revoke invitation")}` : ""}
 ${btn("poll", "Refresh")}${btn("close_room", "Close room")}`;
    const board = Array.from({ length: 49 }, (_, i) => {
      const x = i % 7,
        y = Math.floor(i / 7),
        p = s.pieces.find((u) => u.x === x && u.y === y);
      const target =
        selection &&
        distance(selection, x, y) === 1 &&
        (!p || (s.mode === "coop" ? p.seat === 2 : p.seat !== seat));
      const name = p
        ? guilds[p.seat] + " · " + p.hp + " HP"
        : target
          ? "Move"
          : "Empty";
      return `<button aria-label="${String.fromCharCode(65 + x)}${y + 1} ${name}" data-river="tile-${i}" class="side${p?.seat ?? ""} ${target ? "legal" : ""} ${p && selection === p ? "selected" : ""}" ${own && (target || p?.seat === seat) ? "" : "disabled"}>${p ? `<b>${p.seat === 2 ? "♛" : p.id.endsWith("a") ? "♜" : "♞"}</b><small>${p.hp}</small>` : target ? "◆" : ""}</button>`;
    }).join("");
    return `<small>${esc(room)} · ${guilds[seat]} guild · Match ${s.matchId} · Round ${s.round}</small><h2>${title} · ${label}</h2>
 <div class="river-layout ${s.campaign ? "wide" : ""}">${
   s.campaign
     ? field(s.campaign, own, mode)
     : `<div><div class="river-grid">${board}</div>
 <p>Choose your ${guilds[seat]} piece, then move one square or attack an adjacent ${s.mode === "coop" ? "Warden" : "opponent"} for 1 HP. ${s.mode === "coop" ? "The Warden acts after both guilds." : "Defeat both rival pieces."}</p></div>`
 }
 <section><details><summary>Recent actions</summary>${s.history
   .slice(-12)
   .reverse()
   .map(
     (h) =>
       "<p>" +
       h.revision +
       " · " +
       guilds[h.seat] +
       " · " +
       esc(h.action.replaceAll("_", " ")) +
       (h.tile !== null ? " " + h.tile : "") +
       "</p>",
   )
   .join(
     "",
   )}</details><h3>Shared riverlands</h3><p>Supplies · Copper ${w.balances[0]} · Azure ${w.balances[1]}</p>
 ${
   s.status === "closed"
     ? ""
     : `
 ${a.status === "active" ? "Alliance signed" : a.status === "offered" && a.offeredBy === seat ? "Alliance proposed" : btn(a.status === "none" ? "alliance_offer" : "alliance_accept", a.status === "none" ? "Propose alliance" : "Accept alliance")}
 <p>${o ? (o.from === seat ? (o.accepted ? btn("trade_confirm", "Release " + o.amount + " supplies") : "Awaiting recipient") + btn("trade_cancel", "Withdraw offer") : o.accepted ? "Waiting for sender to release supplies" : btn("trade_accept", "Accept " + o.amount + " supplies") + btn("trade_decline", "Decline")) : btn("trade_offer", "Offer 2 supplies", w.balances[seat] < 2)}</p>
 <p>Buildings cost 2. Sign an alliance for the mill and clinic.</p>
 ${["Quay · +1 per match and daily", "Mill · +1 per win", "Clinic · +1 HP next match"].map((label, i) => btn("build-" + i, label + " · " + w.sites[i] + "/3", w.sites[i] >= 3 || w.balances[seat] < 2 || (i > 0 && a.status !== "active"))).join("")}
 <hr>${btn("poll", "Refresh")}${btn("reset_match", s.resetOfferBy === null ? "Propose rematch" : s.resetOfferBy === seat ? "Rematch pending" : "Accept rematch", s.resetOfferBy === seat)}
 ${s.closeBy != null ? btn("close_room", "Agree to close", s.closeBy === seat) + btn("keep_room", "Keep room open") : host ? btn("close_room", "Propose closing room") : ""}`
 }</section></div>`;
  }
  async function send(action: string, payload: Record<string, unknown> = {}) {
    if (busy) return;
    busy = true;
    try {
      const requestId = crypto.randomUUID?.();
      const res = await fetch("/river", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          action,
          requestId,
          token: current?.token,
          revision: room?.revision,
          ...payload,
        }),
        signal: AbortSignal.timeout(9000),
      });
      if (!res.headers.get("content-type")?.includes("application/json"))
        throw Error();
      const reply = await res.json();
      if (!reply.ok) {
        error =
          reply.error === "revision_conflict"
            ? "Someone acted first. Refresh and review the latest turn."
            : String(reply.error).replaceAll("_", " ");
        paint();
        return;
      }
      if (reply.state?.version !== "river-1") {
        error = "Version mismatch. Reload the player from this server.";
        paint();
        return;
      }
      if (reply.token) {
        current = {
          room: reply.room,
          seat: reply.seat,
          token: reply.token,
          invitation: reply.invitation,
        };
        tickets.unshift(current);
        try {
          localStorage.setItem(storageKey, JSON.stringify(tickets));
        } catch {
          notice =
            "This browser blocked storage. Keep this window open to retain the seat.";
        }
      }
      if (action === "poll" && reply.revision === room?.revision && !error)
        return;
      room = reply;
      panel.classList.toggle("campaign-room", !!room?.state.campaign);
      error = "";
      selection = undefined;
      paint();
    } catch {
      error =
        "River service unavailable. Reconnect to the game server and refresh. Your turn will wait.";
      paint();
    } finally {
      busy = false;
    }
  }
  panel.onchange = async (e) => {
    const node = e.target as HTMLInputElement;
    const file = node.files?.[0];
    if (!file || busy) return;
    try {
      if (file.size > 2048) throw Error();
      const saved = JSON.parse(await file.text());
      if (
        saved.origin !== location.origin ||
        typeof saved.token !== "string" ||
        !/^[a-zA-Z0-9_-]{32}$/.test(saved.token)
      )
        throw Error();
      current = saved;
      await send("poll");
      if (
        !error &&
        room &&
        room.room === saved.room &&
        room.seat === saved.seat &&
        !tickets.some((t) => t.token === saved.token)
      ) {
        tickets.unshift({
          token: saved.token,
          seat: room.seat,
          room: room.room,
          invitation:
            typeof saved.invitation === "string" ? saved.invitation : undefined,
        });
        localStorage.setItem(storageKey, JSON.stringify(tickets));
      }
    } catch {
      error = "Choose a private River seat file from this server.";
      paint();
    }
  };
  panel.onsubmit = (e) => {
    e.preventDefault();
    void send("join", {
      invitation: new FormData(e.target as HTMLFormElement)
        .get("code")
        ?.toString()
        .trim(),
    });
  };
  panel.onclick = (e) => {
    const id = (e.target as Element).closest("button")?.dataset.river;
    if (!id) return;
    if (id === "close") {
      panel.close();
      return;
    }
    if (busy) return;
    if (id === "lobby") {
      panel.classList.remove("campaign-room");
      current = undefined;
      room = undefined;
      selection = undefined;
      error = "";
      paint();
      return;
    }
    if (id === "campaign" || id === "duel" || id === "coop")
      return void send("create", { mode: id });
    if (id.startsWith("export-")) {
      const ticket = tickets[+id.slice(7)];
      const a = document.createElement("a");
      a.download = "private-seat-" + ticket.room + ".json";
      a.href = URL.createObjectURL(
        new Blob([JSON.stringify({ ...ticket, origin: location.origin })], {
          type: "application/json",
        }),
      );
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      return;
    }
    if (id.startsWith("resume-")) {
      current = tickets[+id.slice(7)];
      return void send("poll");
    }
    if (!room) return;
    if (id === "poll") return void send("poll");
    if (id.startsWith("field-")) {
      const [, type, value] = id.split("-");
      if (type === "mode") {
        mode = value as Mode;
        paint();
        return;
      }
      mode = "move";
      return void send("command", { command: { type, tile: Number(value) } });
    }
    if (id.startsWith("tile-")) {
      const i = +id.slice(5),
        x = i % 7,
        y = Math.floor(i / 7),
        p = room.state.pieces.find((u) => u.x === x && u.y === y);
      if (p?.seat === room.seat) {
        selection = p;
        paint();
        return;
      }
      if (selection)
        void send("command", {
          command: {
            type: p ? "attack" : "move",
            x: selection.x,
            y: selection.y,
            targetX: x,
            targetY: y,
          },
        });
      return;
    }
    if (
      id === "close_room" &&
      room.state.status !== "waiting" &&
      room.state.closeBy == null
    ) {
      return void send("moderate", { command: { type: id } });
    }
    if (
      id.startsWith("close_") &&
      !confirm(
        "This permanently ends " +
          (id === "close_room"
            ? "play in this room for both players."
            : "this invitation.") +
          " Continue?",
      )
    )
      return;
    const command = id.startsWith("build-")
      ? { type: "build", site: +id.slice(6) }
      : { type: id, amount: 2 };
    void send(
      id === "reset_match"
        ? "command"
        : id.startsWith("close_") || id === "keep_room"
          ? "moderate"
          : "world",
      { command },
    );
  };
  const timer = setInterval(() => {
    if (room && room.state.status !== "closed" && !document.hidden)
      void send("poll");
  }, 3000);
  panel.onclose = () => {
    clearInterval(timer);
    panel.remove();
  };
  paint();
}
