import type Phaser from "phaser";
type Point = { x: number; y: number };

// Static pixel layer between the skyline and interactive overlays.
export function terrain(
  scene: Phaser.Scene,
  tiles: string[],
  cols: number,
  theme: number,
  cell: number,
  rise: number,
  point: (i: number) => Point,
) {
  const span = (cols + tiles.length / cols) / 2;
  const w = cell * (span + 1),
    h = cell * (span * 0.5 * rise + 2);
  const left = scene.scale.width / 2 - w / 2,
    top = scene.scale.height * 0.48 - h / 2;
  const key = "island",
    version = [cols, theme, rise, ...tiles].join(":");
  if (scene.registry.get(key) !== version) {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    const scale = 64 / cell;
    const texture = scene.textures.createCanvas(
      key,
      Math.ceil(w * scale),
      Math.ceil(h * scale),
    )!;
    const c = texture.context;
    const [grass, high, water, shade, lit, rock, deep] = [
      [
        "#438062",
        "#78a356",
        "#25859e",
        "#194158",
        "#ccdf7e",
        "#58576a",
        "#23283d",
      ],
      [
        "#ab6744",
        "#d7a355",
        "#386579",
        "#533847",
        "#ffe08b",
        "#6e4653",
        "#352539",
      ],
      [
        "#66516a",
        "#987577",
        "#366376",
        "#372840",
        "#ffbc68",
        "#624055",
        "#241d31",
      ],
      [
        "#47755f",
        "#779069",
        "#125398",
        "#163044",
        "#8dffcd",
        "#364558",
        "#151f36",
      ],
      [
        "#72526d",
        "#b88279",
        "#547196",
        "#392946",
        "#ffe3a9",
        "#74516e",
        "#342339",
      ],
    ][theme] ?? [
      "#438062",
      "#78a356",
      "#25859e",
      "#194158",
      "#ccdf7e",
      "#58576a",
      "#23283d",
    ];
    let seed = 243;
    const random = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const rect = (
      x: number,
      y: number,
      width: number,
      height: number,
      color: string,
      a = 1,
    ) => {
      c.globalAlpha = a;
      c.fillStyle = color;
      c.fillRect(Math.round(x), Math.round(y), width, height);
    };
    const diamond = (y: number, color: string, a = 1) => {
      c.fillStyle = color;
      c.globalAlpha = a;
      c.beginPath();
      c.moveTo(0, y - 16 * rise);
      c.lineTo(32, y);
      c.lineTo(0, y + 16 * rise);
      c.lineTo(-32, y);
      c.closePath();
      c.fill();
    };
    const glow = (x: number, y: number, r: number, color: string) => {
      const gradient = c.createRadialGradient(x, y, 0, x, y, r);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, color + "00");
      c.fillStyle = gradient;
      c.globalAlpha = 0.75;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    };
    // Render back to front so masonry and water spill behind the next tile.
    for (let i = 0; i < tiles.length; i++) {
      const p = point(i),
        t = tiles[i],
        wet = t === "water",
        elevated = t === "high" || t === "lift";
      c.setTransform(
        1,
        0,
        0,
        1,
        Math.round((p.x - left) * scale),
        Math.round((p.y - top) * scale),
      );
      const base = elevated ? high : grass;
      for (const sign of [-1, 1]) {
        const edge =
          sign === 1 ? i % cols === cols - 1 : i >= tiles.length - cols;
        const depth = (edge ? 15 : 5) + (elevated ? 8 : 0);
        for (let x = 0; x < 32; x++) {
          const y = (32 - x) * rise * 0.5;
          const end = depth + (edge ? Math.floor(x / 6) % 3 : 0);
          rect(x * sign, y, sign, end, wet ? water : deep);
          if (wet) {
            rect(x * sign, y, sign, end + 3, "#81eeff", random() * 0.55);
            if (edge)
              rect(x * sign, y + end + 2, sign, random() * 4, "#ceffff", 0.68);
          } else {
            for (let row = 0; row < end; row += 5) {
              if ((x + row * 3) % 9 === 0) continue;
              rect(
                x * sign,
                y + row,
                sign,
                4,
                rock,
                (sign < 0 ? 0.95 : 0.63) - random() * 0.17,
              );
              rect(x * sign, y + row, sign, 1, "#ffdbad", 0.16);
            }
            rect(x * sign, y, sign, 2 + Math.floor(random() * 4), shade);
            rect(x * sign, y, sign, 1 + Math.floor(random() * 2), base);
          }
        }
      }
      diamond(0, wet ? water : t === "wall" ? rock : base);
      c.save();
      c.clip();
      c.globalAlpha = 1;
      const light = c.createLinearGradient(-18, -10, 18, 10);
      light.addColorStop(0, "#fffbb32d");
      light.addColorStop(1, "#051e394a");
      c.fillStyle = light;
      c.fillRect(-32, -26, 64, 52);
      for (let k = 0; k < 100; k++) {
        const x = random() * 64 - 32,
          y = (random() - 0.5) * 32 * rise;
        rect(
          x,
          y,
          Math.ceil(random() * (wet ? 11 : 4)),
          wet ? 1 : Math.ceil(random() * 2),
          k % 3 ? shade : wet ? "#98f7ff" : lit,
          random() * 0.33,
        );
      }
      if (wet) {
        for (const sign of [-1, 1])
          for (let x = 1; x < 31; x++) {
            const y = (32 - x) * 0.5 * rise;
            rect(x * sign, -y, sign, 3, deep, 0.48);
            if (random() > 0.4)
              rect(x * sign, 2 - y + random() * 2, sign, 1, "#97f8ea", 0.82);
          }
      }
      if (t === "mud") {
        rect(-32, -26, 64, 52, "#6b4338", 0.82);
        for (let j = 0; j < 15; j++) {
          const x = random() * 42 - 21,
            y = random() * 24 - 12;
          rect(x, y, 7, 3, "#402e31");
          rect(x + 1, y + 1, 5, 1, "#c79068");
        }
      }
      if (t === "brush") {
        rect(-32, -26, 64, 52, "#245340", 0.8);
        for (let j = 0; j < 52; j++) {
          const x = random() * 48 - 24,
            y = random() * 26 - 13;
          rect(x, y, 5, 4, "#143b38");
          rect(x + 1, y - 2, 3, 5, "#5c9d59");
          rect(x, y - 2, 2, 2, j % 5 ? "#acce61" : "#ffe990");
        }
      }
      if (t === "bridge" || t === "stairs") {
        c.transform(1, rise * 0.5, -1, rise * 0.5, 0, 0);
        for (let x = -16; x < 16; x += 4) {
          rect(x, -15, 4, 30, deep);
          rect(
            x,
            -14,
            3,
            28,
            t === "bridge" ? (x % 8 ? "#b87945" : "#da985a") : "#948f87",
          );
          rect(x, -14, 1, 28, "#ffda92", 0.7);
          for (const y of [-11, 11]) rect(x + 1, y, 1, 1, deep);
        }
      }
      c.restore();
      c.strokeStyle = "#ffefc1";
      c.lineWidth = 0.75;
      c.globalAlpha = 0.34;
      c.stroke();
      if ((t === "high" || t === "low") && i % 3 !== 1) {
        for (let k = 0; k < 6; k++) {
          const x = (i % 2 ? 1 : -1) * (11 + random() * 9),
            y = random() * 6 - 4;
          rect(x, y, 2, 3, shade, 0.78);
          rect(x, y - 2, 1, 4, lit, 0.7);
          if (k % 3 === 0)
            rect(x - 1, y - 3, 2, 2, i % 4 ? "#ffcc6b" : "#fffad1");
        }
      }
      if (t === "bridge")
        for (const sign of [-1, 1]) {
          const x = sign * 23;
          rect(x - 2, -11, 5, 13, deep);
          rect(x - 1, -9, 2, 10, "#9b5c32");
          rect(x - 2, -10, 5, 2, "#ffc674");
          rect(x - 1, -13, 3, 3, "#fff8ae");
          glow(x, -11, 10, "#ffac48");
        }
      if (t === "wall") {
        for (let k = 0; k < 4; k++) {
          const y = -k * 5;
          for (let j = 0; j < 3; j++) {
            const x = -15 + j * 10 + (k % 2) * 2;
            rect(x, y - 4, 10, 6, deep);
            rect(x + 1, y - 4, 8, 4, "#807571");
            rect(x, y - 5, 9, 2, k === 3 ? high : "#b7a18a");
            if (k === 3) rect(x + 2, y - 5, 3, 5, grass);
          }
        }
      }
      if (t === "gate" || t === "lift" || t === "open") {
        const open = t === "open";
        diamond(0, "#242841", 0.62);
        for (const x of [-13, 13]) {
          rect(x - 3, -21, 7, 26, deep);
          rect(x - 2, -20, 3, 23, "#9b6850");
          for (const y of [-22, -17, -2]) rect(x - 4, y, 9, 2, "#ebaf56");
          rect(x - 1, -25, 3, 3, "#fff4aa");
          glow(x, -24, 10, "#ffc658");
        }
        rect(-13, -21, 26, 4, deep);
        rect(-13, -21, 26, 1, "#ffe087");
        if (!open)
          for (let x = -9; x < 12; x += 4) rect(x, -17, 3, 18, "#342737");
        const y = open ? -18 : -9;
        for (let j = 0; j < 8; j++) {
          c.save();
          c.translate(0, y);
          c.rotate((j * Math.PI) / 4);
          rect(-1, -10, 3, 10, "#ffb841");
          c.restore();
        }
        c.globalAlpha = 1;
        c.beginPath();
        c.arc(0, y, 7, 0, 2 * Math.PI);
        c.lineWidth = 2;
        c.strokeStyle = "#ffdf75";
        c.stroke();
        glow(0, y, 11, open ? "#38ffc4" : "#ff9c3a");
        rect(-2, y - 2, 5, 5, "#fff2b1");
      }
      if (t === "exit") {
        glow(0, -4, 26, "#ffe781");
        for (let j = 0; j < 3; j++) {
          c.beginPath();
          c.ellipse(0, -j * 2, 16 - j * 3, (8 - j) * rise, 0, 0, Math.PI * 2);
          c.strokeStyle = "#fff4a5";
          c.lineWidth = 1;
          c.globalAlpha = 1;
          c.stroke();
        }
        for (const x of [-7, 0, 7])
          rect(x, -21 + Math.abs(x), 1, 19 - Math.abs(x), "#fffcc9", 0.7);
      }
    }
    c.resetTransform();
    texture.refresh();
    scene.registry.set(key, version);
  }
  scene.add
    .image(left, top, key)
    .setOrigin(0)
    .setScale(cell / 64);
}
