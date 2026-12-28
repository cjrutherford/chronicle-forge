import { burst, regalia } from "./regalia";
import { members, type Member } from "../engine/company";
function allyId(id?: string): id is Member {
  return !!id && Object.hasOwn(members, id);
}
import { livery } from "../engine/disciplines";
import { arts } from "../engine/arts";
import { spell } from "../engine/squad";
import { guildFrame, guildPoses, kits, kitFor, paintGuild } from "./guild-art";
declare const GUILD_SHEET: string;
const guildSize = 128;
import { projection, Viewport } from "./viewport";
import { drawSettlement, type Settlement } from "./settlement";
declare const NEIGHBOR_SHEET: string;
declare const SETTLEMENT_SHEET: string;
import { stage, timing, impact, accent, launch } from "./choreography";
import type { EnemyAction } from "../engine/squad";
declare const POSE_SHEET: string;
import { terrain } from "./terrain";
import { landscape } from "./landscape";
import {
  companions,
  sameEnemy,
  opponents,
  allies,
  maxHP,
  type Opponent,
  type Squad as Battle,
  type Mode,
} from "../engine/squad";
import Phaser from "phaser";

export interface BoardView {
  width?: number;
  height?: number;
  follow?: number;
  settlement?: Settlement;
  secondBeacon?: number;
  entries?: import("../project").Patrol[];
  battle?: {
    outfits?: import("../engine/disciplines").Outfits;
    mode: Mode;
    guard: boolean;
    enemies: Opponent[];
    burning?: number[];
    frozen?: number[];
    captain?: number;
    captainHP?: number;
    watch?: number[];
    pins?: number[];
    acting?: string;
    action?: EnemyAction;
    performed?: Mode;
    outcome?: string;
    braced: boolean;
    otherHP: number;
    path: number[];
    motion: number[];
    last?: Battle;
    hp: number;

    gate: number;
    beacon?: boolean;
    exit: number;
  };
  tiles: string[];
  theme: number;
  selected: number;
  reachable: number[];
  plots?: number[];
  units: {
    i: number;
    id?: string;
    kind: string;
    active: boolean;
    hp?: number;
    facing?: number;
  }[];
}

declare const UNIT_SHEET: string;

