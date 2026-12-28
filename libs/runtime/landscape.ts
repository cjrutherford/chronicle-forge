import type Phaser from "phaser";

// Paint at pixel-art resolution once per scene size. Cursor changes reuse the texture.
const palettes = [
  [
    "#102343",
    "#386487",
    "#e69b7b",
    "#485979",
    "#283c59",
    "#152e44",
    "#0a202e",
    "#25536a",
    "#ffce83",
  ],
  [
    "#372b50",
    "#b55e68",
    "#ffcb87",
    "#925e69",
    "#573e59",
    "#372c45",
    "#1b2235",
    "#84515c",
    "#ffe1a7",
  ],
  [
    "#17172f",
    "#594058",
    "#f07b40",
    "#703c47",
    "#47283a",
    "#291e32",
    "#15172a",
    "#642f3b",
    "#ffab4d",
  ],
  [
    "#10172d",
    "#214963",
    "#53ada5",
    "#24536b",
    "#183449",
    "#102238",
    "#09172b",
    "#155364",
    "#88ffe0",
  ],
  [
    "#251845",
    "#753f77",
    "#fcbc91",
    "#a06076",
    "#71455f",
    "#422d51",
    "#211f3f",
    "#744267",
    "#ffeac2",
  ],
];
export function landscape(
  scene: Phaser.Scene,
  w: number,
  h: number,
  theme: number,
) {
  if (!w || !h) return;
  const W = Math.round(Math.min(640, Math.max(216, w / 2))),
    H = Math.max(100, Math.round((h * W) / w));
  const key = "valley";
  const cache = scene.registry.get(key);
  const version = [W, H, theme].join("/");
  if (cache !== version) {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const t = scene.textures.createCanvas(key, W, H)!;
    paint(t.context, W, H, theme);
    t.refresh();
    scene.registry.set(key, version);
  }
  scene.add
    .image(0, 0, key)
    .setOrigin(0)
    .setDisplaySize(w, h)
    .setScrollFactor(0)
    .setDepth(-2);
}
export function paint(
  c: CanvasRenderingContext2D,
  W: number,
  H: number,
  theme: number,
) {
  const [night, dawn, haze, far, mid, stone, ink, water, light] =
    palettes[theme] ?? palettes[0];
  const line = Math.floor(H * 0.59),
    u = Math.min(W * 0.28, H * 0.5);
  let seed = 912 + theme;
  const rand = () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const box = (
    x: number,
    y: number,
    w: number,
    h: number,
    col: string,
    alpha = 1,
  ) => {
    c.globalAlpha = alpha;
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h));
  };
  const sky = c.createLinearGradient(0, 0, 0, line);
  sky.addColorStop(0, night);
  sky.addColorStop(0.63, dawn);
  sky.addColorStop(1, haze);
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < W * 0.55; i++)
    box(W * rand(), rand() * line * 0.78, 1, 1, "#fffde3", rand() * 0.8);
  const mx = W * (theme === 1 ? 0.23 : 0.78),
    my = line * 0.33,
    r = u * 0.105;
  for (let j = 5; j > 0; j--) {
    const radius = r * (1 + j * 0.4);
    for (let y = -Math.floor(radius); y <= radius; y++) {
      const dx = Math.sqrt(radius * radius - y * y);
      box(mx - dx, my + y, 2 * dx, 1, light, 0.035);
    }
  }
  for (let y = -Math.floor(r); y <= r; y++) {
    const dx = Math.sqrt(r * r - y * y);
    box(mx - dx, my + y, dx * 2, 1, "#fff1c7", 0.92);
  }
  for (let j = 0; j < 20; j++) {
    const x = rand() * W,
      y = line * (0.16 + rand() * 0.59);
    for (let k = 0; k < 6; k++)
      box(
        x + rand() * u * 0.45,
        y + rand() * 5,
        u * rand() * 0.5,
        1,
        light,
        0.14,
      );
  }
  for (let layer = 0; layer < 3; layer++) {
    for (let x = 0; x < W; x++) {
      const z = x / u + layer * 2.41;
      const y =
        line * (0.65 + layer * 0.13) +
        u *
          (0.1 * Math.sin(z * 4) +
            0.04 * Math.sin(z * 8) +
            0.017 * Math.cos(z * 18) +
            rand() * 0.016);
      box(x, y, 1, line - y, [far, mid, stone][layer]);
    }
  }
  // Silhouettes behind the playable ground, painted once per viewport.
  const x0 = W * (theme === 1 ? 0.76 : 0.22),
    top = line * 0.39;
  if (theme === 0) {
    for (let i = -3; i <= 3; i++) {
      const x = x0 + i * u * 0.17;
      box(x, top, 4, line - top, mid);
      box(x - 1, top - 3, 6, 4, stone);
      if (i < 3)
        for (let j = 0; j < u * 0.17; j++) {
          const y =
            top + u * 0.14 - Math.sin((Math.PI * j) / (u * 0.17)) * u * 0.1;
          box(x + j, top, 1, y - top, mid);
        }
    }
  } else if (theme === 1) {
    for (let i = 0; i < 5; i++) {
      const x = x0 + i * 11,
        y = top + i * 7;
      box(x, y, 8, line - y, stone);
      for (let j = 0; j < 12; j++) box(x + 4 - j / 2, y - 12 + j, j, 1, ink);
      box(x + 3, y + 4, 2, 5, light);
    }
  } else if (theme === 2) {
    const radius = u * 0.19;
    for (let i = 0; i < 120; i++) {
      const a = (i * Math.PI) / 60;
      for (
        let j = i % 10 === 0 ? 0 : radius - 2;
        j <= radius + (i % 4 === 0 ? 3 : 0);
        j++
      )
        box(x0 + j * Math.cos(a), top + j * Math.sin(a), 2, 2, stone);
    }
    box(x0 - 2, top, 5, line - top, stone);
    box(x0 - 2, top - 2, 5, 5, light);
  } else {
    box(x0 - 5, top, 10, line - top, stone);
    box(x0 - 8, top - 1, 16, 3, ink);
    box(x0 - 4, top - 8, 8, 7, light);
    for (let i = 0; i < 9; i++) box(x0 - i, top - 17 + i, i * 2, 1, ink);
    for (let i = 0; i < W * 0.6; i++)
      box(
        x0 + i,
        top - 5 - i * 0.09,
        1,
        2 + i * 0.11,
        light,
        0.22 * (1 - i / (W * 0.6)),
      );
  }
  // Water and the broken column of reflected light.
  const lake = c.createLinearGradient(0, line, 0, H);
  lake.addColorStop(0, water);
  lake.addColorStop(1, ink);
  c.globalAlpha = 1;
  c.fillStyle = lake;
  c.fillRect(0, line, W, H - line);
  for (let i = 0; i < W * 1.6; i++) {
    const y = rand() * (H - line);
    box(
      rand() * W,
      line + y,
      rand() * u * 0.16 + 1,
      1,
      rand() < 0.5 ? ink : haze,
      0.13,
    );
    if (i % 5 === 0)
      box(
        mx + (rand() - 0.5) * (r + y * 0.55),
        line + y,
        rand() * r,
        1,
        light,
        0.23,
      );
  }
  function spire(x: number, y: number, s: number) {
    box(x - s * 0.5, y, s, line - y, stone);
    box(x, y, s * 0.5, line - y, ink);
    for (let k = 0; k < s; k++)
      box(x - k * 0.65, y - s + k, 1 + k * 1.3, 1, ink);
    box(x, y - s * 1.35, 1, s * 0.48, ink);
    box(x - s * 0.22, y + s * 0.3, s * 0.15, s * 0.34, light);
    box(x + s * 0.12, y + s * 0.3, s * 0.15, s * 0.34, light);
  }
  for (const dir of [-1, 1]) {
    const edge = dir === 1 ? 0 : W;
    const at = (d: number) => edge + dir * u * d;
    for (let j = 0; j < 11; j++) {
      const x = at(rand() * 1.7),
        s = u * (0.045 + rand() * 0.085);
      spire(x, line - s * (0.8 + rand() * 1.7), s);
    }
    if (theme === 0) {
      // Long vaulted sluice with a crenellated watch tower.
      const base = line - u * 0.34,
        span = Math.max(10, Math.floor(u * 0.25));
      for (let j = 0; j < 7; j++) {
        const x = edge + dir * j * span;
        for (let k = 0; k < span; k++) {
          const t = (k / span) * 2 - 1;
          const height =
            Math.abs(t) > 0.84
              ? line - base
              : span * (0.76 - 0.56 * Math.sqrt(1 - t * t));
          box(x + dir * k, base, 1, height, ink);
        }
        box(x - span * 0.08, base - 3, span * 0.16, line - base + 5, ink);
        box(x - span * 0.08, base - 3, span * 0.16, 2, haze);
      }
      spire(at(0.25), base - u * 0.23, u * 0.14);
    } else if (theme === 1) {
      for (let j = 0; j < 5; j++) {
        const x = at(0.13 + j * 0.23),
          s = u * (j === 1 ? 0.58 : 0.22 + rand() * 0.22),
          y = line - s;
        box(x - u * 0.05, y, u * 0.1, s + 6, ink);
        box(x - u * 0.075, y, u * 0.15, 3, stone);
        box(x - u * 0.09, y - 2, u * 0.18, 2, light, 0.65);
        for (let k = 0; k < 4; k++)
          box(x - 2, y + 7 + k * 4, 4, 1, light, 0.74);
        box(x - 5, line + 7, 12, 1, light, 0.5);
      }
    } else if (theme === 2) {
      for (let j = 0; j < 5; j++) {
        const x = at(0.1 + 0.21 * j),
          y = line - u * (0.28 + 0.29 * rand());
        box(x - 4, y, 9, line - y, ink);
        box(x - 6, y, 13, 4, stone);
        box(x - 5, y + 3, 10, 1, light);
        for (let k = 0; k < 19; k++)
          box(
            x - 4 + dir * k * 0.7 + rand() * 4,
            y - k * 2 - 4,
            8 + k * 0.64,
            4,
            stone,
            0.18,
          );
      }
      for (let j = 0; j < u * 1.3; j += 4)
        box(at(j / u), line - 9, 2, 6, light, 0.38 + rand() * 0.6);
    } else {
      for (let j = 0; j < 7; j++) {
        const x = at(j * 0.16),
          len = u * (0.18 + rand() * 0.4);
        box(x, 0, 1, len, ink);
        box(x - 2, len, 5, 7, light);
        box(x - 3, len - 1, 7, 2, stone);
      }
    }
    // Foreground reeds and pine branches frame the lower corners.
    for (let i = 0; i < u * 0.85; i++) {
      const d = rand() * 0.84,
        x = at(d),
        s = u * (0.06 + rand() * 0.32) * (1 - d);
      for (let k = 0; k < s; k++)
        box(x + dir * Math.floor(Math.sin(k * 0.18) * 2), H - k, 1, 1, ink);
    }
  }
  c.globalAlpha = 1;
}
