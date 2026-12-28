import { randomBytes } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import {
  campaignBattle,
  sharedTurn,
  seat as playerSeat,
  readProject,
} from "../dist/river-engine.mjs";
const campaign = readProject(
  await readFile(
    new URL("../games/inheritance-of-stars/campaign.json", import.meta.url),
    "utf8",
  ),
);
const version = "river-1";

const token = () => randomBytes(24).toString("base64url");
const id = () => randomBytes(9).toString("base64url");
const json = (res, status, value) => {
  res.statusCode = status;
  res.setHeader("content-type", "application/json; charset=utf-8");
  res.end(JSON.stringify(value));
};
const freshPieces = (mode = "duel") => {
  const pieces = [
    { id: "p0a", seat: 0, x: 1, y: 2, hp: 2, maxHp: 2 },
    { id: "p0b", seat: 0, x: 1, y: 4, hp: 2, maxHp: 2 },
    { id: "p1a", seat: 1, x: 5, y: 2, hp: 2, maxHp: 2 },
    { id: "p1b", seat: 1, x: 5, y: 4, hp: 2, maxHp: 2 },
  ];
  if (mode === "coop")
    pieces.push({ id: "ai", seat: 2, x: 3, y: 3, hp: 4, maxHp: 4 });
  return pieces;
};
const snapshot = (r, seat) => ({
  ok: true,
  room: r.id,
  seat,
  revision: r.revision,
  state: r.state,
});
const fail = (res, error, revision) =>
  json(res, 400, {
    ok: false,
    error,
    ...(revision === undefined ? {} : { revision }),
  });

