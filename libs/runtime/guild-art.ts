// The guild sheet contains unarmed bodies. Keep hands, weapons and boots on a
// common 100-unit grid so the renderer can sample a complete pose in one draw.
export const kits = [
  { kind: "orla", weapon: "bow", color: 0x62f5dc },
  { kind: "fen", weapon: "lance", color: 0xff8556 },
  { kind: "tess", weapon: "flask", color: 0x84ff9e },
  { kind: "bram", weapon: "bomb", color: 0xe7a3ff },
  { kind: "engineer", weapon: "pistol", color: 0xffac44 },
  { kind: "ranger", weapon: "longbow", color: 0xc6ef71 },
  { kind: "vanguard", weapon: "blade", color: 0xffda64 },
  { kind: "artificer", weapon: "coil", color: 0x55eaff },
  { kind: "warden", weapon: "crossbow", color: 0xa4baff },
] as const;
export const kitFor = (kind: string) => kits.find((k) => k.kind === kind);
export const guildPoses = [
  "idle",
  "left",
  "right",
  "wind",
  "release",
  "skill",
  "hurt",
  "down",
  "win",
] as const;
type Pose = (typeof guildPoses)[number];
export function guildFrame(kind: string, pose: Pose) {
  const column = kits.findIndex((k) => k.kind === kind);
  return column < 0 ? -1 : guildPoses.indexOf(pose) * kits.length + column;
}
type Context = CanvasRenderingContext2D;
export function paintGuild(
  ctx: Context,
  source: HTMLImageElement,
  size: number,
) {
  for (const [column, kit] of kits.entries())
    for (const pose of guildPoses) {
      const index = guildFrame(kit.kind, pose);
      ctx.save();
      ctx.translate(column * size, Math.floor(index / kits.length) * size);
      ctx.scale(size / 100, size / 100);
      ctx.beginPath();
      ctx.rect(0, 0, 100, 100);
      ctx.clip();
      const step = pose === "left" ? 1 : pose === "right" ? -1 : 0;
      const wind = pose === "wind",
        fire = pose === "release",
        raise = pose === "skill" || pose === "win";
      const thrust = kit.weapon === "lance" || kit.weapon === "blade";
      const recoil = fire && !thrust;
      const lean =
        pose === "hurt"
          ? -0.16
          : wind
            ? -0.1
            : fire && thrust
              ? 0.12
              : recoil
                ? -0.055
                : 0;
      ctx.translate(48, 94);
      if (pose === "down") {
        ctx.translate(21, -6);
        ctx.rotate(-1.07);
        ctx.scale(0.77, 0.77);
      }
      ctx.rotate(lean);
      ctx.translate(-48, -94);
      const sx = (column % 3) * 192,
        sy = Math.floor(column / 3) * 192;
      const bob = step ? -2 : wind ? 3 : raise ? -3 : 0;
      // Separate the two boots below the coat on alternating strides.
      for (let side = 0; side < 2; side++) {
        const stride = step * (side ? 1 : -1);
        ctx.drawImage(
          source,
          sx + side * 96,
          sy + 152,
          96,
          40,
          4 + side * 42 + stride * 4,
          76 + Math.min(0, stride * 4),
          42,
          18,
        );
      }
      ctx.drawImage(source, sx, sy, 192, 158, 4, 10 + bob, 84, 69);
      const color = "#" + kit.color.toString(16).padStart(6, "0");
      const ink = "#231629",
        gold = "#ffbc51",
        light = "#fff5cb";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      function line(width: number, stroke: string, ...p: number[]) {
        ctx.beginPath();
        ctx.moveTo(p[0], p[1]);
        for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
        ctx.lineWidth = width;
        ctx.strokeStyle = stroke;
        ctx.stroke();
      }
      function dot(x: number, y: number, r: number, fill: string) {
        ctx.fillStyle = fill;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      const bow = kit.weapon === "bow" || kit.weapon === "longbow";
      const x =
          wind && bow ? 63 : wind ? 54 : fire && thrust ? 55 : bow ? 70 : 61,
        y = (raise ? 45 : fire ? 57 : 65) + bob;
      line(12, ink, 48, 65 + bob, x, y);
      line(8, "#955235", 48, 65 + bob, x, y);
      ctx.translate(x, y);
      if (kit.weapon === "lance" || kit.weapon === "blade") {
        ctx.rotate(fire ? 1.43 : wind ? -0.2 : raise ? 0.04 : 0.47);
        const spear = kit.weapon === "lance";
        line(6, ink, 0, spear ? 32 : 10, 0, -35);
        line(3, gold, 0, spear ? 32 : 10, 0, -32);
        if (!spear) {
          line(7, ink, -8, -6, 8, -6);
          line(4, gold, -8, -6, 8, -6);
        }
        line(spear ? 8 : 12, ink, 0, spear ? -26 : -12, 0, -34);
        line(spear ? 5 : 9, "#92c9ec", 0, spear ? -26 : -12, 0, -34);
        line(3, light, -1, spear ? -26 : -12, -1, -36);
        if (spear) line(4, color, 0, -22, -10, -17, -16, -20);
      } else if (bow) {
        const h = kit.weapon === "longbow" ? 31 : 24;
        const arc = [-5, -h, 6, -15, 9, 0, 6, 15, -5, h];
        line(2, light, -5, -h, wind ? -27 : -6, 0, -5, h);
        line(7, ink, ...arc);
        line(4, gold, ...arc);
        line(2, color, ...arc);
        if (!fire) line(2, light, wind ? -27 : -10, 0, 19, 0);
      } else if (kit.weapon === "flask" || kit.weapon === "bomb") {
        ctx.rotate(wind ? -0.6 : fire ? 1 : 0.22);
        line(6, ink, 7, -7, 7, -21, 11, -23);
        dot(7, -10, 12, ink);
        dot(7, -10, 9, kit.weapon === "bomb" ? "#584268" : color);
        line(3, color, 1, -7, 13, -7);
        dot(4, -14, 2.5, light);
        dot(11, -23, 4, gold);
      } else {
        ctx.rotate(fire ? 0 : raise ? -1 : wind ? -0.56 : -0.23);
        line(14, ink, 0, -6, 24, -6);
        line(9, "#985333", 0, -6, 24, -6);
        line(4, gold, 0, -9, 24, -9);
        if (kit.weapon === "crossbow") {
          line(7, ink, 13, -24, 21, -6, 13, 12);
          line(4, color, 13, -24, 21, -6, 13, 12);
          line(2, light, 13, -24, 1, -6, 13, 12);
        } else if (kit.weapon === "coil") {
          for (const i of [6, 13, 20]) line(4, color, i, -14, i, 2);
        } else line(5, ink, 22, -12, 22, 0);
        if (fire) dot(30, -6, 7, color);
      }
      dot(0, 0, 6, ink);
      dot(0, 0, 4, "#d68c4f");
      dot(-1, -2, 2, light);
      ctx.restore();
    }
}
