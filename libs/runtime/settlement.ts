import type Phaser from "phaser";
import { neighbors } from "../project";
import { streets, pending, type Site } from "../engine/district";

export interface Settlement {
  sites: Site[];
  plots: number[];
  paths: number[];
  council: string;
  visitors?: number[];
  speaking?: number;
  crane?: number;
}
type Point = (i: number) => { x: number; y: number };

export function drawSettlement(
  scene: Phaser.Scene,
  tiles: string[],
  town: Settlement | undefined,
  point: Point,
  cell: number,
  reduced: boolean,
) {
  const roads = town ? streets(tiles, town.plots, town.paths) : [];
  const paving = scene.add.graphics();
  // Join half-segments across tile edges, leaving the bridge planks visible.
  for (const i of roads) {
    if (tiles[i] === "bridge") continue;
    const p = point(i);
    for (const [width, color] of [
      [0.22, 0x685a49],
      [0.18, 0xc49c69],
      [0.125, 0xe3be83],
    ]) {
      paving.lineStyle(cell * width, color);
      paving.fillStyle(color);
      paving.fillCircle(p.x, p.y, (cell * width) / 2);
      for (const j of neighbors(i).filter((j) => roads.includes(j))) {
        const q = point(j);
        paving.lineBetween(p.x, p.y, (p.x + q.x) / 2, (p.y + q.y) / 2);
      }
    }
    paving.fillStyle(0x967754, 0.72);
    for (let k = 0; k < 4; k++)
      paving.fillRect(
        p.x + cell * ((k % 2) * 0.08 - 0.06),
        p.y + cell * (Math.floor(k / 2) * 0.06 - 0.04),
        cell * 0.045,
        cell * 0.022,
      );
  }
  const buildings: Record<string, number> = {
    hall: 0,
    shop: 1,
    house: 2,
    construction: 6,
    supplies: 7,
  };
  const facades: { tile: number; sprite: Phaser.GameObjects.Image }[] = [];
  const active = town?.sites.find(pending);
  tiles.forEach((tile, i) => {
    if (buildings[tile] === undefined) return;
    const site = town?.sites.find((s) => s.tile === i);
    let frame = buildings[tile];
    if (town?.council === "mill" && i === 19) frame = 3;
    if (town?.council === "homes" && i === 54) frame = 8;
    if (site?.upgraded) frame += 3;
    const { x, y } = point(i);
    const size = cell * (tile === "hall" ? 1.06 : site?.upgraded ? 0.95 : 0.85);
    scene.add
      .ellipse(x, y, cell * 0.86, cell * 0.36, 0x15242b, 0.45)
      .setDepth(y);
    const house = scene.add
      .image(x, y + cell * 0.15, "riverward", frame)
      .setDisplaySize(size, size)
      .setOrigin(0.5, 1)
      .setDepth(y + 0.1);
    if (site || (town?.visitors && tile === "hall"))
      facades.push({ tile: i, sprite: house });
    if (site?.upgrading) {
      const works = scene.add
        .image(
          x + cell * 0.22,
          y + cell * 0.11,
          "riverward",
          site === active ? 6 : 7,
        )
        .setOrigin(0.5, 1)
        .setDisplaySize(cell * 0.43, cell * 0.43)
        .setDepth(y + 0.2);
      facades.push({ tile: i, sprite: works });
    }
    if (!town || reduced || ![1, 4].includes(frame)) return;
    for (let n = 0; n < 3; n++) {
      const puff = scene.add
        .circle(
          x + size * (frame === 4 ? 0.19 : 0.16),
          y - size * 0.66,
          cell * 0.033,
          0xf0dab2,
        )
        .setDepth(y + 0.3)
        .setAlpha(0);
      scene.tweens.add({
        targets: puff,
        x: puff.x + cell * 0.16,
        y: puff.y - cell * 0.38,
        scale: 2,
        alpha: { from: 0.46, to: 0 },
        delay: n * 570,
        duration: 1710,
        repeat: -1,
      });
    }
  });
  if (!town) return;
  if (town.crane) stormCrane(scene, point(town.crane), cell, reduced);
  const clear = roads.filter(
    (i) =>
      !town.plots.includes(i) &&
      !town.visitors?.includes(i) &&
      ![34, 35].includes(i) &&
      ["low", "bridge"].includes(tiles[i]),
  );
  const used = new Set<number>();
  for (const i of clear) {
    if (used.has(i)) continue;
    const j = neighbors(i).find((n) => clear.includes(n) && !used.has(n));
    if (j === undefined) continue;
    used.add(i);
    used.add(j);
    const from = point(i),
      to = point(j);
    const person = scene.add
      .image(from.x, from.y, "poses", 52)
      .setOrigin(0.5, 0.92)
      .setDisplaySize(cell * 0.38, cell * 0.38)
      .setDepth(from.y + 0.5)
      .setFlipX(to.x < from.x);
    if (!reduced)
      scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration: 1250,
        delay: (170 * i) % 620,
        yoyo: true,
        hold: 840,
        repeatDelay: 1100,
        repeat: -1,
        onUpdate: (t) => {
          const f = t.getValue() ?? 0;
          const x = from.x + (to.x - from.x) * f,
            y = from.y + (to.y - from.y) * f;
          if (x !== person.x) person.setFlipX(x < person.x);
          person
            .setPosition(x, y)
            .setDepth(y + 0.5)
            .setFrame(52 + (Math.floor(f * 8) % 2));
        },
      });
    if (used.size >= 4) break;
  }

  const speakers = town.visitors?.map((tile, n) => {
    const { x, y } = point(tile);
    const selected = tile === town.speaking;
    const scale = Math.max(28, cell * 0.62);
    const ring = scene.add
      .ellipse(x, y, scale * 0.73, scale * 0.28, 0x18252b, 0.65)
      .setStrokeStyle(1.5, selected ? 0xffd572 : 0x95eed6)
      .setDepth(y + 0.6);
    const person = scene.add
      .image(x, y, "neighbors", n)
      .setOrigin(0.5, 0.93)
      .setDisplaySize(scale, scale)
      .setDepth(y + 0.7)
      .setFlipX(n === 1);
    const label = scene.add
      .text(x, y - scale * 0.91, "•••", {
        fontFamily: "system-ui",
        fontStyle: "bold",
        fontSize: Math.max(11, cell * 0.14) + "px",
        color: "#10252a",
        backgroundColor: selected ? "#ffda88" : "#adeadb",
        padding: { x: 4, y: 0 },
      })
      .setOrigin(0.5, 1)
      .setDepth(y + 0.8);
    if (!reduced)
      scene.tweens.add({
        targets: person,
        scaleY: person.scaleY * 1.04,
        duration: 720 + n * 120,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    return {
      tile,
      rect: person.getBounds(),
      caption: label.getBounds(),
      feet: ring.getBounds(),
    };
  });
  // Match draw order, letting clicks through transparent roof corners.
  const targets = facades
    .sort((a, b) => b.sprite.depth - a.sprite.depth)
    .map(({ tile, sprite }) => ({
      tile,
      box: sprite.getBounds(),
      frame: sprite.frame,
    }));
  return (x: number, y: number) => {
    for (const speaker of speakers ?? []) {
      if (
        speaker.rect.contains(x, y) ||
        speaker.caption.contains(x, y) ||
        speaker.feet.contains(x, y)
      )
        return speaker.tile;
    }
    for (const { tile, box, frame } of targets) {
      if (!box.contains(x, y)) continue;
      const px = Math.floor(((x - box.x) * frame.width) / box.width);
      const py = Math.floor(((y - box.y) * frame.height) / box.height);
      if (
        (scene.textures.getPixelAlpha(px, py, "riverward", frame.name) ?? 0) >
        48
      )
        return tile;
    }
    return -1;
  };
}
// Riverward's wharf sits on the water immediately downstream of the bridge.
function stormCrane(
  scene: Phaser.Scene,
  p: { x: number; y: number },
  cell: number,
  reduced: boolean,
) {
  const frame = scene.add
    .graphics()
    .setPosition(p.x, p.y)
    .setScale(cell / 100)
    .setDepth(p.y + 1);
  frame.fillStyle(0x173941, 0.64).fillEllipse(0, 10, 96, 37);
  frame.fillStyle(0x563528).fillRect(-41, -13, 78, 28);
  for (let i = 0; i < 6; i++) {
    frame
      .fillStyle(i % 2 ? 0xc59156 : 0xe2b373)
      .fillRect(-40 + 13 * i, -16, 12, 26);
  }
  for (const x of [-37, 32])
    frame
      .fillStyle(0x523a31)
      .fillRect(x, 4, 7, 15)
      .fillStyle(0xf2c587)
      .fillCircle(x + 3, 4, 4);
  for (const [x1, y1, x2, y2] of [
    [-29, 0, -19, -70],
    [-9, 0, -19, -70],
    [-35, -41, 36, -71],
    [-19, -19, 15, -61],
  ]) {
    frame.lineStyle(9, 0x372d32).lineBetween(x1, y1, x2, y2);
    frame.lineStyle(5, 0xb27645).lineBetween(x1, y1, x2, y2);
    frame.lineStyle(1.6, 0xffdb83).lineBetween(x1, y1 - 2, x2, y2 - 2);
  }
  frame
    .lineStyle(2, 0x292636)
    .lineBetween(-35, -41, -19, -83)
    .lineBetween(-19, -83, 36, -71)
    .lineBetween(34, -70, 34, -22);
  frame.fillStyle(0xe35b42).fillTriangle(-19, -84, -19, -71, -40, -80);
  frame
    .fillStyle(0xf1b647)
    .fillCircle(34, -70, 5)
    .fillCircle(-19, -48, 9)
    .fillStyle(0x513933)
    .fillCircle(-19, -48, 4);
  const crate = scene.add
    .graphics()
    .setPosition(p.x, p.y)
    .setScale(cell / 100)
    .setDepth(p.y + 2);
  crate
    .lineStyle(2, 0x332a31)
    .lineBetween(34, -32, 25, -19)
    .lineBetween(34, -32, 44, -19);
  crate
    .fillStyle(0x315369)
    .fillRect(22, -19, 24, 17)
    .fillStyle(0x9ee4e1)
    .fillRect(24, -17, 20, 10);
  crate
    .lineStyle(3, 0xf7bd67)
    .strokeRect(22, -19, 24, 17)
    .lineBetween(34, -19, 34, -2);
  if (!reduced)
    scene.tweens.add({
      targets: crate,
      y: p.y - cell * 0.12,
      duration: 1800,
      ease: "Sine.easeInOut",
      yoyo: true,
      repeat: -1,
    });
}