export function riverService(directory, clock = Date.now) {
  const root = path.resolve(directory);
  let pending = Promise.resolve();
  const rooms = new Map();
  const file = (room) => path.join(root, `${room}.json`);
  async function save(r) {
    await mkdir(root, { recursive: true });
    const tmp = `${file(r.id)}.${token()}.tmp`;
    await writeFile(tmp, JSON.stringify(r), { mode: 0o600 });
    await rename(tmp, file(r.id));
    rooms.set(r.id, r);
  }
  async function find(tokenValue) {
    if (typeof tokenValue !== "string" || tokenValue.length > 128) return null;
    for (const r of rooms.values()) {
      const seat = r.tokens.indexOf(tokenValue);
      if (seat !== -1) return { r, seat };
    }
    // Tokens are deliberately not indexed in filenames; scan persisted rooms for restart recovery.
    let names;
    try {
      names = await (await import("node:fs/promises")).readdir(root);
    } catch {
      return null;
    }
    for (const name of names) {
      if (!name.endsWith(".json")) continue;
      let r;
      try {
        r = JSON.parse(await readFile(path.join(root, name), "utf8"));
      } catch {
        continue;
      }
      if (!Array.isArray(r.tokens)) continue;
      const seat = r.tokens.indexOf(tokenValue);
      if (seat !== -1) {
        rooms.set(r.id, r);
        return { r, seat };
      }
    }
    return null;
  }
  async function body(req) {
    req.setEncoding("utf8");
    let data = "";
    for await (const chunk of req) {
      data += chunk;
      if (data.length > 12_000_000) throw new Error("body_too_large");
    }
    try {
      return JSON.parse(data);
    } catch {
      throw new Error("invalid_json");
    }
  }
  function startMatch(r) {
    if (r.state.mode === "campaign") {
      r.state.campaign = campaignBattle(campaign);
      r.state.matchId++;
      r.state.status = "active";
      r.state.winner = null;
      r.state.turn = 0;
      r.state.round = 1;
      return;
    }
    r.state.status = "active";
    r.state.winner = null;
    r.state.turn = 0;
    r.state.round = 1;
    r.state.pieces = freshPieces(r.state.mode);
    for (const p of r.state.pieces)
      if (p.seat !== 2) p.maxHp = p.hp += r.state.world.sites[2];
    r.state.matchId += 1;
  }
  function legalMove(r, seat, c) {
    const p = r.state.pieces.find(
      (q) => q.seat === seat && q.x === c.x && q.y === c.y,
    );
    if (
      !p ||
      p.x !== c.x ||
      p.y !== c.y ||
      !Number.isInteger(c.targetX) ||
      !Number.isInteger(c.targetY)
    )
      return "invalid_piece";
    const d = Math.abs(p.x - c.targetX) + Math.abs(p.y - c.targetY);
    if (
      d !== 1 ||
      c.targetX < 0 ||
      c.targetX >= 7 ||
      c.targetY < 0 ||
      c.targetY >= 7 ||
      r.state.pieces.some((q) => q.x === c.targetX && q.y === c.targetY)
    )
      return "illegal_move";
    p.x = c.targetX;
    p.y = c.targetY;
    return null;
  }
  function legalAttack(r, seat, c) {
    const p = r.state.pieces.find(
        (q) => q.seat === seat && q.x === c.x && q.y === c.y,
      ),
      target = r.state.pieces.find(
        (q) =>
          (r.state.mode === "coop" ? q.seat === 2 : q.seat === 1 - seat) &&
          q.x === c.targetX &&
          q.y === c.targetY,
      );
    if (
      !p ||
      !target ||
      Math.abs(p.x - target.x) + Math.abs(p.y - target.y) !== 1
    )
      return "illegal_attack";
    target.hp -= 1;
    if (target.hp <= 0) {
      r.state.pieces = r.state.pieces.filter((q) => q !== target);
      if (r.state.mode === "coop" && target.seat === 2) {
        r.state.status = "won";
        r.state.winner = "coop";
      } else if (
        r.state.mode === "duel" &&
        !r.state.pieces.some((q) => q.seat === target.seat)
      ) {
        r.state.status = "won";
        r.state.winner = seat;
      }
    }
    return null;
  }
  function aiTurn(r) {
    if (r.state.status !== "active") return;
    const ai = r.state.pieces.find((p) => p.seat === 2),
      humans = r.state.pieces.filter((p) => p.seat < 2);
    if (!ai || !humans.length) {
      if (!humans.length) {
        r.state.status = "won";
        r.state.winner = 2;
      }
      return;
    }
    humans.sort(
      (a, b) =>
        Math.abs(a.x - ai.x) +
          Math.abs(a.y - ai.y) -
          (Math.abs(b.x - ai.x) + Math.abs(b.y - ai.y)) ||
        a.id.localeCompare(b.id),
    );
    const human = humans[0];
    if (Math.abs(ai.x - human.x) + Math.abs(ai.y - human.y) === 1) {
      human.hp--;
      if (human.hp <= 0) {
        r.state.pieces = r.state.pieces.filter((p) => p !== human);
        if (!r.state.pieces.some((p) => p.seat < 2)) {
          r.state.status = "won";
          r.state.winner = 2;
        }
      }
    } else {
      const steps = [
        { x: ai.x + Math.sign(human.x - ai.x), y: ai.y },
        { x: ai.x, y: ai.y + Math.sign(human.y - ai.y) },
      ].filter((n) => Math.abs(n.x - ai.x) + Math.abs(n.y - ai.y) === 1);
      const n = steps.find(
        (q) => !r.state.pieces.some((p) => p.x === q.x && p.y === q.y),
      );
      if (n) {
        ai.x = n.x;
        ai.y = n.y;
      }
    }
    r.state.turn = r.state.pieces.some((q) => q.seat === 0) ? 0 : 1;
    r.state.round++;
  }
  return async function river(req, res) {
    if (
      req.method !== "POST" ||
      new URL(req.url, "http://localhost").pathname !== "/river"
    )
      return json(res, 404, { ok: false, error: "not_found" });
    let input;
    try {
      input = await body(req);
    } catch (e) {
      return fail(res, e.message);
    }
    if (!input || typeof input.action !== "string")
      return fail(res, "invalid_request");
    const previous = pending;
    let unlock;
    pending = new Promise((done) => {
      unlock = done;
    });
    await previous;
    try {
      if (input.action === "create") {
        const mode =
          input.mode === "campaign"
            ? "campaign"
            : input.mode === "coop"
              ? "coop"
              : input.mode === "duel"
                ? "duel"
                : null;
        if (!mode) return fail(res, "invalid_mode");
        const roomId = id(),
          invitation = token().slice(0, 12),
          hostToken = token();
        const r = {
          id: roomId,
          invitation,
          tokens: [hostToken, null],
          revision: 1,
          state: {
            version,
            history: [],
            roomId,
            mode,
            status: "waiting",
            winner: null,
            turn: 0,
            round: 1,
            matchId: 0,
            board: { width: 7, height: 7 },
            pieces: [],
            world: {
              alliance: { status: "none", offeredBy: null },
              balances: [10, 10],
              sites: [0, 0, 0],
              tradeOffer: null,
            },
            invitationsOpen: true,
            resetOfferBy: null,
          },
        };
        await save(r);
        return json(res, 200, {
          ...snapshot(r, 0),
          invitation,
          token: hostToken,
        });
      }
      if (input.action === "join") {
        if (typeof input.invitation !== "string")
          return fail(res, "invalid_invitation");
        let r = [...rooms.values()].find(
          (q) => q.invitation === input.invitation,
        );
        if (!r) {
          let names = [];
          try {
            names = (
              await (await import("node:fs/promises")).readdir(root)
            ).filter((n) => n.endsWith(".json"));
          } catch {}
          for (const n of names) {
            try {
              const q = JSON.parse(await readFile(path.join(root, n), "utf8"));
              if (q.invitation === input.invitation) {
                r = q;
                break;
              }
            } catch {}
          }
        }
        if (!r || !r.state.invitationsOpen || r.state.status === "closed")
          return fail(res, "invitation_unavailable");
        if (r.state.version !== version)
          return fail(res, "server_version_changed");
        if (r.tokens[1]) return fail(res, "room_full");
        r = structuredClone(r);
        const t = token();
        r.tokens[1] = t;
        r.harvest = clock();
        startMatch(r);
        r.revision++;
        await save(r);
        return json(res, 200, { ...snapshot(r, 1), token: t });
      }
      const found = await find(input.token);
      if (!found) return fail(res, "invalid_token");
      const { seat } = found;
      const r =
        input.action === "poll" || input.action === "pull"
          ? found.r
          : structuredClone(found.r);
      if (r.state.version !== version)
        return fail(res, "server_version_changed");
      if (input.action === "pull" || input.action === "pack") {
        const pack = r.pack ?? { version: 0, project: null };
        if (input.action === "pull")
          return json(res, 200, { ok: true, ...pack });
        if (r.state.status === "closed") return fail(res, "room_closed");
        if (input.base !== pack.version)
          return json(res, 409, { ok: false, error: "edit_conflict", ...pack });
        let project;
        try {
          project = readProject(JSON.stringify(input.project));
        } catch {
          return fail(res, "invalid_project");
        }
        r.pack = { project, version: pack.version + 1 };
        await save(r);
        return json(res, 200, { ok: true, ...r.pack });
      }
      // Accrue only positive production, never advance a turn or pay a trade offline.
      if (input.action === "poll") {
        if (
          r.tokens[1] &&
          r.state.status !== "closed" &&
          r.state.world.sites[0]
        ) {
          const now = clock(),
            days = Math.floor((now - (r.harvest ?? now)) / 86400000);
          if (days > 0) {
            const next = structuredClone(r);
            const yieldEach = Math.min(7, days) * next.state.world.sites[0];
            next.state.world.balances = next.state.world.balances.map(
              (n) => n + yieldEach,
            );
            next.harvest = now;
            next.revision++;
            next.state.history = [
              ...next.state.history.slice(-79),
              {
                seat: 0,
                action: "quay_income_+" + yieldEach + "_each",
                tile: null,
                revision: next.revision,
              },
            ];
            await save(next);
            return json(res, 200, snapshot(next, seat));
          }
        }
        return json(res, 200, snapshot(r, seat));
      }
      if (input.requestId !== undefined) {
        if (
          typeof input.requestId !== "string" ||
          input.requestId.length > 100 ||
          !input.requestId
        )
          return fail(res, "invalid_request_id");
        const accepted = r.receipts?.find(
          (x) => x.seat === seat && x.id === input.requestId,
        );
        if (accepted)
          return json(res, 200, {
            ...snapshot(r, seat),
            acceptedRevision: accepted.revision,
          });
      }
      if (
        input.action !== "command" &&
        input.action !== "world" &&
        input.action !== "moderate"
      )
        return fail(res, "invalid_action", r.revision);
      if (!Number.isInteger(input.revision) || input.revision !== r.revision)
        return fail(res, "revision_conflict", r.revision);
      if (r.state.status === "closed")
        return fail(res, "room_closed", r.revision);
      const c = input.command || {};
      if (input.action === "command") {
        if (c.type === "reset_match") {
          if (r.state.status === "closed" || !r.tokens[1])
            return fail(res, "both_seats_required", r.revision);
          if (r.state.resetOfferBy === null) r.state.resetOfferBy = seat;
          else if (r.state.resetOfferBy !== seat) {
            startMatch(r);
            r.state.resetOfferBy = null;
          } else return fail(res, "waiting_for_other_seat", r.revision);
        } else {
          if (r.state.status !== "active")
            return fail(res, "match_not_active", r.revision);
          if (seat !== r.state.turn)
            return fail(res, "not_your_turn", r.revision);
          if (r.state.mode === "campaign") {
            const s = r.state;
            try {
              s.campaign = sharedTurn(
                campaign,
                s.campaign,
                seat,
                c.type,
                c.tile,
              );
            } catch {
              return fail(res, "invalid_campaign_action", r.revision);
            }
            s.turn = playerSeat(s.campaign.b) - 1;
            s.round = s.campaign.b.turn;
            if (
              s.campaign.index === campaign.missions.length - 1 &&
              s.campaign.b.done === "won"
            ) {
              s.status = "won";
              s.winner = "coop";
            }
          } else {
            const error =
              c.type === "move"
                ? legalMove(r, seat, c)
                : c.type === "attack"
                  ? legalAttack(r, seat, c)
                  : "invalid_command";
            if (error) return fail(res, error, r.revision);
          }
          if (r.state.status === "won") {
            const w = r.state.world;
            for (let i = 0; i < 2; i++)
              w.balances[i] +=
                1 +
                w.sites[0] +
                (r.state.winner === i || r.state.winner === "coop"
                  ? 1 + w.sites[1]
                  : 0);
          }
          if (r.state.mode !== "campaign" && r.state.status === "active") {
            if (seat === 0 && r.state.pieces.some((q) => q.seat === 1))
              r.state.turn = 1;
            else if (r.state.mode === "coop") aiTurn(r);
            else {
              r.state.turn = 0;
              r.state.round++;
            }
          }
        }
      } else if (input.action === "world") {
        const w = r.state.world;
        if (!r.tokens[1]) return fail(res, "both_seats_required", r.revision);
        if (c.type === "build") {
          const i = c.site;
          if (
            !Number.isInteger(i) ||
            i < 0 ||
            i > 2 ||
            w.sites[i] >= 3 ||
            w.balances[seat] < 2
          )
            return fail(res, "cannot_build", r.revision);
          if (i > 0 && w.alliance.status !== "active")
            return fail(res, "alliance_required", r.revision);
          if (i === 0 && w.sites[0] === 0) r.harvest = clock();
          w.balances[seat] -= 2;
          w.sites[i]++;
        } else if (c.type === "alliance_offer") {
          if (w.alliance.status !== "none")
            return fail(res, "alliance_already_pending_or_active", r.revision);
          w.alliance = { status: "offered", offeredBy: seat };
        } else if (c.type === "alliance_accept") {
          if (w.alliance.status !== "offered" || w.alliance.offeredBy === seat)
            return fail(res, "no_acceptable_alliance", r.revision);
          w.alliance.status = "active";
        } else if (c.type === "trade_offer") {
          if (w.tradeOffer) return fail(res, "trade_pending", r.revision);
          if (
            !Number.isInteger(c.amount) ||
            c.amount < 1 ||
            c.amount > w.balances[seat]
          )
            return fail(res, "invalid_trade_amount", r.revision);
          w.tradeOffer = {
            from: seat,
            to: 1 - seat,
            amount: c.amount,
            by: seat,
          };
        } else if (c.type === "trade_accept") {
          const o = w.tradeOffer;
          if (!o || o.to !== seat)
            return fail(res, "no_trade_offer", r.revision);
          o.accepted = true;
        } else if (c.type === "trade_confirm") {
          const o = w.tradeOffer;
          if (!o?.accepted || o.from !== seat || w.balances[seat] < o.amount)
            return fail(res, "cannot_confirm", r.revision);
          w.balances[seat] -= o.amount;
          w.balances[o.to] += o.amount;
          w.tradeOffer = null;
        } else if (c.type === "trade_cancel") {
          if (w.tradeOffer?.from !== seat) return fail(res, "no_offer");
          w.tradeOffer = null;
        } else if (c.type === "trade_decline") {
          if (!w.tradeOffer || w.tradeOffer.to !== seat)
            return fail(res, "no_trade_offer", r.revision);
          w.tradeOffer = null;
        } else return fail(res, "invalid_world_command", r.revision);
      } else {
        if (c.type === "close_room" && r.tokens[1]) {
          if (r.state.closeBy === 1 - seat) {
            r.state.invitationsOpen = false;
            r.state.status = "closed";
          } else r.state.closeBy = seat;
        } else if (c.type === "keep_room" && r.state.closeBy != null) {
          r.state.closeBy = null;
        } else {
          if (seat !== 0) return fail(res, "host_only", r.revision);
          if (c.type === "close_invitation") r.state.invitationsOpen = false;
          else if (c.type === "close_room") {
            r.state.invitationsOpen = false;
            r.state.status = "closed";
          } else return fail(res, "invalid_moderation_command", r.revision);
        }
      }
      if (input.requestId)
        r.receipts = [
          ...(r.receipts ?? []).slice(-99),
          { id: input.requestId, seat, revision: r.revision + 1 },
        ];
      r.state.history.push({
        seat,
        action: c.type,
        tile: Number.isInteger(c.tile) ? c.tile : null,
        x: Number.isInteger(c.targetX) ? c.targetX : null,
        y: Number.isInteger(c.targetY) ? c.targetY : null,
        revision: r.revision + 1,
      });
      r.state.history = r.state.history.slice(-80);
      r.revision++;
      await save(r);
      return json(res, 200, snapshot(r, seat));
    } catch {
      return fail(res, "service_error");
    } finally {
      unlock();
    }
  };
}
