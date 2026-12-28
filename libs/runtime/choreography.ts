import { guildFrame, kitFor } from "./guild-art";
import type Phaser from "phaser";

// Milliseconds from the start of a single action. Audio uses the same contact points.
export const timing = {
  step: 150,
  release: 150,
  slash: 210,
  shot: 300,
  enemyMove: 220,
  enemyRelease: 365,
  enemyStrike: 435,
  enemyShot: 515,
  counter: 595,
  turn: 910,
  action: 710,
};
export const impact = (guard: boolean, actor?: string) =>
  actor
    ? actor === "Archer"
      ? timing.enemyShot
      : timing.enemyStrike
    : guard
      ? timing.slash
      : timing.shot;

const first: Record<string, number> = {
  scout: 0,
  guard: 16,
  enemy: 4,
  archer: 20,
  sentry: 32,
  apprentice: 48,
  machinist: 36,
  family: 52,
};
const offset = {
  left: 0,
  right: 1,
  wind: 2,
  release: 3,
  skill: 8,
  hurt: 9,
  down: 10,
  win: 11,
};
type Pose = keyof typeof offset | "idle";
type Image = Phaser.GameObjects.Image;

export function stage(
  scene: Phaser.Scene,
  art: Image,
  kind: string,
  cell: number,
) {
  const idle = art.frame.name,
    ax = art.originX,
    ay = art.originY;
  function show(pose: Pose) {
    const guild = guildFrame(kind, pose);
    if (guild >= 0) {
      art
        .setTexture("guild", guild)
        .setOrigin(ax, ay)
        .setDisplaySize(cell * 0.82, cell * 0.82);
      return;
    }
    if (pose === "idle" || first[kind] === undefined) {
      art
        .setTexture("sized-party", idle)
        .setOrigin(ax, ay)
        .setDisplaySize(cell * 0.82, cell * 0.82);
      return;
    }
    const frame = first[kind] + offset[pose];
    // The attacking hand extends beyond the feet, especially on the sword frames.
    const x =
      pose === "release" && kind !== "archer"
        ? 0.39
        : pose === "wind"
          ? 0.46
          : 0.5;
    const side =
      cell * (kind === "archer" || kind === "apprentice" ? 0.94 : 0.89);
    art.setTexture("poses", frame).setOrigin(x, 0.9).setDisplaySize(side, side);
  }
  // Scene redraw cancels these tweens along with movement. No wall-clock callbacks
  // can mutate a sprite after a resize, skip, or change of mission.
  function at(ms: number, pose: Pose) {
    if (ms === 0) show(pose);
    else
      scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration: 1,
        delay: ms,
        onComplete: () => show(pose),
      });
  }
  return {
    at,
    walk(duration: number, rest = true) {
      const steps = Math.max(2, Math.round(duration / 90));
      for (let i = 0; i < steps; i++)
        at((i * duration) / steps, i % 2 ? "right" : "left");
      if (rest) at(duration, "idle");
    },
    attack(release: number) {
      at(Math.max(0, release - 140), "wind");
      at(release, "release");
      at(release + 205, "idle");
    },
    react(ms: number, down: boolean) {
      at(ms, "hurt");
      at(ms + 125, down ? "down" : "idle");
    },
    cast() {
      at(0, "skill");
      at(460, "idle");
    },
  };
}

export function accent(scene: Phaser.Scene, delay: number) {
  const camera = scene.cameras.main;
  scene.tweens.addCounter({
    from: 1,
    to: 1.032,
    delay,
    duration: 78,
    yoyo: true,
    ease: "Sine.easeOut",
    onUpdate: (t) => camera.setZoom(t.getValue() ?? 1),
    onComplete: () => camera.setZoom(1),
  });
}

type Point = { x: number; y: number };
// All paths arrive on the same audio/HP contact beat, regardless of distance.
export function launch(
  scene: Phaser.Scene,
  kind: string,
  cell: number,
  from: Point,
  to: Point,
) {
  const kit = kitFor(kind);
  const color =
    kit?.color ??
    (kind === "machinist"
      ? 0xffaa56
      : kind === "apprentice"
        ? 0xff83bc
        : 0xffe9a4);
  const lob = kit?.weapon === "bomb" || kit?.weapon === "flask";
  const dx = to.x - from.x,
    dy = to.y - from.y + cell * 0.05;
  const bolt = scene.add.graphics().setAlpha(0);
  bolt.fillStyle(color);
  if (lob) {
    bolt
      .fillCircle(0, 0, cell * 0.13)
      .fillStyle(kind === "bram" ? 0x412952 : 0x2c9169)
      .fillCircle(0, 0, cell * 0.095);
    bolt
      .fillStyle(0xfff1ae)
      .fillCircle(-cell * 0.035, -cell * 0.035, cell * 0.036)
      .fillRect(-cell * 0.035, -cell * 0.18, cell * 0.07, cell * 0.08);
  } else if (kind === "artificer") {
    bolt
      .lineStyle(cell * 0.065, color, 0.7)
      .beginPath()
      .moveTo(-cell * 0.55, 0)
      .lineTo(-cell * 0.3, -cell * 0.09)
      .lineTo(-cell * 0.2, cell * 0.07)
      .lineTo(0, 0)
      .strokePath();
    bolt.fillStyle(0xfaffff).fillCircle(0, 0, cell * 0.07);
  } else if (kind === "vanguard") {
    bolt
      .lineStyle(cell * 0.07, color)
      .beginPath()
      .arc(-cell * 0.3, 0, cell * 0.34, -1.1, 1.1)
      .strokePath();
  } else {
    const length = kind === "fen" ? 0.72 : kind === "engineer" ? 0.16 : 0.28;
    bolt.fillRect(-cell * length, -1, cell * length, 2);
    bolt.fillTriangle(0, -cell * 0.055, cell * 0.12, 0, 0, cell * 0.055);
    if (["engineer", "machinist", "apprentice"].includes(kind))
      bolt.fillCircle(0, 0, cell * 0.075);
    if (kind === "warden")
      bolt
        .fillStyle(0xffffff)
        .fillRect(-cell * 0.17, -cell * 0.09, cell * 0.04, cell * 0.18);
  }
  scene.tweens.addCounter({
    from: 0,
    to: 1,
    delay: timing.release,
    duration: timing.shot - timing.release,
    onUpdate: (t) => {
      const f = t.getValue() ?? 0;
      bolt
        .setAlpha(1)
        .setPosition(
          from.x + dx * f,
          from.y - cell * 0.4 + dy * f - (lob ? cell * 2.6 * f * (1 - f) : 0),
        )
        .setRotation(lob ? f * 5 : Math.atan2(dy, dx));
    },
    onComplete: () => bolt.destroy(),
  });
}