export function mountBoard(
  host: HTMLElement,
  select: (i: number) => void,
  hover?: (i: number) => void,
) {
  let locate = (i: number) => {};
  let reveal = (i: number) => {};
  let latest: BoardView = {
    tiles: Array(64).fill("low"),
    theme: 0,
    selected: -1,
    reachable: [],
    units: [],
  };
  let redraw = () => {};
  new Phaser.Game({
    type: Phaser.AUTO,
    input: { touch: true },
    parent: host,
    backgroundColor: "#18272a",
    scale: { mode: Phaser.Scale.RESIZE, width: 900, height: 620 },
    render: { antialias: false, pixelArt: true },
    scene: {
      preload(this: Phaser.Scene) {
        this.load.spritesheet("neighbors", NEIGHBOR_SHEET, {
          frameWidth: 192,
          frameHeight: 192,
        });
        this.load.spritesheet("riverward", SETTLEMENT_SHEET, {
          frameWidth: 240,
          frameHeight: 240,
        });
        this.load.spritesheet("poses", POSE_SHEET, {
          frameWidth: 128,
          frameHeight: 128,
        });
        this.load.image("guild-source", GUILD_SHEET);
        this.load.spritesheet("party", UNIT_SHEET, {
          frameWidth: 192,
          frameHeight: 192,
        });
      },
      create(this: Phaser.Scene) {
        this.textures
          .get("neighbors")
          .setFilter(Phaser.Textures.FilterMode.LINEAR);
        this.textures
          .get("riverward")
          .setFilter(Phaser.Textures.FilterMode.LINEAR);
        this.textures.get("poses").setFilter(Phaser.Textures.FilterMode.LINEAR);
        const width = kits.length * guildSize;
        const sheet = this.textures.createCanvas(
          "guild",
          width,
          guildPoses.length * guildSize,
        )!;
        paintGuild(
          sheet.context,
          this.textures
            .get("guild-source")
            .getSourceImage() as HTMLImageElement,
          guildSize,
        );
        for (let i = 0; i < kits.length * guildPoses.length; i++)
          sheet.add(
            i,
            0,
            (i % kits.length) * guildSize,
            Math.floor(i / kits.length) * guildSize,
            guildSize,
            guildSize,
          );
        sheet.refresh();
        sheet.setFilter(Phaser.Textures.FilterMode.LINEAR);
        this.registry.set(
          "guild-mask",
          sheet.context.getImageData(0, 0, width, guildSize).data,
        );
        const nav = new Viewport();
        const camera = this.cameras.main;
        const bar = document.createElement("div");
        bar.className = "map-nav";
        bar.setAttribute("role", "group");
        bar.setAttribute("aria-label", "Map camera");
        if (host.closest("forge-app")) host.before(bar);
        else
          (host.parentElement?.querySelector(".field-guide") ?? host).append(
            bar,
          );
        let pick = (x: number, y: number) => -1;
        let pan = (dx: number, dy: number) => {};
        let minimum = 1;
        let large = false;
        const focusTile = () =>
          latest.follow ??
          latest.units.find((u) => u.active)?.i ??
          latest.selected;
        const zoom = (action: string) => {
          if (!large) return;
          if (action === "Fit") nav.zoom = 0;
          else if (action === "Focus") nav.zoom = 1;
          else {
            const next =
              (nav.zoom || minimum) * (action === "+" ? 1.3 : 1 / 1.3);
            nav.zoom = next <= minimum ? 0 : Math.min(2.5, next);
          }
          redraw();
          if (action === "Focus") reveal(focusTile());
        };
        for (const [caption, title] of [
          ["−", "Zoom out"],
          ["+", "Zoom in"],
          ["Fit", "Show entire map"],
          ["Focus", "Center on active unit"],
        ]) {
          const button = document.createElement("button");
          button.type = "button";
          button.textContent = caption;
          button.title = title;
          button.setAttribute("aria-label", title);
          button.onclick = () => zoom(caption);
          bar.append(button);
        }
        redraw = () => {
          const { width: cols = 8, height: rows = 8 } = latest;
          large = cols > 8 || rows > 8;
          bar.hidden = !large;
          const w = this.scale.width,
            h = this.scale.height;
          if (!w || !h) return;
          const follow = latest.follow ?? -1;
          const track = nav.update(cols, rows, !!latest.battle, follow);
          const geo = projection(
            w,
            h,
            cols,
            rows,
            !!latest.battle,
            large ? nav.zoom : 1,
          );
          const { cell, center, rise } = geo;
          minimum = geo.minimum;
          const scroll = () => {
            const sx = nav.x * cell,
              sy = nav.y * cell;
            camera.setScroll(sx, sy);
            if (latest.battle) {
              const i = Math.max(0, latest.selected);
              const c = center(i);
              const y =
                c.y -
                sy -
                (["high", "lift"].includes(latest.tiles[i]) ? cell * 0.13 : 0);
              host.style.setProperty("--aim-x", c.x - sx + "px");
              host.style.setProperty(
                "--aim-y",
                (y + cell * 0.48 + 57 < h ? y + cell * 0.48 : y - cell - 54) +
                  "px",
              );
            }
          };
          pan = (dx, dy) => {
            if (!large || !nav.zoom) return;
            nav.move(nav.x + dx / cell, nav.y + dy / cell, cols, rows, rise);
            scroll();
          };
          reveal = (i) => {
            if (i < 0 || !large || !nav.zoom) return;
            const p = center(i);
            nav.move(
              (p.x - w / 2) / cell,
              (p.y - h * 0.48) / cell,
              cols,
              rows,
              rise,
            );
            scroll();
          };
          if (!nav.zoom || !large) nav.x = nav.y = 0;
          if (track) reveal(follow);
          scroll();
          pick = draw(this, latest, geo);
        };
        locate = (i) => {
          if (large && !nav.zoom) zoom("Focus");
          reveal(i);
        };
        const tile = (p: Phaser.Input.Pointer) =>
          pick(p.x + camera.scrollX, p.y + camera.scrollY);
        let down: { x: number; y: number; drag: boolean } | undefined;
        this.input.on("pointerdown", (p: Phaser.Input.Pointer) => {
          down = { x: p.x, y: p.y, drag: false };
        });
        this.input.on("pointerupoutside", () => {
          down = undefined;
        });
        this.input.on("pointerup", (p: Phaser.Input.Pointer) => {
          host.style.cursor = large ? "grab" : "default";
          const tap = down && !down.drag;
          down = undefined;
          if (!tap || p.button === 2) return;
          const i = tile(p);
          if (i >= 0) select(i);
        });
        this.input.on("pointermove", (p: Phaser.Input.Pointer) => {
          if (large && down && p.isDown) {
            const dx = down.x - p.x,
              dy = down.y - p.y;
            if (!down.drag && Math.hypot(dx, dy) < 7) return;
            down = { x: p.x, y: p.y, drag: true };
            host.style.cursor = "grabbing";
            pan(dx, dy);
            return;
          }
          if (p.wasTouch) return;
          const i = tile(p);
          host.style.cursor = i >= 0 ? "pointer" : large ? "grab" : "default";
          if (i >= 0) hover?.(i);
        });
        const wheel = (e: WheelEvent) => {
          if (!large || !e.deltaY || e.ctrlKey) return;
          e.preventDefault();
          zoom(e.deltaY < 0 ? "+" : "−");
        };
        this.game.canvas.addEventListener("wheel", wheel, { passive: false });
        this.events.once("shutdown", () => {
          bar.remove();
          this.game.canvas.removeEventListener("wheel", wheel);
        });
        this.scale.on("resize", redraw);
        const observer = new ResizeObserver(() => {
          if (
            host.clientWidth &&
            host.clientHeight &&
            (this.scale.width !== host.clientWidth ||
              this.scale.height !== host.clientHeight)
          ) {
            this.scale.getParentBounds();
            this.scale.refresh();
          }
        });
        observer.observe(host);
        this.events.once("shutdown", () => observer.disconnect());
        redraw();
      },
    },
  });
  return Object.assign(
    (view: BoardView) => {
      latest = view;
      redraw();
    },
    { reveal: (i: number) => reveal(i), locate: (i: number) => locate(i) },
  );
}

