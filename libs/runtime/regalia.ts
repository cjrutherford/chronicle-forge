import type Phaser from "phaser";
import type { Member } from "../engine/company";
import type { Outfit } from "../engine/disciplines";

// Draw accessories on the figure container so they turn and walk with the actor.
export function regalia(
  g: Phaser.GameObjects.Graphics,
  id: Member,
  kit: Outfit | undefined,
  s: number,
) {
  const ink = 0x14243c;
  const line = (
    a: number,
    b: number,
    c: number,
    d: number,
    color: number,
    width = 0.035,
  ) =>
    g
      .lineStyle(Math.max(1, s * width), color)
      .lineBetween(s * a, s * b, s * c, s * d);
  const gem = (x: number, y: number, r: number, color: number) =>
    g.fillStyle(color).fillCircle(x * s, y * s, s * r);
  if (id === "guard" || id === "fen") {
    for (const direction of [-1, 1]) {
      const x = direction * 0.15;
      g.fillStyle(id === "fen" ? 0xf09f55 : 0xb4cee2).fillTriangle(
        s * x,
        -s * 0.55,
        s * x * 1.64,
        -s * 0.71,
        s * x * 0.52,
        -s * 0.59,
      );
    }
  } else if (id === "medic" || id === "tess") {
    for (const side of [-1, 1])
      g.fillStyle(id === "tess" ? 0xeea364 : 0xf7c9a7).fillTriangle(
        side * s * 0.13,
        -s * 0.5,
        side * s * 0.29,
        -s * (id === "tess" ? 0.73 : 0.58),
        side * s * 0.18,
        -s * 0.44,
      );
  } else if (id === "bram") {
    gem(0, -0.51, 0.085, ink);
    gem(0, -0.51, 0.052, 0xffc85c);
  } else if (id === "gunner" || id === "orla") {
    for (const x of [-0.08, 0, 0.08])
      line(
        x,
        -0.57,
        x + 0.06,
        -0.68 - Math.abs(x),
        id === "gunner" ? 0xa6dc68 : 0x91fff5,
      );
  }
  if (kit?.armor === 0) {
    g.fillStyle(0x93512b).fillRoundedRect(
      -s * 0.13,
      -s * 0.39,
      s * 0.26,
      s * 0.18,
      s * 0.04,
    );
    line(-0.1, -0.36, 0.1, -0.36, 0xffda8a);
    gem(0, -0.28, 0.033, 0xffefbf);
  } else if (kit?.armor === 1) {
    g.fillStyle(0x287877).fillTriangle(
      -s * 0.12,
      -s * 0.43,
      -s * 0.29,
      -s * 0.1,
      s * 0.015,
      -s * 0.18,
    );
    line(-0.12, -0.41, -0.27, -0.11, 0x8ad5a2);
  }
  if (kit?.weapon === 0) {
    line(0.18, -0.16, 0.36, -0.55, ink, 0.092);
    line(0.18, -0.2, 0.36, -0.55, 0xd8f5ff, 0.055);
    line(0.36, -0.55, 0.28, -0.5, 0xd8f5ff, 0.05);
    line(0.12, -0.29, 0.27, -0.24, 0xffca64);
  } else if (kit?.weapon === 1) {
    line(0.24, -0.61, 0.24, -0.08, 0xfcf5cc, 0.012);
    for (const sign of [-1, 1])
      line(0.24, -0.345 + sign * 0.265, 0.38, -0.345, 0xf9b365, 0.044);
  }
}
export function burst(
  scene: Phaser.Scene,
  x: number,
  y: number,
  s: number,
  element: string,
  delay: number,
) {
  const color =
    element === "fire" ? 0xff953d : element === "storm" ? 0xca9dff : 0x99f4ff;
  const ring = scene.add
    .ellipse(x, y, s * 0.52, s * 0.24)
    .setStrokeStyle(2, color)
    .setAlpha(0);
  scene.tweens.add({
    targets: ring,
    delay,
    alpha: { from: 1, to: 0 },
    scale: 2.8,
    duration: 350,
    ease: "Cubic.easeOut",
  });
  for (let i = -2; i <= 2; i++) {
    const shard = scene.add
      .graphics()
      .setPosition(x + i * s * 0.17, y)
      .setAlpha(0);
    if (element === "storm") {
      shard
        .lineStyle(s * 0.044, color)
        .beginPath()
        .moveTo(0, -s * 1.45)
        .lineTo(-s * 0.12, -s * 0.66)
        .lineTo(s * 0.08, -s * 0.77)
        .lineTo(0, 0)
        .strokePath();
    } else {
      shard
        .fillStyle(color, 0.85)
        .fillTriangle(
          -s * 0.11,
          0,
          s * 0.09,
          0,
          i * s * 0.07,
          -s * (1 - Math.abs(i) * 0.19),
        );
      shard
        .fillStyle(0xffffff, 0.68)
        .fillTriangle(-s * 0.055, 0, s * 0.04, 0, i * s * 0.025, -s * 0.43);
    }
    scene.tweens.add({
      targets: shard,
      alpha: { from: 1, to: 0 },
      scaleY: { from: 0.24, to: 1.15 },
      y: y - (element === "fire" ? s * 0.48 : 0),
      delay: delay + Math.abs(i) * 36,
      duration: 290,
      ease: "Quad.easeOut",
    });
  }
}
