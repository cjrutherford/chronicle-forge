// Pan offsets are in tile widths so resizing the canvas preserves the focal tile.
export function projection(
  w: number,
  h: number,
  cols: number,
  rows: number,
  battle: boolean,
  zoom: number,
) {
  const rise = battle ? Math.min(1.5, Math.max(1, (h / w) * 1.25)) : 1;
  const span = (cols + rows) / 2;
  const normal = Math.min(w / 8.55, h / 5.35);
  const fit = Math.min(w / (span + 0.55), h / (span * 0.5 * rise + 2));
  const cell = zoom === 0 ? fit : Math.max(fit, normal * zoom);
  function center(i: number) {
    const x = (i % cols) - (cols - 1) / 2,
      y = Math.floor(i / cols) - (rows - 1) / 2;
    return {
      x: w / 2 + (x - y) * cell * 0.5,
      y: h * 0.48 + (x + y) * cell * 0.25 * rise,
    };
  }
  return { center, cell, rise, minimum: fit / normal };
}

export class Viewport {
  zoom = 1;
  x = 0;
  y = 0;
  private target = -1;
  private layout = "";
  update(cols: number, rows: number, battle: boolean, follow: number) {
    const layout = [cols, rows, battle].join("/");
    if (layout !== this.layout) {
      this.layout = layout;
      this.zoom = battle ? 1 : 0;
      this.x = this.y = 0;
      this.target = -1;
    }
    if (this.target === follow) return false;
    this.target = follow;
    return follow >= 0 && !!this.zoom;
  }
  // Constrain the camera center to the projected diamond, including at its tips.
  move(x: number, y: number, cols: number, rows: number, rise: number) {
    const clamp = (n: number, size: number) =>
      Math.max(-(size - 1) / 2, Math.min((size - 1) / 2, n));
    const a = clamp(x + (2 * y) / rise, cols),
      b = clamp((2 * y) / rise - x, rows);
    this.x = (a - b) / 2;
    this.y = ((a + b) * rise) / 4;
  }
}