function draw(
  scene: Phaser.Scene,
  v: BoardView,
  { cell, rise, center }: ReturnType<typeof projection>,
) {
  scene.tweens.killAll();
  scene.cameras.main.setZoom(1);
  for (const object of [...scene.children.list]) object.destroy();
  const w = scene.scale.width,
    h = scene.scale.height;
  landscape(scene, w, h, v.theme);
  const point = (i: number) => {
    const c = center(i);
    return {
      ...c,
      y: c.y - (["high", "lift"].includes(v.tiles[i]) ? cell * 0.13 : 0),
    };
  };
  const battle = v.battle;
  // Downsample once at the actual display size. Nearest-neighbor sampling of
  // the full atlas loses faces and thin weapons on compact boards.
  const size = Math.max(1, Math.round(cell * 0.82));
  const atlas = "sized-party";
  if (scene.registry.get(atlas) !== size) {
    if (scene.textures.exists(atlas)) scene.textures.remove(atlas);
    const sheet = scene.textures.createCanvas(atlas, size * 3, size * 3)!;
    const ctx = sheet.context;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      scene.textures.get("party").getSourceImage() as HTMLImageElement,
      0,
      0,
      3 * size,
      3 * size,
    );
    for (let frame = 0; frame < 9; frame++)
      sheet.add(
        frame,
        0,
        (frame % 3) * size,
        Math.floor(frame / 3) * size,
        size,
        size,
      );
    const pixels = ctx.getImageData(0, 0, size * 3, size * 3).data;
    const mask = new Uint8Array(size * size * 9);
    for (let i = 0; i < mask.length; i++) mask[i] = pixels[4 * i + 3];
    scene.registry.set("party-alpha", mask);
    sheet.refresh();
    scene.registry.set(atlas, size);
  }
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (battle) {
    if (!reduced)
      for (let j = 0; j < 28; j++) {
        const x = w * ((j * 0.618) % 1),
          y = h * (0.64 + 0.36 * ((j * 0.379) % 1));
        if (v.theme === 1 || v.theme === 2) {
          const rain = v.theme === 1;
          const mote = scene.add
            .rectangle(
              x,
              rain ? h * ((j * 0.379) % 1) : y,
              rain ? 1 : 3,
              rain ? 14 : 3,
              rain ? 0xbadeff : 0xffb56b,
              0.48,
            )
            .setRotation(rain ? 0.24 : 0.7)
            .setScrollFactor(0)
            .setDepth(-0.5);
          scene.tweens.add({
            targets: mote,
            x: x + (rain ? -1 : 1) * h * 0.13,
            y: mote.y + h * (rain ? 0.54 : -0.49),
            alpha: 0,
            repeat: -1,
            duration: (rain ? 520 : 1900) + j * 19,
          });
          continue;
        }
        const glint = scene.add
          .rectangle(
            x,
            y,
            cell * (0.14 + (j % 6) * 0.05),
            2,
            v.theme === 2 ? 0xff9356 : 0x8bd3ca,
            0.09,
          )
          .setScrollFactor(0)
          .setDepth(-0.5);
        scene.tweens.add({
          targets: glint,
          x: x + cell * 0.38,
          alpha: 0.44,
          yoyo: true,
          repeat: -1,
          duration: 1120 + j * 73,
        });
      }
  }
  terrain(scene, v.tiles, v.width ?? 8, v.theme, cell, rise, point);
  const pickFacade = battle
    ? undefined
    : drawSettlement(scene, v.tiles, v.settlement, point, cell, reduced);
  const ground = scene.add.graphics();
  const highlight =
    battle?.mode === "shoot"
      ? 0xff725f
      : battle?.mode === "use"
        ? 0xfdd16e
        : 0x70dbff;
  for (let i = 0; i < v.tiles.length; i++) {
    const c = center(i),
      tile = v.tiles[i] ?? "low",
      high = tile === "high" || tile === "lift",
      z = high ? cell * 0.13 : 0;
    const diamond = (y: number) => [
      new Phaser.Math.Vector2(c.x, y - cell * 0.24 * rise - z),
      new Phaser.Math.Vector2(c.x + cell * 0.5, y - z),
      new Phaser.Math.Vector2(c.x, y + cell * 0.24 * rise - z),
      new Phaser.Math.Vector2(c.x - cell * 0.5, y - z),
    ];
    if (tile === "road" || tile === "trade") {
      ground.fillStyle(tile === "trade" ? 0xffdc87 : 0xddd3b7);
      ground.fillPoints(diamond(c.y), true);
      ground.fillStyle(0x825b42);
      ground.fillCircle(c.x, c.y, cell * 0.055);
    }
    if (tile === "camp" || tile === "port") {
      ground.lineStyle(2, 0xffedbb);
      ground.lineBetween(c.x, c.y, c.x, c.y - cell * 0.48);
      ground.fillStyle(tile === "camp" ? 0x82bcf2 : 0xd58a58);
      ground.fillTriangle(
        c.x,
        c.y - cell * 0.48,
        c.x + cell * 0.28,
        c.y - cell * 0.37,
        c.x,
        c.y - cell * 0.26,
      );
    }
    if (v.reachable.includes(i)) {
      ground.fillStyle(
        battle ? highlight : 0x9be3af,
        battle?.mode === "move" ? 0.26 : 0.2,
      );
      ground.fillPoints(diamond(c.y - cell * 0.01), true);
      ground.lineStyle(1.5, battle ? highlight : 0xa9efb6, 0.92);
      ground.strokePoints(diamond(c.y - cell * 0.01), true);
    }
    if (v.selected === i) {
      ground.lineStyle(3, 0xffdf78, 1);
      ground.strokePoints(diamond(c.y - cell * 0.025), true);
    }
  }
  if (battle) {
    if (!reduced) {
      for (let j = 0; j < 18; j++) {
        const x = w * ((j * 0.618 + 0.13) % 1),
          y = h * (0.17 + 0.83 * ((j * 0.33) % 1));
        const mote = scene.add.circle(
          x,
          y,
          1.1 + (j % 2),
          [0xffdf89, 0xffb87e, 0xff692e, 0x8fffd5][v.theme] ?? 0xffdf89,
          0.15,
        );
        scene.tweens.add({
          targets: mote.setScrollFactor(0),
          y: y + cell * (v.theme === 1 ? 0.7 : -0.65),
          x: x + cell * 0.32,
          alpha: 0.78,
          yoyo: true,
          repeat: -1,
          duration: 1600 + j * 110,
        });
      }
      v.tiles.forEach((t, i) => {
        if (t !== "water") return;
        const c = point(i);
        const ripple = scene.add.rectangle(
          c.x - cell * 0.14,
          c.y,
          cell * 0.24,
          1.5,
          0xafffff,
          0.15,
        );
        scene.tweens.add({
          targets: ripple,
          x: c.x + cell * 0.12,
          alpha: 0.85,
          yoyo: true,
          repeat: -1,
          duration: 850 + i * 11,
        });
      });
    }
    const mark = scene.add.graphics();
    for (const n of battle.path.slice(1)) {
      const { x, y } = point(n);
      mark.fillStyle(0xfff5c4);
      mark.fillCircle(x, y, cell * 0.048);
    }
    const destination = battle.path.at(-1);
    if (destination !== undefined) {
      const { x, y } = point(destination);
      mark.lineStyle(Math.max(2, cell * 0.035), 0xfff5c4, 0.95);
      mark.strokeCircle(x, y, cell * 0.16);
      mark.fillStyle(0xfff5c4, 0.95);
      mark.fillCircle(x, y, cell * 0.055);
    }
    if (v.selected >= 0) {
      const { x, y } = point(v.selected);
      mark.lineStyle(3, 0xffe582);
      for (const d of [-1, 1]) {
        mark.lineBetween(
          x + cell * 0.5 * d,
          y,
          x + cell * 0.32 * d,
          y - cell * 0.09,
        );
        mark.lineBetween(
          x + cell * 0.5 * d,
          y,
          x + cell * 0.32 * d,
          y + cell * 0.09,
        );
      }
    }
  }
  const label = (i: number, caption: string, color: string, offset: number) => {
    const { x, y } = point(i);
    return scene.add
      .text(x, y - cell * offset, caption, {
        fontFamily: "system-ui",
        fontStyle: "bold",
        fontSize: Math.max(10, Math.min(14, cell * 0.145)) + "px",
        color,
        backgroundColor: "#112429",
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5, 1);
  };
  // Leave room for nearby heads, health bars and status labels on narrow boards.
  const occupied = v.units.map((u) => {
    const { x, y } = point(u.i);
    return new Phaser.Geom.Rectangle(
      x - cell * 0.32,
      y - cell * 0.92,
      cell * 0.64,
      cell * 0.92,
    );
  });
  function badge(
    i: number,
    caption: string,
    color: string,
    offset: number,
    status = false,
  ) {
    const tag = label(i, caption, color, offset);
    const bounds = tag.getBounds();
    const start = bounds.bottom;
    for (const rect of [...occupied].sort((a, b) => b.top - a.top)) {
      if (Phaser.Geom.Intersects.RectangleToRectangle(bounds, rect))
        bounds.y = rect.top - 2 - bounds.height;
    }
    if (status && bounds.bottom < start - 4) {
      // Prefer a unit's feet to a long line crossing an objective label.
      const below = tag.getBounds();
      below.y = point(i).y + cell * 0.1;
      if (
        below.bottom < h &&
        !occupied.some((rect) =>
          Phaser.Geom.Intersects.RectangleToRectangle(below, rect),
        )
      ) {
        tag.y = below.bottom;
        occupied.push(below);
        return;
      }
    }
    tag.y =
      v.tiles.length > 64
        ? bounds.bottom
        : Math.max(tag.height + 2, bounds.bottom);
    if (tag.y < start - 4) {
      scene.add
        .graphics()
        .lineStyle(1, 0xffdf88, 0.65)
        .lineBetween(tag.x, tag.y, tag.x, start);
    }
    occupied.push(tag.getBounds());
  }
  function signal(i: number, color: number) {
    const { x, y } = point(i);
    const marker = scene.add
      .graphics()
      .lineStyle(2, color)
      .fillStyle(color, 0.24);
    const corners = [
      { x: x - cell * 0.45, y },
      { x, y: y - cell * 0.225 },
      { x: x + cell * 0.45, y },
      { x, y: y + cell * 0.225 },
    ].map(({ x, y }) => new Phaser.Math.Vector2(x, y));
    marker.fillPoints(corners, true).strokePoints(corners, true);
  }
  function landmark(i: number, kind: "gate" | "beacon") {
    const { x, y } = point(i);
    const g = scene.add.graphics();
    if (kind === "gate") {
      // A small arch sits in the upper half of the tile, clear of unit feet.
      g.lineStyle(Math.max(2, cell * 0.035), 0xffc85f, 0.95);
      g.strokeCircle(x, y - cell * 0.19, cell * 0.17);
      g.fillStyle(0x172328, 1);
      g.fillRect(x - cell * 0.11, y - cell * 0.12, cell * 0.22, cell * 0.2);
      g.fillStyle(0xffc85f, 0.9);
      g.fillRect(x - cell * 0.2, y - cell * 0.2, cell * 0.05, cell * 0.22);
      g.fillRect(x + cell * 0.15, y - cell * 0.2, cell * 0.05, cell * 0.22);
    } else {
      // Beacon flame and rays make the site distinct from the diamond patrol signals.
      g.lineStyle(Math.max(2, cell * 0.03), 0xffdc78, 0.9);
      g.lineBetween(x, y - cell * 0.46, x, y - cell * 0.34);
      g.lineBetween(
        x - cell * 0.2,
        y - cell * 0.4,
        x - cell * 0.13,
        y - cell * 0.31,
      );
      g.lineBetween(
        x + cell * 0.2,
        y - cell * 0.4,
        x + cell * 0.13,
        y - cell * 0.31,
      );
      g.fillStyle(0xffac50, 0.95);
      g.fillTriangle(
        x,
        y - cell * 0.37,
        x - cell * 0.13,
        y - cell * 0.12,
        x + cell * 0.13,
        y - cell * 0.12,
      );
      g.fillStyle(0xffefae, 1);
      g.fillCircle(x, y - cell * 0.2, cell * 0.045);
    }
  }
  if (!battle?.outcome) {
    if (v.secondBeacon !== undefined) signal(v.secondBeacon, 0xffda71);
    for (const patrol of v.entries ?? []) signal(patrol.i, 0xff634d);
    if (v.secondBeacon !== undefined)
      badge(v.secondBeacon, "B · BEACON", "#ffe9ae", 0.58);
    for (const patrol of v.entries ?? [])
      badge(
        patrol.i,
        "R" + patrol.round + " · " + patrol.role.toUpperCase(),
        "#ff9187",
        0.68,
      );
  }
  if (battle && !battle.outcome) {
    if (battle.beacon && v.secondBeacon !== undefined)
      landmark(v.secondBeacon, "beacon");
    if (battle.gate >= 0) {
      landmark(battle.gate, "gate");
      badge(
        battle.gate,
        v.tiles[battle.gate] === "lift" ? "LIFT" : "GATE",
        "#ffdd83",
        0.43,
      );
    }
    if (battle.exit >= 0) {
      if (battle.beacon) landmark(battle.exit, "beacon");
      badge(
        battle.exit,
        battle.beacon
          ? v.secondBeacon !== undefined
            ? "A · BEACON"
            : "BEACON"
          : "EXIT",
        "#ffe9ae",
        0.34,
      );
    }
  }
  const painted = [...v.units].sort((a, b) => point(a.i).y - point(b.i).y);
  for (const u of painted) {
    const { x, y } = point(u.i),
      last = battle?.last;
    const enemy = battle?.enemies.find(
      (e) =>
        e.i === u.i &&
        ["enemy", "archer", "sentry", "pyromancer", "mender"].includes(u.kind),
    );
    const prior =
      last && enemy
        ? opponents(last).find((e) => sameEnemy(e, enemy))
        : undefined;
    const { figure, badges, actor, art } = sprite(
      scene,
      cell,
      u.kind === "family" && v.theme === 3 ? "ferryman" : u.kind,
      u.active,
    );
    const kit = battle?.outfits?.[u.id as import("../engine/company").Member];
    if (allyId(u.id) && battle) regalia(badges, u.id, kit, cell);
    if (battle?.watch?.includes(u.i))
      badges
        .lineStyle(2, 0xffda79)
        .strokeEllipse(0, 0, cell * 0.72, cell * 0.27);
    if (kit?.dye !== undefined) art.setTint(livery[kit.dye]);
    if (
      !u.facing &&
      ["enemy", "archer", "sentry", "pyromancer", "mender"].includes(u.kind)
    )
      figure.scaleX = -1;
    figure.setPosition(x, y);
    // Keep the residents clear of the workshop even outside placement mode.
    if (v.settlement) {
      figure.setDepth(y + 0.5);
      figure.setScale(0.62);
      figure.y += cell * 0.18;
    }
    if (battle && !reduced && !last) {
      scene.tweens.add({
        targets: figure,
        scaleY: 1.045,
        yoyo: true,
        repeat: -1,
        duration: 570 + (u.i % 7) * 53,
        ease: "Sine.easeInOut",
      });
    }
    const ally = u.hp !== undefined;
    if (battle?.outcome && ally) {
      actor.at(0, battle.outcome === "won" ? "win" : "down");
      if (!reduced && battle.outcome === "won")
        scene.tweens.add({
          targets: figure,
          y: y - cell * 0.12,
          duration: 155,
          yoyo: true,
          repeat: 1,
          delay: u.active ? 0 : 100,
          ease: "Quad.easeOut",
        });
    }
    const priorAlly =
      last && u.id ? allies(last).find((a) => a.id === u.id) : undefined;
    const oldPos = priorAlly?.i,
      oldHP = priorAlly?.hp;
    if (u.facing) {
      const dx = (Math.abs(u.facing) === 8 ? -1 : 1) * Math.sign(u.facing);
      const dy = Math.sign(u.facing);
      figure.scaleX = dx;
      badges.fillStyle(enemy ? 0xff8565 : 0xffedab);
      badges.fillTriangle(
        cell * 0.33,
        dy * cell * 0.17 * rise,
        cell * 0.18,
        dy * cell * 0.17 * rise,
        cell * 0.26,
        dy * cell * 0.05 * rise,
      );
    }
    if (battle && (enemy || ally)) {
      if (enemy) {
        const fire = battle.burning?.includes(u.i),
          ice = battle.frozen?.includes(u.i);
        const special = enemy.role === "Mender" || enemy.role === "Pyromancer";
        if (special || fire || ice) {
          const color = ice
            ? 0x89eaff
            : fire
              ? 0xff944d
              : enemy.role === "Mender"
                ? 0x91efb4
                : 0xff6742;
          badges.fillStyle(color);
          badges.fillCircle(0, -cell * 0.98, cell * 0.12);
          badges.fillStyle(0x102333);
          badges.fillRect(-cell * 0.075, -cell, cell * 0.15, cell * 0.038);
          if (ice || enemy.role === "Mender")
            badges.fillRect(
              -cell * 0.02,
              -cell * 1.055,
              cell * 0.04,
              cell * 0.15,
            );
        }
      }
      const captain = enemy && battle.captain === enemy.i;
      if (captain) {
        if (battle.captainHP && enemy.hp <= battle.captainHP / 2)
          art.setTint(0xff755a);
        badges.fillStyle(0xffda79);
        badges.fillTriangle(
          -cell * 0.15,
          -cell * 0.94,
          cell * 0.15,
          -cell * 0.94,
          0,
          -cell * 1.1,
        );
      }
      const ratio = enemy
        ? enemy.hp / (captain ? (battle.captainHP ?? 12) : maxHP[enemy.role])
        : (u.hp ?? 6) / 6;
      badges.fillStyle(0x16232d);
      badges.fillRect(-cell * 0.2, -cell * 0.78, cell * 0.4, cell * 0.068);
      const before = enemy
        ? (prior?.hp ?? enemy.hp) /
          (captain ? (battle.captainHP ?? 12) : maxHP[enemy.role])
        : (oldHP ?? 6) / 6;
      const health = scene.add
        .rectangle(
          -cell * 0.18,
          -cell * 0.765,
          cell * 0.36,
          cell * 0.039,
          enemy ? 0xff745f : 0x94f4ca,
        )
        .setOrigin(0);
      figure.add(health);
      health.scaleX = ratio;
      if (last && !reduced && before > ratio) {
        health.scaleX = before;
        scene.tweens.add({
          targets: health,
          delay:
            enemy && battle.action?.counter
              ? timing.counter
              : impact(last.guard, battle.acting),
          scaleX: ratio,
          duration: 135,
        });
      }
      if (
        !battle.outcome &&
        (battle.acting ? enemy && enemy.i === battle.action?.to : u.active)
      ) {
        badges.fillStyle(0xffde7e);
        badges.fillTriangle(
          0,
          -cell * 0.81,
          -cell * 0.075,
          -cell * 0.91,
          cell * 0.075,
          -cell * 0.91,
        );
      }
    }
    if (enemy && battle?.pins?.includes(u.i))
      badge(u.i, enemy.marked ? "PIN + MARK" : "PIN", "#97e4ff", 0.95, true);
    else if (
      battle &&
      (enemy?.marked || (battle.braced && u.kind === "guard"))
    ) {
      badge(u.i, enemy ? "MARK" : "BRACE", "#ffdf88", 0.95, true);
    }
    if (last && !reduced) {
      const marked = enemy?.marked && !prior?.marked;
      const shield = u.kind === "guard" && battle.braced && !last.braced;
      const healed = ally && oldHP !== undefined && u.hp! > oldHP;
      if (shield || marked || healed) {
        const tint = healed ? 0x8affb0 : shield ? 0x7fddff : 0xff985f;
        const ring = scene.add
          .ellipse(x, y - cell * 0.3, cell * 0.76, cell * 0.76)
          .setStrokeStyle(3, tint);
        scene.tweens.add({
          targets: ring,
          scale: marked ? 0.42 : 1.45,
          alpha: 0,
          duration: 510,
          ease: "Quad.easeOut",
        });
        for (let j = 0; j < 6; j++) {
          const theta = (j * Math.PI) / 3;
          const sigil = scene.add
            .rectangle(
              x + Math.sin(theta) * cell * 0.37,
              y - cell * 0.3 + Math.cos(theta) * cell * 0.37,
              cell * 0.065,
              cell * 0.13,
              tint,
            )
            .setRotation(-theta);
          scene.tweens.add({
            targets: sigil,
            x: marked ? x : sigil.x,
            y: marked ? y - cell * 0.3 : sigil.y - cell * 0.34,
            alpha: 0,
            duration: 470,
          });
        }
      }
    }
    if (last && !reduced && u.active && battle.performed === "shoot")
      actor.attack(timing.release);
    if (
      last &&
      !reduced &&
      u.active &&
      ["use", "item", "skill"].includes(battle.performed ?? "")
    )
      actor.cast();
    if (last && !reduced && battle.action?.target !== undefined) {
      if (enemy && enemy.i === battle.action?.to)
        actor.attack(timing.enemyRelease);
      if (u.kind === "guard" && battle.action.blocked) {
        actor.at(timing.enemyMove, "skill");
        if (battle.action.counter) actor.attack(timing.counter - 45);
      }
    }
    if (last && !reduced && u.active && battle.performed === "shoot") {
      const target = opponents(last).find(
        (old) =>
          old.hp > (battle.enemies.find((e) => sameEnemy(e, old))?.hp ?? 0),
      );
      if (target) {
        const to = point(target.i),
          step = last.guard ? 0.4 : u.kind === "fen" ? 0.3 : -0.055;
        scene.tweens.add({
          targets: figure,
          delay: timing.release - 40,
          x: x + (to.x - x) * step,
          y: y + (to.y - y) * step,
          duration: 100,
          yoyo: true,
          ease: "Quad.easeOut",
        });
      }
    }
    if (last && !reduced) {
      const old = ally ? oldPos! : enemy ? (prior?.i ?? u.i) : last.family;
      const delta = ally
        ? u.hp! - oldHP!
        : enemy && prior
          ? enemy.hp - prior.hp
          : 0;
      if (delta) {
        const delay =
          delta > 0
            ? 0
            : enemy && battle.action?.counter
              ? timing.counter
              : impact(last.guard, battle.acting);
        if (delta < 0) actor.react(delay, u.hp === 0);
        const tag = label(
          u.i,
          (delta > 0 ? "+" : "") + delta,
          delta > 0 ? "#adffbc" : "#ffb39b",
          0.86,
        );
        scene.tweens.add({
          targets: tag.setAlpha(0),
          delay,
          y: tag.y - cell * 0.38,
          alpha: { from: 1, to: 0.45 },
          duration: Math.min(
            380,
            (battle.acting ? timing.turn : timing.action) - delay,
          ),
        });
        if (delta < 0)
          scene.tweens.add({
            targets: figure,
            delay,
            x: x + cell * 0.07,
            yoyo: true,
            duration: 65,
            repeat: 1,
          });
      }
      if (old >= 0 && old !== u.i) {
        const steps =
          u.active && battle.motion.length ? battle.motion : [old, u.i];
        const start = point(old);
        figure.setPosition(start.x, start.y);
        const duration = u.active
          ? timing.step
          : enemy
            ? timing.enemyMove
            : 390;
        const facing = figure.scaleX;
        const attacking =
          enemy &&
          enemy.i === battle.action?.to &&
          battle.action?.target !== undefined;
        actor.walk(duration * (steps.length - 1), !attacking);
        scene.tweens.chain({
          targets: figure,
          tweens: steps.slice(1).map((i, j) => ({
            ...point(i),
            duration,
            onStart: () => {
              figure.scaleX =
                Math.sign(point(i).x - point(steps[j]).x) || facing;
            },
            onComplete: () => {
              figure.scaleX = facing;
            },
            ease: "Sine.easeInOut",
          })),
        });
      }
    }
  }
  const last = battle?.last;
  if (last && battle && !reduced) {
    function sparks(i: number, delay: number, color: number) {
      const c = point(i);
      for (let j = 0; j < 10; j++) {
        const angle = (j * Math.PI) / 5;
        const spark = scene.add
          .rectangle(c.x, c.y - cell * 0.38, cell * 0.15, 2.5, color)
          .setRotation(angle)
          .setAlpha(0);
        scene.tweens.add({
          targets: spark,
          delay,
          duration: 215,
          alpha: { from: 1, to: 0 },
          x: c.x + Math.cos(angle) * cell * 0.54,
          y: c.y - cell * 0.38 + Math.sin(angle) * cell * 0.45,
          ease: "Quad.easeOut",
        });
      }
    }
    function fall(kind: string, i: number, delay: number, dx: number) {
      const down = sprite(scene, cell, kind, false);
      const c = point(i);
      down.figure.setPosition(c.x, c.y).setScale(dx, 1);
      if (battle?.action?.counter && kind !== "guard") {
        const origin = point(battle.action.from);
        if (battle.action.from !== i) down.actor.walk(timing.enemyMove, false);
        down.figure.setPosition(origin.x, origin.y);
        scene.tweens.add({
          targets: down.figure,
          x: c.x,
          y: c.y,
          duration: timing.enemyMove,
        });
        down.actor.attack(timing.enemyRelease);
      }
      down.actor.react(delay, true);
      scene.tweens.add({
        targets: down.figure,
        alpha: 0,
        delay: delay + 200,
        duration: 115,
      });
    }
    function popup(i: number, text: string, color: string, delay = 0) {
      const tag = label(i, text, color, 0.85);
      scene.tweens.add({
        targets: tag.setAlpha(0),
        delay,
        y: tag.y - cell * 0.44,
        alpha: { from: 1, to: 0.4 },
        duration: 350,
      });
    }

    const hit = battle.action?.target;
    const contact = impact(last.guard, battle.acting);
    const slash = (i: number, delay: number) => {
      const p = point(i);
      const cut = scene.add
        .rectangle(p.x, p.y - cell * 0.35, cell * 0.64, 4, 0xffe3ac)
        .setAngle(-38)
        .setAlpha(0);
      scene.tweens.add({
        targets: cut,
        delay,
        alpha: 1,
        yoyo: true,
        duration: 100,
      });
    };
    const archer = battle.enemies.find(
      (e) => e.role === "Archer" && e.i === battle.action?.to,
    );
    if (hit !== undefined) {
      sparks(hit, contact, battle.action?.blocked ? 0x83dbff : 0xff865f);
      accent(scene, contact);
    }
    if (hit !== undefined && battle.acting === "Archer" && archer) {
      const from = point(archer.i),
        to = point(hit);
      const arrow = scene.add
        .rectangle(from.x, from.y - cell * 0.4, cell * 0.21, 3, 0xffd776)
        .setRotation(Math.atan2(to.y - from.y, to.x - from.x))
        .setAlpha(0);
      scene.tweens.add({
        targets: arrow,
        delay: timing.enemyRelease,
        duration: timing.enemyShot - timing.enemyRelease,
        x: to.x,
        y: to.y - cell * 0.4,
        alpha: 1,
        onComplete: () => arrow.destroy(),
      });
    } else if (hit !== undefined) slash(hit, contact - 55);
    const kind = v.units.find((u) => u.i === last.hero)?.kind ?? "scout";
    const kit = kitFor(kind);
    for (const old of opponents(last)) {
      const current = battle.enemies.find((e) => sameEnemy(e, old));
      if (current && current.hp > old.hp)
        popup(current.i, "+" + (current.hp - old.hp), "#8ee5a9");
      if ((current?.hp ?? 0) >= old.hp) {
        if (
          kit &&
          battle.performed === "skill" &&
          current?.marked &&
          !old.marked
        )
          launch(scene, kind, cell, point(last.hero), point(old.i));
        continue;
      }
      if (
        !last.open &&
        battle.gate < 0 &&
        last.tiles.some((t) => t === "gate" || t === "lift")
      ) {
        popup(old.i, "FLOODED", "#9bddff");
        continue;
      }
      const i = current?.i ?? battle.action?.to ?? old.i;
      const delay = battle.action?.counter ? timing.counter : contact;
      const art = battle.performed === "skill" ? spell(last) : undefined;
      const color = art
        ? { fire: 0xff6c35, ice: 0x80faff, storm: 0xd0a3ff }[arts[art][0]]
        : undefined;
      sparks(
        i,
        delay,
        color ?? (battle.acting ? 0xffdb70 : (kit?.color ?? 0xffdb70)),
      );
      if (art) {
        const c = point(i);
        burst(scene, c.x, c.y, cell, arts[art][0], delay);
        popup(i, art, "#fff5d6", 40);
      }
      if (!battle.acting) accent(scene, delay);
      if (!current) {
        const dx =
          (Math.abs(old.facing) === 8 ? -1 : 1) * Math.sign(old.facing) || -1;
        fall(
          old.role === "Rival" ? "enemy" : old.role.toLowerCase(),
          i,
          delay,
          dx,
        );
        popup(i, "−" + old.hp, "#ffad8b", delay);
      }
      if (battle.acting || last.guard) slash(i, delay - 55);
      else launch(scene, kind, cell, point(last.hero), point(old.i));
    }
    if (
      (last.guard ? last.hp : last.otherHP) > 0 &&
      battle.otherHP === 0 &&
      !battle.guard &&
      battle.action
    ) {
      const i = last.guard ? last.hero : last.other;
      fall("guard", i, contact, 1);
      popup(i, "DOWN", "#ffad8b", contact);
    }
    if (battle.action) {
      const lost = allies(last).find(
        (a) =>
          (a.id === "gunner" ||
            a.id === "medic" ||
            companions.some((c) => c.id === a.id)) &&
          !v.units.some((u) => u.id === a.id),
      );
      if (lost) {
        fall(
          companions.find((c) => c.id === lost.id)?.id ??
            (lost.id === "medic" ? "apprentice" : "machinist"),
          lost.i,
          contact,
          1,
        );
        popup(lost.i, "DOWN", "#ffad8b", contact);
      }
    }
    if (
      !last.open &&
      battle.gate < 0 &&
      last.tiles.some((t) => t === "gate" || t === "lift")
    ) {
      const changed = v.tiles.flatMap((tile, i) =>
        tile !== last.tiles[i] && tile !== "open" ? [i] : [],
      );
      changed.forEach((i, j) => {
        const c = point(i),
          water = v.tiles[i] === "water";
        const splash = scene.add.ellipse(
          c.x,
          c.y,
          cell * 0.22,
          cell * 0.11 * rise,
        );
        splash.setStrokeStyle(2, water ? 0x9afaff : 0xffdf9c).setAlpha(0);
        scene.tweens.add({
          targets: splash,
          delay: Math.min(260, j * 60),
          scale: 3.6,
          alpha: { from: 1, to: 0 },
          duration: 450,
        });
        if (j < 8) sparks(i, j * 35, water ? 0xaaffff : 0xffda88);
      });
      popup(
        last.tiles.findIndex((t) => t === "gate" || t === "lift"),
        "OPEN",
        "#fff4be",
      );
    }
    if (
      last.family >= 0 &&
      last.open &&
      v.units.every(
        (u) =>
          u.hp !== undefined ||
          ["enemy", "archer", "sentry", "pyromancer", "mender"].includes(
            u.kind,
          ),
      )
    )
      popup(battle.exit, "SAFE", "#afffd7");
  }
  const plotRadius = Math.max(9, cell * 0.14);
  const markers = (v.plots ?? []).map((i, n) => {
    const { x, y } = point(i);
    if (!v.settlement?.sites.some((site) => site.tile === i))
      return { i, x, y };
    const other = point(v.plots![1 - n]);
    const direction = x === other.x ? (n ? 1 : -1) : Math.sign(x - other.x);
    const offset = cell * 0.42;
    const side = x + direction * offset;
    return {
      i,
      x:
        side < plotRadius + 2 || side > w - plotRadius - 2
          ? x - direction * offset
          : side,
      y: y - cell * 0.31,
    };
  });
  markers.forEach(({ i, x, y }, n) => {
    const r = plotRadius;
    scene.add
      .circle(x, y, r, i === v.selected ? 0xffdf78 : 0xaff5c6)
      .setDepth(h + 1)
      .setStrokeStyle(2, 0x14313a);
    scene.add
      .text(x, y, String(n + 1), {
        fontFamily: "system-ui",
        fontSize: Math.round(r * 1.25) + "px",
        fontStyle: "bold",
        color: "#102c32",
      })
      .setOrigin(0.5)
      .setDepth(h + 2);
  });
  const alpha: Uint8Array = scene.registry.get("party-alpha");
  const frontFirst = painted.reverse();
  // A single input surface survives cursor redraws and movement animations.
  return (x: number, y: number) => {
    for (const c of markers) {
      if (Math.hypot(x - c.x, y - c.y) <= plotRadius + 1) return c.i;
    }
    const site = pickFacade?.(x, y) ?? -1;
    if (site >= 0) return site;
    if (battle) {
      for (const u of frontFirst) {
        const c = point(u.i);
        const dx = (x - c.x) / cell,
          dy = (c.y - y) / cell;
        if (dy < 0 || dy > 0.72 || Math.abs(dx) > 0.39) continue;
        const frame = frames[u.kind] ?? 7;
        const flip = u.facing
          ? (Math.abs(u.facing) === 8 ? -1 : 1) * Math.sign(u.facing)
          : 1;
        const guild = guildFrame(u.kind, "idle");
        if (guild >= 0) {
          const x = Math.floor((0.48 + (flip * dx) / 0.82) * guildSize);
          const y = Math.floor((0.94 - dy / 0.82) * guildSize);
          const pixels: Uint8ClampedArray = scene.registry.get("guild-mask");
          if (
            x >= 0 &&
            x < guildSize &&
            y >= 0 &&
            y < guildSize &&
            pixels[4 * ((y * kits.length + guild) * guildSize + x) + 3] > 48
          )
            return u.i;
          continue;
        }
        const sx = Math.floor((anchorX[frame] + (flip * dx) / 0.82) * size);
        const sy = Math.floor(
          (anchorY[Math.floor(frame / 3)] - dy / 0.82) * size,
        );
        if (
          sx >= 0 &&
          sx < size &&
          sy >= 0 &&
          sy < size &&
          alpha[
            (Math.floor(frame / 3) * size + sy) * 3 * size +
              (frame % 3) * size +
              sx
          ] > 48
        )
          return u.i;
      }
    }
    for (let i = v.tiles.length - 1; i >= 0; i--) {
      const c = point(i);
      if (Math.abs(x - c.x) + (Math.abs(y - c.y) * 2) / rise <= cell * 0.501)
        return i;
    }
    return -1;
  };
}

