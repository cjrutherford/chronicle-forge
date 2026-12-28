import { build } from "esbuild";
import { parseHTML } from "linkedom";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const { window, document } = parseHTML(
  "<html><head></head><body><forge-app></forge-app></body></html>",
);
const src = await readFile("apps/forge/main.ts", "utf8");
const result = await build({
  stdin: {
    contents: src.replace(
      "bootstrapApplication(Forge);",
      "globalThis.boot=bootstrapApplication(Forge);",
    ),
    resolveDir: process.cwd() + "/apps/forge",
    loader: "ts",
  },
  plugins: [
    {
      name: "mock-board",
      setup(b) {
        b.onResolve({ filter: /runtime\/board$/ }, () => ({
          path: "board",
          namespace: "stub",
        }));
        b.onLoad({ filter: /.*/, namespace: "stub" }, () => ({
          contents: "export function mountBoard(){return ()=>{}}",
        }));
      },
    },
  ],
  target: "es2022",
  bundle: true,
  write: false,
  format: "iife",
  define: {
    ngDevMode: "false",
    PLAYER_HTML: JSON.stringify(
      '<script type="application/json" id="data"></script>',
    ),
  },
});
Object.assign(globalThis, {
  window,
  document,
  Node: window.Node,
  HTMLElement: window.HTMLElement,
  confirm: () => true,
});
Object.defineProperty(window.HTMLSelectElement.prototype, "value", {
  set(v) {
    this.setAttribute("value", v);
  },
  get() {
    return this.getAttribute("value");
  },
});
new Function(result.outputFiles[0].text)();
const app = await globalThis.boot;
const ui = app.components[0];
function click(label) {
  const b = [...document.querySelectorAll("button")].find(
    (x) => x.textContent.trim() === label,
  );
  assert.ok(b && !b.disabled, label);
  b.click();
  ui.changeDetectorRef.detectChanges();
}
click("New campaign");
assert.equal(ui.instance.project.missions.length, 1);
click("Add character profiles");
click("Add next mission");
assert.equal(ui.instance.project.missions.length, 2);
click("Undo");
assert.equal(ui.instance.project.missions.length, 1);
click("Redo");
assert.equal(ui.instance.project.missions.length, 2);
let download;
window.HTMLAnchorElement.prototype.click = function () {
  download = this.href;
};
click("Download project");
const archive = await (await fetch(download)).text();
const original = JSON.parse(archive).project;
click("New campaign");
await ui.instance.openProject({ files: [{ text: async () => archive }] });
ui.changeDetectorRef.detectChanges();
assert.deepEqual(ui.instance.project, original);
click("Export game");
const html = await (await fetch(download)).text();
assert.deepEqual(
  JSON.parse(html.split('id="data">')[1].split("</script>")[0]),
  original,
);
click("Duplicate as next");
click("Delete mission");
assert.equal(ui.instance.project.missions.length, 2);
click("1 · Encounter 1");
click("Add detour before destination");
const { missions, story } = ui.instance.project;
const links = story.nodes[missions[0].id].links;
assert.equal(links[1].optional, true);
assert.equal(links[1].target, missions[2].id);
assert.equal(story.nodes[missions[2].id].links[0].target, links[0].target);
click("The Salt Road");
assert.equal(ui.instance.project.missions.length, 3);
click("Export game");
const sample = await (await fetch(download)).text();
assert.equal(
  JSON.parse(sample.split('id="data">')[1].split("</script>")[0]).title,
  "The Salt Road",
);
click("Apprentices");
click("Download project");
const lesson = JSON.parse(await (await fetch(download)).text()).project;
assert.equal(lesson.story.school.jp, 2);
assert.equal(lesson.story.profiles[6].reserve, true);
app.destroy();
console.log(
  "Forge · author, undo, redo, archive, reopen, standalone export and deletion passed",
);
