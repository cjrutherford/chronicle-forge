const grid = document.querySelector(".grid");
const brushes = document.querySelectorAll("[data-paint]");
let brush = "bridge";
function paint(tile, terrain) {
  tile.className = terrain;
  tile.setAttribute("aria-label", tile.dataset.position + ", " + terrain);
}
for (const [row, line] of [
  "gggwwgg",
  "ggwwggg",
  "ggwwggg",
  "gggwwgg",
  "ggggwwg",
].entries()) {
  for (const [col, ground] of [...line].entries()) {
    const tile = document.createElement("button");
    tile.dataset.position = "Row " + (row + 1) + ", column " + (col + 1);
    const original = ground === "w" ? "water" : "grass";
    paint(tile, original);
    tile.addEventListener("click", () => paint(tile, brush));
    document
      .querySelector("#reset")
      .addEventListener("click", () => paint(tile, original));
    grid.append(tile);
  }
}
for (const button of brushes) {
  button.addEventListener("click", () => {
    brush = button.dataset.paint;
    for (const option of brushes)
      option.setAttribute("aria-pressed", String(button === option));
  });
}