const frames: Record<string, number> = {
  scout: 0,
  guard: 1,
  apprentice: 2,
  machinist: 3,
  enemy: 4,
  archer: 5,
  sentry: 6,
  pyromancer: 5,
  mender: 6,
  family: 7,
  ferryman: 8,
};
const anchorX = [0.52, 0.5, 0.49, 0.54, 0.47, 0.49, 0.51, 0.44, 0.48];
const anchorY = [0.95, 0.91, 0.9];
function sprite(scene: Phaser.Scene, s: number, kind: string, active: boolean) {
  const frame = frames[kind] ?? 7;
  const shadow = scene.add.ellipse(0, 0, s * 0.52, s * 0.17, 0x081624, 0.56);
  if (active) shadow.setStrokeStyle(2, 0xffdc85);
  const guild = guildFrame(kind, "idle");
  const art =
    guild >= 0
      ? scene.add.image(0, 0, "guild", guild)
      : scene.add.image(0, 0, "sized-party", frame);
  if (kind === "pyromancer") art.setTint(0xff9667);
  if (kind === "mender") art.setTint(0x9fffd1);
  // Each row has a slightly different boot baseline.
  if (guild >= 0) art.setOrigin(0.48, 0.94);
  else art.setOrigin(anchorX[frame], anchorY[Math.floor(frame / 3)]);
  art.setDisplaySize(s * 0.82, s * 0.82);
  const badges = scene.add.graphics();
  const figure = scene.add.container(0, 0, [shadow, art, badges]);
  return { figure, badges, art, actor: stage(scene, art, kind, s) };
}
