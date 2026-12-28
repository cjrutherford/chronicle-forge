import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { createServer } from "node:http";
import { backup, restore } from "./river-backup.mjs";
import campaign from "../games/inheritance-of-stars/campaign.json" with { type: "json" };
import { riverService } from "./river-server.mjs";

const dir = await mkdtemp(path.join(tmpdir(), "river-test-"));
let server,
  now = Date.now();
try {
  const run = async (root = dir) => {
    server = createServer(riverService(root, () => now));
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const base = `http://127.0.0.1:${server.address().port}/river`;
    const call = async (data) =>
      (
        await fetch(base, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(data),
        })
      ).json();
    return {
      call,
      stop: () => new Promise((resolve) => server.close(resolve)),
    };
  };
  let api = await run();
  const created = await api.call({ action: "create", mode: "duel" });
  assert.equal(created.ok, true);
  assert.equal(created.seat, 0);
  assert.equal(created.state.status, "waiting");
  const joined = await api.call({
    action: "join",
    invitation: created.invitation,
  });
  assert.equal(joined.seat, 1);
  assert.equal(joined.state.pieces.length, 4);
  assert.equal(joined.state.status, "active");
  const stale = await api.call({
    action: "command",
    token: created.token,
    revision: created.revision,
    command: { type: "move", x: 1, y: 2, targetX: 2, targetY: 2 },
  });
  assert.equal(stale.error, "revision_conflict");
  let state = joined;
  state = await api.call({
    action: "command",
    token: created.token,
    revision: state.revision,
    command: { type: "move", x: 1, y: 2, targetX: 2, targetY: 2 },
  });
  assert.equal(state.state.turn, 1);
  state = await api.call({
    action: "world",
    token: created.token,
    revision: state.revision,
    command: { type: "trade_offer", amount: 3 },
  });
  const accepted = await api.call({
    action: "world",
    token: joined.token,
    revision: state.revision,
    command: { type: "trade_accept" },
  });
  assert.deepEqual(accepted.state.world.balances, [10, 10]);
  const confirm = await api.call({
    action: "world",
    token: created.token,
    revision: accepted.revision,
    command: { type: "trade_confirm" },
  });
  assert.deepEqual(confirm.state.world.balances, [7, 13]);
  await api.stop();
  server = null;
  api = await run();
  const persisted = await api.call({ action: "poll", token: created.token });
  assert.deepEqual(persisted.state.world.balances, [7, 13]);
  assert.equal(persisted.state.pieces[0].x, 2);
  const vote = await api.call({
    action: "command",
    token: created.token,
    revision: persisted.revision,
    command: { type: "reset_match" },
  });
  assert.equal(vote.state.resetOfferBy, 0);
  const rematch = await api.call({
    action: "command",
    token: joined.token,
    revision: vote.revision,
    command: { type: "reset_match" },
  });
  assert.equal(rematch.state.status, "active");
  assert.equal(rematch.state.matchId, 2);
  assert.deepEqual(rematch.state.world.balances, [7, 13]);
  let duel = rematch;
  const match = async (type, x, y, targetX, targetY) => {
    const a = duel.state.turn ? joined : created;
    duel = await api.call({
      action: "command",
      token: a.token,
      revision: duel.revision,
      command: { type, x, y, targetX, targetY },
    });
    assert.ok(duel.ok, duel.error);
  };
  for (const [x, y, tx, ty] of [
    [1, 2, 2, 2],
    [5, 2, 4, 2],
    [2, 2, 3, 2],
    [5, 4, 6, 4],
    [3, 2, 4, 2],
    [6, 4, 5, 4],
    [3, 2, 4, 2],
    [5, 4, 5, 3],
    [3, 2, 4, 2],
    [5, 3, 4, 3],
    [4, 2, 4, 3],
    [4, 3, 4, 2],
    [4, 2, 4, 3],
  ]) {
    const attack = duel.state.pieces.some((p) => p.x === tx && p.y === ty);
    await match(attack ? "attack" : "move", x, y, tx, ty);
  }
  assert.equal(duel.state.winner, 0);
  const coop = await api.call({ action: "create", mode: "coop" });
  const cojoin = await api.call({
    action: "join",
    invitation: coop.invitation,
  });
  assert.equal(cojoin.state.pieces.filter((p) => p.seat < 2).length, 4);
  assert.equal(cojoin.state.pieces.find((p) => p.seat === 2).hp, 4);

  let treasury = await api.call({
    action: "world",
    token: coop.token,
    revision: cojoin.revision,
    command: { type: "build", site: 0 },
    requestId: "quay-1",
  });
  const same = await api.call({
    action: "world",
    token: coop.token,
    revision: cojoin.revision,
    command: { type: "build", site: 0 },
    requestId: "quay-1",
  });
  assert.equal(same.acceptedRevision, treasury.revision);
  assert.deepEqual(same.state.world.balances, [8, 10]);
  now += 2 * 86400000;
  treasury = await api.call({ action: "poll", token: cojoin.token });
  assert.deepEqual(treasury.state.world.balances, [10, 12]);
  assert.equal(treasury.state.turn, 0);
  const close = await api.call({
    action: "moderate",
    token: coop.token,
    revision: treasury.revision,
    command: { type: "close_room" },
  });
  assert.equal(close.state.status, "active");
  const kept = await api.call({
    action: "moderate",
    token: cojoin.token,
    revision: close.revision,
    command: { type: "keep_room" },
  });
  assert.equal(kept.state.closeBy, null);
  const pair = await api.call({ action: "create", mode: "campaign" });
  const partner = await api.call({
    action: "join",
    invitation: pair.invitation,
  });
  const command = {
    action: "command",
    token: pair.token,
    revision: partner.revision,
    command: { type: "move", tile: 184 },
  };
  assert.equal(
    (await api.call({ ...command, token: partner.token })).error,
    "not_your_turn",
  );
  const writes = await Promise.all([api.call(command), api.call(command)]);
  assert.equal(writes.filter((r) => r.ok).length, 1);
  let result = writes.find((r) => r.ok);
  assert.equal(result.state.campaign.b.hero, 184);
  const act = async (type, tile) => {
    result = await api.call({
      action: "command",
      token: result.state.turn ? partner.token : pair.token,
      revision: result.revision,
      command: { type, tile },
    });
    assert.ok(result.ok, result.error);
  };
  await act("wait");
  await act("move", 203);
  await act("use", 185);
  assert.equal(result.state.campaign.b.open, true);
  const publish = {
    action: "pack",
    base: 0,
    token: pair.token,
    project: campaign,
  };
  assert.equal((await api.call(publish)).version, 1);
  const conflict = await api.call({
    ...publish,
    token: partner.token,
    project: { ...campaign, title: "New title" },
  });
  assert.equal(conflict.error, "edit_conflict");
  assert.equal(conflict.project.title, campaign.title);
  const second = await api.call({
    ...publish,
    token: partner.token,
    base: 1,
    project: { ...campaign, title: "Version two" },
  });
  assert.equal(second.version, 2);
  await api.stop();
  server = null;
  await backup(dir, path.join(dir, "recovery.copy"));
  const dest = path.join(dir, "recovered");
  await restore(path.join(dir, "recovery.copy"), dest);
  await assert.rejects(restore(path.join(dir, "recovery.copy"), dest));
  api = await run(dest);
  const resumed = await api.call({ action: "poll", token: partner.token });
  assert.equal(resumed.state.campaign.b.open, true);
  assert.equal(resumed.state.campaign.b.ap, result.state.campaign.b.ap);
  assert.equal(resumed.state.history.length, 4);
  assert.equal(
    (await api.call({ action: "pull", token: pair.token })).project.title,
    "Version two",
  );
  console.log(
    "River checks passed including campaign handoff, simultaneous commands, restored flood, project conflicts and backup recovery",
  );
} finally {
  if (server) await new Promise((resolve) => server.close(resolve));
  await rm(dir, { recursive: true, force: true });
}
